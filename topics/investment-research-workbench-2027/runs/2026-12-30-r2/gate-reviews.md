# Gate 审查记录（run 2026-12-30-r2）

> 审查独立性：主 Agent 为 Creator；Gate 由独立上下文的 `general-purpose` 子代理（只读）执行，底层模型与 Creator 相同，标记 `independence: "same-model-independent-context"`（与 Creator 同底层模型，独立性有限），不称为模型独立审查。Gate 历史决策保留，返工后追加复审记录，不覆盖初审结论。

## 汇总

| Gate | 检查点 | 初审 | 最终决策 | 说明 |
|---|---|---|---|---|
| Gate 0 | 研究简报 | PASS_WITH_ACTIONS | PASS_WITH_ACTIONS | 2 条 Minor（字段定位笔误、decision-log/context.decisions 补登）已全部关闭 |
| Gate 1 | 研究方向与范围 | REVISE | PASS | 初审 2 Major + 1 Minor 修订后，经独立审查者 `gate-r2-plan-rereview` 复审全部关闭，复审 PASS |
| Gate 2 | 资料搜集 | PASS_WITH_ACTIONS | PASS_WITH_ACTIONS | 0 Blocker/Major，3 Minor 全部修订关闭（补 WS-17、执行日志措辞、第三方检索范围边界） |
| Gate 3 | 来源索引 | PASS_WITH_ACTIONS | PASS_WITH_ACTIONS | 0 Blocker/Major，3 Minor 全部关闭（S05/S47/S51 行修正、S07 标历史对照不引用、Bing 描述与 manifest 路径映射） |
| Gate 4 | 证据与分析 | PASS_WITH_ACTIONS | PASS_WITH_ACTIONS | 0 Blocker/Major，4 Minor 全部修复并经脚本复核（洞察图列序、W4 数值、C13 S42 方向、S68/S47 限定） |
| Gate 5 | 报告 | PASS_WITH_ACTIONS（绑定旧哈希） | PASS | 初审 2 条精度 Minor 采纳修订后重跑 no-ai-slop 刷新哈希（81912b73…），针对性复审 PASS（0 遗留问题） |
| Gate 6 | 收敛与结束 | PASS_WITH_ACTIONS | PASS_WITH_ACTIONS | 建议结束检索交付；唯一 Minor（同步 handoff 与完成状态）已在交付收尾关闭，报告未改、哈希不变 |

## Gate 0（研究简报）

- **审查者**：`gate-r2-plan`（独立上下文子代理，只读；`same-model-independent-context`）
- **初审决策**：`PASS_WITH_ACTIONS`（independence: same-model-independent-context，与 Creator 同底层模型，独立性有限）
- **问题清单与关闭情况**：
  1. **Minor｜`research-plan.md` 对 `context.json` 字段引用不准**：计划称「`topic.background` 原本写的是参考 Claude/豆包工作」，实际 `topic.question` 写「Claude」，`topic.background` 和 `project_context.existing_systems` 写「Claude Code」。
     - 处理：已修订 `research-plan.md` §1 第 4 条，明确 `topic.question` 与 `topic.background`/`existing_systems` 两处表述并存，本轮同时核查 Claude 与 Claude Code。**已关闭**。
  2. **Minor｜`decision-log.md` 表格为空、`context.json.decisions` 未登记本轮范围假设**：原以自由文本追加在表外。
     - 处理：已在 `decision-log.md` 表格补登记行，并在 `context.json.decisions` 追加 `reuse_existing` 执行假设与 r2 纠错边界条目。**已关闭**。
- **覆盖与放行条件**：核心问题可理解可调查、用户纠错要求完整保留、范围沿用有 `reuse_existing` 且 `confirmed_by_user: false` 依据，满足放行条件。

## Gate 1（研究方向和范围）

- **审查者**：`gate-r2-plan`（独立上下文子代理，只读；`same-model-independent-context`）
- **初审决策**：`REVISE`（与 Creator 同底层模型，独立性有限）
- **初审问题与 Creator 修订**：
  1. **Major 1｜`context.json.research_plan` 与 r2 计划不同步**：
     - 问题：`workflow-fit` 未体现 r2 交叉补深；`exploration_leads` 仍把豆包列为「待调查」暂存线索；`deliverables` 缺 `claim-evidence-matrix.md`、`insight-map.md` 等；Q-A/B/C 与 `context.json` 的 Q1–Q4 编号无映射。
     - 修订：已在 `context.json` 更新 `agent-native-maturity`（`in_progress_r2`）与 `workflow-fit`（`in_progress_r2_crosscheck` 及对应 scope/keywords/expected_output），`web-data-agent-stack`、`adoption-evidence` 标为沿用并交叉核对；豆包 `exploration_leads` 改为已重开并入 Q1b，A2UI 线索标为继续暂存并写明原因；`deliverables` 补齐全部 7 项计划交付物；`research_plan.question_mapping_r2` 记录 Q-A↔Q1a、Q-B↔Q1b、Q-C↔Q4/Q2 映射。
  2. **Major 2｜缺本轮纠错特有成功标准**：
     - 问题：计划 §4 只有抓取/脚本策略，没有可判定的研究成功标准；`context.json.research_plan.success_criteria` 也未纳入。
     - 修订：已在 `research-plan.md` §4 增加 3 条具体成功标准（r2-S1 Claude/MCP Apps 与 Claude Code 区分、r2-S2 豆包工作台与 MCP/权限安全一手核实、r2-S3 Q-C 结论重判可追溯），并同步到 `context.json.research_plan.success_criteria`。
  3. **Minor｜A2UI 探索线索处置未说明**：
     - 修订：已在 `research-plan.md` §3 与 `context.json` 明确 A2UI 本轮继续暂存，只沿用上一轮 S08/S19 边界，不展开新检索。
- **复审结论**：`PASS`（审查者 `gate-r2-plan-rereview`，独立上下文子代理，只读；`independence: same-model-independent-context`，与 Creator 同底层模型，独立性有限）。
  - 核对结果：Major 1 关闭（`workflow-fit`/`agent-native-maturity` 状态与 scope 同步、豆包线索并入 Q1b、`deliverables` 7 项齐全、双向编号映射一致）；Major 2 关闭（`research-plan.md` §4 与 `context.json.research_plan.success_criteria` 均含 r2-S1～S3 三条可判定验收线）；Minor 关闭（A2UI 继续暂存已写明且不构成 Q-C 必要前提）；`reuse_existing` 执行假设记录一致。
  - 剩余未关闭问题：无。

## Gate 2（资料搜集）

- **审查者**：`gate-r2-sources`（独立上下文子代理，只读；`independence: same-model-independent-context`，与 Creator 同底层模型，独立性有限）。审查者实际用 Python 抽查了 30+ 原始文件、独立解析 S23 原始 HTML 的 SVG `check.svg`、并用 ViewImage 独立查看 3 张豆包官方截图。
- **初审决策**：`PASS_WITH_ACTIONS`（0 Blocker / 0 Major）。
- **问题清单与关闭情况**：
  1. **Minor（G2-Minor-1）｜企业自建工作台开发者页面配置自由度与「金融投研工作台」内部构成未核实**：S34 只证实“自主配置页面及可用范围”，公开帮助中心未给页面编辑器组件级文档；截图证实「金融投研工作台」卡片存在但未核实内置数据源。
     - 处理：已在 `analysis.md` §3.4/§6 和 `claim-evidence-matrix.md` C10 明确区分“普通用户自定义副本（S32）”与“企业自建工作台（S34 原文范围内判断）”，并标注金融卡片内部未登录实测。**已关闭**，并将作为 Gate 4/5 强制边界持续核查。
  2. **Minor（G2-Minor-2）｜执行日志 WebSearch 失败次数与双格式保存范围表述不符**：`execution-log.md` 写 4 次失败但只归档 3 个 JSON（journal 写 3 次）；写“同时保存 .md 与 .html”但部分豆包页面仅有 `.md`。
     - 处理：补建第 4 次单独重试的完整错误归档文件 `raw/search-responses/WS-17-websearch-retry-error.json`（含真实 requestId），做 checkpoint 并加入 `source-index.md` 搜索表；`execution-log.md` 改为明确“首轮 3 个并行查询 + 1 次单独重试共 4 次调用、4 个归档文件”，双格式描述改为“主要核心页同时保存，部分仅保存官方 `.md`（以 source-index 为准）”。**已关闭**。
  3. **Minor（G2-Minor-3）｜通用搜索故障限制了对豆包第三方实现的反例排查**：
     - 处理：已在 `analysis.md` §3.7 与 `execution-log.md` 补充披露渠道限制，结论限定在“已核查的豆包官方帮助中心 `llms.txt` 全量目录、官方文档与白皮书、火山方舟官方文档”范围；S41/S56 标为厂商自述并保留内测/套餐限定。**已关闭**。
- **最终决策**：`PASS_WITH_ACTIONS`（上述 Minor 均已落实，来源覆盖与原文核对满足分析阶段要求）。

## Gate 3（来源索引）

- **审查者**：`gate-r2-sources`（独立上下文子代理，只读；`independence: same-model-independent-context`，与 Creator 同底层模型，独立性有限）。确定性核查确认：68 行主表 S01–S68 唯一且连续，状态枚举合法，`not_captured` 6 行路径均为 `—`，哈希与字节数核对一致，`raw/sources/` 83 个文件与 `raw/search-responses/` 文件全部有登记。
- **初审决策**：`PASS_WITH_ACTIONS`（0 Blocker / 0 Major）。
- **问题清单与关闭情况**：
  1. **Minor（G3-Minor-1）｜个别行摘要混入他源事实或略超原文**：S05 行混入出自 S46 的 CMEK/2027-02-01/ZDR 内容；S47 行把“匹配上架地址忽略 query string”误写成“不能带 query string”；S51 行“交给外部宿主渲染”带解释色彩。
     - 处理：S05 行删除该句并指向 S46；S47 行改为“Claude 匹配目录上架地址时不使用 query string（测试新版本应使用独立地址）”；S51 行改为贴近原文的“供宿主应用渲染而非供模型阅读的资源，默认从 @ 提示与资源列表工具结果排除”。**已关闭**。
  2. **Minor（G3-Minor-2）｜S07 与 S47 同一 URL 重复登记未标取代关系**：
     - 处理：保留 S07 稳定 ID 与历史归档路径，标题注明原导航名，注意事项明确标注“与 S47 同一页面的旧 HTML 转换副本，r2 报告与分析统一引用 S47，S07 仅作历史对照不引用”。**已关闭**。
  3. **Minor（G3-Minor-3）｜Bing 排除理由对其中一个文件描述失实，批次 2 manifest 有 3 条改名前 `.img` 路径**：
     - 处理：`bing-claude-code-mcp-apps.html` 行改为如实写“泛化 Claude 官网/登录/百科/安装页、无 MCP Apps 专题结果、低相关排除；其余 3 个豆包查询为无关缓存”；`capture-batch-2` 补充表说明更新，并在 `raw/sources/capture-batch-2-2026-12-30-r2.json` 中非破坏性添加 `actual_path` 与 `post_capture_relocation` 字段（原文件路径与哈希映射一一对应，已用脚本断言目标存在）。**已关闭**。
- **最终决策**：`PASS_WITH_ACTIONS`。

## Gate 4（证据与分析）

- **审查者**：`gate-r2-analysis`（独立上下文子代理，只读；`independence: same-model-independent-context`，与 Creator 同底层模型，独立性有限）。审查者用 ViewImage 独立查看 3 张官方截图、用 Python 独立解析 S23 SVG 勾选并复算全部分数，抽查了 S05/S02/S06/S47/S48/S58/S65/S66/S67/S46/S62/S63/S64/S61/S51/S32/S34/S37/S38/S54/S55/S41/S60 等原文。
- **决策**：`PASS_WITH_ACTIONS`（0 Blocker / 0 Major，4 Minor；三条本轮成功标准 r2-S1、r2-S2、r2-S3 均达标，未发现反向夸大）。
- **问题清单与关闭情况**：
  1. **Minor（G4-Minor-1）｜`insight-map.md` 第 6/7 列与表头错位**：对调后 I05、I06 第 6 列仍为边界句缺行动建议；已将 6 行第 6 列统一为明确的决策含义、第 7 列统一为带置信等级的置信边界，并用脚本断言第 7 列均以“高/中高/中”开头。**已关闭**。
  2. **Minor（G4-Minor-2）｜W4 表 `B2_pure` 数值与文字规则不一致、`A_base` 未给数值**：统一明确 W4 打分向量（`A_plus=[5,5,4,2,5]`、`B1=[4,4,2,5,3]`、`B2=[4,4,2,4,2]`、`A_base=[5,5,5,3,3]`），Python 实算结果 W4 为 3.55 / 4.10 / 3.50 / 3.80，`analysis.md`、`report.md` 与矩阵同步更新，脚本逐项断言四个情景全部数值在文中一致。**已关闭**。
  3. **Minor（G4-Minor-3）｜矩阵 C13 把 S42 当作工作台内界面承载路径**：S42 原文是外部应用用豆包账号登录并集成豆包能力，方向相反；已从 C13 的界面承载路径中删去 S42，只保留右侧标签页（S37/S60）和在线应用生成（S33/S54/S60）。**已关闭**。
  4. **Minor（G4-Minor-4）｜S68 本地服务器“在 Chat 中被忽略”缺插件限定、S47 剪贴板措辞**：已改为“插件内打包的本地 MCP 服务器在 Chat 中被忽略”，并补充 Claude Desktop 配置文件直连本地服务器可渲染 inline 但不支持 app tools/入口点/嵌入网站（S05）；剪贴板措辞统一改为“该连接器其他视图也失去剪贴板写入等权限”。**已关闭**。

## Gate 5（报告）

- **审查者**：初审 `gate-r2-report`（独立上下文子代理，只读）；复审为另一独立上下文只读子代理。两者 `independence` 均为 `same-model-independent-context`（与 Creator 同底层模型，独立性有限）。
- **初审决策**：`PASS_WITH_ACTIONS`（0 Blocker / 0 Major，2 Minor；初审时 `no-ai-slop --verify`、`check:citations`、`check:report-quality` 均 Exit 0，绑定哈希 `a6037a7a…`）。审查者亲自查看官方截图、抽查约 25 处引用原文并用 Python 复算 W1–W4 全部分数。
  - Minor-1：第 51 行“程序化展开必须由用户手势触发”未区分服务端 `preferredDisplayMode` 可免点击开侧栏（但不直接进全屏）的例外（S06）。
  - Minor-2：第 33 行已写“插件内打包本地 MCP 在普通 Chat 被忽略”，未补充配置文件直连本地服务器可渲染 inline 但不支持 app tools/入口点/嵌入网站（S05）。
- **修订与哈希刷新**：Creator 采纳两条建议修订报告第 33、51 行两处表述，随后按规则重新执行 `no-ai-slop` 自检并运行 `check:no-ai-slop --record ... --eval-passed` 刷新审查记录（新 sha256 前缀 `81912b73851c…`，0 warning），并重跑 `check:citations`、`check:report-quality`、`check:topic` 均通过，追加新的 `report` checkpoint。
- **复审结论**：`PASS`（0 Blocker / 0 Major / 0 遗留 Minor；复审者亲自只读运行 `check:no-ai-slop --verify` 与 `check:citations` 均 Exit 0，核对两处改动与 S05、S06 原文一致、无新增事实错误或 AI slop）。

## Gate 6（收敛与结束）

- **审查者**：独立上下文只读子代理（未指定名称的 Gate 6 审查实例）；`independence: same-model-independent-context`（与 Creator 同底层模型，独立性有限）。
- **决策**：`PASS_WITH_ACTIONS`（建议结束本轮检索并交付修订报告，不重开泛搜）。
- **核对要点**：r2-S1、r2-S2、r2-S3 三条纠错成功标准均已达标；“两个参照物都对不上”已正式收回且无正文残留矛盾；豆包归 B2 场景工作台形态；剩余缺口依赖账号实测与合同确认且已在报告披露，通用网页搜索 503 下继续泛搜边际价值极低。
- **唯一 Minor 与关闭情况**：`context.json.handoff` 与 `research_plan.deliverables`/`run.json` 状态仍停留在进行中。已在交付收尾统一更新 `context.json.status = completed`、`run.json.status = completed`（含 `completed_at`）、方向与交付物状态、`handoff` 摘要与四项立项前待办、`evidence` 已核实结论与缺口，并执行 handoff checkpoint 与 delivery Gate。Gate 6 未修改 `report.md`，`no-ai-slop-review.json` 哈希保持有效。


## 报告复审重开记录（2026-12-30 后续修订）

- **重开原因**：用户指出此前 W1–W4 主观 1–5 分与权重乘积没有可解释的决策价值。复核后确认：评分和权重均由作者自行设定，缺少机构级观测数据或经验证的权重来源；将其加权不能构成可靠的方案排名。
- **撤销的结论**：撤回 W4 下 Claude 路线反超自有工作台等全部基于该模型的排序、差值和临界点。旧 Gate 4/5/6 记录保留作历史，不再代表当前报告版本的有效审查。
- **本轮修订方向**：删除报告与分析中的主观评分、权重、加权表格、敏感性临界值和内部方案代号；改为按机构数据边界、工作流复杂度、既有宿主与网关条件进行定性比较；另列 TCO 与任务质量所需的实际数据，未取得前不做数值结论。
- **审核状态**：此前 Gate 5 对旧报告的 PASS 及 no-ai-slop 哈希记录均已失效。当前报告须重新执行语义自检、引用/结构检查，并由独立审查者对新版本重新 Gate 5；Advisor 只能提供建议，不能代替 Gate。
- **当前决定**：REOPENED，待新版本审查。


## 当前报告版本的审阅状态更新（2026-12-30T08:23:51.446Z）

- **报告版本**：当前 `report.md` SHA-256 为 `f29e67b292560131ecc757a533d7279a564f4f4f39a6aa0c81d4eb046b0815fc`，已删除主观加权排名，改为按机构场景、前提、风险和实测事项进行定性比较。
- **报告质量检查**：GitHub Actions #152 对 r2 报告的引用完整性、报告结构、确定性 no-ai-slop 和专属方法回归全部通过；八项语义自检记录已绑定当前哈希，`independence: same-model-self-review`。
- **独立性边界**：该语义自检是 Creator 自检，不是 Advisor 审阅或 Gate 5。此前 Gate 5 对旧报告的 PASS 仍属历史记录，不能复用于当前 SHA。
- **Advisor 状态**：Report Advisor 代码与隔离/模型配对测试已合并；实际 Advisor 模型调用尚未执行，待宿主提供 Worker provider/model 元数据，并确认数据外发策略。
- **当前 Gate 决定**：REOPENED；当前版本 Gate 5 未执行，不能交付为已完成研究。
