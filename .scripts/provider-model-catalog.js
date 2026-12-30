"use strict";

// Provider 的默认模型属于配置数据，不应由通用路由层反向加载 SDK 适配器。
const PROVIDER_MODEL_CATALOG = Object.freeze({
  workbuddy: Object.freeze({
    fast: Object.freeze(["hy4.1-flash", "kimi-k3.2-flash", "deepseek-v4.1-flash"]),
    normal: Object.freeze(["kimi-k3.2-flash", "hy4.1-flash", "deepseek-v4.1-flash"]),
    power: Object.freeze(["minimax-m4"]),
  }),
});

function defaultModelsFor(provider, tier) {
  const models = PROVIDER_MODEL_CATALOG[String(provider || "").toLowerCase()]?.[String(tier || "").toLowerCase()];
  return models ? [...models] : [];
}

module.exports = { PROVIDER_MODEL_CATALOG, defaultModelsFor };
