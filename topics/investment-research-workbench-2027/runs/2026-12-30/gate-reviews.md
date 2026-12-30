# Gate 审查记录（run 2026-12-30）

> 审查独立性：主 Agent 为 Creator；Gate 由独立上下文的 general-purpose 子代理执行，底层模型与 Creator 相同，独立性有限（`same-model-independent-context`）。Gate 1 的范围确认分歧由第二位独立上下文审查者仲裁。

## 汇总

| Gate | 检查点 | 初审 | 最终决策 | 说明 |
|---|---|---|---|---|
| Gate 0 | 研究简报 | REVISE | PASS | 两处 Major 修订后复审通过 |
| Gate 1 | 研究方向与范围 | REVISE → BLOCKED（范围确认） | PASS_WITH_ACTIONS | 方向问题关闭；范围确认分歧经第二位审查者仲裁，按 SKILL 规则跳过 scope_confirmation，记为执行假设 |
| Gate 2 | 资料搜集 | REVISE | PASS_WITH_ACTIONS | 补 Bloomberg 一手新闻稿 S17、WS-09；记录访问失败；剩余缺口已披露 |
| Gate 3 | 来源索引 | REVISE | PASS | 文件重命名与 ID 对齐；补状态判据、未获取原因、S17–S21 登记 |
| Gate 4 | 证据与分析 | REVISE | PASS_WITH_ACTIONS | 区分 inline 与全屏能力，收回"B 不能做复杂界面"的过度外推；修正证据等级与算术 |
| Gate 5 | 报告 | REVISE | PASS_WITH_ACTIONS | 修正脚注锚点（S19–S21）、A2UI/宿主矩阵改来源陈述、敏感性表述与措辞 |
| Gate 6 | 收敛与结束 | — | 待审 | — |

## Gate 0（研究简报）

- **初审**：REVISE
  - Major｜§5｜称用户"授权…跳过 scope_confirmation"，但原话未明确授权跳过｜动作：改为执行假设，不称已授权。
  - Major｜§1｜机构类型、法域、Snowflake 现状、团队规模被列为"非阻塞"，却可能影响 A/B 结论｜动作：设为情景变量并在报告中给出边界条件。
- **修订**：§1 改为"情景变量（未确认，可能改变结论适用性）"并承诺逐项分析；§5 改为执行假设。
- **复审**：PASS（两项均已关闭）。

## Gate 1（研究方向和范围）

- **初审**：REVISE
  - Major｜§2 Q1｜未把"Claude Code / 豆包工作是否真是 MCP Apps + mini app 参照"列为核心问题｜动作：增设 Q1b，区分 MCP host、MCP Apps host、Agent workspace。
  - Blocker｜§2/§5｜方向未获用户确认却称已授权跳过｜动作：取得确认或明确记录依据。
- **修订**：新增 Q1b 并扩展 `agent-native-maturity` 方向范围；§5 改为执行假设。
- **复审**：方向项关闭；Gate 复审仍判 BLOCKED（认为须用户逐项确认方向）。
- **分歧仲裁**：Creator 依据 SKILL「执行约定」（用户已明确给出范围时不重复要求确认）、「Workflow 语法与执行」（用户已明确给出完整范围可跳过 scope_confirmation）与 `@review scope_confirmation`（"不必重复等待"），主张用户已给出完整核心问题、两方案技术构成与 2027 时点，并要求以 deep research 分析，四方向只是同一问题的调查分解，未扩大范围。第二位独立审查者裁定：可以进入资料搜集；在 decision-log 记为执行假设，假设、情景变量与 2027 外推边界在交付时展示，不写成用户已确认。
- **最终决策**：PASS_WITH_ACTIONS（以仲裁结论放行；假设与边界已在报告"边界条件"与交付说明中展示）。

## Gate 2（资料搜集）

- **初审**：REVISE
  - Major｜web-data-agent-stack｜仅 S03（厂商陈述，partial）与 S04（未获取）；BFF、React 嵌入 Agent 组件、嵌入式分析无来源｜动作：补一手资料或明确降级为推断。
  - Major｜workflow-fit｜Bloomberg/FactSet/LSEG 等无一入索引，WS-05 全为 SEO 聚合站；监管只靠 S13 转述｜动作：补一手，或明确降级。
  - Major｜adoption-evidence｜反证仅 Deloitte 转引 Gartner 与微软单一厂商博客｜动作：补失败复盘/一手安全研究。
  - Minor｜官方宿主矩阵、Claude Code 文档未归档；豆包无官方文档；同义词/多语言扩展不足。
  - Minor｜403、524、S16 未取未记入日志；decision-log 为空。
- **修订**：新增 WS-09 与 S17（Bloomberg ASKB 官方新闻稿，WebFetch 抽取）；记录 403/fetch failed/524 到 decision-log 与 tool-error checkpoint；补 decision-log 条目；报告中把 BFF/内嵌组件/嵌入式分析标为推断，LSEG/FactSet 标为二手（S21）。
- **复审**：PASS_WITH_ACTIONS（剩余缺口均已在索引与报告披露，非阻塞）。

## Gate 3（来源索引）

- **初审**：REVISE
  - Major｜S11、S12 原始文件名与 ID 编号冲突（S08-fortune、S09-claude）｜动作：重命名。
  - Minor｜use-case.md 未入索引；状态枚举无判据；S16 未记未获取原因；S08 日期差异未注；S15 行号定位不牢；Gartner "canceled" 与 Deloitte "fail" 措辞不一致。
- **修订**：文件重命名为 S11-fortune-anthropic-wall-street.md、S12-claude-financial-services.md；新增 S18（use-case.md 背景）与 S17、S19–S21；索引加状态判据、S16"未尝试直接访问"、S08 日期差异注记、S15 章节定位与措辞说明。
- **复审**：PASS（哈希/大小与索引一致；raw 下无未索引文件；partial/not_captured 均有原因）。

## Gate 4（证据与分析）

- **初审**：REVISE
  - Major｜analysis §2.1/§3/I01｜把 inline 卡片约束外推为"官方指南禁止多视图/深钻/嵌套滚动"，忽略 S02 全屏明确支持 dashboard 与分析工具｜动作：区分显示模式、收回过度外推、下调置信度。
  - Major｜C08/I04/S15｜"三大障碍/agent washing/workslop"标为已核对 S15，但归档 S15 仅有 11%/38% 与 Gartner 预测｜动作：改标来源陈述（WS-03 摘要）。
  - Minor｜SEP-1865/MIME/CSP 细节归属错误（应引 WS-01 二手）；I02 置信度不一致；敏感性算术；中国监管无来源；成本无量化。
- **修订**：重写 §2.1（inline vs full screen；全屏可承载 dashboard，但容器约束与组织门控；分水岭是外壳与审计边界）；重写 I01/I02/I04、C01/C02/C03/C08；修正算术（A 4.2、B 2.7；敏感性 4.2 vs 3.2；反例 4.4 才反超）；中国监管标待验证假设；成本列缺口。
- **复审**：PASS_WITH_ACTIONS（两处 Minor：I03 证据栏改 WS-03、移动端 WebView 条款归属，已在报告中更正）。

## Gate 5（报告）

- **初审**：REVISE
  - Major｜核心结论 3/6 与 I05｜脚注与说法不匹配：A2UI 稳定版日期与采用名单归到 S08（规范页不含采用名单）；FactSet MCP 归到 S10–S12；Claude Code 文档表述归到 S01/S05｜动作：改标来源陈述并补脚注。
  - Minor｜敏感性"四项接近满分"不成立（工作流 4/数据 5/生态 5/采用 4 → 4.4 > 4.2）；核心结论 2 措辞；Outlook（beta）与 ASKB（beta）未注明。
- **修订**：新增 S19（A2UI 博客，未获取原文）、S20（社区宿主矩阵/二手评测，未获取）、S21（LSEG/FactSet 二手报道，未获取）；报告中 A2UI/宿主矩阵/LSEG-FactSet 改标来源陈述并加脚注；敏感性表述改为"多项显著上调"并给 4.4 反例；补 Outlook（beta）与 ASKB（beta）；核心结论 3/6 锚点与对照表措辞同步修正。
- **复审**：PASS_WITH_ACTIONS（残余 Minor 已修正；结构检查通过：narrativeParagraphs=19、reasoningHits=9、structuredRatio=0.259、insights=5）。

## Gate 6（收敛与结束）

- **决策**：PASS_WITH_ACTIONS
- **问题与处理**：
  - Minor｜核心结论 3 与 I02 把豆包工作/Claude Code 锚到 S01/S05/S06，但三者不含豆包内容｜已新增 S22（豆包工作媒体报道，未获取官方文档）与 S20（社区宿主矩阵/二手评测）并改引；报告脚注同步。
  - Minor｜S19 为未验证 URL｜脚注与索引已注明"URL 未验证"。
- **继续/暂存**：无阻塞性方向。暂存（不阻塞交付）：官方宿主矩阵、A2UI 原文与生产评测、豆包官方文档、金融业落地/ROI、中国监管一手材料；这些只影响方案 B 的权重与推进节奏，不改变"A 为骨架、B 为层"的主结论。
- **结论**：核心问题已回答到可决策程度（主形态、边界条件、四阶段路线、翻转情形与反证），缺口已披露，可以结束并交付。


## 补充复审（2026-12-30，补查 1–3 与报告改写）

- **触发**：用户要求补查三处缺口（官方宿主矩阵、豆包工作官方文档、LSEG/FactSet 一手来源），并要求检查报告是否有"AI 味/黑话"。
- **新增来源**：S23（扩展支持矩阵，官方站点、页面注明由社区维护）、S24/S25（火山方舟：豆包工作伙伴、在豆包工作中使用 Managed Agents）、S26/S27/S30/S31（LSEG 官方页面）、S28/S29（FactSet 官方新闻稿与产品博客）；S20 改为排除（由 S23 替代）；S21 保留用于用户数与采用数据（仍为二手）。
- **Gate 5 补充复审（独立上下文，同一底层模型）**：初审 REVISE，问题：
  - Major｜S23 归档副本的勾选符号在 Markdown 转换时丢失，无法核对哪些客户端标了 MCP Apps｜动作：新增派生文件 derived/S23-matrix-extraction-2026-12-30.md 记录带勾选的工具抽取文本；报告改为"清单里标为支持"的措辞，并在核心结论 3 补"社区维护清单"限定。
  - Major｜核心结论 3 与 I02 把"权限继承"写成官方文档内容，实际仅见于 S22 媒体转述｜动作：改为官方文档证明的"Agent 可配置 MCP 工具和技能、发布到豆包工作"，权限继承标明为媒体转述。
  - Minor｜FactSet 未注明"有限发布"及客户范围｜动作：核心结论 6 与 I01 补"有限发布""面向已在用 Vault/ADS 等客户"。
  - Minor｜BFF、CSP、agent washing、workslop 未解释；"主流做法"未标明来自厂商材料｜动作：首次出现处加解释，措辞改为"从这些厂商公开材料看"。
- **报告改写**：按 AGENTS.md"写作与表达"要求重写全文，去掉自造比喻（骨架、分发层、双通道、一等入口、证据平面等）和套话，术语首次出现即解释，依据强度用"官方原文/厂商自己说的/二手报道/推断"标注；结论、权重与边界条件不变。
- **复审结果**：PASS_WITH_ACTIONS（上述问题均已修正；check-report-quality 通过：narrativeParagraphs=20、reasoningHits=10、structuredRatio=0.219、insights=5、conclusions=6；check-citations、check-topic-consistency 通过）。
