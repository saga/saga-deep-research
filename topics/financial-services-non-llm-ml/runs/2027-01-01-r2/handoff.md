# 交接记录（2027-01-01-r2）

> 本轮是 `2026-12-31-r1` Gate 6 `REVISE` 后的定向续跑，关闭了 r1 的 3 项 Major 与 1 项 Minor，最终交付以本轮 `report.md` 为准。范围沿用 r1 已放行范围作为执行假设（`scope.confirmed_by_user=false`），未作实质范围变更。

## current_summary

报告路径仍为 `runs/2027-01-01-r2/report.md`，2027-01-01 的报告重构版本 SHA-256 为 `c42f48c77be4c63e3fc650a61cb23a25b8c43d73e8d88aae7009395931631224`；`no-ai-slop-review.json` 已绑定该哈希。新版本按业务任务、模型选择机制、LLM 生成小模型成熟度、生产架构、监管边界和落地顺序组织，移除了研究检索、抓取和 Gate 返工叙述。该修改发生在原 r2 交付之后，旧 Gate 5 的审查结论不覆盖此新 SHA；fresh-session Advisor 整体审稿和新一轮 Final Review 仍待执行。

核心判断（7 条，对应 I01–I07）：核心信用与权益决策从严格时间切分或队列验证下的专用模型基线起步，但"树模型必胜"过度简化；"LLM 生成小模型"按 L1 代码/特征/流水线、L2 数据/标签、L3 权重拆分，成熟度递减，L1 须配确定性验证器；混合架构落地取决于端到端延迟预算与责任分割，影响客户权益的决策不能由不可解释 LLM 直接判定；SR 26-2 脚注 4 把生成式/智能体 AI 排除在明文范围外，但生成物仍走完整模型风险全周期，EU AI Act 高风险义务日期已由 EUR-Lex 官方文本 S68 确认（2027-12-02 / 2028-08-02）；自动生成链路最容易在"看起来已完成尽调"处失效，留出集隔离、正对照与暴露匹配零假设是上线前置条件；支付与保险给出不同硬门槛；异常检测与序列决策按任务结构分工，交易执行 DRL 仅在有回放与冲击校准的研究环境中评估，组合 DRL 不作自主决策依据。

覆盖范围：90 个来源 ID（S17/S28/S58/S60/S62/S63/S64/S65/S67/S68/S69–S73 等逐字节核对；S74–S90 仅转录并写明排除理由），18 条主张（C01–C18），7 条洞察（I01–I07），7 条核心结论。Gate 0–5 全部 PASS / PASS_WITH_ACTIONS（独立性 `same-model-independent-context`，独立性有限），所有确定性阶段 Gate（init/intake/plan/sources/analysis/report）与 `check:citations`、`check:report-quality`、`check:no-ai-slop --verify`、`check:topic` 均通过。

## next_actions

1. 对当前报告 SHA `c42f48c77be4c63e3fc650a61cb23a25b8c43d73e8d88aae7009395931631224` 执行 fresh-session `overall-report-quality` Advisor 审稿；同一 Power 模型可复用，但不得复用 Creator Agent Session。随后由主 Agent 核实意见，完成新的 Final Review 并更新 `gate-reviews.md`、`context.json.execution.gate_reviews`。
2. 若要把检索转录数字写进决策材料，先回到原文核验 S29、S55–S57、S50、S54、S19、S74–S90 等仍标 `not_captured` 的条目；已在报告中标注未核验，不阻塞交付。
2. 机构落地前自行按报告 §1 的四段打点法实测特征获取、外部依赖、模型推理与落库返回的端到端 P50/P99，并做本机构摩擦成本与暴露匹配零假设复核；公开材料中的毫秒数都不是本机构 SLA。
3. 核心破产预测目前是 S02/S17/S58 同团队同 Visegrád Group 数据集的单团队证据，且 S17 与 S58 在 TabPFN 的 ROC-AUC 口径上冲突未解决；若要作为授信选型依据，需要独立团队、独立数据集的复现。
4. 组合优化 DRL 的正反结果（S70/S71 对 S61/S66）依赖回测口径、摩擦设定与样本区间；S71 主结论来自非受监管加密市场，S70 的 purged walk-forward 与因子回归仅作者声明。不据此构造收益承诺。
5. 受监管环境下"LLM 生成—上线—验证"的完整留痕案例、图与 AML 独立公开金融基准、端到端成本口径仍为公开材料缺口；如要展开，另起 run 并按 E1 升级条件执行。

## open_questions

1. 27 批 WebSearch 原始响应（SR-01–SR-27）在当前环境无逐字节落盘通道，统一以模型转录保存于 `derived/search-transcriptions/` 并标 `not_captured / model_transcription`，`raw/search-responses/` 没有原始响应；不能作为可回放原始字节引用。
2. S59/S61/S66 原文抓取 403、S29 返回反爬页、S28 表 2–6 数值行未渲染、S37/S42/S48 为动态页空壳；相关数字保持未核验，不因抓取失败推断产品不支持。
3. S48（FedNow FAQ）与 S42（NFRA 答记者问）归档为动态页空壳，S37 与 S42 同 URL 不算独立来源；FedNow 网络侧能力边界标为未知。
4. 自动生成模型由谁签字、如何向监管解释生成过程，公开材料没有统一答案，标为未知。
5. Gate 独立性为 `same-model-independent-context`（独立性有限），无法核实审查子代理与 Creator 底层模型不同；不称为模型独立 Gate。
6. 流程偏离登记：`source-index.md` 于 `01:03:22Z` 修改，晚于 Gate 2/3 与 Gate 4 各自的"不得再改索引"条件；改动仅为 S63/S73 口径修正，已由 Gate 4 定向复审 2 与旧版 Gate 5 最终复审回原文核验。上述旧审查只适用于旧报告 SHA；当前重构版须完成新的报告审稿。
