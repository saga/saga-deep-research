# 金融服务投资研究场景下的 Deep Research 系统设计（以 AlphaSense 为参照）

> 研究基准日：2026-12-28｜核心问题：面向买方/卖方投资研究，如何设计一套可落地的 Deep Research 系统；AlphaSense 提供了哪些可借鉴设计，哪些不能照搬。
> 证据约定：区分「已核实」「来源陈述」「计算结果」「推断」「争议/未知」；厂商自述不作独立验证。脚注 ID 与 `runs/2026-12-28/source-index.md` 一致，仅用于追溯，不代表可信度等级。
> 方法与限制：本轮为完整重跑，按任务复杂度以 Flash/Normal/Power 档位组织，但当前宿主只能单模型执行；Gate 使用独立上下文、同底层模型，独立性有限；PDF 来源多为摘要/HTML 级复核，SourceCheckup 本轮仍受限。执行问题见根目录 `investment-research-deep-research-rerun-analysis.md`。

## 核心结论

1. **投研 Deep Research 的差异化不在「会搜会写」，而在「授权内容 + 句级可追溯证据 + 时点正确性 + 人工签核」。** AlphaSense 的 Deep Research 以 500M+ 授权文档而非开放网页为语料，输出行内引文可点击回原文[^S07][^S09][^S01]；官方把流程拆为 Planning → Searching & Iterating → Reasoning → Reporting → Reviewing/Auditing[^S07]。
2. **证据层应独立成层（推断），而不是只靠生成后补引。** ALCE 比较的是闭卷生成后事后补引与条件于检索段落生成，并未比较多轮循环架构；但其结果说明生成条件于证据的必要性：ASQA 实验中闭卷+事后补引的引文召回仅 26.7%，条件于检索段落生成为 73.6%[^S36]；CEO 关于「单步 95% 准确率，10 步约抛硬币」的表述也解释了严格溯源动机（厂商陈述）[^S11]。
3. **授权过滤必须先于检索。** 在受控语料实验（247 块、232 文档、12 角色；论文摘要同时报告 431 条基础查询与 584 条含探针查询）中，先检索后过滤在 86.1% 的查询中把未授权内容送入上下文；摘要未明确该比例对应哪一查询集合，因此不推定具体分母。Gemini 2.0 Flash / GPT-4o-mini 分别泄露 41.3% / 29.5% 的答案[^S30]。投研客户隔离与卖方内容许可决定这是架构硬约束，不是性能选项（推断）。
4. **内容授权是决定性变量，AlphaSense 的内容库不能简单复制。** 其 500M+ 文档、300,000+ 专家访谈、1,500+ broker 来源（S09 另写 1,000+，存在冲突）与 27,000+ 公司基本面均为厂商陈述[^S01][^S09]；Forrester Wave Q3 2026 称其最大差异点是自有内容组合（经厂商转载；厂商提供受控免费副本，需向厂商索取，本轮未直接取得原报告）[^S15]。第三方汇总只支持「五位数年费、报价制、性价比 2/5」，没有可复查的公开合同金额[^S16][^S47]。
5. **监管把「可重放审计」和「人工责任」写进系统边界。** FINRA 24-09 明确规则技术中立、第三方嵌入工具同样适用，Rule 3110 监督制度须覆盖技术治理、模型风险、数据隐私与完整性、可靠性与准确性[^S22]；SEC 2024-36 以违反 Advisers Act 与 Marketing Rule 处罚「AI washing」[^S21]。美联储等三机构 SR 26-2（2026-04-17）已取代 SR 11-7[^S23]。
6. **验收指标不能用「报告读起来像分析师」。** 需同时测答案正确性、证据召回、引文召回/精确率、时点合规、ACL 违规率（目标 0）与每次正确回答成本；DeepResearch Bench 的 RACE 与人工一致性 PAR 为 71.33（专家互一致 68.44），说明自动评估可用但非充分[^S39]。

## 核心分析与洞察

这项研究真正要解决的不是“让模型多搜几轮”，而是在高风险投研场景中，让研究结论始终受制于可证明的内容权利、证据链和信息时点。把 AlphaSense 当作功能清单来对标，会错过它最重要的产品结构：内容授权和权限体系决定了可搜索的知识边界，研究工作流再把这些材料转化为可审查的判断。对自建系统而言，应该先确定什么内容有权进入推理，再决定调用哪个模型、多少 Agent 或哪种报告模板。

### I01｜权限边界决定检索架构，而不是模型选择

AlphaSense 的卖方研究内容并非普通网页：WSI 来源有第三方供应或直接合作关系，账户 entitlement 控制能否读取原文；Smart Summaries 的摘要可见性与原文片段权限还可以分离[^S02][^S03][^S05]。这与 AFR 受控实验的风险方向一致：若先把所有候选片段送进模型、生成后再过滤，未授权内容已经进入模型上下文，最终答案过滤不能撤回此前的暴露[^S30]。因此，授权校验必须发生在检索、缓存复用和 Agent 间转交之前，ACL 不是输出层的一个显示开关，而是数据平面的首要约束。86.1% 的暴露比例存在查询集合分母歧义，不能直接外推为真实企业事故率；但它足以说明“先检索后过滤”是应当被单独测试的危险设计。若来源权利和用户权限无法被机器验证，系统就应缩小检索范围或拒答，而不是以模型自信补足授权信息。

### I02｜证据对象应成为系统的核心数据，而不是报告生成后的引用插件

ALCE 对比的是闭卷生成后事后补引与条件于检索段落生成，并不是多轮 Agent 工作流之间的对照；但两者 26.7% 与 73.6% 的引文召回差距，支持一个更基础的工程判断：生成过程应当受证据约束，而不是写完答案后再寻找看起来相关的出处[^S36]。AlphaSense 的句级引用、可点击原文定位和研究计划/推理日志，体现了“结论必须能够回到材料”的产品方向[^S07][^S08][^S09]。由此可推导出，自建系统不应把 report.md 当作唯一主对象，而应先持久化原始来源、主张、来源定位、反证、时间信息和权限状态，再由这些证据对象生成分析与报告。这样才能在来源更新、权限撤回或某项主张被推翻时，定位受影响的判断并重新计算，而不是重做一篇不可追溯的长报告。这里的差异是架构推断，并非 ALCE 已经证明某一特定证据图实现最优。

### I03｜投研研究的正确性包含“当时可知”，不只是“现在为真”

投研判断常常依赖事件发生时间、来源发布时间、系统首次可得时间和后续修订时间；这几种时间不能混为一谈。时间冻结评估材料与投研数据实践表明，若回测或历史研究使用了当时尚未公开的修订数据，就会产生前视偏差，令结论看似准确却无法在当时被投资者复现[^S37]。因此，系统应至少区分事件时间、来源发布/更新时间和本系统获取时间，并在每次研究运行中固定 as-of 截止点。该设计不仅用于评估，还决定了一个研究结论是否能被审计为“当时合理”：若没有时点快照，后来发生的内容更新可能悄然改变旧报告的证据基础。对实时监控和长期历史研究，应采用不同的时点策略，不能共用一个“最新版本”读取规则。

### I04｜人工签核应是治理状态，而不是报告导出前的最后一道按钮

FINRA 24-09 强调规则技术中立以及第三方嵌入工具同样受监督制度约束；SEC 2024-36 对 AI 能力不实宣传采取执法行动；SR 26-2 将模型风险治理纳入风险为本的管理框架[^S22][^S21][^S23]。这些依据并不意味着所有内部研究草稿都要经过同等级审批，也不能未经法律分析就断言每条规则对所有机构都直接适用。更可执行的设计是把使用场景、分发对象、影响程度和机构类型映射到审核策略：内部探索可允许低风险自动化，对外发布、估值输入或投委会材料则要求明确责任人、批准状态、依据快照和可重放审计。若人工签核只发生在导出瞬间，之后无法追溯谁批准了哪一版证据和结论，治理链依然是不完整的。

### I05｜Build/Buy 首先是内容权利与覆盖范围的选择，其次才是 Agent 技术选择

AlphaSense 的主要壁垒不是一个可复刻的多 Agent Prompt，而是授权研究内容、专家网络、权限镜像和工作流集成[^S01][^S02][^S09][^S10]。Forrester 内容本轮未能直接取得原报告，厂商转载只能作为受限证据；公开材料中的内容规模和准确率也属于厂商陈述，不能当成独立性能基准[^S15][^S12]。因此，采购决策应先盘点研究对象：若核心价值依赖卖方研报、专家访谈和全球 filings，授权内容采购可能比重建内容库更现实；若需求主要是内部研报、公开监管文件和企业数据，自建证据层、权限感知检索和审计工作流可能更可控。混合方案通常更容易按域扩展，但会引入跨供应商的身份、许可、来源版本和数据驻留治理成本。比较对象应是“内容覆盖 + 权限控制 + 可验证研究质量 + 总成本”，而不只是模型或 Agent 数量。

### 综合判断对系统边界的影响

这五条洞察合在一起，给出了明确的实现顺序：先做权利与身份映射，再建立有版本和时点的证据层，然后实现受证据约束的检索/推理，最后按输出风险配置人工审核与审计。模型路由、多 Agent 并发和漂亮的报告模板都在这条链之后。若反过来先优化 Agent 编排，系统可能更快地产生更多内容，却无法证明内容能否使用、当时是否可得、结论是否受证据支持，或谁为最终输出负责。这个顺序是基于来源组合得出的设计建议，不是某一来源直接给出的产品蓝图。

## 一、参照拆解：AlphaSense 实际提供了什么

以下除标注「独立」外，均为厂商公开陈述或一手帮助文档。

| 维度 | 公开事实 | 性质与来源 |
|---|---|---|
| 内容规模 | 500M+ 文档；90,000+ 新闻源；1,500+ broker 来源（Wall Street Insights）；300,000+ 专家访谈；美欧专利 20+ 年；27,000+ 公司基本面、4,200+ Canalyst 模型、约 100 万笔 M&A、260 万私营公司员工数据；28 个内部内容连接器 | 厂商陈述[^S01] |
| 授权与计量 | WSI 来自第三方供应商或直接合作；AMR 内容比 Real-Time 延迟「typically 0-7 days」；按阅读页数扣额度，24 小时重复访问不重复扣费；broker 研报按账户 entitlement 开通，下载不支持 API | 厂商帮助文档[^S02][^S03] |
| 权限与摘要分离 | Search 场景的 Smart Summaries 每类内容取 top 100 文档生成摘要并深链原文片段；摘要全员可见，查看原文片段需另购 Expert Insights 权限；Company Pages 摘要基于已授权内容 | 厂商帮助文档[^S05] |
| 检索与分析 | Smart Synonyms™（业务意图/同义词扩展）、Generative Grid（多文档表格式抽取）、Sentiment、Dashboards/Alerts、Company Profiles（财务/文档/专家关系与约访）、Excel/PPT 插件、Notebook/Workspaces | 厂商陈述[^S04][^S01][^S06] |
| Deep Research 机制 | Generative Search 的模式；10–30 分钟；五步流程；行内细粒度引文可点击回原文；Enterprise Intelligence 客户可纳入内部库 | 厂商陈述，2025-06-13[^S07] |
| 运行规模与透明度 | 帮助文档称单次「may run 50, or even 100 different searches」「regularly will cite 100+ sources」，耗时 5–30 分钟、并发最多 3 份；可查看研究计划与推理日志；可选 Web Search 由 Exa.ai 与 Parallel.ai 承担；产品页称「every AI-generated insight links to the exact sentence in its source document」 | 厂商帮助文档/产品页[^S08][^S09] |
| Agentic 延伸 | Scheduled Agents（2026-02 上线）；SuperAnalyst（2026-06-03 发布，常驻 agent 以原生用户身份调用搜索、财务数据、模型、专家约访，24/7 监控）；Due Diligence Workspace（2026-05-26，七个预置 agent）；与 SS&C Intralinks 原生集成（2026-06-11）；厂商称 2026-09 agentic-action 占 19% | 厂商陈述[^S10][^S11][^S45][^S46] |
| 安全与合规声明 | 客户上传数据不用于模型训练、zero data retention、经 Bedrock private link 调用、不向公共端点发客户数据；输出遵循 entitlements/权限镜像；SOC 2 Type II、ISO/IEC 27001、GDPR、AES-256/TLS、每客户独立 S3 bucket、逻辑隔离、审计日志；自报「98% citation accuracy rate」 | 厂商陈述[^S12][^S13][^S48] |
| 规模与外部评价 | 2026-12-03 新闻稿称 $700M+ ARR、>40% YoY、NRR >125%、8,000 企业客户、77% S&P 500、90% 最大投行、年化 token 94 万亿、agent 查询量超人类 100:1；Forrester Wave Q3 2026 唯一 Leader（厂商转载，29 项中 14 项最高分；厂商提供受控免费副本，需向厂商索取，本轮未直接取得原报告）；独立汇总称 G2 4.6/5（398 条）、五位数年费、性价比 2/5；该汇总仍写 6,500+ 客户、$600M+ ARR，已滞后 | 厂商陈述[^S14][^S15]；独立汇总[^S16] |
| 相邻方案结构差异 | BloombergGPT 定位金融 NLP 模型而非 Deep Research Agent；Kensho 偏专有数据访问层与时间冻结评估；Hebbia 偏客户上传与连接器上的多矩阵编排；Perplexity Finance 偏授权金融数据+实时行情+网页检索。AlphaSense 差异在自有授权内容库与句级引文 | 已核实[^S41][^S37]；厂商陈述[^S43][^S44] |

**来源冲突与未知（影响验收口径）**：broker 来源数在 S01/S03/S47（1,500+）与 S09（1,000+）之间不一致；专家访谈数在 S01/S09/S45（300,000+）与 S05（nearly 185,000）之间不一致；Canalyst 模型数在 S01 同页有 4,200+ 与 4,500+ 两种表述。以下为**未知**：文档级去重算法、98% 引文准确率的独立复测、面向 FINRA/SEC/MiFID II 的逐条合规映射、通用审计日志留存期限、公开单价与 AI 点数计费细则[^S12][^S13][^S47]。Rogo 等未取得可复查一手页面的竞品，本报告不作结构性判断。

## 二、投研工作流与硬约束：为什么通用 Deep Research 不够

CFA Institute 2025 年工作流调查（2024 年 2–3 月调查，有效回答 104–569 份）显示 GenAI 日用 49%、周用 42%；GenAI 主要用于业务开发（22%）与行业/公司分析（20%），而数据分析/可视化/风控更多由 Python/SQL 等工具承担；治理关注数据隐私（50%）、不可解释（46%）、幻觉与「garbage in, garbage out」[^S18]。机构公开实践强调窄化策展数据与人工判断：BlackRock 称证券分析 LLM 基于 40 万+电话会、17,000+ 公司的策展数据集，在 2024Q1 500 场电话会样本上通用 GPT 新版本预测准确率反而下降，并强调「human experts will remain crucial」[^S19]；Morgan Stanley AskResearchGPT 覆盖每年 7 万+自有研报，结果附原文引文超链接，一键导入邮件草稿供人工修改后发客户[^S20]。以上均为**厂商自述**，无独立验证。

| 工作流环节 | 信息需求 | Deep Research 的失败代价 | 架构含义（推断） |
|---|---|---|---|
| 信息发现与告警 | 新增 filings、电话会、研报、专家观点、新闻 | 漏掉关键披露或来源权限越界 | 增量索引 + 授权前置过滤 + 可订阅监控 |
| 阅读与事实核对 | 段落/表格/脚注级精确数字与口径 | 虚构引文、跨财年串行、混淆事实与观点 | 结构感知解析 + 句级引文锚定 + 事实/观点分离 |
| 交叉验证与假设检验 | 多来源冲突、正反证据并列 | 只挑支持性证据、择一覆盖矛盾 | 冲突保留与并列呈现 + 确定性拒答 |
| 建模与观点形成 | 可追溯输入、时点一致的财务数据 | 前视偏差（用未来披露佐证历史判断） | 文档发布/可得时间过滤 + 版本哈希 |
| 投委会/对外发布 | 可重放证据链、人工签核、合规留痕 | AI washing、监督缺位、不当研究归类 | 不可篡改审计轨迹 + 人工签核 + 合规标注 |

**监管硬约束（已核实，含条款定位）**：

- **美国 · 反 AI washing 与投资建议责任**：SEC 新闻稿 2024-36 及命令 IA-6573/IA-6574（2024-03-18），对 Delphia 与 Global Predictions 分别罚 $225k/$175k，涉及 Marketing Rule 与虚假 AI 能力陈述；命令中 §206(2)/(4)、Rule 206(4)-7、假设业绩等细节本轮未解析，仅作线索[^S21]。
- **美国 · 监督与对外沟通**：FINRA Regulatory Notice 24-09（2024-06-27）明确技术中立、不新增规则，Rule 3110 监督制度须含技术治理、模型风险管理、数据隐私与完整性、可靠性与准确性；第三方或嵌入工具同样适用；部署前须评估能否持续合规；Rule 2210 内容标准适用于 AI 生成 communications[^S22]。
- **美国 · 模型风险**：SR 26-2（2026-04-17，联同 OCC、FDIC）**取代 SR 11-7 与 SR 21-8**，强调风险为本、按银行规模与复杂度裁适，主要适用总资产 >$300 亿的受美联储监管银行组织；具体适用性依机构类型而定[^S23]。
- **欧盟 · 研究定义与利益冲突**：Commission Delegated Regulation (EU) 2017/565 Art 36(1) 定义「投资研究」为推荐/建议投资策略（含对现时或未来价值/价格的意见）、标注客观独立且不构成个人投资建议的信息；Art 36(2) 规定不满足者须明确标为营销传播并声明未按独立性要求编制[^S24]。Art 37(1)–(2)(a)–(f) 要求冲突措施、物理隔离或信息屏障、限制与当前建议相反的个人交易（例外须合规批准）、禁止发行人核事实[^S25]。
- **欧盟 · AI Act**：Regulation (EU) 2024/1689 分阶段适用——禁止条款与 AI 素养 2025-02-02、GPAI 与治理 2025-08-05、Art 50 透明度与执法 2026-08-02、Annex III 高风险义务 2027-12-02、Annex I 嵌入式高风险 2028-08-02；Annex III 5(b)/(c) 覆盖自然人的信用评估与人身/健康保险定价，**公司/股票投资研究本身未列入 Annex III 高风险清单**[^S26]。
- **中国对比注记**：《生成式人工智能服务管理暂行办法》第 2 条限于向境内公众提供服务，机构内部未向公众提供不适用；第 4、7、11、19 条涉及知识产权/商业秘密、透明准确、训练数据合法来源、输入信息保护与监督检查说明义务[^S27]。

由上述约束推导的**设计约束（推断）**：①内容按许可证与 entitlement 分层，禁止跨租户训练；②引文锚定到不可变原文片段 + 页码/时间点；③事实、模型推算、分析师观点三栏分离；④按「研究时点」过滤，禁止前视偏差；⑤无证据片段不得生成结论，输出「未知」；⑥输入/输出/人工修改全链路不可篡改留痕；⑦对外材料标注实际 AI 使用范围与人工复核责任。

## 三、系统架构设计

下图给出投研 Deep Research 的系统边界与数据流；实线为请求/证据流，虚线为治理与评估回路。图中「策略」为基于上节证据的设计推断，非某产品既定实现。

```mermaid
flowchart LR
  subgraph SRC["内容与权利层"]
    A1["授权内容库<br/>filings/电话会/研报/专家访谈"]
    A2["客户内部库<br/>研报/模型/纪要"]
    A3["受控网页<br/>仅作补充证据"]
    A4["权利元数据<br/>license/entitlement/ACL/成本档"]
  end
  subgraph IDX["解析与索引层"]
    B1["版面与表格结构还原<br/>表头/单位/财年/脚注绑定"]
    B2["版本与时效<br/>doc hash/发布与可得时间/失效期"]
    B3["多表示索引<br/>BM25+稠密+结构"]
  end
  subgraph RET["检索与安全层"]
    C1["授权前置过滤 AFR"]
    C2["元数据硬过滤<br/>实体/财年/时点/类型"]
    C3["召回与重排<br/>查询前实体概念扩展"]
    C4["证据块缓存<br/>版本哈希+ACL硬校验"]
  end
  subgraph EVI["证据与推理层"]
    D1["Planner<br/>计划与子查询分解"]
    D2["Coordinator<br/>路由/聚合/预算"]
    D3["Executor<br/>检索/代码/逐块条件化过滤"]
    D4["证据账本<br/>句级锚定+冲突保留+拒答"]
  end
  subgraph OUT["输出与治理层"]
    E1["结构化输出<br/>事实/计算/观点三栏"]
    E2["人工检查点<br/>计划确认/冲突裁决/发布签核"]
    E3["审计轨迹<br/>可重放+合规标注"]
  end
  subgraph GOV["评估与监控（旁路）"]
    F1["时间冻结评测集"]
    F2["正确性/引文/时点/ACL/成本指标"]
  end

  A1 & A2 & A3 --> B1 --> B2 --> B3
  A4 -.-> C1
  B3 --> C1 --> C2 --> C3 --> C4 --> D1
  D1 --> D2 --> D3 --> D4 --> E1 --> E2 --> E3
  D3 -.-> C3
  E3 -.-> F1 -.-> F2 -.-> D2
```

**分层设计要点与依据**：

| 层 | 关键组件 | 设计约束 | 依据 |
|---|---|---|---|
| 内容与权利 | 内容清单、许可证/entitlement/ACL、访问成本分层、租户独立加密存储 | 授权信息随内容进入全链路；客户数据不用于跨租户训练；按成本档位控制付费来源访问 | 厂商合规声明[^S12][^S13]；付费证据选择[^S33] |
| 解析与索引 | PDF/HTML→保留表格的 Markdown、元素级切分（表格整块、脚注绑定表头/单位/财年）、版本哈希、发布/可得时间、增量索引 | 禁止固定 token 硬切表格；每块绑定可回溯原文位置与有效期 | DocFinQA 平均 123,453 词，论文自述约为 FinQA（687 词）的 175 倍，长文检索退化[^S28]；Yepes 元素级切分页面准确率 84.40 vs 83.69、人工问答 53.19 vs 48.23、块数减半[^S29] |
| 检索与安全 | 授权前置 AFR → 元数据硬过滤 → BM25/稠密/结构多表示召回与重排 → 证据块缓存 | 先授权后学习组件；缓存复用前硬校验授权与新鲜度 | AFR 泄露实验[^S30]；SSC 延迟 -22%、检索成本 -34%、零无效复用[^S31]；查询前实体/概念丰富层为厂商技术描述[^S17] |
| 证据与推理 | Planner–Coordinator–Executor 循环；子查询路由；逐块查询条件化过滤；证据账本 | 生成条件于证据，禁止事后补引；逐句 NLI/事实校验；未消解冲突并列呈现；无证据确定性拒答；按研究时点过滤 | 综述架构[^S34][^S35]；ALCE[^S36]；TrustRAG[^S32]；时间冻结评估[^S37] |
| 输出与治理 | 事实/计算/观点三栏、句级引文+页码/bbox/时间点、可重放轨迹、三处 HITL 检查点、合规标注 | 计划确认、冲突裁决、对外发布须人工签核；不可信网页只作数据、防间接提示注入 | MiFID II Art 36–37[^S24][^S25]；FINRA 24-09[^S22]；间接提示注入[^S42]；Morgan Stanley 实践[^S20] |

**关键边界说明**：①授权前置发生在任何学习/排序组件之前，不能靠最终答案过滤器兜底[^S30]；②缓存只缓存证据块及其元数据，不缓存已生成答案[^S31]；③研究计划与推理日志可展示，但推理日志不等于证据链（推断），只有可机读回溯到不可变原文片段的引用才算证据[^S07][^S36]；④不可信网页内容只能作为数据，工具调用与高风险动作前须校验并引入 HITL[^S42]。

## 四、评估与验收

| 基准 / 方法 | 已核实规模与出处 | 可借鉴指标或发现 | 局限 |
|---|---|---|---|
| DeepResearch Bench | 100 个博士级任务/22 领域，中英各 50；RACE（完备性/深度/指令遵循/可读性）+ FACT（引用准确率/有效引文）[^S39] | Gemini-2.5-Pro DR RACE 48.88、OpenAI DR 46.98、Perplexity DR 42.25；Perplexity 引文准确率 90.24、Gemini 有效引文 111.21；RACE 裁判与人类偏好一致率 PAR 71.33，专家互一致 68.44[^S39] | 仅 100 题、绑定 2025 年参考报告版本；自动评估非充分 |
| FinanceBench | 10,231 题（含答案+证据串），公开 150 例；16 配置、人工复核 2,400 份[^S38] | GPT-4-Turbo+检索 81% 答错或拒答；人工正确性判定[^S38] | 静态金标在滚动财报语料上失效 |
| DocFinQA | Kensho，v3 7,437 题/801 SEC 文件，平均 123,453 词（论文自述为 FinQA 687 词的 175 倍）[^S28] | 检索准确率、可执行 Python 程序答案准确率；长文检索与问答显著退化[^S28] | v1 为 7,621 题/1,236 文档，引用须注明版本 |
| ALCE | EMNLP 2023，引文召回/精确率以 NLI 判定，与人工判断相关（召回 κ=0.698、精确率 κ=0.525）[^S36] | 闭卷生成+事后补引 26.7% vs 条件于检索段落生成 73.6%[^S36] | 通用问答域，非投研专属 |
| 结构切分（Yepes 等） | FinanceBench 141 题/80 文档；元素级切分与聚合[^S29] | 页面准确率 84.40 vs 83.69；人工问答 53.19 vs 48.23；块数 62,529 vs 112,155[^S29] | 单一数据集与特定解析器（Chipper） |
| SourceCheckup | 医学域；本轮 PMC 返回 HHS 页，未复核全文[^S40] | 仅作「临床式」引文支持评估方法参照；**不引用具体百分比** | 域外参照；全文与数字未核实 |

**自建投研评估集（推断）**：每题冻结标注日，检索与评估共享时间参照[^S37]；任务分层为单文档事实抽取、跨文档数字口径对比、假设检验（先证成后证伪）、事件影响与尽调问答；每项记录输入、证据账本、输出、人工修改与签核。

**验收指标清单**：答案正确性（程序执行/人工）｜证据召回（Page Accuracy、Recall@k）｜引文召回与精确率（NLI）｜有效引文数与引用准确率｜忠实度与冲突保留率｜时点合规（时点漂移/过时率）｜ACL 违规率（目标 0）｜重复运行稳定性｜延迟与每次正确回答成本｜评估器与人工一致性（PAR/κ）。

**评估固有局限**：LLM 裁判受冗长度与顺序影响；时间冻结无法消除模型参数内的事后知识；滚动财报语料使金标快速失效[^S37][^S39]。

## 五、与 AlphaSense 的取舍及落地建议

| 维度 | AlphaSense 路径 | 自建/组合路径 | 何时选择 |
|---|---|---|---|
| 内容底座 | 自有授权内容库 + 内部连接器（500M+ 文档，厂商陈述）[^S01] | 客户自带授权连接器 + 公开监管文件 + 内部库 | 需要卖方研报/专家访谈/全球 filings 时采购内容；以内部研报与公开文件为主时自建 |
| 差异化投入 | 内容许可、句级引文、权限镜像、Agentic 工作流[^S07][^S12][^S45] | 证据层、授权前置检索、时点过滤、审计与人工签核 | 通用模型能力差异小于数据与证据工程差异时优先投后者 |
| 引文准确率 | 自报 98%，无独立复测[^S12] | 以逐句 NLI 校验 + 人工抽检建立自身基线 | 不把厂商自报值当作行业验收门槛 |
| 成本结构 | 五位数年费、报价制（S16）；套餐分 seat-based/usage-based，无公开单价（S47）[^S16][^S47] | 自建工程与模型调用成本 + 内容采购成本 | 按「每个通过 Gate 的有效研究产物成本」比较，而非单次调用价格 |

条件式落地建议（不预设实施次序）：

- **场景仅为低风险、只读、非对外发布的内部摘要**：通用 Deep Research + 基本权限控制可能够用，不必自建完整证据层；但仍应保留引文抽检与来源权限校验。
- **以内部研报与公开文件为主、预算有限**：自建证据层 + 权限感知检索 + 人工签核，优先保证「不编造、可回溯」，而不是盲目扩大覆盖面。
- **需要卖方研报、专家访谈或全球 filings**：采购授权内容作证据底座，在其上做行内引文、权限镜像与工作流集成；避免重复自建内容库，并对供应商的引文准确率做独立抽检。
- **输出进入估值、信号或排序**：按 SR 26-2 的风险为本思路建立模型清单、时点数据与前视偏差检验、持续监控[^S23]；仅做文本摘要而不产出定量估计时，可不负该指引下的全套模型验证，但仍受 FINRA/SEC 监督约束[^S22][^S21]。
- **面向零售或对外发布**：执行 MiFID II Art 36–37 的研究/营销传播分类、独立性标注与信息屏障[^S24][^S25]，以及 FINRA Rule 2210 与 SEC 反 AI washing 要求[^S22][^S21]；AI 生成内容不得绕过人工签核。
- **引入开放网页或第三方 Agent 输出**：网页与不可信内容只作补充证据，须经授权前置、域名白名单与间接提示注入防护[^S42]。

## 六、尚未解决与证据缺口

- AlphaSense 98% 引文准确率无独立复测；文档级去重算法、FINRA/SEC/MiFID II 逐条映射与通用审计日志留存期未知[^S12][^S13]。
- AlphaSense 官方页面存在数量冲突：broker 1,500+ vs 1,000+；专家访谈 300,000+ vs 约 185,000；Canalyst 模型 4,200+ vs 4,500+；本报告保留冲突，不把任一口径当作精确事实[^S01][^S05][^S09]。
- SR 26-2 对投顾/券商（非银行）的直接适用性未知；MiFID II 留痕期限与 EU AI Act Art 50 具体条文未逐条核对；SEC 命令 IA-6573/IA-6574 细节未解析[^S21][^S23]。
- SourceCheckup 全文本轮仍未能打开，具体百分比未复核；金融投研专属 HITL 实证、延迟与成本的一手基准数字、中文投研语料（公告/研报/电话会纪要）的公开基准与专门监管要求未核实；中国仅作对比注记[^S27][^S40]。
- 本报告不含具体证券投资建议；所有监管映射为技术设计推断，正式合规判断需法务/合规部门确认。

## 参考来源

脚注定义对应 `runs/2026-12-28/source-index.md` 中的稳定来源 ID。

[^S01]: AlphaSense, "What is AlphaSense?"，页面标注 Last updated 2026-11-25，https://www.alpha-sense.com/resources/product-articles/what-is-alphasense/ （厂商陈述）。访问日期：2026-12-28。
[^S02]: AlphaSense Help, "AMR Consumption"，页面标注 1 year ago Updated，https://help.alpha-sense.com/en/articles/8510222-amr-consumption （旧 URL 解析到新帮助中心文章）。访问日期：2026-12-28。
[^S03]: AlphaSense Help, "Broker Research in AlphaSense"，页面标注 2 months ago Updated，https://help.alpha-sense.com/hc/en-us/articles/41944201012115-Broker-Research-in-AlphaSense 。访问日期：2026-12-28。
[^S04]: AlphaSense, "Market Intelligence Platform"，https://www.alpha-sense.com/solutions/market-intelligence-platform/ 。访问日期：2026-12-28。
[^S05]: AlphaSense Help, "Get Instant Insights and Save Time with Smart Summaries"，页面标注 1 year ago Updated，https://help.alpha-sense.com/hc/en-us/articles/41669307479443-Get-Instant-Insights-and-Save-Time-with-Smart-Summaries 。访问日期：2026-12-28。
[^S06]: AlphaSense Help, "Company Profiles"，页面标注 3 months ago Updated，https://help.alpha-sense.com/hc/en-us/articles/42623871994131 。访问日期：2026-12-28。
[^S07]: Chris Ackerson (AlphaSense), "Introducing Deep Research in AlphaSense"，2025-06-13，https://www.alpha-sense.com/resources/product-articles/introducing-deep-research-in-alphasense 。访问日期：2026-12-28。
[^S08]: AlphaSense Help, "Deep Research: Conduct In-Depth, Multi-Step Research, Autonomously"，页面标注 1 month ago Updated，https://help.alpha-sense.com/hc/en-us/articles/42391092171795-Deep-Research-Conduct-In-Depth-Multi-Step-Research-Autonomously 。访问日期：2026-12-28。
[^S09]: AlphaSense, "Deep Research for Users"，https://www.alpha-sense.com/deep-research-for-users （FAQ 经 r.jina.ai 文本代理核对）。访问日期：2026-12-28。
[^S10]: AlphaSense, "AlphaSense Introduces SuperAnalyst"，2026-06-03，https://www.alpha-sense.com/press/alphasense-introduces-superanalyst-the-always-on-ai-execution-layer-for-decision-grade-intelligence 。访问日期：2026-12-28。
[^S11]: Daniel Campos (AlphaSense), "The Month Our Users Stopped Searching"，2026-09-30，https://www.alpha-sense.com/resources/technical-articles/month-our-users-stopped-searching/ 。访问日期：2026-12-28。
[^S12]: AlphaSense, "Generative AI Security"，https://www.alpha-sense.com/security/generative-ai-security/ 。访问日期：2026-12-28。
[^S13]: AlphaSense, "Security"，https://www.alpha-sense.com/security/ （FAQ 经 r.jina.ai 文本代理核对）。访问日期：2026-12-28。
[^S14]: AlphaSense, "AlphaSense Announces $700M Revolving Credit Facility From Leading Global Investment Banks"，2026-12-03，https://www.alpha-sense.com/press/alphasense-announces-usd700m-revolving-credit-facility-from-leading-global-investment-banks 。访问日期：2026-12-28。
[^S15]: AlphaSense 转载 Forrester Wave: Market And Competitive Intelligence Platforms, Q3 2026，2026-08-27，https://www.alpha-sense.com/press/alphasense-named-the-only-leader-in-market-and-competitive-intelligence-platforms/ 。访问日期：2026-12-28。
[^S16]: shouldiuse.io, "Should I Use It: AlphaSense"，2026-10-02，https://shouldiuse.io/r/alphasense 。访问日期：2026-12-28。
[^S17]: Chris Ackerson (AlphaSense), "Beyond RAG: How Dynamic Context Management Solves the Token Budget Problem at Enterprise Scale"，2026-07-07，https://www.alpha-sense.com/resources/product-articles/dynamic-context-management 。访问日期：2026-12-28。
[^S18]: CFA Institute, "Creating Value from Big Data in the Investment Management Process: A Workflow Analysis"，2025-01（调查 2024-02-14 至 2024-03-01），https://rpc.cfainstitute.org/sites/default/files/docs/research-reports/creating-value-from-big-data_online.pdf 。访问日期：2026-12-28。
[^S19]: BlackRock, "How AI is transforming investing"，2024-07-29，https://www.blackrock.com/institutions/en-apac/insights/thought-leadership/ai-investing 。访问日期：2026-12-28。
[^S20]: Morgan Stanley, "Morgan Stanley Research Announces AskResearchGPT"，2024-10-23，https://www.morganstanley.com/press-releases/morgan-stanley-research-announces-askresearchgpt 。访问日期：2026-12-28。
[^S21]: SEC, "SEC Charges Two Investment Advisers with Making False and Misleading Statements About Their Use of Artificial Intelligence"，Press Release 2024-36，2024-03-18，https://www.sec.gov/newsroom/press-releases/2024-36 ；命令 IA-6573、IA-6574（命令 PDF 本轮未解析）。访问日期：2026-12-28。
[^S22]: FINRA, Regulatory Notice 24-09, "FINRA Reminds Members of Regulatory Obligations When Using Generative Artificial Intelligence and Large Language Models"，2024-06-27，https://www.finra.org/rules-guidance/notices/24-09 。访问日期：2026-12-28。
[^S23]: Federal Reserve, "SR 26-2: Revised Guidance on Model Risk Management"，2026-04-17，https://www.federalreserve.gov/supervisionreg/srletters/SR2602.htm 。访问日期：2026-12-28。
[^S24]: Commission Delegated Regulation (EU) 2017/565, Article 36，https://www.legislation.gov.uk/eur/2017/565/article/36/adopted?view=plain 。访问日期：2026-12-28。
[^S25]: Commission Delegated Regulation (EU) 2017/565, Article 37，https://www.legislation.gov.uk/eur/2017/565/article/37/adopted?view=plain 。访问日期：2026-12-28。
[^S26]: European Commission AI Act Service Desk, "When does the AI Act go into effect? What is its timeline for implementation?"，https://ai-act-service-desk.ec.europa.eu/en/ai-act/faq/when-does-ai-act-go-effect-what-its-timeline-implementation 。访问日期：2026-12-28。
[^S27]: 国家网信办等七部门，《生成式人工智能服务管理暂行办法》（第 15 号令），2023-07-13 公布、2023-08-15 施行，https://www.cac.gov.cn/2023-07/13/c_1690898327029107.htm 。访问日期：2026-12-28。
[^S28]: Reddy 等 (Kensho), "DocFinQA: A Long-Context Financial Reasoning Dataset"，arXiv:2401.06915v3，2024-01，https://arxiv.org/html/2401.06915v3 。访问日期：2026-12-28。
[^S29]: Yepes 等, "Financial Report Chunking for Effective RAG"，arXiv:2402.05131v3，2024-03-16，https://arxiv.org/html/2402.05131v3 。访问日期：2026-12-28。
[^S30]: Namboothiri, "Authorization-First Retrieval: Enforcing Least Privilege in Multi-Agent RAG Systems"，TrustNLP 2026，https://aclanthology.org/2026.trustnlp-main.15/ （摘要级复核）。访问日期：2026-12-28。
[^S31]: Verma 等 (Amazon), "Safe and Sufficient Caching: Validated Evidence Reuse for Production Retrieval-Augmented Generation"，EMNLP 2026 Industry，https://aclanthology.org/2026.emnlp-industry.75/ （摘要级复核）。访问日期：2026-12-28。
[^S32]: Ge 等, "TrustRAG: Metadata-Governed RAG for Compliance-Oriented Question Answering"，EMNLP 2026，https://aclanthology.org/2026.emnlp-main.1533/ （摘要级复核）。访问日期：2026-12-28。
[^S33]: Wu 等, "When Knowledge Is Not Free: Cost-Aware Evidence Selection in Retrieval-Augmented Generation"，Findings EMNLP 2026，https://aclanthology.org/2026.findings-emnlp.413/ （摘要级复核）。访问日期：2026-12-28。
[^S34]: Zhang 等, "Deep Research: A Survey of Autonomous Research Agents"，arXiv:2508.12752，2025-08-18，https://arxiv.org/abs/2508.12752 。访问日期：2026-12-28。
[^S35]: Li 等, "Reinforcement Learning Foundations for Deep Research Systems: A Survey"，arXiv:2509.06733v2，2025-11-05，https://arxiv.org/abs/2509.06733 。访问日期：2026-12-28。
[^S36]: Gao 等, "Enabling Large Language Models to Generate Text with Citations (ALCE)"，EMNLP 2023，https://aclanthology.org/2023.emnlp-main.398/ （arXiv HTML 复核）。访问日期：2026-12-28。
[^S37]: Kensho, "Beyond Static Benchmarks: How Kensho Evaluates AI Retrieval for Financial Data"，2026-10-06，https://kensho.com/news/beyond-static-benchmarks-kensho-evaluates-ai-retrieval-financial-data 。访问日期：2026-12-28。
[^S38]: Islam 等, "FinanceBench: A New Benchmark for Financial Question Answering"，arXiv:2311.11944，2023-11-20，https://arxiv.org/abs/2311.11944 。访问日期：2026-12-28。
[^S39]: Du 等, "DeepResearch Bench: A Comprehensive Benchmark for Deep Research Agents"，2025-06-13，https://deepresearch-bench.github.io 。访问日期：2026-12-28。
[^S40]: "SourceCheckup"，PMC12003634，2025，https://pmc.ncbi.nlm.nih.gov/articles/PMC12003634/ （本轮返回 HHS 页，未复核全文）。访问日期：2026-12-28。
[^S41]: Wu 等 (Bloomberg), "BloombergGPT: A Large Language Model for Finance"，arXiv:2303.17564v3，2023-12-21，https://arxiv.org/abs/2303.17564 。访问日期：2026-12-28。
[^S42]: Greshake 等, "Not what you've signed up for: Compromising Real-World LLM-Integrated Applications with Indirect Prompt Injection"，arXiv:2302.12173v2，2023-05-05，https://arxiv.org/abs/2302.12173 。访问日期：2026-12-28。
[^S43]: OpenAI, "Hebbia 借助 GPT-6 Astra 提升金融研究表现"，2026-11-20，https://openai.com/zh-Hans-CN/business/customer-stories/hebbia 。访问日期：2026-12-28。
[^S44]: Perplexity, "Introducing finance search in the Agent API"，2026-05-06，https://www.perplexity.ai/hub/blog/introducing-finance-search-in-the-agent-api 。访问日期：2026-12-28。
[^S45]: Sydney Johnson (AlphaSense), "Introducing Due Diligence Workspace: Automate Diligence from Initial Evaluation to Decision"，2026-05-26，https://www.alpha-sense.com/resources/product-articles/due-diligence-workspace/ 。访问日期：2026-12-28。
[^S46]: AlphaSense, "AlphaSense Announces Native Integration with SS&C Intralinks"，2026-06-11，https://www.alpha-sense.com/resources/product-articles/alphasense-intralinks-partnership/ 。访问日期：2026-12-28。
[^S47]: AlphaSense, "Pricing"，https://www.alpha-sense.com/pricing/ 。访问日期：2026-12-28。
[^S48]: AlphaSense, "Trust Center"，https://trust.alpha-sense.com/ 。访问日期：2026-12-28。
