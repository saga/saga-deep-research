# 研究计划：Snowflake Semantic View 到底该怎么建立

- 运行：`2026-12-28`（`topics/snowflake-semantic-view/runs/2026-12-28/`）
- 研究基准日：2026-12-28
- 用户原始请求：deep research，做第二个分析研究，“snowflake semantic view 到底该怎么建立”；注意搜索的网页原文也都要保存（参考 SKILL 说明）。

## 1. 研究简报

### 1.1 核心问题

在 Snowflake 中，如何正确、可维护地建立 Semantic View，使其能被 Cortex Analyst、Cortex Agents、SQL 与 BI 工具稳定消费？具体回答：

1. Semantic View 的对象模型与 DDL/YAML 语法是什么，最小可用定义长什么样？
2. 应该用哪条路径建立（Snowsight Autopilot / Semantic Studio / SQL DDL / YAML / dbt），各自适用什么场景？
3. 建模上如何做对：逻辑表、主键/唯一键、关系、事实/维度/度量、粒度与表达式规则、过滤器、已验证查询、自定义指令、Cortex Search？
4. 权限、发布、版本控制、物化与监控如何设计？
5. 如何验证与迭代（验证规则、查询方式、原生评估、建议面板）？
6. 有哪些限制、文档冲突、失败模式与第三方批评？哪些仍未知？

### 1.2 使用场景与决策

用于在 Snowflake 中落地语义层：选择创建方式与格式、确定对象模型和 DDL 模板、建立建模/评审清单、设计权限/部署/评估流程，并规避已知限制与坑。**Agent 假设**：用户需要的是可操作的建立方法（步骤、DDL/YAML 写法、建模规则、消费方式、权限/发布、评估、坑），而非产品概念综述；该假设记录在 `context.json.project_context.assumptions`，不是用户原话。

### 1.3 范围

- **纳入**：Semantic View 对象模型与 `CREATE SEMANTIC VIEW` 语法；YAML 规范及 YAML vs DDL；官方建模/部署最佳实践；Autopilot、Semantic Studio、DDL、YAML、dbt 创建路径；权限、物化、共享、监控；限制、文档冲突、第三方批评与证据缺口。
- **排除**：具体企业账号配置、报价与合同；通用语义层产品全景评测；Databricks Metric Views、dbt Semantic Layer、LookML 的完整实现（仅作边界说明）。
- **时间**：2025-06-01 至 2026-12-28（基准日 2026-12-28）。Snowflake Semantic View 于 2025-06 峰会公开，2026-02-03 Autopilot GA；纳入此前后的关键资料。
- **地域**：Snowflake 云平台；以英文官方文档为主，中文第三方资料仅作对照并标注立场。
- **关键定义**：见 `context.json.scope.definitions`。

### 1.4 约束与假设

- 用户明确要求：保存每次搜索的完整响应与每个已打开网页的完整获取内容（同时是仓库 ADR-0006 与 `web-research` Skill 的硬要求）。
- 用户自定义指令：回答专业、简明扼要，不过多延展。
- 假设：本轮无法连接真实 Snowflake 账号执行 DDL，结论以官方文档与公开资料为依据，未实测处明确标注。
- 不把厂商自述（Autopilot 提效、准确率提升）写成独立验证事实。

### 1.5 交付物

| 交付物 | 路径 |
|---|---|
| 研究计划 | `runs/2026-12-28/research-plan.md` |
| 来源索引 | `runs/2026-12-28/source-index.md` |
| 证据分析 | `runs/2026-12-28/analysis.md` |
| 最终报告 | `runs/2026-12-28/report.md` |
| Gate 记录 | `runs/2026-12-28/gate-reviews.md` |
| 执行日志 | `runs/2026-12-28/execution-log.md` |
| 运行清单 | `runs/2026-12-28/run.json` |
| 原始捕获 | `runs/2026-12-28/raw/search/WS-*.md`、`runs/2026-12-28/raw/web/S*.md` |

## 2. 问题分解与方向

| 方向 ID | 支持问题 | 调查内容 | 主要来源 | 预期产出 |
|---|---|---|---|---|
| `authoring-model` | Q1、Q2 | 对象模型、DDL 语法与参数、验证规则、YAML 规范、YAML vs DDL、创建接口与格式选择 | SQL 参考、用户指南、YAML 规范、工程博客、quickstart、dbt 包博客 | 对象模型说明、最小 DDL 模板、创建路径决策表 |
| `modeling-quality` | Q3、Q5 | 范围与组织、描述、同义词、关系、度量与过滤器、已验证查询、自定义指令、Cortex Search、评估闭环 | 建模最佳实践、开发最佳实践、开发者指南、评估文档 | 建模步骤、评审清单、反模式、评估闭环 |
| `ops-governance` | Q2、Q4、Q5 | RBAC、EXECUTE AS、行访问/掩码、CREATE OR ALTER vs REPLACE、COPY GRANTS、dbt/Git/CI、物化、共享、监控 | 部署最佳实践、物化文档、SQL 参考、caller's rights 文档、工程博客 | 权限矩阵、发布/变更流程、物化适用边界 |
| `consumption-sql-bi` | Q2、Q5 | 消费侧：标准 SQL（FROM semantic_view + AGG）与 `SEMANTIC_VIEW(...)` 子句、查询限制与权限；Cortex Analyst / Cortex Agents / REST API；BI 工具集成与导入（Sigma、Omni、Hex、ThoughtSpot、Tableau/Power BI ingestion）；分享/Listing | 查询文档、`SEMANTIC_VIEW` 构造参考、Autopilot 文档、开发最佳实践、工程博客、新闻稿 | SQL 查询模板与限制、BI/Agent 消费方式与注意事项 |
| `limits-counterevidence` | Q6 | 官方限制、页面间冲突、第三方批评、未验证声明 | 验证规则、各文档页、HyperFRAME、Aloudata 对比文、Snowflake 新闻稿 | 限制清单、冲突表、反例与证据缺口 |

**问题-方向映射**：Q1→`authoring-model`；Q2→`authoring-model`+`ops-governance`+`consumption-sql-bi`；Q3→`modeling-quality`；Q4→`ops-governance`；Q5→`modeling-quality`+`ops-governance`+`consumption-sql-bi`；Q6→`limits-counterevidence`（全部方向）。

## 3. 假设与反证（供 Gate 4 检验）

- **H1**：可维护的建立方式是“声明式代码（DDL/YAML）+ 版本控制 + 评估闭环”；Autopilot 适合做初稿与冷启动，不适合作为唯一事实来源。
  - 反证条件：若 Autopilot 能稳定产出经评审即达标的定义、且官方明确其可替代手工建模，则 H1 需降级为“视场景而定”。
  - 现状线索：官方建模最佳实践强调描述/已验证查询/评估与迭代；Autopilot 生成结果需 review；第三方指出共识≠正确、变更影响分析弱。
- **H2**：官方文档是当前最可靠依据，但页面间存在版本漂移（ALTER 能力、多对多、Terraform、评估工具），应优先采用 SQL 参考 + 验证规则 + 最新专题页，并显式标注冲突。
  - 反证条件：若冲突只是本轮的抓取误差或旧缓存，则应删除冲突结论。
  - 现状线索：S12 与 S01/S11 对 ALTER 的表述相反；S31 与 S10/S14 对多对多的表述相反；S05 与 S12 对 Terraform 的表述相反；S31 与 S19 对评估工具的表述不同。
- **H3**：建立 Semantic View 的主要失败模式不是语法错误，而是建模与运营问题：范围过大、描述缺失、关系/粒度错误、AI 元数据缺失、权限/变更管理不当、物化误用。
  - 反证条件：若官方限制显示语法/表达式约束才是主要阻塞，则应调整重点。
  - 现状线索：建模最佳实践的“common pitfalls”、验证规则的大量粒度/表达式约束、权限与物化文档的限制说明。

## 4. 成功标准

1. 给出可直接照做的建立步骤与最小 DDL 模板，每条语法/约束能定位到官方文档原文。
2. 覆盖 DDL、YAML、Autopilot、Semantic Studio、dbt 等创建路径及适用场景。
3. 明确区分已核实事实、官方声明、第三方观点与推断。
4. 列出并解释文档冲突、限制、失败模式与未知项，不把厂商声明写成独立事实。
5. 所有实际获取的网页与搜索响应均有原始捕获文件，索引与报告脚注可追溯。

## 5. 检索与证据策略

- 一手优先：Snowflake SQL 参考、用户指南、最佳实践、评估与物化文档、工程博客、新闻稿、quickstart。
- 补充：第三方分析（HyperFRAME 研究笔记；Aloudata 竞品对比文——明确标注商业立场）用于反例与批评。
- 每次搜索响应完整保存为 `raw/search/WS-*.md`；每个打开/抓取的网页完整保存为 `raw/web/S*.md`，记录 URL、时间、工具、表示形式、完整性。
- 摘要/分析均为派生内容，单独写入 `analysis.md` 与 `report.md`，不覆盖原始捕获。
- 关键事实回到原始捕获核对；冲突项并列呈现，不强行裁决。

## 6. Gate 计划

| Gate | 审查对象 | 审查重点 |
|---|---|---|
| Gate 0 | 研究简报 | 核心问题可调查、用途明确、范围/定义/约束无重大歧义 |
| Gate 1 | 方向与假设 | 方向覆盖主要维度、有反证视角、成功标准可判定 |
| Gate 2 | 资料搜集 | 覆盖各方向、一手来源为主、冲突/失败/第三方观点有搜集 |
| Gate 3 | 来源索引 | ID 唯一、原始路径存在、状态/归档状态准确、冲突与限制记录 |
| Gate 4 | 证据与分析 | 关键主张有原文支持、区分事实/声明/推断、H1–H3 检验 |
| Gate 5 | 报告 | 回答核心问题、结构围绕问题、引用就近且真实支持、限制与冲突呈现 |
| Gate 6 | 收敛 | 核心问题已回答、缺口已披露、继续检索边际收益低 |

独立性说明：宿主无项目子代理时使用内置 general-purpose 独立上下文，底层模型与 Creator 相同，标记 `same-model-independent-context`，独立性有限。

## 7. 范围确认处理

用户已明确给出研究主题并直接要求开展 deep research，按 Skill 规则不重复等待确认；本轮以“用户明确要求、自主开展”为执行假设，记录在 `run.json.scope`（`mode: "user_requested_autonomous"`），不写成用户逐项确认了本计划。

## 8. 已知限制与原始捕获处理（修订：回应 Gate 0/1）

- 无 Bash/无 Snowflake 账号：不能执行 DDL 验证、不能运行 `npm run check:topic`（若宿主子代理也无 shell，则人工核对并在执行日志记录）。
- **超长页面部分捕获**：`views-semantic/sql`（S04）与 `views-semantic/querying`（S07）单页约 7–10 万字符，WebFetch 两次直连重试均因工具 60s 摘要超时只返回前 15,000 字符；r.jina.ai 代理仅用于 S07（同样截断），S04 的代理抓取失败。处理方式：
  1. 每次响应分别保存为 `S04.md`、`S04-retry.md`、`S07.md`、`S07-retry.md`、`S07-proxy.md`，如实标记 `partial` 并记录字符数；
  2. 缺失章节由其他**完整捕获**页面交叉覆盖：语法参数→S01；验证/粒度规则→S03；过滤器→S13；YAML 规范（含 ASOF/range、non-additive、using_relationships、LOD）→S14；自定义指令→S15；composable→S20；变量→S21；`SEMANTIC_VIEW` 子句语法→S33；caller's rights→S34；
  3. 按 `web-research` Skill 第 13 条：不宣称完整保存，索引标 `partial`，报告披露该限制；不为取得剩余字符而伪造内容。
- 其余网页为 WebFetch 工具抽取的 Markdown，不是原始 HTML 字节（索引中逐条标注表示形式）。
- 部分第三方资料为中文翻译（S25 对应 S23）或竞品/分析机构观点（S24、S27），已标注立场与转述链。
