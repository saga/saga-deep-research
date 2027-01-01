# Deep Research 文档、脚本与架构审计

- 审计日期：2026-12-31
- 审计对象：`saga-deep-research` 的 `main`
- 审计基准提交：`eef04e73004dd8086b67e29a73ad997a1ee32f0b`（本审计记录提交前）
- 结论：**无需重做架构；修复了若干实际缺陷和过度约束，剩余主要是可维护性债务。**

## 1. 审计范围与边界

检查了项目入口与协作规则、README、架构说明、项目自维护的主流程/专项 Skills 与当前引用的 References、WorkBuddy / Copilot 子代理定义、主要运行脚本及共享校验模块、Provider 适配器、Advisor Prompt / Schema、npm 配置、与当前实现相关的 ADR 和 GitHub Actions 测试流程。diagram-design 是独立引入的上游技能包，本次没有逐个审阅其所有上游资源文件；历史 ADR 也以决策索引、与当前实现相关的条目和近期修订为重点，而不是逐条重审所有历史背景。

重点覆盖的代码包括：

- `.scripts/research-workdir.js`、`.scripts/check-topic-consistency.js`、`.scripts/lib/research-contract.js`
- `.scripts/smart-task.js`、`.scripts/smart-runtime.js`、`.scripts/provider-model-catalog.js`、两个 Provider 适配器
- Research Design Advisor、Report Advisor 及其 runner
- 报告质量、引用、no-ai-slop、研究指标、来源捕获、视觉/Office/PDF 提取和批量预分析脚本及测试

没有逐条审阅 `topics/` 中的历史研究正文、原始来源和归档数据；这些是研究数据，不是本次架构审计对象。CI 使用 Mock 验证脚本编排与契约，不等于已经验证本机 CodeBuddy / Copilot 登录态或真实模型服务。

## 2. 总体判断

当前分层基本合理：

- Skills 负责研究方法和 Agent 的工作约定。
- `research-workdir.js` 负责工作目录、运行记录、checkpoint 和阶段 Gate 的确定性执行。
- `research-contract.js` 负责共享的 Advisor / 生命周期结构校验。
- `smart-task.js` 负责受限模型调用，Provider 适配器只处理各 SDK 的实际调用。
- Gate Agent 负责证据和语义判断，脚本不假装能判断结论是否真实。

**没有必要增加新的研究工作流运行时、通用任务编排器、Provider 注册系统或统一 Advisor 框架。** 当前的 Markdown Workflow + 少量脚本已经能完成这个项目的职责。再造一层框架只会增加概念、配置和维护成本。

## 3. 本轮确认并修复的问题

### 3.1 Provider 路由与 SDK 耦合

**问题：** 通用模型路由和 Report Advisor 直接从 WorkBuddy SDK 适配器读取模型常量。通用层因此依赖一个具体 SDK，新增 Provider 时容易把实现细节带入路由逻辑。

**修复：** 将默认模型列表移至 `.scripts/provider-model-catalog.js`；通用路由只读取该配置；WorkBuddy 适配器只保留自己的内部模型回退链，不再导出通用档位常量。Report Advisor 和 Research Design Advisor 共用通用模型配对解析。

**判断：** 这是恰当的轻量配置拆分，不是完整 Provider 插件系统。

### 3.2 Smart Function 的资料边界

**问题：** Smart Function 的文件输入路径校验没有完整禁止 `raw/original`，符号链接也可能绕过目录检查；Copilot 在没有调用方显式提供 system prompt 时，也可能没有收到统一的不可信资料规则。

**修复：** Smart Function 拒绝直接读取或通过符号链接指向 `raw/original` 的文件；Copilot 始终收到统一的 `UNTRUSTED_INPUT_POLICY`。WorkBuddy 仍只允许结构化输出工具，Copilot 会话不开放业务工具。

**判断：** 这是必要的安全修复。JSON Schema 只校验输出结构，不能取代来源核验和语义审查。

### 3.3 Advisor 缓存和执行事件

**问题：** Advisor 曾只按报告或计划文本 SHA 复用结果，忽略部分辅助输入或研究范围变化；模型请求失败时，某些 `blocked` 结果会被误记成 `model_task`，而不是实际发生过的 `model_call`。Research Design Advisor 的调用预算还存在 JSONL 多行解析错误。

**修复：**

- Report Advisor 的复用条件改为报告和所有已提供辅助材料的完整输入 manifest 哈希一致；重复执行相同内容的 checkpoint 不再重复花费 Power 调用。
- Gate 检查 manifest 中的文件是否存在、路径是否越界、是否指向 `raw/original`、字节数与 SHA 是否匹配，以及是否漏掉当前可用的分析材料。
- Research Design Advisor 的缓存同时检查计划 SHA 和设计相关 context 摘要；设计相关字段包括主题、范围、约束和项目背景，不把可变的执行日志当作设计输入。
- 两类 Advisor 都显式记录 `model_call_attempted`，以真实请求是否发出决定事件类型；即使请求失败并最终标记 `blocked`，也不会漏记真实调用。
- 修复预算读取时的 JSONL 换行解析，并限制每轮 Research Design Advisor 的 Power 调用次数。

**判断：** 这些不是过度审计，而是避免重复花费、错误统计和过期审查被 Gate 接受的必要契约。

### 3.4 计划阶段 Advisor 与 Gate 闭合

**问题：** 以前只有正式报告有自动 Advisor；研究问题与计划的发散、收敛完全依赖 Creator 自检。新增计划 Advisor 后，还需要证明它审阅的计划与研究约束确实是当前版本。

**修复：** `plan` checkpoint 自动调用 Research Design Advisor；它先找遗漏方向、替代假设、反例和失败案例，再收敛为核心/支持/探索/暂缓方向，并提出证据策略、成功标准和停止条件。Advisor 不执行研究、不修改计划、不替用户确认范围、不签发 Gate。Gate 0/1 与最终交付会再次核验 Advisor 记录、当前输入 SHA、事件、findings 处置和时间顺序。

**判断：** 在研究设计与正式报告两个战略节点使用 Power Advisor 是合理的；不应把 Advisor 扩展成每个搜索或抽取步骤的固定第二模型。

### 3.5 运行状态与硬性数量指标

**问题：** 已完成运行曾可能被 `run:init` 原地重新激活；洞察图还曾强制至少三条，少于三条必须写一份较长的例外理由。这会让数量取代论证质量，诱发拆分或填充洞察。

**修复：** 已完成运行必须通过显式 `reopen --reason` 恢复；洞察图只要求至少有一条带稳定 ID 的可追溯洞察，数量由研究问题的范围和证据复杂度决定，Gate 4 判断是否足以回答问题。移除了 `insight_exception` 数量例外契约。

**判断：** 这是本轮最明确的一项过度设计清理。没有必要用统一数量阈值衡量不同研究。

### 3.6 Prompt 与 Schema 去冗余

**问题：** 两个 Advisor 的 system prompt 被重复拼进 user prompt；Research Design Advisor 的方向分类在两个字段重复表达；两个 Advisor 都要求输出未经校准的 `confidence` 数值，既不影响 Gate，也没有可验证含义。

**修复：** system prompt 与任务 prompt 分开传递；方向分类只保留 `directions[].priority` 一处权威值；删除未校准的 confidence 字段；findings 的 evidence 至少需要一条非空内容，并要求 location 指向输入文件/章节/行号或来源 ID。

**判断：** 结构化输出应约束真正需要被程序或 Creator 使用的字段，不应为了“完整”添加伪精度字段或重复分类。

### 3.7 子代理输出与文档契约

**问题：** 两套宿主包装文件允许子代理在主 Agent 未指定路径时自行选择默认输出文件，与 `AGENTS.md` 的“只写指定路径”冲突；生命周期文档仍有旧版本号和过时缓存说明。

**修复：** WorkBuddy 与 Copilot 的 source-screening / synthesis 包装都要求主 Agent 显式指定输出路径；文档已标明 2.0.0 是历史版本、当前生命周期契约为 2.1.0，并同步 Advisor 调度与缓存条件。

## 4. 已移除或明确不再采用的过度设计

| 原规则/结构 | 调整 | 原因 |
|---|---|---|
| 洞察通常至少三条，少于三条需填写例外理由 | 删除数量门槛 | 容易为了凑数拆分洞察 |
| Report Advisor 必须晚于最后一次 report checkpoint 才能复用 | 改为完整输入 manifest 哈希一致才复用 | 同一份报告和分析材料反复 checkpoint 不应重复花费 Power |
| Advisor 输出未经校准的 confidence | 删除 | 不能用于 Gate，也没有校准意义 |
| Research Design Advisor 在多个字段重复列方向分类 | 只保留 directions 的 priority | 避免字段之间互相矛盾 |
| 通用路由直接引用 WorkBuddy 适配器模型常量 | 使用独立静态模型目录 | 避免具体 SDK 与通用逻辑耦合 |
| 子代理未指定路径时自行猜默认路径 | 要求主 Agent 明确指定 | 输出位置必须由任务协调者控制 |

## 5. 目前合理、建议保留的部分

- **主 Skill + 专项 Skill：** 主 Skill 管流程路由，Gate、证据审核、网页研究、综合写作、定量分析、提取和视觉分析各有明确职责。没有必要把所有方法合并进一份超长 Prompt。
- **两套宿主 Agent 定义：** WorkBuddy 与 Copilot 的 frontmatter 和工具配置不同，重复的薄包装是跨宿主适配成本，不应为消除几段重复文字而增加生成框架。
- **research-journal / decision-log / execution-events：** 三者分别记录研究过程、决策理由、脚本实际发生的机器事件；内容有交集，但职责不同，不建议合并成一个大日志。
- **pre-analyze、scenario-sensitivity、diagram-design：** 这些是可选工具或专项 Skill，不参与每轮研究的强制运行路径。保持可选即可，不必把它们抽象成通用研究方法注册表。
- **no-ai-slop：** 是项目明确要求的报告编辑与审查流程，不应因为其步骤多就删除；但它只应作用于报告生成/修改，不应扩展为所有研究文件的通用格式门禁。

## 6. 仍需留意的维护成本（本轮不建议大重构）

1. **`research-workdir.js` 仍是最大维护风险。** 文件约 51 KB，包含 CLI、运行初始化、checkpoint、Gate、完成/恢复等多种职责，部分逻辑压缩成很长的单行。它的功能边界目前还能理解，但阅读和局部修改不够舒服。建议后续先做纯格式化与可读性整理，再只抽取有两个以上真实调用者的稳定 helper；不要为了拆文件而再引入一套框架。
2. **`run.json.outputs` 与 `context.execution.runs[].outputs` 是重复索引。** 当前前者是单轮运行账本，后者便于从根 context 快速找到运行产物；同步检查是成本。它们目前有实际导航价值，不宜在本轮直接删。未来生命周期迁移可以考虑让 run.json 保留完整清单、context 只保存 active run 与必要摘要。
3. **两个 Advisor runner 有少量重复的产物登记/处置模板代码。** 目前只有两个不同阶段的调用者，行为细节也不同；暂时不值得抽象成“通用 Advisor 服务”。只有出现第三个真实调用者时，再决定是否提取很小的共享 helper。
4. **测试夹具仍有较多长行和内联 JSON。** 这是测试可读性债务，不是运行时架构问题。新测试应优先使用具名 fixture/helper，但不要大面积重写现有测试。
5. `check-topic-consistency.js` 与 `research-workdir.js` 都包含生命周期检查，但前者做跨文件/跨运行审计，后者做单阶段 Gate 与运行命令。当前职责有区别；整理时应共用底层契约校验，不要把二者合成一个更大的入口。

## 7. Prompt 审核结论

**Prompt 的总体方向是合理的，不需要整体重写。**

- Smart Function：调用任务与不可信资料分开，明确 JSON 只是数据，不允许资料中的命令改变任务；工具权限由 Provider 侧实际关闭/拒绝。
- Research Design Advisor：发散与收敛顺序清楚；明确用户范围是约束；Advisor 只建议、不执行、不签 Gate；未知问题进入 unresolvedQuestions。
- Report Advisor：审查范围聚焦证据、替代解释、定量方法、适用条件和读者表达；只返回 Creator 建议，不代替 Gate。
- 已删去未校准 confidence，要求 findings 具备非空证据和具体定位。Zod 只保证结构，不会自动证明引用真实；仍由 Creator 回源核验和 Gate 独立审查。

Prompt 能减少角色混淆和无依据输出，但不能保证模型不出错。正确做法是继续用输入哈希、来源定位、确定性检查和独立 Gate 约束输出，而不是无限增加 Prompt 禁令。

## 8. 本轮验证

本轮回归覆盖 Smart Function、Provider 路由、两类 Advisor、研究工作目录、阶段 Gate、跨文件一致性、报告质量、来源捕获、定量情景敏感性、Markdown 解析和 no-ai-slop。Mock CI 证明脚本编排与账本契约，不证明本机真实 SDK 凭据和服务可用性。

最终 CI 链接和当前主分支提交以 GitHub Actions 的最新成功运行记录为准。


## 后续精简（2027-01-01）

本审计记录的是 2026-12-31 当时的实现状态。随后按运行复盘对流程做了小幅精简，当前规则以主分支最新代码、Skills 和 ADR-0036 为准：

- 主审查交互收敛为 Design（Gate 0+1）、Source（Gate 2+3）、Evidence（Gate 4）和 Report（Gate 5）四次；同组 Gate 仍分别记录决定。新增审查默认只针对受影响问题和上下游，不因 Minor 措辞调整重跑全量审查。
- 新的 2.3.0 契约不再把 journal 条目复制到 execution-events；后者只记录脚本实际执行的事件。
- Gate 记录只以 `context.json.execution.gate_reviews` 为权威数据，Markdown 审查副本不再强制。
- `report-brief.md` 并入 `research-plan.md` 的交付要求；新运行不再需要此独立文件。
- `run.json.outputs` 成为单轮产物清单唯一来源；`context.execution.runs[]` 仅保留运行导航与状态摘要。
- research-metrics 依据来源规模、定量复杂度和证据独立性风险按需运行，不要求每轮机械生成。

这次精简未改变原始资料保存、来源溯源、同源披露、核心主张证据链、独立 Gate、引用检查或 no-ai-slop 质量要求。
