# 最新一轮 Deep Research 运行分析（2026-12-31）

- 审查对象：`topics/financial-services-non-llm-ml`，run `2026-12-31-r1`
- 研究问题：LLM 时代金融服务中哪些任务仍适合非 LLM 模型；LLM 生成/训练小模型的做法、最佳实践与注意事项
- 分析时间：2026-12-31 15:20–15:25（分析时该 run 仍在收尾，`report.md` 在 15:21 被再次修改）
- 依据：run 目录的 `run.json`、`research-journal.md`、`execution-events.jsonl`、`gate-reviews.md`、`decision-log.md`、`source-index.md`、`analysis.md`、`insight-map.md`、`report.md`、顾问与 no-ai-slop 记录、文件 mtime，以及 `check:citations`、`check:report-quality`、`check:no-ai-slop`、`check:topic`、`research:metrics` 的实际输出

## 结论

1. 从 13:27:13 到 15:22:18，记录在案的耗时约 115 分钟；到 14:56:35 第二次报告顾问超时为止是 89 分钟。此前一轮完整运行（`deep-research-practices`，2026-12-30）是 43 分钟，这一轮约为 2.5 倍。偏慢。
2. 最大瓶颈是 Gate 4（证据与分析）的初审加返工：38 分 32 秒，占 33%。第二是 Gate 5 审查加返工：约 26 分钟，占 22%。第三是顾问调用失败：6 次调用 1 成 4 败 1 跳过，纯等待 14 分 25 秒，占 12%。三块合计 68%。
3. 有明确的可避免问题：设计顾问重试失败后覆盖了首轮成功审阅并删掉处置文件，导致 Gate 1 返工；报告顾问一次返回非法 JSON、一次 300 秒超时，第三次又因缺少 `REPORT_ADVISOR_WORKER_PROVIDER` 直接跳过；报告改完后没有马上重跑 checkpoint，一致性检查一度失败。
4. 质量判断：报告内容扎实、边界披露诚实，当前版本的四项确定性检查全部通过；但流程还没走完——Gate 5/6 尚未写入审查记录，run 仍是 `in_progress`，交付清单为空。证据深度中等：58 个来源里只有 12 个核到全文，33 个只有检索转录。
5. 所以，时间是“偏慢但可解释”，不是研究失控；真正算问题的是约 15–20 分钟的无效等待和返工，以及收尾链路反复卡住。

## 一、运行概况

| 项目 | 结果 |
|---|---|
| 起止 | 2026-12-31 13:27:13 开始；到 15:22 仍是 `in_progress`，`completed_at` 为空 |
| 记录耗时 | 89 分 22 秒（到 14:56:35 第二次顾问超时）；到 15:22:18 的 checkpoint 约 115 分 05 秒 |
| checkpoint | 18 次，覆盖 plan、search、source、analysis、report |
| 检索 | 22 组 WebSearch 响应，全部保存为 `derived/search-transcriptions/SR-01`–`SR-22` |
| 来源 | 58 个来源 ID（S37/S42 同一 URL，唯一 URL 57 个）；24 个“已核对”、33 个“摘要已收集”、1 个“受限” |
| Gate | Gate 0–4 有记录：10 次审查事件，5 次 `REVISE`（Gate 1、Gate 2、Gate 3 两次、Gate 4）；Gate 5/6 未写入 `gate-reviews.md` |
| 顾问 | 设计顾问 3 次调用（1 成 2 败）；报告顾问 3 次（2 败 1 跳过） |
| 报告 | 14:51 版 34.9 KB、47 个脚注；15:21 修订版约 38.6 KB、51 个脚注、6 条洞察 |

## 二、时间分布

数据来自 `research-journal.md` 的 checkpoint 时间、`execution-events.jsonl` 的 `duration_ms` 和文件 mtime。

| 阶段 | 起止 | 用时 | 占比 |
|---|---|---:|---:|
| 启动与预检 | 13:26:49–13:27:45 | 0m56s | 1% |
| 研究计划 + 设计顾问 3 次调用 | 13:27:45–13:37:47 | 10m02s | 9% |
| Gate 0/1 与计划修订 | 13:37:47–13:43:04 | 5m17s | 5% |
| 检索 1–3 批（18 条查询） | 13:43:04–13:47:04 | 4m00s | 3% |
| 一手来源抓取 | 13:47:04–13:53:33 | 6m29s | 6% |
| Gate 2 初审 | 13:53:33–13:57:40 | 4m07s | 4% |
| 第四批检索与抓取 | 13:57:40–13:58:54 | 1m14s | 1% |
| Gate 2 复审 + Gate 3 三轮 | 13:58:54–14:02:07 | 3m13s | 3% |
| 分析产物（analysis/matrix/insight-map/brief） | 14:02:07–14:04:34 | 2m27s | 2% |
| **Gate 4 初审与返工** | 14:04:34–14:43:06 | **38m32s** | **33%** |
| 报告撰写 | 14:43:06–14:46:29 | 3m23s | 3% |
| 报告顾问失败 #1（非法 JSON） | 14:46:29–14:49:10 | 2m41s | 2% |
| 报告修订与复核 | 14:49:10–14:51:35 | 2m25s | 2% |
| 报告顾问失败 #2（300 秒超时） | 14:51:35–14:56:35 | 5m00s | 4% |
| **Gate 5 审查与返工（含顾问跳过）** | 14:56:35–15:22:18 | **25m43s** | **22%** |

说明：

- Gate 4 这 38 分半里，`gate-reviews.md` 没有记初审的起止时间，无法拆出“审查”和“返工”各占多少。文件 mtime 显示 14:04:34 到 14:40:43 之间没有任何产物写入，14:40–14:43 才集中落盘；作为参照，Gate 2 复审和 Gate 3 三轮审查的记录时间集中在 13:58:54–14:02:07，共 3 分 13 秒。据此推断大头更可能在返工，而不是 Gate 本身。这是推断，不是记录事实。
- Gate 5 这 25 分 43 秒里也没有审查起止时间；能确认的只是 15:21:31 报告改完、15:21:52 重跑 no-ai-slop、15:22:17 写 report checkpoint、15:22:18 报告顾问被跳过。
- 14:56:35 到 15:22:17 之间没有新的 checkpoint，所以这 26 分钟有多少是 Gate 5 审查、多少是返工或停顿，记录分不出来。

## 三、最大瓶颈：Gate 4 证据与分析

- 初审 `REVISE`，两条 Major：L1 成熟度只取了 S05 的 2024-10 口径（16.9% 铜牌率），没处理同批 SR-07 里 2026 榜单 60%+、Disarray 77.78 分争议和 No Private LB 清洁赛道；`insight-map.md` I06 与 `analysis.md` §2 把 S48 空壳 FAQ 的清单写成“网络侧工具集中在……”，并据此推出网络侧能力边界。
- Minor 包括：主张矩阵用并列写法导致脚本识别 0 条主张、C2 异常检测/序列决策未覆盖未披露、SR-17 注入文本处置、C09 措辞、S15 层级、外推边界等。
- 返工补了 S55–S57（都是检索转录，标 L5 未核验），改了 `analysis.md`、`claim-evidence-matrix.md`、`insight-map.md`、`report-brief.md`、`source-index.md`，重跑 `research:metrics`；06:43 复审 `PASS_WITH_ACTIONS`。
- 这轮返工把“树模型在所有期限全胜”改成了分模型、分口径的条件判断，也补上了 S02 的反证。Gate 确实抓到了实质错误，但代价是整轮三分之一的时间。

## 四、第二、第三块：Gate 5 收尾与顾问调用

Gate 5 的审查与返工发生在 14:56–15:22，约 26 分钟。`research-journal.md` 15:22:17 的 checkpoint 写明“Gate 5 返工：补 S17/S58 反证、S28/S29 压缩分支、S18/S31 排除理由，修正 11 项 Minor 归因并更新 no-ai-slop 语义自检”。到 15:23 为止，Gate 5 的审查决定和问题清单还没有写进 `gate-reviews.md`，`context.json` 的 `gate_reviews` 也只到 Gate 4。

顾问调用账：

| 调用 | 起止 | 用时 | 结果 |
|---|---|---:|---|
| 设计顾问 #1 | 13:28:12–13:29:46 | 94s | 成功，12 条 findings |
| 设计顾问 #2 | 13:30:45–13:34:15 | 210s | 失败：`expected object, received array` |
| 设计顾问 #3 | 13:34:32–13:37:47 | 194s | 失败：同上 |
| 报告顾问 #1 | 14:46:29–14:49:10 | 161s | 失败：返回内容不是有效 JSON |
| 报告顾问 #2 | 14:51:35–14:56:35 | 300s | 失败：调用超时（300s） |
| 报告顾问 #3 | 15:22:18 | 4ms | 跳过：未配置 `REPORT_ADVISOR_WORKER_PROVIDER` |

失败的四次调用合计 865 秒，即 14 分 25 秒，占整轮 12%。

根因（看代码后的判断）：

- 设计顾问用严格的 zod object schema（`.scripts/research-design-advisor.js`）。模型返回数组时直接抛 `expected object, received array`，没有容错、没有修复，也没有“先校验再重试”的便宜路径；每次重试都是 power 档、带 thinking，约 3 分 10 秒。
- 重试失败时 `.scripts/research-design-advisor-runner.js` 的 `clearDisposition` 会删掉 `research-design-advisor-disposition.json`，同时 `research-design-advisor-review.json` 被 failed 记录覆盖。首轮 12 条 findings 与处置只能从会话输出重存，`decision-log.md` 已注明不是原始字节文件。Gate 1 因此判 `REVISE`，多花约 5 分钟。
- 报告顾问单次超时默认 300 秒（`.scripts/report-advisor.js` 读 `REPORT_ADVISOR_TIMEOUT_MS`，默认 300000）。这次输入 34,145 字符（报告 34.9 KB 加 4 份上下文），第一次返回非法 JSON，第二次直接超时。
- 失败只写 `status=failed`，不自动重试，也不把 run 推到可交付的降级状态；`preferred` 策略不阻塞，但 run 停在 `in_progress`。第三次重试又卡在环境变量缺失，说明重试依赖手工配置。

## 五、正常还是有问题

正常的部分：

- 题目范围大：两个问题、6 个业务域、2018–2026、5 个方向；22 组检索、58 个来源，比上一轮（35 个来源）多。
- 审查轮次多：Gate 0–4 共 10 次审查记录、5 次 `REVISE`，Gate 3 三轮、Gate 4 两轮。
- 检索加抓取加分析加写作合计约 18 分钟，不慢；慢的是审查后的返工和顾问失败。

有问题的部分：

- 顾问失败 14.4 分钟，覆盖记录导致的 Gate 1 返工约 5 分钟，报告改完后收尾链路反复卡住（15:21 改报告，直到 15:22 才补 checkpoint，报告顾问又跳过）。
- 可避免的时间约 15–20 分钟，占 13%–17%。扣掉这些，合理耗时约 95–100 分钟，和题目范围大致匹配。
- 实际总时长比 89 分钟更长：14:56 之后还有 Gate 5 审查与返工，到 15:22 累计约 115 分钟，run 仍未完成。

## 六、研究质量

### 内容

- 报告直接回答两个问题：第 1 节按决策影响三层给任务—方法矩阵；第 3 节把“LLM 生成小模型”拆成 L1/L2/L3 并给成熟度与失效；第 4 节把监管强制与工程建议分开；第 5 节列证据缺口。
- 14:51 版：6 条洞察、17 条主张、每条平均 3.24 个来源、47 个脚注、洞察 ID 全部在正文使用；`check:report-quality` 通过（29 段解释性段落、结构化占比 0.121）。15:21 版为 30 段、结构化占比 0.118，仍通过。
- 不给加权评分、不造精确阈值；毫秒数、厂商读数、2026 榜单数字都标了未核验；SR-17 的注入文本只描述风险，不复述 payload。
- Gate 确实拦下实质错误：FIL 文号写错、S48 空壳页被当成能力边界、MLE-bench 2024 与 2026 口径混用、主张矩阵结构导致 0 条主张被识别。15:21 的修订又收紧了 S02 的“树模型全胜”表述，补了 S17 的反向证据。

### 证据深度

| 来源状态 | 数量 | 说明 |
|---|---:|---|
| 已核对全文 | 12 | PDF/HTML 正文核到 |
| 已核对摘要页 | 11 | 仅 arXiv abs 页，未读全文 |
| 已核对空壳页 | 1 | S42，1.4 KB 动态页空壳，仍标“已核对/complete” |
| 摘要已收集 | 33 | 只有检索转录，未核原文 |
| 受限 | 1 | S48，FedNow FAQ 动态页空壳 |

- 只有约 21% 的来源核到全文；核心对比 S01、S02、S03、S05 都只核到摘要页，S02 的细节靠 S58 二次摘要。报告在脚注和第 5 节都标了，结论也用了保留措辞，但做正式决策前应补全文核验。
- S42 是空壳页却仍标“已核对/complete”，和 S48 的处理不一致；Gate 3 当时只降级了 S48。
- 覆盖缺口已披露：C2 异常检测与序列决策未专门检索；支付延迟/成本没有可核验数据；图/AML 缺独立基准；没有受监管环境下的完整留痕案例。

### 流程完整性

- 当前版本四项确定性检查都过：`check:citations`、`check:report-quality`、`check:no-ai-slop`（绑定 15:21 报告哈希 `12fe2396`）、`check:topic`（58 个来源 ID）。
- 但 Gate 5/6 没有写入审查记录；报告顾问是“跳过”而不是完成审阅；`run.json` 仍是 `in_progress`，`completed_at` 为空；`context.json` 的 `artifacts.working_files`、`final_outputs`、`external_references` 都是空数组，`handoff.next_actions` 也是空。按仓库自己的交付规则，这轮还不能算完成。
- 独立性：Gate 和两个顾问都用 minimax-m4（同供应商不同模型），Gate 自报“独立性有限”；no-ai-slop 是同一模型自评。不能称为模型独立审查。
- 小问题：14:51 版 `no-ai-slop-review.json` 的 `reviewed_at` 写成 06:55:00Z，比文件写入时间 06:51:24Z 晚约 4 分钟；15:21 重跑后已改成实际时间 07:21:36Z。

## 七、建议

| 优先级 | 动作 | 涉及文件 | 验收方式 |
|---|---|---|---|
| P0 | 顾问失败不覆盖成功记录、不删处置文件 | `.scripts/research-design-advisor-runner.js`、`.scripts/research-design-advisor.js` | 失败重试保留最近一次 completed 的 review 与 disposition；补“成功→失败重试”测试 |
| P0 | 报告顾问失败要有降级路径 | `.scripts/report-advisor.js`、`.scripts/smart-task.js` | 失败后自动重试一次，或明确标“未完成独立审阅”并写进 Gate 5 决策；300s 默认值按输入规模调整 |
| P1 | 每次 Gate 记录起止时间或耗时 | `gate-reviews.md` 模板、`research-workdir.js` | 复盘时能直接拆分“审查”和“返工”，不靠 mtime |
| P1 | Gate 4 检查前移 | analysis 模板、Gate 4 清单 | analysis 后立即跑 `research:metrics`；核对最新年份与论文年份、空壳页、摘要页结论口径 |
| P1 | 收尾链路一次走完 | run 流程 | report checkpoint → no-ai-slop → report advisor（或失败处置）→ Gate 5 → Gate 6 → run complete → 补 artifacts |
| P2 | 设计顾问 schema 容错 | `.scripts/research-design-advisor.js` | 模型返回数组时先尝试取 findings 或包装为对象，避免 3 分钟纯重试 |
| P2 | 时间戳用运行时时钟 | no-ai-slop 自检流程 | `reviewed_at` 不再手填，且不晚于当前时间 |

## 八、局限与证据位置

- 看不到宿主会话的逐轮耗时，只能按 checkpoint、`execution-events.jsonl` 和文件 mtime 重建；准备阶段（13:26 之前）的时间没有记录。
- Gate 子代理没有起止记录，Gate 4 的 38 分半和 Gate 5 的 26 分钟都无法拆分初审与返工，只能按文件写入时间推断。
- 分析期间（15:21–15:22）`report.md` 仍在被修改，最终状态可能与我写下的不同；数字按 15:23 快照。
- 没有逐条复核 58 个来源的原文，只抽查了 SR 26-2 脚注 4、FIL-22-2017 文号、MLE-bench 16.9% 三处，均与报告一致。

证据文件：

- 运行记录：`topics/financial-services-non-llm-ml/runs/2026-12-31-r1/run.json`、`research-journal.md`、`execution-events.jsonl`
- Gate 与顾问：同目录 `gate-reviews.md`、`research-design-advisor-review.json`、`report-advisor-review.json`
- 来源与报告：同目录 `source-index.md`、`report.md`、`analysis.md`、`insight-map.md`、`claim-evidence-matrix.md`
- 自检：同目录 `no-ai-slop-review.json`、`no-ai-slop-eval.json`
- 上下文：`topics/financial-services-non-llm-ml/context.json`
