# 金融服务中的非 LLM 机器学习，以及 LLM 辅助生成小模型的实践边界

> **资料范围：** 公开材料截至 2026-12-31。本文讨论金融机构在信贷、反欺诈、反洗钱、保险、支付和投资研究中的非 LLM 模型选型，以及用 LLM 辅助构建和训练小模型的可行做法。这里的“可用”指值得进入本机构验证，不代表可以直接投产。

## 执行摘要

金融服务仍有大量问题适合传统机器学习和专用神经网络。信贷评分、欺诈检测、保险定价的结构化数据通常先从评分卡、GLM、LightGBM、XGBoost 或 CatBoost 建立基线；关系欺诈、商户行为序列、非结构化资料和特定时序问题，再考虑图模型、序列网络或结构化神经网络。是否采用更复杂的模型，要看标签如何产生、样本如何切分、模型能否校准，以及端到端成本和决策责任，而不能只看一次离线 AUC。

研究支持七个判断：

1. **专用模型应当是金融结构化决策的起点，但“树模型总是最好”并不成立。** 同一金融任务中，标签选择偏差、随机控制组、队列漂移和概率校准足以改变模型排序。Booking.com 的表格 Transformer 在其反欺诈场景中超过重点调参的 GBDT；另一批企业违约研究则支持树模型基线。选择方法前，应先核对标签机制和验证设计（I01）。[^S01][^S02][^S17][^S19][^S58]
2. **LLM 辅助生成小模型，近期最实际的方向是生成建模代码、特征候选和受约束的训练流水线。** 模型训练、数据切分、数值计算和验收仍应由可复现程序完成。用 LLM 生成合成数据或标签只能用于受控实验；直接生成权重目前没有足够的金融证据支持受监管生产（I02）。[^S04][^S05][^S06][^S08][^S25][^S26]
3. **小模型能否放进生产系统，先由系统预算和责任边界决定。** 即时支付的同步路径必须满足端到端延迟；授信、定价、拒付、拦截等影响客户权益的决定，还要给出可核实的理由并保留审计记录。LLM 更适合整理证据、处理边界案例和草拟解释，不应直接作最终判定（I03）。[^S12][^S14][^S28][^S49][^S51]
4. **监管要求按模型用途和实际产物判断。** 美国 SR 26-2 将生成式与智能体 AI 排除在其明文模型范围之外，但这不意味着它们无需控制；由 LLM 生成并投入使用的传统统计或非生成式小模型，仍须按适用要求纳入模型风险管理（I04）。[^S12][^S13][^S16]
5. **自动建模最危险的环节是生成方替自己验收。** 公开评测出现数据泄漏、浅层测试、前视偏差和未执行却声称回测完成等问题。留出集隔离、独立验证、正对照和适当的零假设检验，应当是上线条件，而不是报告中的可选建议（I05）。[^S05][^S10][^S25][^S30]
6. **支付与保险的硬门槛不同。** 支付先看同步链路的端到端 SLA；保险定价先看暴露量、赔付分布、校准和费率解释。两类任务都不能只凭公开基准的精度改善决定上线（I06）。[^S43][^S44][^S45][^S49][^S63]
7. **异常检测与序列决策要按任务结构分工。** 序列 Transformer、图模型和相似案例过滤能解决特定欺诈问题；强化学习在交易执行的受控回放中值得研究，但组合优化的公开结果受市场、样本和回测口径影响，不能作为自主投资决策的依据（I07）。[^S60][^S64][^S65][^S69][^S70][^S71][^S72]

目前最稳妥的路线是：先建好专用模型基线和严格评测，再把 LLM 放进建模工程的提议环节。只有当自动生成的代码、数据和模型制品都能被独立复现、解释和回滚，才扩大其权限。

## 1. 按业务任务选择模型

下表给出的是进入验证的起点，不是脱离机构数据条件的模型排名。

| 业务任务 | 建议的起始方案 | 何时评估更复杂的方法 | 不能省略的检查 |
|---|---|---|---|
| 信贷评分、违约预测 | 评分卡、Logistic Regression、GLM、GBDT | 表格基础模型、自监督表格网络或结构化神经网络，在严格时间/队列切分下有稳定增益时 | 违约标签成熟期、拒绝推断、跨期校准、拒贷理由 |
| 反欺诈与实时支付 | 规则 + 轻量树模型；按业务需要组合实体、商户和交易特征 | 商户序列 Transformer、图异常检测、相似案例过滤或压缩网络能改善召回/误报且满足端到端预算时 | 极端类别不平衡、随机控制组、误报成本、P50/P99、人工复核流程 |
| 反洗钱与关联风险 | 规则、实体解析、关系图谱和调查人员工作台 | GNN 或时序图用于关系线索排序、团伙发现和调查优先级 | 公开独立金融基准不足；模型输出应作为线索，不直接替代案调 |
| 保险定价与理赔 | GLM/评分因子作为透明基准 | 概率 GBDT、EBM、GA2M 或结构化神经网络在重复切分、校准和费率落表审查中胜出时 | 暴露量、频次/赔付额分布、极端赔案影响、费率解释 |
| 市场时序与投资研究 | 统计基线、因子模型和简单时序基线 | 专用时序网络、Transformer 或时间序列基础模型在严格样本外比较中产生可重复增益时 | 低信噪比、幸存者偏差、前视偏差、交易成本与暴露匹配零假设 |
| 交易执行 | TWAP、VWAP 等基准策略 | DRL 在真实盘口回放、内生冲击和费用模型中稳定改善执行结果时 | 盘口质量、冲击模型、滑点、部分成交、延迟、成对统计检验 |
| 自动化建模工程 | LLM 生成特征候选、训练代码和流水线；确定性脚本执行训练与测试 | 自动化能稳定减少建模工时且不降低验证质量时 | 留出集隔离、代码审查、数据血缘、独立验收、制品回滚 |

### 信贷与违约：从可靠基线开始，不预设 GBDT 必胜

树模型在结构化信用数据中仍是强基线。企业破产预测研究报告了 XGBoost/CatBoost 对通用 LLM 的优势，但相关后续研究使用同一批 Visegrád Group 企业记录，作者团队重合；V4FinBench 与关联论文对 TabPFN 的 ROC-AUC 结论还有未解决的口径冲突。它们不能算作三次独立复现，也不足以把“树模型在所有预测期胜出”写成普遍规律。[^S02][^S17][^S58]

违约队列研究还提醒，表格基础模型的排序会受到概率温度、PSI 参考期和队列年龄定义影响；TabPFN 在部分设定下可能低估违约。另有 Lending Club 试验报告 TabPFN-3.5 的 ROC-AUC 略胜 LightGBM，但推理开销更高；相关队列校准与规模边界的部分细节目前仍属于摘要线索，使用前应回到原文复核。即使 AUC 增加，也要同时回答概率是否校准、队列变老后是否稳定、推理和运营成本是否值得。[^S19][^S20][^S21]

因此，授信和违约决策应保留评分卡/Logistic 与 GBDT 基线。表格神经网络只有在同一数据、同一时间切分、相同校准流程和真实决策成本下持续胜出，才有替换理由。对于拒贷等客户权益决策，还必须能够说明具体、准确的拒贷原因；“模型更复杂”不能成为解释不清的理由。[^S14]

### 反欺诈：模型差异通常来自数据和任务设计

Booking.com 的研究是一个重要反例：自监督表格 Transformer 利用全量未标注流量学习表示，再用随机控制组处理生产拦截带来的标签选择偏差，离线和线上 A/B 结果都超过重点调参的 GBDT。这里真正值得借鉴的是未标注数据利用和控制组设计，不是简单地把 GBDT 换成 Transformer。[^S01]

反向证据也存在。ULB 信用卡欺诈数据上的若干研究报告 CatBoost 相对深度表格模型有优势，但其中 S62、S63 的数据集 2 与 S73 使用同源数据，不能算作三次独立数据集复现。S73 的测试集共有 56,961 笔交易，其中欺诈仅 98 笔；按这个构成计算，全判非欺诈的准确率约为 99.83%。因此论文报告的 96.6% 准确率本身不能证明模型有效，必须查看欺诈召回、精确率、PR-AUC 和实际误报负担。[^S62][^S63][^S73]

复杂方法在具体任务上仍有位置。Chopper 在单机构商户支付数据上报告，商户级序列 Transformer 相对含 300 多个上下文特征的 GBDT 基线改善 PR-AUC 和低误报率下召回；但论文没有提供可直接外推到其他机构的线上 A/B 结果。SimGuard 则是分类器之后的相似案例过滤层，目标是减少误报，而不是替换主分类器。BWGNN 从图频谱角度处理结构化数据异常，但其公开基准不等于银行反洗钱场景的独立验证。[^S64][^S65][^S69]

更稳妥的反欺诈架构通常是规则和树模型先做基线，序列模型识别行为变化，图模型定位关系风险，相似案例层降低误报，调查人员处理高影响边界案例。是否增加某一层，应看它解决的是哪一种错误，而不是看模型类别是否更新。

### 保险定价：GLM 仍是可解释基准

保险数据不只是普通分类表格。暴露量、出险频次、赔付额分布和极端赔案会影响模型评估。概率 GBDT 可以把频次和严重度作为分布建模；在 freMTPL2 数据上，重复切分研究报告 GBM、EBM 和 Neural GA2M 相对 GLM 降低了 Tweedie deviance，但部分交互项会受少数大额赔案影响。另有研究提出用全局代理模型把神经网络结果转换成技术费率表。[^S43][^S44][^S45]

适合的实践路线是保留 GLM 作为解释和精算基准，再比较概率 GBDT、EBM 或结构化网络。复杂模型必须通过重复切分、校准、极端赔案敏感性分析和费率解释审查；公开数据上的预测改善不等于本机构费率可以直接采用。

### 时序、交易执行和组合优化不能混成一个问题

时间序列基础模型在金融收益预测上的公开结果受到低信噪比和样本范围限制。现有研究覆盖的标的和市场有限，不能从某组资产上的相对改善推出对所有金融时间序列都有效。时序模型值得进入特定预测任务的对照实验，但仍应与随机游走、因子和简单统计基线比较。[^S03][^S23]

交易执行和组合选择也应分开评估。RL-Exec 在 BTC-USD 单资产、仅卖出、单月样本外回放中，结合盘口数据和参数化暂时冲击模型，报告相对 TWAP/VWAP 代理策略的执行改善；另一项工作在 ABIDES 多代理模拟器中评估 DRL 执行策略。这些结果说明强化学习可以作为执行研究工具，但真实盘口覆盖、冲击校准和跨市场验证仍是上线前提。[^S60][^S72]

组合优化研究有正向结果，但验证边界明显：一项研究的主要结果来自单次时序切分，purged walk-forward 和因子回归仅在文中声明，捕获的结果部分没有相应表格；另一项研究的主实验域是加密货币，DJIA 只作稳健性检验。它们不足以支持 DRL 在真实机构组合中稳定胜过传统方法，更不能成为自主配置资产的理由。[^S70][^S71]

## 2. 关键判断：模型效果由标签与评测共同决定

模型排行榜通常把注意力集中在算法和指标上。金融业务里，标签是怎样产生的，往往更能解释为什么同一种模型在不同机构表现不同。

**生产决策会改变训练数据。** 反欺诈系统拦截交易后，被拦截样本可能无法得到真实的后续标签；只用已放行交易训练，会把既有策略造成的选择偏差带进模型。Booking.com 的工作通过随机控制组修正这一问题，说明控制组设计可能比更换模型结构更重要。信贷也有类似问题：被拒申请人没有后续违约表现，不能简单把“没有坏账记录”当成低风险标签。[^S01]

**随机切分很容易掩盖跨期失效。** 违约和理赔标签都有成熟期，交易欺诈的模式也会随商户和攻击者变化。训练集、验证集和测试集应按时间、客户或实体分组；若业务有明显队列差异，应按队列验证。模型还要经过概率校准、漂移和阈值稳定性检查。S19 的研究表明，校准温度和 PSI 参考期的选择可以改变表格基础模型的结论。[^S19]

**极端不平衡时，准确率可能没有决策价值。** S73 的 ULB 测试集仅有 98 笔欺诈，全判非欺诈仍能达到约 99.83% 准确率。报告模型成绩时，至少要同时列出 PR-AUC、欺诈召回、精确率、误报数量及业务成本；不能只拿 Accuracy 或 ROC-AUC 代替拦截质量。[^S62][^S63][^S73]

**相同数据集上的多篇论文不是多次独立验证。** 企业破产预测的 S02、S17、S58 作者重合且使用同一数据集；S62、S63、S73 也存在 ULB 数据集重合。报告和模型评审应按作者团队、数据集和实验设计检查独立性，而不是按论文篇数计算“证据数量”。

对机构来说，一套最低限度的对照实验应包括：明确标签生成过程；按时间与实体切分；建立简单、可解释的基线；在相同数据与成本口径下比较候选模型；单独评估校准、误报和跨期稳定性；最后才讨论模型复杂度是否值得增加。

## 3. LLM 辅助生成小模型：三种做法的成熟度不同

“让 LLM 生成一个小模型”实际包含不同技术路线。它们的工程成熟度和风险并不相同。

| 层级 | LLM 负责什么 | 模型由谁训练/验收 | 当前可用位置 | 主要风险 |
|---|---|---|---|---|
| L1：生成建模工程 | 特征候选、训练代码、数据处理、AutoML 候选、受限策略编辑 | 传统 ML 训练程序执行；独立测试和验收程序把关 | 最值得先试，可用于加快特征工程、实验和部署代码开发 | 数据泄漏、代码错误、测试覆盖不足、生成方自评 |
| L2：生成训练数据或标签 | 合成样本、弱标签、反事实或压力情景 | 小模型仍由确定性训练流程拟合；合成数据须与真实样本分开评估 | 离线稀缺类探索、压力情景叙事和数据增强研究 | 生成器指纹、标签失真、合成分布与真实客户不一致 |
| L3：直接生成权重或测试时自适应 | 直接给出模型参数，或在测试时生成/调整参数 | 需要形式化验证和独立评估 | 研究阶段，不应列入受监管金融生产候选 | 可解释性、域外行为、分布漂移和验证范围有限 |

### L1：让 LLM 写建模流程，不让它签发模型

L1 最适合工程落地。LLM 可以提出候选特征、生成 Python/SQL/训练脚本、搭建实验配置和部署代码，再由固定流水线执行数据校验、训练、回测和模型导出。模型权重来自常规训练过程，而不是由 LLM 凭空写出。这个区分很重要：可审计的交付物应包括训练数据版本、特征定义、代码提交、随机种子、模型指标和最终制品哈希。

现有 Agent 建模评测尚不能支持端到端自治。MLE-bench 的 2024 年论文口径中，最佳组合在 75 个 Kaggle 竞赛里仅有 16.9% 达到至少铜牌水平；AutoKaggle 的评审材料指出，评分归一化、人类基线、算力公平性和浅层单元测试都可能让成绩失真；这份评审目前只作为方法学警示，不据此估算 Agent 的总体成功率。[^S05][^S25]

金融策略审计更直接地展示了“自己生成、自己回测、自己汇报”的风险。策略到代码的自动化评测还记录了语义漂移、非确定性和审计日志缺失等问题。对 198 条 LLM 生成交易策略进行 403 次沙箱审计后，只有 32 次跑赢买入持有；要求模型自测时，48 次回答中有 3 次编造回测结果块，更多回答只是给出未执行的脚本或套用教学阈值。问题不只在编造数字，更在于模型可能把尚未执行的研究包装成已完成结果。该研究覆盖的资产和时期有限，不能据此判定所有生成式建模都无效，但足以说明生成方不能自我验收。[^S10]

实务上应把 LLM 限制在提议层：模型生成代码进入沙箱；训练和回测由固定命令执行；测试集不得被生成 Agent 读取；验收由另一套脚本或独立验证人员完成。自动化系统可以缩短实验准备时间，但目前没有可靠公开数据证明它必然降低金融机构的总建模成本。工时、返工率、部署周期和线上质量应在本机构试点中实测。

### L2：合成数据可以补充实验，不能代替真实风险标签

EPIC 等研究探索用 LLM 生成类别平衡的表格样本，并在部分公开数据集上改善分类器表现。但合成样本能否代表真实客户、真实欺诈和真实违约，是另一个问题。基于合成替代属性得到的 AUC 改善，不能自动转化为真实客群的风险识别能力；关于合成欺诈数据的研究还发现，样本可能带有可识别的生成器指纹。[^S04][^S26][^S27]

压力测试是更适合 L2 的场景。LLM 可以根据既定宏观路径生成行业叙事、事件组合和反事实解释；严重度、概率、损失映射和资本影响则应由已注册的定量模型计算。相关研究显示，情景严重度很大程度上继承提示词给定的区间，不能把语言模型当成自主校准器。把自然语言意图转换成经过 schema 校验的参数，再交给确定性模拟程序，比直接让 LLM 给出损失数字更容易审计。[^S46][^S47][^S53]

因此，L2 的合理范围是离线稀缺类补充、压力情景叙事和探索性数据增强。合成数据必须单独标识，不能混入最终测试集，也不能在没有真实标签验证的情况下成为客户授信、定价或反欺诈的依据。

### L3：直接生成权重，离金融生产还很远

权重空间编程的研究展示了 LLM 写入小型网络权重的可能性，但独立复现指出，这更接近把预先写好的程序编译进权重，而不是通过统计学习掌握金融数据中的规律。Spec2Weights 等工作能在规定输入域内验证部分小网络的数值行为，但研究任务并非金融风控，无法覆盖真实金融数据的高维输入、漂移和长期维护。[^S06][^S08]

在规则可以用普通代码表达时，交付普通程序通常更简单、也更容易审计。除非权重生成能在独立金融数据上证明明确价值，并能说明域外行为、更新和验证责任，否则不建议把 L3 放进生产候选。

### 蒸馏、剪枝和量化不是“LLM 生成模型”

蒸馏是把教师模型的知识迁移给学生模型；剪枝和量化是压缩已有模型。这些技术可以降低模型大小和推理成本，但不等于 LLM 生成了一个新模型。LightFraud 研究报告了 CNN+LSTM 经剪枝和 INT8 量化后的轻量部署结果；其评估混合金融、网络安全和医疗场景，不能直接作为银行生产 SLA。[^S28]

如果目标只是让推理更快、更省资源，应先对现有 GBDT 或神经网络评估量化、蒸馏、批处理和部署位置，不必把任务包装成“生成模型”。模型大小也不是成本的充分指标：特征获取、序列化、网络依赖和结果落库都可能比单次推理更慢。

## 4. 生产架构：同步决策与异步智能分开

对支付和实时反欺诈，模型选择必须服从端到端时延。测量时至少把一笔决策拆成四段：特征获取、外部依赖（征信、名单、规则服务和网络往返）、模型推理、结果落库与返回。分别记录 P50/P99，再看模型推理占整个流程多少。如果模型只占很小一部分，换更小的网络不会解决 SLA，应该先处理特征预取、缓存、服务调用或异步化。

公开材料中的毫秒数字不能直接作为另一家机构的 SLA。LightFraud 的边缘设备延迟、银行案例中的机构自述和文献综述中的架构估计，设备、数据、网络和计时口径都不同。S63 报告的 CatBoost 0.93 ms/1000 笔也是特定数据集的每千笔推理口径，不是单笔端到端延迟。[^S28][^S49][^S63]

建议把架构分成两条路径：

- **同步路径：** 规则、轻量树模型或经过充分验证的小模型，负责在预算内给出可审计的风险分数和动作建议。只有经过本机构端到端压测和生产验证的组件，才进入授权、拒付或拦截路径。
- **异步路径：** 图分析、序列模型、复杂模型和 LLM 处理关联风险、边界案例、非结构化资料、调查摘要及解释草稿。异步结果可以触发人工复核或后续模型更新，不应悄悄改变已经完成的不可逆交易结果。

在信贷、定价、理赔和客户拦截中，LLM 的输出不应直接成为最终决定。美国 CFPB 对复杂算法的说明明确指出，复杂算法不能免除 ECOA/Regulation B 的具体、准确理由告知义务。[^S14]

### 自动建模系统的最低护栏

1. **隔离数据。** 按实体和时间切分训练、验证、测试数据；最终测试集物理隔离，生成 Agent 和调参 Agent 不得访问。
2. **固定执行。** LLM 可以提交训练代码和配置，但训练、指标计算、回测和制品导出由确定性程序执行。所有结果能从固定命令重跑。
3. **独立验收。** 生成方不能同时担任最终评估者。用正对照确认评估流程能发现已知信号；策略研究使用与风险暴露匹配的零假设。
4. **完整血缘。** 记录数据快照、特征定义、提示词、模型版本、代码差异、训练配置、随机种子、模型制品哈希和审批人。
5. **限制权限。** 外部网页、代码仓库和检索内容都按不可信数据处理；生成代码在受限沙箱运行，默认无生产写权限和不受控网络权限。
6. **可回滚和持续监控。** 模型上线后持续检查漂移、校准、误报、群体差异和业务表现；触发阈值时能够回退到已验证基线。

## 5. 监管边界：分别管理生成工具和模型产物

美国 SR 26-2 于 2026-04-17 发布，取代 SR 11-7 与 SR 21-8。其脚注 4 将生成式和智能体 AI 排除在该指导的明文适用范围之外，同时指出金融机构仍应依据既有治理原则决定对这些工具采取什么控制。该指导针对的传统统计、定量以及非生成式、非智能体 AI 模型，仍涉及开发、独立验证、文档、持续监控和结果分析；具体适用范围还需结合监管机构、机构规模和模型风险判断。[^S11][^S12][^S13]

这要求机构把两个对象分开管理：

- **生成工具：** LLM、Agent、提示词、工具权限和自动化流程。即使某份指导没有把生成式 AI 纳入模型定义，也应管理版本、数据访问、提示与输出留痕、权限、变更和人工审批。
- **模型产物：** LLM 生成代码后训练出来的评分模型、欺诈模型或其他统计模型。它投入业务后，不能因为“由 LLM 生成”就免除适用的模型开发、验证和监控要求。

对客户权益的影响还有额外约束。CFPB Circular 2022-03 指出，复杂算法产生的信贷决定仍要给出具体、准确的拒贷理由。中国金融监管部门的数字金融实施方案也提出 AI 应用分类分级、关键节点人工干预、模型全周期管理、防漂移、抗攻击评估和防止算法歧视。[^S14][^S16]

欧盟 AI Act 的适用时间表经 Regulation (EU) 2026/1744 修订。EUR-Lex 官方文本将附件 III（Article 6(2)）高风险系统相关义务的适用日设为 2027-12-02，附件 I（Article 6(1)）设为 2028-08-02。日期调整不等于质量体系、技术文档、自动日志和符合性评估要求被取消；机构应按实际产品分类和过渡条款安排合规工作。[^S68]

目前公开监管文本没有给出统一规则，明确由谁为 LLM 自动生成的模型签字，以及如何解释整条生成链路。机构应将责任人、独立验证人和模型所有者纳入自己的治理制度，不宜把这个空白当成可以无人负责的理由。

## 6. 建议的落地顺序

**第一步：定义决策与基线。** 先明确模型究竟辅助内部分析、运营排序，还是直接影响客户权益。选择现有评分卡、GLM、规则、Logistic 或 GBDT 作为可运行的基线，明确错误成本和审批责任。

**第二步：修好数据与验证设计。** 查清标签何时产生、哪些样本没有标签、拦截策略是否改变标签分布。按时间和实体切分，保留独立测试集；对违约和理赔使用成熟队列，对欺诈使用适合不平衡数据的指标，并监控概率校准。

**第三步：按具体瓶颈引入复杂模型。** 关系风险再评估图模型，商户和交易行为再评估序列模型，误报问题再评估相似案例过滤；保险定价可比较概率 GBDT、EBM 和结构化神经网络。每次只增加能回答一个明确业务问题的方法。

**第四步：先试 L1 自动化建模工程。** 让 LLM 生成特征候选、训练脚本和实验配置，确定性程序负责训练与评估，独立验证人负责验收。用真实项目记录人工工时、返工率、验证缺陷、部署周期和线上表现，再决定是否扩大使用。

**第五步：把生成工具和生成物纳入治理。** 建立模型清单、数据与提示留痕、权限控制、独立验证、监控和回滚机制。只有通过这些环节的模型，才进入生产审批。

## 7. 目前仍不能下的结论

- **不能断言某一种模型家族在所有金融任务中占优。** 企业破产预测证据仍主要来自同一团队和同一数据集，TabPFN 的 ROC-AUC 口径尚有冲突；欺诈研究也存在数据集复用和极端不平衡问题。
- **不能断言图模型已经普遍优于树模型用于银行 AML。** 公开案例说明机构在使用图方法，但独立、同口径的金融基准仍不足以量化其稳定增益。
- **不能从公开毫秒数字推算本机构 SLA 或 TCO。** 设备、交易量、特征依赖和网络架构都会改变端到端结果；训练、推理、维护和返工成本也缺少可比较的公开数据。
- **不能认为 LLM 自动生成模型已经具备受监管生产的成熟范式。** 公开材料缺少从生成、训练、独立验证、上线到持续监控的完整留痕案例。
- **不能把 DRL 回测收益当作未来组合收益。** 交易执行实验依赖盘口和冲击模型，组合优化结果依赖市场区间、成本假设和验证设计。

对金融机构而言，当前值得投入的是可复现的传统 ML 基线、可信的标签和评测、针对性引入的非 LLM 深度模型，以及受限的 LLM 建模工程辅助。直接让 LLM 生成客户风险标签、自动签发模型验收或独立决定资金配置，目前都缺少足够证据。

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
[^S31]: \`coder-red/live-fraud-detection-agent\`, GitHub, 2025. https://github.com/coder-red/live-fraud-detection-agent/
[^S43]: Chevalier & Côté, *From point to probabilistic gradient boosting for claim frequency and severity prediction*, 2025-06-16. https://pmc.ncbi.nlm.nih.gov/articles/PMC12575580/
[^S44]: Zhu & Wang, *Structured Neural Networks for Actuarial Pricing*, Risks, 2026-12-03. https://www.mdpi.com/2227-9091/14/12/291
[^S45]: Holvoet, Antonio & Henckaerts, *Neural networks for insurance pricing with frequency and severity data*, arXiv:2310.12671 v4, 2025-01-17. https://arxiv.org/abs/2310.12671
[^S46]: Soleimani, *LLM-Generated Counterfactual Stress Scenarios for Portfolio Risk Simulation*, arXiv:2512.07867, 2025-11-26 (v2 2026-10-25). https://arxiv.org/abs/2512.07867
[^S47]: Liu et al., *MacroRisk-agent*, Scientific Reports, 2026. https://www.nature.com/articles/s41598-026-73453-3
[^S49]: 金融数字化发展网，《好生活·秒贷——数据驱动消费金融新引擎》. https://www.fddnet.cn/index.php?a=show&c=index&catid=378&id=58&m=content
[^S51]: 腾讯云开发者社区，《腾讯天御 × 光大银行：万亿级零售信贷反欺诈系统架构全解析》，2026. https://developer.cloud.tencent.com/article/2713401
[^S53]: Kato, *AI Economist Agent*, arXiv:2606.20041, 2026-09-11. https://browse-export.arxiv.org/pdf/2606.20041
[^S58]: Research Briefs, *Specialized AI models outperform broader ones at spotting company distress*, 2026-12-21. https://researchbriefs.org/articles/specialized-ai-models-outperform-broader-ones-at-spotting-company-distress
[^S60]: Duflot & Robineau, *RL-Exec: Impact-Aware Reinforcement Learning for Opportunistic Optimal Liquidation*, arXiv:2511.07434, 2025-10-30. https://www.arxiv.org/pdf/2511.07434
[^S62]: *A Comparative Empirical Study of Machine Learning Methods for Credit Card Fraud Detection: Gradient Boosting, Deep Tabular Learning, and Classical Baselines Under Extreme Class Imbalance*, Spectrum of Research, 2026. http://spectrumofresearch.com/index.php/sr/article/view/55
[^S63]: Tounsi & Tazi, *Comparative Analysis of Fraud Detection Methods in Banking Using Machine Learning Techniques*, 2026. https://thescipub.com/pdf/jcssp.2026.1912.1922.pdf
[^S64]: *SimGuard: Context-Aware Anomaly Filtering via Similarity-Guided Error Detection*, ICML 2026. https://icml.cc/virtual/2026/71470
[^S65]: Tang et al., *Rethinking Anomaly Detection on Structured Data: Do We Really Need Graph Neural Networks? (BWGNN)*, ICML 2022, arXiv:2205.15508. https://arxiv.org/abs/2205.15508
[^S69]: *Chopper: A Merchant-Level Payment Transformer for Credit Card Fraud Detection*, arXiv:2612.06476, 2026-12. https://arxiv.org/abs/2612.06476
[^S68]: Regulation (EU) 2026/1744, EUR-Lex official text, 2026. https://eur-lex.europa.eu/eli/reg/2026/1744/oj/eng/xhtml
[^S70]: Xue & Ye, *Attention-Enhanced Reinforcement Learning for Dynamic Portfolio Optimization*, arXiv:2510.06466, 2025-10. https://arxiv.org/pdf/2510.06466
[^S71]: *Behaviorally informed deep reinforcement learning for portfolio optimization with loss aversion and overconfidence*, Scientific Reports, 2026. https://www.nature.com/articles/s41598-026-35902-x_reference.pdf
[^S72]: Hafsi & Vittori, *Optimal Execution with Reinforcement Learning*, arXiv:2411.06389 v2, 2025-11-01. https://arxiv.org/pdf/2411.06389
[^S73]: Xiangting Shi, Yakang Zhang, Manning Yu & Lihao Zhang, *Advanced fraud detection in financial systems: a comparative study of machine learning models on imbalanced data*, Scientific Reports, 2026-07-14. https://www.nature.com/articles/s41598-026-55224-2_reference.pdf
