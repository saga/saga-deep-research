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


function resolveAdvisorConfiguration(prefix, env = process.env, runtimeProfile = null) {
  const key = (name) => prefix + "_" + name;
  const fallback = (name) => prefix === "RESEARCH_ADVISOR"
    ? env[key(name)] || env["REPORT_ADVISOR_" + name]
    : env[key(name)];
  const profileProvider = runtimeProfile && runtimeProfile.selected_provider;
  const explicitProvider = String(fallback("PROVIDER") || "").trim();
  const smartProvider = String(env.SMART_FUNC_PROVIDER || "auto").trim();
  const selected = explicitProvider || profileProvider
    || (smartProvider.toLowerCase() !== "auto" ? smartProvider : "");
  if (!selected) {
    return { available: false, reason: "尚未检测到可用 Smart Function 客户端；请先执行 smart:preflight，或显式配置 Advisor Provider。" };
  }

  let provider;
  try { provider = normalizeProvider(selected); }
  catch (error) { return { available: false, reason: error.message }; }

  const workerProviderInput = String(fallback("WORKER_PROVIDER") || "").trim().toLowerCase();
  const workerProvider = workerProviderInput === "codebuddy" ? "workbuddy" : workerProviderInput;
  const workerModel = String(fallback("WORKER_MODEL") || "").trim();
  const tier = normalizeTier(fallback("TIER") || "power");
  const effort = String(fallback("EFFORT") || "high").trim().toLowerCase();
  const reasoningEffort = String(fallback("REASONING_EFFORT") || "high").trim().toLowerCase();
  let advisorModel = String(fallback("MODEL") || "").trim();

  if (!["copilot", "workbuddy"].includes(provider)) {
    return { available: false, reason: "Advisor Provider 只支持已接入的 Copilot 或 WorkBuddy。" };
  }
  if (!workerProvider) return { available: false, reason: "必须配置 " + key("WORKER_PROVIDER") + "，不能猜测 Creator 当前模型供应商。" };
  if (workerProvider === "auto" || !/^[a-z][a-z0-9-]{0,31}$/.test(workerProvider)) {
    return { available: false, reason: key("WORKER_PROVIDER") + " 必须是有效的具体供应商标识，不能使用 auto 或别名错误。" };
  }
  if (!workerModel || workerModel.toLowerCase() === "auto") {
    return { available: false, reason: "必须配置 " + key("WORKER_MODEL") + "，明确 Creator 当前实际模型。" };
  }
  if (tier !== "power") return { available: false, reason: "Advisor 必须使用 Power 档位。" };
  if (!["medium", "high", "xhigh", "max"].includes(effort)
    || !["medium", "high", "xhigh", "max"].includes(reasoningEffort)) {
    return { available: false, reason: "Advisor 必须使用 medium 或更高的推理强度。" };
  }

  const defaultRoute = resolveModelRoute(provider, tier, env);
  if (!advisorModel) advisorModel = defaultRoute.requestedModel;
  if (provider === "workbuddy" && !defaultRoute.modelCandidates.includes(advisorModel)) {
    return { available: false, reason: "Advisor 模型不在 WorkBuddy Power 模型配置候选列表中；请设置 WORKBUDDY_POWER_MODEL 或选择当前配置的 Power 模型。" };
  }
  const modelRoute = resolveModelRoute(provider, tier, env, advisorModel);
  if (!advisorModel || advisorModel.toLowerCase() === "auto") {
    return { available: false, reason: "Advisor 必须指定具体的 Power 模型，不能使用 auto。" };
  }
  const sameProvider = workerProvider === provider;
  if (sameProvider && workerModel.toLowerCase() === advisorModel.toLowerCase()) {
    return { available: false, reason: "Worker 与 Advisor 不能使用同一供应商的同一模型；请选择另一模型或另一供应商。" };
  }

  return {
    available: true, provider, workerProvider, workerModel, advisorModel, tier,
    effort, reasoningEffort,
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