const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { defaultModelsFor } = require('./provider-model-catalog');

const PROFILE_VERSION = 1;
const DEFAULT_PROFILE_TTL_MS = 6 * 60 * 60 * 1000;

function normalizeProvider(value) {
  const name = String(value || '').trim().toLowerCase();
  if (name === 'codebuddy') return 'workbuddy';
  if (name === 'auto' || name === '') return 'auto';
  if (name === 'copilot' || name === 'workbuddy') return name;
  throw new Error('不支持的 Smart Function provider：' + name + '。可选 auto、codebuddy/workbuddy、copilot。');
}

function normalizeTier(value) {
  const tier = String(value || 'normal').trim().toLowerCase();
  if (tier === 'flash') return 'fast';
  if (tier === 'strong' || tier === 'powerful') return 'power';
  if (tier === 'fast' || tier === 'normal' || tier === 'power') return tier;
  throw new Error('不支持的模型档位：' + tier + '。可选 fast、normal、powerful。');
}

function resolveProviderOrder(env = process.env) {
  const preferred = normalizeProvider(env.SMART_FUNC_PROVIDER || 'auto');
  const configured = String(env.SMART_FUNC_PROVIDER_ORDER || 'workbuddy,copilot')
    .split(',')
    .map((item) => normalizeProvider(item))
    .filter((item) => item !== 'auto');
  const unique = [...new Set(configured)];
  const order = preferred === 'auto'
    ? unique
    : [preferred, ...unique.filter((item) => item !== preferred)];
  if (preferred !== 'auto' && ['0', 'false', 'off', 'no'].includes(String(env.SMART_FUNC_PROVIDER_FALLBACK || '').toLowerCase())) {
    return [preferred];
  }
  return order.length ? order : ['workbuddy', 'copilot'];
}

function resolveModelRoute(provider, tierValue, env = process.env, explicitModel) {
  const name = normalizeProvider(provider);
  if (name === 'auto') throw new Error('模型路由必须先确定可用的 provider。');
  const tier = normalizeTier(tierValue);
  const suffix = tier.toUpperCase();
  if (name === 'workbuddy') {
    const tierModel = String(env['WORKBUDDY_' + suffix + '_MODEL'] || '').trim();
    const globalModel = String(env.WORKBUDDY_MODEL || '').trim();
    const chosen = String(explicitModel || tierModel || globalModel || '').trim();
    const model = chosen && chosen.toLowerCase() !== 'auto' ? chosen : null;
    const candidates = model ? [model] : (defaultModelsFor(name, tier).length ? defaultModelsFor(name, tier) : defaultModelsFor(name, 'normal'));
    const defaultEffort = tier === 'power' ? 'high' : tier === 'normal' ? 'medium' : 'low';
    return {
      provider: name,
      tier,
      model,
      requestedModel: candidates[0] || null,
      modelCandidates: candidates,
      effort: String(env['WORKBUDDY_' + suffix + '_EFFORT'] || env.WORKBUDDY_EFFORT || defaultEffort).trim(),
      thinking: tier === 'fast' ? { type: 'disabled' } : { type: 'enabled' },
      reasoningEffort: null,
      routeSource: explicitModel ? 'task-model-override' : tierModel ? 'tier-model-config' : globalModel ? 'global-model-config' : 'provider-tier-default',
    };
  }
  const tierModel = String(env['COPILOT_' + suffix + '_MODEL'] || '').trim();
  const globalModel = String(env.COPILOT_MODEL || 'auto').trim();
  const model = String(explicitModel || tierModel || globalModel || 'auto').trim();
  const defaultEffort = tier === 'power' ? 'high' : tier === 'normal' ? 'medium' : 'low';
  return {
    provider: name,
    tier,
    model,
    requestedModel: model,
    modelCandidates: [model],
    effort: null,
    thinking: null,
    reasoningEffort: String(env['COPILOT_' + suffix + '_REASONING_EFFORT'] || env.COPILOT_REASONING_EFFORT || defaultEffort).trim(),
    routeSource: explicitModel ? 'task-model-override' : tierModel ? 'tier-model-config' : globalModel ? 'global-model-config' : 'copilot-auto-model',
  };
}


function resolveAdvisorConfiguration(prefix, env = process.env, runtimeProfile = null, worker = null) {
  const key = (name) => prefix + "_" + name;
  const profileProvider = runtimeProfile && runtimeProfile.selected_provider;
  const explicitProvider = String(env[key("PROVIDER")] || "").trim();
  const smartProvider = String(env.SMART_FUNC_PROVIDER || "auto").trim();
  const selected = explicitProvider || profileProvider
    || (smartProvider.toLowerCase() !== "auto" ? smartProvider : "");
  if (!selected) {
    return { available: false, reason: "未检测到可用 Smart Function 客户端；请先执行 smart:preflight，或配置 ADVISOR_PROVIDER。" };
  }

  let provider;
  try { provider = normalizeProvider(selected); }
  catch (error) { return { available: false, reason: error.message }; }

  const workerProviderInput = String(worker && worker.provider || env[key("WORKER_PROVIDER")] || "").trim().toLowerCase();
  const workerProvider = workerProviderInput === "codebuddy" ? "workbuddy" : workerProviderInput;
  const workerModel = String(worker && worker.model || env[key("WORKER_MODEL")] || "").trim();
  const effort = String(env[key("EFFORT")] || "high").trim().toLowerCase();
  const reasoningEffort = String(env[key("REASONING_EFFORT")] || "high").trim().toLowerCase();

  if (!["copilot", "workbuddy"].includes(provider)) {
    return { available: false, reason: "Advisor Provider 只支持已接入的 Copilot 或 WorkBuddy。" };
  }
  if (!workerProvider || workerProvider === "auto" || !/^[a-z][a-z0-9-]{0,31}$/.test(workerProvider)) {
    return { available: false, reason: "Advisor 调用必须携带 Executor 的真实 Provider 标识。" };
  }
  if (!workerModel || workerModel.toLowerCase() === "auto" || workerModel.toLowerCase() === "unknown") {
    return { available: false, reason: "Advisor 调用必须携带 Executor 的真实模型标识。" };
  }
  if (!["medium", "high", "xhigh", "max"].includes(effort)
    || !["medium", "high", "xhigh", "max"].includes(reasoningEffort)) {
    return { available: false, reason: "Advisor 必须使用 medium 或更高的推理强度。" };
  }

  let advisorModel = String(env[key("MODEL")] || "").trim();
  if (!advisorModel) {
    const configuredPowerModel = String(env[provider === "workbuddy" ? "WORKBUDDY_POWER_MODEL" : "COPILOT_POWER_MODEL"] || "").trim();
    const catalogPowerModel = defaultModelsFor(provider, "power")[0] || "";
    advisorModel = configuredPowerModel || catalogPowerModel;
  }
  if (!advisorModel || advisorModel.toLowerCase() === "auto") {
    return { available: false, reason: "Advisor 必须指定可识别的 Power 模型，不能使用 auto。" };
  }
  if (workerModel.toLowerCase() === advisorModel.toLowerCase()) {
    return { available: false, reason: "Executor 与 Advisor 不能使用同一个模型标识；请配置不同的 ADVISOR_PROVIDER 或 ADVISOR_MODEL。" };
  }

  const modelRoute = resolveModelRoute(provider, "power", env, advisorModel);
  const sameProvider = workerProvider === provider;
  return {
    available: true,
    provider,
    workerProvider,
    workerModel,
    advisorModel,
    tier: "power",
    effort,
    reasoningEffort,
    independence: sameProvider ? "same-provider-different-model" : "different-provider-different-model",
    modelPair: { workerProvider, workerModel, advisorProvider: provider, advisorModel },
    modelCandidates: modelRoute.modelCandidates,
    modelRouteSource: modelRoute.routeSource,
    routeSource: explicitProvider ? "advisor-provider-config" : profileProvider ? "startup-preflight" : "smart-function-provider-config",
  };
}

function getGlobalProfilePath(env = process.env) {
  const configured = String(env.SMART_FUNC_PROFILE_PATH || '').trim();
  return configured ? path.resolve(configured) : path.join(os.homedir(), '.saga-deep-research', 'smart-function-profile.json');
}

async function resolveRuntimeProfilePath(workdir, explicitRelativePath = null, env = process.env) {
  const root = path.resolve(workdir);
  if (explicitRelativePath) {
    if (path.isAbsolute(explicitRelativePath)) throw new Error("runtime profile 必须使用研究工作目录内的相对路径。");
    const candidate = path.resolve(root, explicitRelativePath);
    const relative = path.relative(root, candidate);
    if (relative === ".." || relative.startsWith(".." + path.sep) || path.isAbsolute(relative)) {
      throw new Error("runtime profile 路径越出研究工作目录。");
    }
    return { path: candidate, source: "explicit-run-profile" };
  }

  try {
    const context = JSON.parse(await fs.readFile(path.join(root, "context.json"), "utf8"));
    const runId = context && context.execution && context.execution.active_run_id;
    if (typeof runId === "string" && /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/.test(runId)) {
      return {
        path: path.join(root, "runs", runId, "smart-function-preflight.json"),
        source: "active-run-profile",
        runId,
      };
    }
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  return { path: getGlobalProfilePath(env), source: "global-profile" };
}

async function loadRuntimeProfile(filePath, now = Date.now()) {
  let raw;
  try {
    raw = await fs.readFile(filePath, 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT') return { available: false, reason: '尚未执行 Smart Function 启动检测。', path: filePath };
    throw error;
  }
  let profile;
  try {
    profile = JSON.parse(raw);
  } catch {
    return { available: false, reason: 'Smart Function 检测记录 JSON 已损坏，请重新执行 smart:preflight。', path: filePath };
  }
  if (!profile || profile.schema_version !== PROFILE_VERSION || !Array.isArray(profile.attempts)) {
    return { available: false, reason: 'Smart Function 检测记录格式无效。', path: filePath, profile };
  }
  if (profile.status !== 'available' || !['copilot', 'workbuddy'].includes(profile.selected_provider)) {
    return { available: false, reason: profile.reason || '启动检测没有找到可用客户端。', path: filePath, profile };
  }
  const expiresAt = Date.parse(profile.expires_at || '');
  if (!Number.isFinite(expiresAt) || expiresAt <= now) {
    return { available: false, reason: 'Smart Function 启动检测记录已过期，请重新执行 smart:preflight。', path: filePath, profile };
  }
  const selected = profile.attempts.find((item) => item.provider === profile.selected_provider && item.status === 'available');
  if (!selected) return { available: false, reason: '检测记录没有匹配的可用客户端。', path: filePath, profile };
  return { available: true, provider: profile.selected_provider, path: filePath, profile, selected };
}

module.exports = {
  PROFILE_VERSION,
  DEFAULT_PROFILE_TTL_MS,
  normalizeProvider,
  normalizeTier,
  resolveProviderOrder,
  resolveModelRoute,
  resolveAdvisorConfiguration,
  getGlobalProfilePath,
  resolveRuntimeProfilePath,
  loadRuntimeProfile,
};