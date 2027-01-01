# 金融服务中非 LLM 机器学习的适用任务，以及 LLM 辅助生成小模型的可行性

> 资料范围截至 2026-12-31。本文回答两个问题：金融业务中哪些任务仍适合传统机器学习或专用深度学习；LLM 生成特征、训练代码、数据或小模型后再投入使用，现阶段有哪些可行做法和限制。

## 结论摘要

金融业务中仍有大量任务适合非 LLM 模型。信贷、反欺诈和保险定价主要使用结构化数据，评分卡、线性模型、GLM 和 GBDT 都应纳入基线比较。关系网络和事件序列信息足够丰富时，可以评估 GNN 或序列模型；市场预测、交易执行和组合优化则要分别看待，它们的数据、目标和验证方式不同，不能把某个实验的结果外推到另一个任务。

LLM 辅助生成小模型，目前更适合从建模代码和流水线入手：让模型提出特征、生成训练脚本和实验配置，再用固定程序执行训练与评估。生成合成数据可以用于受控的数据增强实验，但合成标签不能直接当成真实客户风险标签。直接生成模型权重仍属于研究探索，现有材料没有证明它适用于受监管金融决策。

公开材料只显示了几个具体问题：有自动化评测对数据、评分和测试设计提出质疑，但本轮相关评审原文未完整捕获；一项交易策略审计发现，模型被要求自测时会输出未执行脚本，也出现过编造结果块。它们不足以估计整个金融自动建模行业的失效率。对模型开发流程而言，保留可复跑的训练和评估记录、让关键结果能够独立复核，是基于这些个案提出的工程控制建议。

## 1. 金融业务中哪些任务适合非 LLM 方法

| 业务任务 | 可纳入比较的非 LLM 方法 | 公开材料目前支持到什么程度 | 主要评估问题 |
|---|---|---|---|
| 信贷评分与违约预测 | 评分卡、Logistic Regression、GLM、XGBoost、LightGBM、CatBoost；也可比较表格基础模型 | 树模型在部分企业违约与信用数据上表现较强；TabPFN 等表格基础模型在特定设置下也有竞争结果，现有研究并未形成一致排序 | 标签成熟期、拒绝推断、时间切分、概率校准、跨期稳定性 |
| 反欺诈 | 规则、GBDT、表格神经网络、商户序列模型、图模型、相似案例过滤 | 有 Booking.com 表格 Transformer 线上实验报告，也有树模型在公开信用卡数据集上表现较强的研究；序列和过滤方法出现针对具体任务的正向结果 | 极端类别不平衡、标签选择偏差、控制组、误报成本、时间切分 |
| 反洗钱与关系风险 | 实体解析、关系图谱、GNN、规则与调查工作台 | 机构案例展示了图模型的应用形态；独立、同口径的公开金融基准仍不足以判断其稳定增益 | 关系数据质量、实体解析、调查人员反馈、告警准确率 |
| 保险定价与理赔 | GLM、概率 GBDT、EBM、GA2M、结构化神经网络 | 公开财险数据上的研究比较了概率模型、可解释模型和神经网络；部分研究报告相对 GLM 的预测改进 | 暴露量、赔付频次与严重度、极端赔案、校准、费率解释 |
| 金融收益预测 | 统计基线、因子模型、专用时序网络、时间序列基础模型 | 公开研究覆盖的资产和市场有限，部分结果显示相对简单基线的增益有限或不稳定 | 样本外切分、低信噪比、幸存者偏差、交易成本 |
| 交易执行 | TWAP、VWAP、优化算法、深度强化学习 | DRL 在历史盘口回放和模拟器中有实验结果；距离跨市场、真实生产验证仍有差距 | 盘口深度、市场冲击、滑点、部分成交、手续费、延迟 |
| 组合优化 | 均值方差、等权、因子模型、强化学习 | DRL 研究有正向结果，也有含成本评测下未能稳定胜出的结果；实验之间的市场和回测口径差异较大 | 严格样本外、换手成本、市场状态变化、基准选择、过拟合 |

### 1.1 信贷评分与违约预测

信贷数据通常以客户、账户、还款行为和财务指标等结构化变量为主。评分卡、Logistic Regression、GLM 和 GBDT 都适合作为候选基线。它们可以输出可校准的风险估计，也较容易纳入现有特征、审批和模型监控流程；这并不意味着某一种模型在所有数据集上都占优。

企业破产预测研究 S02 报告 XGBoost 和 CatBoost 在其预测设置下优于 Llama-3.3-70B 与 TabPFN。后续 V4FinBench（S17）对不平衡感知微调后的 TabPFN 给出了不同结果，称其在较长期限的 F1 和 ROC-AUC 可匹配或超过梯度提升方法；S58 是同一研究团队相关论文的二次摘要，也报告了不同指标和预测期限下的差异。S02、S17、S58 使用同一 Visegrád Group 企业数据，作者团队重合，不能视为三次独立复现；S17 与 S58 对 TabPFN 的 ROC-AUC 口径还有未解决的差异。[^S02][^S17][^S58]

其他材料也需要按证据状态阅读。S19 的违约队列校准结果、S20 的 Lending Club 规模实验以及 S21 关于 TabPFN v2 适用规模的结论，目前在本轮来源记录中没有完成原文核验，适合作为后续验证线索，不宜拿其具体数字作为选型依据。[^S19][^S20][^S21]

因此，机构做信用模型选型时，应在自己的数据上同时比较评分卡/Logistic、GBDT 和适用的表格基础模型。训练与验证应按时间或违约队列切分，并单独检查概率校准和标签成熟期。涉及拒贷时，还必须遵守适用的拒贷理由告知要求，不能只报告一个风险分数。[^S14]

### 1.2 反欺诈与反洗钱

反欺诈中，模型表现会受到标签生成方式影响。Booking.com 的研究报告使用自监督表格 Transformer 学习未标注交易，再通过随机控制组处理生产拦截系统导致的标签选择偏差；论文摘要称其离线指标和线上 A/B 结果超过重点调参的 GBDT。该研究是单一平台场景，当前捕获材料主要是摘要页，不能直接推断银行或其他支付机构会获得同样收益。[^S01]

公开信用卡欺诈研究给出了不同方向的结果。S62 在 ULB 信用卡数据集上报告 CatBoost 的 AUPRC 高于所比较的深度表格模型；S63 对三个数据集的比较则显示模型表现会随数据集变化，在其中一个合成数据集上 CatBoost 的 F1 较低。S62 与 S63 的数据集 2、S73 使用同源 ULB 信用卡数据，不能当成三套独立数据上的复现。另需注意，S62 所在期刊的可信度应谨慎看待，实验也没有采用严格时间切分；它只是一项公开数据集上的比较，不能单独支撑生产选型。[^S62][^S63]

S73 还说明了为什么极端不平衡任务不能只报准确率。其测试集共有 56,961 笔，其中欺诈 98 笔、非欺诈 56,863 笔。按这个样本构成计算，全部预测为非欺诈的准确率约为 99.83%。所以该研究报告的 96.6% 准确率并不能证明模型识别欺诈的能力；需要结合欺诈召回、精确率、PR-AUC 和误报数量判断。[^S73]

序列模型和图模型适合在确有相应数据结构时纳入比较。Chopper 研究使用商户级支付序列 Transformer，摘要报告其在单机构样本外数据上相对 GBDT 基线改善 PR-AUC 和低误报率下的召回，但没有提供可外推到其他机构的线上 A/B 结果。SimGuard 是分类器后的相似案例过滤层，目标是减少告警误报；它的结果来自企业发票和公共欺诈数据，不应直接当作银行生产效果。[^S69][^S64]

BWGNN 研究从图频谱角度处理结构化数据异常，说明图方法有特定方法学价值，但这不是银行 AML 的独立实证。国内机构案例 S49 描述了 DNN、GNN 与 GBDT 的组合应用，属于机构案例材料，不能替代公开、独立的时序评估。[^S65][^S49]

对反洗钱而言，图模型更适合帮助发现实体之间的关系、团伙线索和异常关联，再交给调查人员核查。现有材料不足以给出 GNN 相对规则、实体解析或树模型的普遍效果结论。

### 1.3 保险定价与理赔

保险定价需要同时处理暴露量、出险频次和赔付严重度。GLM 仍是有解释价值的比较基准；概率 GBDT 可以直接建模赔付分布，EBM、GA2M 和结构化神经网络则提供了其他精度与可解释性取舍。

S43 在五个公开财险数据集上比较点预测和概率 GBDT，并处理风险暴露量与高基数类别变量。S44 在 freMTPL2 数据上进行 50 次重复切分，报告 GBM、EBM 和 Neural GA2M 在多数切分中降低了相对 GLM 的 Tweedie deviance；作者也指出，部分模型选择出的交互项会受到少数大额赔案影响。S45 研究了将神经网络预测转换成技术费率表的代理模型方法。[^S43][^S44][^S45]

这些结果足以支持把概率 GBDT、EBM 和结构化网络纳入精算模型候选比较，但不能直接证明它们在另一家保险机构的数据上会有相同改进。评估时应保留 GLM 基线，并检查暴露量处理、校准、极端赔案敏感性以及费率表的可解释性。

### 1.4 金融收益预测

金融收益预测的信噪比通常较低，时间序列模型在一个资产或一段市场区间上的结果不应直接外推。S03 研究覆盖五只流动性较好的美国股票，报告时间序列基础模型相对简单基线的增益有限；S23 使用 Solana 数字资产数据，适用范围与传统金融市场不同。[^S03][^S23]

因此，专用时序网络或时间序列基础模型可以作为具体预测任务的候选方法，但应与随机游走、因子模型和简单统计模型在相同样本外区间比较。现有资料不足以支持它们在金融收益预测上普遍优于传统方法。

### 1.5 交易执行

交易执行的目标是减少订单执行成本，状态信息可以包括盘口深度、库存、成交和市场冲击。这与预测资产未来收益不是同一任务。

RL-Exec 使用 BTC-USD 历史盘口数据和参数化暂时冲击模型，在单资产、仅卖出、单月样本外设置下比较 PPO 与 TWAP、盘口流动性加权 VWAP 代理策略，并报告了执行成本改善。S72 则在 ABIDES 多代理模拟器中测试 DQN 执行策略，结果只来自模拟环境。两项研究说明 DRL 可作为交易执行研究的候选方法，但还不能证明它在不同市场、不同订单规模和真实生产条件下稳定优于传统执行算法。[^S60][^S72]

### 1.6 组合优化

组合优化与交易执行不同：它要决定资产权重和组合风险暴露，结果很容易受到样本区间、换手成本和市场状态影响。

S70 在标普 500 面板上报告注意力与 Dirichlet 策略取得优于等权买入持有的结果，但正文主要结果使用单次时序切分；purged walk-forward 和因子回归只见作者声明，捕获的结果部分没有对应表格或系数。S71 报告行为偏好强化学习策略在加密货币主实验域中优于等权和 Markowitz，DJIA 是稳健性检验。[^S70][^S71]

反向材料包括 S61 的 DDQN 结果和 S66 的含成本 Walk-Forward 研究，它们报告 DRL 在高波动、手续费变化或跨市场状态下难以稳定胜出。不过这两项材料目前只有检索转录，没有完成原文核验。[^S61][^S66]

现有正反结果不足以支持 DRL 作为通用组合配置方法。若机构开展试验，需要在真实成本、严格样本外和多个市场状态下，与等权、因子和传统优化基线直接比较。

## 2. LLM 生成并训练小模型：三种技术路线

“LLM 生成小模型”需要按它实际生成的对象区分。生成训练代码、生成训练样本和直接生成权重，是三类不同工作，不能混为一谈。

| 路线 | LLM 生成的对象 | 后续训练方式 | 当前证据与适用位置 |
|---|---|---|---|
| L1：建模工程生成 | 特征候选、数据处理脚本、训练代码、实验配置、部署代码 | 常规 ML 框架执行训练；由测试程序和验证人员检查结果 | 最容易纳入现有开发流程，适合先做受控试点；尚缺少金融机构端到端的独立生产验证 |
| L2：训练数据生成 | 合成样本、弱标签、反事实样本、压力情景 | 用传统 ML 或专用网络在生成数据与真实数据上训练、验证 | 可用于离线数据增强和情景探索；不能未经真实标签验证就替代真实客户风险数据 |
| L3：权重生成 | 网络权重或测试时自适应参数 | 直接使用生成权重，或再做受限验证/调整 | 有小型网络研究，但尚无足以支持金融生产的公开实证 |

### 2.1 L1：生成代码、特征和训练流水线

L1 不要求 LLM 直接产出模型权重。它可以根据业务说明提出候选特征，生成 SQL/Python 数据处理代码、训练脚本和实验配置；训练仍由 LightGBM、XGBoost、PyTorch 等常规工具执行。最终模型有可复现的训练数据、代码和指标记录。

目前公开基准只能说明 Agent 进行机器学习工程任务仍有明显限制。MLE-bench 的 2024 年论文在 75 个 Kaggle 竞赛上评测 ML Agent，报告最佳组合达到至少铜牌水平的竞赛比例为 16.9%。这不是金融建模生产评估，也不能直接换算成金融模型开发成功率。[^S05]

AutoKaggle 的独立评审材料指出了评分归一化、人类基线、算力公平性和单元测试覆盖不足等问题；本轮来源记录尚未捕获该评审的原始内容，因此只把它作为待进一步核验的方法学线索。[^S25]

S10 研究审计的是 LLM 生成交易策略，而不是完整的金融 ML 模型训练流水线。研究者对 198 条策略进行 403 次沙箱审计，结果显示只有 32 次跑赢买入持有；要求模型自测时，48 次回答中有 3 次给出编造的结果块，另有较多回答只返回未执行脚本或套用教学阈值。这个实验直接说明，交易策略研究中模型的自报回测结果不能代替实际执行结果；它不能单独证明所有自动建模 Agent 都存在同样的问题。[^S10]

S30 关于 strategy-to-code 系统的材料还提到语义漂移、非确定性和审计日志问题，但目前只保存了检索转录，不能作为已核实的独立实证。[^S30]

根据这些有限证据，比较稳妥的 L1 实施方式是让 LLM 生成候选代码和配置，固定程序执行训练与测试，并保留完整执行记录。测试集不应暴露给负责生成和调参的 Agent；评估结果应由可重跑程序产生，必要时由独立验证人员复核。这些是基于可复现性要求提出的工程控制建议，不是已经由上述研究证明的统一行业标准。

试点是否降低建模成本，也需要本机构测量。至少应记录人工开发工时、代码返工、缺陷数量、验证周期、部署周期和线上模型表现。现有公开材料没有提供足够可比的数据来断言 LLM 自动建模必然降低总成本。

### 2.2 L2：生成训练数据、弱标签和压力情景

EPIC 研究探索用 LLM 生成类别平衡的表格样本，并在若干公开数据集上评估分类器表现。S27 使用合成的伊斯坦布尔居民数据研究信用风险特征；由于数据和标签本身是合成的，它不能证明这些替代属性能够预测真实违约。[^S04][^S27]

关于生成数据指纹的研究提出，合成信用卡欺诈数据中可能保留生成器特征，模型可能学到生成过程留下的信号，而不是真实业务规律。该材料目前只有项目页面的转录，不能把具体发现视为完成独立复现的事实。[^S26]

压力情景生成是另一种用途。S46 研究显示，生成情景的严重程度会受到提示词中给定范围影响；S47 提出的框架把自然语言意图转换成经过结构校验的参数，再交给确定性模拟程序。S47 属概念验证，尚未完成真实机构数据验证。[^S46][^S47]

因此，L2 可以用于离线稀缺样本探索、数据增强候选和压力情景叙事。合成样本应与真实样本区分保存，最终测试必须使用真实且独立的数据。合成标签不能直接被当作真实客户的违约、欺诈或理赔标签。

### 2.3 L3：直接生成权重

权重空间编程研究探索了让 LLM 直接写入小型神经网络权重。独立复现认为，部分实验更接近把预先设计的程序编码进权重，而不是让网络通过数据学习一般性的统计规律。Spec2Weights 报告能对部分由 LLM 编写的小网络在规定输入域内做精确性认证，但这些实验不是金融任务。[^S06][^S08]

因此，L3 可以作为研究方向继续观察，当前没有公开金融实证足以支持它直接进入授信、反欺诈或定价生产系统。也不能把“能生成一个可运行网络”当成“该网络在金融数据上学到了有用且稳定的风险规律”。

### 2.4 蒸馏、剪枝和量化属于模型压缩

蒸馏把教师模型的输出或表示迁移给学生模型；剪枝和量化则减少已有模型的参数、计算或存储开销。这些方法可以用于部署更小的模型，但它们不属于 LLM 直接生成新模型。

LightFraud 报告了 CNN+LSTM 模型经剪枝与 INT8 量化后在边缘设备上的评估结果。研究同时涉及金融、网络安全和医疗场景，不能把其结果直接当成银行生产延迟或精度指标。[^S28]

如果目标只是降低现有模型的推理成本，应先比较蒸馏、剪枝、量化和服务部署优化，不必把它们与 LLM 生成模型混为同一种技术。

## 3. 评估与部署时需要解决的问题

### 3.1 先弄清标签怎样产生

反欺诈标签可能受到既有拦截策略影响：交易被拦截后，真实后续结果未必可见。只用已放行交易训练，容易继承生产系统带来的样本选择偏差。Booking.com 研究使用随机控制组处理这一问题。信贷也存在相近的标签缺失问题，被拒申请人没有后续还款表现，不能直接当成低风险样本。[^S01]

信贷违约和保险理赔需要考虑标签成熟期；欺诈任务则要按时间和实体划分数据，避免相同账户、商户或事件关系泄漏到测试集。若模型输出概率，还需独立检查校准和跨期漂移。S19 的队列研究提供了校准选择会改变模型判断的线索，但其具体结论仍待原文核验。[^S19]

### 3.2 指标必须与业务错误对应

欺诈检测通常高度不平衡。S73 的测试集例子说明，Accuracy 可以被多数类主导。应根据业务目标报告 PR-AUC、召回、精确率、误报数量和漏报成本；需要评估实际拦截策略时，还应说明阈值、人工调查能力和控制组设计。[^S73]

保险定价应检查频次与严重度的分布拟合、校准和费率可解释性；交易执行应比较包含手续费、滑点和市场冲击的执行成本；组合优化应使用严格样本外和真实换手成本。不同任务的指标不能直接互换。

### 3.3 低延迟场景要测端到端时间

对实时支付或反欺诈，单次模型推理时间不等于一笔交易的总处理时间。机构可以把耗时拆成特征获取、外部服务调用、模型推理、结果写入与返回四部分，并分别记录 P50/P99。如果模型推理只占总耗时的一小部分，缩小模型未必能改善端到端 SLA，优化特征读取、缓存或外部依赖可能更有效。

公开材料中的时延数字来自不同设备、数据规模和计时口径，不能拼成统一行业标准。LightFraud 的边缘设备测试、S49 的机构案例以及 S63 的 0.93 ms/1000 笔 CatBoost 推理数字都不能替代本机构压测。[^S28][^S49][^S63]

### 3.4 区分生成建议、训练执行和验收

建议让 LLM 负责提出特征、代码和实验配置；训练框架执行数据处理与模型训练；固定评估程序计算指标；模型验证人员检查实验设计、数据泄漏、稳定性和上线条件。应保存数据快照、代码版本、训练配置、随机种子、模型制品哈希和评估结果，以便重跑。

这套分工是为了让模型结果能够被复核。现有材料中可见的失败案例来自不同任务和不同环节，尚不足以量化“生成者自评”在整个金融行业的发生率。因此应把它写成需要控制的风险，而不是未经统计的行业排名或“最危险环节”。

## 4. 监管要求与工程建议

监管义务取决于机构、辖区、模型用途和适用法规。不能只根据模型是否由 LLM 生成来判断监管要求。

美国 SR 26-2 于 2026-04-17 发布，取代 SR 11-7 与 SR 21-8。其脚注 4 将生成式与智能体 AI 排除在该指导的明文范围之外，同时说明机构仍应依据既有治理原则决定相关控制。对处于指导适用范围内的传统统计、定量和非生成式 AI 模型，开发、验证、文档和持续监控等要求仍然适用；具体适用性需结合监管机构、机构规模和模型风险确定。[^S11][^S12][^S13]

如果 LLM 生成的是传统评分模型、欺诈分类器或其他统计模型，该模型投入业务后仍应按其性质和用途判断是否属于模型风险管理范围。生成工具本身则需要机构明确数据权限、版本、操作记录和人工审批。这是对生成流程的工程治理建议，不能误写成 SR 26-2 对生成式 AI 直接规定了同一套模型验证义务。

在美国信贷决策中，CFPB Circular 2022-03 明确指出，使用复杂算法不会免除 ECOA/Regulation B 对具体、准确拒贷理由的告知要求。该要求针对适用的信贷决策，不应扩大解释为所有金融业务都存在同一条“LLM 不得最终判定”的统一法规。[^S14]

中国金融监管部门的《银行业保险业数字金融高质量发展实施方案》第 24、25 条提出 AI 应用分类分级、关键节点人工干预、模型全周期管理、防漂移、抗攻击评估和防算法歧视等要求。[^S16]

欧盟 AI Act 的适用时间表经 Regulation (EU) 2026/1744 修订。EUR-Lex 官方文本将附件 III（Article 6(2)）相关高风险系统义务适用日设为 2027-12-02，附件 I（Article 6(1)）设为 2028-08-02。具体义务仍需根据系统分类和过渡条款判断，不能把日期调整理解为相关质量体系、文档和日志要求被取消。[^S68]

## 5. 建议的实施顺序

1. **先选一个明确的业务任务。** 例如违约预测、商户欺诈或理赔频次建模，明确预测对象、标签定义、决策使用方式和错误成本。
2. **建立可复现的传统模型基线。** 视任务选择 Logistic/GLM、GBDT、规则或简单神经网络，记录特征、数据版本、切分方式和评价指标。
3. **根据数据结构选择复杂方法。** 有可信关系数据时评估图模型；有大量连续事件序列时评估序列模型；低延迟场景先做端到端压测；交易执行和组合优化分开建实验。
4. **把 LLM 放在 L1 建模工程环节试点。** 让它生成特征候选、训练脚本和测试代码，由固定流水线执行。先测开发时间和缺陷变化，再决定是否扩大范围。
5. **将 L2 和 L3 作为独立研究项目。** 合成数据必须以真实、隔离的留出集验证；权重生成需要先证明在金融数据上的任务能力，再讨论生产化。
6. **上线前完成模型与流程审查。** 按适用法规完成模型验证、文档和持续监控；对生成流程保留版本、数据、代码和审批记录。

## 6. 证据边界

当前公开材料有几类明显不足：

- 企业破产预测中，S02、S17、S58 属于同团队、同数据集研究；S17 与 S58 的 TabPFN ROC-AUC 口径尚未解决。
- 信用卡欺诈的 S62、S63 数据集 2 与 S73 同源 ULB 数据，不能算作多套独立数据集复现；S73 的测试集极端不平衡，Accuracy 不能单独证明识别能力。
- 图模型用于银行 AML 的公开独立金融基准不足；机构案例只能说明应用形态。
- 自动生成模型从开发、训练、独立验证到受监管上线的完整公开案例不足，现有研究多为竞赛、概念验证或特定任务实验。
- 金融收益预测、交易执行和组合优化的公开结果受到标的、市场区间、成本假设和切分方式限制；不能把实验收益当成可迁移的生产收益。

本报告的实际判断是：非 LLM 模型仍应按业务任务保留在选型范围内；LLM 辅助建模可以从代码和流水线生成开始，但训练、评估和上线审批必须保持可复现、可复查。对于合成标签和直接生成权重，现有证据还不足以支持直接用于客户风险决策。

## 参考来源

[^S01]: Krutikov et al., *Challenging Gradient Boosted Decision Trees with Tabular Transformers for Fraud Detection at Booking.com*, arXiv:2405.13692, 2024-05-22. https://arxiv.org/abs/2405.13692
[^S02]: *Are Foundation Models Useful for Bankruptcy Prediction?*, arXiv:2511.16375, 2025-11. https://arxiv.org/abs/2511.16375
[^S03]: *Pretrained Time-Series Foundation Models for Financial Return Forecasting*, arXiv:2606.27100, 2026-06. https://arxiv.org/abs/2606.27100
[^S04]: Kim, Kim & Choo, *EPIC: Effective Prompting for Imbalanced-Class Data Synthesis*, arXiv:2404.12404, 2024-04. https://arxiv.org/abs/2404.12404
[^S05]: Chan et al., *MLE-bench: Evaluating Machine Learning Agents on Machine Learning Engineering*, arXiv:2410.07095, 2024-10. https://arxiv.org/abs/2410.07095
[^S06]: *Replicating and Extending Weight-Space Programming*, arXiv:2611.21449, 2026-11. https://arxiv.org/abs/2611.21449
[^S08]: *Spec2Weights: Certifying Networks that a Language Model Writes from a Specification*, arXiv:2611.34711, 2026-11. https://arxiv.org/abs/2611.34711
[^S10]: *Indistinguishable from Chance: Auditing LLM-Generated Trading Strategies Against Exposure-Matched Nulls*, Research Square, 2026. https://www.researchsquare.com/article/rs-11272412/latest.pdf
[^S11]: Federal Reserve / OCC, *SR 11-7 Guidance on Model Risk Management*, 2011-04-04. https://www.federalreserve.gov/boarddocs/srletters/2011/sr1107.pdf
[^S12]: Federal Reserve / OCC / FDIC, *SR 26-2 Revised Guidance on Model Risk Management*, 2026-04-17. https://www.federalreserve.gov/supervisionreg/srletters/SR2602.pdf
[^S13]: FDIC, *FIL-22-2017 Adoption of Supervisory Guidance on Model Risk Management*, 2017-06-07. https://www.fdic.gov/news/financial-institution-letters/2017/fil17022.pdf
[^S14]: CFPB, *Consumer Financial Protection Circular 2022-03*. https://www.consumerfinance.gov/compliance/circulars/circular-2022-03-adverse-action-notification-requirements-in-connection-with-credit-decisions-based-on-complex-algorithms
[^S16]: 国家金融监督管理总局，《银行业保险业数字金融高质量发展实施方案》. https://www.nfra.gov.cn/chinese/OFFICE/PDF/1239741.pdf
[^S17]: Kostrzewa et al., *V4FinBench: Benchmarking Tabular Foundation Models, LLMs, and Standard Methods on Corporate Bankruptcy Prediction*, arXiv:2605.10896 v2, 2026-05-13. https://arxiv.org/abs/2605.10896
[^S19]: *Out of Time: Calibration and Stability of Tabular Foundation Models on Credit Default Vintages*, Zenodo, 2026. https://zenodo.org/records/23249719
[^S20]: *Tabular Foundation Models for Credit Default at 75k and 700k Scale*, GitHub. https://github.com/selimsidan/tfm-credit-benchmark
[^S21]: *A Closer Look at TabPFN v2*, NeurIPS 2025. https://proceedings.neurips.cc/paper_files/paper/2025/file/c57b3718381cb2bf9c1ccd63377f2448-Paper-Conference.pdf
[^S23]: *Time Series Forecasting based on Solana Digital Asset Dataset*, arXiv:2608.19521, 2026-08. https://arxiv.org/html/2608.19521
[^S25]: DeepReview-Bench, *AutoKaggle 独立评审记录*. https://huggingface.co/datasets/cmwqfcmwqf/DeepReview-Bench
[^S26]: *Reading the Generator's Handwriting*, GitHub research project. https://github.com/z5rcnws7bz-eng/reading-the-generators-handwriting-machine-learning-research-JaceE.Roman/
[^S27]: *Credit Risk Estimation with Non-Financial Features: Evidence from a Synthetic Istanbul Dataset*, arXiv:2512.12783, 2025-12. https://arxiv.org/pdf/2512.12783v1
[^S28]: Gladson Oliver S et al., *LightFraud: a lightweight hybrid deep learning model for real time fraud detection on edge devices*, Discover Internet of Things, 2026-06-09. https://link.springer.com/article/10.1007/s43926-026-00346-2
[^S30]: *SYSTRADEBENCH: An Iterative Build-Test-Patch Benchmark for Strategy-to-Code Trading Systems*, arXiv:2604.04812, 2026-04. https://asi.cs.cityu.edu.hk/paper/ARXIV_arXiv.2604.04812.pdf
[^S43]: Chevalier & Côté, *From point to probabilistic gradient boosting for claim frequency and severity prediction*, 2025-06-16. https://pmc.ncbi.nlm.nih.gov/articles/PMC12575580/
[^S44]: Zhu & Wang, *Structured Neural Networks for Actuarial Pricing*, Risks, 2026-12-03. https://www.mdpi.com/2227-9091/14/12/291
[^S45]: Holvoet, Antonio & Henckaerts, *Neural networks for insurance pricing with frequency and severity data*, arXiv:2310.12671 v4, 2025-01-17. https://arxiv.org/abs/2310.12671
[^S46]: Soleimani, *LLM-Generated Counterfactual Stress Scenarios for Portfolio Risk Simulation*, arXiv:2512.07867, 2025-11-26 (v2 2026-10-25). https://arxiv.org/abs/2512.07867
[^S47]: Liu et al., *MacroRisk-agent*, Scientific Reports, 2026. https://www.nature.com/articles/s41598-026-73453-3
[^S49]: 金融数字化发展网，《好生活·秒贷——数据驱动消费金融新引擎》. https://www.fddnet.cn/index.php?a=show&c=index&catid=378&id=58&m=content
[^S58]: Research Briefs, *Specialized AI models outperform broader ones at spotting company distress*, 2026-12-21. https://researchbriefs.org/articles/specialized-ai-models-outperform-broader-ones-at-spotting-company-distress
[^S60]: Duflot & Robineau, *RL-Exec: Impact-Aware Reinforcement Learning for Opportunistic Optimal Liquidation*, arXiv:2511.07434, 2025-10-30. https://www.arxiv.org/pdf/2511.07434
[^S61]: DDQN portfolio optimization study, 2026. 检索转录（原文抓取 403），未核验。
[^S62]: *A Comparative Empirical Study of Machine Learning Methods for Credit Card Fraud Detection: Gradient Boosting, Deep Tabular Learning, and Classical Baselines Under Extreme Class Imbalance*, Spectrum of Research, 2026. http://spectrumofresearch.com/index.php/sr/article/view/55
[^S63]: Tounsi & Tazi, *Comparative Analysis of Fraud Detection Methods in Banking Using Machine Learning Techniques*, 2026. https://thescipub.com/pdf/jcssp.2026.1912.1922.pdf
[^S64]: *SimGuard: Context-Aware Anomaly Filtering via Similarity-Guided Error Detection*, ICML 2026. https://icml.cc/virtual/2026/71470
[^S65]: Tang et al., *Rethinking Anomaly Detection on Structured Data: Do We Really Need Graph Neural Networks? (BWGNN)*, ICML 2022, arXiv:2205.15508. https://arxiv.org/abs/2205.15508
[^S66]: DRL portfolio optimization comparison, 2026. 检索转录（原文抓取 403），未核验。
[^S68]: Regulation (EU) 2026/1744, EUR-Lex official text, 2026. https://eur-lex.europa.eu/eli/reg/2026/1744/oj/eng/xhtml
[^S69]: *Chopper: A Merchant-Level Payment Transformer for Credit Card Fraud Detection*, arXiv:2612.06476, 2026-12. https://arxiv.org/abs/2612.06476
[^S70]: Xue & Ye, *Attention-Enhanced Reinforcement Learning for Dynamic Portfolio Optimization*, arXiv:2510.06466, 2025-10. https://arxiv.org/pdf/2510.06466
[^S71]: *Behaviorally informed deep reinforcement learning for portfolio optimization with loss aversion and overconfidence*, Scientific Reports, 2026. https://www.nature.com/articles/s41598-026-35902-x_reference.pdf
[^S72]: Hafsi & Vittori, *Optimal Execution with Reinforcement Learning*, arXiv:2411.06389 v2, 2025-11-01. https://arxiv.org/pdf/2411.06389
[^S73]: Xiangting Shi, Yakang Zhang, Manning Yu & Lihao Zhang, *Advanced fraud detection in financial systems: a comparative study of machine learning models on imbalanced data*, Scientific Reports, 2026-07-14. https://www.nature.com/articles/s41598-026-55224-2_reference.pdf
