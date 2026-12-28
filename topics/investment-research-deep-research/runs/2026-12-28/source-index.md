# 来源索引（重跑）：投研 Deep Research 系统设计

> 历史归档审计（2026-12-28）：当前仓库中未找到本索引所列来源对应的完整原始网页/API 内容及完整搜索响应文件。此索引目前是来源元数据和定位记录，不等同于原始内容归档；状态为 `missing_legacy`。不得把 URL、摘要或定位当作已保存原文。历史响应无法从当前仓库恢复，后续重新访问须作为新的捕获记录保存，不能冒充历史快照。

- 运行：`2026-12-28`；访问日期：2026-12-28（除特别注明）。
- 稳定来源 ID 与 `report.md` 脚注一致。来源类型不是可信度排名。
- 状态图例：
  - **已复核（页面）**：本轮直接打开页面并核对相关段落；
  - **已复核（摘要/HTML）**：本轮打开 ACL Anthology 摘要页或 arXiv HTML，未解析 PDF 全文；
  - **已复核（文本代理）**：页面 FAQ 为折叠/脚本渲染，经 r.jina.ai 文本代理核对；
  - **未复核**：本轮未重新打开，沿用上一轮记录并标注；
  - **受限**：本轮访问失败或返回非目标页面。
- 状态可在枚举后以括号注明复核范围（如“已复核（摘要；PDF 未解析）”）。

| ID | 标题 / 发布者 | 类型 | 日期 / 版本 | URL | 方向 | 本轮状态 | 定位与注意事项 |
|---|---|---|---|---|---|---|---|
| S01 | What is AlphaSense? / AlphaSense | 厂商陈述 | 页面标注 Last updated 2026-11-25 | https://www.alpha-sense.com/resources/product-articles/what-is-alphasense/ | alphasense | 已复核（页面） | 500M+ 文档、90,000+ 新闻源、1,500+ broker、300,000+ 专家访谈、27,000+ 公司基本面、4,200+ Canalyst 模型、约 100 万笔 M&A、2.6M+ 私营公司员工数据、28 连接器；同页 Canalyst 另有 4,500+ 表述；专家访谈数与其他帮助页冲突 |
| S02 | AMR Consumption / AlphaSense Help | 厂商帮助文档 | 页面标注 1 year ago Updated | https://help.alpha-sense.com/en/articles/8510222-amr-consumption | alphasense | 已复核（页面） | 旧 URL 可解析到新帮助中心文章；AMR 延迟 typically 0-7 days；按阅读页数扣额度、24 小时规则 |
| S03 | Broker Research in AlphaSense / AlphaSense Help | 厂商帮助文档 | 页面标注 2 months ago Updated | https://help.alpha-sense.com/hc/en-us/articles/41944201012115-Broker-Research-in-AlphaSense | alphasense | 已复核（页面） | 标题称 over 1,500 research providers；按账户 entitlement 开通；下载不支持 API；Smart Search 跨券商归一化 |
| S04 | Market Intelligence Platform / AlphaSense | 厂商陈述 | 在网 | https://www.alpha-sense.com/solutions/market-intelligence-platform/ | alphasense | 已复核（页面） | Smart Synonyms、Smart Summaries、Generative Grid、Sentiment、Dashboards/Alerts；未见 Company Profiles 专节 |
| S05 | Get Instant Insights and Save Time with Smart Summaries / AlphaSense Help | 厂商帮助文档 | 页面标注 1 year ago Updated | https://help.alpha-sense.com/hc/en-us/articles/41669307479443-Get-Instant-Insights-and-Save-Time-with-Smart-Summaries | alphasense | 已复核（页面） | Search 场景每类内容取 top 100 文档；摘要可见性与原文片段权限分离；页面称 nearly 185,000 expert call transcripts，与 S01/S09 的 300,000+ 冲突 |
| S06 | Company Profiles / AlphaSense Help | 厂商帮助文档 | 页面标注 3 months ago Updated | https://help.alpha-sense.com/hc/en-us/articles/42623871994131 | alphasense | 已复核（页面） | 聚合财务、文档、专家关系与约访；含 Workflow Agents 等 |
| S07 | Introducing Deep Research in AlphaSense / Chris Ackerson, AlphaSense | 厂商陈述 | 2025-06-13 | https://www.alpha-sense.com/resources/product-articles/introducing-deep-research-in-alphasense | alphasense | 已复核（页面） | 五步流程；10–30 分钟；行内细粒度引文；企业客户可纳入内部库 |
| S08 | Deep Research: Conduct In-Depth, Multi-Step Research, Autonomously / AlphaSense Help | 厂商帮助文档 | 页面标注 1 month ago Updated（约 2026-11） | https://help.alpha-sense.com/hc/en-us/articles/42391092171795-Deep-Research-Conduct-In-Depth-Multi-Step-Research-Autonomously | alphasense | 已复核（页面） | 50–100 次检索、100+ 来源、5–30 分钟、并发 3；Web Search 由 Exa.ai/Parallel.ai 承担 |
| S09 | Deep Research for Users / AlphaSense | 厂商陈述 | 在网，无日期 | https://www.alpha-sense.com/deep-research-for-users | alphasense | 已复核（文本代理） | 页面 FAQ 写 broker research 来自 1,000+ sell-side and independent firms，与 S01/S03 的 1,500+ 冲突；句级引文、permission mirroring、reasoning 透明 |
| S10 | AlphaSense Introduces SuperAnalyst / AlphaSense | 厂商新闻稿 | 2026-06-03 | https://www.alpha-sense.com/press/alphasense-introduces-superanalyst-the-always-on-ai-execution-layer-for-decision-grade-intelligence | alphasense | 已复核（页面） | 常驻 agent、以原生用户身份调用搜索/财务数据/模型/专家约访、24/7 监控；早期开放；未提 7 个子 agent 或 Intralinks |
| S11 | The Month Our Users Stopped Searching / Daniel Campos, AlphaSense | 厂商技术文章 | 2026-09-30 | https://www.alpha-sense.com/resources/technical-articles/month-our-users-stopped-searching/ | alphasense | 已复核（页面） | Scheduled Agents 2026-02 上线；2026-09 agentic-action 占 19%；CEO 关于 10 步 95% 准确率引述 |
| S12 | Generative AI Security / AlphaSense | 厂商陈述 | 在网 | https://www.alpha-sense.com/security/generative-ai-security/ | alphasense | 已复核（页面） | 不训练客户数据、zero data retention、Bedrock private link、权限镜像、自报 98% citation accuracy；无独立复测 |
| S13 | Security / AlphaSense | 厂商陈述 | 在网 | https://www.alpha-sense.com/security/ | alphasense | 已复核（文本代理） | SOC 2 Type II、ISO/IEC 27001、GDPR、AES-256/TLS、每客户独立 S3 bucket（FAQ）、逻辑隔离、审计日志；MCP prompt 留存 10 天等留存说明 |
| S14 | AlphaSense Announces $700M Revolving Credit Facility / AlphaSense | 厂商新闻稿 | 2026-12-03 | https://www.alpha-sense.com/press/alphasense-announces-usd700m-revolving-credit-facility-from-leading-global-investment-banks | alphasense | 已复核（页面） | $700M+ ARR、>40% YoY、NRR >125%、8,000 企业客户、77% S&P 500、90% 最大投行、年化 token 94 万亿、agent 查询超人类 100:1；全部为公司陈述 |
| S15 | AlphaSense Named the Only Leader in Forrester Wave (Q3 2026) / AlphaSense 转载 | 独立机构结论（经厂商转载） | 2026-08-27 | https://www.alpha-sense.com/press/alphasense-named-the-only-leader-in-market-and-competitive-intelligence-platforms/ | alphasense | 已复核（页面） | 29 项中 14 项最高分；称最大差异为 vendor-owned content portfolio；提供受控免费副本，报告全文未直接公开 |
| S16 | Should I Use It: AlphaSense / shouldiuse.io | 独立汇总 | 2026-10-02 | https://shouldiuse.io/r/alphasense | alphasense | 已复核（页面+文本代理） | G2 4.6/5（398 条）、五位数年费、性价比 2/5；**页面不含** $18,375/$125,124 合同数字，也不含“结构化财务模型/数据集偏弱、高级内容额外付费”表述；页面仍写 6,500+ 客户、$600M+ ARR，已落后于 S14 |
| S17 | Beyond RAG: How Dynamic Context Management… / Chris Ackerson, AlphaSense | 厂商技术文章 | 2026-07-07 | https://www.alpha-sense.com/resources/product-articles/dynamic-context-management | architecture-evaluation | 已复核（页面） | 查询前实体/概念/关系丰富层、按需扩展上下文、查询条件化过滤、多模型路由 |
| S18 | Creating Value from Big Data in the Investment Management Process: A Workflow Analysis / CFA Institute | 行业调查 | 2025-01（调查 2024-02-14 至 2024-03-01） | https://rpc.cfainstitute.org/sites/default/files/docs/research-reports/creating-value-from-big-data_online.pdf | workflow-regulation | 已复核（文本代理解析 PDF） | 邀请 59,314 名会员，有效回答 104–569；GenAI 日用 49%、周用 42%；GenAI 主要用于业务开发（22%）与行业/公司分析（20%）；数据隐私（50%）、不可解释（46%）为主要治理关切；幻觉与 GIGO |
| S19 | How AI is transforming investing / BlackRock | 厂商自述 | 2024-07-29 | https://www.blackrock.com/institutions/en-apac/insights/thought-leadership/ai-investing | workflow-regulation | 已复核（页面） | 400,000+ 电话会、17,000+ 公司；2024Q1 500 场样本上通用 GPT 新版本预测准确率下降；human experts remain crucial |
| S20 | Morgan Stanley Research Announces AskResearchGPT / Morgan Stanley | 厂商自述 | 2024-10-23 | https://www.morganstanley.com/press-releases/morgan-stanley-research-announces-askresearchgpt | workflow-regulation | 已复核（页面） | 70,000+ 自有研报/年、引文超链接、一键导入邮件草稿由人工修改后发客户 |
| S21 | SEC Press Release 2024-36 / SEC（含命令 IA-6573、IA-6574） | 监管原文 | 2024-03-18 | https://www.sec.gov/newsroom/press-releases/2024-36 | workflow-regulation | 已复核（新闻稿；命令 PDF 未解析） | Delphia/Global Predictions AI washing；$225k/$175k；Marketing Rule；新闻稿未逐项列出 §206(4)-7/假设业绩细节 |
| S22 | Regulatory Notice 24-09 / FINRA | 监管原文 | 2024-06-27 | https://www.finra.org/rules-guidance/notices/24-09 | workflow-regulation | 已复核（页面） | 技术中立、第三方嵌入同样适用；Rule 3110 技术治理/模型风险/隐私完整/可靠准确；Rule 2210 对外沟通内容标准 |
| S23 | SR 26-2: Revised Guidance on Model Risk Management / Federal Reserve（联同 OCC、FDIC） | 监管原文 | 2026-04-17 | https://www.federalreserve.gov/supervisionreg/srletters/SR2602.htm | workflow-regulation | 已复核（页面） | 取代 SR 11-7 与 SR 21-8；对总资产 >$300 亿的受美联储监管银行组织最相关；风险为本 |
| S24 | Commission Delegated Regulation (EU) 2017/565 Art 36 | 法规原文 | 2016-04-25 | https://www.legislation.gov.uk/eur/2017/565/article/36/adopted?view=plain | workflow-regulation | 已复核（页面） | 投资研究定义、客观独立标注；不满足则按 Art 36(2) 标为营销传播 |
| S25 | Commission Delegated Regulation (EU) 2017/565 Art 37 | 法规原文 | 2016-04-25 | https://www.legislation.gov.uk/eur/2017/565/article/37/adopted?view=plain | workflow-regulation | 已复核（页面，首次 202 空响应后重试成功） | 冲突措施、物理/信息屏障、禁止发行人核事实 |
| S26 | When does the AI Act go into effect? / European Commission AI Act Service Desk | 官方说明 | 在网 | https://ai-act-service-desk.ec.europa.eu/en/ai-act/faq/when-does-ai-act-go-effect-what-its-timeline-implementation | workflow-regulation | 已复核（页面） | Art 50 与执法 2026-08-02；Annex III 高风险 2027-12-02；Annex I 2028-08-02 |
| S27 | 《生成式人工智能服务管理暂行办法》/ 网信办等七部门第 15 号令 | 法规原文 | 2023-07-13 公布，2023-08-15 施行 | https://www.cac.gov.cn/2023-07/13/c_1690898327029107.htm | workflow-regulation | 已复核（页面） | 第 2 条限于向境内公众提供服务；第 4、7、11、19 条等；仅作中国对比注记 |
| S28 | DocFinQA: A Long-Context Financial Reasoning Dataset / Kensho | 论文 | 2024-01（v3） | https://arxiv.org/html/2401.06915v3 | architecture-evaluation | 已复核（HTML） | 7,437 题/801 文件（v3）；平均 123,453 词（FinQA 687 词的 175 倍）；长文退化 |
| S29 | Financial Report Chunking for Effective RAG / Yepes 等 | 论文 | 2024-03-16（v3） | https://arxiv.org/html/2402.05131v3 | architecture-evaluation | 已复核（HTML） | 元素级切分与表格整块；Chipper Aggregation 页面准确率 84.40 vs 83.69、人工问答 53.19 vs 48.23、块数 62,529 vs 112,155 |
| S30 | Authorization-First Retrieval / Namboothiri, TrustNLP | 论文 | 2026-07 | https://aclanthology.org/2026.trustnlp-main.15/ | architecture-evaluation | 已复核（摘要；PDF 未解析） | 247 块/232 文档/431 基础查询（584 含探针）/12 角色；retrieve-then-filter 在 86.1% 查询暴露未授权上下文；答案泄露 41.3%/29.5% |
| S31 | Safe and Sufficient Caching / Verma 等, EMNLP Industry | 论文 | 2026-10 | https://aclanthology.org/2026.emnlp-industry.75/ | architecture-evaluation | 已复核（摘要；PDF 未解析） | 仅缓存证据块+版本哈希+ACL；延迟 -22%、检索成本 -34%、零无效复用 |
| S32 | TrustRAG: Metadata-Governed RAG / Ge 等, EMNLP | 论文 | 2026-10 | https://aclanthology.org/2026.emnlp-main.1533/ | architecture-evaluation | 已复核（摘要；PDF 未解析） | 元数据治理路由、确定性拒答、保留未消解冲突并进入冲突报告 |
| S33 | When Knowledge Is Not Free: Cost-Aware Evidence Selection in RAG / Wu 等, Findings EMNLP | 论文 | 2026-10 | https://aclanthology.org/2026.findings-emnlp.413/ | architecture-evaluation | 已复核（摘要；PDF 未解析） | 付费/授权来源分成本档位与预算约束；静态选择脆弱，agentic 选择模型/任务依赖强 |
| S34 | Deep Research: A Survey of Autonomous Research Agents / Zhang 等 | 综述 | 2025-08-18 | https://arxiv.org/abs/2508.12752 | architecture-evaluation | 已复核（摘要页） | 四阶段：planning、question developing、web exploration、report generation |
| S35 | Reinforcement Learning Foundations for Deep Research Systems / Li 等 | 综述 | 2025-09-08（v2 2025-11-05） | https://arxiv.org/abs/2509.06733 | architecture-evaluation | 已复核（摘要页） | Planner–Coordinator–Executors 分层；训练/多目标权衡；评估与基准 |
| S36 | Enabling Large Language Models to Generate Text with Citations (ALCE) / Gao 等, EMNLP | 论文 | 2023 | https://aclanthology.org/2023.emnlp-main.398/ | architecture-evaluation | 已复核（arXiv HTML；PDF 未解析） | ASQA：闭卷+PostCite 引文召回 26.7 vs 检索条件化 73.6；NLI 与人工 κ 召回 0.698/精确率 0.525 |
| S37 | Beyond Static Benchmarks: How Kensho Evaluates AI Retrieval for Financial Data / Kensho | 厂商技术文章 | 2026-10-06 | https://kensho.com/news/beyond-static-benchmarks-kensho-evaluates-ai-retrieval-financial-data | architecture-evaluation | 已复核（页面） | 时间冻结评估、五类评估面（块内容/元数据/身份一致性/轨迹/答案）、LLM 裁判偏差与局限 |
| S38 | FinanceBench / Islam 等 | 基准论文 | 2023-11-20 | https://arxiv.org/abs/2311.11944 | architecture-evaluation | 已复核（摘要页） | 10,231 题，公开 150 例；16 配置、人工复核 2,400；GPT-4-Turbo+检索 81% 答错或拒答 |
| S39 | DeepResearch Bench / Du 等 | 基准 | 2025-06-13 | https://deepresearch-bench.github.io | architecture-evaluation | 已复核（页面） | 100 博士级任务/22 领域，中英各 50；RACE+FACT；Gemini-2.5-Pro DR 48.88、OpenAI DR 46.98、Perplexity DR 42.25；PAR 71.33 vs 专家互一致 68.44 |
| S40 | SourceCheckup / PMC12003634 | 论文（医学域） | 2025 | https://pmc.ncbi.nlm.nih.gov/articles/PMC12003634/ | architecture-evaluation | 受限（返回 HHS 披露页） | 本轮仍未打开全文；800 题/约 58,000 语句-来源对仅见二次来源；不采信具体百分比为已核实事实 |
| S41 | BloombergGPT / Wu 等 | 论文 | 2023-03-30（v3 2023-12-21） | https://arxiv.org/abs/2303.17564 | architecture-evaluation | 已复核（摘要页） | 500 亿参数；363B 金融 token + 345B 通用 token；金融 NLP 模型，非 Deep Research Agent |
| S42 | Not what you've signed up for / Greshake 等 | 论文 | 2023-02-23（v2 2023-05-05） | https://arxiv.org/abs/2302.12173 | architecture-evaluation | 已复核（摘要页） | 间接提示注入：检索内容可被当作指令；数据与指令边界模糊 |
| S43 | Hebbia customer story / OpenAI | 厂商客户案例 | 2026-11-20 | https://openai.com/zh-Hans-CN/business/customer-stories/hebbia | architecture-evaluation | 已复核（页面） | Matrix 多智能体/矩阵编排；GPT-6 Astra 测试称引用相关性 99.5%、演示要求满足率 97.9%（厂商测试，未经独立复核） |
| S44 | Introducing finance search in the Agent API / Perplexity | 厂商陈述 | 2026-05-06 | https://www.perplexity.ai/hub/blog/introducing-finance-search-in-the-agent-api | architecture-evaluation | 已复核（页面） | 单次工具调用合并授权金融数据、实时行情与带引文网页；FinSearchComp T1 基准称准确率与单次正确回答成本占优 |
| S45 | Introducing Due Diligence Workspace / Sydney Johnson, AlphaSense | 厂商陈述 | 2026-05-26 | https://www.alpha-sense.com/resources/product-articles/due-diligence-workspace/ | alphasense | 已复核（页面） | 七个预置 agent（seven pre-built agents）；VDR/内部材料/AlphaSense 内容；IC-ready 输出 |
| S46 | AlphaSense Announces Native Integration with SS&C Intralinks / AlphaSense | 厂商新闻稿 | 2026-06-11 | https://www.alpha-sense.com/resources/product-articles/alphasense-intralinks-partnership/ | alphasense | 已复核（页面） | 原生 VDRPro 连接器；保留文件夹结构与文档级权限；与 Due Diligence Workspace 配合 |
| S47 | Pricing / AlphaSense | 厂商陈述 | 在网 | https://www.alpha-sense.com/pricing/ | alphasense | 已复核（页面） | Market Intelligence 与 Enterprise Suite；seat-based vs usage-based；无公开单价；Broker & Independent Research 写 1,500+ firms |
| S48 | Trust Center / AlphaSense | 厂商合规门户 | 在网 | https://trust.alpha-sense.com/ | alphasense | 已复核（页面） | ISO/IEC 27001:2022、SOC 2、SOC 2 Type 2 列表；详细报告需申请/受控 |

## 已排除或受限

- Rogo 对比页与 Agentic Index：未取得可复查的具体页面 URL，不纳入来源索引，也不作为结构性判断依据。
- Gartner 首个 CMI Magic Quadrant：仅见厂商转载，报告全文未公开，不作为独立证据。
- 第三方价格汇总中的具体合同金额（如 $18,375/$125,124）：本轮在 S16 与可访问的 Vendr 页面均未找到，Vendr 已重定向到通用 Vertice 页面；不作为已核实事实，报告删除具体金额。
- KNetwork 语义分块自测数字、READ 预印本准确率、FACTS Grounding 转引数字：未取得可复现原文，不采信为事实。
- DocFinQA 版本差异：v1 为 7,621 题/1,236 文档，v2/v3 为 7,437 题/801 文档；引用时注明版本。
- S05 的 185,000 专家访谈与 S01/S09 的 300,000+ 冲突：保留冲突，不择一作为精确事实。
- S16 的 6,500+ 客户、$600M+ ARR 与 S14 的 8,000 客户、$700M+ ARR 冲突：S16 更新滞后，采用带日期的 S14 口径并标注。
