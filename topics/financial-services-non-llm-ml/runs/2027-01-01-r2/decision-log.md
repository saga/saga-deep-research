# 研究决策与假设日志

只记录影响研究方向、关键假设、结论或交付状态的决定；普通搜索、阅读和工具调用写入 research-journal，不必逐条变成决策。表格用于索引，复杂依据在下方以同一日期/主题标题展开。

| 日期 | 决策/假设 | 原因与替代方案 | 证据/来源 | 状态（用户确认/执行假设/待确认） |
|---|---|---|---|---|
| 2027-01-01 | 沿用 r1 已放行的问题、范围、方向与判据，以 r1 产物为基线增量修订 | Gate 6 `REVISE` 要求补缺口而非重做范围；按 Gate 0/1 意见明确这些方向与判据仍是执行假设 | `context.json`（`scope.confirmed_by_user=false`）、r1 `decision-log.md`、`runs/2027-01-01-r2/research-plan.md` | 执行假设 |
| 2027-01-01 | 按 Gate 6 建议把 C2 异常检测与序列决策升为系统检索，把 S17/S28/S58 原文核验与 EUR-Lex 官方文本作为补充目标 | 关闭 Gate 6 三项 Major 与一项 Minor，同时不把执行决定写成用户新增要求 | r1 `gate-reviews.md` Gate 6、`research-plan.md` | 执行假设 |
| 2027-01-01 | 原始检索响应无法逐字节保存时如实披露，不重建或改写原始响应 | 当前 WebSearch 工具只经模型上下文返回文本，没有逐字节原始响应落盘通道；伪造回放文本会污染证据链 | `raw/search-responses/`（仅 .gitkeep）、`derived/search-transcriptions/SR-23–27.md` | 执行决定 |
| 2027-01-01 | 正式报告与研究过程分开保存，不新增重复的 `process.md` | 报告正文面向读者的判断、机制和决策含义；研究时间线、来源核验、重要取舍、Gate 意见和交接状态分别使用现有 `research-journal.md`、`source-index.md`、`decision-log.md`、`gate-reviews.md`、`handoff.md` 与 `run.json`。只有会改变结论的证据限制才进入报告 | 本轮报告重构；`.skills/deep-research/SKILL.md` 与 `.skills/no-ai-slop/SKILL.md` | 执行决定 |
| 2027-01-01 | 修正报告中的无依据总论点与强制七条洞察结构 | 用户指出“树模型总是最好”“生成方自我验收最危险”“支付与保险硬门槛不同”“异常检测与序列决策按任务分工”均存在 strawman、证据外推或无关拼接。回查发现旧 `report-brief.md` 将 I01–I07 规定为 7 条必须呈现的核心结论，违背 Deep Research Skill 的按问题组织报告、不按洞察数量凑结论原则；旧稿又把交易策略 Agent 的个案审计外推为整个自动建模领域的系统风险。现已取消固定结论数量，分别按业务任务分析，并明确区分来源事实、跨来源推断和工程建议。H1–H4 只作为研究者假设，不代表用户立场 | 用户本轮反馈；`.skills/deep-research/SKILL.md`；`.skills/no-ai-slop/eval.md`；`report-brief.md`、`analysis.md`、`insight-map.md` | 执行决定 |

## 用户原始需求承接

逐字原话保留在 `runs/2026-12-31-r1/decision-log.md`「用户原始需求（逐字保留）」节；本轮不重新定义用户问题。

> 本文件由 run:init 建立。每次检索、来源阅读、计算、判断、Gate 和报告修订后立即写入，不得只留在模型上下文。

