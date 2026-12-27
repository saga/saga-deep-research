# ADR-0019：宿主子代理适配与按任务选模型

- 状态：已接受
- 日期：2026-12-28

## 背景

主 Skill 已定义 Flash / Normal / Power 模型分层，但 Skill 本身不能指定模型；WorkBuddy 和 GitHub Copilot 都通过子代理/自定义代理的 frontmatter 决定子任务模型。两边的代理目录、字段名和模型标识不同：WorkBuddy 读取 `.codebuddy/agents/*.md`，使用 `model` / `effort` / `tools`；Copilot 读取 `.github/agents/*.agent.md`，使用 `model` / `reasoning-effort` / 工具别名。

## 决策

- 仓库为三个需要独立模型或独立上下文的角色提供薄封装子代理：
  - `source-screening`：Flash / lite，批量筛选、元数据提取、短摘要和标签建议；
  - `synthesis`：Power / reasoning，最终跨章节综合和报告修订；
  - `research-gate`：独立 Gate 审查，默认模型与 synthesis 不同供应商，并优先与 Creator 不同。
- WorkBuddy 定义放在 `.codebuddy/agents/`，Copilot 定义放在 `.github/agents/`；两套保持同名、同职责、同输入输出契约。
- 子代理只写角色、输入输出契约和边界；方法正文仍以 `.skills/<name>/SKILL.md` 为唯一来源，不在 agent 文件中复制整套方法。
- 模型字段属于宿主适配层，不是通用档位名。WorkBuddy 使用 `lite` / `reasoning` 或具体模型 ID；Copilot 使用当前账号可用的模型 ID。模型不可用时由用户或主 Agent 在宿主配置中调整，不静默降级。
- 子代理只写主 Agent 指定路径，不并发覆盖 `context.json`、来源索引或报告；共享上下文由主 Agent 合并。
- 不引入新的研究运行时、任务编排器或脚本级模型路由。

## 影响

- ADR-0012 的“Skills 不绑定特定模型、SDK 或 Agent 框架”继续有效：模型选择被隔离在可选的宿主适配层，Skills 仍是平台无关的方法正文。
- ADR-0018 的“脚本不提供 Flash / Normal / Power 自动路由”继续有效：宿主子代理路由与脚本内 Smart Function 是两条独立通道。
- Copilot cloud agent 不应用自定义代理的 `model`，也不支持子代理编排；本适配仅面向 VS Code Copilot 和 Copilot CLI。
- WorkBuddy 桌面版当前以 `CODEBUDDY_LIBRARY_RUNTIME=1` 运行，内置 CLI 在该模式下不加载项目自定义子代理；`.codebuddy/agents/` 适配面向 WorkBuddy Code CLI，桌面版需等待产品支持或改用内置/插件 agent。
- `.skills/` 不是两个宿主的默认技能发现目录；子代理正文显式读取 `.skills/<name>/SKILL.md`，不依赖宿主技能自动发现。
