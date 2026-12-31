# ADR-0033：Provider 模型目录与通用模型路由解耦

- 状态：已采纳
- 日期：2026-12-31
- 关联：ADR-0017、ADR-0031、ADR-0032、ADR-0035

## 背景

通用 `smart-runtime.js` 曾直接执行 `require("./providers/workbuddy")` 读取 `MODEL_TIERS`。这让通用模型路由依赖某个 SDK 适配器；`report-advisor.js` 也直接导入相同常量，使 Advisor 配置同样被 WorkBuddy 模块绑定。新增 Provider 时，通用层可能因此加载不需要的 SDK、触发依赖副作用，并把 Provider 的实现细节泄漏到上层。

## 决策

1. Provider 的默认模型候选属于配置数据，统一放在 `.scripts/provider-model-catalog.js`，不放在 SDK 适配器里。
2. `smart-runtime.js` 只依赖 Provider 模型目录和通用路由规则，不得导入 `providers/<name>.js`。
3. WorkBuddy SDK 适配器可消费模型目录来构建自身 fallback 链；适配器负责 SDK 调用、认证/错误处理和结构化输出，不定义通用任务档位语义。
4. 动态 Advisor 咨询通过 `advisor-consultation` 复用 `resolveAdvisorConfiguration` / `resolveModelRoute`，不自行读取某个 Provider 的模型常量；不再维护 Report / Research Design 两套调用入口。
5. 新增 Provider 时，只需增加独立配置与对应 SDK 适配器；通用路由层不得新增针对某一个 Provider SDK 的直接 require。

## 后果

- WorkBuddy 与 Copilot 的路由边界清晰，通用测试不需要初始化 WorkBuddy SDK。
- Provider 默认模型列表仍是静态配置；模型 ID 更新需要改模型目录和对应测试。
- 该目录是轻量配置模块，不引入动态插件加载器或完整 Provider 注册框架。
