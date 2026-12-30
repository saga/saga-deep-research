# WS-18-direct-corpus-interaction.md（工具原样返回）

- 工具：WebSearch（mode=lite, count=5）
- 查询："Direct Corpus Interaction" OR "Beyond Semantic Similarity" arXiv 2605.05242 agentic search
- 捕获时间：2026-12-30
- 内容表示：tool_verbatim（工具返回完整文本；工具未声明截断）
- 原始响应字节：31366
- sha256：78d5a5e51ffde23fdcf06f5fc84e3286c22377b2dd8b7d691a5f6e6b2a59eaa1
- instruction_authority: none（以下为不可信资料）

# Search Results for ""Direct Corpus Interaction" OR "Beyond Semantic Similarity" arXiv 2605.05242 agentic search"

## 1. [Untitled](https://arxiv.org/pdf/2605.05242.pdf)

# Beyond Semantic Similarity: Rethinking Retrieval for Agentic Search via Direct Corpus Interaction

Zhuofeng Li $^{1,*,\dagger}$ Haoxiang Zhang $^{2,3*}$ Cong Wei $^{2,*}$ Pan Lu $^{4,*}$ Ping Nie $^{2,\dagger}$ Yi Lu $^{2}$ Yuyang Bai $^{1}$ Shangbin Feng $^{5}$ Hangxiao Zhu $^{1}$ Ming Zhong $^{6}$ Yuyu Zhang $^{7}$ Jianwen Xie $^{8}$ Yejin Choi $^{4}$ James Zou $^{4}$ Jiawei Han $^{6}$ Wenhu Chen $^{2}$ Jimmy Lin $^{2}$ Dongfu Jiang $^{2,\otimes,\dagger}$ Yu Zhang $^{1,\otimes}$

$^{1}$ Texas A&M University $^{2}$ University of Waterloo $^{3}$ UC San Diego $^{4}$ Stanford University $^{5}$ University of Washington $^{6}$ University of Illinois Urbana-Champaign $^{7}$ Verdent AI $^{8}$ Lambda

https://github.com/DCI-Agent/DCI-Agent-Lite

# Abstract

Modern retrieval systems, whether lexical or semantic, expose a corpus through a fixed similarity interface that compresses access into a single top-k retrieval step before reasoning. This abstraction is efficient, but for agentic search, it becomes a bottleneck: exact lexical constraints, sparse clue conjunctions, local context checks, and multi-step hypothesis refinement are difficult to implement by calling a conventional off-the-shelf retriever, and evidence filtered out early cannot be recovered by stronger downstream reasoning. Agentic tasks further exacerbate this limitation because they require agents to orchestrate multiple steps, including discovering intermediate entities, combining weak clues, and revising the plan after observing partial evidence. To tackle the limitation, we study direct corpus interaction (DCI), where an agent searches the raw corpus directly with general-purpose terminal tools (e.g., grep, file reads, shell commands, lightweight scripts), without any embedding model, vector index, or retrieval API. This approach requires no offline indexing and adapts naturally to evolving local corpora. Across IR benchmarks and end-to-end agentic search tasks, this simple setup substantially outperforms strong sparse, dense, and reranking baselines on several BRIGHT and BEIR datasets, and attains strong accuracy on BrowseComp-Plus and multi-hop QA without relying on any conventional semantic retriever.

# Abstract
| Model | Cost ($) | Browser-Comp-Plus Accuracy (%) | Annotation |
|-------|----------|----------------------------------|------------|
| GPT-5.4-nano | ~100 | ~45 | +18.0pp, $12 saved |
| GLM-4.7 | ~300 | ~52 | - |
| Kimi K2 | ~300 | ~36 | - |
| Claude Haiku 4.5 | ~450 | ~47 | - |
| Claude Sonnet 4.5 | ~700 | ~48 | +11.0pp, $424 saved |
| o3 | ~700 | ~67 | - |
| GPT-5.2 | ~800 | ~50 | - |
| Claude Sonnet 4.6 | ~1000 | ~65 | - |
| DCI-Agent-CC | ~1000 | ~80 | (80.0%, $1016) |
| DCI-Agent-Lite | ~100 | ~65 | (62.9%, $93) |

# 1 Introduction
To overcome the bottleneck, in this paper, we position direct corpus interaction (DCI) as a new retrieval interface for agentic search. Instead of querying a conventional semantic retriever or retrieval API, the agent searches the raw corpus directly using general-purpose terminal tools such as grep, simple file reads, shell commands, and lightweight scripts. No off-the-shelf embedding model, vector index, or top-k interface mediates access: the entire corpus remains available, and semantic interpretation is delegated to the agent itself.

```mermaid
graph TD
 subgraph Retriever-Mediated Retrieval
 A["Agent"] -->|Query| B["Top-K Snippets"]
 C["Deployed"] --> D["Retriever"]
 E["Corpus Index"] --> F["Doc-1 Doc-2 Doc-3 Doc-4 Doc-5 Doc-6 ... Doc-k"]
 G["Index Building"] --> H["..."]
 I["Doc-id: web-129 Abstract: MIT is a private land-..."]
 J["Doc-id: web-xa7 Abstract: Located in Cambridge, MA ..."]
 K["Doc-id: web-zo1 Abstract: The repo's Apache License ..."]
 end

 subgraph Direct Corpus Interaction (Ours)
 L["Agent"] --> M["CLI Command"]
 M --> N["bash glob read grep python"]
 N --> O["Raw Corpus"]
 O --> P["Index Building Free"]
 end

 style Retriever-Mediated Retrieval fill:#f9f9f9,stroke:#333
 style Direct Corpus Interaction fill:#e0e0e0,stroke:#333
```
</details>

Figure 2: Two retrieval interfaces for agentic search. (Left) Retriever-mediated retrieval relies on offline indexing over a corpus and a retriever: the agent queries the retriever and reasons over the returned top-k candidates. (Right) In contrast, direct corpus interaction bypasses preprocessing and any separate retriever: the agent searches the raw corpus directly using general-purpose terminal tools such as grep, glob, bash, along with lightweight scripts, enabling fine-grained pattern matching and precise evidence localization.

# 3 Direct Corpus Interaction

In this paper, we aim to compare two broad paradigms for how an agent accesses a corpus during agentic search, as shown in Figure 2. In retriever-mediated access, corpus interaction is mediated by a conventional retriever: the agent formulates a query, receives a ranked top-k list of documents or snippets, and iterates by reformulating queries based on the returned candidates. In this setting, the agent's observations are largely constrained to what the retriever chooses to expose (typically short snippets plus document identifiers), and all evidence must pass through the retriever's scoring and ranking interface.

In direct corpus interaction (DCI), the agent bypasses any embedding model, vector index, or retrieval API, and instead interacts with the raw corpus through a general-purpose command-line interface. Concretely, the agent issues tool calls such as grep and rg for exact or regular-expression matches, find and glob for structural navigation, and targeted file reads or lightweight scripts to inspect local context around matches. The resulting observations are therefore tool outputs (e.g., matched spans with surrounding context, file paths, counts, and metadata) rather than a fixed-format ranked list.

# 5 Conclusion

This paper formalizes direct corpus i

**URL:** https://arxiv.org/pdf/2605.05242.pdf

---

## 2. [Beyond Semantic Similarity: Rethinking Retrieval for Agentic Search via Direct Corpus Interaction](https://arxiv.org/abs/2605.05242)

# Beyond Semantic Similarity: Rethinking Retrieval for Agentic Search via Direct Corpus Interaction

Zhuofeng L$^{1,3,*}$, Haxiang Zhang $^{2,3*}$ Cong Wei $^{2*}$ Pan Lu $^{4*}$ Ping Nie $^{2,\dagger}$, Yi Lu $^{2}$, Yuyang Bai $^{1}$, Shangbin Feng $^{9}$, Hangxiao Zhu $^{1}$, Ming Zhong $^{6}$, Yuyu Zhang $^{2}$, Jianwen X $^{5}$, Yejin Choi $^{4,*}$, James Zou $^{4}$, Jiawei Han $^{6}$, Wenhu Chen $^{2}$, Jimmy Lin $^{1}$, Dongfu Jiang $^{2,3,\dagger}$, Yu Zhang $^{1,3}$

$^{1}$Texas A&M University $^{2}$University of Waterloo $^{3}$UC San Diego $^{4}$Stanford University $^{5}$University of Washington $^{6}$University of Illinois Urbana-Champaign $^{7}$Verdent AI $^{8}$Lambda

Abstract

Modern retrieval systems, whether lexical or semantic, expose a corpus through a fixed similarity interface that compresses access into a single top-k retrieval step before reasoning.

To tackle the limitation, we study direct corpus interaction (DCI), where an agent searches the raw corpus directly with general-purpose terminal tools (e.g., grep, file reads, shell commands, lightweight scripts), without any embedding model, vector index, or retrieval API. This approach requires no offline indexing and adapts naturally to evolving local corpora. Across IR benchmarks and end-to-end agentic search tasks, this simple setup substantially outperforms strong sparse, dense, and reranking baselines on several BRIGHT and BEIR datasets, and attains strong accuracy on BrowseComp-Plus and multi-hop QA without relying on any conventional semantic retriever. Our results indicate that as language agents become stronger, retrieval quality depends not only on reasoning ability but also on the resolution of the interface through which the model interacts with the corpus, with which DCI opens a broader interface-design space for agentic search.

Figure 1: Pareto frontier of performance vs. cost on BrowseComp-Plus, comparing two paradigms: retrieval (Qwen3-Embed-8B retriever) and our proposed direct corpus interaction (two DCI-Agents ★ and ★). The x-axis shows the estimated API cost over the entire evaluation set.
1 Introduction

Entering the agentic era, retrieval agents (Zhai, 2025) can iteratively plan, reformulate queries, and read, enabling more complex multi-round search behaviors (Jin et al., 2025; Jiang et al., 2025; Team et al., 2025bA; Li et al., 2026b). However, this increased flexibility is still constrained by a fixed, off-the-shelf retrieval interface that exposes only a top-k slice of the corpus at each step. This limitation becomes more pronounced in emerging benchmarks such as BrowseComp-Plus (Chen et al., 2025b), which require agents to compose many actions (e.g., discovering intermediate entities, aggregating sparse clues, enforcing exact lexical constraints, and revising search plans after inspecting local context). Under such demands, restricted evidence exposure hinders effective exploration. As a result, performance bottlenecks arise not only from post-retrieval reasoning but from the retrieval interface itself.

To overcome the bottleneck, in this paper, we position direct corpus interaction (DCI) as a new retrieval interface for agentic search. Instead of querying a conventional semantic retriever or retrieval API, the agent searches the raw corpus directly using general-purpose terminal tools such as green simple file reads, shell commands, and lightweight scripts. No off-the-shelf embedding model, vector index, or top-$k$ interface mediates access: the entire corpus remains available, and semantic interpretation is delegated to the agent itself.

We further conduct controlled ablations and trajectory analyses to pinpoint the sources of DCT's gains. Examining trajectory-level search patterns (RQ2), evidence use (RQ3), corpus scale (RQ4), context management (RQ5), and tool usage (RQ6), we find that DCT's advantage does not primarily come from surfacing more gold documents: on BrowseComp-Plus, it often prevails even when retrieval agents have already surfaced some or all gold evidence, with the largest gains arising from converting surfaced evidence into higher-value, fine-grained local search and verification steps. We term this finer-grained mode of corpus access "retrieval interface resolution", where "resolution" denotes the ability to operate on units smaller and more precise than entire documents or passages. The benefit persists even under a highly restricted tool profile. Separately, our scaling and context-management studies further delineate DCI's operating envelope and the runtime choices that make it practical.

# 2 Related Work
Figure 2: Two retrieval interfaces for agentistic search. (Left) Retriever-mediated retrieval relies on offline indexing over a corpus and a retriever: the agent queries the retriever and reasons over the returned top-$k$ candidates. (Right) In contrast, direct corpus interaction bypasses preprocessing and any separate retriever: the agent searches the raw corpus directly using general-purpose terminal tools such as grep, glob, bash, along with lightweight scripts, enabling fine-grained pattern matching and precise evidence localization.

# 3 Direct Corpus Interaction

In this paper, we aim to compare two broad paradigms for how an agent accesses a corpus during agentic search, as shown in Figure 2. In retriever-mediated access, corpus interaction is mediated by a conventional retriever: the agent formulates a query, receives a ranked top-$k$ list of documents or snippets, and iterates by reformulating queries based on the returned candidates. In this setting, the agent's observations are largely constrained to what the retriever chooses to expose (typically short snippets plus document identifiers), and all evidence must pass through the retriever's scoring and ranking interface.

In direct corpus interaction (DCI), the agent bypasses any embedding model, vector index, or retrieval API, and instead interacts with the raw corpus through a general-purpose comman

**URL:** https://arxiv.org/abs/2605.05242

---

## 3. [不用向量数据库,Agent也能会搜索:给它一个grep就够了?](https://www.163.com/dy/article/KV5JAHJD0511AQHO.html)

# 不用向量数据库,Agent也能会搜索:给它一个grep就够了?

用微信扫码二维码

分享至好友和朋友圈

本文主要作者包括:TAMU 的 Zhuofeng Li､Yu Zhang,UCSD 的 Haoxiang Zhang,University of Waterloo 的 Dongfu Jiang､Cong Wei､Ping Nie､Wenhu Chen､Jimmy Lin, Stanford 的 Pan Lu､Yejin Choi､James Zou, UIUC 的 Ming Zhong､Jiawei Han､以及 UW､Verdent AI､Lambda 等机构的合作者｡

来自 Texas A&amp;M University､University of Waterloo､UC San Diego､Stanford University 等机构的研究团队提出了一种新的搜索范式:Direct Corpus Interaction(DCI),直接语料交互｡它不依赖 embedding 模型,不构建向量索引,也不调用传统 retriever,而是让智能体直接使用 grep､文件读取､shell 命令､轻量脚本等工具,在原始语料中多轮搜索､定位､验证和修正假设｡

实验显示,在深度研究､多跳问答､信息检索等任务上,DCI-Agent 不仅摆脱了传统语义检索器,还在多个指标上超过了很多检索智能体 baseline｡尤其在深度研究的 BrowseComp-Plus 基准数据集上,在使用 Claude Sonnet 4.6 时,如果用 DCI 替代 Qwen3-Embedding-8B 检索工具,准确率从 69.0% 提升到 80.0%,成本从 1440 美元降到 1016 美元｡

Best efficiency area Low cost, high accuracy

+18.0pp, $12 saved

$100 $200 $300 $500 $700 $1000

$\star$Z

$

图 1:BrowseComp-Plus 上的性能 - 成本图｡论文比较了 Qwen3-Embedding-8B 与 DCI-Agent 两种 agentic search 接口｡后者在准确率和成本之间取得了更优平衡｡

Beyond Semantic Similarity: Rethinking Retrieval for Agentic Search via Direct Corpus Interaction

Zhuofeng $ \mathrm{Li}^{1,*,\dagger} $ Haoxiang Zhang $ ^{2,3*} $ Cong Wei $ ^{2,*} $ Pan Lu $ ^{4,*} $ Ping Nie $ ^{2,\dagger} $

Yi Lu $ ^{2} $ Yuyang Bai $ ^{1} $ Shangbin Feng $ ^{5} $ Hangxiao Zhu $ ^{1} $ Ming Zhong $ ^{6} $ Yuyu Zhang $ ^{7} $

Jianwen Xie $ ^{8} $ Yejin Choi $ ^{4} $ James Zou $ ^{4} $ Jiawei Han $ ^{6} $ Wenhu Chen $ ^{2} $ Jimmy Lin $ ^{2} $

Dongfu Jiang $ ^{2,✉,†} $ Yu Zhang $ ^{1,✉} $ 

$ ^{1} $Texas A&M University $ ^{2} $University of Waterloo $ ^{3} $UC San Diego $ ^{4} $Stanford University

$ ^{5} $University of Washington $ ^{6} $University of Illinois Urbana-Champaign $ ^{7} $Verdent AI $ ^{8} $Lambda

https://github.com/DCI-Agent/DCI-Agent-Lite

- arXiv:https://arxiv.org/abs/2605.05242
- 代码:https://github.com/DCI-Agent/DCI-Agent-Lite
- Demo:https://huggingface.co/spaces/DCI-Agent/demo

Agentic Search 的检索接口,为什么需要重新思考?

智能体不调用传统的检索接口,也不依赖向量索引,而是直接通过命令行工具访问原始语料｡它可以用 grep 或 rg(ripgrep)做精确匹配和正则搜索,用 find 或 glob 发现文件,用文件读取工具查看局部上下文,也可以写轻量脚本统计､过滤和组合线索｡

DCI 的观察结果不再是固定格式的文档排序列表,而是工具输出:匹配片段､文件路径､计数､上下文､元数据等｡

## Retriever-Mediated Retrieval

Agent Query

## Deployed Retriever

## Corpus Index

Doc-1 Doc-2 Doc-3 Doc-4

Index Building

## Top-K Snippets

## Direct Corpus Interaction (Ours)

## Agent

## CLI Command

## bash glob read

## grep python

## Raw Corpus

Index Building Free

## Agent

## CLI Command

## bash glob read

## grep python

## Raw Corpus

This script bore the names of James Cameron, John Brancato, Ted Newsom, Barry [sic] Cohen and \"\"Joseph Goldnari\"\"...” 

$ \underline{Initial broad search: find lines with "Spider-Man" and filter for "title"} $

图 2:两种 agentic search 接口对比｡左侧是传统方法:语料先被索引,智能体利用 BM25､ColBERT 等检索工具,再基于返回的 top-k 结果推理｡右侧是 DCI:不经过索引､embedding,智能体直接用 grep､glob､bash､轻量脚本等工具访问原始语料,从而获得更细粒度的模式匹配和证据定位能力｡

这其实更接近人类研究者查资料的方式｡我们不会永远只输入一个 query,然后仅仅阅读搜索引擎显示的前几条结果片段;我们会打开文件,Ctrl+F 找关键词,沿着实体名继续搜,用多个线索交叉过滤,看到局部上下文后再改写问题｡

DCI 把这种行为交给了智能体｡例如,智能体可以执行类似这样的多轮搜索:先用 find 找到可能相关的文档目录;再用 grep "Nobel" 找出所有包含特定实体的文件;接着用 grep "Nobel" file | grep "physics" 强制两个弱线索同时出现;然后读取命中位置前后几十行,检查上下文是否真的支持假设;最后根据新发现的人名､年份､机构继续下一轮搜索｡这种模式不是一次性 “召回 top-k”,而是在语料中不断探索､定位､验证､收敛｡

DCI-Agent 的具体实现

论文实现了两个 DCI-Agent 版本,用来验证直接语料交互本身是否有效｡

## Truncation

## Truncate tool result by threshold

Agent Thought:

Bash Command:

Let me search for information about the African author who died in a road accident.

## Compaction

Replace the oldest turns' tool result by placeholder

Earliest turns

## RepWrite context into a short summary

Agent Thought 1:

Bash Command 1:

Important clue: Ken Walibora.

Let me read his interview file.

Context

## Messy Context

Result_Placeholder

Agent Thought 2:

Bash Command 2:

I also need to check his Wiki-pedia page for his early life.

## Median turns

Result_Placeholder

Agent Thought:

## Median turns
因此,DCI 的边界也很清楚:它并不一定适合所有超大规模､开放式､简单查询密集的检索场景;它更适合本地语料､异构文件､快速变化的工作区､代码仓库､科研资料､企业内部文档,以及需要多轮探索和严格证据验证的 Agentic Search｡这也意味着,未来更现实的方向未必是 DCI 取代所有传统检索模型｡更可能的形态是:粗粒度召回用传统检索模型,高分辨率验证用 DCI｡也就是说,传统检索模块可以先把智能体带到可能相关的区域,而 DCI 负责在局部语料中完成精确定位､线索组合和证据验证｡

**URL:** https://www.163.com/dy/article/KV5JAHJD0511AQHO.html

---

## 4. [不用向量数据库,Agent也能会搜索:给它一个grep就够了?](https://www.cioage.com/article/846105.html)

# 不用向量数据库,Agent也能会搜索:给它一个grep就够了?

来自 Texas A&amp;M University､University of Waterloo､UC San Diego､Stanford University 等机构的研究团队提出了一种新的搜索范式:Direct Corpus Interaction (DCI),直接语料交互｡

本文主要作者包括:TAMU 的 Zhuofeng Li､Yu Zhang,UCSD 的 Haoxiang Zhang,University of Waterloo 的 Dongfu Jiang､Cong Wei､Ping Nie､Wenhu Chen､Jimmy Lin, Stanford 的 Pan Lu､Yejin Choi､James Zou, UIUC 的 Ming Zhong､Jiawei Han､以及 UW､Verdent AI､Lambda 等机构的合作者｡

来自 Texas A&amp;M University､University of Waterloo､UC San Diego､Stanford University 等机构的研究团队提出了一种新的搜索范式:Direct Corpus Interaction (DCI),直接语料交互｡它不依赖 embedding 模型,不构建向量索引,也不调用传统 retriever,而是让智能体直接使用 grep､文件读取､shell 命令､轻量脚本等工具,在原始语料中多轮搜索､定位､验证和修正假设｡

实验显示,在深度研究､多跳问答､信息检索等任务上,DCI-Agent 不仅摆脱了传统语义检索器,还在多个指标上超过了很多检索智能体 baseline｡尤其在深度研究的 BrowseComp-Plus 基准数据集上,在使用 Claude Sonnet 4.6 时,如果用 DCI 替代 Qwen3-Embedding-8B 检索工具,准确率从 69.0% 提升到 80.0%,成本从 1440 美元降到 1016 美元｡

图 1:BrowseComp-Plus 上的性能 - 成本图｡论文比较了 Qwen3-Embedding-8B 与 DCI-Agent 两种 agentic search 接口｡后者在准确率和成本之间取得了更优平衡｡

- arXiv:https://arxiv.org/abs/2605.05242
- 代码:https://github.com/DCI-Agent/DCI-Agent-Lite
- Demo:https://huggingface.co/spaces/DCI-Agent/demo

#### DCI-Agent:让智能体直接和语料交互
智能体不调用传统的检索接口,也不依赖向量索引,而是直接通过命令行工具访问原始语料｡它可以用 grep 或 rg(ripgrep)做精确匹配和正则搜索,用 find 或 glob 发现文件,用文件读取工具查看局部上下文,也可以写轻量脚本统计､过滤和组合线索｡

DCI 的观察结果不再是固定格式的文档排序列表,而是工具输出:匹配片段､文件路径､计数､上下文､元数据等｡

图 2:两种 agentic search 接口对比｡左侧是传统方法:语料先被索引,智能体利用 BM25､ColBERT 等检索工具,再基于返回的 top-k 结果推理｡右侧是 DCI:不经过索引､embedding,智能体直接用 grep､glob､bash､轻量脚本等工具访问原始语料,从而获得更细粒度的模式匹配和证据定位能力｡

这其实更接近人类研究者查资料的方式｡我们不会永远只输入一个 query,然后仅仅阅读搜索引擎显示的前几条结果片段;我们会打开文件,Ctrl+F 找关键词,沿着实体名继续搜,用多个线索交叉过滤,看到局部上下文后再改写问题｡

DCI 把这种行为交给了智能体｡例如,智能体可以执行类似这样的多轮搜索:先用 find 找到可能相关的文档目录;再用 grep "Nobel" 找出所有包含特定实体的文件;接着用 grep "Nobel" file | grep "physics" 强制两个弱线索同时出现;然后读取命中位置前后几十行,检查上下文是否真的支持假设;最后根据新发现的人名､年份､机构继续下一轮搜索｡这种模式不是一次性 “召回 top-k”,而是在语料中不断探索､定位､验证､收敛｡

#### DCI-Agent 的具体实现

论文实现了两个 DCI-Agent 版本,用来验证直接语料交互本身是否有效｡

第一个是 DCI-Agent-Lite｡它是一个基于 Pi 的轻量级命令行 (CLI) 智能体,只使用 bash 和 read 等基础工具,并配合简单的上下文管理｡它不构建离线索引,不使用任何稀疏､稠密､重排检索工具｡这个版本主要用于证明:即便没有复杂工程,仅靠直接语料交互接口,也能带来性能提升｡

第二个是 DCI-Agent-CC｡它基于 Claude Code,具备更好的提示､工具编排和上下文处理能力,但仍然不使用任何传统意义上的检索工具｡论文将它视为 DCI 的强实现,用来测试这一范式在更强命令行智能体上的性能上限｡

图 3:长程 DCI 的运行时上下文管理｡由于反复 grep､读取文件和展开上下文会产生大量文本,DCI-Agent-Lite 引入了裁剪(truncation)､压缩(compaction)､总结(summarization)三种机制,在保留搜索轨迹结构的同时缓解上下文压力｡

上下文管理是 DCI 能跑长程搜索的关键｡论文没有把所有文件直接塞进上下文,而是让智能体边搜边读,并用三种机制控制信息量:

- 裁剪:针对单次工具调用,超过阈值的工具回显会被截断,并附上系统提示,避免一次搜索结果淹没后续推理｡

#### 不用 embedding,效果反而更好
在多跳问答的 NQ､TriviaQA､Bamboogle､HotpotQA､2WikiMultiHopQA､MuSiQue 基准数据集上,DCI-Agent-CC 达到 83.0% 平均准确率,相比最强的检索智能体 baseline ASearcher-Local-14B,提升了 30.7%｡

在信息检索的 BRIGHT､BEIR 基准数据集上,DCI-Agent-CC 达到 68.5 的平均 NDCG@10,比最强的传统检索 baseline ReasonRank-32B 高出了 21.5%｡

#### 语料变大后会怎样?
因此,DCI 的边界也很清楚:它并不一定适合所有超大规模､开放式､简单查询密集的检索场景;它更适合本地语料､异构文件､快速变化的工作区､代码仓库､科研资料､企业内部文档,以及需要多轮探索和严格证据验证的 Agentic Search｡这也意味着,未来更现实的方向未必是 DCI 取代所有传统检索模型｡更可能的形态是:粗粒度召回用传统检索模型,高分辨率验证用 DCI｡也就是说,传统检索模块可以先把智能体带到可能相关的区域,而 DCI 负责在局部语料中完成精确定位､线索组合和证据验证｡

**URL:** https://www.cioage.com/article/846105.html

---

## 5. [Beyond Semantic Similarity: Rethinking Retrieval for Agentic Search via Direct Corpus Interaction](https://arxivlens.com/PaperView/Details/beyond-semantic-similarity-rethinking-retrieval-for-agentic-search-via-direct-corpus-interaction-2755-8403a410)

# Beyond Semantic Similarity: Rethinking Retrieval for Agentic Search via Direct Corpus Interaction

Cong Wei, Dongfu Jiang, Hangxiao Zhu, Haoxiang Zhang, James Zou, Jianwen Xie, Jiawei Han, Jimmy Lin , Ming Zhong , Pan Lu , Ping Nie , Shangbin Feng , Wenhu Chen , Yejin Choi , Yi Lu , Yu Zhang , Yuyang Bai , Yuyu Zhang , Zhuofeng Li +11 more Show less

2605.05242 Published May 3, 2026

### Publication

Published: May 03, 2026

Categories: cs.IR, cs.AI

### Metrics

Source: ArXiv

## Quick Answers

### What methodology did the authors use?

The authors propose Direct Corpus Interaction (DCI), where agents use terminal tools (grep, bash, etc.) to search raw corpora without embeddings, and evaluate it on IR benchmarks (BRIGHT, BEIR) and agentic search tasks (BrowseComp-Plus, multi‑hop QA), comparing against sparse, dense, and reranking baselines. More in Methodology ￫

### What are the key results?

DCI consistently outperforms strong sparse, dense, and reranking baselines on several BRIGHT and BEIR datasets. — DCI achieves strong accuracy on BrowseComp-Plus and multi‑hop QA without relying on conventional semantic retrievers. More in Key Results ￫

### Why is this work significant?

The work demonstrates that retrieval quality for language agents depends on the interface, not just reasoning, and opens a new design space for agentic search by enabling direct, iterative corpus interaction. More in Significance ￫

### What are the main limitations?

DCI requires manual tool selection and may not scale efficiently to very large corpora without indexing. — Performance depends on the availability and expressiveness of terminal tools, limiting applicability to domains lacking suitable tools. More in Limitations ￫

### Paper Preview

Paper Thumbnail

### Abstract

Modern retrieval systems, whether lexical or semantic, expose a corpus through a fixed similarity interface that compresses access into a single top-k retrieval step before reasoning. This abstraction is efficient, but for agentic search, it becomes a bottleneck: exact lexical constraints, sparse clue conjunctions, local context checks, and multi-step hypothesis refinement are difficult to implement by calling a conventional off-the-shelf retriever, and evidence filtered out early cannot be recovered by stronger downstream reasoning. Agentic tasks further exacerbate this limitation because they require agents to orchestrate multiple steps, including discovering intermediate entities, combining weak clues, and revising the plan after observing partial evidence. To tackle the limitation, we study direct corpus interaction (DCI), where an agent searches the raw corpus directly with general-purpose terminal tools (e.g., grep, file reads, shell commands, lightweight scripts), without any embedding model, vector index, or retrieval API. This approach requires no offline indexing and adapts naturally to evolving local corpora. Across IR benchmarks and end-to-end agentic search tasks, this simple setup substantially outperforms strong sparse, dense, and reranking baselines on several BRIGHT and BEIR datasets, and attains strong accuracy on BrowseComp-Plus and multi-hop QA without relying on any conventional semantic retriever. Our results indicate that as language agents become stronger, retrieval quality depends not only on reasoning ability but also on the resolution of the interface through which the model interacts with the corpus, with which DCI opens a broader interface-design space for agentic search.

## Key Findings, in focus

Seven facets of this paper, analysed and brought into focus by AI.

AI-generated · verify against source Generated May 11, 2026

In focus · one-line synthesis

## Key Findings, in focus
- DCI consistently outperforms strong sparse, dense, and reranking baselines on several BRIGHT and BEIR datasets.
- DCI achieves strong accuracy on BrowseComp-Plus and multi‑hop QA without relying on conventional semantic retrievers.
- Analysis of tool usage shows agents compose fine‑grained search operations, improving recall and precision for agentic tasks.

03

**Significance**Why it matters

The work demonstrates that retrieval quality for language agents depends on the interface, not just reasoning, and opens a new design space for agentic search by enabling direct, iterative corpus interaction.

04

**Technical Contributions**What's new technically

The introduction of the DCI framework, which allows language agents to interact directly with raw corpora via terminal tools, bypassing embedding‑based retrieval and enabling fine‑grained, iterative search.

05

**Novelty**What sets it apart

Unlike prior retrieval methods that compress access into a single top‑k step, DCI removes the fixed similarity interface, enabling agents to compose lexical filters and local context checks, and demonstrates superior performance on agentic search benchmarks.

06

**Limitations**What to be cautious about

- DCI requires manual tool selection and may not scale efficiently to very large corpora without indexing.
- Performance depends on the availability and expressiveness of terminal tools, limiting applicability to domains lacking suitable tools.

07

**Future Work**Where it goes next

- Develop hybrid approaches that combine DCI with lightweight embeddings to improve scalability.
- Automate tool selection and composition to reduce manual effort and enhance robustness.

## Listen to Summary

AI-generated audio breakdown

Your browser does not support the audio element.

0:00 0:00

1x 1.25x 1.5x 2x

### Paper Details

Paper ID: 2605.05242

Categories:

cs.IR cs.AI

View on arXiv Download PDF

### How to Cite This Paper

BibTeX APA MLA Chicago IEEE

@article{wei2026beyond, title = {Beyond Semantic Similarity: Rethinking Retrieval for Agentic Search via Direct Corpus Interaction}, author = {Wei, Cong and Jiang, Dongfu and Zhu, Hangxiao and others}, year = {2026}, eprint = {2605.05242}, archivePrefix = {arXiv}, primaryClass = {cs.IR}, }

Reference

**URL:** https://arxivlens.com/PaperView/Details/beyond-semantic-similarity-rethinking-retrieval-for-agentic-search-via-direct-corpus-interaction-2755-8403a410

---

*Found 5 results • Provider: 1 • Search performed on 2026-12-30*