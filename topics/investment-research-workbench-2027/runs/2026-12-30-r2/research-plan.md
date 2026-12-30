# 研究计划（重跑修订）：金融投资研究工作台的 2027 形态选型

- 研究工作目录：`topics/investment-research-workbench-2027/`
- 运行：`2026-12-30-r2`（`kind: rerun`，`scope_mode: reuse_existing`；`previous_run: 2026-12-30`）
- 研究基准日：2026-12-30
- 范围依据：沿用上一轮核心问题与方案 A/B 定义（`reuse_existing` 为执行假设，非用户本轮重新确认）；用户本轮明确指出上一轮报告关于 Claude/MCP Apps 与豆包工作/工作台的判断有错误，给出两篇官方 URL 并要求重新搜索更多信息、整理报告。

## 1. 本轮要纠正的问题与用户原话

用户原话：「最新的报告分析有大问题！ https://claude.com/docs/connectors/building/mcp-apps/getting-started 这里明明提到 claude 和 mcp app！https://www.doubao.com/work/docs/zh-cn/articles/596766710118-use-workspace 这里提到的豆包和工作台！重新搜索更多信息，整理报告！」

上一轮报告（`runs/2026-12-30/report.md`）相关表述：
- 核心结论第 3 条「用户设想的两个参照物都对不上」：Claude Code 是终端且社区矩阵未标 MCP Apps；豆包工作「没有提到 MCP Apps 这类界面」，把「工作台」归为媒体转述，并把「学豆包工作」归为「方案 A 的加强版」。
- I02 标题「两个参照物都对不上：Claude Code 是终端，豆包工作是自带工作台的企业 Agent」。
- 报告引用 S05 支持「组织开关」限制，但低估了 S05 同页中的正面能力（Artifacts 入口点与固定到侧栏、全屏/侧栏、嵌入自有网站作为编辑器或 dashboard、一次开发跨宿主运行）以及 Claude 官方 Chat 与 Cowork 合并为统一体验（unified Claude experience）的方向。
- 豆包部分只查了火山方舟 Agent 发布文档（S24、S25）和媒体摘要（S22），漏查豆包工作官方帮助中心 `https://www.doubao.com/work/docs/` 的产品、工作台、自建工作台审核、插件、标签页、权限与安全白皮书文档。

初步核实的事实（待本轮 Gate 2–4 全面核对）：
1. Claude 官方 `getting-started` 明确 MCP App 在 Claude 内渲染，支持侧栏/全屏、Artifacts 页面入口与固定到侧栏、app tools、发消息、嵌入自有网站（如产品编辑器或 dashboard）和下载；同时自定义连接器部分能力按组织开放，目录连接器入口点与嵌入网站仅 Verified 提供，app tools/入口点/嵌入网站需远程服务器；文档提到测试 unified Claude experience（合并 chat 和 Cowork）。
2. 豆包官方 `use-workspace` 明确「工作台把同一工作场景所需的技能、插件、偏好指令和常用任务入口集中在一个页面」，支持自定义副本（名称、问候语、图标、技能与插件、简介、额外说明和上下文）、分享/导入、可用范围权限、企业与商店分发。它是 Agent 产品的场景容器，不是方案 A 的传统固定多视图 dashboard。
3. 豆包官方 `llms.txt` 另有「企业自建工作台（开发者开发、自主配置工作台页面、企业审核上线、管理员管理可用范围）」「使用标签页（右侧打开产物、网页、资料库文件和终端，对话与产物左右同屏）」「企业自建插件审核」「获取并授权第三方应用（内测）」「安全白皮书」等一手文档，上一轮完全漏查。
4. 社区维护的支持矩阵（S23）原始 HTML 核对确认 Claude Code 未在 Host 主矩阵的 MCP Apps 列勾选（Skills、Tasks、Events 有勾选）。但「Claude Code 未在社区矩阵勾选 MCP Apps」不等于「Claude + MCP Apps 参照不成立」：`context.json` 中 `topic.question` 写的是「参考 Claude/豆包工作」（`background` 和 `project_context.existing_systems` 写的是「参考 Claude Code / 豆包工作」），两处原始表述并存；本轮同时核查 Claude 和 Claude Code。且 Claude 官方文档另有专门小节《MCP Apps in Code sessions》（已抓取为 S61），指出 Claude Code 在 Claude Desktop 本机或 WSL 的 Code 会话里可渲染 MCP App（有限制条件，需读全文核实），说明不能仅凭社区矩阵下结论。

## 2. 核心问题（不变）

面向 2027 年的金融投资研究工作台，应以常规 Web 应用（React dashboard + Snowflake 大数据分析 + BFF + AI Agent 组件）为主形态（方案 A），还是以 AI Agent 为主形态（MCP Apps + mini apps，参考 Claude / 豆包工作，方案 B）？哪一种作为设计方案更合理，边界条件是什么？

## 3. 本轮重点补查问题与方向

沿用原四个方向 ID（`agent-native-maturity`、`workflow-fit`、`web-data-agent-stack`、`adoption-evidence`），不扩大研究范围；集中补深 `agent-native-maturity` 与 `workflow-fit` 的两个交叉点，并对照复核另外两方向是否受连带影响：

- **Q-A（Claude 与 MCP Apps 的真实边界）**：Claude（网页/桌面统一体验、Cowork）作为 MCP Apps 宿主到底支持哪些交互形态？侧栏、全屏、Artifacts 常驻入口/固定侧栏、嵌入自有网站（dashboard/editor）分别有什么限制（组织开关、远程服务器、Verified vs Community 目录连接器、自定义连接器、Cookie/登录/域名白名单）？Claude Code（CLI、Desktop Code tab、VS Code 扩展、Web/云端）与 Claude（含 Cowork）是什么关系，Claude Code 是否支持 MCP Apps（查官方 `code.claude.com` 文档而不只看社区矩阵）？Claude Code 的 artifacts / app previews 与 MCP Apps 有什么区别？
- **Q-B（豆包工作与「工作台」的真实产品形态）**：豆包工作的官方产品结构（客户端/豆包入口/飞书入口、对话/工作任务模式、技能、插件、AI 同事/伙伴、工作台、项目、资料库、标签页、画布）是什么？「工作台」具体聚合什么、能否自定义页面或只是场景首页、企业自建工作台开发者能配置什么并如何审核分发？豆包插件与外部系统/MCP 是什么关系，有没有 `ui://` 或 MCP Apps 界面渲染的公开证据？豆包工作的账号/权限继承、企业知识权限、日志审计与数据保护在安全白皮书里怎么写（一手核实，替换上一轮的媒体转述）？是否存在金融/投研类官方或行业工作台线索？
- **Q-C（对 A/B 结论的影响）**：如果自有 React dashboard 可以作为 iframe 嵌入 Claude 的 MCP App（embedded-sites），上一轮「复杂界面在 A 和 B 都要重写、B 只是分发渠道」的论证哪些还成立、哪些要收回？如果豆包的「工作台」是技能/插件/指令/任务入口的场景容器（配右侧网页/产物标签页），它应被归为方案 A、方案 B 还是第三种中间形态？对金融投研工作台的目标架构、部署位置（自有 Web vs 外部宿主）和推进顺序意味着什么？

编号映射：`Q-A` ↔ `context.json.research_plan.questions` 中的 `Q1a`；`Q-B` ↔ `Q1b`；`Q-C` ↔ `Q4`（综合判断）及 `Q2` 的交叉部分。豆包产品形态原在 `exploration_leads` 标为「待调查」，本轮已正式重开并并入 Q-B；A2UI 线索本轮**继续暂存**，仅沿用上一轮 S08/S19 已披露的边界，不作为 Q-C 结论的必要前提展开新检索。

## 4. 资料策略、成功标准与核查方式

### 研究成功标准（本轮纠错验收线）

1. **Claude 与 MCP Apps（含 Claude Code 区分）**：Claude（网页/桌面、统一体验与 Cowork）作为 MCP Apps 宿主的能力（inline、侧栏、全屏、Artifacts 入口与固定侧栏、app tools、嵌入自有网站）与门槛（组织开关、远程服务器、Verified vs Community、登录/Cookie/域名白名单）均有官方一手原文支撑；明确区分 Claude Code CLI 与 Claude Desktop 本机/WSL Code 会话的 MCP Apps 渲染差异（以 S61 等官方原文为准），逐项纠正上一轮 `report.md` 第 11、28–34 行相关表述。
2. **豆包工作与「工作台」**：豆包工作台定义、自定义副本、企业自建工作台开发/审核/免审/分发、MCP 自定义连接器（HTTP/STDIO）、标签页、权限继承与安全审计均以豆包工作官方帮助中心/安全白皮书一手原文替换媒体转述；明确写出「豆包工作是否支持 MCP Apps 界面渲染」的核查结论（有公开证据/无公开证据）及边界（不把未查到写成绝对不存在）。
3. **A/B 结论重判（Q-C）**：明确回答 embedded-sites 对「B 只是分发渠道、复杂界面必须重写」论证的修正幅度；豆包工作台归为方案 A、方案 B 还是第三种场景工作台形态；最终 A/B 推荐是否改变、改变哪些部分及理由均可追溯到新增证据。

### 资料与过程策略

- 官方文档优先抓官方 `.md` 原文（`text/markdown`）和原始 HTML 双份保存到主题根目录 `raw/sources/`；`llms.txt` 索引保存到 `raw/sources/` 并在来源索引或索引附表中登记，搜索响应保存到 `raw/search-responses/`。
- 内置 WebSearch 工具本轮持续返回 HTTP 503（已归档失败响应并 checkpoint）；Bing 网页搜索返回与查询无关的污染缓存页（Netflix、日本邮政等，已归档并标排除）。替代检索渠道：Claude 官方文档搜索接口 `https://claude.com/docs/.well-known/search?q=...`（返回真实 Markdown 结果）与官方 `llms.txt` 全量索引逐篇精读。
- 关键界面截图（豆包工作台官方配图）下载到 `raw/sources/assets/`（保留原始字节与哈希）并用 Vision 核对界面形态，作为派生分析依据，不覆盖原文。
- 社区维护的支持矩阵补存原始 HTML，确保 SVG 勾选符号可在原始字节中复核；解析结果另存 `derived/`。
- 沿用来源 ID S01–S31，新来源从 S32 起编号；来源索引保持必需列（ID、状态、原始内容路径、捕获元数据、归档状态）。
- 所有 Gate 0–6 由独立上下文的 `general-purpose` 子代理按 `research-gate` Skill 执行并分别记录（`independence: same-model-independent-context`，与 Creator 同底层模型，独立性有限）。
- 报告重写后执行 `no-ai-slop` Skill + `eval.md` 自检 + `check:no-ai-slop --record ... --eval-passed`，并跑 `check:citations`、`check:topic` 和 `gate:research` 的 `plan`、`sources`、`analysis`、`report`、`delivery` 全链检查。

## 5. 交付物

- `runs/2026-12-30-r2/report.md`（本轮修订后的正式报告）
- `runs/2026-12-30-r2/source-index.md`
- `runs/2026-12-30-r2/analysis.md`
- `runs/2026-12-30-r2/claim-evidence-matrix.md`
- `runs/2026-12-30-r2/insight-map.md`
- `runs/2026-12-30-r2/gate-reviews.md`
- `runs/2026-12-30-r2/execution-log.md`
