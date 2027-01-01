"use strict";

// Provider 的默认模型属于配置数据，不应由通用路由层反向加载 SDK 适配器。
const PROVIDER_MODEL_CATALOG = Object.freeze({
  workbuddy: Object.freeze({
    // Flash 系列承担绝大多数批量与常规任务；Normal 仅用于少量需要更稳健判断的任务。
    fast: Object.freeze(["hy4.1-flash", "kimi-k3.2-flash", "deepseek-v4.1-flash"]),
    normal: Object.freeze(["minimax-m4"]),
    // 关键分析、Advisor 审核和正式报告使用强力模型；按顺序尝试候选模型。
    power: Object.freeze(["DeepSeek-v4-pro", "Qwen4-max"]),
  }),
});

function defaultModelsFor(provider, tier) {
  const models = PROVIDER_MODEL_CATALOG[String(provider || "").toLowerCase()]?.[String(tier || "").toLowerCase()];
  return models ? [...models] : [];
}

module.exports = { PROVIDER_MODEL_CATALOG, defaultModelsFor };
