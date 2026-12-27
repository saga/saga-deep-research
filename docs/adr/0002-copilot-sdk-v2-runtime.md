# ADR-0002：在隔离且限制工具的运行时中使用 Microsoft Copilot SDK v2

- 状态：部分保留（仅 Smart Function 的 SDK 子进程隔离实现适用；原 Workflow 设计已废弃）
- 日期：2026-12-27

## 背景

项目需要受支持的模型集成，同时确保网页搜索和来源读取由 Workflow 控制。此前 GitHub 范围的 SDK 包已由 Microsoft 的 `@microsoft/copilot-sdk` 包取代。在应用进程内运行 SDK，也会让 SDK 与 Workflow 共用故障边界。

## 决策

使用 `@microsoft/copilot-sdk` v2。创建会话时使用 `empty` 模式，并提供空的可用工具列表。通过 `RuntimeConnection.forSpawnedStdio()` 运行 SDK，使 SDK 运行时作为子进程运行，不与 Workflow 共用进程。模型选择和 Copilot 主目录通过环境变量配置。

## 影响

- Agent 无法自行调用 Shell、文件系统、浏览器或其他 Copilot 工具；研究 I/O 由 Workflow Provider 负责。
- 子进程提供进程隔离，但不能替代宿主进程中的超时、错误处理和生命周期清理。
- SDK 升级必须检查 v2 API 和运行时行为；仅修改包名不构成有效迁移。
- 需要受支持的 Node.js 运行时及平台对应的 SDK 运行依赖。
