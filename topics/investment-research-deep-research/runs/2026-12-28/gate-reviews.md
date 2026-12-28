# Gate 审查记录（重跑 2026-12-28）

> 独立 Gate Agent 在独立 Agent 上下文中审查；当前宿主无项目子代理，使用内置 general-purpose，底层模型与 Creator 相同，独立性有限。
> 轮次说明：上一轮已有 round 1（REVISE）、round 2（PASS_WITH_ACTIONS）；本轮从 round 3 续接。


## 各 Gate 最终决策汇总

| Gate | 检查点 | 初审 | 最终决策 | 独立性 |
|---|---|---|---|---|
| Gate 0 | 研究简报 | — | PASS_WITH_ACTIONS | 独立上下文、同底层模型；独立性有限 |
| Gate 1 | 研究方向与范围 | REVISE | PASS_WITH_ACTIONS | 独立上下文、同底层模型；独立性有限 |
| Gate 2 | 资料搜集 | — | PASS_WITH_ACTIONS | 独立上下文、同底层模型；独立性有限 |
| Gate 3 | 来源索引 | — | PASS_WITH_ACTIONS | 独立上下文、同底层模型；独立性有限 |
| Gate 4 | 证据与分析 | REVISE | PASS_WITH_ACTIONS | 独立上下文、同底层模型；独立性有限 |
| Gate 5 | 报告 | — | PASS_WITH_ACTIONS | 独立上下文、同底层模型；独立性有限 |
| Gate 6 | 收敛与结束 | REVISE | PASS_WITH_ACTIONS | 独立上下文、同底层模型；独立性有限 |

Gate 0/1 和 Gate 2/3 分别给出决定；“同一审查调用”不表示合并 Gate。这里的“独立”仅指独立 Agent 上下文，不代表底层模型独立。

## Round 3 · Gate 0/1（研究计划）

- **Gate 0 决策**：`PASS_WITH_ACTIONS`（研究简报完整；Minor：继承约束需注明来源）
- **Gate 1 决策（首轮）**：`REVISE`
  - **Major 1**｜位置：`research-plan.md` §2 方向表｜发现：范围 include 的“竞品参照”没有方向承接｜依据：Gate 1 覆盖检查｜影响：可能漏掉竞品对照｜动作：在 `architecture-evaluation` 增加竞品问题与产出。
  - **Major 2**｜位置：`research-plan.md` §1/§2｜发现：方向与旧 context 逐字相同，缺问题重构/替代假设/反面视角｜依据：Gate 1 要求｜影响：重跑退化为复述｜动作：补 H1/H2/H3 与失败案例。
  - **Minor 3**｜`scope_confirmation` 跳过依据需标为假设｜已加“执行假设”。
  - **Minor 4**｜继承约束需注明来源｜已注明“继承自既有 context.json”。
  - **Minor 5**｜问题 4“落地取舍”未映射方向｜已补问题-方向映射。
- **修订**：`research-plan.md` 增加问题-方向映射、H1–H3 假设与反面证据、竞品/取舍到 `architecture-evaluation`、跨领域暂存线索。
- **Gate 1 复审**：`PASS_WITH_ACTIONS`；5 项全部关闭；剩余 2 项 Minor（问题-方向映射、跨领域类比）已在复审后补入。
- **独立性**：独立 Agent 上下文，同底层模型。

## Round 3 · Gate 2/3（资料搜集与来源索引）

- **Gate 2 决策**：`PASS_WITH_ACTIONS`
- **Gate 3 决策**：`PASS_WITH_ACTIONS`
- **问题与处理**：
  - **Major 1**｜S18 CFA 调查未复核却承载 49%/42% 关键数字｜已用 r.jina.ai 解析 PDF 复核；修正场景误读与日期（见 `source-index.md` S18、`analysis.md`）。
  - **Major 2**｜S34/35/41–44 未复核，竞品依据弱｜已重开 arXiv 摘要页/OpenAI/Perplexity 页面并更新状态。
  - **Major 3**｜根目录分析文件未创建｜已创建 `investment-research-deep-research-rerun-analysis.md`。
  - **Minor 4**｜状态枚举与括号说明不一致｜图例增加“括号注明复核范围”。
  - **Minor 5**｜方向列缩写、URL 与 context 不一致｜方向改为完整 ID；报告/索引统一 landing/HTML URL，`context.json` 本轮同步。
  - **Minor 6**｜S40 PMC 受限｜已如实标注，不采信具体百分比。
- **覆盖**：alphasense 一手充分；workflow-regulation 监管原文足，S18 已复核；architecture-evaluation 架构/评估较全，竞品已复核；反例/H2/H3 已覆盖。
- **独立性**：独立 Agent 上下文，同底层模型。

## Round 3 · Gate 4（证据与分析）

- **Gate 4 首轮决策**：`REVISE`
  - **Major 1**｜`analysis.md` §5.1/S15｜发现：Forrester 转载被列为独立证据｜依据：来源为厂商转载、原报告未获取｜影响：高估独立验证｜动作：改为“厂商转载、不能作为独立验证”，结论降级。
  - **Major 2**｜`analysis.md` 全文｜发现：缺失败模式小节，S42/S11/S17/S43/S44 未进入分析｜依据：计划要求覆盖失败模式与反面证据｜影响：注入风险、厂商自报指标缺口未评估｜动作：新增 §5.1 失败模式表与 §5.2 H3 检验。
  - **Minor 3**｜DeepResearch Bench 口径/时效｜已改为“RACE 裁判与人类偏好一致率 71.33；专家互一致 68.44；2025 年论文结果”。
  - **Minor 4**｜ALCE 相对提升措辞｜已改为“相对提升约 176%（比值约 2.76 倍）”。
  - **Minor 5**｜AFR 86.1% 分母｜已标为“按总查询口径记录（推断）”。
  - **Minor 6**｜未检验 H3｜已新增 §5.2 对 H3 的检验。
- **修订**：`analysis.md` 按上述修改；补 S17 厂商陈述与 H3 证据间接性说明。
- **Gate 4 复审**：`PASS_WITH_ACTIONS`；2 项 Major 关闭；2 项 Minor（S17 未引用、H3 间接性）已补。
- **独立性**：独立 Agent 上下文，同底层模型。

## Round 3 · Gate 5（报告）

- **Gate 5 决策**：`PASS_WITH_ACTIONS`（无 Blocker/Major）
- **问题与处理**：
  - **Minor 1**｜核心结论 2 将“证据层独立成层”写成必然结论，S36 未比较 LLM 多轮循环｜已改为“应独立成层（推断），而不是只靠生成后补引”，并说明 ALCE 比较范围。
  - **Minor 2**｜86.1% 分母歧义；“零违规”与 S31“零无效复用”不符｜已补分母说明（推断）；改为“零无效复用”。
  - **Minor 3**｜未呈现 H3 成立边界｜已在第五节补“低风险、只读、非对外摘要可能够用”的条件。
  - **Minor 4**｜“推理日志不等于证据链”未标推断｜已加“（推断）”。
- **覆盖**：核心问题与四问均覆盖；来源冲突、局限、缺口已披露；结论/条件式建议清晰。
- **独立性**：独立 Agent 上下文，同底层模型。

## Round 3 · Gate 6（收敛与结束）

- **Gate 6 首轮决策**：`REVISE`
  - **Major 1**｜`research-plan.md` §4｜发现：`gate-reviews.md`、`execution-log.md` 未创建，但计划与报告引用｜依据：交付物完整性｜影响：Gate 决策与执行不可追溯｜动作：补齐两文件（本文件与 `execution-log.md`）。
  - **Minor 2**｜报告核心结论 5｜“反欺诈条款”超出新闻稿明确表述｜已改为“违反 Advisers Act 与 Marketing Rule”。
  - **Minor 3**｜报告核心结论 4｜1,500+ broker 未在结论处注明与 S09 1,000+ 冲突｜已补“（S09 另写 1,000+，存在冲突）”。
- **修订**：已创建 `gate-reviews.md`、`execution-log.md`；已修改报告核心结论 4/5。
- **Gate 6 复审**：`PASS_WITH_ACTIONS` / 结论 `complete`（独立复审确认：三项问题关闭；核心问题可收敛，剩余缺口属采购/法务尽调事项，下一轮信息增益低；本条目以独立复审结论为准）。
- **独立性**：独立 Agent 上下文，同底层模型。

## 确定性检查

- `npm run check:citations`：**未执行**（本轮无 Bash）。已用 Grep 人工核对：`report.md` 有 48 个脚注定义、48 个来源 ID，正文引用覆盖 S01–S48；无重复定义、无缺失定义（人工比对）。
- `context.json` JSON 解析：**未执行脚本**；已逐行人工检查结构（见 `execution-log.md`）。
- 跨文件一致性：人工核对 report/source-index/context 的来源 ID、状态、路径与关键数字；未发现新的不一致（context 本轮已更新）。

## 覆盖状态

| 核心问题 / 方向 | 状态 | 依据 |
|---|---|---|
| AlphaSense 产品与数据机制 | 已覆盖 | S01–S17、S45–S48；官方一手 + 第三方汇总；独立复测缺失已披露 |
| 投研工作流与监管约束 | 已覆盖 | S18–S27；SEC/FINRA/美联储/MiFID II/EU AI Act/中国办法 |
| 系统架构、竞品与评估 | 已覆盖 | S28–S44；架构图、分层依据、失败模式、竞品定位、评估基准 |
| 执行问题记录 | 已覆盖 | 根目录 `investment-research-deep-research-rerun-analysis.md` |


## 2026-12-28 · 报告质量整改记录

- **发现**：既有 Gate 5 检查确认了问题覆盖、引用与限制披露，但没有将跨来源洞察、解释机制、替代方案、取舍和决策含义设为阻断条件。因此报告虽包含大量正确资料，仍容易退化为能力/数据罗列。
- **处理**：新增独立 insight-map.md 与 claim-evidence-matrix.md，扩写分析底稿的跨来源综合部分，重写报告前部的综合分析与洞察章节；保留既有来源 ID、脚注、数据和证据缺口。
- **持久化**：本次整改事件写入 research-journal.md；历史阶段内容明确标记为追溯重建，不追溯声称原先有实时 checkpoint。
- **状态**：本记录不是新一次独立 Gate 决策。新增结构质量脚本和 CI 测试已加入项目；需在 Node.js 26+ 环境运行后，再进行独立语义 Gate 复核。


## Gate 5 复审状态 · 2026-12-28

- **状态：BLOCKED（等待独立语义复审）**。
- 当前 report.md 已经实质修改，新增跨来源洞察、解释机制、替代解释、决策含义和置信边界；原历史 Gate 5 PASS 只审查旧版本，不能沿用到当前版本。
- 新报告已通过 GitHub Actions 中的确定性报告结构测试，但这不能替代独立 Gate Agent 对洞察正确性、证据支持力度和推理质量的语义审核。
- 在新的独立 Gate 5 复审通过前，context.status 保持 reopened、run.json.status 保持 in_progress，不恢复完成/交付状态。
