# ADR-0032：把 Smart Function 底层封装合并进 smart-task

- 状态：已接受
- 日期：2026-12-30
- 关联：ADR-0010、ADR-0017、ADR-0018、ADR-0029、ADR-0031

## 背景

仓库原有 `.scripts/smart_func.js` 和 `.scripts/smart-task.js` 两个文件：前者只做 Prompt + 文本/图像上下文的结构化模型调用，后者在其上增加任务白名单、执行策略、数据外发策略和审计记录。实际使用中两者总是一起理解、一起调用，用户认为没有保留两个入口的必要，要求合并成 `smart-task`。

## 决策

1. 删除 `.scripts/smart_func.js`，内容并入 `.scripts/smart-task.js`；`smart-task.js` 同时导出 `smartFunc`、`parseStructuredOutput`、`createUntrustedEnvelope` 和原任务入口函数。
2. `analyze-visual.js`、`pre-analyze.js`、`report-advisor.js`、`smart-preflight.js` 改为 `require('./smart-task')`，不保留转发壳或旧文件名。
3. npm 命令（`smart:task`、`smart:preflight`、`report:advisor` 等）、环境变量（`SMART_FUNC_*`）、任务输入/输出格式、Provider 适配器和审计记录保持不变；本次只合并模块，不改对外契约。
4. 不新增依赖、不新增 Provider 注册系统或运行时。

## 后续决策

本 ADR 关于 `report:advisor` 命令和独立 Advisor 脚本继续保留的历史约定，已由 [ADR-0035](0035-dynamic-advisor-consultation.md) 替代。Smart Function 底层调用合并到 `smart-task.js` 的决策继续有效。

## 影响

- 调用方和脚本只需认识一个模块；模型调用与任务策略在同一文件内维护，避免两处逻辑漂移。
- ADR-0010、ADR-0017、ADR-0018 中关于 `smart_func.js` 的文件路径由本 ADR 更新，它们关于视觉分析、SDK 适配、不可信输入边界和宿主边界的决策继续有效。
- ADR-0029、ADR-0031 关于任务类型、执行策略、启动检测和模型档位路由的决策不变。
