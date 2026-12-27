# 仓库协作指南

## 项目定位

- 本仓库是 Deep Research 方法、Agent Skills 和少量辅助脚本集合，不是独立应用。
- Skills 是核心；代码只解决明确的文件处理或模型调用需求。
- 所有代码统一放在 `.scripts/`，不要创建 `src/` 或第二个脚本目录。
- Skill 使用 `.skills/<name>/SKILL.md`，文件必须包含 YAML frontmatter：`name` 与 `description`。名称使用小写 kebab-case，且与目录名一致。
- 宿主子代理只做薄封装：WorkBuddy 使用 `.codebuddy/agents/<name>.md`，GitHub Copilot 使用 `.github/agents/<name>.agent.md`；方法正文留在 `.skills/<name>/SKILL.md`，不要在 agent 正文重复整套方法。
- 主入口 `.skills/deep-research/SKILL.md` 使用 Markdown Workflow 声明研究任务、阶段路由和人工决策节点；详细方法按需放在 `references/` 和专项 Skill 中，不要求主入口承载全部方法论。
- 正文使用中文；代码标识符、协议字段和必要的枚举值保留英文。

## 不要自创约束

不要把推测、临时方案或个人偏好伪装成用户要求、项目规则或架构事实。

- 修改设计前，检查用户明确要求、现有 ADR、AGENTS、README、Skills、实际代码和相关提交历史。
- 区分用户明确要求、已接受的架构决策、当前代码限制、可调整默认值和未经验证的推测。
- 没有依据时，将内容标记为建议或假设；不得凭空增加目录、工具、模型、供应商、Agent、工作流或存储方面的禁令。
- 删除某个运行时或实现，不代表背后的研究方法、持久化要求或安全原则自动失效；修改 ADR 时保留仍有效的部分。
- 修改前检查引用关系；区分实际问题、风险和建议，不声称完成未实际检查的范围。

## 研究工作目录与产物位置

- 在本仓库中开展的持续性研究，默认使用 `topics/<topic-slug>/` 作为该主题的持久工作目录。
- 主题目录可包含 `context.json`、来源材料、提取结果、数据与计算、证据记录、中间分析、图表和最终报告；按实际需要组织，不强制创建所有子目录。
- `topics/<topic-slug>/context.json` 是该主题实际使用的共享上下文；已有内容必须读取并增量更新，不得用模板覆盖。
- 根目录的 `sample_topic/context.json` 仅是新主题的模板。创建新主题时复制到对应的 `topics/<topic-slug>/context.json`，不得把真实研究产物写进模板目录。
- 用户明确指定其他研究输出目录时，以用户指定为准，不得擅自限制在当前会话 workspace 或禁止写入 `topics/`、`.data/`。
- `topics/` 保存按主题组织的研究过程和交付物；`.data/` 保存研究派生数据、批量预分析索引及其他需要跨会话复用的仓库数据。两者都纳入 Git 版本管理。
- 持久研究产物写入仓库后必须由 Git 管理；真正短期、可丢弃的临时文件放在仓库外。
- Copilot/Workbuddy SDK 的登录凭据、授权信息、API Key、Cookie 和含秘密的本机运行状态必须存放在仓库外的用户目录或系统凭据存储中，不能提交到 Git。
- 默认 SDK 运行目录位于用户目录 `~/.saga-deep-research/`，不占用仓库的 `.data/`。用户明确指定仓库内运行目录时，先确认其中不含凭据或秘密。
- `.skills/`、`.scripts/`、`.codebuddy/agents/`、`.github/agents/` 和 `docs/` 是项目实现与文档目录，不要把研究报告写入这些目录。唯一明确只读的原始材料目录是 `original/`。
- 辅助脚本应允许用户通过输出参数指定目标路径；脚本运行数据与研究交付物按上述规则分别存放。

## 研究原则

- 简单的一次性问题直接查询和核实；复杂、多方向或持续研究遵循 `.skills/deep-research/SKILL.md` 中的流程定义。
- 主 Skill 是研究流程入口；双钻石与创新探索、模型分层、共享上下文和来源索引约定分别以 `.skills/deep-research/references/` 中的文件为准。
- 根据当前任务按需加载 `web-research`、`source-evidence-review`、`research-gate`、`synthesis` 等专项 Skill；不要把所有技能机械地加载到每个任务。
- 重要结论应回到原文或原始数据核验；区分已核实事实、来源陈述、计算结果、推断、争议和未知。不要以来源数量代替证据质量。
- 主要阶段结束执行独立 Gate：确定性检查优先交给代码，语义和证据质量审查使用 `research-gate`，研究范围和重大决策由用户确认。
- 默认由当前 Agent 负责研究设计、协调、证据综合和报告维护；只有方向可以独立调查且并行确有收益时才使用多 Agent。
- 模型按任务复杂度动态分配，具体规则见 `.skills/deep-research/references/model-routing.md`；仓库不实现脚本级自动模型路由。
- 能用确定性代码完成的计算和检查，不交给模型猜测；代码检查、模型 Gate 和人工判断各有边界，不能互相替代。

## 宿主 Agent 适配

- `.codebuddy/agents/` 是 WorkBuddy Code CLI 项目级子代理目录；WorkBuddy 桌面版当前以 LibraryRuntime 运行时的加载能力与 Code CLI 不同。`.github/agents/` 是 GitHub Copilot 项目级自定义代理目录。两者都纳入 Git。
- 只为需要独立模型、独立上下文或独立审查的任务建立子代理；当前为 `research-gate`、`source-screening`、`synthesis`。
- 子代理文件只写角色、输入输出契约和边界；方法正文引用 `.skills/<name>/SKILL.md` 或明确的 Reference，不复制整套方法。
- 两套定义保持同名、同契约；模型字段按宿主语法填写（WorkBuddy 用 `model` / `effort`，Copilot 用 `model` / `reasoning-effort`），不要假设两边 frontmatter 可直接互换。
- 子代理只写主 Agent 指定路径，不并发覆盖 `context.json`、来源索引或报告；共享上下文由主 Agent 合并。
- 不引入新的编排运行时、Provider 注册系统或自动模型路由脚本。

## 辅助代码

- 优先 Node.js 内置能力和现有依赖；只有确有必要才增加依赖。
- Office/PDF 提取共用现有文档处理依赖；视觉分析直接使用 Vision，PDF 页面由 Poppler 渲染，不做 OCR。
- 本地材料预分析是独立的批量工具：批量提取、打标签、生成 Embedding 和 FTS5/BM25 索引。它不属于 Deep Research，不由研究 Agent 实时触发，也不修改原始材料。
- 凭据、授权头、API Key 和 Cookie 不得写入文件、日志或提交。
- 辅助脚本输出写入用户指定的目标位置或适当的缓存目录，不得写入 `original/`。

## 仓库安全

- `original/` 是只读目录：不得修改、移动、重命名或删除。
- 行为变化时同步更新对应 Skill、Reference 和必要文档。
- 不引入研究运行时、任务编排器、Provider 注册系统、任务数据库或 CLI 工作流。
