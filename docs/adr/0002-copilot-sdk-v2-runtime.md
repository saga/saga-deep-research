# ADR-0002：Smart Function 使用隔离且禁用工具的 Microsoft Copilot SDK v2

- 状态：部分保留（仅 Smart Function 的 Copilot 子进程隔离实现适用）
- 日期：2026-12-27

## 背景

仓库不再实现独立的研究 Workflow Runtime。模型 SDK 只用于明确的辅助能力，其中 Smart Function 需要对文本和图像执行结构化分析。SDK 子进程不应因此获得 Shell、文件系统、浏览器或其他不必要的工具权限。

## 决策

- Smart Function 的 Copilot 提供方使用 `@microsoft/copilot-sdk` v2，适配代码位于 `.scripts/providers/copilot.js`。
- CopilotClient 使用 `mode: 'empty'`，创建会话时提供空的工具列表。
- 使用 `RuntimeConnection.forSpawnedStdio()` 启动 SDK 子进程，避免 SDK 运行时与调用脚本共享进程故障边界。
- 模型和 Copilot 主目录通过环境变量配置；GitHub Token 仅在调用配置中明确提供时传入。
- 该适配器只服务于 Smart Function，不承担网页搜索、来源读取、研究任务编排或研究状态管理。Workbuddy 是 Smart Function 的另一种可选提供方。

## 影响

- Smart Function 的模型调用不依赖 Copilot Shell、文件系统或浏览器工具。
- 子进程隔离不等于完整安全沙箱；宿主仍须负责输入文件访问、超时、错误处理和进程生命周期。
- SDK 升级必须检查 v2 API 和实际运行行为；仅修改依赖版本不构成有效迁移。
- Skills 和核心研究方法不依赖 Copilot SDK；未使用 Smart Function 的研究不需要启动该 SDK。
