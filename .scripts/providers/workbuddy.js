const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const { query } = require('@tencent-ai/agent-sdk');

const STRUCTURED_OUTPUT_TOOL = 'StructuredOutput';
const STRUCTURED_DATA_KEY = 'data';
const DEFAULT_TIMEOUT_MS = 300000;
const IMAGE_MEDIA_TYPES = new Map([
  ['.png', 'image/png'],
  ['.jpg', 'image/jpeg'],
  ['.jpeg', 'image/jpeg'],
  ['.webp', 'image/webp'],
  ['.gif', 'image/gif'],
]);

// 模型链：fast 首选 hy4.1-flash 免费档，免费额度/可用性失败后依次回退 kimi-k3.2-flash、deepseek-v4.1-flash；
// strong 对应稍强力的 minimax-m4。显式指定 model（或 WORKBUDDY_MODEL）时只使用该模型。
const MODEL_TIERS = Object.freeze({
  fast: ['hy4.1-flash', 'kimi-k3.2-flash', 'deepseek-v4.1-flash'],
  strong: ['minimax-m4'],
});

// 产品配置中各模型支持的 reasoning effort；hy4.1-flash 仅支持 high，deepseek-v4.1-flash 不支持 medium/xhigh。
const MODEL_SUPPORTED_EFFORTS = Object.freeze({
  'hy4.1-flash': ['high'],
  'kimi-k3.2-flash': ['low', 'medium', 'high', 'xhigh', 'max'],
  'deepseek-v4.1-flash': ['low', 'high', 'max'],
  'minimax-m4': ['low', 'medium', 'high', 'xhigh', 'max'],
});

const EFFORT_ORDER = ['minimal', 'low', 'medium', 'high', 'xhigh', 'max'];

// 从 WorkBuddy 桌面宿主内运行脚本时，避免把宿主会话代理/工具钩子变量传给独立子 CLI。
const HOST_ENV_KEYS_TO_CLEAR = [
  'CODEBUDDY_SERVICE_PROXY_URL',
  'CODEBUDDY_HOST',
  'CODEBUDDY_FORCE_HEADLESS_BUNDLE',
  'CODEBUDDY_FORCE_LITE_WB_BUNDLE',
  'CODEBUDDY_API_KEY_HELPER_DISABLED',
  'CODEBUDDY_DISABLE_PRODUCT_CACHE',
  'CODEBUDDY_DOCUMENT_IPC_ADDRESS',
  'CODEBUDDY_DOCUMENT_TOKEN',
];

// 部分模型在鉴权失败、额度耗尽或限流时会先吐出错误文本而非结构化错误，需立即中断并尝试链上下一个模型。
const FATAL_STREAM_TEXT_RE = /(401\s+Unauthorized|403\s+Forbidden|Authentication required|Please use \/login|insufficient\s+(?:credits|quota|balance)|quota\s+(?:exceeded|exhausted)|rate\s*limit|额度不足|配额已用完|余额不足)/i;

class WorkbuddyModelError extends Error {
  constructor(message, { retryable = true, auth = false } = {}) {
    super(message);
    this.name = 'WorkbuddyModelError';
    this.retryable = retryable;
    this.auth = auth;
  }
}

function cleanHostEnvOverrides() {
  return Object.fromEntries(HOST_ENV_KEYS_TO_CLEAR.map((key) => [key, undefined]));
}

// Workbuddy 的本机认证和产品配置默认保存在仓库外，避免把登录态提交到 Git。
const STANDALONE_DIR = path.join(os.homedir(), '.saga-deep-research', 'workbuddy');
// 仅为兼容旧版本机安装，回退读取历史位置；对应凭据文件仍由 .gitignore 精确排除。
const LEGACY_STANDALONE_DIR = path.resolve(__dirname, '..', '..', '.data', 'workbuddy');
const WB_APP_CLI_BUNDLE = '/Applications/WorkBuddy AI.app/Contents/Resources/app.asar.unpacked/cli/dist/codebuddy-lite-wb.mjs';

function resolveModelChain(options = {}) {
  const explicit = String(
    options.model
      || process.env.WORKBUDDY_MODEL
      || process.env.LOCAL_WORKBUDDY_MODEL
      || process.env.CODEBUDDY_DEFAULT_MODEL
      || '',
  ).trim();
  const extra = Array.isArray(options.fallbackModels)
    ? options.fallbackModels.map((m) => String(m || '').trim()).filter(Boolean)
    : [];
  if (explicit && explicit.toLowerCase() !== 'auto') {
    return [...new Set([explicit, ...extra])];
  }
  const tierName = String(options.tier || process.env.WORKBUDDY_TIER || 'fast').trim().toLowerCase();
  if (!MODEL_TIERS[tierName]) {
    throw new Error('不支持的 Workbuddy 模型档位：' + tierName + '（支持 fast、strong，或显式指定 model）');
  }
  return [...new Set([...MODEL_TIERS[tierName], ...extra])];
}

/** 选择不超过请求档位的最高受支持 effort；没有符合条件的档位时明确报错，不擅自提高强度。 */
function resolveEffortForModel(model, requested) {
  const effort = String(requested || process.env.WORKBUDDY_EFFORT || 'high').trim().toLowerCase();
  if (!EFFORT_ORDER.includes(effort)) {
    throw new Error('不支持的 Workbuddy 思考强度：' + effort + '（可选 ' + EFFORT_ORDER.join(', ') + '）');
  }
  const supported = MODEL_SUPPORTED_EFFORTS[model];
  if (!supported || !supported.length || supported.includes(effort)) return effort;
  const targetRank = EFFORT_ORDER.indexOf(effort);
  const below = supported
    .filter((e) => EFFORT_ORDER.includes(e) && EFFORT_ORDER.indexOf(e) <= targetRank)
    .sort((a, b) => EFFORT_ORDER.indexOf(b) - EFFORT_ORDER.indexOf(a));
  if (below.length) return below[0];
  const minimumSupported = supported
    .filter((e) => EFFORT_ORDER.includes(e))
    .sort((a, b) => EFFORT_ORDER.indexOf(a) - EFFORT_ORDER.indexOf(b))[0];
  throw new Error(
    '模型 ' + model + ' 不支持请求的 ' + effort +
    ' 思考强度，且没有不高于该档位的可用选项（最低支持：' + (minimumSupported || '未知') +
    '）。请明确提高 effort 或选择支持该档位的模型。',
  );
}

/** 从文本中提取第一个完整 JSON 对象/数组（支持代码围栏、前后解释文字、字符串多余尾括号）。 */
function parseJsonValue(text) {
  const original = String(text ?? '').trim();
  if (!original) return null;
  const fence = '```';
  const fenceStart = original.indexOf(fence);
  const fenceEnd = original.lastIndexOf(fence);
  let value = original;
  if (fenceStart >= 0 && fenceEnd > fenceStart) {
    value = original.slice(fenceStart + 3, fenceEnd).trim().replace(/^json\s*/i, '');
  }
  const tryParse = (s) => {
    try {
      const parsed = JSON.parse(s);
      return parsed !== null && typeof parsed === 'object' ? parsed : null;
    } catch { return null; }
  };
  const direct = tryParse(value);
  if (direct !== null) return direct;
  for (let start = 0; start < value.length; start += 1) {
    const opening = value[start];
    if (opening !== '{' && opening !== '[') continue;
    const stack = [opening === '{' ? '}' : ']'];
    let inString = false, escaped = false;
    for (let i = start + 1; i < value.length; i += 1) {
      const ch = value[i];
      if (inString) {
        if (escaped) escaped = false;
        else if (ch === '\\') escaped = true;
        else if (ch === '"') inString = false;
        continue;
      }
      if (ch === '"') { inString = true; continue; }
      if (ch === '{') stack.push('}');
      else if (ch === '[') stack.push(']');
      else if (ch === '}' || ch === ']') {
        if (stack.pop() !== ch) break;
        if (!stack.length) {
          const parsed = tryParse(value.slice(start, i + 1));
          if (parsed !== null) return parsed;
          break;
        }
      }
    }
  }
  return null;
}

/** SDK 0.3.310+ 注册层强制 data 包裹、执行层按原 schema 校验，嵌进 data 的 anyOf 同时满足两层。 */
function wrapStructuredSchema(schema) {
  return {
    type: 'object',
    properties: {
      [STRUCTURED_DATA_KEY]: {
        description: '直接传入符合目标 schema 的 JSON 对象；若只能输出字符串，必须是同一结构的 JSON 文本。',
        anyOf: [schema, { type: 'string' }],
      },
    },
    required: [STRUCTURED_DATA_KEY],
    additionalProperties: false,
  };
}

function unwrapStructuredOutput(value, schema) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return value;
  if (!Object.prototype.hasOwnProperty.call(value, STRUCTURED_DATA_KEY)) return value;
  const properties = schema && typeof schema === 'object' ? schema.properties : undefined;
  if (properties && Object.prototype.hasOwnProperty.call(properties, STRUCTURED_DATA_KEY)) return value;
  if (Array.isArray(schema?.required) && schema.required.includes(STRUCTURED_DATA_KEY)) return value;
  const data = value[STRUCTURED_DATA_KEY];
  if (typeof data !== 'string') return data;
  const parsed = parseJsonValue(data);
  return parsed !== null ? parsed : data;
}

class WorkbuddyProvider {
  constructor(options = {}) {
    this.model = options.model || '';
    this.tier = options.tier || '';
    this.effort = options.effort || '';
    this.thinking = options.thinking;
    this.timeoutMs = options.timeoutMs;
    const defaultAuthFile = path.join(STANDALONE_DIR, 'auth.info');
    const defaultProductConfig = path.join(STANDALONE_DIR, 'product-config.json');
    const legacyAuthFile = path.join(LEGACY_STANDALONE_DIR, 'auth.info');
    const legacyProductConfig = path.join(LEGACY_STANDALONE_DIR, 'product-config.json');
    this.authFilePath = options.authFilePath
      || process.env.WORKBUDDY_AUTH_FILE_PATH
      || (fs.existsSync(defaultAuthFile) ? defaultAuthFile : fs.existsSync(legacyAuthFile) ? legacyAuthFile : '');
    this.productConfigPath = options.productConfigPath
      || process.env.WORKBUDDY_PRODUCT_CONFIG_PATH
      || (this.authFilePath && fs.existsSync(defaultProductConfig)
        ? defaultProductConfig
        : this.authFilePath && fs.existsSync(legacyProductConfig) ? legacyProductConfig : '');
    const preferWbBundle = this.authFilePath && fs.existsSync(WB_APP_CLI_BUNDLE);
    this.pathToCodebuddyCode = options.pathToCodebuddyCode
      || process.env.WORKBUDDY_PATH_TO_CODEBUDDY_CODE
      || (preferWbBundle ? WB_APP_CLI_BUNDLE : '');
    this.queryFn = options.queryFn || query;
    this.active = new Set();
  }

  buildOptions(model, schema, options) {
    const effort = resolveEffortForModel(model, options.effort || this.effort);
    const thinking = options.thinking || this.thinking;
    const pathToCodebuddyCode = options.pathToCodebuddyCode || this.pathToCodebuddyCode;
    const authFilePath = options.authFilePath || this.authFilePath;
    const productConfigPath = options.productConfigPath || this.productConfigPath;
    const env = cleanHostEnvOverrides();
    if (productConfigPath) env.ACC_PRODUCT_CONFIG_PATH = productConfigPath;
    if (authFilePath) env.CODEBUDDY_AUTH_FILE_PATH = authFilePath;
    const canUseTool = async (toolName) => {
      if (schema && toolName === STRUCTURED_OUTPUT_TOOL) return { behavior: 'allow' };
      return { behavior: 'deny', message: 'Smart Function 不允许执行工具：' + toolName };
    };
    const base = {
      model,
      cwd: process.cwd(),
      permissionMode: 'default',
      settingSources: [],
      persistSession: false,
      effort,
      ...(thinking ? { thinking } : {}),
      env,
      ...(pathToCodebuddyCode ? { pathToCodebuddyCode } : {}),
      ...(options.systemPrompt ? { systemPrompt: { append: options.systemPrompt } } : {}),
      canUseTool,
    };
    if (!schema) return { ...base, tools: [], allowedTools: [], maxTurns: 1 };
    const cliSchema = wrapStructuredSchema(schema);
    return {
      ...base,
      tools: [STRUCTURED_OUTPUT_TOOL],
      allowedTools: [STRUCTURED_OUTPUT_TOOL],
      maxTurns: 5,
      outputFormat: { type: 'json_schema', schema: cliSchema },
      extraArgs: { 'json-schema': JSON.stringify(cliSchema) },
    };
  }

  async buildPrompt(prompt, attachments) {
    if (!attachments?.length) return prompt;
    const content = [{ type: 'text', text: prompt }];
    for (const attachment of attachments) {
      const filePath = path.resolve(attachment.path || '');
      const mediaType = IMAGE_MEDIA_TYPES.get(path.extname(filePath).toLowerCase());
      if (!mediaType) throw new Error('Workbuddy Provider 的图片附件仅支持 PNG/JPEG/WebP/GIF：' + filePath);
      const data = (await fsp.readFile(filePath)).toString('base64');
      content.push({ type: 'image', source: { type: 'base64', media_type: mediaType, data } });
    }
    return (async function* () {
      yield {
        type: 'user',
        session_id: '',
        parent_tool_use_id: null,
        message: { role: 'user', content },
      };
    })();
  }

  async runOnce(prompt, model, options) {
    const schema = options.schema;
    const timeoutMs = options.timeoutMs || this.timeoutMs || Number(process.env.WORKBUDDY_TIMEOUT_MS) || DEFAULT_TIMEOUT_MS;
    const sdkPrompt = await this.buildPrompt(prompt, options.attachments);
    const sdkOptions = this.buildOptions(model, schema, options);

    let queryHandle;
    let iterator;
    let timer;
    let finishedNaturally = false;
    let timedOut = false;
    let rejectExternal;
    const timeoutPromise = new Promise((_, reject) => { rejectExternal = reject; });
    const onAbort = () => {
      try { Promise.resolve(queryHandle?.interrupt()).catch(() => {}); } catch { /* 忽略 */ }
      rejectExternal(new WorkbuddyModelError('模型调用已取消', { retryable: false }));
    };
    if (options.signal?.aborted) throw new WorkbuddyModelError('模型调用已取消', { retryable: false });
    options.signal?.addEventListener('abort', onAbort, { once: true });
    timer = setTimeout(() => {
      timedOut = true;
      try { Promise.resolve(queryHandle?.interrupt()).catch(() => {}); } catch { /* 忽略 */ }
      rejectExternal(new WorkbuddyModelError('模型 ' + model + ' 调用超时（' + (timeoutMs / 1000).toFixed(0) + 's）'));
    }, timeoutMs);
    timer.unref?.();

    let text = '';
    let structuredOutput;
    const cleanup = () => {
      if (finishedNaturally || !queryHandle) return;
      try { void Promise.resolve(iterator?.return?.()).catch(() => {}); } catch { /* 忽略 */ }
      try { queryHandle.transport?.close?.(); } catch { /* 忽略 */ }
    };

    try {
      queryHandle = this.queryFn({ prompt: sdkPrompt, options: sdkOptions });
      this.active.add(queryHandle);
      iterator = queryHandle[Symbol.asyncIterator]();
      const consume = (async () => {
        for (;;) {
          const next = await Promise.race([iterator.next(), timeoutPromise]);
          if (next.done) break;
          const raw = next.value && typeof next.value === 'object' ? next.value : {};
          if (raw.type === 'assistant' && Array.isArray(raw.message?.content)) {
            for (const part of raw.message.content) {
              if (part?.type === 'text' && typeof part.text === 'string' && part.text.trim()) {
                const piece = part.text.trim();
                if (FATAL_STREAM_TEXT_RE.test(piece)) {
                  throw new WorkbuddyModelError('模型 ' + model + ' 返回错误：' + piece.slice(0, 200), {
                    auth: /401|403|Authentication|login/i.test(piece),
                  });
                }
                text += (text ? '\n' : '') + piece;
              }
            }
          }
          if (raw.type === 'result') {
            finishedNaturally = true;
            if ((raw.subtype && raw.subtype !== 'success') || raw.is_error) {
              const detail = raw.error?.message || raw.error || (Array.isArray(raw.errors) ? raw.errors.join('; ') : '') || raw.subtype || 'is_error';
              const msg = String(detail);
              throw new WorkbuddyModelError('模型 ' + model + ' 执行失败：' + msg.slice(0, 300), {
                auth: /401|403|Authentication|login|Unauthorized/i.test(msg),
              });
            }
            if (raw.structured_output !== undefined) structuredOutput = raw.structured_output;
            if (!text.trim() && typeof raw.result === 'string') text = raw.result;
          }
        }
      })();
      await Promise.race([consume, timeoutPromise]);
    } catch (error) {
      if (error instanceof WorkbuddyModelError) throw error;
      const msg = error?.message || String(error);
      throw new WorkbuddyModelError('Workbuddy Agent SDK 调用失败（模型 ' + model + '）：' + msg, {
        auth: /401|403|Authentication|login|Unauthorized/i.test(msg),
      });
    } finally {
      clearTimeout(timer);
      options.signal?.removeEventListener('abort', onAbort);
      this.active.delete(queryHandle);
      cleanup();
    }

    if (!schema) {
      const content = text.trim();
      if (!content) throw new WorkbuddyModelError('模型 ' + model + ' 返回为空');
      return content;
    }

    const fromTool = structuredOutput !== undefined
      ? unwrapStructuredOutput(structuredOutput, schema)
      : undefined;
    const fromText = fromTool !== undefined
      ? undefined
      : unwrapStructuredOutput(parseJsonValue(text), schema);
    const value = fromTool !== undefined ? fromTool : fromText;
    if (value === undefined || value === null) {
      throw new WorkbuddyModelError('模型 ' + model + ' 返回内容不是有效 JSON：' + text.trim().slice(0, 300));
    }
    return JSON.stringify(value);
  }

  async complete(prompt, options = {}) {
    const chain = resolveModelChain({
      model: options.model || this.model,
      tier: options.tier || this.tier,
      fallbackModels: options.fallbackModels,
    });
    const errors = [];
    let hasAuthError = false;
    for (const model of chain) {
      try {
        return await this.runOnce(prompt, model, options);
      } catch (error) {
        if (options.signal?.aborted || error?.retryable === false) throw error;
        if (error?.auth) hasAuthError = true;
        errors.push('- ' + error.message);
      }
    }
    const hint = hasAuthError
      ? '\n提示：本机 CodeBuddy 登录态无效或已过期。请在本机 CodeBuddy CLI 执行 /login 登录，或设置 CODEBUDDY_API_KEY / CODEBUDDY_AUTH_TOKEN 后重试；也可通过 WORKBUDDY_MODEL 指定其他可用模型。'
      : '';
    throw new Error('Workbuddy 模型调用全部失败（尝试顺序：' + chain.join(' → ') + '）：\n' + errors.join('\n') + hint);
  }

  async close() {
    const pending = [...this.active];
    this.active.clear();
    for (const item of pending) {
      try { item.transport?.close?.(); } catch { /* 忽略 */ }
    }
  }
}

module.exports = {
  WorkbuddyProvider,
  WorkbuddyModelError,
  resolveModelChain,
  resolveEffortForModel,
  parseJsonValue,
  wrapStructuredSchema,
  unwrapStructuredOutput,
  MODEL_TIERS,
};
