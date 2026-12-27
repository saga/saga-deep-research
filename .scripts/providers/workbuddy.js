const fs = require('node:fs');
const fsp = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const zlib = require('node:zlib');
const { query } = require('@tencent-ai/agent-sdk');

const STRUCTURED_OUTPUT_TOOL = 'StructuredOutput';
const STRUCTURED_DATA_KEY = 'data';
const DEFAULT_TIMEOUT_MS = 120000;
const IMAGE_MEDIA_TYPES = new Map([
  ['.png', 'image/png'],
  ['.jpg', 'image/jpeg'],
  ['.jpeg', 'image/jpeg'],
  ['.webp', 'image/webp'],
  ['.gif', 'image/gif'],
]);

// 参考 vocal-saga literature-service：按顺序退让，credits 指定时必须精确匹配，避免厂商调价后悄悄换贵。
const PREFERRED_MODELS = [
  { id: 'deepseek-v4.1-flash', credits: 0 },
  { id: 'glm-5.3-flash' },
  { id: 'hy3' },
];

function parseCredits(raw) {
  if (typeof raw !== 'string') return null;
  const match = /^x?\s*(-?\d+(?:\.\d+)?)/i.exec(raw.trim());
  if (!match) return null;
  const value = Number(match[1]);
  return Number.isFinite(value) ? value : null;
}

function positiveInteger(value) {
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : undefined;
}

function modelsFromConfig(raw) {
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.models)) return [];
  return raw.models.flatMap((item) => {
    const id = typeof item?.id === 'string' ? item.id.trim() : '';
    if (!id) return [];
    const maxInputTokens = positiveInteger(item.maxInputTokens);
    return [{ id, credits: parseCredits(item.credits), ...(maxInputTokens ? { maxInputTokens } : {}) }];
  });
}

function decodeProductConfig(text) {
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    return [];
  }
  const direct = modelsFromConfig(parsed);
  if (direct.length || typeof parsed !== 'string') return direct;
  try {
    const decoded = zlib.gunzipSync(Buffer.from(parsed, 'base64')).toString('utf8');
    return modelsFromConfig(JSON.parse(decoded));
  } catch {
    return [];
  }
}

function readModelsJson(filePath) {
  try {
    return modelsFromConfig(JSON.parse(fs.readFileSync(filePath, 'utf8')));
  } catch {
    return [];
  }
}

function mergeCatalog(base, overrides) {
  const merged = new Map(base.map((model) => [model.id, model]));
  for (const override of overrides) {
    const previous = merged.get(override.id);
    merged.set(override.id, { ...previous, ...override, credits: override.credits ?? previous?.credits ?? null });
  }
  return [...merged.values()];
}

/** 读取本机 CodeBuddy/Workbuddy 模型目录；读不到时返回空数组。 */
function readModelCatalog(options = {}) {
  const envFile = (process.env.ACC_PRODUCT_CONFIG_PATH || '').trim();
  let base = envFile ? modelsFromConfigSafe(() => decodeProductConfig(fs.readFileSync(envFile, 'utf8'))) : [];
  if (!base.length) {
    const dir = options.localStorageDir || path.join(os.homedir(), '.codebuddy', 'local_storage');
    let files = [];
    try {
      files = fs.readdirSync(dir)
        .filter((name) => name.endsWith('.info'))
        .map((name) => {
          const full = path.join(dir, name);
          try { return { full, mtime: fs.statSync(full).mtimeMs }; } catch { return null; }
        })
        .filter(Boolean)
        .sort((a, b) => b.mtime - a.mtime);
    } catch {
      files = [];
    }
    for (const { full } of files) {
      try {
        const models = decodeProductConfig(fs.readFileSync(full, 'utf8').trim());
        if (models.length) { base = models; break; }
      } catch { /* 继续尝试下一份缓存 */ }
    }
  }
  const userModels = readModelsJson(options.userModelsPath || path.join(os.homedir(), '.codebuddy', 'models.json'));
  const projectModels = options.projectRoot !== null
    ? readModelsJson(path.join(options.projectRoot || process.cwd(), '.codebuddy', 'models.json'))
    : [];
  return mergeCatalog(mergeCatalog(base, userModels), projectModels);
}

function modelsFromConfigSafe(read) {
  try { return read(); } catch { return []; }
}

/** `auto` 或空值视为未指定：优先选偏好/免费模型，目录不可用时返回空串（交给 CLI 默认模型）。 */
function resolveWorkbuddyModel(explicit, catalog = readModelCatalog()) {
  const value = String(explicit || '').trim();
  if (value && value.toLowerCase() !== 'auto') return value;
  for (const rule of PREFERRED_MODELS) {
    const hit = catalog.find((m) => m.id === rule.id && (rule.credits === undefined || m.credits === rule.credits));
    if (hit) return hit.id;
  }
  const free = catalog.find((m) => m.credits === 0);
  return free ? free.id : '';
}

/** 从文本中提取第一个完整 JSON 对象/数组（支持代码围栏、前后解释文字、data 字符串多余尾括号）。 */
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
    this.model = resolveWorkbuddyModel(
      options.model || process.env.WORKBUDDY_MODEL || process.env.LOCAL_WORKBUDDY_MODEL || process.env.CODEBUDDY_DEFAULT_MODEL,
    );
    this.thinking = options.thinking;
    this.effort = options.effort;
    this.active = new Set();
  }

  buildOptions(schema, options) {
    const canUseTool = async (toolName) => {
      if (schema && toolName === STRUCTURED_OUTPUT_TOOL) return { behavior: 'allow' };
      return { behavior: 'deny', message: 'Smart Function 不允许执行工具：' + toolName };
    };
    const base = {
      ...(this.model ? { model: this.model } : {}),
      cwd: process.cwd(),
      permissionMode: 'default',
      settingSources: [],
      persistSession: false,
      ...(this.thinking ? { thinking: this.thinking } : {}),
      ...(this.effort || options.effort ? { effort: options.effort || this.effort } : {}),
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

  async complete(prompt, options = {}) {
    const schema = options.schema;
    const timeoutMs = options.timeoutMs || Number(process.env.WORKBUDDY_TIMEOUT_MS) || DEFAULT_TIMEOUT_MS;
    const sdkPrompt = await this.buildPrompt(prompt, options.attachments);
    const sdkOptions = this.buildOptions(schema, options);

    let queryHandle;
    let timer;
    let timedOut = false;
    let iterator;
    const timeoutPromise = new Promise((_, reject) => {
      timer = setTimeout(() => {
        timedOut = true;
        try { Promise.resolve(queryHandle?.interrupt()).catch(() => {}); } catch { /* 忽略中断异常 */ }
        reject(new Error('Workbuddy 调用超时（' + (timeoutMs / 1000).toFixed(0) + 's 内未返回）'));
      }, timeoutMs);
      timer.unref?.();
    });

    let text = '';
    let structuredOutput;
    try {
      queryHandle = query({ prompt: sdkPrompt, options: sdkOptions });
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
                text += (text ? '\n' : '') + part.text;
              }
            }
          }
          if (raw.type === 'result') {
            if (raw.subtype && raw.subtype !== 'success') {
              throw new Error('Workbuddy 执行失败：' + String(raw.error?.message || raw.error || raw.subtype));
            }
            if (raw.structured_output !== undefined) structuredOutput = raw.structured_output;
            if (!text.trim() && typeof raw.result === 'string') text = raw.result;
          }
        }
      })();
      await Promise.race([consume, timeoutPromise]);
    } catch (error) {
      if (timedOut) {
        try { Promise.resolve(queryHandle?.interrupt()).catch(() => {}); } catch { /* 忽略中断异常 */ }
        if (iterator?.return) void Promise.resolve(iterator.return()).catch(() => {});
        throw new Error('Workbuddy 调用超时（' + (timeoutMs / 1000).toFixed(0) + 's 内未返回）');
      }
      throw error instanceof Error && error.message.startsWith('Workbuddy')
        ? error
        : new Error('Workbuddy Agent SDK 调用失败：' + (error?.message || String(error)));
    } finally {
      clearTimeout(timer);
      this.active.delete(queryHandle);
    }

    if (!schema) {
      const content = text.trim();
      if (!content) throw new Error('Workbuddy SDK returned an empty response');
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
      throw new Error('Workbuddy 返回内容不是有效 JSON：' + text.trim().slice(0, 300));
    }
    return JSON.stringify(value);
  }

  async close() {
    const pending = [...this.active];
    this.active.clear();
    await Promise.allSettled(pending.map((item) => item.interrupt()));
  }
}

module.exports = {
  WorkbuddyProvider,
  resolveWorkbuddyModel,
  readModelCatalog,
  parseJsonValue,
  wrapStructuredSchema,
  unwrapStructuredOutput,
};
