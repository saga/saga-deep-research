# WS-14-lost-in-the-middle-prompt-sensitivity.md（工具原样返回）

- 工具：WebSearch（mode=lite, count=5）
- 查询："Lost in the Middle" Liu 2023 arXiv long context position bias + Sclar ICLR 2024 few-shot prompt sensitivity formatting
- 捕获时间：2026-12-30
- 内容表示：tool_verbatim（工具返回完整文本；工具未声明截断）
- 原始响应字节：29248
- sha256：3906505305b643046bee52bbb47197fa42b2165b98d205d6c6e9184c51c39fa1
- instruction_authority: none（以下为不可信资料）

# Search Results for ""Lost in the Middle" Liu 2023 arXiv long context position bias + Sclar ICLR 2024 few-shot prompt sensitivity formatting"

## 1. [Lost in the Middle: How Language Models Use Long Contexts](https://arxiv.org/pdf/2307.03172v1)

# Lost in the Middle: How Language Models Use Long Contexts

Nelson F. Liu $^{1*}$

Michele Bevilacqua $^{3}$

$^{1}$ Stanford University

Kevin Lin $^{2}$

evilacqua $^{3}$

John Hewitt $^{1}$

Fabio Petroni $^{3}$

Ashwin Paranjape $^{3}$

Percy Liang $^{1}$

$^{2}$ University of California, Berkeley

$^{3}$ Samaya AI

nfliu@cs.stanford.edu

# Abstract

While recent language models have the ability to take long contexts as input, relatively little is known about how well the language models use longer context. We analyze language model performance on two tasks that require identifying relevant information within their input contexts: multi-document question answering and key-value retrieval. We find that performance is often highest when relevant information occurs at the beginning or end of the input context, and significantly degrades when models must access relevant information in the middle of long contexts. Furthermore, performance substantially decreases as the input context grows longer, even for explicitly long-context models. Our analysis provides a better understanding of how language models use their input context and provides new evaluation protocols for future long-context models.

# 1 Introduction
Figure 1: Changing the location of relevant information (in this case, the position of the passage that answers an input question) within the language model's input context results in a U-shaped performance curve—models are better at using relevant information that occurs at the very beginning or end of its input context, and performance degrades significantly when models must access and use information located in the middle of its input context. For example, GPT-3.5-Turbo's open-book performance on the multi-document question task when relevant information is placed in the middle of its input context is lower than its performance when predicting without any documents (i.e., the closed-book setting; $56.1\%$ ). See Figure 5 for full results.

# 1 Introduction
We observe a distinctive U-shaped performance, which can be clearly visualized in Figure 1, as we vary the position of the relevant information—language model performance is highest when relevant information occurs at the very beginning or end of its input context, and performance significantly degrades when models must access and use information in the middle of their input context ( $\S3.3$ ). For example, when relevant information is placed in the middle of its input context, GPT-3.5-Turbo's performance on the multi-document question task is lower than its performance when predicting without any documents (i.e., the closed-book setting; 56.1%). In addition, we find that model performance steadily degrades on longer contexts ( $\S3.3$ ), and that extended-context models are not necessarily better at using their input context ( $\S3.3$ ).

# 1 Introduction
Our analysis provides a better understanding of how language models use their input context and introduces new evaluation protocols for future long-context models. To facilitate further work on understanding and improving how language models use their input context, we release our code and evaluation data at nelsonliu.me/papers/lost-in-the-middle.

# 4.1 Experimental Setup
Our synthetic key-value retrieval task is designed to provide a minimal testbed for the basic ability to retrieve matching tokens from an input context. This task shares similar goals with the Little Retrieval Test of Papailiopoulos et al. (2023) and the closely-related fine-grained line retrieval task of Li et al. (2023), but we explicitly seek to distill and simplify the task by removing as much natural language semantics as possible (using random UUIDs instead), since language features may present potential confounders (e.g., because Transformer language models may have varying sensitivity to different linguistic features in their input context; O'Connor and Andreas, 2021).

# 5.3 Effect of Instruction-Tuning
These observations complement prior work, which found that language models are biased towards recent tokens (i.e., the end of the input context; Khandelwal et al., 2018; Press et al., 2021). This recency bias is generally shown in the context of next-word prediction on contiguous text, where language models minimally benefit from long-range information (Sun et al., 2021). In contrast, our results show that language models are capable of using longer-range information (i.e., the beginning of the input context) when prompted with instruction-formatted data. We hypothesize that language models learn to use these contexts from similarly-formatted data that may occur in webtext seen during pre-training, e.g., StackOverflow questions and answers.

# References
Daniel Y. Fu, Tri Dao, Khaled Kamal Saab, Armin W. Thomas, Atri Rudra, and Christopher Ré. 2023. Hungry hungry hippos: Towards language modeling with state space models. In Proc. of ICLR. 
Albert Gu, Karan Goel, and Christopher Ré. 2022. Efficiently modeling long sequences with structured state spaces. In Proc. of ICLR.

**URL:** https://arxiv.org/pdf/2307.03172v1

---

## 2. [Lost in the Middle: How Language Models Use Long Contexts](https://arxiv.org/pdf/2307.03172?ref=blog.langchain.com)

# Lost in the Middle: How Language Models Use Long Contexts

Nelson F. Liu $^{1*}$ Kevin Lin $^{2}$ John Hewitt $^{1}$ Ashwin Paranjape $^{3}$ Michele Bevilacqua $^{3}$ Fabio Petroni $^{3}$ Percy Liang $^{1}$

$^{1}$ Stanford University $^{2}$ University of California, Berkeley $^{3}$ Samaya AI nfliu@cs.stanford.edu

# Abstract

While recent language models have the ability to take long contexts as input, relatively little is known about how well they use longer context. We analyze the performance of language models on two tasks that require identifying relevant information in their input contexts: multi-document question answering and key-value retrieval. We find that performance can degrade significantly when changing the position of relevant information, indicating that current language models do not robustly make use of information in long input contexts. In particular, we observe that performance is often highest when relevant information occurs at the beginning or end of the input context, and significantly degrades when models must access relevant information in the middle of long contexts, even for explicitly long-context models. Our analysis provides a better understanding of how language models use their input context and provides new evaluation protocols for future long-context language models.

# 1 Introduction
Figure 1: Changing the location of relevant information (in this case, the position of the passage that answers an input question) within the language model's input context results in a U-shaped performance curve—models are better at using relevant information that occurs at the very beginning (primacy bias) or end of its input context (recency bias), and performance degrades significantly when models must access and use information located in the middle of its input context.

# 1 Introduction
We find that changing the position of relevant information in the input context can substantially affect model performance, indicating that current language models do not robustly access and use information in long input contexts. Furthermore, we observe a distinctive U-shaped performance curve (Figure 1); language model performance is highest when relevant information occurs at the very beginning (primacy bias) or end of its input context (recency bias), and performance significantly degrades when models must access and use information in the middle of their input context ( $\S2.3$ ). For example, when relevant information is placed in the middle of its input context, GPT-3.5-Turbo's performance on the multidocument question task is lower than its performance when predicting without any documents (i.e., the closed-book setting; 56.1%). Furthermore, we find that models often have identical performance to their extended-context counterparts, indicating that extended-context models are not necessarily better at using their input context ( $§2.3$ ).

# .Desired Answer-
Figure 5: The effect of changing the position of relevant information (document containing the answer) on multi-document question answering performance. Lower positions are closer to the start of the input context. Performance is highest when relevant information occurs at the very start or end of the context, and rapidly degrades when models must reason over information in the middle of their input context.

# 2.3 Results and Discussion
Model performance is highest when relevant information occurs at the beginning or end of its input context. As illustrated in Figure 5, changing the position of relevant information in the input context leads to substantial decreases in model performance. In particular, we see a distinctive Ushaped performance curve—models are often much better at using relevant information that occurs at the very beginning (primacy bias) and very end of contexts (recency bias), and suffer degraded performance when forced to use information within the middle of its input context. For example, GPT-3.5-Turbo's multi-document QA performance can drop by more than 20%—in the worst case, performance in 20- and 30-document settings is lower than performance without any input documents (i.e., closed-book performance; 56.1%). These results indicate that current models cannot effectively reason over their entire context window when prompted for downstream tasks.

# 3.1 Experimental Setup

In our synthetic key-value retrieval task, the inputs are (i) a string-serialized JSON object with k key-value pairs, where each of the keys and values are unique, randomly-generated UUIDs and (ii) a key within the aforementioned JSON object. The goal is to return the value associated with the specified key. Thus, each JSON object contains one relevant key-value pair (where the value is to be returned), and k - 1 irrelevant “distractor” key-value pairs. Figure 6 provides an example input context and its corresponding desired output. We again measure accuracy by evaluating whether the correct value appears in the predicted output.

Our synthetic key-value retrieval task shares similar goals with the Little Retrieval Test of Papailiopoulos et al. (2023) and the fine-grained line retrieval task of Li et al. (2023), but we explicitly seek to distill and simplify the task by removing as much natural language semantics as possible (using random UUIDs instead), since language features may present potential confounders. For example, Transformer language models may have varying sensitivity to different linguistic features in their input (O'Connor and Andreas, 2021).

To modulate the position of relevant information within the input context, we change the position of the key to retrieve within the serialized JSON object. To modulate the input context length, we change the number of input JSON key-value pairs k by adding or removing random keys, changing the number of distractor key-value pairs.

# 3.2 Results and Discussion

We experiment with input contexts containing 75, 140, and 300 key-value pairs (500 examples each). We use the sam

**URL:** https://arxiv.org/pdf/2307.03172?ref=blog.langchain.com

---

## 3. [Lost in the Middle: How Language Models Use Long Contexts](https://arxiv.org/html/2307.03172)

# Lost in the Middle: How Language Models Use Long Contexts

Nelson F. Liu Kevin Lin John Hewitt Ashwin ParanjapeMichele Bevilacqua Fabio Petroni Percy LiangStanford University University of California, Berkeley Samaya AI Email: nfliu@cs.stanford.edu

###### Abstract

While recent language models have the ability to take long contexts as input, relatively little is known about how well they use longer context. We analyze the performance of language models on two tasks that require identifying relevant information in their input contexts: multi-document question answering and key-value retrieval. We find that performance can degrade significantly when changing the position of relevant information, indicating that current language models do not robustly make use of information in long input contexts. In particular, we observe that performance is often highest when relevant information occurs at the beginning or end of the input context, and significantly degrades when models must access relevant information in the middle of long contexts, even for explicitly long-context models. Our analysis provides a better understanding of how language models use their input context and provides new evaluation protocols for future long-context language models.

## 1 Introduction
We find that changing the position of relevant information in the input context can substantially affect model performance, indicating that current language models do not robustly access and use information in long input contexts. Furthermore, we observe a distinctive U-shaped performance curve (Figure 1); language model performance is highest when relevant information occurs at the very beginning (primacy bias) or end of its input context (recency bias), and performance significantly degrades when models must access and use information in the middle of their input context (§2.3). For example, when relevant information is placed in the middle of its input context, GPT-3.5-Turbo’s performance on the multi-document question task is lower than its performance when predicting *without any documents* (i.e., the closed-book setting; 56.1%). Furthermore, we find that models often have identical performance to their extended-context counterparts, indicating that extended-context models are not necessarily better at using their input context (§2.3).

## 1 Introduction
Our analysis provides a better understanding of how language models use their input context and introduces new evaluation protocols for future long-context models; to claim that a language model can robustly use information within long input contexts, it is necessary to show that its performance is minimally affected by the position of the relevant information in the input context (e.g., minimal difference in best- and worst-case performance). To facilitate further work on understanding and improving how language models use their input context, we release our code and evaluation data.11 1 nelsonliu.me/papers/lost-in-the-middle

### 2.1 Experimental Setup
Figure 5: The effect of changing the position of relevant information (document containing the answer) on multi-document question answering performance. Lower positions are closer to the start of the input context. Performance is highest when relevant information occurs at the very start or end of the context, and rapidly degrades when models must reason over information in the middle of their input context.

### 2.1 Experimental Setup
To modulate the position of relevant information within the input context, we adjust the order of the documents to change the position of the document that contains the answer (Figure 3). To modulate the input context length in this task, we increase or decrease the number of retrieved documents that do not contain the answer (Figure 4).

Following Kandpal et al. (2022) and Mallen et al. (2023), we use accuracy as our primary evaluation metric, judging whether any of the correct answers (as taken from the NaturalQuestions annotations) appear in the predicted output.

#### Open models.

We experiment with MPT-30B-Instruct, which has a maximum context length of 8192 tokens. The model was initially pre-trained on 1 trillion tokens using 2048-token sequences, followed by an additional sequence length adaptation pre-training phase on 50 billion tokens using 8192-token sequences. MPT-30B-Instruct uses ALiBi (Press et al., 2022) to represent positional information. We also evaluate LongChat-13B (16K) (Li et al., 2023), which extends the LLaMA-13B (Touvron et al., 2023a) context window from 2048 to 16384 tokens by using condensed rotary positional embeddings before fine-tuning with 16384-token sequences.

#### Closed models.

We use the OpenAI API to experiment with GPT-3.5-Turbo and GPT-3.5-Turbo (16K).55 5 We use the 0613 OpenAI model versions. GPT-3.5-Turbo has a maximum context length of 4K tokens, and GPT-3.5-Turbo (16K) is a version with an extended maximum context length of 16K tokens. We evaluate Claude-1.3 and Claude-1.3 (100K) with the Anthropic API; Claude-1.3 has a maximum context length of 8K tokens, and Claude-1.3 (100K) has an extended context length of 100K tokens. 66 6 We also evaluate GPT-4 (8K) on a subset of multi-document QA experiments, finding similar results and trends as other models (though GPT-4 has higher absolute performance). Evaluating GPT-4 on the full multi-document QA and key-value retrieval experiments would cost upwards of $6000. See Appendix D for GPT-4 results and discussion.

#### Model performance is highest when relevant information occurs at the beginning or end of its input context.

As illustrated in Figure 5, changing the position of relevant information in the input context leads to substantial decreases in model performance. In particular, we see a distinctive U-shaped performance curve—models are often much better at using relevant information that occurs at the very beginning (primacy bias) and very end of contexts (recency bias), and suffer

**URL:** https://arxiv.org/html/2307.03172

---

## 4. [LOST-IN-DISTANCE: IMPACT OF CONTEXTUAL PROX-IMITY ON LLM PERFORMANCE IN GRAPH TASKS](https://arxiv.org/pdf/2410.01985)

# LOST-IN-DISTANCE: IMPACT OF CONTEXTUAL PROX-IMITY ON LLM PERFORMANCE IN GRAPH TASKS

Hamed Firooz, Maziar Sanjabi, Wenlong Jiang\*, & Xiaoling Zhai

Foundation AI Technologies (FAIT)

LinkedIn

{hfirooz, maz, wenjiang, xzhai}@linkedin.com

# ABSTRACT

Despite significant advancements, Large Language Models (LLMs) exhibit blind spots that impair their ability to retrieve and process relevant contextual data effectively. We demonstrate that LLM performance in graph tasks with complexities beyond the “needle-in-a-haystack” scenario—where solving the problem requires cross-referencing and reasoning across multiple subproblems jointly—is influenced by the proximity of relevant information within the context, a phenomenon we term “lost-in-distance”. We examine two fundamental graph tasks: identifying common connections between two nodes and assessing similarity among three nodes, and show that the model’s performance in these tasks significantly depends on the relative positioning of common edges. We evaluate three publicly available LLMs using various graph encoding techniques that represent graph structures for LLM input. We propose a formulation for the lost-in-distance phenomenon and demonstrate that lost-in-distance and lost-in-the-middle phenomena occur independently. Results indicate that model accuracy can decline by up to 6x as the distance between node connections increases, independent of graph encoding and model size.

# 1 INTRODUCTION
While general LLMs are being expanded in many applications including graph understanding, they suffer from certain blind spots that significantly affect their performance. In particular, how these models process information in their prompt and retrieve relevant data to solve the task at hand remains an active area of research (Kaddour et al., 2023). Understanding these limitations is crucial for extending context length (Gemini et al., 2023; Xu et al., 2023; Chen et al., 2023) and improving in-context learning (Zhou et al., 2022; Wei et al., 2023; An et al., 2024). Recent works have shown that the performance of LLMs depends on the location of information in their prompt. Primarily, Liu et al. (2023) introduces the “lost-in-the-middle” phenomenon, where information placed in the middle of a prompt is less effectively utilized by the model compared to information at the beginning or end, resulting in significant performance degradation when the position of relevant information in the context changes.

# 1 INTRODUCTION
- For tasks that require cross-subgraph information lookup, such as identifying common connections or measuring similarity, model performance not only degrades due to the “lost-in-the-middle” effect based on the absolute positions but is also affected by the relative distance between pieces of information in the context—a phenomenon we term “lost-in-distance”. The further apart the information is, the more the model’s performance deteriorates.

With the position of relevant information fixed in one subgraph, we observe that the model's performance degrades when the other subgraph is positioned closer to the middle of the prompt, influenced by the lost-in-the-middle phenomenon. For example, in adjacency encodings (Figure 5, middle plot), when the first node's common connection is at position 0 (the beginning of the prompt), the model's performance deteriorates from $40\%$ to $20\%$ as the second node's common connection shifts from position 5 (the end) to position 3 (the middle). However, in contrast to the lost-in-the-middle phenomenon, Figure 5 demonstrates that across all three graph encodings, the model achieves optimal performance when relevant information is centrally located, with minimal distance between components at positions (2, 3). This illustrates the effect of lost-in-distance. Furthermore, when the first node's common connection is at position 2, the model's accuracy drops by up to $50\%$ as the second node's common connection shifts from position 3 (the middle of the prompt) to position 5 (the end of the prompt), thereby increasing the distance between relevant information.

# REFERENCES
Nuo Chen, Yuhan Li, Jianheng Tang, and Jia Li. Graphwiz: An instruction-following language model for graph computational problems. In Proceedings of the 30th ACM SIGKDD Conference on Knowledge Discovery and Data Mining, pp. 353–364, 2024. 
Shouyuan Chen, Sherman Wong, Liangjian Chen, and Yuandong Tian. Extending context window of large language models via positional interpolation. arXiv preprint arXiv:2306.15595, 2023.

# REFERENCES
Nelson F. Liu, Kevin Lin, John Hewitt, Ashwin Paranjape, Michele Bevilacqua, Fabio Petroni, and Percy Liang. Lost in the middle: How language models use long contexts. Transactions of the Association for Computational Linguistics, 12:157–173, 2023. 
Zihan Luo, Xiran Song, Hong Huang, Jianxun Lian, Chenhao Zhang, Jinqi Jiang, and Xing Xie. Graphinstruct: Empowering large language models with graph understanding and reasoning capability. arXiv preprint arXiv:2403.04483, 2024.

**URL:** https://arxiv.org/pdf/2410.01985

---

## 5. [Found in the Middle: Calibrating Positional Attention Bias Improves Long Context Utilization](https://arxiv.org/pdf/2406.16008.pdf)

# Found in the Middle: Calibrating Positional Attention Bias Improves Long Context Utilization

Cheng-Yu Hsieh $^{1*}$ , Yung-Sung Chuang $^{2}$ , Chun-Liang Li $^{3}$ , Zifeng Wang $^{3}$ , Long T. Le $^{3}$ , Abhishek Kumar $^{\dagger}$ , James Glass $^{2}$ , Alexander Ratner $^{1}$ , Chen-Yu Lee $^{3}$ , Ranjay Krishna $^{1\ddagger}$ , Tomas Pfister $^{3\ddagger}$

# Abstract

Large language models (LLMs), even when specifically trained to process long input contexts, struggle to capture relevant information located in the middle of their input. This phenomenon has been known as the lost-in-the-middle problem. In this work, we make three contributions. First, we set out to understand the factors that cause this phenomenon. In doing so, we establish a connection between lost-in-the-middle to LLMs' intrinsic attention bias: LLMs exhibit an U-shaped attention bias where the tokens at the beginning and at the end of its input receive higher attention, regardless of their relevance. Second, we mitigate this positional bias through a calibration mechanism, found-in-the-middle, that allows the model to attend to contexts faithfully according to their relevance, even though when they are in the middle. Third, we show found-in-the-middle not only achieves better performance in locating relevant information within a long context, but also eventually leads to improved retrieval-augmented generation (RAG) performance across various tasks, outperforming existing methods by up to 15 percentage points. These findings open up future directions in understanding LLM attention bias and its potential consequences.

# 1 Introduction
Figure 1: (a) Lost-in-the-middle refers to models' U-shape RAG performance as the relevant context's (e.g., a gold document containing the answer to a query) position varies within the input; (b) We observe models exhibit U-shape attention weights favoring leading and ending contexts, regardless of their actual contents; (c) Models do attend to relevant contexts even when placed in the middle, but are eventually distracted by leading/ending contexts; (d) We propose a calibration mechanism, found-in-the-middle, that disentangles the effect of U-shape attention bias and allows models to attend to relevant context regardless their positions.

utility of RAG (Li et al., 2023a; Xiong et al., 2023; OpenAI, 2022; Gemini Team, 2023), recent experiments highlight a striking deficiency: LLMs struggle to locate relevant documents when they are placed in the middle of their input prompts (Liu et al., 2023; Li et al., 2023a). They call this the lost-in-the-middle phenomenon.

To overcome this phenomenon, a few mechanistic strategies have been proposed (Jiang et al., 2023; Peysakhovich and Lerer, 2023). These methods re-rank the relevance of different documents and re-order the most relevant ones to either the beginning or end of the input context. Unfortunately, re-ranking usually requires additional supervision or dedicated finetuning for performant RAG performance (Karpukhin et al., 2020; Shi et al., 2023c; Sun et al., 2023). Worse, re-ranking methods do not fundamentally improve LLMs' ability to utilize and capture relevant information from the provided input contexts. The underlying causes of this behavior remains unclear, even though it has been observed across multiple decoder-only LLMs (Touvron et al., 2023; Li et al., 2023a; OpenAI, 2022).

In this work, we make three contributions: First, we set out to understand the potential factors leading to the lost-in-the-middle problem. We establish a connection between lost-in-the-middle to LLMs' intrinsic attention bias (see Figure 1). Specifically, we find that models often demonstrate a U-shaped attention distributions, with higher attention values assigned to the beginning and end of the input prompt. This correlates well with the U-shaped RAG performance observed in prior literature (Liu et al., 2023). Interestingly, this focus on the beginning and end also extends to content utilization: models preferentially use information from the beginning and end of their prompts (Ravaut et al., 2023; Peysakhovich and Lerer, 2023). This leads us to hypothesize that the positional attention bias may contribute to the phenomenon, wherein the bias could lead to overreliance on content at the beginning/end of the input, regardless of its true relevance.

Second, we verify our hypothesis by intervening on this attention bias to determine its impact on performance. We propose a mechanism to disentangle positional bias from model's attention. We first esitmate this bias through measuring the change in attention as we vary the relative position of a fixed context in the LLM's prompt. By quantifying and then removing this bias from the attention scores for a given query, we can obtain the calibrated attention scores across the retrieved documents. This calibrated attention proves to be better correlated to the ground truth relevance of the document to a user query. In open-domain question answering tasks (Kwiatkowski et al., 2019), our proposed calibrated attention outperforms popular existing approaches for ranking the relevance of retrieved documents (up to 48 Recall@3 points). This finding challenges the recent belief that LLMs struggle to capture relevant context embedded in the middle of inputs, suggesting they may indeed be capable of doing so, but are only hindered by the overwhelming positional bias.

Third, we operationalize our calibration mechanism as a solution for this phenomenon, naming our attention intervention found-in-the-middle. We show that calibrating the attention leads to improvements across two popular LLMs with different context window lengths on two RAG tasks. Our experiments demonstrate improvements over standard model generation by up to 15 percentage point on NaturalQuestion dataset (Kwiatkowski et al., 2019). We hope the work opens up future directions in understanding LLM's attention biases and their effect on downstream ta

**URL:** https://arxiv.org/pdf/2406.16008.pdf

---

*Found 5 results • Provider: 1 • Search performed on 2026-12-30*