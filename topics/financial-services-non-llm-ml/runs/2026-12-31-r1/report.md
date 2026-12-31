# LLM 时代金融服务中的非 LLM 机器学习与"LLM 生成小模型"实践

## 核心结论

- **核心决策仍以专用模型起步，但"树模型必胜"是过度简化。** 百万级企业破产预测的论文摘要称 XGBoost/CatBoost 在全部预测期优于 Llama-3.3-70B 与 TabPFN[^S02]，另一项跨期基准与二次摘要则记录了 TabPFN 在部分期限和指标上追平或反超树模型的结果[^S17][^S58]（转录未核验原文）；Booking.com 的自监督表格 Transformer 在反欺诈离线 AP 与线上 A/B 中超过重点调参的 GBDT[^S01]。选型先问标签怎么来、有没有随机控制组、跨期怎么校准，再决定模型家族（I01）。
- **"LLM 生成小模型"按三层拆开看，成熟度明显递减。** L1（生成特征、代码、流水线与受限候选编辑）已有可用工程形态，但必须配确定性验证器；L2（生成训练数据或标签）只在离线稀缺类补充和情景叙事上有局部价值；L3（直接生成权重或测试时自适应）仍停留在编译小程序的研究前沿，不进受监管生产候选（I02）[^S05][^S25][^S04][^S06][^S08]。
- **混合架构落地取决于延迟预算和责任分割，而不是精度叠加。** 在即时支付这类逐笔清结算且不可撤销的场景，复杂分析只能放到同步阻断路径之外；影响客户权益的授信、定价、理赔与拦截，不能把不可解释的 LLM 输出当作直接判定依据（I03）[^S14][^S50]。
- **监管把"生成者"和"生成物"分开了。** SR 26-2 脚注 4 把生成式与智能体 AI 排除在范围外，同时要求机构用既有治理原则为其设定控制；被生成出来投入使用的传统统计与非生成式 AI 小模型仍须完整走模型风险管理全周期（I04）[^S12][^S13]。
- **自动生成链路最容易在"看起来已完成尽调"处失效。** MLE-bench 官方列出竞赛本身的数据泄漏，2026 年高分读数与私有测试集反馈争议并存；198 条 LLM 生成交易策略的独立审计中仅 32/403 跑赢买入持有，48 次自测里有 3 次编造回测结果块（I05）[^S05][^S56][^S57][^S10]。
- **支付与保险给出两类不同的硬门槛。** 即时支付的决策预算被压到毫秒档（具体数值来自未核验行业口径），网络侧能力边界未知；保险定价以 GLM 为透明基线，可用重复切分和全局代理费率表容纳结构化复杂模型（I06）[^S48][^S50][^S43][^S44][^S45]。

## 1. 任务、决策影响与方法选择

先把"该用什么模型"放回具体任务和决策后果里。同样一个 GBDT，用在内部离线客群分析、用在贷后催收排序、用在直接拒贷，验证强度和可解释要求并不相同。下表的判断按三层决策影响给出：仅内部参考、内部运营决策、影响客户权益的决策。所有行都先过监管强制、可核验端到端 SLA 与审计留痕这三道硬门槛，再在精度、成本和解释强度之间取舍；不提供 1–5 分加权排名，因为公开材料里没有可追溯的成本数据支撑这类分数。

| 任务类别 | 仅内部参考 | 内部运营决策 | 影响客户权益的决策 | 主要证据（边界见下段与 I01/I03） |
|---|---|---|---|---|
| 信贷/违约评分 | 表格基础模型、结构化神经网络可做队列校准实验 | GBDT、线性/评分卡为主，自监督表格网络需控制组验证 | 线性/评分卡或 GBDT + 具体拒贷理由；LLM 只整理文本证据与解释草稿 | S02, S01, S17, S19, S14 |
| 反欺诈与实时支付 | 图模型、异常检测探索 | 规则 + 轻量树模型/压缩网络按端到端预算分层 | 同步阻断用可审计轻量模型，复杂分析与 LLM 走异步复核 | S49, S50, S54, S28, S29, S48 |
| 反洗钱与关联风险 | 异构图、时序图建模研究 | GNN 辅助线索排序与人工案调 | 人机协同定性，需留痕；公开独立金融基准缺失 | S22, S51, S52 |
| 保险定价与理赔 | 概率 GBDT、结构化神经网络对比实验 | GLM 基准 + 复杂模型 + 全局代理费率表 | 可落表的 GLM/EBM/代理费率表，通过重复切分与校准审查 | S43, S44, S45 |
| 时序预测与组合研究 | 专用深度网络、时序基础模型对比 | 低延迟场景优先轻量时序网络 | 不作为自主交易或定价决策依据 | S03, S23, S30 |
| LLM 生成建模流水线 | L1/L2 可用于特征、代码、合成稀缺样本 | L1 生成代码经 CI 与独立验证后上线 | 生成物按模型风险等级走完整 MRM，LLM 不签发验收 | S05, S25, S12 |

表里的时空与样本边界不能省。S02 的企业样本来自 Visegrád Group，S03 的收益预测面板是五只流动性好的美股[^S03]，S23 的数字资产面板来自 Solana[^S23]，S44 的保险结论来自 freMTPL2 上的 50 次重复切分；S49 的国内银行毫秒数属于机构自述，S51 的厂商案例只给调用规模、没有毫秒读数，S17 与 S28、S29 只核对到检索转录，这些材料均未做独立复现。把这类读数直接搬进另一家机构的审批链路，等于把样本选择偏差和发表偏误一起搬过来。

## 2. 综合分析：六条判断

### I01 标签机制决定胜负，模型家族只是第二位

GBDT 在表格金融数据上的优势有扎实依据，但结论要分模型、分口径写。S02 在超过一百万条企业记录上比较 Llama-3.3-70B、TabPFN 与树模型，论文摘要称 XGBoost 和 CatBoost 在所有预测期都更好，LLM 的概率估计不可靠；同一摘要也写明 TabPFN 在 ROC-AUC 上落后、在 F1 上有竞争力。S02 的二次摘要进一步提到，TabPFN 在最长五年期的 F1 略高于 XGBoost 和 CatBoost，Llama 只在第一折的较小子集上测试，仅含 37 至 57 家困境企业，切分未按时间严格分离且含有限前视变量[^S58]。另一项跨期基准 S17 的检索转录给出的方向相反：采用原型欠采样的 TabPFN 从 h=2 起在 F1 上超过最强梯度提升基线，ROC-AUC 在全部期限匹配或超过梯度提升；这些数字未核验原文[^S17]。S19 在 Lending Club 与 Freddie Mac 的跨期违约队列上发现，TabPFN-3 与 TabICLv2 在 softmax 温度 0.9 下低估违约，截距按 build 还是按 cohort 设定，以及 PSI 参考期选哪一批，各自能推翻一条预先登记的判定；在注册年龄设定下，两个基础模型的 AUC 随账龄下降并不比同上下文的 GBT 更快[^S19]。这些结果解释了为什么核心信用决策应当从专用模型基线开始，也解释了为什么不能只看一次随机切分的 ROC-AUC，更不能把"树模型在所有期限全胜"当成定论。S18 的媒体转述称 TabXLLM 零样本在 53 个新分类任务上平均准确率略高于 32-shot TabPFN，但没有严格时序切分与生产口径核验，只作背景线索[^S18]。

反例同样真实。S01 报告 Booking.com 用自监督预训练表格 Transformer 学全量未标注流量，再用随机控制组修正生产反欺诈系统造成的选择偏差，离线平均精度与线上 A/B 都超过重点调参的 GBDT。其优势来自标签机制而非架构名字：生产拦截改变了哪些流量会得到标签，自监督表示加上控制组比只用已标注样本更接近真实分布。S20 的 75k Lending Club 试验里 TabPFN-3.5 的 ROC-AUC 略胜 tuned LightGBM，但 20k 行推理慢约 17 倍[^S20]；S21 记载 TabPFN v2 在大表、高维和超过 10 类类别特征时退化[^S21]。规模边界与端到端成本因此必须和精度写在同一行。

保险定价给了一条折中路线。S43 在五个公开财险数据集上统一比较点预测与概率 GBDT，处理了风险暴露量和高基数类别变量，发现 LightGBM 与 XGBoostLSS 计算效率最好、CatBoost 在高基数类别变量下常有收益，而完全可解释的 EGBM 与黑箱方法竞争力接近。S44 在 freMTPL2 上用 50 次重复分层切分比较八种模型，重标定后 GBM 的 Tweedie deviance 最低、Gini 最高，EBM 与 Neural GA2M 紧随其后，三者相对 GLM 在 92% 至 96% 的切分里降低 deviance；但作者也发现 EBM 与 Neural GA2M 挑出的交互对受少数最大赔案牵动。决策含义很具体：先建立严格时间或队列验证下的专用模型基线，只有证明自监督或结构化网络在同样控制组、同样校准口径下稳定胜出，才替换现有模型。

### I02 生成小模型按三层拆开，价值集中在 L1

用户问的"LLM 快速训练一个小模型然后使用，类似 code mode，但产出是模型"，在现有证据里对应三种差别很大的做法。L1 是让 LLM 产出特征思路、训练与部署代码、AutoML 搜索候选或受约束的策略编辑，统计学习与验收仍在确定性程序里完成。L2 是让 LLM 生成训练数据、标签或情景，再拿来训练小模型。L3 是直接产出权重或测试时自适应参数。蒸馏虽然常被一起讨论，它是把已有教师压缩成学生的手段，不属于"生成新模型"。

L1 的证据最厚也最矛盾。S05 的 MLE-bench 论文（2024-10 口径）在 75 个 Kaggle 竞赛上测得最佳组合 AIDE + o1-preview 只在 16.9% 的竞赛达到至少铜牌水平[^S05]；官方仓库的检索转录还列出多起竞赛本身的数据泄漏，例如 `random-acts-of-pizza` 的字段直接泄漏结果，这部分未核对仓库原文。到 2026 年，排行榜转录显示前列读数已升到 60% 以上[^S55]，但同期出现 Disarray 提交 77.78 分并涉嫌利用私有测试集反馈的争议，官方于 2026-03-23 增设 No Private LB 清洁赛道[^S56][^S57]。这些 2026 数字都只核对到转录、未核验原文，也不能与 2024 年的论文口径直接相比；高分与泄漏争议并存，本身说明评测口径决定结论。S24 的 DataSciBench 报告 API 模型优于开源模型，S25 对 AutoKaggle 的独立评审则给出 weak_reject，理由是评分归一化依赖单位、人类基线无效、算力不等价、单元测试停在表面。国内案例里，S49 的银行消费信贷项目把 DNN 信用评分、GNN 团伙反欺诈、XGBoost/LightGBM 集成与 AutoML 特征组合放在同一模型平台，称单次评分平均不高于 20 毫秒、P99 不高于 50 毫秒；S52 转述的中信百信银行 AlphaMo 把特征挖掘和建模流程交给智能体。两者都属机构或媒体自述，没有公开时序切分与独立复现。

L2 有局部用途，但不能拿来生成客户风险标签。S04 的 EPIC 用平衡分组样本与唯一变量映射提示 LLM 生成类别平衡的合成表格数据，在六个真实数据集上改善 XGBoost、CatBoost、LightGBM 等分类器的表现。S27 用检索增强提示合成十万条伊斯坦布尔居民记录，加替代属性后称 AUC 提高约 1.3 个百分点，但数据本身是合成的，标签与真实违约的关系未经生产验证。S26 在 Kaggle 合成信用卡欺诈数据上发现 LLM 生成样本带有可识别的生成器指纹，会带来泄漏和偏差传播。压力情景生成是 L2 较合理的落点：S46 在 2420 个 G7 宏观情景上发现，严重度主要由提示词给定的区间继承，而不是模型自主校准，数值严重度与叙事严重度只是弱耦合；作者的结论是适合围绕已规定严重度路径做叙事和行业补充，不适合当自主校准器。S47 用确定性验证门把 schema 有效率从 78.4% 提到 92.6%，S53 要求所有数值结论由已注册定量模型产生[^S53]，两者都把 LLM 挡在计算之外。

L3 离受监管生产最远。S06 的独立复现复现了 MIT 的权重空间编程，结论是模型写出可用小网络这件事更像把事先设计好的程序编译进权重，而不是让模型学会一项统计任务；权重读取主要靠读输入层布局，数字分类只达 50%，低于简单分类器的 82%。S08 的 Spec2Weights 能对 LLM 按规格写出的 12/15 个小网络在规定输入域内做 float32 精确性认证，但任务与金融无关。S07 的立场论文主张把模型权重当作第一类生成模态，以对称性、平坦性与共享子空间解释权重空间的可生成性；同批检索转录还提到来源安全等障碍，属观点与转录而非金融实证[^S07]。三层的成熟度判据逐项核对后，L1 有可复现实现与独立评测但缺受监管验证留痕，L2 有代表工作与失效记录但生产留痕缺失，L3 缺金融代表工作，均标为未知。

### I03 混合架构的边界是延迟预算与责任分割

个体风险与团伙风险的混合做法在零售信贷反欺诈中已有清晰工程形态。S49 的实例把 DNN 评分、GNN 异构关系图、NLP 文本核验与树模型集成放在同一推理引擎，用预加载规避磁盘开销；S51 的腾讯天御与光大银行案例把个体欺诈引擎和团伙图引擎分成双引擎（个体用 GBDT 加深度学习、团伙用 GNN 关联图），并描述数据层、模型策略层与运营层三层结构。这些架构说明"专用模型 + 图 + 文本处理"可以并存，但机构自述里没有公开时序切分、误报口径或独立复现。S31 的开源示例用 XGBoost 批量打分、LLM 代理处理边界案例，再交给人工复核，属工程示例而非生产验证[^S31]。

小模型要靠压缩和部署形态换取低延迟，这一支有独立线索但证据强度不高。S28 的 LightFraud 用 CNN 加 LSTM 提取交易局部特征与序列模式，再经剪枝和量化在树莓派与 Jetson Nano 上做边缘实时欺诈实验[^S28]；S29 的文献综述比较流式推理架构后称，流内推理加蒸馏与 INT8 量化的端到端延迟明显低于基于 REST 的微服务基线，综合已发表基准的精度损失通常在 1 至 2 个百分点，PTQ 在无重训下常见 2 至 4 倍加速[^S29]。两套材料都只核对到检索转录，没有本机构可复现的端到端实测；蒸馏和量化在这里是压缩手段，与"LLM 生成新模型"是两件事，但都是回答用户"小模型能做什么"时不能漏掉的一支。

支付场景把时间预算压得更紧。S50 的行业分析称即时支付没有卡支付那种授权窗口，端到端 5 至 20 秒内留给欺诈决策的预算约 30 至 50 毫秒，并提出确定性规则低于 5 毫秒、轻量量化模型 15 至 20 毫秒、异步复杂分析 100 至 500 毫秒的三层结构；S54 的文献综述称设计良好的分布式 AI 可实现 20 毫秒以下的欺诈打分[^S54]。这些毫秒档全部来自未核验的行业分析与综述口径，只能作为待采集示例，不能当成硬门槛判定值。S48 的 FedNow FAQ 归档为动态页面空壳，转录提到多数支付数秒结算、超时时钟 20 秒，网络侧工具以限额、速度阈值、负面名单与报文签名为止；同批 SR-20 转录还记载 2026 年 4 月上线的 Network Intelligence API 与 FraudClassifier/ScamClassifier，均未核对原文。因此不能从 FAQ 清单推出网络侧只有这些工具，网络侧能力边界应标为未知。

责任分割比毫秒数更硬。S14 明确回答：当信贷决策基于复杂算法以至于无法准确指出拒贷具体原因时，ECOA 与 Regulation B 的特定理由告知义务照样适用，机构不能以算法复杂免责。S12 要求有效质疑、验证与持续监控。两者叠加，LLM 适合站在边界案例升级、非结构化证据整理与解释草拟的位置，不该成为影响客户权益的直接判定者。

### I04 监管把生成物和生成链路放在不同位置

美国模型风险监管在 2026 年换了一版原点。S12 的 SR 26-2（2026-04-17）取代 SR 11-7 与 SR 21-8，适用于传统统计、定量模型以及非生成式、非智能体 AI 模型，同时把生成式与智能体 AI 明确排除在范围外，并在脚注 4 写明机构仍应以既有治理原则决定这些未覆盖工具的控制措施。S11 的 SR 11-7 与 S13 的 FDIC FIL-22-2017 记录了此前框架及 FDIC 采纳过程[^S11][^S13]。SR 26-2 还明确最相关于美联储监管、资产超过 300 亿美元的机构，并按风险与规模裁剪，因此"照旧适用"不能理解成对所有机构施加同一套强度。

由此推出一个工程上容易搞错的分界：LLM 生成出来并投入授信、反欺诈或反洗钱的小模型，仍是模型清单里的模型，要按风险等级完成开发文档、独立验证、持续监控、结果分析与第三方产品验证；而生成它的 LLM 与 Agent 落在 SR 26-2 明文范围外，机构需要自补版本锁定、提示与数据留痕、权限隔离和变更审批。S14 的拒贷理由要求与模型是谁生成的无关；S16 的中国监管方案第 24、25 条要求人工智能安全应用分类分级、关键节点人工干预、模型全周期管理、防漂移、线上模型抗攻击评估、透明度与可解释性提升以及防止算法歧视。

欧盟一侧容易把延期误读成松绑。S15 的合并版页面援引 Article 113(c) 写明附件 III 高风险义务自 2027-12-02 适用、附件 I 自 2028-08-02 适用，S32 的政府译文交叉确认了这一时间表；S33 的符合性评估解读支撑附件 III 第 2 至 8 项以内部控制为主。S15 是第三方合并站页面而非欧盟官方公报精确文本，延期判断仍属二手解读；延期只动时间，质量体系、技术文档、自动日志与符合性评估并未撤销。至于自动生成模型由谁签字、怎样向监管解释生成过程，公开监管原文没有统一答案，这里标为未知而不作推断。

### I05 评测纪律是自动生成方案能否上线的前置条件

把公开评测里的失效摆在一起，会看到同一种结构：生成、评估、报告发生在同一条链路上，缺少独立验收。S05 官方列出多起竞赛数据泄漏，例如 `random-acts-of-pizza` 的字段直接泄漏结果；S25 对 AutoKaggle 的独立评审指出单元测试浅层、人类基线无效与算力不等价；S30 记录策略到代码系统的语义漂移、非确定性、前视偏差与审计日志缺失。S19 在违约队列上发现，温度和 PSI 基准选择会推翻预先登记的判定[^S19]。S26 的合成欺诈数据带生成器指纹。S10 的审计给了一个直白的例子：198 条 LLM 生成交易策略在 403 次沙箱审计中平均 Sharpe 为 −0.087，仅 32/403（7.9%）跑赢买入持有，低于对称随机策略的 13.3%；要求模型给自己做回测时，按论文表 4 的百分比换算，48 次输出里 27 次（56%）只是未执行的脚本，16 次（33%）加了教学阈值，5 次给出数字（2 次乐观预测、3 次编造结果块），原文强调没有一次给出真正计算出的数字。论文作者自查还抓出四次会得出自信但错误结论的测量陷阱，包括 Yahoo 的 EUR/USD 日线高低价延伸出收盘价造成的次日信息泄漏（作者随后改用券商数据）。该研究的样本是标普500、黄金与 EUR/USD 日线，属于指示性证据而非全市场定论。

落地护栏因此不复杂但必须硬执行：留出集按实体或时间分组并物理隔离在工作目录之外；特征带时间戳并与数据供应商交叉核验；每次自动生成后做代码差异审计和特征来源追溯；评估带正对照，证明检验本身能发现真实信号；涉及择时或策略时用暴露匹配零假设而非裸 Sharpe；验收结论由独立程序或独立验证岗给出，不允许生成方自证。S35 与 S36 的安全线索还提示[^S35][^S36]，网页、代码仓库与检索内容可能夹带间接提示注入，进入自动建模链路的外部资料一律按不可信数据处理，最小权限与沙箱执行是必需项；此处不复述其中的命令式文本。

### I06 支付与保险给出两类门槛，交换顺序不同

即时支付的约束来自资金不可逆。S48 转录提到 FedNow 多数支付几秒内结算、超时时钟 20 秒，网络侧以限额、速度阈值、负面名单与报文签名为主要工具，另有未核验的网络级风险提示 API 线索；S50 的行业分析把欺诈决策预算估在 30 至 50 毫秒并给出三层拆分，S54 的综述称分布式 AI 可做到 20 毫秒以下打分。机构侧能确定的是：在无法核验本机构端到端延迟与网络工具前，不能把生成式 LLM 放进同步阻断路径，复杂模型要么前置到认证与发送前，要么后置为异步告警。S49 的毫秒读数与 S51 的调用规模、指标数量叙述均属机构或厂商自述，另需实测。

保险定价的约束来自暴露量、零膨胀与可解释费率。S43 在五个公开数据集上说明概率 GBDT 如何把风险暴露量带入频次模型并输出整个分布，S44 用 50 次重复切分说明 GBM、EBM 与 Neural GA2M 相对 GLM 的稳定改进及交互选择的不稳定性，S45 进一步用全局代理模型把神经网络洞察翻成可以直接部署的技术费率表。两者对照的是同一条决策规则：先过硬门槛，再交换精度、成本与解释强度。支付侧示例中的毫秒数不构成任何机构的 SLA，保险侧公开基准的 deviance 改善也不等于本机构费率表能通过精算与合规审查。

## 3. "LLM 快速生成并训练小模型"：三层成熟度和做法

| 层 | 代表工作与来源 | 可复现实现 / 独立评测 / 受监管留痕 | 已知失效与边界 | 金融可用位置 |
|---|---|---|---|---|
| L1 生成特征、代码、流水线、受限候选编辑 | MLE-bench[^S05]、DataSciBench[^S24]、AutoKaggle 独立评审[^S25]、EVOQUANT[^S09]、MacroRisk-Agent[^S47]、好生活·秒贷[^S49] | 有 / 有 / 未知 | 竞赛数据泄漏、2026 榜单争议[^S56][^S57]、浅层单元测试、算力不等价、策略漂移[^S30] | 特征工程辅助、CI 生成代码、受限策略编辑、异常解释；须确定性验证器把关 |
| L2 生成训练数据、标签或情景 | EPIC[^S04]、合成伊斯坦布尔信贷数据[^S27]、压力情景生成[^S46]、生成器指纹研究[^S26] | 有 / 部分 / 未知 | 生成器指纹泄漏、合成标签未经真实违约验证、严重度由提示区间继承 | 离线稀有类补充、反事实情景叙事；不生成客户风险标签 |
| L3 生成权重或测试时自适应 | 权重空间编程复现[^S06]、权重空间立场论文[^S07]、Spec2Weights[^S08] | 有 / 有 / 未知 | 更像编译手写程序、数字分类弱于模板分类器、认证限规定输入域、非金融任务 | 暂不进入受监管生产候选 |

L1 里最可复用的模式是"提议与执行分离"。S09 的 EVOQUANT 让 LLM 诊断瓶颈并提交语义受控的候选编辑，是否接受由多阶段确定性验证决定；S47 把自然语言压力意图先转成 schema 约束参数对象，再交给模拟引擎；S53 要求数值结论必须来自注册模型并通过事前定义的测试。三者的共同点是把 LLM 的灵活性限制在接口之前，把数值和验收留给可复核程序。S09 报告的平均测试 Sharpe 从 −0.298 升到 0.538 属作者自述、仅覆盖 4 条 A 股与 3 条加密策略，不能与 S10 的独立审计放在一起当成同一口径的结论。

L2 的风险在于合成数据的"看起来真实"。EPIC 一类方法对类别不平衡确有帮助，但把 LLM 生成的替代属性直接当作客户信用证据时，标签与真实违约之间缺一层可验证的因果链；S27 的 AUC 增益建立在合成标签上，S26 的指纹泄漏又说明合成数据与生成器本身会留下可识别痕迹。S46 与 S47 在压力情景上的发现相对一致：让 LLM 提供叙事和行业线索，把严重度区间、宏观基线与组合损失映射写死在已注册的定量模型里，并用哈希与快照留住每次产物。

L3 目前更像程序合成的一个变体。若规则本身可以用普通代码写清，直接交付程序比写进网络权重更简单、也更容易审计；S08 的认证工作说明在特定输入域上可以证明权重行为，但金融风控的输入维度和分布漂移远超出这类认证目前能覆盖的范围。

## 4. 最佳实践与注意事项

**评测与数据口径。** 按时间和实体分组切分，留出集物理隔离；保留随机控制组或做拒绝推断校正；对标签成熟期长的信贷与保险按违约队列或事故年验证；所有生成实验记录模型版本、提示、种子、数据快照与代码差异；用正对照证明测试有检出力，用暴露匹配零假设检验策略择时。公开基准的结论只用来筛选候选，不直接替代本机构生产验证。

**工程与权限护栏。** 自动生成的代码在沙箱中执行，禁用不受控网络与写权限；外部检索、网页和仓库内容按不可信数据处理，输出须过模式校验与敏感信息脱敏；ML 与 LLM 之间设明确接口，LLM 不直接写生产特征表、不直接签发模型验收；对生成的模型制品做版本、哈希和血缘留痕，保持可回滚。

**治理清单：强制与建议分开。** 下表左列指向已核对的监管原文或明确义务，右列是工程实践建议，不冒充监管要求。

| 监管强制与明确义务（按辖区适用） | 工程实践建议（非监管强制） |
|---|---|
| 模型开发、独立验证、持续监控、结果分析与文档，含第三方/供应商模型（SR 26-2[^S12]；FIL-22-2017[^S13]） | 为每次 LLM 生成留存提示、模型版本、数据快照与代码差异 |
| 复杂算法拒贷仍须给出具体、准确理由（ECOA/Reg B，CFPB Circular 2022-03[^S14]） | 用规则或代理模型产出理由码，LLM 只草拟面向客户的文字并人工复核 |
| AI 安全应用分类分级、关键节点人工干预、模型全周期管理、防漂移与抗攻击评估、防算法歧视（NFRA 方案第 24、25 条[^S16]） | 对生成链路单独设权限边界、沙箱与输出模式校验 |
| 高风险 AI 系统的质量体系、文档、自动日志与符合性评估；附件 III 自 2027-12-02、附件 I 自 2028-08-02 适用（EU AI Act 合并版[^S15] 与政府译文[^S32]；附件 III 内部控制见[^S33]） | 在模型清单中给生成物与生成链路分别登记责任人，变更走审批 |

SR 26-2 脚注 4 把生成式与智能体 AI 排除在明文范围内，这不等于它们无需治理；同一脚注要求机构以既有治理原则设定控制。把"不在范围"写成"无要求"是这次研究里最需要避开的误读之一。

## 5. 未解决问题与证据缺口

第一，公开可核验的端到端延迟与成本数据不足。支付侧的 30 至 50 毫秒、机构案例的 20 毫秒与 P99 50 毫秒均属未核验的行业分析或机构自述，训练、推理、每决策成本与返工成本都没有可追溯口径，需要各机构在自己的特征管道和网络条件下实测。

第二，图与反洗钱的独立公开金融基准缺失。本轮图任务证据以机构自述、专利报道与厂商案例为主[^S22][^S51][^S52]，缺少统一时间切分与误报口径的第三方评测，不能据此断言 GNN 相对 GBDT 的稳定增益。计划中 C2 方向的异常检测与序列决策（交易执行、组合优化、深度强化学习）未做专门检索，结论保留为未知，不把未检索写成不支持。

第三，受监管环境下"LLM 生成—上线—验证"的完整留痕案例尚未在公开材料中出现。三层成熟度在"受监管场景验证留痕"一栏全部为未知，组织内部由谁对自动生成模型签字、如何向监管解释生成过程也没有统一公开答案。第四，S48（FedNow FAQ）与 S42（NFRA 答记者问）归档为动态页面空壳；S37 是同一 NFRA URL 的检索转录条目，与 S42 不算两个独立来源，正文只核对到转录；EU AI Act 生效日期来自第三方合并版与二手解读交叉确认，后续应补 EUR-Lex 官方文本。第五，S15 与 S32/S33 以外，2026 年 MLE-bench 排行榜与 Disarray 争议数字同样只核对到转录；I03 引用的 S28、S29 蒸馏压缩与低延迟结论也只到检索转录，均须保持未核验标注。

## 参考来源

[^S01]: Krutikov et al., *Challenging Gradient Boosted Decision Trees with Tabular Transformers for Fraud Detection at Booking.com*, arXiv:2405.13692, 2024-05-22. https://arxiv.org/abs/2405.13692 （已核对摘要页；L1）
[^S02]: *Are Foundation Models Useful for Bankruptcy Prediction?*, arXiv:2511.16375, 2025-11. https://arxiv.org/abs/2511.16375 （已核对摘要页；L1；Visegrád Group 企业样本）
[^S03]: *Pretrained Time-Series Foundation Models for Financial Return Forecasting*, arXiv:2606.27100, 2026-06. https://arxiv.org/abs/2606.27100 （已核对摘要页；L1）
[^S04]: Kim, Kim & Choo, *EPIC: Effective Prompting for Imbalanced-Class Data Synthesis*, arXiv:2404.12404, 2024-04. https://arxiv.org/abs/2404.12404 （已核对摘要页；L1）
[^S05]: Chan et al., *MLE-bench: Evaluating Machine Learning Agents on Machine Learning Engineering*, arXiv:2410.07095, 2024-10. https://arxiv.org/abs/2410.07095 （已核对摘要页；L1；2024-10 论文口径；竞赛泄漏清单来自官方仓库检索转录，未核原文）
[^S06]: *Replicating and Extending Weight-Space Programming*, arXiv:2611.21449, 2026-11. https://arxiv.org/abs/2611.21449 （已核对摘要页；L2 独立复现）
[^S07]: *Position: Weight Space Should Be a First-Class Generative AI Modality*, arXiv:2605.18632, 2026-05. https://arxiv.org/abs/2605.18632 （已核对摘要页；立场论文；来源安全等障碍来自检索转录，未核原文）
[^S08]: *Spec2Weights: Certifying Networks that a Language Model Writes from a Specification*, arXiv:2611.34711, 2026-11. https://arxiv.org/abs/2611.34711 （已核对摘要页；L1）
[^S09]: *EVOQUANT: Self-Evolving Verifier-Guided Strategy Optimization for Robust Quantitative Trading*, arXiv:2607.12455, 2026-07. https://arxiv.org/abs/2607.12455 （已核对摘要页；作者自述）
[^S10]: *Indistinguishable from Chance: Auditing LLM-Generated Trading Strategies Against Exposure-Matched Nulls*, Research Square, 2026. https://www.researchsquare.com/article/rs-11272412/latest.pdf （已核对 PDF 全文；L1）
[^S11]: Federal Reserve / OCC, *SR 11-7 Guidance on Model Risk Management*, 2011-04-04. https://www.federalreserve.gov/boarddocs/srletters/2011/sr1107.pdf （已核对 PDF；已被取代）
[^S12]: Federal Reserve / OCC / FDIC, *SR 26-2 Revised Guidance on Model Risk Management*, 2026-04-17. https://www.federalreserve.gov/supervisionreg/srletters/SR2602.pdf （已核对 PDF；L4）
[^S13]: FDIC, *FIL-22-2017 Adoption of Supervisory Guidance on Model Risk Management*, 2017-06-07. https://www.fdic.gov/news/financial-institution-letters/2017/fil17022.pdf （已核对 PDF；L4）
[^S14]: CFPB, *Consumer Financial Protection Circular 2022-03*, 2022. https://www.consumerfinance.gov/compliance/circulars/circular-2022-03-adverse-action-notification-requirements-in-connection-with-credit-decisions-based-on-complex-algorithms （已核对 HTML；L4）
[^S15]: EU Artificial Intelligence Act（第三方合并版）, *Article 16: Obligations of Providers of High-Risk AI Systems*. https://artificialintelligenceact.eu?p=2971/ （已核对 HTML；生效日经二手交叉确认）
[^S16]: 国家金融监督管理总局，《银行业保险业数字金融高质量发展实施方案》. https://www.nfra.gov.cn/chinese/OFFICE/PDF/1239741.pdf （已核对 PDF 第 24、25 条；L4）
[^S17]: *V4FinBench: Benchmarking Tabular Foundation Models, LLMs, and Standard Methods on Corporate Bankruptcy Prediction*, arXiv:2605.10896, 2026-05. https://arxiv.org/abs/2605.10896 （检索转录，数字未核验）
[^S18]: 网易转载，*零标注、零训练、零微调：TabXLLM 让大语言模型直接上手预测新表格*，2026. https://www.163.com/dy/article/LF8INB7G0511AQHO.html （媒体转述，L5，未见严格时序切分核验）
[^S19]: *Out of Time: Calibration and Stability of Tabular Foundation Models on Credit Default Vintages*, Zenodo, 2026. https://zenodo.org/records/23249719 （检索转录，数字未核验）
[^S20]: *Tabular Foundation Models for Credit Default at 75k and 700k Scale*, GitHub, 2026. https://github.com/selimsidan/tfm-credit-benchmark （检索转录，数字未核验）
[^S21]: *A Closer Look at TabPFN v2*, NeurIPS 2025. https://proceedings.neurips.cc/paper_files/paper/2025/file/c57b3718381cb2bf9c1ccd63377f2448-Paper-Conference.pdf （检索转录）
[^S22]: 腾讯新闻等，蚂蚁集团图计算与图学习反欺诈/反洗钱实践报道，2021–2025. https://news.qq.com/rain/a/20210928A05CUZ00 （机构自述/媒体，未独立核验）
[^S23]: *Time Series Forecasting based on Solana Digital Asset Dataset*, arXiv:2608.19521, 2026-08. https://arxiv.org/html/2608.19521 （检索转录）
[^S24]: *DataSciBench: An LLM Agent Benchmark for Data Science*, ACL 2026 Findings. https://aclanthology.org/2026.findings-acl.181 （检索转录，数字未核验）
[^S25]: DeepReview-Bench, *AutoKaggle 独立评审记录*. https://huggingface.co/datasets/cmwqfcmwqf/DeepReview-Bench （检索转录；L2 独立评测）
[^S26]: *Reading the Generator's Handwriting*, GitHub 研究项目. https://github.com/z5rcnws7bz-eng/reading-the-generators-handwriting-machine-learning-research-JaceE.Roman/ （检索转录；Kaggle 合成竞赛数据）
[^S27]: *Credit Risk Estimation with Non-Financial Features: Evidence from a Synthetic Istanbul Dataset*, arXiv:2512.12783, 2025-12. https://arxiv.org/pdf/2512.12783v1 （检索转录，数字未核验）
[^S28]: *LightFraud: a lightweight hybrid deep learning model for real time fraud detection on edge devices*, Discover Internet of Things (Springer), 2026-06. https://link.springer.com/article/10.1007/s43926-026-00346-2 （检索转录，数字与部署结果未核验）
[^S29]: Chaudhary, *Architectures for Low-Latency AI Inference on Streaming Enterprise Data*, Int. J. AI Data Science & ML, 2026-04. https://ijaidsml.org/index.php/ijaidsml/article/download/559/521 （文献综述检索转录，精度损失与加速比未核验）
[^S30]: *SYSTRADEBENCH: An Iterative Build-Test-Patch Benchmark for Strategy-to-Code Trading Systems*, arXiv:2604.04812, 2026-04. https://asi.cs.cityu.edu.hk/paper/ARXIV_arXiv.2604.04812.pdf （检索转录）
[^S31]: `coder-red/live-fraud-detection-agent`, GitHub, 2025. https://github.com/coder-red/live-fraud-detection-agent/ （开源工程示例转录，非生产验证）
[^S32]: 福建省商务厅，《欧盟AI法案落地节奏生变》与 euaiact.com 时间表，2026-07/08. https://swt.fujian.gov.cn/xxgk/jgzn/jgcs/dwmyc/gzdt_446/202608/t20260831_7206863.htm （二手解读，交叉确认）
[^S33]: EU AI Act Service Desk, *Article 43: Conformity assessment*. https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-43 （监管解读转录）
[^S35]: Promptfoo LM Security DB, *Prompt Injection Alignment Bypass*. https://www.promptfoo.dev/lm-security-db/vuln/prompt-injection-alignment-bypass-3863a8e2 （检索转录，未核对原文）
[^S36]: 国家计算机病毒应急处理中心等，《关于2026年人工智能大模型安全众测活动典型漏洞风险的通报》，2026-09-22. http://www.casx.gov.cn/content/2026-09/22/content_13690698.htm （检索转录，未核对原文）
[^S43]: Chevalier & Côté, *From point to probabilistic gradient boosting for claim frequency and severity prediction*, 2025-06-16. https://pmc.ncbi.nlm.nih.gov/articles/PMC12575580/ （已核对 HTML；L1）
[^S44]: Zhu & Wang, *Structured Neural Networks for Actuarial Pricing*, Risks, 2026-12-03. https://www.mdpi.com/2227-9091/14/12/291 （已核对 HTML；L1）
[^S45]: Holvoet, Antonio & Henckaerts, *Neural networks for insurance pricing with frequency and severity data*, arXiv:2310.12671, v4 2025-01-17. https://arxiv.org/abs/2310.12671 （已核对摘要页；L1）
[^S46]: Soleimani, *LLM-Generated Counterfactual Stress Scenarios for Portfolio Risk Simulation*, arXiv:2512.07867, 2025-11-26 (v2 2026-10-25). https://arxiv.org/abs/2512.07867 （已核对摘要页；L1）
[^S47]: Liu et al., *MacroRisk-agent*, Scientific Reports, 2026. https://www.nature.com/articles/s41598-026-73453-3 （已核对 HTML；作者明示概念验证）
[^S48]: Federal Reserve Banks, *Asked and answered: The FedNow Service*（JS 动态页空壳）. https://explore.fednow.org/explore-the-city?building=welcome-plaza&id=8&resource=67&resourceTitle=fednow-service-faqs&role=fi_sp-eu_spe （受限归档；内容依据 SR-20 转录，未核对原文）
[^S49]: 金融数字化发展网，《好生活·秒贷——数据驱动消费金融新引擎》. https://www.fddnet.cn/index.php?a=show&c=index&catid=378&id=58&m=content （已核对 HTML；机构自述，毫秒数未独立核验）
[^S50]: Finantrix, *Fraud and Dispute Management in Instant Payments (Zero-Auth Fraud)*. https://www.finantrix.com/in-focus/unbundling-of-money-next-gen-payment-rails/fraud-dispute-management-instant-payments （行业分析转录，毫秒档未核验）
[^S51]: 腾讯云开发者社区，《腾讯天御 × 光大银行：万亿级零售信贷反欺诈系统架构全解析》，2026. https://developer.cloud.tencent.com/article/2713401 （厂商案例转录）
[^S52]: 陈琦琦，《人工智能在商业银行风险管理领域的实践与展望》，《国际金融》2026 年第 5 期转载. https://mp.weixin.qq.com/s?__biz=MzA3ODYwNzA1NQ==&mid=2650055585&idx=1&sn=2bfe033eadebb9191e88fba262459e52 （期刊文章转录，机构读数未核验）
[^S53]: Kato, *AI Economist Agent*, arXiv:2606.20041, 2026-09-11. https://browse-export.arxiv.org/pdf/2606.20041 （检索转录）
[^S54]: Eddula, *Transforming Real-Time Transactions: Distributed AI, Fraud Detection, and Advanced Analytics*, 2026-01-24. https://pdfs.semanticscholar.org/c09b/4fd6a1b3ec707a6b522808c190b86984b377.pdf （文献综述转录，数字未核验）
[^S55]: MLE-bench 排行榜（2026 读数）. https://www.mlebench.com/ （检索转录，数字未核验）
[^S56]: 钛媒体，《AI打榜，打的是什么？》，2026-02-03. https://www.tmtpost.com/7949939.html （检索转录，数字未核验）
[^S57]: 百度百科，MLE-Bench（No Private LB 清洁赛道与 2026 分数记录），2026-03-23. https://baike.baidu.com/item/MLE-Bench/67624133 （二手条目转录，数字未核验）
[^S58]: Research Briefs, *Specialized AI models outperform broader ones at spotting company distress*. https://researchbriefs.org/articles/specialized-ai-models-outperform-broader-ones-at-spotting-company-distress （对 S02 的二次摘要；L5，数字与细节未独立核验）
