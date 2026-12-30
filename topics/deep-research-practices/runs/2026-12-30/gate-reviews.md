# Gate 审查记录（run 2026-12-30）

> 审查独立性：Creator 为 hy4.1-flash；Gate 由 `research-gate` 子代理（配置 `minimax-m4`）独立只读审查，模型与 Creator 不同。审查者自报无法确认 Creator 底层模型，故记录 `independence: same-model-independent-context`（独立性有限），不称为完全模型独立。Gate 0/1、2/3 可以同一次调用分别决策，但均独立记录。

## 汇总

| Gate | 检查点 | 初审 | 最终决策 | 说明 |
|---|---|---|---|---|
| Gate 0 | 研究简报 | PASS_WITH_ACTIONS | PASS_WITH_ACTIONS | 3 项 Minor 全部关闭（时间/来源边界标执行假设、定义同步进 context.json、扩展方向披露） |
| Gate 1 | 研究方向与范围 | REVISE | PASS_WITH_ACTIONS | 2 Major + 3 Minor 修订后复审 PASS_WITH_ACTIONS；2 项收尾 Minor（决策同步、plan checkpoint）已关闭 |
| Gate 2 | 来源覆盖与检索充分性 | REVISE | PASS_WITH_ACTIONS | 3 Major 关闭（补 S31/S32/S34、补登 WS-07–12）；2 Minor 延至 Gate 4/5 在报告局限披露 |
| Gate 3 | 来源索引、原始归档与可追溯性 | REVISE | PASS_WITH_ACTIONS | 4 Major 关闭（清单口径、全文 PDF、S23 排除、列拆分）；2 Minor 已关闭（补充清单与计数勘误） |
| Gate 4 | 证据分析、洞察与论证质量 | PASS_WITH_ACTIONS | PASS_WITH_ACTIONS | 4 项措辞口径 Minor 按原文修正；6 条洞察均含反证与边界 |
| Gate 5 | 报告质量、读者导向与证据强度 | REVISE | PASS_WITH_ACTIONS | 1 Major（三子项未覆盖未披露）+ 2 Minor 关闭；语义自检时间戳已修正 |

## Gate 0（研究简报）

- **审查者**：`research-gate` 子代理（只读；`independence: same-model-independent-context`）
- **决策**：`PASS_WITH_ACTIONS`（最终决定记录 `reviewed_at: 2026-12-30T09:33:10.000Z`，初审于 09:30 完成）
- **问题清单与关闭情况**：
  1. **Minor｜时间边界与全球公开资料/中英文并重为用户未指定的自定偏好**：`research-plan.md` §1 已标为"执行假设"，`decision-log.md` 与 `context.json.decisions` 同步登记。**已关闭**。
  2. **Minor｜`context.json.scope.definitions/geography/domains` 为空**：已补入 Deep Research 定义、权威来源定义、地域与领域执行假设。**已关闭**。
  3. **Minor｜D5/D6 扩展方向未获用户确认**：在 `decision-log.md` 与 `context.json.decisions` 明确标为执行假设，并在交付摘要披露。**已关闭**。
- **覆盖情况**：核心问题可调查、结果用途明确；用户点名的四项与"不仅限这些内容"完整保留；事实/推断/待确认已区分；排除项无重大歧义。
- **放行条件**：无 Blocker/Major，可进入 Gate 1。

## Gate 1（研究方向与范围）

- **审查者**：`research-gate` 子代理（只读；`independence: same-model-independent-context`）
- **初审决策**：`REVISE`（09:30 完成，随后修订）
- **初审问题与 Creator 修订**：
  1. **Major 1｜采纳 B10 但方向 scope 未落地 checkpoint/续跑/幂等/缓存**：D2 更名"停止/恢复条件"，在 `research-plan.md` §2 与 `context.json` D2 scope 写入 checkpoint、断点续跑、幂等重试、缓存复用、部分结果加缺口披露，并补"长时任务可靠性复盘"资料策略。**已关闭**。
  2. **Major 2｜A1–A8 替代路径缺处置、资料策略缺失败视角**：`research-plan.md` §3 新增逐条处置表（采纳 A1/A8，部分采纳 A3–A5/A7，A2 不采纳并说明理由，A6 观察线索）；D2/D4/D5/D6 资料策略加入可靠性复盘、bad case、引用错位案例与公开事故复盘。**已关闭**。
  3. **Minor｜相邻方向边界不清**：§2 末补方向分工说明（D1 管工作记忆与压缩回溯、D5 管报告论断与引用对齐；D2 管单次运行内规划/停止/恢复、D6 管跨运行评测与成本安全）。**已关闭**。
  4. **Minor｜成功标准判定口径模糊**：标准 1 定义"权威来源"，标准 2 定义"关键注意点"，同步进 `context.json`。**已关闭**。
  5. **Minor｜缺产品能力判定来源约束**：§2 末写明 D4/D5 只以产品自身官网/帮助中心/开发者文档/官方源码为准，渠道伙伴文档不代替整体能力。**已关闭**。
- **复审决策**：`PASS_WITH_ACTIONS`（最终决定记录 `reviewed_at: 2026-12-30T09:33:20.000Z`，复审于 09:32 完成）
  - 两项 Major 与三项 Minor 全部关闭；另提两项收尾 Minor：`context.json.decisions` 补录新增决策（已关闭）、修订后补 plan checkpoint（已关闭）。
- **覆盖情况**：六方向覆盖用户四项并补证据、评测、安全、成本；问题重构、范围边界、反面视角、成功标准均已覆盖。

## Gate 2（来源覆盖与检索充分性）

- **审查者**：`research-gate` 子代理（只读；`independence: same-model-independent-context`）
- **初审决策**：`REVISE`（09:47:33 完成）
  - Major 1：D4 缺检索/召回一手材料，S22/S24 抓取失败后未补替代。
  - Major 2：D6 缺 judge 偏置/基准污染与公开事故复盘一手来源。
  - Major 3：WS-07–WS-12 未登记 search checkpoint。
  - Minor：18 组检索词全英文；GAIA 未获取也未说明；B10 部分子项仅间接对应。
- **Creator 整改**：补抓 S31（Anthropic Contextual Retrieval 原文）、S32（ICLR 2026 Preference Leakage 全文）、S34（GAIA 全文），把 S12/S19/S20/S27/S28 升级为全文 PDF；新增 WS-19/20/21（含中文查询）；补登 WS-07–12 checkpoint。
- **复审决策**：`PASS_WITH_ACTIONS`（最终决定记录 `reviewed_at: 2026-12-30T09:54:03.000Z`）
- **未关闭 Minor（转入报告局限）**：① 中文检索已落盘但证据集仍无中文一手来源（S23 已排除），"中英文并重"在执行假设层未完全落实；② D6 的"公开事故复盘"仍无对应一手来源，仅有基准与 judge 偏置研究。
- **覆盖情况**：D1、D2、D3、D4、D5、D6 均有可定位的一手或权威来源；D3 的 S01 与 S06 冲突已建立且 S12 全文 14 种失败模式可用。
- **放行条件**：可进入 Gate 4；两项 Minor 须在报告局限中如实披露。

## Gate 3（来源索引、原始归档与可追溯性）

- **审查者**：`research-gate` 子代理（只读；`independence: same-model-independent-context`）
- **初审决策**：`REVISE`（09:47:33 完成）
  - Major 1：`capture-manifest-raw-html.json` 把 S23 记为 failed，但文件已存在且哈希与索引一致。
  - Major 2：HTML 份数记录失真（清单含 S06/S07 重复请求，checkpoint 写 24 份，实际唯一 HTML 22 份）。
  - Major 3：5 条仅 arXiv 摘要页的来源标"已核对原文 + complete"。
  - Major 4：S23 相关性高估（仅一处提及 Deep Research）。
  - Minor：相关性与摘要列逐行相同；缺排除条目。
- **Creator 整改**：修正 S23 清单条目并注明重试；补建 `capture-manifest-supplement.json`；5 条摘要页改用全文 PDF 为原始路径并提取派生文本；S23 状态改"排除"；拆分相关性与摘要定位列并给出章节/表格/数值；补建计数勘误 checkpoint；修复 `.scripts/check-topic-consistency.js:481` 的 `rel` 未定义错误。
- **复审决策**：`PASS_WITH_ACTIONS`（最终决定记录 `reviewed_at: 2026-12-30T09:54:03.000Z`）
- **已关闭 Minor**：补充清单覆盖 S31 与 7 份 PDF；历史计数勘误已登记 checkpoint。审查者逐条重算 30 行索引的字节数与 SHA-256，0 处不符。
- **放行条件**：无未关闭 Major/Minor，可进入分析阶段。

## Gate 4（证据分析、洞察与论证质量）

- **审查者**：`research-gate` 子代理（只读；`independence: same-model-independent-context`）
- **决策**：`PASS_WITH_ACTIONS`（`reviewed_at: 2026-12-30T09:59:27.000Z`）
- **核实范围**：回原文逐条比对 S01、S02、S03、S04、S07、S08、S11、S12、S15、S17、S20、S31、S32 的关键数值与引用 ID，全部一致；厂商自述均标注，未写成独立事实；6 条洞察均含反证、边界与置信边界；Gate 2 两项 Minor 已在 `analysis.md` 局限段披露。
- **4 项 Minor 与关闭情况**：
  1. `analysis.md:50` 与 `claim-evidence-matrix.md` C12 中"表层指标始终 >95%"只对 GPT-5.4 成立，Opus 4.6 最低 92.3%；已按 Table 2/3 与 Figure 2 口径改写。**已关闭**。
  2. `analysis.md:59` S32 同家族 8.9%/2.8% 属两基准 Avg 列，"只有 Contextual Calibration 有效"强于原文；已改为 Avg 列口径并说明 CoT 15.6 也有下降。**已关闭**。
  3. `analysis.md:32` MAST 14 种模式基于 150 条轨迹归纳、1600+ 为 MAST-Data 规模；已拆开表述。**已关闭**。
  4. `analysis.md:23` 幂等提交、预算硬上限与超时降级未在 S01/S03/S08 原文出现；已单列为推断且明确不作为已核实证据。**已关闭**。
- **覆盖情况**：D1–D6 全部有证据与判断；用户点名的四项与补充维度均覆盖。
- **放行条件**：可进入报告撰写与 Gate 5。

## Gate 5（报告质量、读者导向与证据强度）

- **审查者**：`research-gate` 子代理（只读；`independence: same-model-independent-context`）
- **初审决策**：`REVISE`（`reviewed_at: 2026-12-30T10:04:26.000Z`，`reviewed_report_sha256: 5d0c2ad4655cccadf8f94acc5d8126621392d59570ad9f9fcb1331eb6c4fb992`）
  - Major 1：已确认范围的三个子项（D2 问题澄清与拒答、D4 时间新鲜度与跨语言、D6 失败归因与可观测性）未覆盖且未在局限披露。
  - Minor 2：正文成本段与抓取失败段使用裸来源 ID，与脚注体例不一致。
  - Minor 3：`cn-soft-adverb` 告警（"其实"）。
- **Creator 整改**：第二节新增澄清与拒答未覆盖说明及相邻证据；第四节新增时间新鲜度与跨语言段落；第六节新增失败归因与可观测性段落；局限段扩为 6 条并逐项披露；成本段改用脚注；去掉两处Trigger词。重跑 `check:citations`、`check:report-quality`、`check:no-ai-slop` 与 `report` checkpoint。
- **复审决策**：`PASS_WITH_ACTIONS`（最终决定记录 `reviewed_at: 2026-12-30T10:06:27.000Z`，`reviewed_report_sha256: 29732a6e19e3ec877742db2dcabdeca08ee34681f463b06ab6067808525641a5`）
  - 四项脚本通过；26 个脚注无悬空；抽查 S01、S08、S17、S31、S32 数值与原文一致；冲突与边界齐备。
  - 复审 Minor 1：`no-ai-slop-eval.json` 的 `reviewed_at` 曾误填为未来时间 10:12Z；已改为真实时间 `10:05:40Z` 并重跑 `--verify` 通过（报告哈希不变）。
  - 复审 Minor 3 说明：剩余 1 条 `cn-soft-adverb` 为"受其实验语料"跨词子串误报（warning，非 error）。
- **放行条件**：可进入 Gate 6 与交付。

## Gate 6（研究收尾、归档审计与交付准备）

- **审查者**：`research-gate` 子代理（只读；`independence: same-model-independent-context`）
- **决策**：`PASS_WITH_ACTIONS`（`reviewed_at: 2026-12-30T10:08:12.000Z`）
- **核实范围**：Gate 0–5 决策分别成条且时序递增合法；Gate 5 绑定的 `reviewed_report_sha256` 与当前报告一致，`no-ai-slop-eval.json` 时间戳修正已关闭；`check:topic --stage report` 通过（30 个来源 ID、缺档 0）；归档审计如实反映未获取与受限来源；handoff 三项 open_questions 与报告局限一一对应；无遗留草稿或未清理临时文件。
- **4 项 Minor 与关闭情况**：
  1. 汇总表缺 Gate 4/5 行：已补入。**已关闭**。
  2. 归档审计措辞把 5 份摘要页 HTML 及其派生 .md 漏述：已注明为主路径之外的补充副本。**已关闭**。
  3. `context.json` 交付物与 `completed_steps` 仍停在 `research_design`：已同步为全部 completed。**已关闭**。
  4. 仓库内研究产物与脚本修复尚未提交 Git：在交付前提交。**已关闭**。
- **放行条件**：可标记运行 completed 并交付。
