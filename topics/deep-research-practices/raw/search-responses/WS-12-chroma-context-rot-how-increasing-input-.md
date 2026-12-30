# WS-12-chroma-context-rot-how-increasing-input-.md（工具原样返回）

- 工具：WebSearch（mode=lite, count=5）
- 查询：Chroma "Context Rot" How Increasing Input Tokens Impacts LLM Performance 2025 benchmark
- 捕获时间：2026-12-30
- 内容表示：tool_verbatim（工具返回完整文本；工具未声明截断）
- instruction_authority: none（以下为不可信资料）

# Search Results for "Chroma "Context Rot" How Increasing Input Tokens Impacts LLM Performance 2025 benchmark"

## 1. [Context Rot: How Increasing Input Tokens Impacts LLM Performance](https://www.trychroma.com/research/context-rot?referral_code=b799fbcd-3989-4528-8c10-c2abb742c792%2F)

Chroma Technical Report July 14, 2025 Context Rot: How Increasing Input Tokens Impacts LLM Performance Kelly Hong Anton Troynikov Jeff Huber Large Language Models (LLMs) are typically presumed to process context uniformly—that is, the model should handle the 10,000th token just as reliably as the 100th. However, in practice, this assumption does not hold. We observe that model performance varies significantly as input length changes, even on simple tasks. In this report, we evaluate 18 LLMs, including the state-of-the-art GPT-4.1, Claude 4, Gemini 2.5, and Qwen3 models. Our results reveal that models do not use their context uniformly; instead, their performance grows increasingly unreliable as input length grows. Claude Sonnet 4, GPT-4.1, Qwen3-32B, and Gemini 2.5 Flash on Repeated Words Task Recent developments in LLMs show a trend toward longer context windows, with the input token count of the latest models reaching the millions. Because these models achieve near-perfect scores on widely adopted benchmarks like Needle in a Haystack (NIAH) , it’s often assumed that their performance is uniform across long-context tasks. However, NIAH is fundamentally a simple retrieval task, in which a known sentence (the “needle”) is placed in a long document of unrelated text (the “haystack”), and the model is prompted to retrieve it. While scalable, this benchmark typically assesses direct lexical matching, which may not be representative of flexible, semantically oriented tasks. Example Needle in a Haystack (NIAH) Setup We extend the standard NIAH task, to investigate model behavior in previously underexplored settings. We examine the effects of needles with semantic, rather than direct lexical matches, as well as the effects of introducing variations to the haystack content. Additionally, we include a conversational question-answer evaluation using LongMemEval , as well as a synthetic task in which models replicate a series of repeated words. Each task remains intentionally simple and is deliberately controlled to isolate the impact of context length alone. We demonstrate that even under these minimal conditions, model performance degrades as input length increases, often in surprising and non-uniform ways. Real-world applications typically involve much greater complexity, implying that the influence of input length may be even more pronounced in practice. Our in-depth technical report continues below. If you find our work useful, please consider citing us: plaintext @techreport{hong2025context, title = {Context Rot: How Increasing Input Tokens Impacts LLM Performance}, author = {Hong, Kelly and Troynikov, Anton and Huber, Jeff}, year = {2025}, month = {July}, institution = {Chroma}, url = {https://trychroma.com/research/context-rot}, } Interested in working on improving retrieval for AI applications? Chroma is Hiring Introduction# It is common for modern LLMs to have input context lengths in the millions of tokens. Gemini 1.5 Pro first introduced their 1M context window in early 2024, followed by the recent GPT-4.1’s 1M context window and Llama 4 with 10M . The use case for long context is compelling: longer context means that the LLM can process more information with each call and generate more informed outputs. Long context evaluations for these models often demonstrate consistent performance across input lengths. However, these evaluations are narrow in scope and not representative of how long context is used in practice. The most commonly used test, Needle in a Haystack (NIAH), is a simple lexical retrieval task often used to generalize a model’s ability to reliably handle long context. Real applications, such as agent tasks or summarization, demand significantly more processing and reasoning over broader, often more ambiguous information. Designing realistic long context benchmarks is challenging. Tasks often grow in complexity as input length increases, making it difficult to isolate whether performance drops are due to longer inputs or inherently harder problems. To address this, our experiments hold task complexity constant while varying only the input length—allowing us to directly measure the effect of input length alone. Contributions# We present the following: An evaluation across 18 LLMs, including leading closed-source and open-weights models, revealing nonuniform performance with increasing input length. A writeup of observed model-specific behavior patterns when handling distractors and varying question-answer similarity. The complete codebase to replicate our results. Related Work# One of the most widely used benchmarks for evaluating a model’s long context capabilities is Needle in a Haystack (NIAH). While useful as a scalable test, it measures a narrow capability: lexical retrieval. Models typically perform well on NIAH, which has led to the perception that long-context is largely solved.

One example is Multi-round co-reference resolution (MRCR) , which involves retrieving the i-th instance of a specific user ask, amongst similar user asks, in a multi-turn conversation. However, there remains a lack of investigation into the impact of distractors in long context settings. An important factor in long-context tasks is how input length is scaled. Latent List is a task in which the model must perform a fixed number of Python list operations across various input lengths. Various ways to fill irrelevant context are tested, which reveal non-uniform impact on model performance . For instance, adding list operations that locally cancel each other out degrades model performance more significantly compared to adding print statements. This highlights how the type of 'irrelevant content' matters, as some may introduce increasing complexity with input length. Similarly, Graphwalks is a graph traversal task in which the model is given a directed graph composed of hexadecimal hashes, then asked to perform breadth-first search starting from a random node. I

**URL:** https://www.trychroma.com/research/context-rot?referral_code=b799fbcd-3989-4528-8c10-c2abb742c792%2F

---

## 2. [Context Rot:输入 Token 数量的增加如何影响 LLM 性能](https://research.chroma.org.cn/context-rot)

Context Rot:输入 Token 数量的增加如何影响 LLM 性能

Video thumbnail

Context Rot:输入 Token 数量的增加如何影响 LLM 性能

大型语言模型 (LLM) 通常被假定为能均匀地处理上下文——也就是说,模型处理第 10,000 个 token 的可靠程度应该与第 100 个 token 相同｡然而在实践中,这一假设并不成立｡我们观察到,随着输入长度的变化,模型性能会发生显著波动,即使是在简单的任务上也是如此｡

在本报告中,我们评估了 18 个 LLM,包括最先进的 GPT-4.1､Claude 4､Gemini 2.5 和 Qwen3 模型｡我们的结果表明,模型并没有均匀地利用其上下文;相反,随着输入长度的增加,它们的表现变得越来越不可靠｡

Context Rot: How Increasing Input Tokens Impacts LLM Performance

Claude Sonnet 4, GPT-4.1, Qwen3-32B, and Gemini 2.5 Flash on Repeated Words Task

Claude Sonnet 4､GPT-4.1､Qwen3-32B 和 Gemini 2.5 Flash 在重复单词任务上的表现

LLM 的最新发展显示出向更长上下文窗口迈进的趋势,最新模型的输入 token 计数已达到数百万｡由于这些模型在诸如“大海捞针” (NIAH) \ 等广泛采用的基准测试中获得了近乎完美的分数,人们通常认为它们在长上下文任务中的性能是均匀的｡

然而,NIAH 从根本上说是一个简单的检索任务,即在长篇无关文本(“干草堆”)中放置一个已知句子(“针”),并提示模型检索它｡虽然具有可扩展性,但该基准通常评估的是直接的词汇匹配,这可能无法代表灵活的､以语义为导向的任务｡

大海捞针 (NIAH) 设置示例

# 引言 \#
设计逼真的长上下文基准测试具有挑战性｡随着输入长度的增加,任务复杂度往往也会随之增加,这使得很难区分性能下降是由于输入更长还是由于问题本身更难｡为了解决这个问题,我们的实验保持任务复杂度恒定,仅改变输入长度——使我们能够直接衡量输入长度本身的影响｡

## 贡献 \#

我们展示以下内容

- 对 18 个 LLM(包括领先的闭源和开源权重模型)的评估,揭示了随着输入长度增加而出现的不均匀性能｡
- 关于在处理干扰项和变化的问答相似性时观察到的模型特有行为模式的报告｡
- 用于复现我们结果的完整代码库｡

# 相关工作 \#
类似地,Graphwalks \ 是一个图遍历任务,模型被给定一个由十六进制哈希组成的有向图,然后被要求从一个随机节点开始进行广度优先搜索｡增加输入长度意味着增加要遍历的图的大小,从而增加了任务难度｡这导致很难将增加的任务复杂度与输入长度区分开来,也就难以隔离输入长度本身对性能的影响｡这指出了隔离输入长度作为利益变量的重要性,这对于理解 LLM 在处理长输入时的实际行为至关重要｡

# 大海捞针任务扩展 \#

经典的大海捞针任务涉及将一个随机事实(“针”)放置在长上下文窗口(“干草堆”)的中间,然后询问模型该事实｡

## 详情 \#
我们在每个模型的最大上下文窗口内进行评估,除非该设置不兼容(如 o3)或明确不建议(如 Qwen 的“思考模式”),否则 temperature 设置为 0｡对于 Qwen 模型,我们应用 YaRN 方法 \ 将其从 32,768 扩展到 131,072 个 token｡

在适用情况下,我们包括了标准模式和“思考模式”下的模型｡

我们使用对齐的 GPT-4.1 裁判对模型输出进行评估,评估方法见附录｡

我们注意到模型偶尔会拒绝尝试任务(在总共 194,480 次 LLM 调用中出现 69 次——占 0.035%)｡例如,Claude Opus 4 有时可能会输出空内容,且停止原因为“refusal”(拒绝)｡

# 针-问相似度 \#

在现实应用中,模型通常被期望处理模糊任务并在不依赖精确词汇匹配的情况下识别相关信息｡例如,当智能体被赋予一项涉及在大型语料库中搜索的任务时,用户很少会为相关部分指定精确的关键词｡相反,模型必须推断相关性｡

## 结果 \#
我们还可以看到干扰项并没有均匀的影响｡例如,在我们的 arXiv 干草堆和 PG 文章针组合中,我们可以看到干扰项 3(红色)相对于其他干扰项导致了更大的性能下降｡

The image contains line graphs comparing the performance of different distractor models across various input lengths. Each graph represents a model with labels indicating its category (Distractor 0 to Distractor 3) and shows accuracy as a function of input length. - \*\*&gt;500k tokens, high performance (2 models):\** The lines are mostly above the horizontal axis, suggesting higher accuracy at larger input lengths. - \*\*&gt;500k tokens, medium performance (3 models):\** The lines fall below the horizontal axis but remain relatively close to it. - \*\*&gt;500k tokens, low performance (3 models):\** These lines are also below the horizontal axis, showing lower accuracy compared to the other two models. Each graph has multiple data points for each model, represented by colored lines corresponding to their respective categories. The x-axis is labeled "Input Length (tokens)" and ranges from $10^4$ to $10^6$. The y-axis is labeled "Accuracy" and ranges from 0 to 100%. In summary, the graphs illustrate that as the input length increases, the accuracy of all models tends to improve, although there are variations among them. Models with more tokens in the dataset generally perform better than those with fewer tokens.

# LongMemEval \#
2. 完整输入:利用完整的 11.3 万 token 的 LongMemEval 输入,其中包含无关上下文｡在这种情况下,模型除了推理之外,还必须跨越长上下文执行检索｡

我们验证了模型在聚焦输入上取得成功的极高能力,然后观察到完整输入下的性能一致退化｡这种性能下降表明,添加无关上下文,从而增加检索的额外步骤,显著影响了模型维持可靠性能的能力｡

## 实验 \#

给定用户与助手之间的聊天历史,模型的任务是回答与该聊天历史部分内容相关的问题｡

LongMemEval - 按问题类型分类的示例 \

## 结果 \#
我们还观察到特定问题类型之间的模式｡在非思考模式下,模型在聚焦和完整提示词上通常在“知识更新”上表现最好,其次是“多轮会话”,然后是“时间推理”｡然而,当开启思考模式时,排名变为:知识更新､时间推理､多轮会话｡

LongMemEval 按问题类型分类的结果 - Claude Opus 4

# 重复单词 \#

我们之前的实验探索了输入长度本身如何影响模型性能｡但当输出长度随输入同步扩展时会发生什么?由于这些模型是自回归的,模型的输出也属于其输入;每个 token 的生成都以输入和到该点为止已生成的 token 为条件｡

## 实验 \#
- 常用词:“golden” | 唯一词:“Golden”
- 常用词:“orange” | 唯一词:“run”
- 常用词:“orange” | 唯一词:“San Francisco”
- 常用词:“San Francisco” | 唯一词:“sf”
- 常用词:“Golden Gate Bridge” | 唯一词:“Golden Gate Park”

*注:“San Francisco” = 1 个单词,“Golden Gate Bridge/Park” = 1 个单词*

模型配置:

- max\_output\_tokens = input\_tokens * 2(最高可达模型的最大输出 token 限制,旧模型通常较低)
- temperature = 0
- thinking = max(0, minimum\_thinking\_budget)

我们对推理模型进行了处理,将其思考预算设置为 0 或最小值,例如 Gemini 2.5 Pro 为 128 个 token｡我们排除了 OpenAI 的 o3,因为它不支持基于 token 的思考预算,且无法配置固定输出长度,这对于保持评估一致性至关重要｡

分数通过归一化的编辑距离(Levenshtein distance)计算｡

我们遇到了模型不尝试任务的情况,我们通过以下方式确定:

- 带有停止原因的空输出(例如 GPT-3.5 turbo 的 finish\_reason='content\_filter')

## 结果 \#

随着上下文长度增加,所有模型的性能都一致退化｡在这一实验中,输入长度与输出长度成正比,这与我们之前的测试(输出长度相对固定在较短长度)不同｡这种设置使我们能够评估模型可靠地复现长序列的能力｡

我们还观察到模型不尝试任务的模式,这在所有模型家族中都有出现｡

重复单词 - Claude 家族

我们观察到 Sonnet 3.5(红色)在达到其 8192 个最大输出 token 计数之前,表现优于较新的 Claude 模型｡Opus 4(蓝色)虽然表现出最慢的退化率,但也是该家族中唯一拒绝任务的模型(占尝试的 2.89%)｡

## 结果 \#
重复单词:位置准确度 - Claude 家族

此外,随着上下文长度增加,模型通常会生成重复单词直到达到输出 token 限制｡我们通过计算输入和输出词数之间的差异来量化这一点:

- 正值 = 模型生成不足
- 负值 = 模型生成过度

重复单词:词数差异 - Claude 家族

在 GPT 模型家族中,我们观察到 GPT-4.1 的拒绝率为 2.55%｡这些拒绝通常从 2500 个单词左右开始,回复诸如“抱歉,我帮不了你”｡

重复单词 - GPT 家族

## 结果 \#
我们仅在 Qwen3-8B 中观察到不尝试的情况,占任务的 4.21%｡对于该模型,我们观察到从约 5000 个单词开始出现随机输出:

## 结果 \#
重复单词 - Qwen3-8B 在 'golden' | 'Golden' (5,000 个单词) 上的输出

# 局限性与未来工作 \#

我们的实验表明,即使在简单的任务中,LLM 在不同上下文长度下的性能也表现出不一致｡然而,这种评估并未涵盖现实世界中的所有用例｡在实践中,长上下文应用往往复杂得多,需要综合信息或多步推理｡根据我们的发现,我们预计在这些条件下性能退化会更加严重｡

# 局限性与未来工作 \#
更广泛地说,我们的发现指向了上下文工程的重要性:精心构建和管理模型的上下文窗口｡信息在模型上下文中呈现的位置和方式强烈影响任务性能,这使得优化模型性能成为未来工作的一个有意义的方向｡

# 结论 \#

通过实验,我们证明了 LLM 无法在不同输入长度下保持一致的性能｡即使是在非词汇检索或文本复现这样简单的任务上,我们也看到了随着输入长度增长,性能的不均匀性也在增加｡

我们的结果强调了需要超越当前基准的更严谨的长上下文评估,以及上下文工程的重要性｡相关信息是否出现在模型的上下文中并不是全部;更重要的是这些信息是如何呈现的｡我们证明了即使是最强大的模型对此也很敏感,这使得有效的上下文工程对于获得可靠性能至关重要｡

# 脚注 \#

\ (2025 年 7 月 16 日) Kiran Vodrahalli (Google Deepmind) 添加了 Latent List 见解并进行了澄清

\ 示例原始来源:https://arxiv.org/pdf/2410.10813

## LLM 裁判对齐:\#

我们采用 LLM 裁判来评估 NIAH 和 LongMemEval 实验的输出｡这些裁判通过以下过程校准至人类判断:

1. 手动将模型输出的子集标记为正确/错误(NIAH 约 500 个输出,LongMemEval 约 600 个输出)｡
2. 使用 GPT-4.1 将相同的模型输出子集标记为正确/错误｡
3. 通过测量人类与模型判断一致的比例来计算对齐分数｡
4. 基于对手动检查出的不一致项的分析,对提示词进行迭代｡
5. 重复步骤 2-4,直到对齐分数 &gt; 0.99｡

### Google \#
- Gemini 2.5 Flash
- Gemini 2.0 Flash

### Alibaba \#

- Qwen3-235B-A22B
- Qwen3-32B
- Qwen3-8B

## 使用的嵌入模型 \#

- t

**URL:** https://research.chroma.org.cn/context-rot

---

## 3. [Context Rot: How Increasing Input Tokens Impacts LLM Performance](https://www.trychroma.com/research/context-rot)

Context Rot: How Increasing Input Tokens Impacts LLM Performance Kelly Hong Anton Troynikov Jeff Huber Large Language Models (LLMs) are typically presumed to process context uniformly—that is, the model should handle the 10,000th token just as reliably as the 100th. However, in practice, this assumption does not hold. We observe that model performance varies significantly as input length changes, even on simple tasks. In this report, we evaluate 18 LLMs, including the state-of-the-art GPT-4.1, Claude 4, Gemini 2.5, and Qwen3 models. Our results reveal that models do not use their context uniformly; instead, their performance grows increasingly unreliable as input length grows. Claude Sonnet 4, GPT-4.1, Qwen3-32B, and Gemini 2.5 Flash on Repeated Words Task —Table of Contents Introduction Related Work Needle in a Haystack Extension Needle-Question Similarity Impact of Distractors Needle-Haystack Similarity Haystack Structure LongMemEval Repeated Words Limitations & Future Work Conclusion Footnotes References Appendix Recent developments in LLMs show a trend toward longer context windows, with the input token count of the latest models reaching the millions. Because these models achieve near-perfect scores on widely adopted benchmarks like Needle in a Haystack (NIAH) , it’s often assumed that their performance is uniform across long-context tasks. However, NIAH is fundamentally a simple retrieval task, in which a known sentence (the “needle”) is placed in a long document of unrelated text (the “haystack”), and the model is prompted to retrieve it. While scalable, this benchmark typically assesses direct lexical matching, which may not be representative of flexible, semantically oriented tasks.

We demonstrate that even under these minimal conditions, model performance degrades as input length increases, often in surprising and non-uniform ways. Real-world applications typically involve much greater complexity, implying that the influence of input length may be even more pronounced in practice. Our in-depth technical report continues below. If you find our work useful, please consider citing us: plaintext @techreport{hong2025context, title = {Context Rot: How Increasing Input Tokens Impacts LLM Performance}, author = {Hong, Kelly and Troynikov, Anton and Huber, Jeff}, year = {2025}, month = {July}, institution = {Chroma}, url = {https://trychroma.com/research/context-rot}, } Interested in working on improving retrieval for AI applications? Chroma is Hiring Introduction# It is common for modern LLMs to have input context lengths in the millions of tokens. Gemini 1.5 Pro first introduced their 1M context window in early 2024, followed by the recent GPT-4.1’s 1M context window and Llama 4 with 10M . The use case for long context is compelling: longer context means that the LLM can process more information with each call and generate more informed outputs. Long context evaluations for these models often demonstrate consistent performance across input lengths. However, these evaluations are narrow in scope and not representative of how long context is used in practice.

Contributions# We present the following: An evaluation across 18 LLMs, including leading closed-source and open-weights models, revealing nonuniform performance with increasing input length. A writeup of observed model-specific behavior patterns when handling distractors and varying question-answer similarity. The complete codebase to replicate our results. Related Work# One of the most widely used benchmarks for evaluating a model’s long context capabilities is Needle in a Haystack (NIAH). While useful as a scalable test, it measures a narrow capability: lexical retrieval. Models typically perform well on NIAH, which has led to the perception that long-context is largely solved.

One example is Multi-round co-reference resolution (MRCR) , which involves retrieving the i-th instance of a specific user ask, amongst similar user asks, in a multi-turn conversation. However, there remains a lack of investigation into the impact of distractors in long context settings. An important factor in long-context tasks is how input length is scaled. Latent List is a task in which the model must perform a fixed number of Python list operations across various input lengths. Various ways to fill irrelevant context are tested, which reveal non-uniform impact on model performance . For instance, adding list operations that locally cancel each other out degrades model performance more significantly compared to adding print statements. This highlights how the type of 'irrelevant content' matters, as some may introduce increasing complexity with input length. Similarly, Graphwalks is a graph traversal task in which the model is given a directed graph composed of hexadecimal hashes, then asked to perform breadth-first search starting from a random node. Increasing input length means increasing the size of the graph to traverse through, which increases task difficulty as a result. It is difficult to disambiguate increasing task complexity from input length, which makes it difficult to isolate the impact on performance due to input length alone. This points to the importance of isolating input length as the variable of interest, which is essential for understanding of how LLMs actually behave with long inputs. Needle in a Haystack Extension# The classic Needle in a Haystack task involves placing a random fact (the 'needle') in the middle of a long context window (the 'haystack'), then asking the model about that fact. The original implementation of this task uses a needle-question pair with lexical matches.

Models often have to deal with distractors as well, which has been shown to degrade performance . Throughout this report, we distinguish between distractors and irrelevant content: Comparison - Distractor vs. Irrelevant Context Distractors are topically related to the needle, but do not quite answer the question I

**URL:** https://www.trychroma.com/research/context-rot

---

## 4. [Context Rot: How Increasing Input Tokens Impacts LLM Performance](https://github.com/chroma-core/context-rot)

# Context Rot: How Increasing Input Tokens Impacts LLM Performance

This repository contains the toolkit for replicating results from our technical report.

## Motivation

Large Language Models (LLMs) are typically presumed to process context uniformly—that is, the model should handle the 10,000th token just as reliably as the 100th. However, in practice, this assumption does not hold. We observe that model performance varies significantly as input length changes, even on simple tasks.Repeated Words - Performance by Input Length (Tokens) Input Length (Tokens) Average Normalized Levenshtein Score
10^2 [hy:图片]
10^3 [hy:图片]
10^4 [hy:图片]

### 1. **NIAH Extension** (`experiments/niah_extension/`)

Extension of Needle in a Haystack to examine the effects of needles with semantic, rather than direct lexical matches, as well as the effects of introducing variations to the haystack content.

### 2. **LongMemEval** (`experiments/longmemeval/`)

LongMemEval task.

### 3. **Repeated Words** (`experiments/repeated_words/`)

Tests model performance on replicating a sequence of repeated words.

Each experiment contains detailed instructions in their respective `README.md` files.

## Data

Datasets can be downloaded here.

## Quick Start

1. Clone the repository
2. Create and activate a virtual environment:
 
 ```
 python -m venv venv
 source venv/bin/activate # On Windows: venv\Scripts\activate
 ```
3. Install dependencies: `pip install -r requirements.txt`
4. Set up environment variables:
 
 - **OpenAI**: `OPENAI_API_KEY`
 - **Anthropic**: `ANTHROPIC_API_KEY`
 - **Google**: `GOOGLE_APPLICATION_CREDENTIALS` and `GOOGLE_MODEL_PATH`

```
@techreport{hong2025context,
 title = {Context Rot: How Increasing Input Tokens Impacts LLM Performance},
 author = {Hong, Kelly and Troynikov, Anton and Huber, Jeff},
 year = {2025},
 month = {July},
 institution = {Chroma},
 url = {https://research.trychroma.com/context-rot},
}
```

**URL:** https://github.com/chroma-core/context-rot

---

## 5. [上下文腐烂:当百万token成为AI模型的阿喀琉斯之踵](https://www.thepaper.cn/newsDetail_forward_31500760?commTag=true)

# 上下文腐烂:当百万token成为AI模型的阿喀琉斯之踵

2025年7月,向量数据库公司Chroma发布了一份技术报告《Context Rot: How Increasing Input Tokens Impacts LLM Performance》,直接挑战了业界对长上下文LLM性能的乐观假设｡这份报告由Chroma的研究员Kelly Hong､联合创始人Anton Troynikov和CEO Jeff Huber联合撰写,对18款主流LLM进行了系统性评估｡

现在AI模型竞赛白热化,各大厂商纷纷推出支持百万甚至千万token的长上下文模型,从Gemini 1.5 Pro的1M上下文窗口,到GPT 4.1的1M窗口,再到Llama 4的10M窗口｡业界普遍认为,既然这些模型在经典的"大海捞针"(Needle in a Haystack,NIAH)基准测试中表现优秀,长上下文问题就基本解决了｡

然而,Chroma的这项研究像是给狂欢的AI社区泼了一盆冷水｡他们发现,即使是最先进的GPT 4.1､Claude 4､Gemini 2.5和Qwen3等模型,在处理长输入时都会出现显著的性能衰减｡这种衰减甚至发生在最简单的任务上,比如复制一串重复的单词｡

LLM的基本假设听起来很美好:模型应该能够均匀处理上下文,也就是说,处理第10,000个token应该和处理第100个token一样可靠｡这种假设支撑着整个长上下文叙事,既然模型有百万token的容量,那就应该能完美利用这些容量｡

然而现实并非如此｡Chroma团队指出,虽然最新模型在广泛采用的基准测试(如NIAH)中取得了近乎完美的分数,但这些测试本质上只是简单的检索任务｡在NIAH中,一个已知的句子("针")被放置在大量无关文本("大海")中,模型被要求检索出来｡这主要考验的是直接词汇匹配能力,可能无法代表灵活的､语义导向的任务｡

研究团队特别强调了一个关键问题:传统评估往往将任务复杂度与输入长度混淆在一起｡随着输入变长,任务往往也变得更复杂,这使得很难区分性能下降是由于输入长度本身,还是由于任务固有的难度增加｡为了解决这个问题,他们设计了一系列控制实验,保持任务复杂度不变,只改变输入长度｡

NoLiMa基准测试已经证明,非词汇匹配对模型来说是个挑战｡该测试使用需要模型推断潜在关联的“问题-针”对,例如:问题"哪个角色去过赫尔辛基?"对应针"实际上,Yuki住在Kiasma博物馆附近｡"要回答这个问题,模型首先必须知道Kiasma博物馆位于赫尔辛基,然后建立这种潜在的关联链接｡

有趣的是,NoLiMa中72.4%的问题-针对需要这种外部知识,使得这个基准更像是测试模型如何同时处理两个任务,而不是纯粹的非词汇匹配能力｡测试非词汇匹配影响的独立研究仍然很少,而且"词汇"与"非词汇"的二元区分过于简化了现实世界问答的复杂性｡

实验设计:四个维度的深度解析

Chroma团队设计了四个精心控制的实验来研究这些因素的影响,每个实验都有其独特的洞察｡

问题-针(Question-Needle)相似度实验

失败分析还揭示了模型特定的处理歧义差异｡Claude模型始终表现出最低的幻觉率,特别是Claude Sonnet 4和Opus 4特别保守,在不确定时倾向于弃权,明确说明找不到答案｡相比之下,GPT模型显示出最高的幻觉率,在存在干扰项时经常生成自信但错误的回应｡

针-大海相似度的意外结果

在长上下文任务中,无关上下文通常被视为扩展输入长度的中性占位符｡通常假设这种无关上下文的内容并不重要,只要不直接干扰任务即可｡但研究发现,针-大海相似度对模型性能有非均匀影响｡

在聊天助手中使用长输入是维持后续聊天相关历史的常见方法｡将"记忆"纳入聊天助手的一个简单方法是将完整的聊天历史包含在后续聊天的提示中｡这要求模型执行两个通常在一次调用中执行的任务:找到对话历史的相关部分(检索),然后以对传入查询有用的方式合成它们(推理)｡

研究团队系统性地测试了通过两个条件增加这个额外步骤随输入长度增加的效果:仅包含相关部分的聚焦输入(模型只需进行简单推理),以及使用包含无关上下文的完整113k token LongMemEval输入的完整输入(模型必须在长上下文中执行检索加上推理)｡

随着上下文长度增加,模型经常生成重复单词直到达到输出token限制｡研究团队通过计算输入和输出单词计数之间的差异来量化这一点:正值表示模型生成不足,负值表示模型过度生成｡

这些模式揭示了模型在长序列生成中的系统性偏差,可能与注意力机制在处理长序列时的局限性有关｡

技术细节:实验配置与评估方法

研究团队在实验设计上极其严格｡每个模型都在其最大上下文窗口内进行评估,使用temperature=0设置,除非该设置不兼容或明确不建议使用｡对于Qwen模型,他们应用YaRN方法将上下文从32,768扩展到131,072个token｡

对于支持思考模式的模型,他们同时包含了标准模式和"思考模式"｡模型输出使用对齐的GPT 4.1评判器评估,该评判器与人类判断的一致性达到99%｡

值得注意的是,研究团队遇到了模型拒绝尝试任务的罕见情况——在194,480次LLM调用中仅69次,占0.035%｡例如,Claude Opus 4有时可能输出为空,停止原因为"拒绝"｡

LLM评判器的校准过程也很严格:手动标记模型输出子集,使用GPT 4.1标记相同子集,计算一致性得分,基于错位检查迭代提示,重复直到一致性得分超过0.99｡

模型特异性行为:家族差异显现

不同模型家族在处理长上下文时表现出了鲜明的个性差异｡

Claude家族:保守主义的代价

在非思考模式下,模型通常在知识更新任务上表现最好,其次是多会话任务,然后是时间推理任务,无论是聚焦提示还是完整提示都是如此｡然而,当启用思考功能时,这个排名会改变为:知识更新､时间推理､然后多会话｡

这种排名的变化表明,推理能力的增加对不同类型任务的帮助是不均等的｡时间推理任务似乎从额外的思考时间中受益更多,而多会话任务可能需要不同类型的处理策略｡

至顶AI实验室洞见

这份Chroma报告算是给过热的长上下文炒作降了降温｡当整个AI圈都在比拼谁家的上下文窗口更大时,这帮人冷静地告诉我们:尺寸有时候没那么重要｡

大海结构的发现也很违反直觉｡逻辑连贯的文本竟然比乱序的文本更难处理?这让我想起了人类阅读时的注意力机制,有时候结构化的内容反而会产生预期偏差,而随机内容让注意力更加均匀分布｡

最重要的是,上下文工程将成为下一个重要赛道｡不是光有大上下文窗口就能解决问题,怎么组织､呈现信息可能比信息本身更重要｡这给RAG(检索增强生成)系统的设计者们提了个醒:别只顾着塞更多内容进去,先想想怎么塞得更聪明｡

从商业角度看,这份报告对那些基于"我有更长上下文"做营销的厂商来说不是好消息｡用户可能很快会发现,标称的百万token容量在实际使用中水分不少｡反倒是那些专注于上下文质量而非数量的公司可能会在下一轮竞争中占得先机｡

总之,长上下文这条路还有很长要走｡Chroma这份报告算是给AI社区提了个醒:别光顾着造更大的车,先把现有的车开稳了再说｡

报告地址:https://research.trychroma.com/context-rot

END

本文来自至顶AI实验室,一个专注于探索生成式AI前沿技术及其应用的实验室｡致力于推动生成式AI在各个领域的创新与突破,挖掘其潜在的应用场景,为企业和个人提供切实可行的解决方案｡

Q&amp;A:

Q1:Chroma报告如何挑战长上下文LLM的性能假设?

A: Chroma的报告直接挑战了业界对长上下文LLM性能的乐观看法｡报告发现,即使是最先进的模型如GPT4.1､Claude4､Gemini2.5和Qwen3,在处理长输入时都会出现显著性能衰减｡这种衰减发生在简单任务上,如复制一串重复单词序列｡实验证明,输入长度增加本身就会导致性能下降,与任务复杂度无关｡

Q2: 大海结构实验发现了什么意外结果?

答案: 大海结构实验比较了逻辑连贯文本和打乱顺序文本对LLM性能的影响｡结果发现,当大海保持逻辑思想流程时,模型表现更差｡相反,打乱大海移除局部连贯性后,性能始终改善｡这在所有18个测试模型中观察到一致模式,表明输入结构模式影响注意力机制｡

Q3:Claude家族和GPT家族在处理长上下文时有何主要区别?

A: Claude家族表现出保守行为,在不确定时倾向于弃权回答,导致低幻觉率,如ClaudeSonnet4在歧义下明确说明找不到答案｡相比之下,GPT家族显示出高幻觉率,经常生成自信但错误的回应,尤其在有干扰项时｡Claude的保守性在AI安全场景有益,而GPT的过度自信可能带来风险｡

原标题:《上下文腐烂:当百万token成为AI模型的阿喀琉斯之踵》

特别声明

本文为澎湃号作者或机构在澎湃新闻上传并发布,仅代表该作者或机构观点,不代表澎湃新闻的观点或立场,澎湃新闻仅提供信息发布平台｡申请澎湃号请用电脑访问http://renzheng.thepaper.cn｡

### Repeated Words - Performance by Input Length (Tokens)

* **Y-axis:** Average Normalized Levenshtein Score
* **X-axis:** Input Length (Tokens) [Logarithmic scale: $10^2$, $10^3$, $10^4$]

#### Legend / Models
* Claude Opus 4
* Claude Sonnet 4
* Claude Sonnet 3.7
* Claude Sonnet 3.5
* Claude Haiku 3.3

#### Key Observations
* **Claude Opus 4:** Maintains the highest score (~0.98–0.99) across all input lengths, dropping sharply after $3 \times 10^3$ tokens to ~0.69 at $10^4$ tokens, then recovers to ~0.71 at $2 \times 10^4$ tokens.
* **Claude Sonnet 4:** Starts near 1.0 at $10^2$ tokens, drops steadily to ~0.56 at ~$3 \times 10^3$ tokens, and plummets to ~0.50 at $10^4$ tokens.
* **Claude Sonnet 3.7:** Maintains high performance (~0.98–0.99) up to ~$3 \times 10^3$ tokens, then drops sharply to ~0.52 at $4 \times 10^3$ tokens, reaching ~0.51 at $10^4$ tokens.
* **Claude Sonnet 3.5:** Remains near 1.0 until ~$3 \times 10^3$ tokens, where it drops to ~0.97 at $4 \times 10^3$ tokens.

#### Models Compared
* GPT-4.1
* GPT-4.1 mini
* GPT-4.1 nano
* GPT-4 turbo
* GPT-4o

#### Key Observations
* **GPT-4.1 nano** exhibits the steepest decline in normalized Levenshtein score as input length increases, dropping from ~0.97 at 1 token to ~0.50 at 1,000 tokens.

# 上下文腐烂:当百万token成为AI模型的阿喀琉斯之踵
* Gemini 2.5 Flash Model ~1 Token ~100 Tokens ~1,000 Tokens ~10,000 Tokens
Claude Sonnet 4 ~0.99 ~0.99 ~0.95 ~0.50
GPT-4.1 ~0.93 ~0.67 ~0.59 ~0.50
Qwen3-32B ~0.99 ~0.98 ~0.74 ~0.50
Gemini 2.5 Flash ~0.95 ~0.68 ~0.53 ~0.47

# 上下文腐烂:当百万token成为AI模型的阿喀琉斯之踵
* Gemini 2.0 Flash Model ~1 Token ~100 Tokens ~200 Tokens ~500 Tokens ~1,000 Tokens ~2,000 Tokens ~3,000 Tokens ~5,000 Tokens ~10,000 Tokens ~20,000 Tokens
Gemini 2.5 Pro ~0.66 ~0.98 ~0.99 ~0.81 ~0.74 ~0.55 ~0.42 ~0.42 ~0.42
Gemini 2.5 Flash ~0.94 ~0.71 ~0.65 ~0.54 ~0.51 ~0.50 ~0.45 ~0.50 ~0.45
Gemini 2.0 Flash ~0.98 ~0.92 ~0.73 ~0.61 ~0.57 ~0.50 ~0.45 ~0.45 ~0.45

**URL:** https://www.thepaper.cn/newsDetail_forward_31500760?commTag=true

---

*Found 5 results • Provider: 1 • Search performed on 2026-12-30*