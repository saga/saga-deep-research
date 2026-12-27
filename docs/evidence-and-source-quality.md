# 研究材料、证据与结论的区分

## 目的

研究系统不能把搜索结果、原始数据、标准、厂商宣传、作者观点和 Agent 推断混成同一种“来源”，也不能用一个可信度分数概括它们。材料的性质、发布者的权威范围、材料对具体主张的支持程度，以及研究者最终作出的判断，是不同问题。

采用最小模型：**Source 描述材料，Claim 描述主张，Evidence 连接二者，Assessment 记录适用性和局限，Decision 记录人为选择。** 不建立通用知识图谱或复杂评分引擎。

## 1. 四个必须分开的维度

### 1.1 材料性质（materialType）

| 类型 | 含义 | 例子 |
|---|---|---|
| `raw_data` | 原始观测或数据集 | 实验数据、官方统计表、交易记录 |
| `primary_record` | 直接记录事实或事件的材料 | 公告、申报文件、会议记录、审计记录 |
| `normative_document` | 法规、标准或正式规范 | 国家标准、ISO 标准、监管规则 |
| `research_publication` | 学术研究成果 | 论文、实验报告、系统综述 |
| `official_technical_document` | 项目/产品维护方的技术资料 | API 文档、产品文档、技术规范 |
| `vendor_statement` | 厂商对自身产品、能力或市场的陈述 | 白皮书、营销材料、产品演示 |
| `independent_analysis` | 第三方分析或测评 | 独立 benchmark、咨询报告 |
| `author_opinion` | 作者的观点和判断 | 博客评论、专家建议 |
| `agent_inference` | Agent 基于材料形成的推断 | 对趋势、原因或适用性的推理 |
| `human_decision` | 人或组织作出的决定 | 选型、架构决策、项目取舍 |
| `unknown` | 暂时无法分类 | 元数据不足的页面 |

材料类型不是可信度排名。标准适合证明“规范写了什么”，不自动证明“现实系统符合标准”；厂商文档适合确认其公开的产品行为，不足以独立证明竞品优劣；原始数据仍需检查采样、口径和完整性。

### 1.2 发布者与来源属性

记录可获得的作者、发布机构、发布日期/更新时间、版本、发布状态、司法管辖区域，以及是否为利益相关方。权威性必须结合具体领域和主张判断：机构在某领域的权威，不自动延伸到其他领域。

最小字段：`publisher`、`authors`、`publishedAt`、`updatedAt`、`version`、`publicationStatus`（`final`/`draft`/`preprint`/`unknown`）、`independence`（`independent`/`interested_party`/`unknown`）、`jurisdiction`、`authorityScope`、`limitations`。未知值应明确记为 `unknown`，不能由模型补猜。

### 1.3 Claim 的认知状态（epistemicStatus）

| 状态 | 含义 |
|---|---|
| `verified_fact` | 经直接证据和必要核验支持的事实 |
| `attributed_claim` | 某来源明确提出的陈述，尚不代表已独立验证 |
| `derived_result` | 可由保留的数据和明确计算复现的结果 |
| `inference` | 基于现有证据作出的推断 |
| `hypothesis` | 尚待验证的假设 |
| `contested` | 存在实质性冲突证据 |
| `unknown` | 现有材料不足以判断 |
| `human_judgment` | 人的专业判断或偏好 |
| `human_decision` | 人或组织已作出的决定 |

`vendor_statement` 是材料性质，`attributed_claim` 是主张状态；二者不能混为一谈。厂商声称性能提升 50%，应保留为来源陈述，除非有独立、可复现的测试，否则不能改写成已核实事实。

### 1.4 Evidence 与 Claim 的关系

每条 Evidence 必须指出它对 Claim 的作用：`supports`（支持）、`contradicts`（反驳）、`qualifies`（限定/补充）、`context_only`（仅背景）。评价针对“这份材料对这条主张是否适用”，而不是给 Source 贴永久的可信度标签。重点记录直接性、方法可靠性、独立性、时效性、完整性、可复现性和偏差；初期不做加权总分。

## 2. 最小数据关系

- **Source**：材料本身及来源元数据、原始 artifact、提取 artifact。
- **Claim**：可被支持、反驳或限定的原子化主张。
- **Evidence**：Source 中的原文/数据位置，以及它与 Claim 的关系。
- **Assessment**：针对 Claim-Evidence 组合的评价和局限。
- **Decision**：由人/组织作出的决定，记录决策者、理由和关联研究结论。

一个 Source 可以关联多个 Claim；一个 Claim 可以有多条支持或反驳 Evidence。Agent 推断也应作为 Claim 保存，并链接到它依赖的 Evidence，而不是伪装成外部 Source。

原始响应、原始文件和提取文本继续分别保存在 `.data/research/<research-id>/`。分类和分析是派生记录，不覆盖原始材料。记录原始 URL、抓取时间、版本（可得时）、hash 和原文位置。

## 3. 工作流

1. 采集：先保存原始响应及检索元数据。
2. 分类：对材料类型、发布方、版本、利益关系作初步分类；不确定就标 unknown。
3. 提取：提取原文段落、数据和页码/章节位置。
4. 拆分主张：将材料中的陈述拆成可验证的 Claim。
5. 建立证据关系：标记支持、反驳、限定或仅背景，并保留精确引文。
6. 评价：记录证据对当前 Claim 的适用性和局限；对重要/争议结论寻找独立验证。
7. 综合：区分已核实事实、来源陈述、计算结果、推断、争议、人工判断/决定和未知。
8. 校验：代码检查结构、来源关联、引文原文、枚举值和引用编号；语义支持关系仍需模型审查或人工复核。

## 4. 研究问题决定材料的参考价值

- 法规/标准内容：优先当前有效的正式文本，并检查版本、生效日期和适用范围。
- 产品当前功能：优先对应版本的官方文档；性能、可靠性和竞品比较另找独立测试。
- 性能结论：优先公开方法、数据和环境的可复现测试；厂商 benchmark 标记为厂商陈述。
- 学术有效性：查看原始论文、数据、方法和独立复现；综述用于理解整体证据。
- 市场规模：优先原始统计和方法透明的研究报告，核查定义、样本和期间。
- 架构选型：把外部事实、项目约束、推断和最终人为决定分别记录。

## 5. 报告表达规则

报告至少区分已核实事实、来源陈述、计算结果、推断/假设、争议、人工判断/决定和未知/局限。厂商、机构、作者或论文的陈述必须保留归因；推断说明依赖的证据和假设；争议并列呈现支持与反对证据。

## 6. KISS 边界

不引入知识图谱、RDF 存储、通用信任评分、复杂权重模型或新的 Agent Framework。参考 W3C PROV 的实体/活动/派生溯源思想，参考 NIST AI RMF 对数据来源与转换记录的要求，并借鉴 GRADE“针对具体结论评价整组证据”的思路；只实现当前研究流程需要的字段和校验。

## 参考资料

- W3C, [PROV-DM](https://www.w3.org/TR/prov-dm/)
- W3C, [PROV-O](https://www.w3.org/TR/prov-o/)
- NIST, [AI Risk Management Framework 1.0](https://doi.org/10.6028/NIST.AI.100-1)
- NIST, [AI RMF Playbook](https://airc.nist.gov/airmf-resources/playbook/)
- GRADE Working Group, [GRADE Handbook](https://gdt.gradepro.org/app/handbook/handbook.html)
