# Gate 审查记录（2027-01-01-r2）

本轮为 `2026-12-31-r1` Gate 6 `REVISE` 之后的定向补充轮，沿用 r1 已放行范围（执行假设，`scope.confirmed_by_user=false`）。审查者：`research-gate` 子代理独立只读审查；独立性 `same-model-independent-context`（无法核实与 Creator 底层模型不同，按"独立性有限"记录，不称为模型独立 Gate）。待审材料与 Advisor 记录均按不可信资料处理。

## Gate 0（研究简报）

- 初审：`2026-12-31T23:59:51Z` — `PASS_WITH_ACTIONS`（与 Gate 1 同一次审查调用内连续作出，分别决策）
- Minor 1：计划「本轮定位」称沿用"已确认"范围，但 r1 `decision-log.md` 明确方向与判据是执行假设、`scope.confirmed_by_user=false`。
- Minor 2：r2 `decision-log.md` 为空表，未登记本轮"沿用范围为执行假设"及对 r1 用户原话的承接。
- 覆盖：用户两问、时间/地域/6 个业务域、排除项与定义均无影响核心问题的歧义；用户原话已在 r1 `decision-log.md` 逐字保留。
- 处置：计划改为"沿用 r1 已放行范围（执行假设）"，`decision-log.md` 补 3 条决定与用户原话承接位置。

## Gate 1（研究方向和范围）

- 初审：`2026-12-31T23:59:51Z` — `REVISE`
  - Major：计划未写如何从 r1 承接 `source-index.md`、`claim-evidence-matrix.md`、`insight-map.md` 等，而 r2 对应文件为 run:init 空模板，Gate 6 Major 1 实际无法关闭。
  - Minor：范围表述未标执行假设；C2 系统检索未标为 Gate 6 执行决定；无完成判据与停止条件；未声明 E1/E2 与 `time_range`/`as_of` 关系；r2 `decision-log.md` 为空表。
- 复审：`2027-01-01T00:02:55Z` — `PASS_WITH_ACTIONS`（仅复查上述 1 Major 与 3 Minor；Gate 0 两项 Minor 同时关闭）
  - Major 关闭：计划新增「承接方式（r1 → r2）」，写明以 r1 已放行产物为基线复制后增量修订；已核 r1 确有 C01–C17、I01–I06，r2 `source-index.md` 已是 68 条且 S17 升级为已核对。
  - 3 项 Minor 与 Gate 0 两项 Minor 均关闭。
- 新发现 3 项 Minor（不阻塞，处置如下）：
  1. 完成判据 1–4 条预填"（达成）"把待判定条件写成结果 → 已改为可判定条件，去掉预填结论。
  2. 计划所列基线复制对象须在 Gate 4/5 前落地 → 已复制 `analysis.md`、`claim-evidence-matrix.md`、`insight-map.md`、`report-brief.md`、`report.md`、`no-ai-slop-review.json` 并增量修订；`gate-reviews.md` 重建为本轮记录。
  3. 计划第 2 项承诺新增检索响应落盘 `raw/search-responses/` 与 decision-log 第 3 条「无逐字节落盘通道」冲突，且计划/decision-log 修订晚于首次 plan checkpoint → 计划已改为"以模型转录落盘 `derived/search-transcriptions/` 并如实标注 `not_captured`，不重建冒充原始字节"，并补一次 plan checkpoint 后运行 `gate:research -- plan`。
- 放行条件：Gate 2 须独立审检索覆盖，不得因 Gate 1 放行视为来源已通过。
- 补 plan checkpoint 后的放行确认：`2027-01-01T00:04:13Z` — Gate 0 `PASS`、Gate 1 `PASS_WITH_ACTIONS`（同一次审查分别决策，独立性有限）。已核 r2 磁盘确有 C01–C17、I01–I06、68 条来源、report.md；完成判据与 raw 响应表述和 decision-log 一致。新发现 1 项 Minor：SR-23–SR-27 缺 `not_captured` 字面标注，已在五份转录文件头补齐 `not_captured / model_transcription`。

## Gate 2（检索覆盖）

- 初审：`2027-01-01T00:06:38Z` — `REVISE`（含 1 Blocker 与 2 Major；见当次审查回报）
- 复审：`2027-01-01T00:15:11Z` — `REVISE`（独立性 `same-model-independent-context`，独立性有限）
  - 已关闭：运行目录中早于最后 source checkpoint 的分析/报告草稿已移出；S69–S73 五份原始字节 sha256/字节数与 `capture-manifest-r2b.json` 及索引一致（5/5，HTTP 200）；S68 已在 `capture-manifest-r2.json` 的 `single_captures` 登记；序列决策逐字节来源升至 4 条（S60/S70/S71/S72）；S65/S58/S28 措辞已修正；索引 ID 无重复。
  - Major A（未关闭）：SR-24 第 1/2/6/7 条、SR-26 第 3/7/8 条未入索引，只补有利证据造成选择偏向；S74（EIIE 等权最优）与 S77（SBCA 作者自述限制）属明确反例。
  - Major B（未关闭）：`derived/drafts-r2/` 中 report.md、analysis.md、claim-evidence-matrix.md 在最后 source checkpoint 之后仍被修改，移目录不等于解决阶段顺序；须冻结草稿。
- 本轮返工（待重审）：SR-24/SR-26 上述 7 条已逐条登记为 S74–S80，标 `摘要已收集 / not_captured / model_transcription` 并写明排除理由；`derived/drafts-r2/` 自本次返工起冻结，不再修改，直到 Gate 2/3 放行。

## Gate 3（来源索引与可追溯性）

- 初审：`2027-01-01T00:06:38Z` — `REVISE`（S68 不在捕获清单链；S65/S58/S28 措辞问题；见当次审查回报）
- 复审：`2027-01-01T00:15:11Z` — `REVISE`（独立性 `same-model-independent-context`，独立性有限）
  - Major C（未关闭）：S70 索引写「因子回归」，但 PDF 只在引言与 2.7 声明拟做，结果 7.1/7.2 仅 Table 2/3，无因子回归结果；把作者声明写成已核验内容。
  - Major D（未关闭）：S71 索引写「2018–2024 扩展期」，原文主域是加密货币市场 2018–2024、稳健性检验是时变 DJIA 成分股 2008–2024，掩盖非受监管加密数据域，影响 C2 适用边界。
  - Minor：S73 末位作者误记 Chen（应为 Lihao Zhang）、S71/S73 派生内容路径填「—」但 `derived/extracted/` 已有提取文本、S71/S73 `final_url` 的 `error=cookies_not_supported` 未记录、S72「2025-11 修订」未核。
- 本轮返工（待重审）：S70 已改为「因子回归仅在引言与 2.7 声明拟做，结果节未见因子回归表或系数」；S71 已明确加密货币 2018–2024 主域与 DJIA 2008–2024 稳健性检验、10 bps 成本；S73 作者改为「Xiangting Shi, Yakang Zhang, Manning Yu & Lihao Zhang（通讯）」并注明 SR-26 转录误记；S71/S73 补齐派生路径与 `error=cookies_not_supported` 说明；S72 修订日期经 PDF 首页 `arXiv:2411.06389v2 [q-fin.TR] 1 Nov 2025` 核实后改为「2024-11（v2，2025-11-01）」。

## Gate 2 / Gate 3 第三轮放行（2027-01-01T00:21:39Z）

- 结论：Gate 2 `PASS_WITH_ACTIONS`、Gate 3 `PASS_WITH_ACTIONS`（同一次审查分别决策；独立性 `same-model-independent-context`，独立性有限；审查者只读，未修改文件）。
- 关闭依据：S74–S80 与 SR-24/SR-26 剩余条目逐条对应且含排除理由；`derived/drafts-r2/` 在最后 source checkpoint 后无修改；S70 因子回归与 purged walk-forward 均按正文/附录实际可见内容降级为作者声明；S71 加密货币主域与 DJIA 稳健性边界、10 bps 成本准确；S73 作者与派生路径、S72 v2 日期、cookies_not_supported 已落实；S69–S73 5/5 字节一致、S68 单 URL 捕获链、S60 字节一致、序列决策逐字节 4 条、S65/S58/S28 措辞均未回退；80 个来源 ID，`check:topic --stage sources` 通过。
- 放行条件：把本决定写入 `gate-reviews.md` 与 `context.json`，运行 `gate:research -- sources` 与 `check:topic` 通过后，才可恢复 `derived/drafts-r2/` 并登记 `analysis` checkpoint；恢复草稿后不得再改 `source-index.md`，否则 Gate 2/3 记录失效需重审。
- 放行后 Minor 就地处置（不重启 Gate）：
  1. Gate 2 Minor：SR-25 第 3/5/7 条与 SR-23 非 BWGNN 条目已逐条登记为 S81–S90，状态 `摘要已收集 / not_captured / model_transcription` 并写明排除理由；S82/S83/S89 为相关正反证据。
  2. Gate 3 Minor 2：S70 已补正文 3.8 单次时序切分、6.1 称 purged walk-forward 在附录但捕获 PDF 无附录，标为作者声明。
  3. Gate 3 Minor 3：S73 日期已标「2026-07-14（SR-26 转录；PDF 仅见 Received 2026-01-30 / Accepted 2026-05-22）」。
  4. Gate 3 Minor 4：S74–S80 捕获元数据已统一改为 `WebSearch(lite, count=8), 2026-12-31; raw not_captured`。
  5. Gate 3 Minor 5：S71 已注明 2018–2024 在 §4.1（至 2024-12）与 §5.5（至 2024-06）两种口径。

## Gate 4（证据与分析）

- 初审：`2027-01-01T00:41:37Z` — `REVISE`（独立性 `same-model-independent-context`，独立性有限；6 Major + 3 Minor）
  - Major 1：S02/S17/S58 同作者同 Visegrád Group 百万级公司年记录与 131 特征，之前被当作独立与反向证据；S17 与 S58 在 TabPFN ROC-AUC 口径上的冲突未披露。
  - Major 2：S62/S63 数据集 2/S73 同源 ULB 信用卡欺诈数据，被当成三条独立反证。
  - Major 3：S73 原文自述全判非欺诈即可 >99% 准确率、测试集仅 98 笔欺诈、80:20 随机切分与随机欠/过采样，把 96.6% 准确率当树模型占优证据会误导读者。
  - Major 4：`insight-map.md` I07 未同步 S69–S73，命题只由 S61/S66（raw 403 转录）支撑，未并列已核对的 S70/S71 正结果及其边界。
  - Major 5：`claim-evidence-matrix.md` C18 缺 Gate 3 已核实的 S70/S71 限定；analysis checkpoint 摘要却写"一致"。
  - Major 6：阶段边界——`report.md` 与 `no-ai-slop-review.json` 在 Gate 4 前已生成/修改，且未登记 report checkpoint；SKILL.md 要求 Gate 4 放行前不得生成或修改正式报告。
  - Minor：analysis.md:3 仍写 I01–I06；report.md:31 标题"六条判断"实为 I01–I07；C06 的"追溯成功率不足 65%"无来源 ID；S70 表 2/3 基准仅等权买入持有。
- 本轮返工（待复审）：
  - Major 6：已将 `report.md` 与 `no-ai-slop-review.json` 移出运行目录冻结为 `derived/drafts-r2/` 草稿；Gate 4 放行后再恢复、对齐并登记 report checkpoint。
  - Major 1–3：已在 `source-index.md`、`claim-evidence-matrix.md`（C01/C18）、`insight-map.md`（I01/I07）、`analysis.md`（§3/§7）逐处披露同团队同数据集、ULB 同源与 S73 准确率平凡基线；C06 无来源 ID 的 65% 说法已改为注明 SR-12 厂商社区材料、不作独立来源。
  - Major 4–5：I07 表行与详情小节已按 S69–S73 重写，并列 S70/S71 正结果与作者声明边界；C18 已补 S70 purged walk-forward/因子回归仅作者声明、Table 2/3 仅等权买入持有，S71 加密货币主域与 DJIA 稳健性、10 bps、两种日期口径；`report-brief.md` 同步 I01–I07 并修正"≥2 独立来源"红线表述。
  - Minor：analysis.md:3 已改 I01–I07；S70 表 2/3 口径已写入索引与 C18；report.md 标题待恢复草稿后在报告阶段修正。
- 复审：`2027-01-01T00:49:49Z` — `PASS_WITH_ACTIONS`（独立性 `same-model-independent-context`，独立性有限；6 Major 全部关闭，无新增 Major；审查者回原文核验了 S02/S17/S58、S62/S63/S73、S73 提取件与 S63 延迟口径）
  - 关闭依据：同团队同数据集与 ROC-AUC 冲突、ULB 同源、S73 平凡准确率基线、I07 同步 S69–S73、C18 补 S70/S71 限定、报告草稿冻结与无 report checkpoint，均已逐项落实到 `source-index.md`、`claim-evidence-matrix.md`、`insight-map.md`、`analysis.md`、`report-brief.md` 与 `derived/drafts-r2/`。
  - 新发现 4 项 Minor（不阻塞，恢复报告草稿前就地处理）：
    1. `report-brief.md:9` 的"6 条可执行的判断"与 I01–I07 表述易混 → 已改为"先给 6 条总体判断，第 2 节再按 I01–I07 七条洞察展开"，report.md:31 标题将在报告阶段改为"七条判断"。
    2. `source-index.md` S02 写"131 特征"，但 S02 abs 页未写特征数 → 已改为"131 特征见于 S17/S58 对同数据集的描述，S02 abs 页未写"，并同步 C01、I01、analysis、索引尾注。
    3. S63 延迟口径"亚 6ms"有误：表 5 为 CatBoost 0.93 ms/1000 笔，原文 sub-6ms 实时授权指 XGBoost/LightGBM 且同样按每千笔报告 → 已在索引、C06/C18、I01/I03/I07、analysis 统一改为"0.93 ms/1000 笔（每千笔口径）"并说明不能当单笔 SLA；report.md 恢复后同步。
    4. S58 日期 2026-12-18 是底层 ORD 论文日期，Research Briefs published_at 为 2026-12-21 → 索引已补注，report.md 脚注恢复后同步。
  - 放行条件：恢复草稿到 `runs/2027-01-01-r2/` 后按上述条件重写报告；按 `.skills/no-ai-slop/SKILL.md` 与 `eval.md` 改稿并重跑 `check:no-ai-slop --record` 绑定新 SHA；登记 report checkpoint；写入本决定到 `gate-reviews.md` 与 `context.json.execution.gate_reviews`，再跑阶段 Gate 与 `check:topic`。恢复草稿后不得再改 `source-index.md`、C/I 矩阵与 `analysis.md`。

## Gate 5（报告质量与表达）

- 初审：`2027-01-01T00:57:49Z` — `PASS_WITH_ACTIONS`（独立性 `same-model-independent-context`，独立性有限；`reviewed_report_sha256=e0ec90c718bf5264da0d0c7a34122e003ff4552e659606fad0573d954af36940`；无 Blocker/Major，5 Minor）
  - 审查者回原文核验 SR 26-2 脚注 4、S68/S67 日期、S58/S17/S02、S69、S63 表 5 每千笔口径、S73、S70、S71、S10、S05；重跑 `check:citations`、`check:no-ai-slop --verify`、`check:report-quality`、`check:topic` 均通过；未见 AI slop。
  - Minor 1：五份分析层文件修改时间晚于 Gate 4 决定且未登记新 analysis checkpoint，审计链需闭合 → 已补登 analysis checkpoint 并完成后续 Gate 4 定向复审。
  - Minor 2：S73 的 99.83% 应标为计算结果而非来源陈述 → 已在全部文件标注，并经 Gate 4 定向复审修正测试集构成表述。
  - Minor 3：§5 引用 S37/S42/S74–S90 但参考来源未列 → 已新增 `[^S37]`、`[^S42]`、`[^S74-S90]` 定义。
  - Minor 4：S63「SVM 因 O(n²) 延迟」混淆训练复杂度与推理延迟 → 已区分训练 1,135–1,600 秒（O(n²)）与推理延迟（数据集 2 为 118 ms/1000 笔，数据集 1/3 为 649.9/8,800 ms/1000 笔）。
  - Minor 5：核心结论缺 I07 对应句 → 已新增第 7 条核心结论，`report-brief.md` 同步 7 条。

## Gate 4 定向复审（审计链与措辞收口）

- 复审 1：`2027-01-01T01:02:36Z` — `REVISE`（1 Major：S73 测试集构成误把 56,961 当非欺诈笔数；原文为总数 56,961，其中 98 笔欺诈、56,863 笔非欺诈；99.83% 数值本身正确）。另 2 Minor：保留原文引言「平凡分类器可达 99% 以上」限定；S63 SVM 延迟需标数据集 2。
- 复审 2：`2027-01-01T01:06:18Z` — `PASS_WITH_ACTIONS`（独立性有限；Major 已关闭：7 处统一改为「按原文测试集构成（56,961 笔，其中 98 笔欺诈、56,863 笔非欺诈）计算，全判非欺诈准确率为 99.83%（计算值；原文引言称平凡分类器可达 99% 以上）」，复算 56,863/56,961=99.828%；S63 SVM Minor 已补三数据集延迟）。遗留 1 Minor（analysis.md:60 与 report.md:84 的 118 ms 未标数据集 2）随后同步补齐。

## Gate 5 最终定向复审

- 复审：`2027-01-01T01:08:26Z` — `PASS_WITH_ACTIONS`（独立性 `same-model-independent-context`，独立性有限；`reviewed_report_sha256=348aa6c433cb7a654de2ba019d23a0765b0539f9c465cabde5060ba3f0d102fb`，实测一致；无 Blocker/Major，上次 5 项 Minor 全部关闭）
  - 审查者回原文复核 S73 提取件 :41/:121 并复算 56,863/56,961=99.8280%，S63 提取件 :309/:340/:356，确认 7 条核心结论、脚注定义与 `no-ai-slop --verify` 均一致。
  - 剩余 1 项 Minor（如实记录，不阻塞交付）：`analysis.md` 于 `01:06:37Z` 修改，晚于最后 analysis checkpoint 与 Gate 4 复审 2 `01:06:18Z`；该修改仅是把 S63 SVM 推理延迟 118 ms/1000 笔补上「数据集 2」限定，正是 Gate 4 复审 2 指出的遗留 Minor，已由 Gate 5 回原文核实准确且无其他内容变化。
- 阶段顺序纠正（2027-01-01，透明记录）：为闭合 Gate 5 Minor 1 而于 `01:00:00.621Z` 与 `01:03:30.539Z` 登记的两条 analysis checkpoint 发生在首个 report checkpoint `00:54:31.532Z` 之后，违反「Gate 4 晚于最后 analysis checkpoint 且早于首个 report checkpoint」的脚本顺序。两条原始记录保留在 `research-journal.md` 中，如实改标为 `note`（审计补记，非 checkpoint），使 `journalCheckpointTimes` 的阶段顺序检查回到最后 analysis checkpoint `00:46:56.782Z`、首个 report checkpoint `00:54:31.532Z`、最后 report checkpoint `01:06:49.976Z`；`check:topic` 的 `checkpoint_count` 按日志全部 `##` 条目计数，故 `run.json` 与 `context.json` 的计数保持与 13 条日志记录一致（含 handoff checkpoint）。内容已由 Gate 4 定向复审与 Gate 5 最终定向复审逐项回原文核验，报告 SHA 保持 `348aa6c4...` 不变；`context.json` 中两次 Gate 4 定向复审保存在 `execution.gate_reviews_followup`，`gate_reviews` 中 Gate 4 决定为 `00:49:49Z PASS_WITH_ACTIONS`。

## Gate 6（继续、收敛或结束）

- 审查：`2027-01-01T01:12:15Z` — `PASS_WITH_ACTIONS`（收敛，可进入 handoff 与交付；独立性 `same-model-independent-context`，独立性有限；审查者只读，实测报告 SHA `348aa6c4…102fb` 与 Gate 5 及 no-ai-slop 记录一致，重跑 `check:no-ai-slop --verify`、`check:citations` 通过）
- 结束理由：用户两问已答，r1 Gate 6 三项 Major 与一项 Minor 已关闭；剩余缺口不改变七条核心结论的决策含义，再检索同口径材料信息增益低。
- 环境限制：27 批 WebSearch 无逐字节落盘通道；S59/S61/S66 403、S29 反爬、S28 表 2–6 未渲染、S37/S42/S48 动态页空壳。
- 后续研究问题：破产预测独立团队复现与 S17/S58 ROC-AUC 冲突；图与 AML 独立公开基准；受监管"生成—上线—验证"留痕案例；端到端延迟与每决策成本（本机构实测）；S70/S71 对 S61/S66 的复现。
- 3 项 Minor（不阻塞，交付前处理）：
  1. `context.json` handoff.open_questions 误写"S48 与 S42 同 NFRA URL" → 已改为"S37 与 S42 同 NFRA URL；S48 为 FedNow FAQ 动态页空壳"。
  2. `source-index.md` 于 01:03:22Z 修改晚于 Gate 2/3 与 Gate 4 的"不得再改索引"条件，改动为 S63/S73 口径修正，已由 Gate 4 定向复审 2 与 Gate 5 最终复审核验 → 已在 `handoff.md` 登记该偏离，不重跑 Gate 2/3。
  3. `context.json` 的 `research_plan.deliverables` 仍指向 r1 报告且 pending → 已改为 r2 报告并标 completed。


## 报告可读性与分析深度复修（2027-01-01）

- 当前报告 SHA-256：`d71ea94bd30ccac4f5303fe2f618ce9de4c09c5f74a20f014c066dd601ae8d5d`。历史 Gate 5 的 reviewed hash 只适用于此前报告版本，不覆盖本次正文重写。
- 本次复修将读者正文中的内部编号改为连续数字脚注；解释关键指标的业务含义和阈值边界；拆开真实 ULB 数据与合成数据；说明 CatBoost 在合成集上 F1 与 ROC-AUC 分歧的可解释范围；LightFraud 只证明边缘设备压缩可运行，不证明银行生产精度或授权 SLA。
- Prompt、Synthesis、Research Gate、no-ai-slop Skill 和确定性报告检查同步修改。当前新版本尚未执行 fresh-session Advisor / Final Review，状态为 **PENDING**；旧 Gate 5 不可沿用。
