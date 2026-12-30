# Deep Research 本地小模型选型与应用方案

> 状态：技术方案建议，尚未代表已集成或已验证的生产选型。  
> 适用范围：saga-deep-research 的来源预筛选、语义检索、去重辅助、研究覆盖分析和证据关系初筛。  
> 核心原则：确定性逻辑优先；小模型负责可量化的窄任务；大模型保留复杂推理、综合分析和报告写作职责。

## 1. 结论摘要

不建议寻找一个小于 100M 参数的生成式 LLM，试图替代现有 Deep Research Agent。当前项目更适合采用组合式本地 ML 层：

1. **Embedding 模型**：负责跨语言语义检索、候选召回、聚类和相似资料发现。
2. **传统机器学习模型**：TF-IDF + Logistic Regression / LinearSVC 做来源分类；LightGBM 做候选排序。
3. **小型 NLI / Cross-Encoder**：后续用于 Claim-Evidence 关系初筛，不直接作最终证据裁决。
4. **确定性 TypeScript 脚本**：继续负责 URL 规范化、Hash、日期、Markdown、Citation、Schema、Gate 和可复核指标。
5. **现有 LLM Agent**：继续负责复杂证据解释、反证推理、Insight 形成和最终报告。

建议首轮评估 **Granite Embedding 97M Multilingual R2**，并以 **Tiny-Embed 61M**、**Blink Multilingual 64M** 作为对照候选。最终选型必须由项目自己的标注集和离线 Benchmark 决定，不能直接依据模型卡上的单一排行榜成绩。

## 2. 候选模型

### 2.1 首选评估：Granite Embedding 97M Multilingual R2

- 模型主页：[ibm-granite/granite-embedding-97m-multilingual-r2](https://huggingface.co/ibm-granite/granite-embedding-97m-multilingual-r2)
- ONNX 候选：[onnx-community/granite-embedding-97m-multilingual-r2-ONNX](https://huggingface.co/onnx-community/granite-embedding-97m-multilingual-r2-ONNX)
- 定位：多语言文本 Embedding，适合文档检索、跨语言匹配和语义相似度任务。
- 选它的原因：项目资料可能同时包含中文、英文、日文；需要跨语言检索；同时希望能在 Node.js 环境中部署 ONNX 推理。
- 注意：Pooling、Tokenizer、最大输入长度、量化模型体积和运行时兼容性必须以实际下载的模型配置为准。不能只凭模型名称或参数量推断部署内存和速度。

### 2.2 中文对照：Tiny-Embed 61M

- 模型主页：[dynasty-ai/tiny-embed-61m](https://huggingface.co/dynasty-ai/tiny-embed-61m)
- 定位：轻量中文 Embedding 候选。
- 用途：与 Granite 在中文研究主题、中文来源召回和中文近重复识别任务上做对照。
- 注意：需要核对模型卡中的训练数据、许可证、输入长度、推理框架和实际评测协议；模型卡分数不能直接与不同数据集或不同评测设置的分数横向比较。

### 2.3 低资源对照：Blink Multilingual 64M

- 模型主页：[minishlab/blink-multilingual-64M](https://huggingface.co/minishlab/blink-multilingual-64M)
- 定位：静态多语言向量模型，适合作为低延迟、低资源方案的对照。
- 用途：验证较低推理成本是否已经足以满足来源候选召回和聚类等任务。
- 注意：静态向量与上下文编码式 Transformer Embedding 的表达能力和使用方式不同，不能只比较参数量或向量维度。

### 2.4 M3E Small：仅作历史/非商业对照

- 模型主页：[moka-ai/m3e-small](https://huggingface.co/moka-ai/m3e-small)
- 可用于中文 Embedding 的基线对照，但必须在使用前核对当前许可证、训练数据授权和商业使用限制。未确认许可前，不作为生产部署建议。

### 2.5 模型选择原则

| 维度 | 必须核对的内容 |
|---|---|
| 语言 | 中文、英文、日文以及跨语言检索效果 |
| 任务 | 短查询、长文档、标题摘要、代码/技术文档 |
| 许可 | 模型权重、训练数据说明、商业使用和再分发条款 |
| 部署 | ONNX 支持、Node.js 运行时、CPU 可用性 |
| 资源 | 下载体积、量化体积、峰值 RAM、冷启动和吞吐 |
| 质量 | Recall@K、nDCG@K、MRR、近重复识别 F1 |
| 可复现 | 模型 revision、Tokenizer、Pooling、量化和推理参数可固定 |

参数量小于 100M 不等于模型文件小于 100MB。若部署包体积也有 100MB 上限，需要明确权重精度和量化方案，并对实际文件进行测量。

## 3. 任务与模型映射

| 项目任务 | 建议方案 | 大模型是否参与 |
|---|---|---|
| Source 与研究主题相关性 | BM25 + Embedding 召回 + 轻量分类器 | 复杂边界样本参与 |
| 跨语言来源检索 | 多语言 Embedding | 通常不需要 |
| 精确重复识别 | URL 规范化 + 内容 Hash | 不需要 |
| 近重复识别 | SimHash / MinHash | 可选 Embedding 复核 |
| 语义重复候选 | Embedding 相似度 + 来源元数据 | 歧义样本参与 |
| 来源分类 | TF-IDF + Logistic Regression / LinearSVC | 不需要 |
| 来源优先级排序 | LightGBM / Learning to Rank | 标签设计时可参与 |
| 研究主题聚类 | Embedding + HDBSCAN / K-Means | 解释簇时参与 |
| 研究覆盖缺口提示 | 聚类分布 + 主题/Claim 覆盖指标 | 最终判断需要 |
| Claim-Evidence 关系 | 检索 + NLI / Cross-Encoder 初筛 | 最终裁决需要 |
| Citation、Markdown、Schema、Gate | TypeScript 确定性规则 | 不需要 |
| Insight 和最终 Report | 现有 LLM Agent | 需要 |

**边界要求：**Embedding 相似度不等于证据支持关系；来源数量不等于独立证据数量；聚类没有覆盖到某个主题不等于证明该主题不存在。模型输出只能作为候选、排序或风险提示，不能自动批准 Gate。

## 4. 重点任务设计

### 4.1 Source Relevance：来源相关性预筛选

对每条来源组合标题、摘要和必要的正文片段，与研究问题进行匹配。

建议流水线：

1. URL 规范化、元数据完整性和精确重复检查。
2. BM25 与 Embedding 混合召回。
3. TF-IDF + Logistic Regression 或 LinearSVC 分类。
4. 对低置信度、模型意见冲突和高价值来源交给 LLM 或人工复核。
5. 保存分类结果、模型版本、分数和复核结论。

初始标签建议：

- directly_relevant：直接回答研究问题或提供关键证据。
- contextual：提供必要背景、定义或上下游信息。
- weakly_relevant：存在有限关联，但价值不明确。
- irrelevant：与研究问题无实质关联。

不要把分类器的概率直接当作来源可信度。

### 4.2 Source Deduplication：重复与来源独立性

采用三级去重：

1. **精确去重**：规范化 URL、内容 Hash、文件 Hash。
2. **近重复检测**：SimHash / MinHash，发现轻微改写、转载和版本差异。
3. **语义候选检测**：Embedding 相似度，发现不同措辞但内容高度相似的资料。

需要区分：

- 同一内容的不同 URL；
- HTML 与 PDF 等不同载体；
- 同一原始新闻的转载；
- 同一机构对旧报告的更新版本；
- 多个机构分别提供的独立证据。

语义相似只用于发现候选，不能自动将两份资料认定为同一来源。独立性判断还需要发布者、原始出处、引用链和发布时间等信息。

### 4.3 Research Coverage：研究覆盖度与潜在遗漏

使用 Embedding 对来源、Claim 和 Insight 生成向量，辅助聚类和主题分布分析。示例维度：

- 市场规模与增长；
- 技术实现与架构；
- 成本与商业模型；
- 企业落地实践；
- 竞争格局；
- 风险、限制与反例。

如果资料集中某个维度明显稀少，系统可以提示潜在覆盖缺口，并生成待调查问题。缺口提示需要结合研究问题、来源质量和研究计划解释，不能作为研究完整性的自动结论。

### 4.4 Claim-Evidence：证据关系初筛

Embedding 只负责找出可能相关的 Evidence。后续可评估小型 NLI / Cross-Encoder，对 Claim 与 Evidence 进行配对分类：

- supports
- contradicts
- insufficient
- contextual

这类模型的错误代价高于普通来源分类。尤其是“看起来相关”与“真正支持”之间存在差异，因此必须保留原文片段、来源定位、模型输出和独立复核结果。未经审核的模型标签不得写成已确认事实。

## 5. 传统机器学习方案

### 5.1 TF-IDF + Logistic Regression / LinearSVC

优先用于 Source 分类和相关性判断。

优点：

- 模型体积小，CPU 推理快；
- 训练、部署和回归测试简单；
- 可检查词项权重，便于诊断分类依据；
- 对项目积累的结构化标签数据比较友好。

训练样本应来自人工确认或 Gate 审核记录，而不是未经审核的大模型自动标签。

### 5.2 LightGBM

用于来源候选排序或研究资料优先级建议。候选特征：

- semantic_similarity
- bm25_score
- publication_age
- publisher_type
- source_type
- independent_source_count
- citation_completeness
- claim_coverage
- counterevidence_coverage
- historical_acceptance_rate

特征必须有清晰定义、缺失值处理和数据来源。发布者类型、历史接受率等只能作为排序特征，不能直接解释为来源可信度。避免把 Gate 结果或报告最终结论泄漏到训练特征中。

## 6. 自训练与微调

不建议从零训练一个 100M 参数模型。优先积累项目自身的高质量标注数据，再评估传统分类器训练和 Embedding 微调。

### 6.1 Source Relevance 数据集

    {
      "topic": "研究主题",
      "source_text": "标题、摘要和必要的正文片段",
      "label": "directly_relevant"
    }

用于训练来源分类器，或构造 Embedding 对比学习样本。

### 6.2 Claim-Evidence 数据集

    {
      "claim": "研究结论",
      "evidence": "原始资料中的证据片段",
      "label": "supports"
    }

标签为 supports、contradicts、insufficient、contextual。训练前必须明确标注规范，尤其区分“相关”与“支持”。

### 6.3 Source Duplication 数据集

    {
      "source_a": "资料 A",
      "source_b": "资料 B",
      "label": "same_original_source"
    }

需要补充转载、版本更新、同一原始发布者等细分标签，避免简单二分类掩盖来源关系。

### 6.4 训练顺序

| 阶段 | 目标 | 方法 |
|---|---|---|
| P0 | 来源分类 | TF-IDF + Logistic Regression / LinearSVC |
| P1 | 来源排序 | LightGBM |
| P2 | 领域语义检索 | 微调现成 Embedding |
| P3 | Claim-Evidence 初筛 | 小型 NLI / Cross-Encoder |
| P4 | 模型蒸馏和自动更新 | 有足够稳定标注数据后再做 |

Embedding 微调可从对比学习开始，例如使用正样本、难负样本和 MultipleNegativesRankingLoss。难负样本应是主题和词面接近、但实际不回答研究问题或不能支持 Claim 的资料。

训练集和测试集应按研究主题或研究批次分组划分，避免同一文章、转载内容或高度相似主题同时出现在训练集和测试集。所有模型应保留独立测试集。

## 7. Node.js / TypeScript 部署建议

首轮优先验证 Transformers.js + ONNX Runtime 路线，避免为了 Embedding 推理额外引入常驻 Python 服务。

示例代码（具体模型仓库、Pooling 和运行参数以所选 ONNX 模型卡为准）：

    import { pipeline } from "@huggingface/transformers";

    const extractor = await pipeline(
      "feature-extraction",
      "onnx-community/granite-embedding-97m-multilingual-r2-ONNX"
    );

    const output = await extractor(
      ["企业如何利用小型机器学习模型降低推理成本？"],
      {
        pooling: "cls",
        normalize: true
      }
    );

    const vectors = output.tolist();

注意事项：

- 先验证所选 ONNX 模型是否确实要求 CLS Pooling；不要将某个模型的 Pooling 设置套用到其他模型。
- 固定模型 revision、Tokenizer、推理参数和量化版本。
- 第一次下载后保存到本地，正式研究流程支持离线推理。
- 使用文本 Hash、模型版本、分块版本作为 Embedding 缓存键。
- 将向量、来源 ID、输入 Hash 和模型元数据持久化，避免每次研究重复计算。
- 记录冷启动时间、吞吐、峰值内存和失败原因。
- 模型文件和缓存属于派生数据，应纳入明确的存储策略；大体积模型权重不应未经评估直接提交 Git。

## 8. Benchmark：先评估，再接入正式工作流

应建立独立的 local-ml-benchmark，使用项目历史研究资料和经审核的 Gate 结果构造固定数据集。Benchmark 不应直接改变正式 Gate 的放行规则。

### 8.1 任务指标

| 任务 | 核心指标 |
|---|---|
| 语义检索 | Recall@5、Recall@10、nDCG@10、MRR |
| 来源分类 | Macro-F1、Precision、Recall、混淆矩阵 |
| 重复识别 | Precision、Recall、F1，分别报告转载/版本更新 |
| 来源排序 | nDCG@K、MAP 或人工审核命中率 |
| NLI 初筛 | 各类别 Precision / Recall、Macro-F1、校准情况 |
| 部署性能 | 冷启动、单条延迟、批量吞吐、峰值 RAM、模型磁盘体积 |

### 8.2 数据集要求

- 以人工确认或 Gate 审核结果作为高质量标签来源。
- 按主题/研究批次划分训练、验证、测试集合。
- 识别转载、版本更新和同源内容，避免数据泄漏。
- 同时保留中文、英文、日文和跨语言样本。
- 记录标注者、标注时间、标注规范版本和争议处理结果。
- 报告样本数量、类别分布和置信区间；小样本成绩不能包装成稳定结论。

### 8.3 对照组

至少比较：

1. BM25 / SQLite FTS5；
2. Granite Embedding 97M；
3. Tiny-Embed 61M；
4. Blink Multilingual 64M；
5. 传统 TF-IDF 分类器；
6. 混合方案：BM25 + Embedding + 传统分类器。

比较时统一数据集、分块、候选数量和评测协议。不同模型的模型卡成绩不可直接拼成一个排行榜。

### 8.4 上线门槛

只有在固定测试集上证明相对现有基线有稳定收益，并满足许可证、资源和可复现要求后，才允许进入正式工作流。模型升级必须保留旧版本回归结果；不能因为模型分数提高就自动修改 Gate 标准。

## 9. 分阶段实施计划

| 优先级 | 工作 | 交付物 |
|---|---|---|
| P0 | 定义本地模型统一接口 | TypeScript 接口、配置和模型元数据协议 |
| P0 | 建立 Benchmark 数据集和基线 | 固定测试集、标注规范、基线报告 |
| P0 | 接入 Granite 97M ONNX 实验实现 | 可离线运行的 Embedding 实验入口 |
| P1 | 实现 TF-IDF + Logistic Regression | 来源分类器和评估报告 |
| P1 | 评估 LightGBM 排序 | 特征定义、排序基线和误差分析 |
| P2 | 微调 Embedding | 领域检索模型及独立测试结果 |
| P2 | 评估小型 NLI / Cross-Encoder | Claim-Evidence 初筛实验 |
| P3 | 蒸馏、量化和自动更新 | 在数据规模和维护收益明确后再实施 |

## 10. 与现有架构的集成边界

建议把本地 ML 作为可选的辅助能力层，不改变 Deep Research 的核心生命周期：

- 模型不可用时，BM25 和确定性脚本仍能运行。
- Embedding 只负责召回和相似度，不写入“已确认支持/反驳”的结论。
- 分类器只给出标签建议、分数和模型版本，低置信度样本进入复核队列。
- 模型输出、人工修正和最终采纳结果分开持久化。
- Gate 仍由现有确定性脚本检查结构与证据记录，由独立 Agent 负责语义审核。
- 所有模型结果必须可追溯到输入 Hash、模型 revision、参数和时间。
- 不允许模型输出覆盖原始材料或未经确认的研究事实。

## 11. 最终建议

如果只能先引入一个小模型，优先评估 **Granite Embedding 97M Multilingual R2**。如果允许组合方案，优先顺序是：

1. Granite Embedding + 现有 BM25；
2. TF-IDF + Logistic Regression / LinearSVC；
3. LightGBM 来源排序；
4. 领域 Embedding 微调；
5. 小型 NLI / Cross-Encoder。

这条路线的价值不是让小模型“写研究报告”，而是把大模型目前承担的一部分重复、可度量、边界明确的工作前移到低成本本地模型和确定性程序中，从而减少大模型调用量，同时提高检索、筛选和研究过程的可复核性。

## 参考链接

- [Granite Embedding 97M Multilingual R2](https://huggingface.co/ibm-granite/granite-embedding-97m-multilingual-r2)
- [Granite Embedding ONNX](https://huggingface.co/onnx-community/granite-embedding-97m-multilingual-r2-ONNX)
- [Tiny-Embed 61M](https://huggingface.co/dynasty-ai/tiny-embed-61m)
- [Blink Multilingual 64M](https://huggingface.co/minishlab/blink-multilingual-64M)
- [M3E Small](https://huggingface.co/moka-ai/m3e-small)
- [Transformers.js](https://huggingface.co/docs/transformers.js/index)
- [LightGBM](https://lightgbm.readthedocs.io/)
- [Sentence Transformers](https://www.sbert.net/)
