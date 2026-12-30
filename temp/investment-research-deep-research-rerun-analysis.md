# 重跑执行问题分析：investment-research-deep-research

- 重跑日期：2026-12-28
- 研究对象：`topics/investment-research-deep-research`（以 AlphaSense 为参照的投研 Deep Research 系统设计）
- 本轮产物：`topics/investment-research-deep-research/runs/2026-12-28/`（`research-plan.md`、`source-index.md`、`analysis.md`、`report.md`、`gate-reviews.md`、`execution-log.md`）
- 说明：本文件只记录**执行过程中发现的问题**（环境/工具、工作流、来源证据、产物一致性），不是研究报告正文。问题编号 `E`=环境工具，`W`=工作流规范，`S`=来源证据，`A`=产物一致性。
- 最终状态：Gate 0/1、Gate 2/3、Gate 4、Gate 5、Gate 6 均为 `PASS_WITH_ACTIONS`（Gate 4、Gate 6 首轮 `REVISE` 后修订复审）；Gate 6 结论 `complete`。确定性脚本检查因无 Bash 未执行，已用 Grep/人工核对并在第 5 节登记。

## 0. 结论摘要

1. **上一轮报告存在 4 处引用不支持/过度概括**：AlphaSense 合同金额 `$18,375/$125,124` 与“结构化财务模型偏弱、高级内容额外付费”在 S16 页面不存在；SourceCheckup 具体百分比被写进核心结论但 PMC 全文两轮均无法打开；CFA 调查的 GenAI 使用场景被误读为“数据分析/可视化/建模/风控”。本轮报告已删除或降级这些表述。
2. **上一轮报告存在 2 处来源/元数据问题**：Due Diligence Workspace 的“7 个预置 agent”与“SS&C Intralinks 集成”引用了未包含这些内容的 SuperAnalyst 新闻稿（S10），实际出处是 S45、S46；S01 被标“无发布日”，页面实际有 `Last updated 2026-11-25`。
3. **环境限制使“完整流程”无法按规范闭环**：项目 Skill 不能被宿主 Skill 工具发现；本轮无 Bash，无法运行 `npm run check:citations`、JSON 校验和 PDF 下载；项目子代理不可用；模型路由无法实际调用不同模型；WebFetch 不能解析 PDF，且默认抽取会漏掉折叠 FAQ（曾差点把“每客户独立 S3 bucket”误判为无依据）。
4. **工作流缺少“重跑”约定**：`context.json` 没有 run/round 字段，状态机没有 `reopened/in_progress`，没有覆盖策略；本轮自建 `runs/2026-12-28/` 并在 `context.json` 增量登记。
5. **来源本身存在未披露的冲突**：AlphaSense 专家访谈数（300,000+ vs 185,000）、Canalyst 模型数（4,200+ vs 4,500+）、broker 数（1,500+ vs 1,000+）；本轮在索引与报告中保留冲突，不择一写成精确事实。

## 1. 问题总览

| ID | 类别 | 级别 | 问题 | 本轮处理 |
|---|---|---|---|---|
| E1 | 环境/工具 | Major | 宿主 Skill 工具找不到项目 Skill `deep-research` | 手动读取 `.skills/deep-research/SKILL.md` 与 references；记录为宿主适配问题 |
| E2 | 环境/工具 | Major | 无 Bash/命令执行工具，确定性检查与 PDF 解析无法执行 | 用 Grep/人工核对替代；检查项列入第 5 节“未执行检查” |
| E3 | 环境/工具 | Major | WebFetch 不能解析 PDF；SourceCheckup PMC 返回 HHS 页 | 用 ACL 摘要页、arXiv HTML、r.jina.ai 文本代理解析可访问部分；S40 标“受限” |
| E4 | 环境/工具 | Major | WebFetch 默认抽取漏掉折叠 FAQ/JS 内容，产生假阴性 | 对关键 FAQ 用 r.jina.ai 二次核对；确认 S09 的 1,000+ broker 与 S13 的每客户 S3 bucket |
| E5 | 环境/工具 | Minor | 页面重定向/URL 漂移（S02 旧 URL→新帮助中心；Vendr→Vertice 通用页） | 索引记录旧 URL 可解析/重定向；价格数据不再引用 Vendr |
| E6 | 环境/工具 | Minor | 首次访问 MiFID II Art 37 返回 202 空响应，重试成功 | 记录重试；索引状态标“首次失败后重试成功” |
| E7 | 环境/工具 | Major | 项目子代理（research-gate/source-screening/synthesis）不可用 | 用内置 general-purpose 做 Gate；注明独立性有限 |
| E8 | 环境/工具 | Major | 模型路由无法实际执行；`context.json` 把档位写成固定模型名，与 model-routing.md 语义冲突 | 记录执行限制；建议区分“档位”与“宿主模型映射” |
| E9 | 环境/工具 | Minor | WebSearch 结果时间标注 2026-12-27（当前 2026-12-28），索引有滞后 | 不依赖搜索片段作关键结论；关键结论回到原文 |
| E10 | 环境/工具 | Minor | 无原文快照保存能力（无 curl/Bash） | 仅保留 URL 与定位；索引记录访问日期 |
| W1 | 工作流 | Major | 重跑无 run 目录/版本/覆盖策略约定 | 自建 `runs/2026-12-28/`；保留上一轮根目录产物并在开头加注指针 |
| W2 | 工作流 | Major | `context.json` 状态机缺 `reopened/in_progress`；gate 轮次无续接规则 | 本轮以 round 3+ 续接；`status` 保持 completed 并加 rerun 记录 |
| W3 | 工作流 | Minor | Gate 0/1、2/3 的分组与独立决策要求不明确 | 分别输出 Gate 0、Gate 1、Gate 2、Gate 3 决策 |
| W4 | 工作流 | Major | 既有 `gate-reviews.md` 不符合 Gate 输出结构（缺级别/位置/依据/影响/建议） | 本轮 `gate-reviews.md` 采用结构化记录 |
| W5 | 工作流 | Minor | `scope_confirmation` 跳过条件模糊；本轮“完整再跑”被解释为沿用范围 | 在计划中标为“执行假设”，Gate 1 已记录 |
| W6 | 工作流 | Minor | 执行限制写入报告开头，内部模型/401 细节进入用户交付物 | 本轮报告保留一句“方法与限制”，详细执行问题放本文件/执行日志 |
| W7 | 工作流 | Major | 缺跨文件一致性检查（source ID/状态/URL/context 状态）；`check-citations` 只查脚注结构 | 人工/Grep 检查；建议新增确定性脚本 |
| W8 | 工作流 | Minor | 单会话/无子代理环境下的 Gate 降级规则不明确 | 按 model-routing 的“主 Agent 同职责执行并说明限制”处理 |
| W9 | 工作流 | Minor | `context.json` 的 `analysis` 区上一轮为空，与报告定量内容不一致 | 本轮新增 `analysis.md`，并更新 context |
| W10 | 工作流 | Minor | 根目录“执行问题分析文件”不在产物约定中 | 写入根目录并在 context `artifacts` 登记 |
| W11 | 工作流 | Minor | `constraints.must` 混入执行策略（模型路由） | 建议拆分为 `constraints` 与 `execution.model_routing` |
| W12 | 工作流 | Minor | 既有 source-index 状态枚举无定义、方向用缩写 | 本轮统一状态图例与方向 ID |
| W13 | 工作流 | Minor | `execution.loaded_skills` 含 `diagram-design`，但报告未说明其使用 | 本轮不列未使用 skill；在执行日志说明 |
| W14 | 工作流 | Minor | 术语中英混写（“投资 Research”） | 本轮统一为“投资研究” |
| S1 | 来源证据 | Major | 报告核心结论 #4/第五节引用 S16 支撑 `$18,375/$125,124`，但 S16 页面与 Vendr 均无此数字 | 重跑删除具体金额；仅保留“五位数年费/报价制” |
| S2 | 来源证据 | Major | S16 被用来支撑“结构化财务模型/数据集偏弱、高级内容额外付费”，页面无此内容 | 重跑删除该表述 |
| S3 | 来源证据 | Major | SourceCheckup 具体百分比进入核心结论 #2，但 PMC 全文两轮均无法打开 | 重跑移出核心结论，仅作方法参照并标“未复核” |
| S4 | 来源证据 | Major | CFA S18 被概括为 GenAI 主要用于“数据分析/可视化/建模/风控”；原文是业务开发 22%、行业/公司分析 20% | 重跑修正场景与占比 |
| S5 | 来源证据 | Minor | S18 日期标 2024，实际报告 2025-01、调查 2024-02-14 至 03-01 | 重跑修正日期 |
| S6 | 来源证据 | Minor | S01 标“无发布日”，页面实际有 `Last updated 2026-11-25` | 重跑修正 |
| S7 | 来源证据 | Major | “7 个预置 agent / Intralinks 集成”引 S10，但 S10 未提；实际在 S45/S46 | 重跑补引 S45/S46 |
| S8 | 来源证据 | Minor | broker 数冲突“以带日期稿件为准”不严谨；S01/S03/S47 均为 1,500+，S09 为 1,000+ | 重跑改为“官方页面不一致，采用 1,500+ 并保留冲突” |
| S9 | 来源证据 | Minor | 专家访谈数冲突（300,000+ vs 185,000）上一轮未披露 | 重跑在索引与报告披露 |
| S10 | 来源证据 | Minor | Canalyst 模型数同页 4,200+ vs 4,500+ 上一轮未披露 | 重跑在索引备注披露，不写死 |
| S11 | 来源证据 | Minor | S15“报告全文未公开”不准确：厂商提供受控免费副本 | 重跑改为“全文需向厂商索取，未独立获取” |
| S12 | 来源证据 | Minor | AFR“86.1% 的基础查询”不准确；摘要是 86.1% of queries（含探针共 584） | 重跑改为“86.1% 的查询” |
| S13 | 来源证据 | Minor | SSC“成本 -34%”未限定；摘要为 retrieval cost | 重跑改为“检索成本 -34%” |
| S14 | 来源证据 | Minor | Smart Summaries“每类内容取 top 100”未限定场景；S05 指 Search Summary | 重跑限定为 Search 场景 |
| S15 | 来源证据 | Minor | S21 报告称涉及 §206(4)-7 与假设业绩细节；新闻稿未明确，细节在命令 PDF 未解析 | 重跑保留但标“命令细节未复核” |
| S16 | 来源证据 | Minor | 脚注 URL 与 context URL 不一致；S36 脚注为重复路径 URL | 重跑统一使用 landing/HTML 规范 URL |
| S17 | 来源证据 | Minor | S36 脚注 URL `anthology-files/anthology-files/...` 非规范（虽可返回 PDF） | 重跑改用 `https://aclanthology.org/2023.emnlp-main.398/` |
| S18 | 来源证据 | Minor | S40 仍受限；上一轮已披露 | 重跑继续标受限，不采信具体百分比 |
| A1 | 产物一致性 | Major | `context.json` gate_reviews 只有 round 1/2，未记录 Gate 0–4 | 本轮补记 Gate 0–6（round 3 起） |
| A2 | 产物一致性 | Major | `context.json.analysis` 为空，与报告定量比较不一致 | 本轮新增 analysis.md 并更新 context |
| A3 | 产物一致性 | Minor | `important_sources` 8 条 vs source-index 44 条，未说明是子集 | 本轮注明“重要来源子集” |
| A4 | 产物一致性 | Minor | `deliverables` 与 `artifacts.final_outputs` 口径不一致（后者只列 report） | 本轮在 artifacts 补列报告/索引/分析文件 |
| A5 | 产物一致性 | Minor | `constraints.model_routing.execution_note` 属执行日志，不是约束 | 本轮移到 execution 区 |
| A6 | 产物一致性 | Minor | `status=completed` 与 open_questions/next_actions 并存未说明 | 本轮在 handoff 注明“研究完成、后续行动未完成” |
| A7 | 产物一致性 | Minor | 报告开头执行限制块含内部模型名/401，降低可读性 | 本轮精简为一句方法与限制 |
| A8 | 产物一致性 | Minor | 上一轮 report/source-index 对 S16/S18/S40 表述不一致 | 重跑统一 |
| A9 | 产物一致性 | Minor | 上一轮 gate-reviews 声称 `npm run check:citations` 通过，本轮无法复跑 | 本轮用 Grep/人工复核；未执行脚本检查 |
| A10 | 流程质量 | Major | 重跑计划初稿沿用旧方向，缺竞品承接、替代假设 H2/H3 与反面视角，Gate 1 首轮判 REVISE | 已补问题-方向映射、H1–H3、竞品与取舍；Gate 1 复审通过 |
| A11 | 流程质量 | Major | 分析初稿把 Forrester 厂商转载列为“独立证据”，且缺失败模式/H3 检验，Gate 4 首轮判 REVISE | 已改标“厂商转载、不能作为独立验证”，补 §5.1 失败模式与 §5.2 H3 检验；复审通过 |
| A12 | 流程质量 | Major | Gate 6 首轮发现计划承诺的 `gate-reviews.md`、`execution-log.md` 未创建，报告与计划已引用 | 已补齐两文件；复审确认三项问题关闭 |
| A13 | 流程质量 | Minor | Gate 6 复审条目最初由 Creator 预填，未注明以独立复审结论为准 | 已在 `gate-reviews.md` 注明“以独立复审结论为准” |

## 2. 环境与工具问题（详述）

### E1 项目 Skill 不能被宿主发现

- 现象：调用 `Skill("deep-research")` 返回 `Can not find skill: "deep-research"`；可用 Skill 列表只有内置技能。
- 影响：工作流中“按需加载 Skill”退化为手动读取文件；容易漏读 `references/` 与 `research-gate`。
- 现状依据：readme 已说明 `.skills/` 不是 WorkBuddy/Copilot 默认技能发现目录；子代理正文直接读取 `.skills/<name>/SKILL.md`。
- 建议：在 readme/AGENTS 明确“主 Agent 手动加载路径”；或提供 `.codebuddy/skills/` 同步副本；或在 skill 开头给出宿主加载提示。

### E2 无命令执行工具

- 现象：当前工具集没有 Bash；无法运行 `npm run check:citations`、`node -e` JSON 校验、`curl` 下载 PDF。
- 影响：无法执行 `research-gate` 要求的“确定性检查优先交给代码”；无法保存原文快照；无法复算定量指标。
- 本轮替代：用 Grep 提取脚注引用/定义并人工比对；逐行阅读 JSON；通过 r.jina.ai/arXiv HTML 获取文本。
- 建议：宿主提供 shell；若不能，skill 应定义“无代码降级检查清单”（脚注引用/定义计数、JSON 必填字段、来源 ID 唯一性、URL 可访问性抽检）。

### E3 PDF 与受限页面

- 现象：WebFetch 对 PDF 返回“non-text resource”，无法读取；`pmc.ncbi.nlm.nih.gov/articles/PMC12003634/` 返回 HHS Vulnerability Disclosure 页。
- 影响：S18、S30–S33、S36 只能核到摘要/HTML；S40 具体数字无法复核。
- 本轮替代：S18 用 `r.jina.ai` 解析 PDF 成功；S30–S33 用 ACL Anthology 摘要页；S36 用 arXiv HTML；S40 标“受限”。
- 建议：工具层支持 PDF 文本提取；研究层对“只能核摘要”的来源标注复核范围，不把摘要数字当全文已核实。

### E4 WebFetch 抽取不完整（假阴性风险）

- 现象：`alpha-sense.com/deep-research-for-users` 首次只返回 FAQ 问题标题，未返回答案；`alpha-sense.com/security/` 首次未返回“每客户独立 S3 bucket”的 FAQ。
- 影响：若据此判断，会误判 S09 的 1,000+ broker 与 S13 的 S3 bucket 为“来源不支持”。
- 解决：用 `r.jina.ai` 文本代理重新抓取，确认两处均存在。
- 建议：对关键数字/安全声明，至少用两种抽取方式（直接抓取 + 文本代理/搜索片段）交叉确认；把“抽取不完整”与“来源不支持”区分开。

### E5 URL 漂移与重定向

- 现象：S02 的 `help.alpha-sense.com/en/articles/8510222-amr-consumption` 解析到新帮助中心文章 `41949020872083-AMR-Consumption`；Vendr AlphaSense 页面重定向到 Vertice 通用页，原价格数据不可见。
- 影响：旧索引 URL 可访问但内容位置已变；依赖 Vendr 的合同价格无法复查。
- 建议：索引记录“最终 URL/重定向”；对会漂移的页面，引用时保留标题与访问日期；关键数字优先找原始/可稳定访问来源。

### E6 瞬时失败

- 现象：MiFID II Art 37 首次请求返回 `202 Accepted` 空响应，重试成功。
- 建议：工具层自动重试 1–2 次；研究记录区分“瞬时失败”与“永久不可访问”。

### E7 项目子代理不可用

- 现象：Agent 工具可选类型只有内置 `general-purpose`、`Explore` 等，没有 `research-gate`、`source-screening`、`synthesis`；与 memory 中“WorkBuddy 桌面版不加载 `.codebuddy/agents/`”一致。
- 影响：Gate 只能用 general-purpose + 同一底层模型，独立性有限；source-screening 的 Flash 初筛、synthesis 的 Power 综合无法按档位执行。
- 建议：宿主开放项目子代理；或在 `research-gate` 中明确“无子代理时的降级审查清单与独立性声明”。

### E8 模型路由不可执行/语义冲突

- 现象：`context.json` 的 `constraints.model_routing` 把档位映射为 `hy4.1-flash`、`kimi-k3.2-flash`、`minimax-m4`；`references/model-routing.md` 明确“档位是任务能力类别，不是固定供应商或模型名称”。
- 影响：同一份上下文同时把“档位”和“固定模型”混写；实际执行仍是单模型。
- 建议：context 中拆成 `execution.model_routing: { tier_policy: "...", host_mapping: {...}, actual_execution: "single-model" }`；约束区只保留用户明确要求。

### E9/E10 搜索索引滞后与快照缺失

- WebSearch 返回“Search performed on 2026-12-27”，比当前日期晚 1 天；不影响以原文为准的结论。
- 无 Bash 无法保存 HTML/PDF 快照；仅保留 URL、访问日期与定位。对会变化的厂商页面（如 S01、S09、S16）建议记录“访问日期 + 页面标注的 Last updated”。

## 3. 工作流与规范问题（详述）

### W1–W2 重跑与状态机

- 现有 `context.json` 只有单个 `status`、`updated_at`、`execution.gate_reviews`，没有 `run_id`、`runs[]`、`previous_runs` 或“重跑”语义。
- `status` 取值在 sample 中只有 `draft`，既有主题用 `completed`，但没有 `reopened`/`in_progress` 的定义。
- 本轮处理：不覆盖上一轮根目录 `report.md`/`source-index.md`/`gate-reviews.md`；新建 `runs/2026-12-28/`；在 `context.json` 增加 `execution.rerun` 记录（运行 ID、路径、与上一轮关系），gate 轮次从 3 续接。
- 建议：在 `research-artifacts.md` 与 sample 中定义 `run_id`、`runs`、状态枚举与“重跑默认不覆盖、保留基线”的约定。

### W3–W4 Gate 记录

- Skill 列出 Gate 0、1、2、3、4、5、6，但节点写“Gate 0/1”“Gate 2/3”，未说明是否合并决策。
- 既有 `gate-reviews.md` 只有 2 行摘要，缺 Gate skill 要求的“级别/位置/发现/依据/影响/建议动作”。
- 本轮：每个 Gate 单独决策；`gate-reviews.md` 用结构化条目记录，保留原始发现与处理状态。
- 建议：提供 `gate-reviews.md` 模板；明确“Gate 0/1 可合并一次 Agent 调用，但需分别给决策”。

### W5–W6 范围确认与执行限制

- “用户已明确授权自主开展时，可跳过 scope_confirmation”——“完整再跑一遍”是否等于授权沿用既有范围，存在解释空间；本轮标为执行假设。
- 执行限制（模型 401、单模型、无子代理）属于运行环境信息，上一轮被 Gate 推到报告开头；本轮改为报告只保留一句“方法与限制”，详细记录放本文件与 `execution-log.md`。
- 建议：在 `research-artifacts.md` 定义“执行限制/运行环境”应写入 `context.json.execution` 与执行日志，不进入最终报告正文；报告仅保留影响结论解读的限制。

### W7 跨文件一致性检查缺失

- `check-citations.js` 只检查脚注引用/定义/重复，不检查：
  - report 中 `[^Sxx]` 是否都在 source-index 中有对应行；
  - source-index 的 ID 是否唯一、状态是否在枚举内；
  - `context.json` 的 deliverables/artifacts 路径是否存在；
  - report/source-index/context 的关键数字是否一致。
- 本轮用 Grep/人工逐项检查；建议新增 `.scripts/check-topic-consistency.js`（不引入运行时，只做确定性检查）。

### W8–W14 其他

- Gate 降级规则：`model-routing.md` 有“子代理不可用时主 Agent 按同职责执行并说明限制”，但 `research-gate` 未明确降级时如何标注独立性；本轮在 gate 记录中注明“独立上下文、同底层模型”。
- `analysis` 区：上一轮为空，本轮新增 `analysis.md`；建议 sample 给出 `analysis` 的最小结构（定量输入、定义/单位、计算、局限）。
- 根目录分析文件：用户临时要求，不属于既有产物约定；本轮在 `context.json.artifacts` 登记路径，建议未来约定“执行问题/复盘”位置。
- 术语：`context.json` definitions 的“投资 Research”建议统一为“投资研究”。

### 3.1 Gate 过程发现（流程质量）

- **重跑容易退化为复述**：计划初稿直接沿用旧方向，Gate 1 首轮指出缺竞品承接、替代假设与反面视角；补 H1–H3、竞品/取舍映射后才通过。说明“重跑”需要显式要求问题重构，否则 Agent 倾向复刻上一轮框架。
- **二手转载易被升级为独立证据**：分析初稿把 Forrester 厂商转载页当作独立证据；Gate 4 指出原报告未获取、应降级。说明“独立机构结论（经厂商转载）”在摘要/表格中容易被简写成“独立证据”。
- **计划交付物与实际产物脱节**：Gate 6 首轮发现计划承诺的 `gate-reviews.md`、`execution-log.md` 未创建；说明单会话边做边写时，需要在 final_delivery 前按计划交付物逐项核对。
- **Gate 记录的“预填”问题**：Gate 6 复审前，`gate-reviews.md` 的复审条目由 Creator 预填；已改为注明以独立复审结论为准。建议 Gate 文件由 Gate 输出直接落盘或至少标注“待复审”。

## 4. 来源与证据问题（详述）

### 4.1 引用不支持/过度概括（已在重跑报告修正）

1. **合同金额**：上一轮报告核心结论 #4 写“第三方合同汇总显示年费中位数约 $18,375、企业均值约 $125,124（未核验合同原件）[^S16]”；本轮直接打开 S16 与 r.jina.ai 版本均无此两数字，Vendr 页面已重定向到 Vertice 通用页。重跑删除具体金额，仅保留“五位数年费、报价制、性价比 2/5”（S16 支持）。
2. **S16 用户评论细节**：上一轮写“用户评论指出结构化财务模型与数据集偏弱、高级内容需额外付费”；S16 页面只提“search quality complaints”“pricing opaque/no trial”，无前者。重跑删除。
3. **SourceCheckup**：上一轮核心结论 #2 写“50–90% 的回答未被引文完全支持、约 30% 单句无支持（来源声称，Gate 未能打开 PMC 全文复核）[^S40]”。本轮 PMC 仍返回 HHS 页；把未复核具体数字放进核心结论不妥。重跑核心结论不再引用具体百分比，评估表仅保留“方法参照、本轮未复核”。
4. **CFA 场景误读**：上一轮写“GenAI 主要场景为数据分析/可视化/建模/风控”；原文 GenAI 主要用于 business development（22%）与 industry/company analysis（20%）；数据分析/可视化/风控主要是 Python/SQL/其他工具的场景。重跑修正。
5. **S18 日期**：上一轮标 2024；报告实际 2025-01 发布，调查 2024-02-14 至 2024-03-01。重跑修正。
6. **S01 日期**：上一轮标“在网，无发布日”；页面标注 `Last updated: November 25, 2026`。重跑修正。
7. **7 个预置 agent / Intralinks**：上一轮引 S10；S10 是 SuperAnalyst 新闻稿，未提 7 个预置 agent 或 Intralinks。实际出处 S45（2026-05-26，seven pre-built agents）与 S46（2026-06-11，SS&C Intralinks）。重跑补引。
8. **S15 全文状态**：上一轮写“报告全文未公开”；S15 页面提供 complimentary copy（需注册/受控），应写“未独立获取全文”，不是“未公开”。重跑修正。
9. **AFR 86.1%**：上一轮写“86.1% 的基础查询”；摘要为 86.1% of queries（431 base queries + 探针，共 584）。重跑改为“86.1% 的查询”。
10. **SSC 成本 -34%**：上一轮写“成本 -34%”；摘要明确是 retrieval cost。重跑改为“检索成本 -34%”。
11. **Smart Summaries top 100**：上一轮写“每类内容取 top 100 文档生成摘要”；S05 明确是 Search Summary 场景；Company Pages 基于已授权内容。重跑限定场景。
12. **S21 细节**：上一轮写涉及 §206(4)-7、业绩无法举证、假设业绩披露；SEC 新闻稿只明确 Marketing Rule、虚假 AI 声明、$225k/$175k；§206(4)-7/假设业绩细节在命令 PDF 中，本轮未解析。重跑保留但标“命令细节未复核”。

### 4.2 未披露的来源冲突（重跑已披露）

| 项 | 说法 A | 说法 B | 处理 |
|---|---|---|---|
| 专家访谈数 | S01/S09/S45：300,000+ | S05：nearly 185,000 | 保留冲突；报告用“300,000+（厂商陈述，另有帮助页写约 185,000）”或避免精确数 |
| Canalyst 模型数 | S01 同页：4,200+ ready-to-use | S01 同页：4,500+ contributed | 保留冲突；索引备注，不写死 |
| broker 来源数 | S01/S03/S47：1,500+ | S09：1,000+ | 保留冲突；采用 1,500+（多数页面且 S01 有更新日期），注明 S09 写 1,000+ |
| 客户数/ARR | S14（2026-12-03）：8,000 客户、$700M+ ARR | S16（2026-10-02）：6,500+ 客户、$600M+ ARR | S16 更新滞后；采用带日期的 S14，注明第三方汇总滞后 |
| 公开价目 | 上一轮：“公开价目未知” | S47：有 pricing 页面，但无公开单价，Enterprise Suite 为 usage-based | 保留“无公开单价”，补充套餐结构 |

### 4.3 本轮仍受限/未完全复核

- S40 SourceCheckup：PMC 返回 HHS 页；仅保留“医学域引文支持评估方法参照”，不引用具体百分比。
- S21 命令 PDF：未解析；§206(4)-7/假设业绩细节未逐项核实。
- S13 审计日志留存期：FAQ 有 MCP prompt 10 天、加图约 10 天、会话随账户等留存说明；通用审计日志留存期仍未披露。
- S30–S33、S36：仅摘要/HTML 级复核，未逐表核对全文；报告中的数字均来自摘要/HTML 明确给出者。
- S18：通过 r.jina.ai 解析 PDF 复核，未逐页核对全部图表；关键数字（49%/42%、22%/20%、50%/46%）已核对原文句子。

## 5. 本轮未执行的确定性检查

| 检查 | 原因 | 替代 |
|---|---|---|
| `npm run check:citations -- report.md` | 无 Bash | Grep 提取 `[^Sxx]` 引用与 `[^Sxx]:` 定义，人工比对数量与缺失/重复 |
| JSON 解析/字段校验 | 无 Bash | 逐行阅读 `context.json`；人工检查逗号/括号/字段 |
| URL 可访问性批量检查 | 无 Bash/curl | WebFetch 逐条抽检；记录失败/重定向 |
| PDF 文本提取/页码定位 | 无 Bash；WebFetch 不支持 PDF | r.jina.ai 解析 S18；ACL 摘要/arXiv HTML 替代 |
| 报告-索引-上下文交叉一致性 | 无脚本 | 人工核对 ID、状态、路径、关键数字 |

## 6. 改进建议（按优先级）

1. **先修工具链**：让宿主 Skill 工具能发现项目 Skill；提供 shell；支持 PDF 文本提取；WebFetch 对折叠 FAQ 做完整渲染或提供文本代理开关；自动重试与记录最终 URL。
2. **补重跑约定**：在 `research-artifacts.md`/sample 增加 `run_id`、`runs[]`、`status` 枚举（`reopened`/`in_progress`）、默认不覆盖策略、gate 轮次续接规则。
3. **补 Gate 模板**：统一 `gate-reviews.md` 结构（Gate 编号、决策、级别/位置/发现/依据/影响/建议动作、处理状态、独立性说明）。
4. **补确定性检查脚本**：跨文件一致性（ID 覆盖、状态枚举、路径存在、关键数字一致）、来源索引结构、context JSON schema；保留 `check-citations.js`。
5. **区分执行配置与用户约束**：`constraints` 只放用户明确要求；模型档位、宿主映射、实际执行限制放 `execution`；不要把内部模型名/401 写进最终报告正文。
6. **证据规则加一条**：核心结论中的每个数字必须能在所引来源中定位；若只能核到摘要或二次来源，降级到“未复核/方法参照”，不得进入核心结论。
7. **来源抽取双重核对**：对关键数字/安全声明，直接抓取与文本代理/搜索片段交叉确认，避免把抽取缺失误判为来源不支持。
8. **披露来源冲突**：同一厂商不同页面的数量冲突（专家数、Canalyst 数、broker 数、客户数/ARR）应在索引与报告中并列披露，不静默择一。

## 7. 附：本轮访问失败/受限记录

| 来源/URL | 现象 | 处理 |
|---|---|---|
| `https://pmc.ncbi.nlm.nih.gov/articles/PMC12003634/` | 返回 HHS Vulnerability Disclosure 页 | S40 标受限；不引用具体百分比 |
| `https://www.vendr.com/marketplace/alphasense` | 重定向到 Vertice 通用页 | 不用于价格数字；S16 价格金额删除 |
| `https://www.legislation.gov.uk/eur/2017/565/article/37/adopted?view=plain` | 首次 202 Accepted 空响应 | 重试成功；S25 已复核 |
| `https://aclanthology.org/2026.trustnlp-main.15.pdf` 等 PDF | WebFetch 不支持 PDF | 改用 ACL 摘要页；S30–S33 标“摘要级复核” |
| `https://www.alpha-sense.com/deep-research-for-users` | 直接抓取只返回 FAQ 问题标题 | 用 r.jina.ai 复核；确认 1,000+ 与句级引文 |
| `https://www.alpha-sense.com/security/` | 直接抓取未返回 S3 bucket FAQ | 用 r.jina.ai 复核；确认每客户独立 S3 bucket |
| `https://www.sec.gov/litigation/admin/2024/ia-6573.pdf`（未直接抓取） | 命令 PDF 未解析 | S21 仅用新闻稿；命令细节标未复核 |

---

*本文件由本轮重跑过程记录；详细 Gate 决策见 `topics/investment-research-deep-research/runs/2026-12-28/gate-reviews.md`。*


## 2026-12-28 全仓库规范一致性复审补记

本节是对前文已记录问题的补充审计，不覆盖或改写此前结论和研究材料。

### 1. 历史原始资料归档缺口仍未解决

- 检查了当前仓库中的 `topics/investment-research-deep-research/source-index.md` 与 `topics/investment-research-deep-research/runs/2026-12-28/source-index.md`，未找到与这些索引对应的完整搜索工具响应或来源原始内容文件，也没有逐条 `raw_content_path` 可供核验。
- 前文 E10 所述“无原文快照保存能力，因此仅保留 URL 与定位”是当时的环境限制记录，不符合后来 ADR-0006 明确的完整原始内容留存要求，不能被解释为已满足留存要求。
- 当前仓库只证明这些历史归档在本仓库中缺失；不能据此推断其他位置是否存在副本。历史工具响应无法从当前 Git 内容重建，不能伪造历史原件，也不能把今天重新访问的页面冒充为当时快照。
- 已在两个历史来源索引顶部标记 `missing_legacy`，并在主题 `context.json.execution.raw_archive_audit` 记录检查范围和结论。若重新开展这项研究，应将重新访问的内容作为新的捕获，记录新的获取时间、原始表示、哈希、路径和完整性状态，同时保留这项历史缺口记录。

### 2. 模型路由字段归类修正

此前 E8/W11/A5 已指出模型档位映射和执行环境说明不应属于用户约束，但主题 `context.json` 仍将其放在 `constraints.model_routing`。本次已将整块迁移至 `execution.model_routing`，并明确区分 `planned_host_mapping` 与 `actual_execution`；当前记录为单模型执行，不能把计划映射误读为实际调用的模型。用户明确提出或确认的模型要求仍应保留在 `constraints`。

### 3. 本次修复项

- 全仓库统一“研究工作目录”术语；持续性研究默认目录为 `topics/<topic-slug>/`，唯一共享上下文固定为该目录根目录的 `context.json`。用户指定其他目录时，同样放在指定研究工作目录根目录。
- `sample_topic/context.json` 是唯一模板；删除了零字节重复文件 `topics/sample_topic/context.json`。
- 修正主 Skill 对 `research-design.md` 的错误文件名引用，并统一各 Skill/Agent 的上下文读取路径表述。
- 修复部分 Markdown 文档将反引号写成转义文本、导致路径和字段不能正确显示为行内代码的问题。
- 视觉分析脚本在未指定 `--workdir` 时改用操作系统临时目录；指定后才写入研究工作目录，避免把未清理的临时输出留在 Git 管理的 `.data/` 中。

### 4. 范围说明

本次一致性复审覆盖仓库当前 Git tree 中的 Markdown、JSON、脚本、项目说明、Agent/Skill 定义和 ADR，并对关键路径、模板、上下文 JSON 与视觉分析默认输出位置进行交叉核对。历史原始响应缺失属于既有研究归档缺口，无法通过文档修改追溯恢复；它已明确标记为未解决，而不是宣称通过。


## 8. 基于本复盘的修复追踪（2026-12-28）

本节记录后续仓库修复，不改写前文对 2026-12-28 研究执行当时事实的描述。

| 问题 | 修复结果 | 当前状态 |
|---|---|---|
| E1 项目 Skill 自动发现 | README/AGENTS 明确宿主不可发现时按仓库路径直接加载主 Skill、Reference 和专项 Skill | 文档已补；宿主自动发现仍受平台限制 |
| E2 确定性检查 | 新增 check-topic-consistency.js 与 Node 内置测试；提供 check:topic / test:topic-consistency | 脚本和单元测试已新增；原始资料归档缺口不因此消失 |
| E3 PDF/受限来源 | 明确必须标注摘要/HTML/PDF 全文复核层级，不将摘要描述为全文核验 | 规范已补；SourceCheckup 和 SEC 命令细节仍未复核 |
| E4 动态网页抽取 | 明确抽取未出现不等于来源不支持；关键 FAQ 使用第二种可用获取方式交叉核对 | 方法已补；旧捕获记录不可追溯重建 |
| E5/E6 URL 漂移与瞬时失败 | 明确记录原始/最终 URL、重定向和每次响应；202/空响应可重试 1–2 次并保留失败记录 | 规范已补；历史请求级日志仍缺失 |
| E7/E8 子代理与模型路由 | Gate 无子代理时使用独立上下文并明确同模型限制；路由与实际执行继续放 execution | 已补文档和上下文结构；未实际调用的模型未伪报为已使用 |
| W1/W2 重跑与状态机 | 定义生命周期状态、execution.runs[]、active_run_id、run.json 和不覆盖旧运行 | 已写入 ADR-0022、模板与现有主题上下文 |
| W3/W4 Gate 记录 | Gate 0–6 分别决策；运行日志、上下文逐项登记 | 已补 Gate 汇总和 context.execution.gate_reviews |
| W5/W6 范围与执行限制 | 明确沿用既有范围是执行假设；报告只保留影响解释的限制，详细环境放 execution log | 已修订研究计划/运行日志 |
| W7 跨文件一致性 | 检查报告脚注、来源 ID、索引状态、context 来源、路径与 run manifest | 已新增脚本和测试，提供 npm 命令 |
| W8 Gate 降级 | 明确相同底层模型的独立上下文仍属“独立性有限”，Creator 自审不能冒充独立 Gate | 已修订 Gate Skill 和 Gate 记录 |
| W9–W14 上下文/索引/术语 | 维持 analysis 最小结构；登记执行复盘；方向使用完整 ID；不把未使用 Skill 写成已加载 | 已检查并修订相关记录 |
| S1–S18 来源和结论口径 | 当前重跑报告已修正合同金额、S16 证据范围、CFA 场景与日期、S10/S45/S46 引用、数量冲突、AFR 分母表述等 | 当前报告已修；历史报告保留但已标记为 superseded |
| A1–A13 产物一致性 | 当前上下文登记 active run、每个 Gate、所有主要文件；根目录旧报告标记 superseded | 已修订上下文与执行记录 |

### 仍未完成的事项

1. **历史原始内容补档**：当前两份来源索引仍为 missing_legacy。历史工具响应无法从 Git 恢复；需要重新开展来源获取，逐份保存新的完整捕获记录，不能冒充旧快照。
2. **专业核验**：SourceCheckup 全文、SEC 命令 IA-6573/IA-6574、S30–S33/S36 PDF 全文逐表核对仍受限；SR 26-2 等监管适用性仍需法律/合规专业人员判断。
3. **宿主集成**：项目 Skill 自动发现、项目子代理和不同模型调用由 WorkBuddy/Copilot 宿主能力决定，本仓库无法自行启用。



## 2026-12-28 来源重新获取补记

- 对来源索引 S01–S48 发起新的 Firecrawl 批量抓取，48/48 成功；任务 ID：`job_bdc9bc565f56ac2f592d6200`。
- 新的逐来源捕获信息（标题、URL、Markdown 表示、UTF-8 字节数、SHA-256）保存在 `topics/investment-research-deep-research/runs/2026-12-28/recapture-manifest.json`。
- 该重新获取不是历史快照恢复。仓库为 public，本轮未将第三方整篇网页/论文正文写入公开 Git，因此仍不能宣称原始内容归档完成；历史归档状态继续为 `missing_legacy`，当前新捕获正文状态为 `retrieved_not_archived`。
