# 证据分析：Snowflake Semantic View 到底该怎么建立

- 运行：2026-12-28；分析对象：`raw/web/S01–S34` 与 `raw/search/WS-01–WS-12`（详见 `source-index.md`）。
- 证据等级约定：**已核实**＝官方文档/官方博客原文直接陈述（本轮读取捕获正文）；**官方声明**＝厂商自述或营销表述，未独立验证；**第三方观点**＝竞品/分析机构/作者推断；**推断**＝分析者基于证据的判断；**未知**＝资料不足。

## 1. 证据基础与质量

| 类别 | 来源 | 说明 |
|---|---|---|
| 官方文档（SQL 参考/用户指南/最佳实践） | S01–S21、S33、S34 | 33 条来源中的主体；其中 S04、S07 为 partial（工具截断），其余完整 |
| 官方博客/新闻稿/教程 | S23、S26、S28、S29、S30 | 含发布时间线、Autopilot GA、dbt 包、quickstart |
| 第三方（含竞品/研究机构/翻译） | S24、S25、S27 | S24 为 Aloudata 方对比文（商业立场）；S27 为 HyperFRAME 研究笔记；S25 为 S23 中文翻译 |
| 访问失败记录 | S22 | 猜测的旧博客 URL 404；正确 URL 为 S23 |

**捕获完整性计算**（确定性复算）：S04 保存 15,000 / 99,717 字符 ≈ 15.0%；S07 保存 15,000 / 70,840 ≈ 21.2%（重试页面 70,857；代理页面 67,838）。两页面均经两次直连重试仍被工具 60 秒摘要超时截断；r.jina.ai 代理仅用于 S07 且同样截断，S04 的代理抓取失败，缺失章节由 S01/S03/S13/S14/S15/S20/S21/S33/S34 覆盖。

**时间线（已核实）**：2025-06-03 官方工程博客发布 Semantic Views，文中称“Semantic views with SQL support are a public preview feature”[S23]；2026-02-03 Autopilot GA 博客与新闻稿 [S29][S30]；2026-12-28 文档中核心对象为推荐做法，但 IMPORTS、EXECUTE AS（参数整体）、LOD、窗口函数度量、range join、direct M:N 等仍标 “Preview Feature — Open” [S01][S05][S09][S14][S20][S34]。距 2025-06-03 到 2026-02-03 为 245 天；Autopilot GA 到基准日为 328 天（计算值）。

## 2. 分问题分析

### Q1 对象模型与 DDL 语法

**已核实（S01、S02、S03）**：

- Semantic View 是 schema 级对象；定义由逻辑表（TABLES）、关系（RELATIONSHIPS）、事实（FACTS）、维度（DIMENSIONS）、度量（METRICS）构成，可附 `COMMENT`、`EXECUTE AS`、`AI_SQL_GENERATION`、`AI_QUESTION_CATEGORIZATION`、`AI_VERIFIED_QUERIES`、`MAX_STALENESS`、`TAG`、`COPY GRANTS`、`IMPORTS` [S01]。
- 语法硬约束：必须至少指定 `IMPORTS` 或 `TABLES` 之一；必须至少定义一个 dimension 或 metric；子句顺序重要（FACTS 必须在 DIMENSIONS 前）；可引用后面子句定义的表达式 [S01]。验证规则另要求 PK/FK 必须用物理基表列或直接引用基表列的表达式，引用表必须用已定义别名 [S03]。
- 关系语义：`table_a (fk_col) REFERENCES table_b [(pk/unique_col)]`；被引用列若为 PK/UNIQUE → 多对一/一对一；不是 PK/UNIQUE → direct many-to-many（Public Preview）；`ASOF col` 生成 `>=` 的 ASOF JOIN（只支持该比较符）；`BETWEEN start AND end EXCLUSIVE` 需在目标表声明 `CONSTRAINT ... DISTINCT RANGE BETWEEN ...` [S01][S04][S14]。
- 表达式层级：dimensions/facts 为行级表达式，metrics 为聚合级；非派生 metric 必须含聚合函数；同/低粒度引用用单层聚合，高粒度引用需嵌套聚合；跨表引用须先有 relationship；禁止表达式循环与表引用循环；标量函数可用，表函数不可用 [S03]。
- 特殊能力：派生指标（metric 名不带表前缀）、窗口函数度量（`PARTITION BY` / `PARTITION BY EXCLUDING`）、半可加度量（`NON ADDITIVE BY`）、`PRIVATE/PUBLIC`（dimension 永远 public）、`USING (relationship)`、`WITH CORTEX SEARCH SERVICE`、`LABELS = (FILTER)`、变量 `VARIABLES` [S01][S13][S14][S21]。

**推断**：DDL 语法已经能表达绝大多数建模需求；YAML 仅在 `time_dimensions`、standalone `filters`、显式 `data_type` 等少数点上有差异，DDL 则在跨表维度引用、`OR REPLACE`/`IF NOT EXISTS`/`COPY GRANTS` 上更强 [S05]。

### Q2 创建路径与格式选择

**已核实（S05、S08、S11、S12、S16、S28、S29、S30）**：

| 路径 | 机制 | 适用场景 | 关键注意点 |
|---|---|---|---|
| Snowsight Semantic View Autopilot | AI 向导：描述/示例 SQL/查询历史/上传 YAML、Tableau、Power BI；可从 Horizon Catalog connector 导入模型或 dashboard（Preview） | 冷启动、从现有 BI 资产迁移 | 建议首版 <10 表、<50 列；生成需数分钟；同一 dashboard 重复导入可能得到不同 metrics；需复核 [S08] |
| Semantic Studio | Workspaces 中编辑 `.sv.yaml`，CoCo 对话式修改，Deploy 到 live 对象 | 可视化/协作编辑、Git 工作流 | Deploy 不知道本地与 live 谁更新，可能覆盖他人修改；Git 可选 [S11] |
| SQL DDL | `CREATE [OR REPLACE] SEMANTIC VIEW`；`CREATE OR ALTER SEMANTIC VIEW`；DCM 项目内 `DEFINE SEMANTIC VIEW` | SQL 团队、dbt/Terraform、JDBC/ODBC/SQL API、CI/CD | 子句顺序与验证规则；`CREATE OR ALTER` 不能改 EXECUTE AS、不能加/改 tag、省略属性会被 unset [S01] |
| YAML + 存储过程 | `SYSTEM$CREATE_SEMANTIC_VIEW_FROM_YAML`；`SYSTEM$READ_YAML_FROM_SEMANTIC_VIEW`；支持 Ossie YAML | 已有 YAML、YAML 为中心的 CI/CD、需要 time_dimensions 等 YAML 特性 | YAML 无 `OR REPLACE`/`IF NOT EXISTS`；替换时总是保留 grants；一次只能转一个 [S05][S12][S16] |
| dbt | `dbt_semantic_view` 包，`materialized='semantic_view'`，支持 `ref()`/`source()`、`copy_grants` | 已有 dbt 流水线、需要版本控制/测试/CI | 直通 SQL 层，新 SQL 特性无需升级包；包为 Snowflake Labs 参考实现（无 SLA）[S12][S28] |

**官方声明（未独立验证）**：Autopilot 把语义建模从“数周/数天”缩到“数分钟”，基于查询历史/BI 资产的共识模式自动生成候选指标与过滤器 [S29][S30]；HyperFRAME 指出企业多为 brownfield、自动标注准确性待验证、autopilot 不能替代架构师 [S27]；Aloudata 方文章认为共识≠正确、变更影响分析未见 [S24]。

### Q3 建模规则与最佳实践

**已核实（S10、S13、S14、S15、S18、S31）**：

1. **范围**：按业务域/用例组织，不按数据结构；首版 5–10 张表、星型模型；控制在约 100,000 tokens 以下（软指南，超过后 Cortex Agents 可能裁剪并增加延迟）；只纳入业务相关列 [S10]。
2. **单视图 vs 多视图**：密集关联、同一业务域 → 单一大视图；不同域/不同用户群 → 多视图；多视图时描述必须清晰区分、按用例拆、Cortex Agents 不会跨视图 join、选择会带来几秒延迟；生产有 50+ 视图案例但越少越好 [S10]。
3. **描述**：官方称“描述是准确性的单一最重要因素”；每张表、每一列都要业务化描述，解释专有名词/旧系统名 [S10]。
4. **同义词**：当前官方指导是默认避免，仅用于内部术语/缩写/旧名，且手工添加而非自动生成；自动生成同义词常降低质量 [S10][S11][S31]。
5. **关系**：必须显式定义，否则 Cortex Agents 不会 join；多对多 Public Preview（桥表或 direct），S31 仍写“暂不直接支持，用桥表 workaround”——冲突见 §3 [S10][S14][S31]。
6. **度量与过滤器**：尽可能预定义 metrics 与 filters；过滤器用 `LABELS=(FILTER)` 的布尔 dimension/fact（推荐），YAML standalone filters 仅 Cortex Analyst 使用、semantic SQL 编译器不使用 [S10][S13][S14]。
7. **已验证查询**：question + 经过验证的 gold SQL（用逻辑表/列名）；不要用来弥补弱模型；先覆盖最常见问题；官方开发者指南建议 10–20 条起 [S10][S18][S31]；VQ 的 `verified_by`、`verified_at`、`ONBOARDING_QUESTION` 可用 [S01][S18]。
8. **自定义指令**：分清 `AI_SQL_GENERATION`（所有查询的 SQL 生成）与 `AI_QUESTION_CATEGORIZATION`（问题理解/拒答/澄清）；要具体、改完必测 [S10][S15]。
9. **Cortex Search**：用于高基数文本列（约 >10 个不同值），如产品名/客户名；不要用于数值、日期或段落文本 [S10]。
10. **样例值**：帮助 Cortex Analyst 理解列值；`is_enum` 表示样例值即完整枚举；但样例值属元数据、不受 masking policy 保护，应使用代表性非敏感值 [S12][S14]。
11. **评估与迭代**：约 10 条代表性问题作为评估集；用原生 Cortex Analyst evaluations（以 VQ 为 ground truth、`sql_correctness` 指标 v2/v3（v1 已 EOL）、含 regressions 与 latency）或 OSS semantic-model-generator；根据建议面板/真实问题补充 VQ、修订 metrics/filters/instructions/descriptions [S10][S19][S31]。

**验证规则带来的“硬坑”**（已核实，S03）：同一张表不能自引用（如员工-经理层级当前不支持）；不得有循环关系；两表间存在多条关系路径时，两表不能互相引用语义表达式，需在 metric 上用 `USING (relationship)`；一对一关系下，行级表达式不能引用对方的 metric/聚合；维度不能引用同粒度或更高粒度的 metric 等。

### Q4 权限、发布与运维

**已核实（S01、S07、S09、S12、S19、S34）**：

- **创建权限**：schema 上 `CREATE SEMANTIC VIEW`；database/schema 上 `USAGE`；引用的表/视图上 `SELECT`；被 `IMPORTS` 的语义视图上 `REFERENCES` [S01][S04]。
- **查询权限**：默认 owner's rights，只需语义视图的 `SELECT`；`EXECUTE AS CALLER` 时还需底层表 `SELECT`（且需 db/schema USAGE）[S07][S34]。
- **Cortex Analyst/Agents 例外**：无论 `EXECUTE AS` 设置如何，始终要求终端用户对语义视图和底层表都有 `SELECT` [S12][S34]。
- **数据级安全**：masking/row access policy 在两种权限模式下都在底层表生效；但 sample values 不被掩码 [S12][S34]；`INVOKER_ROLE()` 在语义视图上行为与标准视图不同；测试权限边界时用 `USE SECONDARY ROLES NONE` [S34]。
- **变更管理**：`CREATE OR ALTER` 可增删改 imports/tables/relationships/facts/dimensions/metrics、comment、AI 指令、VQ；不能改 tag、不能改 `EXECUTE AS`；省略的属性会被 unset [S01][S34]；`CREATE OR REPLACE` 是原子替换、会丢弃所有物化；指定 `COPY GRANTS` 会原子复制旧视图的显式授权（除 OWNERSHIP），但不继承 schema future grants；省略 `COPY GRANTS` 则丢失旧显式授权，但新视图会继承 schema 上为该对象类型定义的 future grants[S01][S09]。
- **版本控制/发布**：把 YAML/DDL 存入 Git；CI/CD 触发测试与准确率检查后再部署；可用 schema cloning 在同账号跨环境提升、account replication 跨账号；dbt 包；Semantic Studio 的 Deploy 不检查 live 对象是否被他人改动 [S11][S12][S28]。
- **物化**：需先设 `MAX_STALENESS`（最小 120 秒）；`ADD MATERIALIZATION` 需语义视图 OWNERSHIP + schema 上 `ADD SEMANTIC VIEW MATERIALIZATION`；支持 `REFRESH_MODE`（AUTO/FULL/INCREMENTAL）、`IMMUTABLE WHERE`、`WHERE` 过滤子集；窗口函数度量与使用 `USING(relationship)` 的度量不可物化；`COUNT(DISTINCT)`、`AVG` 等不可重聚合；masking/RAP 存在时不被使用；clone 后 SUSPENDED；**Cortex Analyst/Agents 直连物理表的查询不享受物化** [S09]。
- **监控**：INFORMATION_SCHEMA / ACCOUNT_USAGE 的 `SEMANTIC_VIEWS`、`SEMANTIC_TABLES`、`SEMANTIC_RELATIONSHIPS`、`SEMANTIC_FACTS`、`SEMANTIC_DIMENSIONS`、`SEMANTIC_METRICS` 视图；`SHOW`/`DESC SEMANTIC VIEW`；物化刷新历史与事件表 [S02][S09][S17]。

### Q5 消费侧（SQL / Cortex / BI）

**已核实（S02、S07、S12、S23、S26、S33）**：

- **推荐方式**：把语义视图名当表放在 `FROM`，用标准 SQL：`SELECT dim, AGG(metric) FROM sv WHERE ... GROUP BY dim HAVING AGG(metric) > ...`；metric 必须包在 `AGG()` 中；维度须出现在 GROUP BY；WHERE 只能引用 dimension/fact；HAVING 只能引用 metric [S07]。
- **SEMANTIC_VIEW 子句**：`SELECT * FROM SEMANTIC_VIEW(sv [METRICS ... | FACTS ...] [DIMENSIONS ...] [WHERE ...] [VARIABLES ...])`；METRICS 与 FACTS 不能同时出现；指定 metric 与 dimension 时，维度所在逻辑表必须与 metric 所在表有关系且粒度相等或更低（可用 `SHOW SEMANTIC DIMENSIONS FOR METRIC` 查询）；private facts/metrics 不可查询；该关系可用于 JOIN/PIVOT/CTE 等外层构造 [S33]。
- **标准 SQL 限制**：不能 PIVOT/UNPIVOT/MATCH_RECOGNIZE/LATERAL、JOIN、窗口函数、QUALIFY、相关子查询、直接引用变量 [S07]。
- **Cortex/BI**：语义视图可作为 Cortex Agents 工具（工具名即视图名，1–64 字符）、Cortex Analyst REST API 的 `semantic_view`、BI 伙伴（Sigma、Omni、Hex、ThoughtSpot 等）直接查询或同步；Autopilot 可导入 Tableau/Power BI；可通过 listing/Marketplace 共享，也可基于语义视图建 secure view（resharing 有限制）[S02][S08][S11][S12][S23]。
- **SQL 消费注意**：`EXECUTE AS` 只影响直接 SQL 查询的权限检查；Cortex Analyst/Agents 始终要求底层表 SELECT [S34]。

### Q6 限制、冲突与反证

**官方限制清单（已核实）**：验证规则中的自引用/循环/多路径/粒度/表函数限制 [S03]；dimension 不能 private [S01]；变量不能用于键约束、不支持 VARIANT/OBJECT/ARRAY、不能用于窗口帧边界 [S21]；composable 限制（变量不支持、owner's rights 不能导入 caller's rights、命名冲突、late binding 删对象会报 000904）[S20]；物化限制 [S09]；查询限制 [S07][S33]；评估限制（单视图、无多轮、无自动数据集、时间相对 ground truth 漂移）[S19]；Semantic Studio 限制（Deploy 无 stale 检测、CoCo 只在当前文件）[S11]；LOD 指标尚不被 Cortex Analyst/Agents 使用 [S14]；sample values 不被掩码 [S12]。

## 3. 文档冲突与版本漂移

| # | 冲突点 | 一方 | 另一方 | 分析/处理 |
|---|---|---|---|---|
| C1 | 能否增量修改语义视图 | S01：`CREATE OR ALTER SEMANTIC VIEW` 与 `ALTER SEMANTIC VIEW` 存在，可增删改 tables/relationships/facts/dimensions/metrics、comment、AI 指令、VQ | S12：“Except for comments, you can't add or alter tables, columns, or metadata within existing semantic views, so you must recreate them (with CREATE OR REPLACE commands)”；S11：“Editing a semantic view effectively replaces the existing view” | 以 SQL 参考 S01 为准（更具体、给出限制清单）；S12 该段应视为旧版表述（页面未同步 `CREATE OR ALTER`）。注意 S01 也说明 `CREATE OR ALTER` 不能改 tag/EXECUTE AS、省略属性会 unset，因此“改权限模式/标签”仍要 `CREATE OR REPLACE` |
| C2 | 多对多是否支持 | S10/S14/S05/S01：Public Preview 支持（桥表或 direct M:N） | S31（开发者指南）：“Currently, these are not directly supported；Workaround: bridge table” | 以较新的 docs 专题页为准：桥表路径稳定；direct M:N 标 Preview。生产若不能接受 Preview，采用桥表 |
| C3 | Terraform 是否支持 | S05：Terraform 与 dbt 一样使用 DDL 语法部署语义视图（并链接 provider `semantic_view` 资源） | S12：“Support for a similar process using the Snowflake Terraform provider is planned.” | 无法从本轮资料裁决；使用前查 Terraform Registry 当前版本；报告标为“未知/需核实” |
| C4 | 评估工具 | S19：原生 Cortex Analyst evaluations（Snowsight + `EXECUTE_AI_EVALUATION`，指标版本 v2/v3；v1 已 EOL） | S31：“OSS Streamlit evaluation tool… A Snowsight native evaluation experience may be available depending on product timing” | 以 S19 为准（专页、含版本与限制）；S31 为滞后表述；OSS 工具仍可用 |
| C5 | 同义词 | S26/S04/S29/S12：示例与向导包含/自动生成同义词 | S10/S11/S31：默认避免，自动生成常降低质量 | 属于指导变化而非事实冲突；以最新最佳实践为准：只在专有术语时手工添加，Autopilot 生成的同义词应复核/删除 |
| C6 | 教程用 ACCOUNTADMIN | S26：quickstart 要求 ACCOUNTADMIN 创建语义视图 | S01/S12：最小权限为 schema 上 CREATE SEMANTIC VIEW + USAGE + SELECT + REFERENCES，推荐自定义角色 | 教程简化；生产用自定义角色 |
| C7 | Autopilot 提效与质量 | S29/S30：“days to minutes / minutes instead of weeks” | S27（第三方）：brownfield、自动标注准确性待验证、不能替代架构师；S08：同一 dashboard 重复导入可能得到不同 metrics，需 review | 官方声明 vs 第三方质疑；S08 自身也提示需复核。结论写成“适合初稿，需人工评审”，不写成已验证提效 |

## 4. 假设检验（对应 research-plan §3）

- **H1（代码化声明 + 评估闭环是主线；Autopilot 适合初稿）**：**成立（有边界）**。官方最佳实践把描述、VQ、评估、迭代列为生产就绪核心 [S10][S19]；Autopilot GA 被定位为“从查询历史/BI 资产生成候选，由团队 review/certify/deploy” [S29]；文档要求复核导入结果 [S08]；第三方怀疑其替代架构师 [S27]。反证条件未出现（没有官方材料称 Autopilot 可免除评审）。
- **H2（官方文档最可靠，但存在版本漂移）**：**成立**。识别出 C1–C4 四处事实性冲突/C5–C7 三处指导或口径差异；均可用“SQL 参考 + 验证规则 + 最新专题页优先，冲突显式标注”处理。
- **H3（主要失败模式是建模/运营而非语法）**：**成立（语法约束仍是第一道门）**。官方 pitfalls 全部是范围、规模、VQ 滥用、初始场景选择 [S10]；但验证规则会在创建时拦截粒度/表达式/关系错误 [S03]，因此正确路径是“先用验证规则过语法关，再用最佳实践过语义关，最后用评估闭环过质量关”。

## 5. 失败模式与反例（分析归纳）

| 失败模式 | 证据 | 后果 | 规避 |
|---|---|---|---|
| 范围过大/一开始就建全企业数仓 | S10 pitfalls；S27 brownfield 现实 | 调试困难、token 膨胀、裁剪降质 | 5–10 表、单业务域、明确成功标准 |
| 描述缺失/过于简略 | S10“描述是最重要元素” | LLM 无法理解专有术语，SQL 错误 | 每表每列业务化描述，解释旧名/缩写 |
| 关系未显式定义或粒度错 | S10；S03 粒度规则 | 不 join 或聚合错误 | 显式关系 + PK/UNIQUE + 按粒度写表达式 |
| 用 VQ 掩盖弱模型 | S10 pitfalls | 维护成本高、泛化差 | 先修表/列/描述，再补 VQ |
| 同义词自动生成 | S10/S11/S31 | 增加 token、降低质量 | 手工、少量、仅专有术语 |
| 样例值泄露敏感信息 | S12 | masking 不覆盖元数据 | 用代表性非敏感样例值 |
| 权限假设错误 | S07/S12/S34 | Cortex Agents 查询失败或越权 | 记住 Agents 需底层表 SELECT；测试用 SECONDARY ROLES NONE |
| `CREATE OR REPLACE` 丢物化/丢授权 | S01/S09 | 物化被删、需重建；未加 COPY GRANTS 丢显式授权 | 用 `CREATE OR ALTER`；必须替换时加 `COPY GRANTS` 并重建物化 |
| 以为物化能加速 Cortex Analyst | S09 | 无收益 | 物化只对 Semantic SQL 生效；对 Agents/Analyst 直连物理 SQL 无效 |
| 用标准 SQL 写窗口函数/QUALIFY/相关子查询 | S07 | 查询报错 | 改用 SEMANTIC_VIEW 子句或把逻辑下沉到 metric |
| 评估集用“上季度”等相对时间 | S19 | 结果随时间漂移 | 用绝对日期范围 |
| Autopilot 直接上线 | S08/S27 | 指标口径/关系未复核 | 把 Autopilot 输出当 PR 草稿审查 |

## 6. 证据缺口与未知

1. **未实测**：本轮无 Snowflake 账号，未执行任何 DDL/YAML，未验证示例模板能否在真实账户编译通过（模板按 S01/S03/S13/S14 语法拼装，属“文档对齐”而非“执行验证”）。
2. **GA/Preview 精确矩阵**：未取得官方 release notes 对每个子能力的 GA 日期/区域可用性；文档中部分能力标 “Preview Feature — Open”，部分未标；S23（2025-06）称 SQL 支持为 public preview，S29（2026-02）称 Autopilot GA。
3. **独立效果数据**：没有独立评测证明 Semantic View 相对原始 schema 的 SQL 准确率提升幅度；Autopilot 的共识提取准确率、冲突裁决机制无公开数据。
4. **C3 Terraform** 未裁决；**C1/C2/C4** 已按较新文档处理但仍是文档层面的判断。
5. **S04/S07 为 partial**（15,000 字符），部分查询/DDL 细节依赖其他页面交叉覆盖；可能遗漏少量页面末尾内容（如子查询、维度可达性细节）。
6. **成本**：仅知评估会产生 warehouse + judge credits + storage [S19]；物化/自动刷新成本、语义视图元数据存储计费未在本轮资料中量化。
7. **中文/区域资料**：未核实中文文档与各区域可用性差异；中文第三方文章（S24、S25）仅作对照。

## 跨来源综合与洞察（报告论证底稿）

**I01 Semantic View 是可执行业务契约。** 它将逻辑表、关系、指标、维度与 AI 元数据放进同一个 schema 对象，供 SQL、Cortex 和 BI 消费[^S02][^S16][^S23]。因此这些定义必须作为版本化接口维护，而不是把语义层看作 LLM 提示词。

**I02 粒度与关系语义是最主要的业务错误面。** 平台验证规则能拦截循环、自引用和键/表达式限制，但不保证问题答案符合业务口径[^S03]。显式 relationships、粒度说明、VQ 和自然语言评估共同决定语义正确性[^S10][^S18][^S19]。所以验证必须分为对象结构、SQL 语义、NL 质量三层。

**I03 Autopilot 是初稿生成器而非生产事实来源。** 官方资料同时建议复核其产物，第三方也未证明 brownfield 共识提取准确性[^S08][^S27][^S29][^S30]。因此生成结果必须进入代码评审和评估流程，业务所有者仍需对 metrics/relationships 签核。

**I04 DDL/YAML/dbt 必须明确唯一主维护入口。** 格式差异真实存在，选型取决于所需能力和团队交付链[^S05][^S14][^S28]。并行手工维护会造成定义漂移，应避免多份权威源。

**I05 权限和变更副作用属于语义契约。** Cortex 对底层表授权、EXECUTE AS 限制、样例值掩码边界，以及 CREATE OR REPLACE 对 grants/materialization 的影响，均会改变对象的实际消费行为[^S01][^S09][^S12][^S34]。因此发布验证要覆盖真实角色和变更前后状态。

**I06 物化收益依赖实际查询路径。** Semantic View 物化不等于对 Cortex Analyst/Agents 的物理 SQL 自动加速，且有延迟、表达式和策略限制[^S09]。必须根据 workload 选择性启用。

**I07 生产质量依赖三个独立验证器。** 平台验证、SQL 粒度/口径测试、NL 评估分别检查结构、业务语义和语言映射[^S03][^S19]。不能用一个 Gate 替代另两个。

## 7. 结论性判断

1. **建立方法的核心不是“写一条 CREATE”，而是“把语义模型当代码产品经营”**：声明式定义（DDL 或 YAML）+ 业务化描述 + 显式关系 + 预定义 metrics/filters + VQ/自定义指令 + 评估闭环 + Git/CI 发布。
2. **最小可行路径**：5–10 表星型模型 → DDL（或 Autopilot 生成初稿后导出 YAML/DDL）→ 校验通过 → 用标准 SQL 验证核心问题 → 建 10 条左右评估集与 VQ → 配权限 → 进 Git → 迭代。
3. **Autopilot 是加速器不是替代品**：官方自身要求复核，第三方对其在 brownfield 环境中的准确性持保留态度。
4. **文档有漂移**：以 SQL 参考与验证规则为准；对 ALTER、M:N、Terraform、评估工具的冲突在报告中显式披露。
5. **最大的运维坑在变更与物化**：`CREATE OR REPLACE` 丢物化、`COPY GRANTS`、`CREATE OR ALTER` 的 unset 行为、物化对 Cortex 直连 SQL 无效、sample values 不受掩码。
