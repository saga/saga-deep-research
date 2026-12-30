#!/usr/bin/env node
const fs = require('node:fs/promises');
const path = require('node:path');
const { z } = require('zod');
const { smartFunc } = require('./smart-task');
const { appendExecutionEvent } = require('./lib/execution-events');
const {
  PROFILE_VERSION,
  DEFAULT_PROFILE_TTL_MS,
  resolveProviderOrder,
  resolveModelRoute,
  getGlobalProfilePath,
} = require('./smart-runtime');

const PROBE_SCHEMA = z.object({
  status: z.literal('ready'),
  provider: z.enum(['copilot', 'workbuddy']),
}).strict();

function parseArgs(argv) {
  const options = { workdir: null, run: null, output: null, timeoutMs: 12000, ttlMs: DEFAULT_PROFILE_TTL_MS, localOnly: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--workdir') options.workdir = argv[++i];
    else if (arg === '--run') options.run = argv[++i];
    else if (arg === '--output') options.output = argv[++i];
    else if (arg === '--timeout-ms') options.timeoutMs = Number(argv[++i]);
    else if (arg === '--ttl-hours') options.ttlMs = Number(argv[++i]) * 60 * 60 * 1000;
    else if (arg === '--local-only') options.localOnly = true;
    else if (arg === '--help' || arg === '-h') options.help = true;
    else throw new Error('不支持的参数：' + arg);
  }
  if (!options.help && !options.workdir) throw new Error('必须提供 --workdir。');
  if (options.run && !/^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/.test(options.run)) {
    throw new Error('--run 必须是 1 到 64 个字符的运行 ID。');
  }
  if (!Number.isInteger(options.timeoutMs) || options.timeoutMs < 3000 || options.timeoutMs > 60000) {
    throw new Error('--timeout-ms 必须是 3000 到 60000 之间的整数。');
  }
  if (!Number.isFinite(options.ttlMs) || options.ttlMs < 60000 || options.ttlMs > 7 * 24 * 60 * 60 * 1000) {
    throw new Error('--ttl-hours 必须在 1/60 到 168 小时之间。');
  }
  return options;
}

function within(root, candidate) {
  const relative = path.relative(root, candidate);
  return relative === '' || (relative !== '..' && !relative.startsWith('..' + path.sep) && !path.isAbsolute(relative));
}

function isRawOriginal(candidate) {
  const parts = path.resolve(candidate).split(path.sep).filter(Boolean);
  return parts.some((part, index) => part === 'raw' && parts[index + 1] === 'original');
}

function safeError(error) {
  return String(error && error.message || error)
    .replace(/(Bearer\s+)[A-Za-z0-9._-]+/gi, '$1[REDACTED]')
    .replace(/(CODEBUDDY_AUTH_TOKEN|COPILOT_GITHUB_TOKEN|GITHUB_TOKEN)[=:]\s*\S+/gi, '$1=[REDACTED]')
    .slice(0, 600);
}

async function writeJson(filePath, value) {
  await fs.mkdir(path.dirname(filePath), { recursive: true, mode: 0o700 });
  const tempPath = filePath + '.tmp-' + process.pid;
  await fs.writeFile(tempPath, JSON.stringify(value, null, 2) + '\n', { encoding: 'utf8', mode: 0o600, flag: 'wx' });
  await fs.rename(tempPath, filePath);
}

async function resolveSafeWorkdirOutput(workdir, relativePath) {
  if (path.isAbsolute(relativePath)) throw new Error('输出文件必须使用研究工作目录内的相对路径。');
  const candidate = path.resolve(workdir, relativePath);
  if (!within(workdir, candidate) || isRawOriginal(candidate)) {
    throw new Error('检测记录必须位于研究工作目录内且不能写入 raw/original。');
  }
  let parent = path.dirname(candidate);
  while (within(workdir, parent)) {
    try {
      const realParent = await fs.realpath(parent);
      if (!within(workdir, realParent) || isRawOriginal(realParent)) {
        throw new Error('检测记录的父目录符号链接指向研究工作目录之外或 raw/original。');
      }
      break;
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
      const next = path.dirname(parent);
      if (next === parent) throw error;
      parent = next;
    }
  }
  return candidate;
}

async function runSmartPreflight({
  env = process.env,
  smartFuncImpl = smartFunc,
  timeoutMs = 12000,
  ttlMs = DEFAULT_PROFILE_TTL_MS,
  outputPath = null,
  localOnly = false,
  globalProfilePath = getGlobalProfilePath(env),
  eventWorkdir = null,
  eventReference = null,
  now = new Date(),
} = {}) {
  const enabled = !['0', 'false', 'off', 'no'].includes(String(env.SMART_FUNC_ENABLED || '').trim().toLowerCase());
  const attempts = [];
  let selected = null;
  let reason = null;
  if (localOnly) {
    reason = '本轮研究数据策略为 local-only，未探测或调用外部模型。';
  } else if (enabled) {
    const order = resolveProviderOrder(env);
    for (const provider of order) {
      const route = resolveModelRoute(provider, 'fast', env);
      const started = Date.now();
      try {
        const result = await smartFuncImpl({
          prompt: [
            '这是 Smart Function 启动连通性检测，不是研究任务。',
            '不要访问文件、网络或工具。',
            '只返回 JSON：{"status":"ready","provider":"' + provider + '"}。',
          ].join('\n'),
          context: { purpose: 'startup_connectivity_probe', contains_research_material: false },
          schema: PROBE_SCHEMA,
          provider,
          model: route.model || undefined,
          tier: 'fast',
          effort: 'low',
          thinking: { type: 'disabled' },
          reasoningEffort: 'low',
          timeoutMs,
        });
        const parsed = PROBE_SCHEMA.parse(result);
        if (parsed.provider !== provider) throw new Error('探测响应中的 provider 与实际客户端不一致。');
        const item = {
          provider,
          status: 'available',
          requested_tier: 'fast',
          requested_model: route.requestedModel,
          model_candidates: route.modelCandidates,
          duration_ms: Date.now() - started,
        };
        attempts.push(item);
        selected = item;
        break;
      } catch (error) {
        attempts.push({
          provider,
          status: 'unavailable',
          requested_tier: 'fast',
          requested_model: route.requestedModel,
          model_candidates: route.modelCandidates,
          duration_ms: Date.now() - started,
          error: safeError(error),
        });
      }
    }
    if (!selected) reason = 'CodeBuddy 与 Copilot Client 均未通过实际模型请求检测。';
  } else {
    reason = 'SMART_FUNC_ENABLED 已关闭，未执行外部模型探测。';
  }

  const checkedAt = now.toISOString();
  const profile = {
    schema_version: PROFILE_VERSION,
    status: selected ? 'available' : localOnly || !enabled ? 'disabled' : 'unavailable',
    selected_provider: selected ? selected.provider : null,
    selected_client: selected ? (selected.provider === 'workbuddy' ? 'CodeBuddy CLI / WorkBuddy Agent SDK' : 'Microsoft Copilot SDK') : null,
    checked_at: checkedAt,
    expires_at: new Date(now.getTime() + ttlMs).toISOString(),
    timeout_ms: timeoutMs,
    provider_order: resolveProviderOrder(env),
    attempts,
    reason,
    probe_payload: '固定连通性提示，不包含研究主题、文件或用户材料。',
  };

  if (globalProfilePath && !localOnly) await writeJson(globalProfilePath, profile);
  if (outputPath && (localOnly || path.resolve(outputPath) !== path.resolve(globalProfilePath))) await writeJson(outputPath, profile);
  if (eventWorkdir && outputPath) {
    const reference = eventReference || path.relative(eventWorkdir, outputPath).split(path.sep).join('/');
    await appendExecutionEvent({
      workdir: eventWorkdir,
      references: [reference],
      event: {
        event_type: 'client_preflight',
        task_type: 'smart-preflight',
        status: profile.status,
        provider: profile.selected_provider,
        requested_tier: 'fast',
        requested_model: selected ? selected.requested_model : null,
        attempts: profile.attempts,
        checked_at: profile.checked_at,
        expires_at: profile.expires_at,
        reason: profile.reason,
      },
    });
  }
  return profile;
}

async function main(argv = process.argv.slice(2)) {
  const options = parseArgs(argv);
  if (options.help) {
    process.stdout.write(
      '用法：npm run smart:preflight -- --workdir <研究目录> [--run <run-id>] [--timeout-ms 12000] [--ttl-hours 6] [--output <相对路径>]\n' +
      '按优先顺序实际测试 CodeBuddy 与 Copilot Client；只发送固定探测提示，不发送研究材料。\n' +
      '--local-only 可跳过本轮外部检测，且不会覆盖用户目录中的全局检测记录。\n'
    );
    return;
  }
  const workdir = await fs.realpath(path.resolve(options.workdir));
  const relativeOutput = options.output || (options.run
    ? path.join('runs', options.run, 'smart-function-preflight.json')
    : path.join('runtime', 'smart-function-preflight.json'));
  if (path.isAbsolute(relativeOutput)) throw new Error('输出文件必须使用研究工作目录内的相对路径。');
  const outputPath = await resolveSafeWorkdirOutput(workdir, relativeOutput);
  const profile = await runSmartPreflight({
    timeoutMs: options.timeoutMs,
    ttlMs: options.ttlMs,
    outputPath,
    localOnly: options.localOnly,
    eventWorkdir: workdir,
    eventReference: relativeOutput,
  });
  process.stdout.write(JSON.stringify({
    status: profile.status,
    selected_provider: profile.selected_provider,
    selected_client: profile.selected_client,
    attempts: profile.attempts,
    output: path.relative(workdir, outputPath).split(path.sep).join('/'),
    global_profile: getGlobalProfilePath(),
    expires_at: profile.expires_at,
    reason: profile.reason,
  }, null, 2) + '\n');
}

if (require.main === module) {
  main().catch((error) => {
    process.stderr.write('Smart Function 启动检测失败：' + error.message + '\n');
    process.exitCode = 1;
  });
}

module.exports = { PROBE_SCHEMA, parseArgs, runSmartPreflight, resolveSafeWorkdirOutput, within, isRawOriginal, safeError };