# Deep Research 效率与证据质量整改

日期：2026-12-31  
范围：最新运行复盘确认的 Advisor 重试、审阅记录持久化、分析阶段证据指标和研究覆盖问题。

## 目标

减少相同输入的无效模型调用和大范围返工，同时保留有效审查证据；把来源深度与 Claim 覆盖风险前移到 Gate 4 之前。不得以减少语义审查、增加 Agent 或增加工作流运行时换取速度。

## 实施清单

- [x] Research/Report Advisor 对结构化输出增加受限归一化：JSON 字符串、单元素数组和明确的 result/data/output 包装；最终仍须通过原 Zod Schema。
- [x] Research/Report Advisor 的同输入 SHA 成功、失败、跳过和阻塞记录均可复用；明确 force 才重新调用。
- [x] 新输入替代旧审阅前，将旧 review/disposition 归档到 runs/<run-id>/advisor-history/，并登记到 run.outputs。
- [x] 失败或无 findings 时只撤销 disposition 的活动引用，不删除历史文件。
- [x] Report Advisor 默认超时调整为 120 秒，可通过环境变量覆盖。
- [x] Report Advisor 默认只读取 report.md、report-brief.md、claim-evidence-matrix.md；不再重复发送完整 analysis.md 和 insight-map.md。
- [x] research:metrics 增加原始字节捕获、摘要/摘录、模型转录、受限页面的来源深度分布。
- [x] research:metrics 增加 Claim 对来源深度、发布者/域名多样性的关联检查。
- [x] Deep Research Skill 要求在来源阶段和分析阶段前移运行 metrics，并逐项核对计划中的核心方向。
- [ ] 在 Node 26 环境运行 Advisor、metrics、topic consistency 和仓库全量测试。
- [ ] 用下一轮同类研究验证端到端耗时、Gate 4 返工时间和证据覆盖变化；未完成真实对照前不宣称达成 30% 提速。

## 明确边界

- 原始字节捕获不代表全文已阅读、已核对或结论已被支持。
- 不计算综合研究质量分数；指标仅用于定位证据缺口。
- 相同 SHA 的失败调用默认不自动重复；需要重试时使用明确的 force。
- Gate 仍负责语义审查，脚本不判断证据是否真正支持主张。
- Gate 子代理运行在宿主 Agent 中，仓库脚本无法可靠包围宿主调用本身；本次不伪造 Gate 用时。后续需由宿主在真实调用开始/结束时追加 execution event，再按真实记录统计。
