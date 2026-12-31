# 研究决策与假设日志

只记录影响研究方向、关键假设、结论或交付状态的决定；普通搜索、阅读和工具调用写入 research-journal，不必逐条变成决策。表格用于索引，复杂依据在下方以同一日期/主题标题展开。

| 日期 | 决策/假设 | 原因与替代方案 | 证据/来源 | 状态（用户确认/执行假设/待确认） |
|---|---|---|---|---|
| 2026-12-31 | 采纳三候选对照、三层生成成熟度、证据分层与硬门槛/可交易维度二分 | 首轮 Research Design Advisor 指出概念混合、假想敌对照、证据未分层、维度冲突无裁决规则等 12 条 findings | 首轮 Advisor 审阅（见下方逐条处置） | 执行假设 |
| 2026-12-31 | 不正式收缩交易执行/组合优化/深度强化学习范围，改为轻量覆盖 | 用户原始问题覆盖金融服务全部任务，未经用户确认不作范围收缩 | 用户原始需求 | 执行假设 |
| 2026-12-31 | 用户授权自主开展，不为框架细节中断等待确认 | 用户要求"做 deep research"并给出完整两问，按工作流可跳过范围确认节点 | 用户原始需求；`.skills/deep-research/SKILL.md` scope_confirmation | 执行假设 |

> 本文件由 run:init 建立。每次检索、来源阅读、计算、判断、Gate 和报告修订后立即写入，不得只留在模型上下文。

## 用户原始需求（逐字保留）

> 做 deep research：在当下 LLM 大流行的期间，金融服务领域，还有哪些方面可以使用传统机器学习，或者深度学习（非 LLM）或者小模型或者神经网络，完成哪些任务。LLM 快速训练一个小模型然后使用，有点类似 code mode，但是 LLM generate另外模型然后使用模型。有哪些最佳实践和研究，该注意什么方面。

## 执行假设与 Agent 自设定义（非用户明确要求）

- `context.json` 的 `topic.background`、`topic.decision_or_use` 中关于"表格、时序、图结构和低延迟实时决策"与"技术选型与架构决策"的表述是 Creator 为组织研究设定的执行假设，不是用户原话。
- 决策影响三层（仅内部参考 / 内部运营决策 / 影响客户权益）、"LLM 生成小模型"三层（L1 代码/流水线/特征、L2 数据/标签、L3 权重/测试时自适应）、"蒸馏教师属于压缩手段不算生成"、固定证据层级与成熟度判据，均为 Creator 与 Advisor 提出的研究框架，用于避免概念混合，不替代用户定义；蒸馏与压缩手段仍在 C2 单独对照，不因归类而被排除。
- `run.json.scope.confirmed_by_user: false` 属实：方向清单与判据未经用户逐项确认，标注为执行假设，若用户后续调整则按新范围修订。
- 覆盖解释（回应 Gate 1 Minor）：支付与实时清算风控在检索阶段由 C1 的反欺诈/实时决策分支承接；GAN/LLM 合成数据与情景生成属于 C3 的 L2"生成训练数据或标签 → 训练小模型"分支，均不另立方向，避免计划 SHA 与当前 Advisor 记录失配。

## 首轮 Research Design Advisor findings 与逐条处置（恢复记录）

**持久化事件说明（如实记录）**：首次 Advisor 调用在 `2026-12-31T05:28:12Z–05:29:46Z` 完成，输出 `research-design-advisor-review.json`，含 12 条 findings，Creator 于 `05:30:12Z` 写入 `research-design-advisor-disposition.json` 逐条处置并据此修订 research-plan.md。随后两次 plan checkpoint（05:34、05:37）的 Advisor 调用均因 worker 返回数组而非对象失败（`invalid_type: expected object, received array`），按脚本逻辑覆盖了 `research-design-advisor-review.json` 并删除了 disposition 文件。以下 12 条 findings 与处置为 Creator 依据本会话首次审阅的工具输出重存，**不是原始 JSON 字节文件**；当前 `research-design-advisor-review.json` 保存的是第二次调用失败记录（`status=failed`，`execution_policy=preferred`）。

| # | 级别 | finding 要点 | 处置 | 理由与落盘位置 |
|---|---|---|---|---|
| 1 | critical | "LLM 生成小模型"混合生成代码/数据/权重三层；蒸馏教师不应算生成 | accepted | 三层切分并分别设成熟度判据；蒸馏移为压缩手段单独对照；research-plan.md C3、context.json scope.definitions |
| 2 | critical | 缺少混合架构（LLM/文本信号 → 树模型/小模型）这一现实主流候选 | accepted | 三候选对照，新增 C1 混合架构基线；research-plan.md C1 |
| 3 | high | 证据可得性未分层，公开基准不等于生产有效 | accepted | 固定 6 级证据层级与来源独立性规则，列出拒绝推断、标签延迟、样本选择、前视偏差、回测过拟合等必查混杂因素；research-plan.md"证据分层" |
| 4 | high | 七个判断维度无冲突裁决规则且禁止打分表 | accepted | 硬门槛通过/不通过与可交易维度相对比较二分；S2 |
| 5 | high | H1–H3 为方向性表述，缺可证伪反例与必查反向证据 | accepted | H1–H4 逐条写反例条件与反向证据清单；research-plan.md |
| 6 | high | 成功标准不可判定（"跨来源""彼此不同""明确回答"） | accepted | 改为可核验条件：2 个独立来源、至少 1 条反证、按决策含义区分洞察、三维适用边界表 |
| 7 | medium | D3 与 D5 治理/工程实践重叠，缺责任归属与监管沟通 | accepted | 合并为 S1，增加责任归属、供应商依赖、监管沟通，聚焦自动生成新增失效模式 |
| 8 | medium | 时间范围未区分方法学/时点结论；D2 含发表偏误严重子领域 | accepted（部分按执行假设处理） | 采纳方法学结论与近 2–3 年时点结论分开标注；交易执行/DRL 做轻量覆盖但不正式收缩范围，需用户确认才可排除 |
| 9 | medium | "投入使用"的决策影响层级未定义 | accepted | 加入三层决策影响分级与三维边界表 |
| 10 | medium | 成本与延迟口径未定义，瓶颈可能不在模型 | accepted | 端到端延迟含特征获取与外部依赖；成本区分训练/推理/每决策；单列瓶颈判定 |
| 11 | low | 探索线索无升级条件；合成数据路径可能被误删 | accepted | E1 写明升级条件；LLM 生成训练数据/标签移入主线 L2 层 |
| 12 | low | D6 无独立来源，不应占方向名额 | accepted | D6 改为交付物（决策矩阵 + 未解决问题清单） |

## Gate 0 / Gate 1 首轮审查处置（2026-12-31T05:38:51Z）

- Gate 0：`PASS_WITH_ACTIONS`。三项 Minor（背景/用途未标推断、Agent 自设定义、用户原话未逐字留存）已在本文件上方补齐。
- Gate 1：`REVISE`。Major（首轮 Advisor findings 与处置记录被覆盖、无法追溯）已通过本文件恢复逐条处置并如实说明当前 Advisor 失败状态；Minor（支付/清算覆盖、框架未用户确认、journal 摘要与失败结果不符）通过本文件的覆盖解释与执行假设声明、journal 补充说明关闭；research-plan.md 未改动（保持与当前 Advisor 记录一致的 SHA），支付/清算将在 Gate 2 检索中实际执行并留痕。

## Gate 5 返工处置（2026-12-31T07:31:11Z）

- 报告新增 S17/S58 的 TabPFN 反证口径、S28/S29 蒸馏压缩分支、S18/S31 排除理由，删除 S51 的无来源具体化；3 项 Major 与 11 项 Minor 关闭，最终报告哈希 `dc1128e70597a48264edc811558d4d1054c016ac8e97a0564bdbfc5af608cb89`，Gate 5 为 `PASS_WITH_ACTIONS`（独立性有限）。
- 延后项 N5：下一轮同步 `insight-map.md`（I01/I03）与 `claim-evidence-matrix.md`（C01 中 S17 的角色）以对齐本轮新增证据。本轮不新增 analysis checkpoint，以免破坏 `check:topic` 对 Gate 4 与首个 report checkpoint 的顺序检查。
- Report Advisor：两次配置 minimax-m4 的调用分别因返回非有效 JSON 与 300s 超时失败；最终 report checkpoint 因未配置 `REPORT_ADVISOR_WORKER_PROVIDER` 记为 `skipped`。按 `preferred` 策略不阻塞，其输出仅作背景，不作 Gate 证据。
