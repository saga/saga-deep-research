# Snowflake Semantic View 到底该怎么建立

> 研究基准日：2026-12-28｜核心问题：在 Snowflake 中如何正确、可维护地建立 Semantic View，使其能被 Cortex Analyst、Cortex Agents、SQL 与 BI 工具稳定消费。
> 证据约定：区分「已核实」（官方文档/博客原文直接陈述）、「官方声明」（厂商自述，未独立验证）、「第三方观点」（含立场）、「计算结果」、「推断」、「未知」。脚注 ID 与 `source-index.md` 一致，仅用于追溯，不代表可信度等级。
> 方法与限制：本轮无真实 Snowflake 账号，未执行任何 DDL/YAML 实测；模板按官方文档语法拼装，属「文档对齐」而非「编译验证」。网页捕获为 WebFetch Markdown 抽取文本（非原始 HTML 字节），S04/S07 超长页面被工具截断为前 15,000 字符，已在 `source-index.md` 标 `partial` 并由其他完整捕获交叉覆盖。Gate 使用独立上下文、同底层模型，独立性有限。

## 核心结论

1. **建立方法的核心不是「写一条 CREATE」，而是把语义模型当代码产品经营**：声明式定义（DDL 或 YAML）+ 业务化描述 + 显式关系 + 预定义 metrics/filters + 已验证查询（VQ）与自定义指令 + 评估闭环 + Git/CI 发布。官方建模最佳实践把描述称为「准确性的单一最重要因素」，并要求评估与迭代[^S10][^S19]。
2. **最小可行路径**：单业务域 5–10 表星型模型 → DDL（或 Autopilot 生成初稿后导出/评审）→ 过验证规则 → 用标准 SQL 验证核心问题 → 建约 10 题评估集与 VQ → 配最小权限 → 进 Git → 迭代[^S10][^S01]。
3. **Autopilot 是加速器，不是替代品**：官方自身要求复核导入结果，建议首版 <10 表、<50 列；第三方指出 brownfield 环境下共识提取准确性待验证、不能替代架构师。「days to minutes」属于厂商声明[^S08][^S29][^S30][^S27]。
4. **必须先过语法关，再过语义关，最后过质量关**：验证规则在创建时拦截自引用、循环关系、PK/FK 非物理列、表达式粒度与表函数等硬错误[^S03]；建模最佳实践解决 AI 生成 SQL 的语义错误[^S10]；原生评估用 VQ 作 ground truth 衡量回归与延迟[^S19]。
5. **最大的运维坑在变更与物化**：`CREATE OR REPLACE` 丢弃物化且未加 `COPY GRANTS` 会丢显式授权；`CREATE OR ALTER` 省略属性会被 unset 且不能改 `EXECUTE AS`/tag；`MAX_STALENESS` ≥120 秒；物化对 Cortex Analyst/Agents 直连物理 SQL 无效；sample values 不受掩码策略保护[^S01][^S09][^S12][^S34]。
6. **文档存在版本漂移**：`CREATE OR ALTER`、direct M:N、Terraform 支持、原生评估工具在不同官方页面表述冲突（C1–C4）。以 SQL 参考、验证规则与最新专题页为准，冲突显式披露[^S01][^S05][^S12][^S19][^S31]。

## 核心分析与洞察

Semantic View 的难点不在于把一条 DDL 写对，而在于让数据库对象、业务口径、自然语言问题和权限策略表达同一套语义。官方文档展示了丰富的建模结构，但这些能力不是并列的功能选项：逻辑表和关系定义了可用的连接路径，粒度规则决定聚合是否正确，AI 元数据影响自然语言映射，权限和发布行为则决定语义对象能否安全进入生产。因此，正确的落地方法应先明确业务问题和粒度，再选择一种声明式事实来源，并用 SQL 与自然语言评估形成闭环。

### I01｜Semantic View 是可执行的业务契约，不只是给 LLM 看的元数据

Semantic View 把逻辑表、关系、facts、dimensions、metrics 和 AI 元数据存入 schema 级对象，可被 SQL、Cortex Analyst、Agents 及 BI 消费[^S02][^S16][^S23]。这意味着同一个对象同时承担业务词汇表、查询生成边界和治理接口：如果业务定义与 SQL 表达式分离，BI、SQL 和 LLM 就可能各自采用不同口径。最稳妥的做法是把 Semantic View 当作受版本控制的接口契约，评审它的命名、描述、关系、粒度和权限变更，并以实际问题验证契约是否可用。它不是纯粹的提示词文件，因为数据库验证、RBAC 和查询执行都参与了其语义。

### I02｜最大的错误面在粒度与关系语义，而不是 DDL 语法

Snowflake 的验证规则会拦截自引用、循环关系、非物理键和部分表达式粒度错误，但语法通过并不代表业务答案正确[^S03]。例如，事实表与维度表之间存在多条路径、关系基数不清或指标粒度不一致时，DDL 可能成功，却仍可能产生重复计数、错误聚合或错误的自然语言解释。建模最佳实践因此强调显式关系、清楚描述、适当控制模型范围，并用 metrics、filters、VQ 和评估问题固化预期口径[^S10][^S18][^S19]。由此形成三层验证：先过对象/语法验证，再过关键 SQL 的粒度与连接测试，最后过自然语言评估。只做第一层会把“可以创建”误当成“可以正确回答”。

### I03｜Autopilot 应定位为建模起点，不应成为生产事实来源

Autopilot 能根据描述、示例 SQL 和查询历史生成初稿，官方同时建议小范围起步并要求复核导入结果[^S08][^S29][^S30]；第三方对 brownfield 环境中的共识提取准确性仍有保留[^S27]。这两类材料并不矛盾：生成器可以减少初始建模工作，却没有证据证明它能替企业决定业务粒度、裁决历史口径冲突或承担上线后的语义责任。因此应保存生成输入和初稿，将其作为普通代码变更走 PR/评审/验证流程，而不是直接发布。对业务定义复杂、历史口径冲突多或风险较高的模型，应由数据所有者签核核心 metrics 和 relationships。

### I04｜DDL、YAML、dbt 不是三种可以随意并行的编辑入口

官方 DDL 与 YAML 特性对照显示，两种格式存在明确能力差异：time_dimensions 和 standalone filters 等能力与 YAML 路径相关，部分对象操作与跨表表达式则在 DDL 路径中更完整[^S05][^S14]；dbt_semantic_view 可提供版本管理和部署工作流[^S28]。因此，选型首先取决于团队的主维护接口和所需功能，而不是哪种格式看起来更简洁。若以 Snowflake SQL/CI 为主，DDL 可以作为主要事实来源；若确实依赖 YAML 独有特性，应以 YAML 作为主源并明确转换边界；已有 dbt 交付链则可评估 package 集成。双向手工维护会造成漂移，不能让 DDL、YAML 和 dbt 项目同时成为权威定义。

### I05｜权限和变更行为本身就是语义契约的一部分

权限并不是部署完成后才补上的运维选项。Cortex Analyst/Agents 对终端用户与底层表的 SELECT 要求、EXECUTE AS 的限制、sample values 不受 masking policy 保护，以及 CREATE OR REPLACE 对物化和显式授权的影响，都会改变对象实际可消费的范围[^S01][^S09][^S12][^S34]。因此上线检查不能只验证 DDL 是否可编译，还必须以真实角色测试语义视图、底层对象、行访问策略和样例值是否泄露不应暴露的信息。发布脚本还要区分 CREATE OR ALTER 和 CREATE OR REPLACE 的状态副作用，并对物化重建和 grants 变化设回归测试。

### I06｜物化是特定查询路径的优化，不是 Cortex 的通用加速开关

物化要求 MAX_STALENESS 至少 120 秒，并且某些窗口函数或 USING(relationship) 度量不可物化；更重要的是，Cortex Analyst/Agents 直连物理 SQL 的查询路径不会因此自动获得物化收益[^S09]。这意味着是否启用物化必须基于实际的 Semantic SQL 工作负载、刷新延迟容忍度和仓库成本评估，而不是因为模型定义支持 materialization 就默认打开。先观测查询分布，再对符合条件的高频聚合启用物化，避免为未被消费的路径承担持续刷新成本。

### I07｜生产质量需要三个不同的验证器

Snowflake 的对象验证器只能回答结构是否满足平台约束；SQL 冒烟测试回答核心连接、粒度和聚合是否符合业务口径；Cortex Analyst evaluations 与 VQ 则检验自然语言问题是否稳定映射到预期查询，并暴露回归和延迟问题[^S03][^S19]。这三者不能互相替代：DDL 成功不能证明指标正确，SQL 正确也不能证明模型理解了用户措辞，少量 VQ 通过更不能证明所有业务问题都覆盖。生产流程应把三层测试分别留档，并让关键业务问题成为版本化评估集。

### 综合判断对实施顺序的影响

由此，建议的顺序不是先打开 Autopilot 再逐项填元数据，而是：先选定一个业务域和粒度边界，接着定义逻辑表、唯一键和关系；再选择单一的 DDL/YAML/dbt 主维护路径；然后通过 DDL 验证和关键 SQL 冒烟测试；之后补齐描述、filters、VQ 和自然语言评估；最后验证真实角色权限、变更副作用和必要的物化。这个顺序将最昂贵的语义错误尽量挡在生产发布之前。它是对官方规则和实际限制的综合建议，不是 Snowflake 官方公布的唯一实施流程。

## 一、对象模型：Semantic View 是什么

Semantic View 是 **schema 级原生对象**，把逻辑表、关系、事实、维度、度量与 AI 元数据存储于 Snowflake 内部，取代早期 Cortex Analyst 放在 stage 上的 YAML 语义模型；SQL 参考明确其为推荐做法，支持直接 SQL、细粒度 RBAC、原生 Cortex 集成、共享/Listing 与治理可观测[^S02][^S16][^S23]。

| 组成 | 含义 | 关键规则 |
|---|---|---|
| `TABLES` | 逻辑表：物理表/视图或内联查询 `<alias> AS ( <query> )` 的业务映射 | 可声明 `PRIMARY KEY`、`UNIQUE`、`CONSTRAINT ... DISTINCT RANGE BETWEEN ... EXCLUSIVE`、同义词、注释、TAG；内联查询别名必填且不能用 session variables[^S01][^S17] |
| `RELATIONSHIPS` | `<alias>(fk) REFERENCES <target>[(pk/unique)]` | 被引用列为 PK/UNIQUE → 多对一/一对一；否则为 direct M:N（Public Preview）；`ASOF` 仅生成 `>=` ASOF JOIN；`BETWEEN ... EXCLUSIVE` 需目标表声明 range 约束[^S01][^S14] |
| `FACTS` | 行级数值/属性表达式，可 `PRIVATE/PUBLIC`、`LABELS=(FILTER)` | 辅助概念，用于计算与过滤[^S01][^S13] |
| `DIMENSIONS` | 分组/筛选属性，永远 public；可 `LABELS=(FILTER)`、`WITH CORTEX SEARCH SERVICE` | 高基数文本列（约 >10 个不同值）适合挂 Cortex Search[^S01][^S10] |
| `METRICS` | 聚合级指标，含派生指标、窗口函数度量、`NON ADDITIVE BY`、`USING (relationship)` | 非派生 metric 必须含聚合函数；粒度决定单层/嵌套聚合[^S01][^S03] |
| AI 元数据 | `COMMENT`、`AI_SQL_GENERATION`、`AI_QUESTION_CATEGORIZATION`、`AI_VERIFIED_QUERIES`、样例值、同义词 | `AI_SQL_GENERATION` 管所有查询的 SQL 生成；`AI_QUESTION_CATEGORIZATION` 管问题理解/拒答/澄清[^S01][^S10][^S15] |
| 其他 | `IMPORTS`、`EXECUTE AS`、`MAX_STALENESS`、`TAG`、`COPY GRANTS`、`VARIABLES` | `IMPORTS` 可组合复用（Preview）；`VARIABLES` 不能用于键约束、不支持 VARIANT/OBJECT/ARRAY[^S01][^S20][^S21] |

**时间线（已核实/计算）**：2025-06-03 官方工程博客发布 Semantic Views，当时 SQL 支持为 public preview[^S23][^S25]；2026-02-03 Autopilot GA[^S29][^S30]；截至 2026-12-28，IMPORTS、`EXECUTE AS`（CALLER/OWNER 参数整体）、LOD、窗口函数度量、range join、direct M:N 等仍标「Preview Feature — Open」[^S01][^S05][^S09][^S14][^S20][^S34]。首发布到 Autopilot GA 为 245 天，GA 到基准日为 328 天（计算结果）。

## 二、建立路径怎么选

| 路径 | 机制 | 适用场景 | 关键注意点 |
|---|---|---|---|
| Snowsight Semantic View Autopilot | AI 向导：描述/示例 SQL/查询历史/上传 YAML、Tableau、Power BI；可从 Horizon Catalog connector 导入 dashboard（Preview） | 冷启动、从现有 BI 资产迁移 | 建议首版 <10 表、<50 列；生成需数分钟；同一 dashboard 重复导入可能得到不同 metrics；必须人工复核[^S08][^S29] |
| Semantic Studio | Workspaces 中编辑 `.sv.yaml`，CoCo 对话式修改，Deploy 到 live 对象 | 可视化/协作编辑、Git 工作流 | Deploy 不检测 live 对象是否已被他人更新，可能覆盖；Git 集成可选[^S11] |
| SQL DDL | `CREATE [OR REPLACE] SEMANTIC VIEW` / `CREATE OR ALTER SEMANTIC VIEW` / DCM `DEFINE SEMANTIC VIEW` | SQL 团队、dbt/Terraform、JDBC/ODBC/SQL API、CI/CD | 子句顺序与验证规则；`CREATE OR ALTER` 不能改 `EXECUTE AS`、不能加改 tag、省略属性会被 unset[^S01][^S05] |
| YAML + 存储过程 | `SYSTEM$CREATE_SEMANTIC_VIEW_FROM_YAML`、`SYSTEM$READ_YAML_FROM_SEMANTIC_VIEW` | YAML 为中心的 CI/CD、迁移旧 stage 模型、需要 `time_dimensions` 等 YAML 特性 | 无 `OR REPLACE`/`IF NOT EXISTS`；替换时总是保留 grants；一次只能转一个[^S05][^S12][^S16] |
| dbt | `dbt_semantic_view` 包，`materialized='semantic_view'`，支持 `ref()`/`source()`、`copy_grants` | 已有 dbt 流水线、需要版本控制/测试/CI | 直通 SQL 层，新 SQL 特性无需升级包；为 Snowflake Labs 参考实现（无 SLA）[^S12][^S28] |

**DDL vs YAML 选择（已核实）**：特性接近对等，但 YAML 独有 `time_dimensions` 与独立 `filters`（仅 Cortex Analyst 使用、semantic SQL 编译器不使用）；DDL 独有跨表维度引用、`OR REPLACE`、`IF NOT EXISTS`、`COPY GRANTS`[^S05][^S13][^S14]。**建议**：以 Git 中的 DDL 或 YAML 为唯一事实来源；Autopilot 只产出初稿，评审后纳入版本控制。

## 三、最小可用 DDL 模板与硬约束

以下模板按 `CREATE SEMANTIC VIEW` 官方示例与语法拼装（未在真实账户编译验证）[^S01][^S03][^S13][^S18]：

```sql
CREATE OR REPLACE SEMANTIC VIEW analytics.sales.sv_orders
  TABLES (
    orders AS ANALYTICS.SALES.ORDERS
      PRIMARY KEY (ORDER_ID)
      COMMENT = '销售订单主表，每行一个订单',
    customers AS ANALYTICS.SALES.CUSTOMERS
      PRIMARY KEY (CUSTOMER_ID)
      COMMENT = '客户主数据，每行一个客户'
  )
  RELATIONSHIPS (
    orders_to_customers AS
      orders (CUSTOMER_ID) REFERENCES customers
  )
  FACTS (
    orders.order_amount_raw AS ORDER_AMOUNT
      COMMENT = '订单原始金额（未扣折扣）'
  )
  DIMENSIONS (
    orders.order_date AS ORDER_DATE
      COMMENT = '下单日期',
    customers.customer_name AS CUSTOMER_NAME
      COMMENT = '客户法定名称'
  )
  METRICS (
    orders.order_count AS COUNT(ORDER_ID)
      COMMENT = '订单数',
    orders.total_order_amount AS SUM(orders.order_amount_raw)
      COMMENT = '订单总金额',
    customers.customer_count AS COUNT(customers.CUSTOMER_ID)
      COMMENT = '客户数',
    revenue_per_customer AS orders.total_order_amount / NULLIF(customers.customer_count, 0)
      COMMENT = '派生指标：客均订单金额'
  )
  COMMENT = '订单与客户的销售分析语义模型'
  EXECUTE AS OWNER
  AI_SQL_GENERATION '只使用已定义的 metrics；订单日期筛选使用 orders.order_date。'
  AI_QUESTION_CATEGORIZATION '仅回答订单、客户与销售相关问题；其他问题拒答并说明范围。'
  AI_VERIFIED_QUERIES (
    monthly_revenue AS (
      QUESTION '按月下订单总金额是多少？'
      SQL 'SELECT order_date, SUM(order_amount_raw) FROM sv_orders GROUP BY order_date'
    )
  )
  COPY GRANTS;
```

注：以上子句顺序严格对齐 `CREATE SEMANTIC VIEW` 语法（对象级子句在 `METRICS` 之后）；VQ SQL 使用逻辑列名与常规聚合函数（与标准 SQL 查询语义视图时使用 `AGG()` 不同）[^S01][^S14][^S18]。

**语法/验证硬约束（已核实，创建时即拦截）**[^S01][^S03]：

- 子句顺序固定（`FACTS` 必须在 `DIMENSIONS` 前）；`IMPORTS` 或 `TABLES` 至少其一；至少一个 dimension 或 metric；可引用后续子句定义的表达式。
- PK/FK 必须是物理基表列或直接引用基表列的表达式；引用表必须用已定义别名。
- 禁止自引用（如员工-经理层级当前不支持）、禁止表引用循环与表达式循环；两表间存在多条关系路径时两表不能互相引用语义表达式，需在 metric 用 `USING (relationship)` 消歧。
- 表达式粒度：行级表达式为 facts/dimensions，聚合级为 metrics；同/低粒度引用用单层聚合，高粒度引用需嵌套聚合；一对一关系下行级表达式不能引用对方的 metric/聚合；dimension 不能引用同粒度或更高粒度的 metric。
- 只允许标量函数，不允许表函数；dimension 不能 `PRIVATE`。
- 查询侧：`FROM <semantic_view>` 中 metric 必须包在 `AGG()` 中，维度须出现在 `GROUP BY`，`WHERE` 只能引用 dimension/fact，`HAVING` 只能引用 metric[^S07]。

## 四、建模质量：从「能建」到「AI 生成正确 SQL」

1. **范围**：按业务域/用例组织，不按数据结构；首版 5–10 表、星型模型；控制在约 100,000 tokens 以下（软指南，超出后 Cortex Agents 可能裁剪并增加延迟）；只纳入业务相关列[^S10]。
2. **单视图 vs 多视图**：密集关联、同一业务域 → 单一大视图；不同域/不同用户群 → 多视图；多视图时描述必须清晰区分、按用例拆分；Cortex Agents 不跨视图 join，视图选择会带来几秒延迟；生产存在 50+ 视图案例但越少越好[^S10]。
3. **描述**：官方称「描述是准确性的单一最重要因素」；每张表、每一列都要业务化描述，解释专有名词、缩写与旧系统名[^S10]。
4. **同义词**：当前指导是默认避免，仅用于内部术语/缩写/旧名且手工添加；自动生成同义词常降低质量并增加 token[^S10][^S11][^S31]。
5. **关系**：必须显式定义，否则 Cortex Agents 不会 join；生产若不能接受 Preview，多对一用 PK/UNIQUE、多对多用桥表[^S10][^S14][^S31]。
6. **度量与过滤器**：尽可能预定义 metrics 与 filters；推荐用 `LABELS=(FILTER)` 的布尔 dimension/fact（semantic SQL 与 Cortex 均可用）；YAML standalone filters 仅 Cortex Analyst 使用[^S10][^S13][^S14]。
7. **已验证查询（VQ）**：question + 经过验证的 gold SQL，须用逻辑表/列名；不要用来弥补弱模型；先覆盖最常见问题；官方开发者指南建议 10–20 条起；`verified_at`、`verified_by`、`ONBOARDING_QUESTION` 可用；错误 VQ 有负面影响[^S10][^S18][^S31][^S01]。
8. **自定义指令**：`AI_SQL_GENERATION` 管所有查询的 SQL 生成，`AI_QUESTION_CATEGORIZATION` 管问题理解/拒答/澄清；具体、从小处开始、改完必测；旧 `custom_instructions` 字段迁移到 `module_custom_instructions.sql_generation`[^S10][^S15]。
9. **Cortex Search**：用于高基数文本列（约 >10 个不同值），如产品名/客户名；不要用于数值、日期或段落文本[^S10]。
10. **样例值**：帮助 Cortex Analyst 理解列值，`is_enum` 表示样例值即完整枚举；但样例值属元数据，**不受 masking policy 保护**，只能填代表性非敏感值[^S12][^S14]。
11. **评估与迭代**：约 10 条代表性问题作为评估集；用原生 Cortex Analyst evaluations（以 VQ 为 ground truth、`sql_correctness` v2/v3（v1 已 EOL）、含 regressions 与 latency）或 OSS semantic-model-generator；根据建议面板/真实问题补 VQ、修订描述/metrics/filters/instructions[^S10][^S19][^S31]。

**评审清单（推断，基于上述官方条目）**：①单业务域且 ≤10 表；②每表每列有业务描述；③所有 join 显式且 PK/UNIQUE 明确；④指标口径与粒度已验证；⑤过滤器用 `LABELS=(FILTER)`；⑥VQ 与评估集分离且使用绝对日期；⑦样例值非敏感；⑧自定义指令有回归测试；⑨权限按消费者角色验证。

## 五、权限、发布、变更与物化

**权限矩阵（已核实）**[^S01][^S12][^S34]：

| 操作 | 所需权限 |
|---|---|
| 创建 Semantic View | schema 上 `CREATE SEMANTIC VIEW`；database/schema `USAGE`；所引用表/视图 `SELECT`；被 `IMPORTS` 的 Semantic View `REFERENCES` |
| 默认直接 SQL 查询（owner's rights） | 只需 Semantic View 的 `SELECT` |
| `EXECUTE AS CALLER` 直接 SQL（`EXECUTE AS` 参数整体为 Preview Feature — Open） | 还需底层表 `SELECT` 与 db/schema `USAGE` |
| Cortex Analyst / Cortex Agents | **无论 `EXECUTE AS` 如何**，终端用户对 Semantic View 与底层表都必须有 `SELECT` |
| 物化 | Semantic View `OWNERSHIP` + schema 上 `ADD SEMANTIC VIEW MATERIALIZATION` |

- **数据级安全**：masking / row access policy 在两种 `EXECUTE AS` 模式下都在底层表生效；`INVOKER_ROLE()` 在语义视图上行为与标准视图不同；测试权限边界用 `USE SECONDARY ROLES NONE`[^S12][^S34]。教程使用 `ACCOUNTADMIN` 属简化，生产应用自定义角色[^S26]。
- **变更管理**：`CREATE OR ALTER` 可增删改 imports/tables/relationships/facts/dimensions/metrics、comment、AI 指令、VQ；不能改 tag、不能改 `EXECUTE AS`；省略属性会被 unset[^S01][^S34]。`CREATE OR REPLACE` 原子替换、丢弃所有物化；指定 `COPY GRANTS` 会把旧视图的显式授权（除 OWNERSHIP）原子复制到新视图，但**不继承** schema 上的 future grants；省略 `COPY GRANTS` 则丢失旧显式授权，但新视图会继承 schema 上为该对象类型定义的 future grants[^S01][^S09]。
- **版本控制/发布**：把 YAML/DDL 存入 Git，CI/CD 先跑测试与准确率检查再部署；可用 schema cloning 在同账号跨环境提升、account replication 跨账号；dbt 包；Semantic Studio Deploy 不检查 live 是否被他人改动[^S11][^S12][^S28]。
- **物化边界**：需先设 `MAX_STALENESS`（最小 120 秒）；`ADD MATERIALIZATION` 支持 `WAREHOUSE`、`REFRESH_MODE`（AUTO/FULL/INCREMENTAL）、`IMMUTABLE WHERE`、`WHERE`；窗口函数度量与 `USING(relationship)` 度量不可物化；`COUNT(DISTINCT)`、`AVG` 等不可重聚合；存在 masking/RAP 时不被使用；clone 后 `SUSPENDED`；**Cortex Analyst/Agents 直连物理表的查询不享受物化**[^S09]。
- **监控**：`INFORMATION_SCHEMA` / `ACCOUNT_USAGE` 的 `SEMANTIC_VIEWS`、`SEMANTIC_TABLES`、`SEMANTIC_RELATIONSHIPS`、`SEMANTIC_FACTS`、`SEMANTIC_DIMENSIONS`、`SEMANTIC_METRICS`；`SHOW`/`DESC SEMANTIC VIEW`；物化刷新历史与事件表[^S02][^S09][^S17]。

## 六、消费侧：SQL / Cortex / BI

- **推荐标准 SQL**：把语义视图当表放在 `FROM`，`SELECT <dim>, AGG(<metric>) FROM <sv> WHERE <dim/fact> ... GROUP BY <dim> HAVING AGG(<metric>) > ...`；限制：不能 PIVOT/UNPIVOT/MATCH_RECOGNIZE/LATERAL、JOIN、窗口函数、QUALIFY、相关子查询、直接引用变量[^S07][^S21]。
- **`SEMANTIC_VIEW(...)` 子句（已核实）**：`SELECT * FROM SEMANTIC_VIEW(sv [METRICS ... | FACTS ...] [DIMENSIONS ...] [WHERE ...] [VARIABLES ...])`；`METRICS` 与 `FACTS` 不能同时出现；指定 metric 与 dimension 时，维度所在逻辑表必须与 metric 所在表有关系且粒度相等或更低（可用 `SHOW SEMANTIC DIMENSIONS FOR METRIC` 查询）；private facts/metrics 不可查询；结果可作为 JOIN/PIVOT/CTE 的关系[^S33]。
- **Cortex / BI**：可作为 Cortex Agents 工具（工具名即视图名，1–64 字符）、Cortex Analyst REST API 的 `semantic_view`；BI 伙伴（Sigma、Omni、Hex、ThoughtSpot 等）直接查询或同步；Autopilot 可导入 Tableau/Power BI；可通过 listing/Marketplace 或 secure view 共享（resharing 有限制）[^S02][^S08][^S11][^S12][^S23][^S26]。
- **权限差异提醒**：`EXECUTE AS` 只影响直接 SQL 查询的权限检查；Cortex Analyst/Agents 始终要求底层表 `SELECT`[^S34]。

## 七、验证与迭代闭环

1. **创建期**：用 `CREATE SEMANTIC VIEW` 让验证规则拦截关系/粒度/表达式错误[^S03]；`SHOW`/`DESC` 与 INFORMATION_SCHEMA 核对对象定义[^S02]。
2. **SQL 冒烟**：对核心业务问题用标准 SQL 与 `SEMANTIC_VIEW(...)` 各跑一遍，核对聚合口径与权限[^S07][^S33]。
3. **原生评估**：以 VQ 为 ground truth；选中 VQ 会从评估临时副本中移除；权限要求单一 primary role、`EXECUTE TASK`、`CREATE DATASET`、`CORTEX_USER`、judge 模型访问；入口为 Snowsight 或 `EXECUTE_AI_EVALUATION`，结果可用 `GET_ANALYST_AI_EVALUATION_DATA` 读取；`sql_correctness` 指标版本 `v2`/`v3`（`v1` 依赖的 judge 模型于 2026-10-14 EOL，pin `v1` 的运行会失败；当前默认 `v3`），建议在 CI/CD 中 pin 当前版本并跨运行保持一致，不同版本分数不可比；产生 warehouse + judge credits + storage 成本[^S19]。
4. **已知限制**：单次评估只支持一个 Semantic View、无多轮评估、无自动生成评估数据集；评估问题若含「上季度」等相对时间，ground truth 会随时间漂移[^S19]。此外 LOD 指标尚不被 Cortex Analyst/Agents 使用[^S14]。
5. **反馈修复**：按官方建议先修描述/关系/粒度/指标，再补 VQ；不要用 VQ 掩盖弱模型[^S10][^S18]。

## 八、限制、文档冲突与反证

**文档冲突与版本漂移（C1–C7）**：

| # | 冲突点 | 一方 | 另一方 | 处理 |
|---|---|---|---|---|
| C1 | 能否增量修改 | S01：`CREATE OR ALTER SEMANTIC VIEW` 可增删改 tables/relationships/facts/dimensions/metrics、comment、AI 指令、VQ | S12：称除 comment 外必须 `CREATE OR REPLACE`；S11：编辑等同替换 | 以 SQL 参考 S01 为准；S12 视为旧版表述。改 `EXECUTE AS`/tag 仍需 `CREATE OR REPLACE`[^S01][^S11][^S12] |
| C2 | 多对多 | S01/S05/S10/S14：Preview 支持（桥表或 direct M:N） | S31：称暂不直接支持，用桥表 workaround | 桥表路径稳定；direct M:N 属 Preview，生产慎用[^S01][^S10][^S14][^S31] |
| C3 | Terraform 支持 | S05：Terraform 与 dbt 一样使用 DDL 语法部署并链接 provider 资源 | S12：Terraform provider 支持「planned」 | **未知/需核实**：使用前查 Terraform Registry 当前版本[^S05][^S12] |
| C4 | 评估工具 | S19：原生 Cortex Analyst evaluations（Snowsight + `EXECUTE_AI_EVALUATION`，v2/v3；v1 已 EOL） | S31：OSS Streamlit 工具，原生体验「可能可用」 | 以 S19 专页为准；OSS 工具仍可用[^S19][^S31] |
| C5 | 同义词 | S26/S04/S29/S12：示例与向导包含/自动生成同义词 | S10/S11/S31：默认避免，自动生成常降质 | 指导变化；手工、少量、仅专有术语，复核 Autopilot 输出[^S10][^S11][^S26][^S29][^S31] |
| C6 | 教程用 `ACCOUNTADMIN` | S26 quickstart 要求 ACCOUNTADMIN | S01/S12 给出最小权限与自定义角色 | 教程简化；生产用最小权限[^S01][^S12][^S26] |
| C7 | Autopilot 提效与质量 | S29/S30：「days to minutes」、200+ 查询共识示例 | S27（HyperFRAME）：brownfield、自动标注准确性待验证、不能替代架构师；S08：重复导入可能得不同 metrics | 官方声明 vs 第三方质疑；结论写「适合初稿，需人工评审」，不写成已验证提效[^S08][^S27][^S29][^S30] |

**官方限制清单（已核实）**：验证规则的自引用/循环/多路径/粒度/表函数限制[^S03]；变量不支持 VARIANT/OBJECT/ARRAY、不能用于键约束与窗口帧边界[^S21]；composable 限制（变量不支持、owner's rights 不能导入 caller's rights、命名冲突、late binding 删对象报 000904）[^S20]；物化限制[^S09]；查询限制[^S07][^S33]；评估限制[^S19]；Semantic Studio Deploy 无 stale 检测、CoCo 仅作用于当前文件[^S11]；LOD 指标不被 Cortex Analyst/Agents 使用[^S14]；sample values 不被掩码[^S12]。

**第三方批评（立场标注）**：HyperFRAME 认为企业多为 brownfield、自动标注准确性待验证、平台粘性与元数据可移植性、TCO 待证明[^S27]；Aloudata 方对比文（竞品立场）称共识提取≠正确、多口径并存与变更影响分析未见、长尾指标需预定义、单平台锁定[^S24]。这些是作者观点/推断，非独立实测数据。

**主要失败模式（分析归纳）**：范围过大/全企业数仓起步；描述缺失；关系未显式定义或粒度错；用 VQ 掩盖弱模型；自动生成同义词；样例值填敏感数据；误以为 Cortex Agents 只需语义视图 SELECT；`CREATE OR REPLACE` 丢物化/授权；误以为物化加速 Cortex Analyst；标准 SQL 写窗口函数/QUALIFY/相关子查询；评估集使用相对时间；Autopilot 直接上线[^S10][^S03][^S12][^S07][^S09][^S19][^S08][^S27]。

## 九、建议落地步骤（可直接照做）

1. **选域与定界**：选一个业务域、5–10 张表星型模型，写出 10 条代表性业务问题（含绝对日期范围）作为验收集[^S10][^S19]。
2. **搭骨架**：用 Autopilot 从描述/查询历史/BI 仪表盘生成初稿，或直接按 §三模板写 DDL；把输出放进 Git[^S08][^S01]。
3. **补语义**：逐表逐列写业务描述；显式声明 PK/UNIQUE 与 relationships；把常用口径写成 metrics、把常用筛选写成 `LABELS=(FILTER)`；高基数文本列挂 Cortex Search[^S10][^S13][^S14]。
4. **过验证关**：执行 DDL，按验证规则修正自引用/循环/粒度/表达式/表函数错误[^S03]。
5. **过 SQL 关**：用 `FROM <sv> + AGG()` 与 `SEMANTIC_VIEW(...)` 核对 10 条验收问题的结果与口径[^S07][^S33]。
6. **补 AI 元数据**：为最常见问题写 10–20 条 VQ（逻辑表/列名、gold SQL）；按需写 `AI_SQL_GENERATION` / `AI_QUESTION_CATEGORIZATION`；填非敏感样例值[^S18][^S15][^S12]。
7. **配权限与安全**：自定义角色授予最小权限；确认 masking/RAP 生效；明确 `EXECUTE AS` 及 Cortex Agents 的底层表 SELECT 需求；用 `USE SECONDARY ROLES NONE` 做边界测试[^S01][^S12][^S34]。
8. **评估与发布**：跑原生 Cortex Analyst evaluations（pin `sql_correctness` 版本），修回归后进 CI/CD 部署；变更优先 `CREATE OR ALTER`，必须 `CREATE OR REPLACE` 时带 `COPY GRANTS` 并重建物化[^S19][^S01][^S09]。
9. **按需物化**：仅对 Semantic SQL 高频聚合设 `MAX_STALENESS ≥ 120s` 并 `ADD MATERIALIZATION`；不要指望其加速 Cortex Analyst/Agents[^S09]。

## 十、证据缺口与未知

1. **未实测**：本轮无 Snowflake 账号，未执行 DDL/YAML，模板仅文档对齐，未验证真实编译与结果[^S01][^S03]。
2. **GA/Preview 精确矩阵**：未取得官方 release notes 对每个子能力的 GA 日期与区域可用性；文档中部分能力标 Preview，部分未标；已知 2025-06 称 SQL 支持 public preview、2026-02 Autopilot GA[^S23][^S29]。
3. **独立效果数据**：无独立评测量化 Semantic View 相对原始 schema 的 SQL 准确率提升；Autopilot 共识提取准确率与冲突裁决机制无公开数据[^S27][^S24]。
4. **C3 Terraform** 未裁决；C1/C2/C4 的裁决为「较新文档优先」的文本判断，非厂商确认。
5. **S04/S07 部分捕获**：各保存 15,000 字符（分别约 15.0% / 21.2%），缺失章节由 S01/S03/S13/S14/S15/S20/S21/S33/S34 完整捕获交叉覆盖，可能遗漏页面末尾少量细节。
6. **成本量化**：仅知评估产生 warehouse + judge credits + storage[^S19]；物化刷新与元数据存储成本未量化。

---

## 脚注（来源定义）

[^S01]: CREATE SEMANTIC VIEW / Snowflake Documentation（SQL 参考）. https://docs.snowflake.com/en/sql-reference/sql/create-semantic-view
[^S02]: Overview of semantic views / Snowflake Documentation. https://docs.snowflake.com/en/user-guide/views-semantic/overview
[^S03]: How Snowflake validates semantic views / Snowflake Documentation. https://docs.snowflake.com/en/user-guide/views-semantic/validation-rules
[^S05]: YAML vs DDL authoring for semantic views / Snowflake Documentation. https://docs.snowflake.com/en/user-guide/views-semantic/yaml-vs-ddl
[^S07]: Querying semantic views / Snowflake Documentation（partial，15,000/70,840 字符）. https://docs.snowflake.com/en/user-guide/views-semantic/querying
[^S08]: Semantic View Autopilot / Snowflake Documentation. https://docs.snowflake.com/en/user-guide/views-semantic/autopilot
[^S09]: Materializing dimensions and metrics in semantic views / Snowflake Documentation. https://docs.snowflake.com/en/user-guide/views-semantic/materializations
[^S10]: Best practices for modeling semantic views / Snowflake Documentation. https://docs.snowflake.com/en/user-guide/views-semantic/best-practices-modeling
[^S11]: Semantic Studio / Snowflake Documentation. https://docs.snowflake.com/en/user-guide/views-semantic/semantic-studio
[^S12]: Best practices for developing and deploying semantic views / Snowflake Documentation. https://docs.snowflake.com/en/user-guide/views-semantic/best-practices-dev
[^S13]: Defining filters for logical tables in a semantic view / Snowflake Documentation. https://docs.snowflake.com/en/user-guide/views-semantic/filters
[^S14]: YAML specification for semantic views / Snowflake Documentation. https://docs.snowflake.com/en/user-guide/views-semantic/semantic-view-yaml-spec
[^S15]: Custom instructions in Cortex Analyst / Snowflake Documentation. https://docs.snowflake.com/en/user-guide/views-semantic/custom-instructions
[^S16]: Migrating from the legacy stage API to semantic views / Snowflake Documentation. https://docs.snowflake.com/en/user-guide/views-semantic/semantic-models-vs-views
[^S17]: Using an SQL query as a logical table in a semantic view / Snowflake Documentation. https://docs.snowflake.com/en/user-guide/views-semantic/inline-view
[^S18]: Cortex Analyst Verified Query Repository / Snowflake Documentation. https://docs.snowflake.com/en/user-guide/views-semantic/verified-query-repository
[^S19]: Cortex Analyst evaluations / Snowflake Documentation. https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-analyst-evaluations
[^S20]: Composable semantic views / Snowflake Documentation（Preview Feature — Open）. https://docs.snowflake.com/en/user-guide/views-semantic/composable-semantic-views
[^S21]: Using variables in a semantic view / Snowflake Documentation. https://docs.snowflake.com/en/user-guide/views-semantic/variables
[^S23]: Snowflake's Native Semantic Views: AI-Powered BI for the Enterprise / Snowflake Engineering Blog（2025-06-03）. https://www.snowflake.com/en/engineering-blog/native-semantic-views-ai-bi/
[^S24]: Snowflake SVA vs Aloudata CAN：两种语义层哲学的深度对比 / 腾讯云开发者社区（竞品立场，2026-03-10）. https://cloud.tencent.com/developer/article/2635962
[^S25]: Snowflake 云数据仓库原生语义视图 / InfoQ 中文（S23 译文，2025-09-20）. https://www.infoq.cn/article/mwq5sa2sxwnkmanjevy0
[^S26]: Getting Started with Snowflake Semantic View / Snowflake Quickstart. https://quickstarts.snowflake.com/guide/snowflake-semantic-view/
[^S27]: Snowflake Semantic View Autopilot: Addressing the Semantic Layer Gap Between Data and AI / HyperFRAME Research（2026-02-20）. https://hyperframeresearch.com/2026/02/20/snowflake-semantic-view-autopilot-addressing-the-semantic-layer-gap-between-data-and-ai/
[^S28]: Master Your Metrics: Version-Control, Collaborate and Deploy Semantic Views with the dbt_semantic_view Package / Snowflake Engineering Blog（2025-10-17）. https://www.snowflake.com/en/engineering-blog/dbt-semantic-view-package/
[^S29]: Snowflake Semantic View Autopilot: AI-Powered Semantic Modeling in Minutes / Snowflake Blog（2026-02-03）. https://www.snowflake.com/en/blog/semantic-view-autopilot/
[^S30]: Snowflake Delivers Semantic View Autopilot as the Foundation for Trusted, Scalable Enterprise-Ready AI / Snowflake Press Release（2026-02-03）. https://www.snowflake.com/en/news/press-releases/snowflake-delivers-semantic-view-autopilot-as-the-foundation-for-trusted-scalable-enterprise-ready-AI/
[^S31]: Best Practices for Creating Semantic Views for Cortex Analyst / Snowflake Developers Guide. https://www.snowflake.com/en/developers/guides/best-practices-semantic-views-cortex-analyst/
[^S33]: SEMANTIC_VIEW（查询构造）/ Snowflake Documentation. https://docs.snowflake.com/en/sql-reference/constructs/semantic_view
[^S34]: Caller's-rights semantic views / Snowflake Documentation（Preview Feature — Open）. https://docs.snowflake.com/en/user-guide/views-semantic/callers-rights
