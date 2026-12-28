# 研究计划：Snowflake Semantic View 到底该怎么建立（R2 重跑）

- 运行：`2026-12-28-r2`（`topics/snowflake-semantic-view/runs/2026-12-28-r2/`）
- 前序运行：`2026-12-28`（完整保留，不覆盖旧产物）
- 研究基准日：2026-12-28
- 范围处理方式：`reuse_existing`（沿用既有已确认范围作为执行假设，非本轮重新经用户逐项确认；若新证据导致范围实质变化，暂停并请求用户确认）
- 用户本轮原始请求：“根据最新代码和 skill，重新走一遍“snowflake-semantic-view” topic 的 deep research 流程，然后生成一个新的报告，解决问题！”

## 1. 本轮重跑要解决的核心问题与改进目标

1. **完整遵守最新持久化与阶段 Gate 流程**：严格按 `init → intake → run:init → plan(Gate 0/1) → discovery(Gate 2/3) → analysis(Gate 4) → synthesis(Gate 5) → closure(Gate 6) → delivery` 执行；每个阶段实时 `research:checkpoint` 并通过 `gate:research` 确定性检查，不再追溯补建日志。
2. **修复前序运行的工程与证据缺陷**：
   - 将本轮新获取的原始搜索响应和来源正文存入标准目录 `raw/search-responses/2026-12-28-r2/` 与 `raw/sources/2026-12-28-r2/`，清洗/抽取文本单独存入 `derived/2026-12-28-r2/`，避免再把抽取文本和括号说明混入 `source-index.md` 的 `原始内容路径` 列（修复 `check:topic` 报错）。
   - 用完整原始 HTTP/HTML 抓取补全前序 run 被工具截断为 15,000 字符的超长官方文档：`views-semantic/sql`（原 S04）与 `views-semantic/querying`（原 S07），并记录字节数、SHA-256 与完整性状态。
   - 重建并加固 `claim-evidence-matrix.md` 与 `insight-map.md`（确保每条洞察字段完整、证据可追溯、有反证与置信边界），修复前序 run 的 `check:report-quality` 失败。
   - 完成针对新版报告的真实独立只读上下文 Gate 5 复审与 Gate 6 收敛审查，解除 `BLOCKED` 状态。
3. **补查前序遗留的关键证据缺口**：
   - **C3 Terraform provider 冲突**：直接查证 Snowflake 官方 Terraform provider 文档 / Registry / GitHub 是否已支持 `snowflake_semantic_view` 资源及其 GA/Preview 状态。
   - **GA/Preview 精确矩阵与 Release Notes**：核实 Semantic View、SQL 支持、Semantic Studio、Autopilot、`EXECUTE AS`、`IMPORTS`、direct M:N、range join、window function metrics、LOD 等子能力的最新官方状态与发布日期。
   - **核心官方页面新鲜度与细节核对**：重新抓取 `create-semantic-view`、`validation-rules`、`yaml-vs-ddl`、`best-practices-modeling`、`best-practices-dev`、`materializations`、`callers-rights`、`cortex-analyst-evaluations`、`semantic-view-yaml-spec`、`composable-semantic-views`、`variables`、`filters`、`verified-query-repository`、`custom-instructions`、`semantic-models-vs-views`、`inline-view`、`semantic-studio`、`autopilot`、`semantic_view` query construct 等关键页面，核验是否有更新变化。
   - **独立评价与生产坑补充**：检索社区真实使用经验、第三方评测、dbt/Terraform 集成与成本/性能反馈，补充反证视角。

## 2. 研究简报（沿用既有核心问题与边界）

### 核心问题、支持问题与暂存线索分层

- **核心问题（不回答则无法达成决策用途）**：在 Snowflake 中，如何正确、可维护地建立 Semantic View，使其能被 Cortex Analyst、Cortex Agents、SQL 与 BI 工具稳定消费？
- **支持问题**：
  - Q1（对象模型与语法）：对象模型与 DDL/YAML 语法是什么？最少需要哪些子句，顺序与约束是什么？
  - Q2（创建与迁移路径）：有哪些创建/编写路径（Autopilot、Semantic Studio、SQL DDL、YAML、dbt、Terraform）及存量 legacy stage YAML → 原生 Semantic View 迁移路径，各自适合什么场景？
  - Q3（建模规则）：如何正确建模——逻辑表、主键/唯一键、关系、事实/维度/度量、粒度与表达式规则、过滤器、已验证查询、自定义指令、Cortex Search？
  - Q4（治理与运维）：如何做权限、发布、版本控制、物化与监控？
  - Q5（验证与消费）：如何验证与迭代（验证规则、查询方式、原生评估、建议面板）？SQL/Cortex/BI 如何稳定消费？
  - Q6（限制、冲突与替代边界）：有哪些限制、文档冲突、失败模式与第三方批评？何时不应建或应延迟建 Semantic View？哪些仍未知？
- **探索线索（承接 R1 `context.json.research_plan.exploration_leads`）**：
  - *升格为 R2 必查*：`C3` Terraform provider `snowflake_semantic_view` 支持状态（Q2/Q4）；核心对象及子能力 GA/Preview 状态矩阵与发布日期（Q1/Q6）。
  - *继续观察/顺带核查*：Autopilot 在脏查询历史/口径冲突下的共识提取准确率与人工复核成本（Q2/Q6）；Semantic View 相对原始 schema 的 SQL 准确率独立评测（Q3/Q6）。无可靠公开独立数据时保留为暂存线索与开放缺口，不硬下结论。

### 用途与假设
- **用途**：用于在 Snowflake 中落地语义层——选择创建方式与主维护格式、确定对象模型与最小可用 DDL 模板、建立建模/评审清单、设计权限/发布/评估流程，并规避已知限制与常见坑。
- **Agent 假设**：沿用前序运行假设——用户需要可操作的工程建立指南而非概念综述；本轮无法连接真实 Snowflake 账号执行 DDL/YAML 编译验证，未实测处必须显式标注。

### 范围与排除
- **纳入**：对象模型与 `CREATE SEMANTIC VIEW` 语法、YAML 规范与 YAML vs DDL 差异、官方建模/部署最佳实践、Autopilot/Studio/DDL/YAML/dbt/Terraform 创建路径、权限/策略/物化/共享/监控、消费侧 SQL/Cortex/BI、限制/文档冲突/第三方批评/证据缺口。
- **排除**：具体企业 Snowflake 账号配置、报价与合同条款；通用语义层产品全景评测；Databricks Metric Views、dbt Semantic Layer、LookML 完整实现细节（仅作边界对比）。
- **时间范围**：2025-06-01 至 2026-12-28（研究基准日：2026-12-28）。
- **地域与语言**：Snowflake 云平台；以英文官方文档为主，辅以社区与中文第三方对照资料（显式标注立场）。

## 3. 研究方向与问题映射

| 方向 ID | 关联问题（主责标注） | 调查内容 | 目标来源 | 预期产出 |
|---|---|---|---|---|
| `authoring-model` | Q1（主责）、Q2（创建/迁移对比主责） | 对象模型、DDL/YAML 语法与最新变更、格式差异、创建路径对比（Autopilot/Studio/DDL/YAML/dbt/Terraform）、**legacy stage YAML → 原生 Semantic View 迁移与回滚边界** | SQL 参考、用户指南、YAML 规范、迁移文档、Terraform Registry/docs、dbt 包文档 | 对象模型、经核验最小 DDL 模板、创建与迁移决策表 |
| `modeling-quality` | Q3（主责）、Q5（验证规则与评估闭环主责） | 业务范围、描述、同义词、关系、粒度/表达式约束、过滤器、VQ、自定义指令、Cortex Search、三层验证与评估闭环 | 建模最佳实践、验证规则、完整 `sql` 页面、评估文档、开发者指南 | 建模与评审清单、反模式、三层验证闭环 |
| `ops-governance` | Q4（主责）、Q2（CI/IaC 生命周期） | RBAC、`EXECUTE AS`、masking/RAP、`CREATE OR ALTER` vs `REPLACE`、`COPY GRANTS`、Terraform/dbt/Git/CI、物化与刷新成本机制、共享、监控、组织角色分工 | 部署最佳实践、物化文档、caller's rights、Terraform 文档、工程博客 | 权限矩阵、发布/变更安全流程、物化适用边界与运维分工 |
| `consumption-sql-bi` | Q5（SQL/BI/Agent 消费主责） | 标准 SQL（含完整 `querying` 页面）与 `SEMANTIC_VIEW(...)` 子句、查询限制、Cortex Analyst/Agents/REST API、BI 集成与接入注意点 | `querying` 完整页、`SEMANTIC_VIEW` 构造参考、Autopilot 与官方博客 | SQL 查询模板与限制、BI/Agent 消费与权限差异 |
| `limits-counterevidence` | Q6（主责） | GA/Preview 状态矩阵、官方文档冲突 C1–C7 复核、**何时不应建/延迟建 Semantic View（与普通视图/Dynamic Table/BI 语义层对比边界）**、第三方批评、社区实操踩坑、成本与准确率缺口 | Release notes、官方冲突页、HyperFRAME/Aloudata/社区反馈 | 更新版限制清单、冲突裁决表、不建/延迟建边界、失败模式与未解缺口 |

## 4. 待检验假设（供 Gate 4 复核）

- **H1**：可维护的建立方式是“单一权威声明式代码（DDL/YAML/dbt/Terraform）+ Git/CI + 三层验证（语法/SQL/NL 评估）”；Autopilot 只适合冷启动初稿，不能作为唯一事实来源。
  - 反证条件：若官方取消复核要求或独立评测证实 Autopilot 在复杂 brownfield 场景可直接上线达标，则修正 H1。
- **H2**：官方 SQL 参考与验证规则是最可靠依据，但文档跨页存在版本漂移；需重新抓取最新页面并核验 Terraform、ALTER、M:N、评估工具等冲突是否已收敛。
  - 反证条件：若最新官方文档页面已全面同步且消除 C1–C4 冲突，则更新冲突结论为“已收敛”。
- **H3**：语义层的核心失败面是粒度、关系、描述、权限副作用与物化误用，而非 DDL 语法本身；但语法与验证规则构成第一道阻断关口。
  - 反证条件：若完整 `sql`/`querying` 与社区反馈显示语法/平台 Bug 才是主要生产阻塞，则调整优先级。

## 5. 成功标准

1. 全流程严格遵守最新 `deep-research` 工作流、持久化 checkpoint 与阶段脚本 Gate（`init`/`intake`/`plan`/`sources`/`analysis`/`report`/`delivery`、`check:citations`、`check:topic`、`check:report-quality` 全部通过）。
2. 新获取的完整 `views-semantic/sql` 与 `views-semantic/querying` 原始内容消除前序 15,000 字符截断问题，并记录 SHA-256 与完整性状态。
3. 解决或明确更新前序遗留关键缺口（特别是 C3 Terraform 支持状态与 GA/Preview 状态证据），不伪造未知信息。
4. 新版 `report.md` 从 `insight-map.md` 与 `claim-evidence-matrix.md` 出发，包含跨来源综合判断、因果机制、替代解释/反证、权衡与决策含义，且通过独立 Gate 5 语义审查与 Gate 6 收敛审查。
5. 所有事实、官方声明、第三方观点、计算结果、推断与未知均有明确区分与就近来源引用。

## 6. 执行环境、工具与限制

- **可用工具**：Shell（`node v26.15.1`、`curl`、`jq`、`shasum`、`python3`）、`search_web`、文件读写与编辑、`invoke_subagent`（`research` 只读子代理用于 Gate 0–6 独立审查）。
- **捕获表示限制**：`search_web` 仅返回工具生成的检索摘要与引用 URL，而非搜索引擎原始 SERP HTML；本轮会保存其完整返回文本并明确标注表示形式。网页正文来源优先使用 `curl` 抓取完整原始 HTML（响应头、字节数、SHA-256 均留档），清洗/抽取文本另存 `derived/2026-12-28-r2/`。
- **独立性声明**：Gate 审查通过独立只读子代理上下文执行，但未由用户指定不同底层模型，因此使用 `inherit` 并如实标记 `same-model-independent-context`（独立性有限，不得称为模型独立审查）。
- **明确限制**：无真实 Snowflake 账户，无法执行 DDL/YAML 编译、查询执行或 Cortex 评估运行测试；所有模板与查询样例仅能与官方文档语法对齐，不得宣称为已运行验证。

## 7. 交付物

- `runs/2026-12-28-r2/run.json`
- `runs/2026-12-28-r2/research-plan.md`
- `runs/2026-12-28-r2/research-journal.md`
- `runs/2026-12-28-r2/decision-log.md`
- `runs/2026-12-28-r2/source-index.md`
- `runs/2026-12-28-r2/claim-evidence-matrix.md`
- `runs/2026-12-28-r2/insight-map.md`
- `runs/2026-12-28-r2/analysis.md`
- `runs/2026-12-28-r2/report.md`
- `runs/2026-12-28-r2/gate-reviews.md`
- `runs/2026-12-28-r2/execution-log.md`
- 原始捕获：`raw/search-responses/2026-12-28-r2/`、`raw/sources/2026-12-28-r2/`
- 派生提取：`derived/2026-12-28-r2/`
