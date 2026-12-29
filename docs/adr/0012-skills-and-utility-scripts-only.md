# ADR-0012：仓库定位为 Skills 与辅助脚本集合

- 状态：已接受
- 日期：2026-12-27

## 背景

仓库的核心价值是可跨模型和 Agent 平台复用的 Deep Research 方法论与 Skills。此前逐步加入的 ResearchEngine、Provider、运行时任务存储、CLI 和工作流校验代码，使仓库偏离了这一定位，并形成了一个独立应用的结构和运行时依赖。

## 决策

- 仓库只维护研究方法、Skills、文档和必要的辅助脚本，不作为独立应用发布。
- 研究规划、搜索、阅读、证据分析、迭代和报告综合由调用方当前的 Agent 执行；本仓库不实现第二套研究编排运行时。
- 所有可执行代码统一放在 `.scripts/`。不设置 `src/` 或顶层 `scripts/`。
- 保留 Smart Function、Office/PDF 提取和视觉语义分析等明确的辅助工具；模型 SDK 适配代码仅供 Smart Function 使用。
- Skills 遵循 Agent Skills 标准：每个技能使用 `.skills/<kebab-case-name>/SKILL.md`，并通过 YAML frontmatter 声明与目录名一致的 `name` 和简洁的 `description`。不使用 `index.md` 作为技能入口，不保留空技能目录。
- Skills 正文使用普通 Markdown，不要求安装特定 Agent SDK 或使用特定模型供应商。辅助工具是可选项，不是使用 Skills 的前置条件。
- 原始材料目录（`topics/<topic-slug>/raw/original/`）保持只读。

## 影响

- 删除 ResearchEngine、Web Provider、运行时任务存储、Workflow 校验、CLI 和与其绑定的测试/运行脚本；这不包括研究工作目录中的 `context.json`、证据文件或研究产物。
- 移除面向独立研究运行时的启动、调度和恢复命令。研究状态恢复由 Agent 读取工作目录中的共享上下文和持久化材料完成，不由本仓库的 Workflow Runtime 执行。
- ADR-0001 中由独立 Workflow 编排 Agent 的架构已废弃；ADR-0002 仅保留 Smart Function 使用 SDK 子进程隔离的实现原则。ADR-0003 的研究上下文、检查点和证据溯源，以及 ADR-0006 的原始输入和中间产物持久化继续有效，并按 Agent 工作目录方式实施。ADR-0004 的按需并行原则、ADR-0005 的原始材料只读原则和 ADR-0007 的模型无关/代码优先方法继续适用。ADR-0008 及之后关于证据质量、文档提取、视觉分析和实体抽取的方法性决策继续适用。
- 未来若确实需要独立应用，应在单独仓库实现并复用本仓库 Skills，而不是把应用运行时重新放回这里。
