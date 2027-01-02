const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const { query } = require('@tencent-ai/agent-sdk');
const { defaultModelsFor } = require('../provider-model-catalog');
const { jsonrepair } = require('jsonrepair');
const { appendCotEvent, isCotEvent } = require('../lib/cot-capture');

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

// 模型链：flash/fast 首选 hy4.1-flash，normal 首选 kimi-k3.2-flash，power/strong 对应 minimax-m4；
// 首模型传给 model，链中下一个不同模型作为 fallbackModel 交给 SDK 单次 query 处理。
// 显式指定 model（或 WORKBUDDY_MODEL）时以该模型为主模型。
const MODEL_CHAINS = Object.freeze({
  flash: defaultModelsFor('workbuddy', 'fast'),
  fast: defaultModelsFor('workbuddy', 'fast'),
  normal: defaultModelsFor('workbuddy', 'normal'),
  power: defaultModelsFor('workbuddy', 'power'),
  strong: defaultModelsFor('workbuddy', 'power'),
});

// effort 与 vocal-saga / common-agent-lib 一致直接透传给 SDK；这里只校验 SDK 支持的枚举值，
// 不按模型猜测或改写档位。thinking 关闭时 SDK 本身不会向 CLI 发送 --effort。
const EFFORT_ORDER = ['minimal', 'low', 'medium', 'high', 'xhigh', 'max'];

// 与 vocal-saga / common-agent-lib 一致：默认只传 SDK 需要的 prompt cache 开关，
// 并清除宿主进程可能遗留的认证、网关、产品配置与环境路由变量，避免污染子 CLI 的共享登录态。
const HOST_ENV_KEYS_TO_CLEAR = [
  'ACC_PRODUCT_CONFIG',
  'ACC_PRODUCT_CONFIG_V2',
  'ACC_PRODUCT_CONFIG_V3',
  'ACC_PRODUCT_CONFIG_PATH',
  'CODEBUDDY_SERVICE_PROXY_URL',
  'CODEBUDDY_HOST',
  'CODEBUDDY_FORCE_HEADLESS_BUNDLE',
  'CODEBUDDY_FORCE_LITE_WB_BUNDLE',
  'CODEBUDDY_API_KEY',
  'CODEBUDDY_API_KEY_DISABLED',
  'CODEBUDDY_API_KEY_HELPER_DISABLED',
  'CODEBUDDY_AUTH_FILE_PATH',
  'CODEBUDDY_AUTH_TOKEN',
  'CODEBUDDY_BASE_URL',
  'CODEBUDDY_CREDENTIALS_IN_MEMORY',
  'CODEBUDDY_CUSTOM_HEADERS',
  'CODEBUDDY_DISABLE_PRODUCT_CACHE',
  'CODEBUDDY_DOCUMENT_IPC_ADDRESS',
  'CODEBUDDY_DOCUMENT_TOKEN',
  'CODEBUDDY_INTERNET_ENVIRONMENT',
  'CODEBUDDY_INTERNET_ENVIROMENT',
  'CODEBUDDY_COPILOT_INTERNET_ENVIRONMENT',
  'CODEBUDDY_MCP_CONFIG',
  'CODEBUDDY_PROJECT_CONFIG_DIR',
  'WORKBUDDY_CONFIG_DIR',
  'CODEBUDDY_CONFIG_DIR',
  'WORKBUDDY_DEV_ENDPOINT_OVERRIDE',
];

// 部分模型在鉴权失败、额度耗尽或限流时会先吐出错误文本而非结构化错误，需立即中断并尝试链上下一个模型。
const FATAL_STREAM_TEXT_RE = /(401\s+Unauthorized|Authentication failed|Session has been revoked|403\s+Forbidden|Authentication required|Unauthorized|Please use \/login|insufficient\s+(?:credits|quota|balance)|quota\s+(?:exceeded|exhausted)|rate\s*limit|额度不足|配额已用完|余额不足)/i;
const AUTH_ERROR_RE = /401|403|Authentication|login|Unauthorized|revoked/i;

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

// 默认子工作目录放在仓库外的用户目录（与 vocal-saga 的 WORK_DIR 一致），
// 避免子 CLI 在代码仓库根目录启动、加载仓库 Git/工具上下文或触碰项目文件。
const DEFAULT_WORKDIR = path.join(os.homedir(), '.saga-deep-research', 'workbuddy-workspace');

function normalizeBaseUrl(raw) {
  const value = String(raw || '').trim().replace(/\/+$/, '');
  if (!value) return '';
  return /\/v2$/.test(value) ? value : `${value}/v2`;
}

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
  if (!MODEL_CHAINS[tierName]) {
    throw new Error('不支持的 Workbuddy 模型档位：' + tierName + '（支持 flash、normal、power（或兼容名 fast、strong），或显式指定 model）');
  }
  return [...new Set([...MODEL_CHAINS[tierName], ...extra])];
}

/** 与 vocal-saga / common-agent-lib 一致：透传请求的 effort，默认 low（不思考时的初译/辅助默认档位）。 */
function resolveEffortForModel(_model, requested) {
  const effort = String(requested || process.env.WORKBUDDY_EFFORT || 'low').trim().toLowerCase();
  if (!EFFORT_ORDER.includes(effort)) {
    throw new Error('不支持的 Workbuddy 思考强度：' + effort + '（可选 ' + EFFORT_ORDER.join(', ') + '）');
  }
  return effort;
}

/** 与 vocal-saga 的 parseJsonValue 一致：比较两种方式捡回的对象条目数，避免修复结果虚增。 */
function containerItemCount(value) {
  if (value === null || typeof value !== 'object') return 0;
  const countObjects = (items) => items.filter((item) => !!item && typeof item === 'object' && !Array.isArray(item)).length;
  if (Array.isArray(value)) return countObjects(value);
  for (const key of ['translations', 'findings', 'results', 'characters', 'entities', 'relationships', 'chapterSummaries']) {
    const list = value[key];
    if (Array.isArray(list)) return countObjects(list);
  }
  return 1;
}

/** 从文本中提取第一个完整 JSON 对象/数组（支持代码围栏、前后解释文字、字符串多余尾括号），必要时用 jsonrepair 兜底。 */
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
  let scanned = null;
  for (let start = 0; start < value.length && scanned === null; start += 1) {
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
        if (stack[stack.length - 1] !== ch) break;
        stack.pop();
        if (stack.length === 0) {
          scanned = tryParse(value.slice(start, i + 1));
          break;
        }
      }
    }
  }
  // 模型常在译文里用 ASCII 双引号写中文对话引语或输出被截断；
  // 与 vocal-saga 一致，jsonrepair 做最后兜底，只有捡回更多对象条目时才采用修复结果。
  try {
    const repaired = tryParse(jsonrepair(value));
    if (repaired !== null && containerItemCount(repaired) > containerItemCount(scanned)) return repaired;
  } catch { /* 修不好就维持扫描结果 */ }
  return scanned;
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
    this.cwd = options.cwd || process.env.WORKBUDDY_WORKDIR || '';
    // 默认不注入任何认证或产品配置 env，完全复用 CodeBuddy CLI 原生登录态（同 vocal-saga）。
    // 以下覆盖项仅在用户显式传入时才下发。
    this.authFilePath = options.authFilePath || process.env.WORKBUDDY_AUTH_FILE_PATH || '';
    this.productConfigPath = options.productConfigPath || process.env.WORKBUDDY_PRODUCT_CONFIG_PATH || '';
    this.pathToCodebuddyCode = options.pathToCodebuddyCode
      || process.env.WORKBUDDY_PATH_TO_CODEBUDDY_CODE
      || '';
    this.baseUrl = options.baseUrl || process.env.WORKBUDDY_BASE_URL || '';
    this.authToken = options.authToken || process.env.WORKBUDDY_AUTH_TOKEN || '';
    this.promptCacheRetention = options.promptCacheRetention || 'long';
    this.queryFn = options.queryFn || query;
    this.active = new Set();
  }

  /** 默认不注入认证或产品配置：只有显式配置的覆盖项才下发给子 CLI。 */
  resolveAuthEnv(options) {
    const env = {};
    const productConfigPath = options.productConfigPath || this.productConfigPath;
    if (productConfigPath) env.ACC_PRODUCT_CONFIG_PATH = productConfigPath;

    const authFilePath = options.authFilePath || this.authFilePath;
    if (authFilePath) env.CODEBUDDY_AUTH_FILE_PATH = authFilePath;

    const explicitToken = options.authToken || this.authToken || '';
    if (explicitToken) {
      env.CODEBUDDY_AUTH_TOKEN = explicitToken;
      env.CODEBUDDY_API_KEY_HELPER_DISABLED = '1';
    }

    const explicitBaseUrl = options.baseUrl || process.env.WORKBUDDY_BASE_URL || this.baseUrl;
    if (explicitBaseUrl) env.CODEBUDDY_BASE_URL = normalizeBaseUrl(explicitBaseUrl);
    return env;
  }

  resolveCwd(options) {
    const cwd = options.cwd || this.cwd || DEFAULT_WORKDIR;
    fs.mkdirSync(cwd, { recursive: true, mode: 0o700 });
    return cwd;
  }

  buildOptions(model, schema, options, authEnv = {}) {
    const effort = resolveEffortForModel(model, options.effort || this.effort);
    // 与 vocal-saga 无 taskProfile 的旧调用一致：默认显式关闭思考，effort 仍为 low。
    const thinking = options.thinking ?? this.thinking ?? { type: 'disabled' };
    const pathToCodebuddyCode = options.pathToCodebuddyCode || this.pathToCodebuddyCode;
    const retention = (options.promptCacheRetention || this.promptCacheRetention) === 'short' ? '1' : '0';
    const env = {
      CODEBUDDY_DISABLE_PROMPT_CACHING_1H: retention,
      ...cleanHostEnvOverrides(),
      ...authEnv,
    };
    const canUseTool = async (toolName) => {
      if (schema && toolName === STRUCTURED_OUTPUT_TOOL) return { behavior: 'allow' };
      return { behavior: 'deny', message: 'Smart Function 不允许执行工具：' + toolName };
    };
    const fallbackModel = options.fallbackModel && options.fallbackModel !== model
      ? options.fallbackModel
      : '';
    const base = {
      model,
      ...(fallbackModel ? { fallbackModel } : {}),
      cwd: this.resolveCwd(options),
      permissionMode: 'default',
      settingSources: [],
      persistSession: false,
      thinking,
      effort,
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
    const rawTimeout = options.timeoutMs ?? this.timeoutMs ?? process.env.WORKBUDDY_TIMEOUT_MS;
    let timeoutMs = DEFAULT_TIMEOUT_MS;
    if (rawTimeout !== undefined && rawTimeout !== null && rawTimeout !== '') {
      timeoutMs = typeof rawTimeout === 'number' ? rawTimeout : Number(rawTimeout);
      if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) {
        throw new TypeError('timeoutMs must be a positive finite number');
      }
    }
    if (options.signal?.aborted) throw new WorkbuddyModelError('模型调用已取消', { retryable: false });
    const sdkPrompt = await this.buildPrompt(prompt, options.attachments);
    if (options.signal?.aborted) throw new WorkbuddyModelError('模型调用已取消', { retryable: false });
    const authEnv = this.resolveAuthEnv(options);
    const sdkOptions = this.buildOptions(model, schema, options, authEnv);

    let queryHandle;
    let iterator;
    let timer;
    let interruptionKind;
    let interruptSent = false;
    let rejectExternal;
    const interruptionPromise = new Promise((_, reject) => { rejectExternal = reject; });
    // 与 vocal-saga / common-agent-lib 一致：只通过 SDK 的 interrupt() 与 iterator.return() 停止消费，
    // 不直接调用底层 transport.close() 强杀子进程；query 尚未创建时也要记住中断请求，创建后立即补发。
    const requestInterrupt = (target = queryHandle) => {
      if (!target || interruptSent) return;
      interruptSent = true;
      try { Promise.resolve(target.interrupt?.()).catch(() => {}); } catch { /* 忽略 */ }
    };
    const closeIterator = (target = iterator) => {
      if (!target) return;
      try { Promise.resolve(target.return?.()).catch(() => {}); } catch { /* 忽略 */ }
    };
    const triggerInterruption = (kind, error) => {
      if (interruptionKind) return;
      interruptionKind = kind;
      requestInterrupt();
      rejectExternal(error);
    };
    const onAbort = () => {
      triggerInterruption('aborted', new WorkbuddyModelError('模型调用已取消', { retryable: false }));
    };
    options.signal?.addEventListener('abort', onAbort, { once: true });
    timer = setTimeout(() => {
      triggerInterruption('timeout', new WorkbuddyModelError(
        '模型 ' + model + ' 调用超时（' + (timeoutMs / 1000).toFixed(0) + 's）',
      ));
    }, timeoutMs);
    interruptionPromise.catch(() => {});

    let text = '';
    let structuredOutput;
    try {
      // 与 common-agent-lib 一致：兼容同步与异步 query factory，并把超时/取消竞速到 query 创建阶段。
      const queryPromise = Promise.resolve()
        .then(() => {
          if (interruptionKind) {
            throw new WorkbuddyModelError('模型调用已取消', { retryable: false });
          }
          return this.queryFn({ prompt: sdkPrompt, options: sdkOptions });
        })
        .then((created) => {
          queryHandle = created;
          this.active.add(created);
          if (interruptionKind) {
            requestInterrupt(created);
            try { closeIterator(created[Symbol.asyncIterator]?.()); } catch { /* 忽略 */ }
            this.active.delete(created);
          }
          return created;
        });
      queryPromise.catch(() => {});
      const created = await Promise.race([queryPromise, interruptionPromise]);
      if (interruptionKind) {
        throw new WorkbuddyModelError(
          interruptionKind === 'timeout'
            ? '模型 ' + model + ' 调用超时（' + (timeoutMs / 1000).toFixed(0) + 's）'
            : '模型调用已取消',
          { retryable: interruptionKind === 'timeout' },
        );
      }
      iterator = created[Symbol.asyncIterator]();
      const consume = (async () => {
        try {
          for (;;) {
            const next = await Promise.race([iterator.next(), interruptionPromise]);
            if (next.done) break;
            const raw = next.value && typeof next.value === 'object' ? next.value : {};
            if (options.cotCapturePath && isCotEvent(raw)) {
              await appendCotEvent(options.cotCapturePath, 'workbuddy', raw);
            }
            if (raw.type === 'assistant' && Array.isArray(raw.message?.content)) {
              for (const part of raw.message.content) {
                if (part?.type === 'text' && typeof part.text === 'string' && part.text.trim()) {
                  const piece = part.text.trim();
                  if (FATAL_STREAM_TEXT_RE.test(piece)) {
                    throw new WorkbuddyModelError('模型 ' + model + ' 返回错误：' + piece.slice(0, 200), {
                      auth: AUTH_ERROR_RE.test(piece),
                    });
                  }
                  text += (text ? '\n' : '') + piece;
                }
              }
            }
            if (raw.type === 'result') {
              if ((raw.subtype && raw.subtype !== 'success') || raw.is_error
                || (Array.isArray(raw.errors) && raw.errors.length > 0)) {
                const detail = raw.error?.message || raw.error || (Array.isArray(raw.errors) ? raw.errors.join('; ') : '') || raw.subtype || 'is_error';
                const msg = String(detail);
                throw new WorkbuddyModelError('模型 ' + model + ' 执行失败：' + msg.slice(0, 300), {
                  auth: AUTH_ERROR_RE.test(msg),
                });
              }
              if ('structured_output' in raw) structuredOutput = raw.structured_output;
              if (!text.trim() && typeof raw.result === 'string') text = raw.result;
            }
          }
        } finally {
          if (interruptionKind) closeIterator();
        }
      })();
      consume.catch(() => {});
      await Promise.race([consume, interruptionPromise]);
    } catch (error) {
      if (!interruptionKind) {
        requestInterrupt();
        closeIterator();
      }
      if (error instanceof WorkbuddyModelError) throw error;
      const msg = error?.message || String(error);
      throw new WorkbuddyModelError('Workbuddy Agent SDK 调用失败（模型 ' + model + '）：' + msg, {
        auth: AUTH_ERROR_RE.test(msg),
      });
    } finally {
      clearTimeout(timer);
      options.signal?.removeEventListener('abort', onAbort);
      if (interruptionKind) {
        requestInterrupt();
        closeIterator();
      }
      if (queryHandle) this.active.delete(queryHandle);
    }

    if (!schema) {
      const content = text.trim();
      if (!content) throw new WorkbuddyModelError('模型 ' + model + ' 返回为空');
      return content;
    }

    // 与 vocal-saga / common-agent-lib 一致：structured_output 为 null/undefined 时回退到文本解析；
    // StructuredOutput.data 为 JSON 字符串时先解析再解包，无法解析时仍以文本中的 JSON 兜底。
    let candidate;
    if (structuredOutput !== undefined && structuredOutput !== null) {
      const unwrapped = unwrapStructuredOutput(structuredOutput, schema);
      if (unwrapped !== undefined && unwrapped !== null && typeof unwrapped === 'object') {
        candidate = unwrapped;
      } else if (typeof unwrapped === 'string') {
        const parsed = parseJsonValue(unwrapped);
        if (parsed !== null) candidate = unwrapStructuredOutput(parsed, schema);
      }
    }
    if (candidate === undefined) {
      const parsed = unwrapStructuredOutput(parseJsonValue(text), schema);
      if (parsed !== undefined && parsed !== null && typeof parsed === 'object') candidate = parsed;
    }
    if (candidate === undefined || candidate === null || typeof candidate !== 'object') {
      throw new WorkbuddyModelError('模型 ' + model + ' 返回内容不是有效 JSON：' + text.trim().slice(0, 300));
    }
    return JSON.stringify(candidate);
  }

  async complete(prompt, options = {}) {
    const chain = resolveModelChain({
      model: options.model || this.model,
      tier: options.tier || this.tier,
      fallbackModels: options.fallbackModels,
    });
    const primary = chain[0];
    // 与 vocal-saga / common-agent-lib 一致：fallbackModel 交给 SDK 单次 query 处理，
    // 不在 provider 内为每个模型循环 spawn 新的 CLI 子进程（避免共享登录态竞争和重复刷新）。
    const fallbackModel = chain.find((m) => m !== primary) || '';
    try {
      return await this.runOnce(prompt, primary, { ...options, fallbackModel });
    } catch (error) {
      if (error?.auth) {
        throw new Error(
          error.message +
          '\n提示：CodeBuddy CLI 登录态无效或已在服务端失效（Session has been revoked）。请在普通终端运行 codebuddy 并执行 /login 重新登录。',
        );
      }
      throw error;
    }
  }

  async close() {
    const pending = [...this.active];
    this.active.clear();
    for (const item of pending) {
      try { Promise.resolve(item.interrupt?.()).catch(() => {}); } catch { /* 忽略 */ }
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
  normalizeBaseUrl,
};
