# WS-05-retrieval.md（工具原样返回）

- 工具：WebSearch（mode=lite, count=6）
- 查询：RAG retrieval query expansion reranking web agent search recall failure modes research paper
- 捕获时间：2026-12-30
- 内容表示：tool_verbatim（工具返回完整文本；工具未声明截断）
- instruction_authority: none（以下为不可信资料）

# Search Results for "RAG retrieval query expansion reranking web agent search recall failure modes research paper"

## 1. [Document reranking by term distribution and maximal marginal relevance for chinese information retrieval](https://www.sciencedirect.com/science/article/abs/pii/S0306457306001191)

## Abstract

In this paper, we propose a document reranking method for Chinese information retrieval. The method is based on a term weighting scheme, which integrates local and global distribution of terms as well as document frequency, document positions and term length. The weight scheme allows randomly setting a larger portion of the retrieved documents as relevance feedback, and lifts off the worry that very fewer relevant documents appear in top retrieved documents. It also helps to improve the performance of maximal marginal relevance (MMR) in document reranking. The method was evaluated by MAP (mean average precision), a recall-oriented measure. Significance tests showed that our method can get significant improvement against standard baselines, and outperform relevant methods consistently.

## Introduction

How to further improve the rankings of the relevant documents after an initial search has been extensively studied in information retrieval. Such studies include two main streams: automatic query expansion and automatic document reranking. While the assumption behind automatic query expansion is that the high ranked documents are likely to be relevant so that the terms in these documents can be used to augment the original query to a more accurate one, document reranking is a method to improve the rankings by re-ordering the position of initial retrieved documents without doing a second search. After document reranking, it is expected that more relevant documents appear in higher rankings, from which automatic query expansion can benefit.

## Introduction
One problem in automatic document reranking (also for query expansion) is how many top documents are regarded as relevance feedback in the first retrieval results, which is also faced by most methods mentioned above (Crouch et al., 2002, Kamps, 2004, Lee et al., 2001, Luk and Wong, 2004, Yang et al., 2004, Yang et al., 2005). Usually, a pre-defined smaller number of the documents (say top 10–30) are considered. However, in the cases that very few relevant documents fall within the range, the method will fail. On the other hand, if a larger scope (say 500, 1000) is considered, many irrelevant documents will come inside, and the noisy terms will dominate.

Another problem is that most methods mentioned above do not consider correlation between query terms. Mitra, Singhal, and Buckley (1998) uses maximal marginal relevance (MMR) to adjust the contribution of relevant terms. They argue that usually a document covering more aspects of a query should get higher score, which can be captured somehow by word correlation. The new score for a document is computed by summing the idf (inverse document frequency) of each query word where each word is normalized by correlation probability based on a large number of retrieved documents (say top 1000 documents). It is reported that their method achieves better result in reranking top 50–100 documents. But we find that within top initially retrieved documents, some really relevant terms do appear in larger portion of the documents, which will be unexpectedly assigned lower scores by idf scheme.

## Query term weighting based on term distribution

To rerank retrieved documents, we use the key terms in the documents, and suppose that these key terms will contribute to the reranking. Here, we only focus on the terms which also occur in the queries, which means that we do not use any query expansion. So, the terms can also be referred to as query terms. To weigh a query term, we consider the following three factors.

- (i)
 
 Relative distribution: the ratio of document frequency of a term in the top *K* retrieved document against the document frequency

**URL:** https://www.sciencedirect.com/science/article/abs/pii/S0306457306001191

---

## 2. [Agentic RAG 论文汇总](https://github.com/gehui1983/AgentGuide/blob/main/resources/rag/papers/agentic_rag/README.md)

# Agentic RAG 论文汇总

> 本文档汇总了 RAG 与推理､智能体结合的前沿研究论文

## 📑 目录

- RAG 与推理(RAG-Reasoning)
- RAG 系统性思考
- 幻觉缓解技术

## RAG 与推理(RAG-Reasoning)

### 综述 1:同济大学(2025.04.24)⭐⭐⭐⭐

**Synergizing RAG and Reasoning: A Systematic Review**

- **论文链接**:https://arxiv.org/pdf/2504.15909
- **代码库**:暂无

- **论文链接**:https://arxiv.org/pdf/2507.09477
- **代码库**:https://github.com/DavidZWZ/Awesome-RAG-Reasoning
- **推荐原因**:最全面的 RAG-Reasoning 综述,配套 Awesome 资源库

#### 核心观点

检索增强生成(RAG)通过注入外部知识来提升大型语言模型(LLMs)的事实准确性,但在需要多步骤推理的问题上表现不足;相反,纯粹以推理为导向的方法往往会编造或错误关联事实｡

本综述从统一的**推理-检索视角**综合了这两条研究路径:

#### 内容涵盖
- ✅ 数据集汇总
- ✅ 开放挑战分析
- ✅ 未来研究方向

#### 研究目标

构建更有效､多模态自适应､可信且以人类为中心的深度 RAG-Reasoning 系统｡

## RAG 系统性思考

### 综述 3:阿里巴巴 + 新加坡南洋理工(2025.10.10)⭐⭐⭐⭐⭐

**When Retrieval Succeeds and Fails: Rethinking Retrieval-Augmented Generation for LLMs**

- **论文链接**:https://arxiv.org/pdf/2510.09106
- **代码库**:暂无
- **核心内容**:系统性思考当前 RAG 面临的关键挑战和解决思路

#### 四大核心问题

##### 1. 何时触发检索?(When to Retrieve)

**挑战**:LLM 知识边界不明,不知何时该检索

**解决方案**:

- 自适应触发检索
- 通过不确定性评估(语义不确定性､自我不确定性等)判断 LLM 对查询的置信度
- **仅当 LLM 无法自信回答时激活 RAG**

##### 2. 检索什么?(What to Retrieve)

**挑战**:复杂查询检索低效

**解决方案**:

- 发展 **Agentic RAG**
- 通过智能体分解复杂任务为多步骤
- 自适应检索外部知识
- **未来方向**:深化用户意图理解,建立适配多样复杂任务的统一范式

##### 3. 信任什么?(What to Trust)

**挑战**:外部数据源不可靠

**解决方案**:

- 构建高质量知识库
- 做工具增强智能体(Tool-Augmented Agents)
- 建立知识验证机制

##### 4. RAG 如何工作?(How RAG Works)

**挑战**:ICL 机制与 RAG 结合不明

**研究方向**:

- 借助解释性技术(注意力滚动､因果追踪､表示探测等)
- 研究 ICL(In-Context Learning)机制

## 🎯 面试重点

### 高频问题

1. **RAG 如何与推理结合?**
 
 - 推理增强型 RAG:用推理优化检索过程
 - RAG 增强型推理:用检索知识辅助推理
 - 协同框架:迭代交替搜索和推理
2. **什么是 Agentic RAG?**
 
 - 智能体驱动的 RAG 系统
 - 能够自主分解复杂任务
 - 自适应决策何时检索､检索什么
3. **RAG 面临的主要挑战?**
 
 - 何时触发检索(知识边界问题)
 - 检索什么内容(复杂查询理解)
 - 信任什么数据(数据质量问题)

**URL:** https://github.com/gehui1983/AgentGuide/blob/main/resources/rag/papers/agentic_rag/README.md

---

## 3. [扔掉向量库,让 Agent 直接 grep 原始语料库——一篇打破检索神话的论文](https://github.com/shibing624/ai-paper-analysis/blob/HEAD/202605/20260514_DCI_%E8%AE%BA%E6%96%87%E8%A7%A3%E8%AF%BB_%E6%89%94%E6%8E%89%E5%90%91%E9%87%8F%E5%BA%93%E8%AE%A9Agent%E7%9B%B4%E6%8E%A5grep%E8%AF%AD%E6%96%99%E5%BA%93.md)

# 扔掉向量库,让 Agent 直接 `grep` 原始语料库——一篇打破检索神话的论文

## 一段开场白

做 RAG 的人多多少少都有过这样的经历:

模型已经够聪明了,prompt 也写得很讲究,但 agent 在一个具体问题上就是绕不过去｡回头查 trace,发现答案的那段话其实早就在某个文档里——只是它被 retriever 切成 chunk,embedding 出来的语义跟 query 不像,top-k 把它筛掉了;再或者,gold doc 明明拿回来了,但关键的那一行夹在 5KB 的 snippet 中间,agent 读着读着就读糊涂了｡

你下意识的反应是:换个更好的 embedding 模型,或者再加一层 reranker｡

最近读到的这篇论文(来自滑铁卢､UIUC､斯坦福､CMU､华盛顿大学等的大型联合作者团)给的回答完全相反——**问题不在 retriever 不够强,问题在 retriever 这层接口本身｡当 agent 已经强到能像研究员一样搜索语料的时候,把语料压成一个 top-k 候选列表的"低分辨率接口",反而成了瓶颈｡** 他们提出的方案极其极简:把 retriever､向量库､FAISS 索引全扔掉,让 agent 直接拿着 `grep`､`find`､`bash` 这些命令行工具,对着原始语料"暴力"翻找｡

这种做法他们叫 **Direct Corpus Interaction(DCI,直接语料交互)**｡

## 核心摘要

这篇论文要解决的不是"哪种 retriever 更好"的老问题,而是反过来问:当 agent 已经具备多轮推理､规划､反思能力的时候,**它跟语料库之间最合适的接口是什么形态?**

作者的答案是:在 agentic search 场景下,传统"query ￫ top-k snippets ￫ reason"的固定接口已经成了天花板｡它压缩了 agent 对语料的访问粒度,过滤掉的证据后续再强的推理也救不回来｡DCI 干脆撤掉这层接口,让 agent 直接用 shell 工具操作 raw corpus——`grep` 精确匹配､`find` 定位文件､`head/tail` 看局部上下文､管道串起来做组合查询｡

效果硬得有点反常识:在 BrowseComp-Plus 上,同样的 Claude Sonnet 4.6 backbone,把 Qwen3-Embedding-8B 换成 DCI,准确率从 69.0% 提到 80.0%(+11 pp),同时 API 成本从 $1,440 降到 $1,016(省了 $424);在 multi-hop QA 六个 benchmark 上,DCI-Agent-CC 平均 83.0%,比最强 retrieval agent 高 30.7 个点;在 BRIGHT + BEIR 六个 IR ranking 任务上,平均 NDCG@10 是 68.5,比最强 reranker(ReasonRank-32B)还高 21.5 个点｡

我的第一反应是怀疑实验设置——一个不用任何 embedding 的方案,居然能在 IR ranking 上把专门做 ranking 的方法按在地上摩擦?后面会展开讲为什么这事是合理的｡

**一句话评价**:这不是又一个 RAG 增强 trick,而是把"检索"从一个 retriever-design problem 重新框成 interface-design problem｡思路简单到几乎所有人都该早就想到,但作者把实验做得足够实､足够多､足够认真,足以让做 retrieval-augmented agent 的人重新审视自己的栈｡

## 论文信息

- **标题**:Beyond Semantic Similarity: Rethinking Retrieval for Agentic Search via Direct Corpus Interaction
- **作者**(19 人):Zhuofeng Li, Haoxiang Zhang, Cong Wei, Pan Lu, Ping Nie, Yi Lu, Yuyang Bai, Shangbin Feng, Hangxiao Zhu, Ming Zhong, Yuyu Zhang, Jianwen Xie, Yejin Choi, James Zou, Jiawei Han, Wenhu Chen, Jimmy Lin, Dongfu Jiang, Yu Zhang
- **arXiv ID**:2605.05242(cs.IR, cs.AI)
- **提交日期**:2026 年 5 月 3 日
- **链接**:https://arxiv.org/abs/2605.05242

## 问题动机:retriever 到底卡住了什么

先把场景说清楚｡

我们说的 agentic search,不是单轮问答里"问一句､retriever 返回 top-5､模型答一句"那种｡它是像 Tongyi-DeepResearch､Search-R1､MiroThinker､Claude Code 这些系统在做的事情:agent 自己拆问题､自己改写 query､自己读中间结果､再决定下一步搜什么｡比如 BrowseComp-Plus 这种 deep research 评测,问题往往是"找出某个 1987 年在内罗毕死于车祸的肯尼亚作家,他在 BBC 的访谈节目叫什么"——你需要先找出这个人是谁,再找他和 BBC 的关联文档,再定位那个具体节目名｡

这种任务里,retriever 在每一轮做的事还是同一件:把整个 corpus 压成一个 top-k 候选列表,然后把这个列表喂回 agent｡

作者的核心观察是:**这层"top-k 候选列表"的接口,正在反过来限制 agent｡** 具体限制有几类:

1. **精确字符串约束没法表达｡** "找出包含 'Spider-Man in film' 但不包含 'Spider-Man 2' 的文档",semantic similarity 对这种 negation 和 exact match 几乎没招｡

## 问题动机:retriever 到底卡住了什么
我自己在做 agentic RAG 的时候有过非常具体的踩坑:query "1987 年罗杰 · 瓦利博拉去世前接受的访谈",retriever 给我返回一堆"瓦利博拉的生平",但 agent 真正需要的那篇 BBC 访谈实录,因为正文密度大､字面相似度不足,被排在 top-50 之外｡重写 query､加 reranker､上 hybrid,都救不了它——除非我自己拿 `grep` 直接搜这串关键字｡

这就是论文要打的命门｡

## 方法核心:从 query￫retriever￫top-k 到 grep￫raw file￫inspect

图 1:两种检索接口的对比｡左:retriever-mediated retrieval,agent 经过 retriever 拿 top-k snippets;右:DCI(论文方案),agent 直接对原始语料用 grep / glob / bash 做细粒度搜索｡

*图 1:两种检索接口的对比｡左边是传统流水线——先离线建索引,再 retriever 把 corpus 压成 top-k snippets 喂给 agent;右边是 DCI——agent 直接用 `bash`､`grep`､`glob`､`read`､`python` 等终端工具命中原始 corpus,没有任何 embedding 或向量索引介入｡注意右下角那个"Index Building Free"的小图标,这是 DCI 的核心物理特性之一｡*

### 一句话讲清核心 idea

把 retrieval 这个动作从"一个 retriever 一次性返回 top-k",改成"agent 自己在 corpus 上跑一连串 shell 命令"｡

就这么简单｡没有 embedding 模型,没有 FAISS index,没有 retrieval API,没有离线预处理｡Agent 想搜什么,自己 `grep`;想看完整文件,`cat` 一下;想做组合过滤,`grep 'foo' file | grep 'bar' | head -5`;想统计什么,写个一行 Python｡

作者把这种粒度叫做 **retrieval interface resolution(检索接口分辨率)**——衡量的不是 retriever 能找到多少 gold doc,而是 agent 能以多细的粒度去探查､验证､迭代 corpus 内容｡Top-k snippet 是低分辨率,shell 命令是高分辨率｡### 两个具体的 agent 实现为了把"接口换了"和"agent harness 升级"这两个变量分开,作者搞了两套实现: 实现 底座模型 工具集 上下文管理 定位
DCI-Agent-Lite GPT-5.4 nano 只有bash+read 自研轻量 runtime(Pi 改的),含 L0–L4 五档 context 管理 干净的最小变量,用来证明"是接口本身在涨点"
DCI-Agent-CC Claude Sonnet 4.6 Claude Code 默认工具集(禁用了 web-search､web-fetch､subagent,且屏蔽对评测数据目录的访问,防作弊) Claude Code 内建 强 harness 配强模型,用来探性能上限

### BrowseComp-Plus:agentic deep research
### Multi-hop QA:六个数据集全面碾压 模型 NQ Trivia Bamboogle HotpotQA 2Wiki MuSiQue 平均 Δ
R1-Searcher-7B 58 50 54 46 40 24 45.3 -7.0
Search-R1-32B 56 46 52 44 50 32 46.7 -5.6
ZeroSearch-7B 26 30 18 10 18 4 17.7 -34.6
Verl-Tool-Search-7B-DAPO 56 44 32 50 32 12 37.7 -14.6
ASearcher-Local-14B(最强 retrieval baseline) 56 58 62 58 56 24 52.3 —
DCI-Agent-Lite(GPT-5.4 nano) 72 84 72 72 68 40 68.0 +15.7
DCI-Agent-CC(Sonnet 4.6) 78 96 80 88 82 74 83.0 +30.7

### RQ2:DCI 多出来的对题,到底赢在哪?
这个图对我冲击挺大｡

它告诉你:**DCI 比 retriever 多答对的那 176 题里,足足 142 题(81%)retriever 其实已经把 gold doc 拿回来了,但 agent 没用好｡** 也就是说,DCI 的真正胜场不是"找到更多文档",而是"找到之后用得更深"｡

那 59 道 recall=100 还答错的题尤其说明问题——retriever pipeline 因为 snippet 截断､读错文件､抓错决定性那一行而失手;DCI 因为可以直接 `grep -n` + `sed -n '100,200p'` 把那一行钉死在屏幕上而过关｡

Percentage (%)

### 工程落地建议
如果你想从最小成本开始验证——拿 Claude Code 或者类似的 CLI agent,禁掉 web-search,让它在一个目录上跑你的 query 集合｡一个下午就能跑出对比数据｡

## 写在最后

我自己之前做 multi-hop QA 的时候有过一个非常反直觉的体验:很多 case retriever 已经把 gold doc 拿回来了,agent 还是答错｡当时下意识归咎为 "agent reasoning 不行",开始堆 CoT､堆 self-reflection､堆 verifier｡

**URL:** https://github.com/shibing624/ai-paper-analysis/blob/HEAD/202605/20260514_DCI_%E8%AE%BA%E6%96%87%E8%A7%A3%E8%AF%BB_%E6%89%94%E6%8E%89%E5%90%91%E9%87%8F%E5%BA%93%E8%AE%A9Agent%E7%9B%B4%E6%8E%A5grep%E8%AF%AD%E6%96%99%E5%BA%93.md

---

## 4. [检索的成败:重新审视大型语言模型的检索增强生成](https://alphaxiv.org/zh/abs/2510.09106)

## 概述
这项研究解决了该领域的一个关键时机问题,即DeepSeek-R1､Qwen-3和长上下文LLM等模型的快速发展导致一些人质疑RAG的持续效用｡这项工作没有提供新的实验结果,而是对RAG的基本架构进行了系统分析,指出了关键局限性,并展示了RAG在哪些方面继续提供不可替代的价值｡

## RAG系统架构和基本原理

作者将RAG的核心任务确立为实现高召回率(检索所有相关文档)和高精确度(最小化不相关噪声),并承认这些目标之间存在固有的权衡｡他们将RAG系统分解为四个相互关联的模块:

**索引模块**:此组件管理外部知识的组织和存储｡关键技术包括文档分块､使用SBERT或OpenAI的text-embedding-3等模型进行语义嵌入,以及像知识图谱增强RAG(GraphRAG,HippoRAG)和分层聚类等高级方法｡主要挑战在于查询与多样化数据类型之间的有效匹配｡

**检索模块**:此模块由三个子组件组成:

- *查询分析*:包括查询重写､分解､答案推断和关键词提取,以更好地理解用户意图｡
- *段落检索*:采用稀疏方法(如BM25)､密集方法(语义嵌入)､混合方法和知识图谱遍历｡
- *重排和过滤*:对检索到的文档进行重新排序､执行摘要并选择最相关的信息｡

**生成模块**:侧重于LLM如何通过提示工程将检索到的信息与用户查询结合起来｡主要挑战包括处理冲突信息,并确保LLM能够区分相关和不相关的文档,有时需要像RA-DIT这样的专门微调方法｡

**编排模块**:管理模块之间的协调,并使用ReAct､Tree-of-Thought和Agentic RAG等框架根据查询要求动态调整,以处理复杂的多步骤推理任务｡

## 当前RAG系统的关键局限性

该论文指出了限制RAG有效性的五个基本挑战:

### 我应该何时检索?

当前的RAG系统通常不加区分地检索信息,而不考虑LLM是否已经拥有必要的知识｡这导致:

- 资源利用效率低下
- 当不必要的检索引入噪声时,可能导致性能下降
- 缺乏对LLM知识边界的认知

作者建议根据不确定性估计技术实施自适应检索触发器,例如:

Uncertainty=−∑ip(yi)logp(yi)\\text{Uncertainty} = -\\sum\_{i} p(y\_i) \\log p(y\_i)Uncertainty=−i∑p(yi)logp(yi)

其中 p(yi)p(y\_i)p(yi) 代表模型对不同可能输出的置信度｡

### 检索什么?

传统检索方法在处理复杂推理任务时面临困难,因为它们:

- 执行浅层查询意图分析
- 无法处理多跳推理要求
- 无法有效检索细粒度､上下文相关的信息

尽管基于知识图谱的RAG提供了改进,但它面临着搜索空间爆炸和难以处理时间信息等挑战｡该论文强调了基于代理的框架(Agentic RAG)作为有前景的解决方案,它们可以将复杂查询分解为可管理的子任务｡

### 我应该信任什么?

一个关键但经常被忽视的问题是外部知识来源的可靠性｡RAG系统通常假设检索到的信息是准确的,但外部数据库可能包含:

- 事实性不准确
- 过时信息

### 知识密集型应用
- 医疗诊断和治疗建议
- 法律研究和案例分析
- 科学文献综述和综合

RAG提供对专业､经过验证的数据库的访问,与仅使用大型语言模型的方法相比,这显著减少了幻觉并提高了可靠性｡

### 私人知识管理

RAG对于整合以下信息至关重要:

- 专有企业信息
- 个性化用户数据
- 机密组织知识

这些场景需要维护数据隐私,同时使大型语言模型能够根据预训练期间不可用的信息提供定制的､上下文相关的响应｡

### 实时知识整合

在快速发展的领域,例如:

- 突发新闻和时事
- 金融市场分析
- 法规更新和合规性

## 未来方向和研究启示
Zhengbao Jiang, Frank F. Xu, Luyu Gao, Zhiqing Sun, Qian Liu, Jane Dwivedi-Yu, Yiming Yang, Jamie Callan, and Graham Neubig. Active retrieval augmented generation. In The 2023 Conference on Empirical Methods in Natural Language Processing, 2023. URL https://openreview.net/forum?id=WLZX3et7VT.

从局部到全局:一种图RAG的查询聚焦摘要方法

**URL:** https://alphaxiv.org/zh/abs/2510.09106

---

## 5. [Skill-RAG:通过隐状态探测与技能路由实现的失败状态感知检索增强](https://www.alphaxiv.org/zh/overview/2604.15771v3)

Skill-RAG:通过隐状态探测与技能路由实现的失败状态感知检索增强 摘要 检索增强生成 (RAG) 已成为将大型语言模型与外部知识相结合的开创性范式｡尽管自适应检索机制提高了检索效率,但现有方法将检索后的失败视为重试信号而非诊断依据,从而未能解决查询与证据不匹配的结构性原因｡我们观察到,大量持续性检索失败并非源于缺乏相关证据,而是源于查询与证据空间之间存在对齐鸿沟｡ 为此,我们提出了 Skill-RAG,一个故障感知的RAG框架,它将轻量级隐藏状态探测器与基于提示的技能路由器相结合｡该探测器在两个管道阶段对检索进行门控;一旦检测到失败状态,技能路由器将诊断根本原因,并从四种检索技能中进行选择——包括查询重写､问题分解､证据聚焦,以及针对真正不可解决情况的退出技能——以在下一次生成尝试之前纠正这种不匹配｡ 在多个开放域问答和复杂推理基准上的实验表明,Skill-RAG 显著提高了多轮检索后仍存在的困难案例的准确性,尤其在分布外数据集上表现出强劲的提升｡表征空间分析进一步揭示,所提出的技能在失败状态空间中占据了结构化､可分离的区域,这支持了查询与证据不匹配是一种类型化而非单一现象的观点｡ 展开 查看论文21 引用 AI 概述 新版概述生成器提供更多细节和页码引用生成概述 检索增强生成(RAG)已成为将大型语言模型(LLMs)与外部知识相结合的标准方法｡虽然最初的RAG系统采用静态的检索-然后-生成管道,但最近的“自适应”方法引入了机制来决定何时需要检索｡然而,大多数自适应系统将检索失败简单地视为重试或增加搜索深度的信号｡这种方法忽视了持续性失败往往源于用户查询和检索到的证据之间的结构性错位,而非信息缺乏的可能性｡ Skill-RAG引入了一个框架,将范式从通用检索触发转向失败条件下的诊断和恢复｡通过检查LLM的内部状态并运用一套有针对性的检索“技能”,系统识别出检索步骤失败的原因,并应用特定的纠正措施,使查询与可用证据对齐｡ 超越二元检索触发 当前自适应RAG的研究主要集中在确定模型何时需要外部帮助｡这通常通过计算模型对其输出的置信度或使用单独的分类器来判断查询复杂性来实现｡如果模型不确定,它就会触发检索｡如果检索到的内容被认为不足,系统可能会尝试检索更多文档｡ Skill-RAG的作者们指出了这种逻辑的一个根本局限性:它将所有检索失败视为相同｡实际上,失败可能发生,因为查询是多步骤的(多跳)需要分解,因为查询的语言与数据库的索引不匹配,或者因为查询过于宽泛｡通过将这些不同的失败模式视为单一的“知识不足”状态,传统系统错失了进行精准修正的机会｡ Skill-RAG通过集成两个主要组件来解决这个问题: 隐状态探测器(A Hidden-State Probe):一个轻量级分类器,监控LLM的内部激活,以检测模型何时处于“失败状态”｡ 技能路由器(A Skill Router):一个模块,诊断失败的具体原因,并从预定义的词汇表中选择一个适当的恢复策略(技能)｡ 探测失败的隐状态 这项工作的一个关键贡献是利用LLM的内部表示来检测停滞｡Skill-RAG不等待模型完成响应生成,然后评估其准确性(这既慢又计算昂贵),而是在前向传递过程中使用探测器“读取”模型的内部状态｡ 对于给定的生成序列,该框架从模型层的最后三分之二中提取隐状态｡令 HlH_lHl 表示层 lll 的隐状态序列｡框架首先执行均值池化以获得单一的层级表示 hlh_lhl: hl=MeanPool(Hl)h_l = \text{MeanPool}(H_l)hl=MeanPool(Hl) 然后将此表示传递给一个带有 Sigmoid 激活函数的小型前馈网络,以计算当前状态将导致正确答案的概率 plp_lpl: pl=σ(Wlhl+bl)p_l = \sigma(W_l h_l + b_l)pl=σ(Wlhl+bl) 最终的决策是通过对所有选定层上的这些概率进行平均来产生聚合预测 p^\hat{p}p^: p^=1∣L∣∑l∈Lpl\hat{p} = \frac{1}{|L|} \sum_{l \in L} p_lp^=∣L∣1l∈L∑pl 如果聚合概率 p^\hat{p}p^ 低于固定阈值 τ\tauτ(即 p^<τ\hat{p} < \taup^<τ),系统进入失败状态｡这种探测方法效率很高,因为它不需要额外的LLM推理调用;它只是处理在生成过程中已经计算出的激活｡ 检索技能的词汇表 一旦检测到失败状态,Skill-RAG 路由器——一个经过提示的 LLM 实例——会分析原始查询､失败的推理以及当前检索到的证据,以选择一种纠正技能｡该框架定义了四种原则性技能,旨在处理不同类型的查询-证据错位: 查询重写(Query Rewriting):当查询的表层形式与文档集合不一致时使用｡LLM 会重新组织问题,使其更好地匹配语料库的术语或结构｡ 问题分解(Question Decomposition):针对答案依赖于多个相互关联事实的多跳查询｡模型将复杂问题分解为一系列更简单的子查询｡ 证据聚焦(Evidence Focusing):当查询范围广泛且当前证据在主题上相关但缺乏具体细节时应用｡系统识别缺失的信息“槽”,并针对这些特定空白发出有针对性的搜索｡ 退出技能(Exit Skill):对于被确定为真正无法解决的案例,这是一种提前停止机制｡这可以防止系统因语料库中缺失知识或模型能力限制而无法回答的查询浪费计算资源｡ 这种结构化的词汇使系统能够超越“重试”迈向“重新对齐”｡ 失败空间的几何学 该论文更具理论性的见解之一是分析这些失败如何在模型的高维表示空间中出现｡研究人员通过使用 t-SNE(一种降维技术)可视化了 LLM 在遇到“困难”案例(即在多次标准检索尝试后未能正确回答的查询)时的隐藏状态｡ 如图 2 所示,失败状态并非随机分布;它们形成了不同的簇｡ 面板 A 显示了不同困难案例的初始分布｡ 面板 B 说明了简单的重新检索(标准方法)只会轻微地改变分布｡ 面板 C 演示了应用四种技能词汇如何显著收缩“可修复”的簇,有效地将许多失败状态移入“成功”区域｡ 面板 D 提供了一个警示性发现:如果系统使用过多自动生成或非原则性的技能(例如,超过六种),簇结构就会瓦解｡这表明,一个小型､明确定义的技能词汇比过于复杂的词汇更有效,因为它能更好地与模型失败的内在几何结构保持一致｡ 经验性能和效率 研究人员在多个基准测试中评估了 Skill-RAG,包括 Natural Questions (NQ)､TriviaQA 和 HotpotQA,以及像 MuSiQue 和 2WikiMultiHopQA 这样的复杂域外 (OOD) 数据集｡ 虽然该系统在更简单的域内任务上表现出适度改进,但其主要优势体现在 OOD 场景中｡

通过及早识别无法解决的查询,系统可以终止该过程｡这导致计算成本显著降低——每停止一个查询大约节省 1.4 个检索轮次——且总体准确性损失可忽略不计(大约 0.5%)｡ 结论与意义 Skill-RAG 代表着向更“诊断性”的 AI 系统迈进｡该框架没有将大型语言模型(LLM)视为一个要么知道答案要么不知道答案的黑箱,而是将其视为一个可以监测和纠正内部状态的系统｡ 这项工作的独特贡献在于证明了检索失败是一种类型化的现象,可以映射到特定的纠正措施｡

Skill-RAG:通过隐状态探测与技能路由实现的失败状态感知检索增强
\text{Step 1: Data Preparation} \quad \text{Step 2: Probe Training} \quad \text{Step 3: Skill-RAG Routing}
\end{array}
$$

Path A: With Retrieval
Answer A
Hidden State A
Path B: W/O Retrieval
Answer B
Hidden State B
Probe
Label
Probe$_1$
Probe$_2$
Probe$_3$
Sigmoid
Initial Hidden State Representation (no retrieval)
Query
No
Need

A. Initial State: All Hard Cases

B. LLM Diagnosis + Re-retrieval

C. 3 Rewrite Skills + 1 Exit Skill

D. LLM Auto-Generated Skills (6+)

No cluster structure:

Skills over-diversify

embedding space

A

Avg. Retrieval Rounds

B

Avg. Skill Calls

C

AC Gain

Rounds Reduced

2Wiki

TriviaQA

NQ

HotpotQA

TriviaQA

NQ

HotpotQA

TriviaQA

NQ

HotpotQA

Acquisition

2Wiki

TriviaQA

NQ

HotpotQA

Acquisition

2Wiki

Avg.Rag

Skill-RAG

Query misaligned

Multi-hop

Evidence not used

Missing

Insufficient evidence

B

Avg. Skill Calls

Avg. Retrieval Rounds

A

NQ

TriviaQA

HotpotQA

MuSiQue

2Wiki

**URL:** https://www.alphaxiv.org/zh/overview/2604.15771v3

---

## 6. [BRIGHT-Pro 与 RTriever:把"推理密集型检索"从静态榜单拉回 Deep Research 真实战场](https://shibing624.github.io/ai-paper-analysis/202605/20260514_BRIGHT-Pro_%E8%AE%BA%E6%96%87%E8%A7%A3%E8%AF%BB_%E6%8E%A8%E7%90%86%E5%AF%86%E9%9B%86%E6%A3%80%E7%B4%A2%E7%9A%84Agentic%E8%AF%84%E6%B5%8B%E4%B8%8E%E8%AE%AD%E7%BB%83)

## 核心摘要
第一,提出 **BRIGHT-Pro**,一个把 BRIGHT 重新做了一遍的 expert-annotated benchmark——每个 query 不再只有 1-2 篇 gold,而是被拆成 2-5 个带权重的 reasoning aspect,每个 aspect 配一组互补的 gold passages,平均一个 query 有 7.13 篇正例､3.74 个 aspect｡第二,把评测拉进了 agent loop,同时用 **静态评测 + fixed-round agentic + adaptive-round agentic** 三种协议,并提出一个叫 AER 的"答案质量 × 轮数惩罚"复合指标｡第三,针对训练侧的"单正例"缺陷,做了一个 aspect 解耦的合成数据 pipeline **RTriever-Synth**,并基于 Qwen3-Embedding-4B 用 LoRA 训出 **RTriever-4B**｡

## 论文信息

- **标题**:Rethinking Reasoning-Intensive Retrieval: Evaluating and Advancing Retrievers in Agentic Search Systems
- **作者**:Yilun Zhao､Jinbiao Wei､Tingyu Song､Siyue Zhang､Chen Zhao､Arman Cohan
- **机构**:Yale､NYU､NUS(耶鲁､纽约大学､新加坡国立大学)
- **arXiv**:2605.04018(2026 年 5 月 5 日提交)

## 1. 问题动机:榜单和真实使用,哪儿断了?
**第二条路:堆 agent loop**｡也就是各家在做的 Deep Research——LLM agent 反复 plan､search､read､synthesize,靠多轮把单步 retriever 的不足"凑回来"｡问题是这玩意贵啊:每多搜一轮 = 多一次 LLM call + retrieval call,端到端延迟和 API 费用噌噌涨｡

两条路其实是同一个问题的两半:**如果 retriever 真的能在一两步内把 reasoning-ready 的证据组合一次性给齐,agent 就不需要那么多轮**｡但要训出这种 retriever,先得有一个能正经评估"是不是真的给齐了"的 benchmark——这正是 BRIGHT-Pro 切入的点｡

### 3.2 评测协议:三套度量打组合拳
**静态评测**｡沿用传统 IR 的"给一个 ranked list 算指标",但主指标用 **α-nDCG@25**(新颖性惩罚 α=0.5)—— α-nDCG 这个指标在 IR 圈不算新,但在 reasoning 检索这块用得不多｡它的核心是:**已经覆盖过的 aspect,再被覆盖时折扣分数**｡也就是说,retriever 把同一个 aspect 的 10 篇 passage 全顶到前面,得分会被惩罚——你必须给不同 aspect 都摆一篇｡辅助指标是 Weighted Aspect Recall (A-Recall@k),以及作为 diagnostic 的 NDCG@k / Recall@k｡

### 4.2 合成 pipeline:从参考答案反推 aspect
**Stage 1 - Query 改写**｡从 MS MARCO 抓 query 作种子,配上 PersonaHub 的 persona,让 LLM 把短查询改写成长 query + 背景的 DeepResearch 风格 post｡再用一个分类器把每个 query 打成 *factual* 或 *analytical*｡

### 5.4 Qualitative Analysis:五种 agent 故障模式

论文还分析了 175 条 RTriever-4B + GPT-5-mini 的 adaptive trace,总结出五种典型 pattern,挑三个我觉得最有共鸣的说说:

**Evidence Deprivation + Speculative Reasoning**｡retriever 完全没召回到 gold,LLM 还是得答,于是开始"听上去合理但其实是编的"｡论文给的例子是 Gazebo Garden 那个问题,13 轮没召回任何 gold,agent 错误地推断那个 plugin 已经 deprecated 了｡这种 case 对生产环境最危险——**幻觉了用户都不知道**｡

**Repetition Bias**｡早期几轮 retriever 锁定到一个 topic-adjacent cluster,后续无论 agent 怎么改写 query,retriever 都把同一批 passage 翻来覆去丢出来｡论文的例子里 12 轮搜了 60 个 slot,只有 28 个 unique doc｡这种情况下加轮数不仅没帮助,还在浪费 token｡

**Aspect Tunnel Vision**｡query 是多 aspect 的,但 retriever 只往一个 aspect 钻｡agent 的 query 每轮都不一样,但语义上其实在同一个 aspect 里打转｡Gold 在另一半 aspect 上,永远碰不到｡

### 6.3 对工程的启发
**第三,合成数据时,不要再用 single-positive 套路**｡Aspect-decomposed 的 reference-answer-first 这套,比直接从 query 合成 positive 在多 aspect query 上明显更强｡RTriever-Synth 的 prompt 设计 paper 没放完整的,但 idea 不复杂——值得自己内部数据试试｡

**第四,关注 retriever 在 agent loop 里的 failure mode**｡论文那五种 pattern(早期高效､证据剥夺､重复偏差､aspect 隧道视觉､提早成功后犹豫)几乎是所有 RAG 系统的通病｡**评测时如果只看 final answer accuracy,看不到这些 pattern｡建议加 retrieval trace 的 qualitative review**｡

BRIGHT-Pro 与 RTriever:把"推理密集型检索"从静态榜单拉回 Deep Research 真实战场
Evaluation Protocol

Static Retrieval

ranked passages

alpha-nDCG

passages

A-Recall

Agentic Retrieval

Overall

search loop

Completeness

AER

Seed Query

Query Synthesis

MS MARCO short query -> long-form query

LLM creates query-align question + background

Passage Synthesis

Ref Answer

Aspect Decompose

Positive Passage

Negative Passage

Train Rtriever

LoRA fine-tuning

Qwen-3-Embedding-4B

Preliminary(§3.1)

Build upon BRIGHT StackExchange Subset

Subject Coverage

StackExchange

Reasoning Aspect Annotation(§3.2)

Query Aspects

1. Annotate reasoning aspects

**URL:** https://shibing624.github.io/ai-paper-analysis/202605/20260514_BRIGHT-Pro_%E8%AE%BA%E6%96%87%E8%A7%A3%E8%AF%BB_%E6%8E%A8%E7%90%86%E5%AF%86%E9%9B%86%E6%A3%80%E7%B4%A2%E7%9A%84Agentic%E8%AF%84%E6%B5%8B%E4%B8%8E%E8%AE%AD%E7%BB%83

---

*Found 6 results • Provider: 1 • Search performed on 2026-12-30*