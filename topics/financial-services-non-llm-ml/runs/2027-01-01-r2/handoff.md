# 交接记录（2027-01-01-r2）

> 本轮是 `2026-12-31-r1` Gate 6 `REVISE` 后的定向续跑，关闭了 r1 的 3 项 Major 与 1 项 Minor，最终交付以本轮 `report.md` 为准。范围沿用 r1 已放行范围作为执行假设（`scope.confirmed_by_user=false`），未作实质范围变更。

## current_summary

报告路径仍为 `runs/2027-01-01-r2/report.md`，当前重写版 SHA-256 为 `d71ea94bd30ccac4f5303fe2f618ce9de4c09c5f74a20f014c066dd601ae8d5d`；`no-ai-slop-review.json` 已绑定该哈希。当前报告按业务任务分别讨论信贷、反欺诈/AML、保险定价、收益预测、交易执行和组合优化；另行分析 LLM 生成建模代码、训练数据和权重的 L1/L2/L3 路线，并分开说明证据发现、推断、工程建议和监管要求。

本轮用户指出旧报告的四个典型问题：将用户未提出的“树模型总是最好”当作反方立场；把特定交易策略 Agent 审计外推成自动建模行业的“最危险环节”；将支付与保险拼成无关的共同硬门槛；把异常检测、交易执行和组合优化包装成一条含混判断。回查发现旧 `report-brief.md` 强制要求 I01–I07 对应七条结论，是这些问题的重要上游原因；同时写作时把内部研究假设和单项研究结果过度概括。现已取消固定七条结论要求，并同步修正 `report-brief.md`、`insight-map.md`、`analysis.md` 和 `decision-log.md`。

原 Gate 5 的审查结论只对应更早的报告 SHA，不能覆盖当前版本。当前确定性引用检查通过（43 个引用与定义一一对应），no-ai-slop 规则扫描无命中；并补入 S62 的来源可信度与非时间切分限制，审查记录已绑定最终 SHA；新版本的 fresh-session Advisor 和整体 Final Review 仍待执行。

## next_actions

1. 对当前报告 SHA `d71ea94bd30ccac4f5303fe2f618ce9de4c09c5f74a20f014c066dd601ae8d5d` 执行 fresh-session `overall-report-quality` Advisor 审稿；同一 Power 模型可复用，但不得复用 Creator Agent Session。随后由主 Agent 核实意见，完成新的 Final Review 并更新 `gate-reviews.md`、`context.json.execution.gate_reviews`。
2. 若要把检索转录数字写进决策材料，先回到原文核验 S29、S55–S57、S50、S54、S19、S74–S90 等仍标 `not_captured` 的条目；已在报告中标注未核验，不阻塞交付。
3. 机构落地前自行按报告 §1 的四段打点法实测特征获取、外部依赖、模型推理与落库返回的端到端 P50/P99，并做本机构摩擦成本与暴露匹配零假设复核；公开材料中的毫秒数都不是本机构 SLA。
4. 核心破产预测目前是 S02/S17/S58 同团队同 Visegrád Group 数据集的单团队证据，且 S17 与 S58 在 TabPFN 的 ROC-AUC 口径上冲突未解决；若要作为授信选型依据，需要独立团队、独立数据集的复现。
5. 组合优化 DRL 的正反结果（S70/S71 对 S61/S66）依赖回测口径、摩擦设定与样本区间；S71 主结论来自非受监管加密市场，S70 的 purged walk-forward 与因子回归仅作者声明。不据此构造收益承诺。
6. 受监管环境下"LLM 生成—上线—验证"的完整留痕案例、图与 AML 独立公开金融基准、端到端成本口径仍为公开材料缺口；如要展开，另起 run 并按 E1 升级条件执行。

## open_questions

1. 27 批 WebSearch 原始响应（SR-01–SR-27）在当前环境无逐字节落盘通道，统一以模型转录保存于 `derived/search-transcriptions/` 并标 `not_captured / model_transcription`，`raw/search-responses/` 没有原始响应；不能作为可回放原始字节引用。
2. S59/S61/S66 原文抓取 403、S29 返回反爬页、S28 表 2–6 数值行未渲染、S37/S42/S48 为动态页空壳；相关数字保持未核验，不因抓取失败推断产品不支持。
3. S48（FedNow FAQ）与 S42（NFRA 答记者问）归档为动态页空壳，S37 与 S42 同 URL 不算独立来源；FedNow 网络侧能力边界标为未知。
4. 自动生成模型由谁签字、如何向监管解释生成过程，公开材料没有统一答案，标为未知。
5. Gate 独立性为 `same-model-independent-context`（独立性有限），无法核实审查子代理与 Creator 底层模型不同；不称为模型独立 Gate。
6. 流程偏离登记：`source-index.md` 于 `01:03:22Z` 修改，晚于 Gate 2/3 与 Gate 4 各自的"不得再改索引"条件；改动仅为 S63/S73 口径修正，已由 Gate 4 定向复审 2 与旧版 Gate 5 最终复审回原文核验。上述旧审查只适用于旧报告 SHA；当前重构版须完成新的报告审稿。


## 2027-01-01 报告可读性与分析深度复修

根据用户反馈，正文已改用连续数字脚注，删除 `Sxx/Ixx/Cxx` 内部键；补充 ULB 数据集重复使用范围、合成交易数据的特征与 CatBoost 指标分歧、F1/AUPRC/ROC-AUC 的解释，以及 LightFraud 压缩结果能证明和不能证明的内容。报告 SHA-256：`d71ea94bd30ccac4f5303fe2f618ce9de4c09c5f74a20f014c066dd601ae8d5d`。no-ai-slop 记录已绑定该 SHA，记录只证明确定性语言扫描，不代表语义质量通过。

此前 Gate 5 绑定的是旧报告哈希；本次改写后仍需新一轮整体报告审稿和 Final Review。当前新版本语义终审状态：待执行；不得沿用旧 Gate 5 的 PASS_WITH_ACTIONS。
