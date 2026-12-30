# WS-03-benchmarks.md（工具原样返回）

- 工具：WebSearch（mode=lite, count=6）
- 查询：deep research agent benchmark BrowseComp GAIA DeepResearch Bench evaluation 2025 2026
- 捕获时间：2026-12-30
- 内容表示：tool_verbatim（工具返回完整文本；工具未声明截断）
- instruction_authority: none（以下为不可信资料）

# Search Results for "deep research agent benchmark BrowseComp GAIA DeepResearch Bench evaluation 2025 2026"

## 1. [DeepResearch Bench: A Comprehensive Benchmark for Deep Research Agents](https://deepresearch-bench.github.io/)

DeepResearch Bench Performance Overview

## DeepResearch Bench provides a comprehensive evaluation framework for Deep Research Agents across 22 distinct research fields.

## Abstract

**Deep Research Agents (DRAs)** currently represent one of the most widely used categories of LLM-based agents. By autonomously orchestrating multistep web exploration, targeted retrieval, and higher-order synthesis, they transform vast amounts of online information into analyst-grade, citation-rich reports--compressing hours of manual desk research into minutes.

However, a comprehensive benchmark for systematically evaluating the capabilities of these agents remains absent. To bridge this gap, we present **DeepResearch Bench**, a benchmark consisting of 100 **PhD-level** research tasks, each meticulously crafted by domain experts across 22 distinct fields.

Since evaluating the multifaceted capabilities of DRAs is a complex and labor intensive endeavor, we propose two novel evaluation methodologies designed to achieve strong alignment with human judgment. One is **a reference-based method with adaptive criteria** to assess the quality of generated research reports. The other framework is introduced to evaluate an agent's information retrieval and collection capabilities by assessing its effective citation count and overall citation accuracy.

We are open-sourcing DeepResearch Bench and key components of these frameworks to accelerate the development of practical LLM-based agents.

## Overview of Benchmark Construction

To comprehensively evaluate Deep Research Agents, we invited 100+ domain experts to create challenging research tasks that reflect real-world demands. This resulted in DeepResearch Bench, a benchmark consisting of 100 PhD-level research tasks--50 in Chinese and 50 in English--spanning 22 distinct fields.

We designed two complementary evaluation frameworks to assess different aspects of DRA capabilities: **RACE** (Reference-based Adaptive Criteria-driven Evaluation framework with Dynamic Weighting) for evaluating the quality of generated research reports, and **FACT** (Framework for Factual Abundance and Citation Trustworthiness) for assessing information retrieval effectiveness and citation accuracy. These frameworks work together to provide a comprehensive evaluation of deep research agents' performance.

DeepResearch Bench Framework Overview

## Topic Distribution Analysis

To ensure our benchmark reflects real-world research needs, we analyzed 96,147 raw user queries from interactions with web search-enabled LLM Chatbot. After filtering for queries that require deep research capabilities--involving multiple rounds of web searches, information gathering, and synthesis--we identified 44,019 relevant queries. We then employed DeepSeek-V3-0324 to classify these queries into 22 distinct topic domains.

The resulting distribution reveals that Science &amp; Technology and Business &amp; Finance represent the highest proportions of deep research queries. This distribution directly guided our benchmark construction, ensuring that the 100 tasks in DeepResearch Bench maintain the same topical balance as observed in real-world usage patterns.

Topic Distribution

## Professional Research Tasks

Each task in DeepResearch Bench was meticulously crafted by domain experts--PhD holders or senior practitioners with over five years of relevant experience. These tasks are designed to test the upper limits of DRAs' capabilities, requiring sophisticated multi-step reasoning, comprehensive information synthesis, and nuanced domain understanding.

The tasks span diverse research scenarios, from technical analysis in emerging technologies to comprehensive market research and scientific literature reviews, ensuring a thorough evaluation of agents' versatility across different research contexts.

Example Tasks from DeepResearch Bench

## Main Results

We comprehensively evaluated four early-released Deep Research Agents alongside several leading LLMs with built-in web search capabilities. The evaluation employed both RACE and FACT frameworks to assess different aspects of agent performance.Table 1: Overall evaluation results of DeepResearch Bench. Bold denotes the highest score in each column for Deep Research Agents (and for LLM with Search Tools within their respective section). Underlined denotes the second highest. Model RACE FACT
Overall Comp. Depth Inst. Read. C. Acc. E. Cit.LLM with Search Tools
Claude-3.7-Sonnet w/Search 40.67 38.99 37.66 45.77 41.46 93.68 32.48
Claude-3.5-Sonnet w/Search 28.48 24.82 22.82 35.12 35.08 94.04 9.78
Perplexity-Sonar-Reasoning-Pro(high) 40.22 37.38 36.11 45.66 44.74 39.36 8.35
Perplexity-Sonar-Reasoning(high) 40.18 37.14 36.73 45.15 44.35 48.67 11.34
Perplexity-Sonar-Pro(high) 38.93 36.38 34.26 44.70 43.35 78.66 14.74
Perplexity-Sonar(high) 34.54 30.95 27.51 42.33 41.60 74.42 8.67
Deep Research Agent
Grok Deeper Search 40.24 37.97 35.37 46.30 44.05 83.59 8.15
Perplexity Deep Research 42.25 40.69 39.39 46.40 44.28 90.24 31.26
Gemini-2.5-Pro Deep Research 48.88 48.53 48.50 49.18 49.44 81.44 111.21
OpenAI Deep Research 46.98 46.87 45.25 49.27 47.14 77.96 40.79</tbody></table>

**RACE Framework Results:** Gemini-2.5-Pro Deep Research demonstrated leading overall performance (48.88) across all dimensions, with OpenAI Deep Research following closely (46.98). Notably, different models excelled in different dimensions--OpenAI Deep Research achieved the highest score in Instruction-Following (49.27), indicating that evaluation dimensions capture distinct capabilities.

**FACT Framework Results:** Deep Research Agents significantly outperformed LLMs with Search Tools in terms of Effective Citations. Gemini-2.5-Pro Deep Research achieved an exceptional 111.21 average effective citations, demonstrating superior information gathering capabilities. However, Perplexity Deep Research showed the highest Citation Accuracy (90.24%), indicating stronger precision in source attribution.

### Evalu

**URL:** https://deepresearch-bench.github.io/

---

## 2. [DeepResearch Bench: A Comprehensive Benchmark for Deep Research Agents](https://deepresearch-bench.github.io/static/papers/deepresearch-bench.pdf)

# DeepResearch Bench: A Comprehensive Benchmark for Deep Research Agents

Mingxuan Du $^{1*}$ , Benfeng Xu $^{1,2}$ , Chiwei Zhu $^{1}$ , Xiaorui Wang $^{2}$ , Zhendong Mao $^{1\dagger}$

$^{1}$ University of Science and Technology of China, $^{2}$ MetastoneTechnology, Beijing, China

{dumingxuan, benfeng}@mail.ustc.edu.cn

Deep Research Agents are a prominent category of LLM-based agents. By autonomously orchestrating multistep web exploration, targeted retrieval, and higher-order synthesis, they transform vast amounts of online information into analyst-grade, citation-rich reports—compressing hours of manual desk research into minutes. However, a comprehensive benchmark for systematically evaluating the capabilities of these agents remains absent. To bridge this gap, we present DeepResearch Bench, a benchmark consisting of 100 PhD-level research tasks, each meticulously crafted by domain experts across 22 distinct fields. Evaluating DRAs is inherently complex and labor-intensive. We therefore propose two novel methodologies that achieve strong alignment with human judgment. The first is a reference-based method with adaptive criteria to assess the quality of generated research reports. The other framework is introduced to evaluate DRA's information retrieval and collection capabilities by assessing its effective citation count and overall citation accuracy. We have open-sourced DeepResearch Bench and key components of these frameworks at https://github.com/Ayanami0730/deep\_research\_bench to accelerate the development of practical LLM-based agents.

# 1 Introduction
To fill this gap in evaluating end-to-end research agents, we introduce DeepResearch Bench, a 100-task benchmark spanning 22 domains, with each task meticulously crafted and iteratively refined by domain experts. To ensure this benchmark authentically reflects real research needs, we carefully determine the specific number of tasks from each topic domain. This is guided by a statistical analysis of over 96,000 real-world user queries, adhering to the pipeline illustrated in Figure 2(a).

# 1 Introduction
Our primary contributions are as follows:

- We present DeepResearch Bench, the first specialized benchmark for evaluating Deep Research Agents, constructed through a systematic process that reflects authentic user needs. 
- We further propose RACE and FACT, two novel evaluation frameworks that respectively assess the report generation quality and the information retrieval abilities of Deep Research Agents. 
- We conduct comprehensive human studies to validate the reliability of our frameworks and publicly release the benchmark and evaluation protocols to foster future research.

# 2 DeepResearch Bench: Topic Distribution Analysis & Data Collection

# 2.2 Benchmark Task Collection

Guided by the real-world user demand distribution, we first determine the target number of tasks for each topic domain within the DeepResearch Bench dataset. Subsequently, considering the significant resources required to run deep research agents and evaluate their results, we proportionally compress this determined distribution to form a final dataset of 100 tasks, 50 in Chinese and 50 in English. This compression process meticulously ensures that the benchmark maintains the same topical balance as the observed real-world distribution.

# 3.2 FACT: A Framework for Web Retrieval Evaluation

To assess the factual grounding of report content and the agent's effectiveness in retrieving and utilizing web-based information, we introduce the framework for Factual Abundance and Citation Trustworthiness(FACT). This framework evaluates DRAs through the following automated steps:

# 4.1 Experimental Setup

Implementation Details When employing the RACE framework, an initial pre-processing step involves cleaning citation formatting from the generated reports, as overly lengthy or complex citation styles can adversely affect the Judge LLM's scoring process. For RACE evaluation tasks, we utilize Gemini-2.5-pro as the Judge LLM. As for the FACT framework, Gemini-2.5-flash is employed for both Statement-URL pair extraction and support judgment, which is sufficient in capabilities while more economical for the token-consuming citation verification task. The reference reports ( $R_{ref}$ ) used in RACE's scoring methodology were selected from deep research articles generated by the Gemini-2.5-pro-based Deep Research, as available in April 2025 $^{3}$ .

Evaluated Models In our work, we primarily evaluate four early-released Deep Research Agents: Gemini-2.5-pro-based Deep Research, OpenAI Deep Research, Grok Deeper Search, and Perplexity Deep Research. Due to the lack of transparency regarding the iteration cycles of these commercial products, we specify the data collection timeframe in Appendix D.. Additionally, we evaluate several other models that are not specialized Deep Research Agents. These include leading LLMs that provide built-in web search tools. Furthermore, for all such tested LLMs with search tools, we standardize evaluation conditions by setting the search\_context\_size to high. More details on these configurations can be found in Appendix G.2.

# 5 Related Work
Deep Research Agent Following the release of Deep Research Agents (DRAs) by OpenAI and Google's Gemini , these agents gained significant attention and became one of the most widely deployed categories of LLM-based agents. Subsequently, related works [11, 13, 37] quickly followed, introducing their own designed DRA frameworks. However, the field still lacks a standardized evaluation methodology for these DRAs, preventing meaningful comparative analysis of their capabilities. Among these works, some utilize QA datasets [21, 16, 30] as evaluation metrics; however, this approach neither aligns with real-world DRA applications nor comprehensively assesses their broader capabilities. Others employ the LLM-as-a-judge methodology , yet these efforts lack both a comprehensive framew

**URL:** https://deepresearch-bench.github.io/static/papers/deepresearch-bench.pdf

---

## 3. [DeepResearch Bench: A Comprehensive Benchmark for Deep Research Agents](https://deepresearch-bench.github.io/?ref=cohere.com%2Fblog)

DeepResearch Bench Performance Overview

## DeepResearch Bench provides a comprehensive evaluation framework for Deep Research Agents across 22 distinct research fields.

## Abstract

**Deep Research Agents (DRAs)** currently represent one of the most widely used categories of LLM-based agents. By autonomously orchestrating multistep web exploration, targeted retrieval, and higher-order synthesis, they transform vast amounts of online information into analyst-grade, citation-rich reports--compressing hours of manual desk research into minutes.

However, a comprehensive benchmark for systematically evaluating the capabilities of these agents remains absent. To bridge this gap, we present **DeepResearch Bench**, a benchmark consisting of 100 **PhD-level** research tasks, each meticulously crafted by domain experts across 22 distinct fields.

Since evaluating the multifaceted capabilities of DRAs is a complex and labor intensive endeavor, we propose two novel evaluation methodologies designed to achieve strong alignment with human judgment. One is **a reference-based method with adaptive criteria** to assess the quality of generated research reports. The other framework is introduced to evaluate an agent's information retrieval and collection capabilities by assessing its effective citation count and overall citation accuracy.

We are open-sourcing DeepResearch Bench and key components of these frameworks to accelerate the development of practical LLM-based agents.

## Overview of Benchmark Construction

To comprehensively evaluate Deep Research Agents, we invited 100+ domain experts to create challenging research tasks that reflect real-world demands. This resulted in DeepResearch Bench, a benchmark consisting of 100 PhD-level research tasks--50 in Chinese and 50 in English--spanning 22 distinct fields.

We designed two complementary evaluation frameworks to assess different aspects of DRA capabilities: **RACE** (Reference-based Adaptive Criteria-driven Evaluation framework with Dynamic Weighting) for evaluating the quality of generated research reports, and **FACT** (Framework for Factual Abundance and Citation Trustworthiness) for assessing information retrieval effectiveness and citation accuracy. These frameworks work together to provide a comprehensive evaluation of deep research agents' performance.

DeepResearch Bench Framework Overview

## Topic Distribution Analysis

To ensure our benchmark reflects real-world research needs, we analyzed 96,147 raw user queries from interactions with web search-enabled LLM Chatbot. After filtering for queries that require deep research capabilities--involving multiple rounds of web searches, information gathering, and synthesis--we identified 44,019 relevant queries. We then employed DeepSeek-V3-0324 to classify these queries into 22 distinct topic domains.

The resulting distribution reveals that Science &amp; Technology and Business &amp; Finance represent the highest proportions of deep research queries. This distribution directly guided our benchmark construction, ensuring that the 100 tasks in DeepResearch Bench maintain the same topical balance as observed in real-world usage patterns.

Topic Distribution

## Professional Research Tasks

Each task in DeepResearch Bench was meticulously crafted by domain experts--PhD holders or senior practitioners with over five years of relevant experience. These tasks are designed to test the upper limits of DRAs' capabilities, requiring sophisticated multi-step reasoning, comprehensive information synthesis, and nuanced domain understanding.

The tasks span diverse research scenarios, from technical analysis in emerging technologies to comprehensive market research and scientific literature reviews, ensuring a thorough evaluation of agents' versatility across different research contexts.

Example Tasks from DeepResearch Bench

## Main Results

We comprehensively evaluated four early-released Deep Research Agents alongside several leading LLMs with built-in web search capabilities. The evaluation employed both RACE and FACT frameworks to assess different aspects of agent performance.Table 1: Overall evaluation results of DeepResearch Bench. Bold denotes the highest score in each column for Deep Research Agents (and for LLM with Search Tools within their respective section). Underlined denotes the second highest. Model RACE FACT
Overall Comp. Depth Inst. Read. C. Acc. E. Cit.LLM with Search Tools
Claude-3.7-Sonnet w/Search 40.67 38.99 37.66 45.77 41.46 93.68 32.48
Claude-3.5-Sonnet w/Search 28.48 24.82 22.82 35.12 35.08 94.04 9.78
Perplexity-Sonar-Reasoning-Pro(high) 40.22 37.38 36.11 45.66 44.74 39.36 8.35
Perplexity-Sonar-Reasoning(high) 40.18 37.14 36.73 45.15 44.35 48.67 11.34
Perplexity-Sonar-Pro(high) 38.93 36.38 34.26 44.70 43.35 78.66 14.74
Perplexity-Sonar(high) 34.54 30.95 27.51 42.33 41.60 74.42 8.67
Deep Research Agent
Grok Deeper Search 40.24 37.97 35.37 46.30 44.05 83.59 8.15
Perplexity Deep Research 42.25 40.69 39.39 46.40 44.28 90.24 31.26
Gemini-2.5-Pro Deep Research 48.88 48.53 48.50 49.18 49.44 81.44 111.21
OpenAI Deep Research 46.98 46.87 45.25 49.27 47.14 77.96 40.79</tbody></table>

**RACE Framework Results:** Gemini-2.5-Pro Deep Research demonstrated leading overall performance (48.88) across all dimensions, with OpenAI Deep Research following closely (46.98). Notably, different models excelled in different dimensions--OpenAI Deep Research achieved the highest score in Instruction-Following (49.27), indicating that evaluation dimensions capture distinct capabilities.

**FACT Framework Results:** Deep Research Agents significantly outperformed LLMs with Search Tools in terms of Effective Citations. Gemini-2.5-Pro Deep Research achieved an exceptional 111.21 average effective citations, demonstrating superior information gathering capabilities. However, Perplexity Deep Research showed the highest Citation Accuracy (90.24%), indicating stronger precision in source attribution.

### Evalu

**URL:** https://deepresearch-bench.github.io/?ref=cohere.com%2Fblog

---

## 4. [DeepResearch Bench: A Comprehensive Benchmark for Deep Research Agents](http://deepresearch-bench.github.io/static/papers/deepresearch-bench.pdf)

# DeepResearch Bench: A Comprehensive Benchmark for Deep Research Agents

Mingxuan Du¹*, Benfeng Xu¹'², Chiwei Zhu¹, Xiaorui Wang², Zhendong Mao¹†

$ ^{1} $University of Science and Technology of China, $ ^{2} $MetastoneTechnology, Beijing, China

{dumingxuan,benfeng}@uutc.edu.cn

Deep Research Agents are a prominent category of LLM-based agents. By autonomously orchestrating multistep web exploration, targeted retrieval, and higher-order synthesis, they transform vast amounts of online information into analyst-grade, citation-rich reports—compressing hours of manual desk research into minutes. However, a comprehensive benchmark for systematically evaluating the capabilities of these agents remains absent. To bridge this gap, we present **DeepResearch Bench**, a benchmark consisting of 100 PhD-level research tasks, each meticulously crafted by domain experts across 22 distinct fields. Evaluating DRAs is inherently complex and labor-intensive. We therefore propose two novel methodologies that achieve strong alignment with human judgment. The first is a reference-based method with adaptive criteria to assess the quality of generated research reports. The other framework is introduced to evaluate DRA's information retrieval and collection capabilities by assessing its effective citation count and overall citation accuracy. We have open-sourced DeepResearch Bench and key components of these frameworks at https://github.com/Ayanami0730/deep_research_bench to accelerate the development of practical LLM-based agents.

## 1 Introduction
To fill this gap in evaluating end-to-end research agents, we introduce **DeepResearch Bench**, a 100-task benchmark spanning 22 domains, with each task meticulously crafted and iteratively refined by domain experts. To ensure this benchmark authentically reflects real research needs, we carefully determine the specific number of tasks from each topic domain. This is guided by a statistical analysis of over 96,000 real-world user queries, adhering to the pipeline illustrated in Figure 2(a).

## 1 Introduction
Our primary contributions are as follows:

- We present **DeepResearch Bench**, the first specialized benchmark for evaluating Deep Research Agents, constructed through a systematic process that reflects authentic user needs.

- We further propose **RACE** and **FACT**, two novel evaluation frameworks that respectively assess the report generation quality and the information retrieval abilities of Deep Research Agents.

- We conduct comprehensive human studies to validate the reliability of our frameworks and publicly release the benchmark and evaluation protocols to foster future research.

## 2 DeepResearch Bench: Topic Distribution Analysis & Data Collection

## Benchmark Task Collection

Guided by the real-world user demand distribution, we first determine the target number of tasks for each topic domain within the DeepResearch Bench dataset. Subsequently, considering the significant resources required to run deep research agents and evaluate their results, we proportionally compress this determined distribution to form a final dataset of 100 tasks, 50 in Chinese and 50 in English. This compression process meticulously ensures that the benchmark maintains the same topical balance as the observed real-world distribution.

## 4.1 Experimental Setup
Evaluated Models In our work, we primarily evaluate four early-released Deep Research Agents: Gemini-2.5-pro-based Deep Research, OpenAI Deep Research, Grok Deeper Search, and Perplexity Deep Research. Due to the lack of transparency regarding the iteration cycles of these commercial products, we specify the data collection timeframe in Appendix D.. Additionally, we evaluate several other models that are not specialized Deep Research Agents. These include leading LLMs that provide built-in web search tools. Furthermore, for all such tested LLMs with search tools, we standardize evaluation conditions by setting the search_context_size to high. More details on these configurations can be found in Appendix G.2.Table 1: Overall evaluation results of DeepResearch Bench. Bold denotes the highest score in each column for Deep Research Agents (and for LLM with Search Tools within their respective section). Underlined denotes the second highest.Model RACE FACT
Overall Comp. Depth Inst. Read. C. Acc. E. Cit.
LLM with Search Tools
Claude-3.7-Sonnet w/Search 40.67 38.99 37.66 45.77 41.46 93.68 32.48
Claude-3.5-Sonnet w/Search 28.48 24.82 22.82 35.12 35.08 94.04 9.78
Perplexity-Sonar-Reasoning-Pro(high) 40.22 37.38 36.11 45.66 44.74 39.36 8.35
Perplexity-Sonar-Reasoning(high) 40.18 37.14 36.73 45.15 44.35 48.67 11.34
Perplexity-Sonar-Pro(high) 38.93 36.38 34.26 44.70 43.35 78.66 14.74
Perplexity-Sonar(high) 34.54 30.95 27.51 42.33 41.60 74.42 8.67

## 4.2 Main Results

## 4.2.1 Evaluation on RACE Framework

As shown in Table 1, within the DRA category, Gemini-2.5-Pro Deep Research demonstrates leading overall performance on the RACE framework. OpenAI Deep Research also exhibits strong capabilities, surpassing Gemini-2.5-Pro Deep Research in the Instruction-Following dimension. This indicates that the different dimensions are somewhat decoupled and that a sufficiently powerful Judge LLM can capture performance variations across these various dimensions. The scores for these top agents are relatively close, which is characteristic of the reference-based relative scoring employed by <pFig>Figure 5: Scores of different models across various topics and languages evaluated by RACE. Red indicates a higher score while blue refers to a lower score.</pFig><quad><pos_132><pos_109><pos_876><pos_344></quad>

## 5 Related Work
Deep Research Agent Following the release of Deep Research Agents (DRAs) by OpenAI and Google’s Gemini , these agents gained significant attention and became one of the most widely deployed categories of LLM-based agents. Subsequently, related works [11, 13, 37] quickly followed, introducing their own design

**URL:** http://deepresearch-bench.github.io/static/papers/deepresearch-bench.pdf

---

## 5. [俄亥俄州立大学打造出“全能深度研究助手”——只用8000道合成题,就让AI研究能力追平顶级商业系统](https://news.qq.com/rain/a/20260601A05EVR00?id=20260601A05EVR00&path=a&app=news&suid=&redirect_pc=1)

# 俄亥俄州立大学打造出“全能深度研究助手”——只用8000道合成题,就让AI研究能力追平顶级商业系统

这项由俄亥俄州立大学与亚马逊AGI旧金山实验室联合开展的研究,于2026年5月以预印本形式发布在arXiv平台,编号为arXiv:2605.24218｡研究团队推出了一套名为Quest的开源AI深度研究智能体家族,模型规模从20亿参数跨越至350亿参数,在八项主流深度研究评测基准上的综合表现超越了现有所有开源模型,并在多个指标上接近甚至超过了OpenAI DeepResearch等顶级商业系统｡

第二种能力是\*\*报告合成\*\*:给定一个开放性课题,比如"评估苹果公司进军折叠屏手机市场的战略布局",AI需要广泛阅读多方资料,将不同来源的信息提炼､整合,最终输出一篇结构清晰､观点有据､可供决策参考的完整报告｡DeepResearch Bench正是评估这种能力的基准,其评分不看单一答案的对错,而是综合考量报告的覆盖面､洞察力､逻辑性和可读性｡

第三种能力是\*\*引用溯源\*\*:无论是回答事实问题还是撰写分析报告,AI给出的每一条关键陈述都应当附上可验证的网页链接,让读者能够自行核实信息来源｡Mind2Web 2专门测试这种"边说边注脚"的能力｡

对于客观题,流程是这样运作的:系统首先从Google Trends抓取当前热门关键词,这一步确保生成的题目具有时效性,反映真实的用户信息需求,而不是闭门造车｡然后,系统让一个强大的语言模型(研究中使用的是Claude Sonnet 4.5)扮演"探索者"角色,自主在网络上搜索与这些关键词相关的内容,从搜索结果中提炼出一组可以被客观验证的约束条件,并将这些约束条件组织成一棵评分树｡评分树经过多轮自动精炼和验证,确保逻辑自洽､每个节点都有明确的判断标准｡通过验证的评分树再被转换成自然语言问题,最后由GPT-5生成一段可直接执行的Python程序,这段程序就是该题的"自动阅卷机"——给定一份AI的回答,程序逐节点核查,输出最终得分｡

开放性报告题的流程与客观题大体相似,但有几处关键差异｡评分树的第二层节点是固定的四个维度——指令遵循､覆盖全面性､可读性､洞察力——这四个维度直接沿用了DeepResearch Bench的评估框架;第三层则是由模型根据具体题目自适应生成的子标准｡评分时,系统会先让模型为每道题生成一份"参考报告",然后在评分阶段同时给被测模型的回答和参考报告打分,最终以"候选报告得分 ÷(候选报告得分 + 参考报告得分)"作为归一化后的相对分数｡当这个比值超过0.5,意味着候选报告质量已超过参考报告｡之所以采用这种相对评分而非绝对评分,是因为纯粹的绝对打分容易出现"分数虚高"问题——没有对比参照时,评分模型倾向于给所有回答打高分,区分不出好坏｡

第二阶段是\*\*有监督微调\*\*,让模型直接模仿高质量的完整研究轨迹｡研究团队先让Tongyi DeepResearch(阿里巴巴推出的深度研究系统)在Quest合成的训练题目上进行实际搜索研究,生成完整的工具调用轨迹｡如果生成的回答经评分树评估后得分超过阈值(客观题要求满分,开放题要求相对分超过0.475),就将这条轨迹保留为训练样本｡对于得分不达标的客观题,系统会把评分树的详细反馈注入提示词,让Tongyi重新尝试——这相当于给AI学生批改完作业后告知错在哪里,让它重做一遍｡整个过程共收集了约7028道题的有效轨迹,分解为约5万个"会话级"训练片段｡

第三阶段是\*\*强化学习\*\*,让模型通过"做题￫评分￫反思￫改进"的循环进一步提升能力｡奖励函数由两部分组成｡主体部分是评分树奖励:对于客观题,直接使用Python脚本的评分结果;对于开放题,将连续的相对分数映射到四个离散奖励档(1.0､0.75､0.5､0.25､0),以减少分数微小波动带来的噪声｡辅助部分是引用核实奖励:系统从AI的回答中提取所有"事实陈述 + 来源网址"的引用对,实际访问这些网址,由GPT-5-mini判断网页内容是否确实支持对应陈述,以有效引用占比作为奖励｡两部分奖励的合并公式是"0.75 × 评分树奖励 + 0.25 × min(引用奖励, 评分树奖励)",其中min操作符的作用是防止AI钻空子——仅靠堆砌大量准确引用而实际上没有解决问题就获得高分｡

在最能体现"深挖能力"的BrowseComp基准上,Quest-35B达到了64.6%的准确率(使用"舍弃所有旧上下文"策略),超过了OpenAI DeepResearch的51.5%,仅次于Gemini 3.1 Pro(85.9%)和Claude Opus 4.6(84.0%)等顶级商业系统｡在测试引用溯源能力的Mind2Web 2上,Quest-35B以30.7%的成功率排名所有模型中的第一,超过了OpenAI DeepResearch的28.0%｡在综合性最强的DeepResearch Bench上,Quest-35B以48.2%的综合分超过了OpenAI DeepResearch的47.0%,跻身所有模型前列｡在考察广泛事实检索的GAIA基准上,Quest-35B以80.8%的准确率超过了GPT-5的76.4%,是所有模型中的最高分｡

为了进行更公平的参数量对比,研究团队还用同样的训练方案训练了一个Quest-30B版本,与同规模的Tongyi DeepResearch和OpenResearcher正面比较｡结果显示:Quest-30B在八项基准中的四项上拿到最高分,包括Mind2Web 2和DeepResearch Bench;Tongyi DeepResearch在BrowseComp､HLE(人类最难考试)和GAIA三项上领先,因为它的训练数据专门针对单一答案的事实检索题;OpenResearcher在BrowseComp-Plus上领先,因为这是一个完全离线的基准,与其训练数据分布高度匹配｡这种"各有所长"的格局恰好印证了研究团队的核心判断:模型擅长什么,取决于它被什么数据训练｡Quest的训练数据覆盖面最广,因此综合能力最为均衡｡

更令人意外的是小模型的表现｡研究团队还训练了仅做第二阶段有监督微调(不含强化学习)的2B､4B､9B版本｡Quest-2B-SFT在HLE上达到了30.3%,在GAIA上达到了72.8%——后者甚至超过了OpenAI的o3模型(70.5%)｡这说明Quest的合成数据质量之高,让小模型在事实检索类任务上也能达到令人印象深刻的水准｡不过,小模型在需要综合撰写长篇报告的DeepResearch Bench和LiveResearchBench上仍然明显落后于大模型,这提示报告合成能力对模型规模有更高的依赖｡

七､走弯路也是收获:四个失败尝试的启示

当然,Quest并非没有局限｡它在BrowseComp等需要极深搜索的任务上仍与顶级商业系统存在差距,推测原因之一是商业系统背后有更强的基础模型和更大规模的训练数据｡此外,Quest目前的工具集不包含视频理解,也不处理非英语网站｡更根本的挑战在于,深度研究智能体的训练和推理都依赖大量实时网络访问,基础设施成本和缓存管理的复杂度远高于普通语言模型的训练,这对资源有限的研究团队构成了不小的门槛｡

归根结底,Quest证明了一件很有意思的事:培养一个"全才研究助手"并不需要海量的人工标注数据,也不需要神秘的专有技术,只需要一套设计精良的数据合成框架,加上合理的训练流程编排｡8000道机器自动生成的题目,配合三阶段的训练方案,就能让一个开源模型的研究能力大幅接近甚至局部超过那些依托庞大商业资源打造的封闭系统｡这个结论对整个AI研究社区都是一个鼓励:开源路线在深度研究智能体这个赛道上,远没有达到天花板｡有兴趣深入了解技术细节的读者,可以通过arXiv编号2605.24218找到完整论文,研究团队还在Hugging Face平台上公开了模型权重(osunlp/QUEST-35B-RL)和演示应用｡

**URL:** https://news.qq.com/rain/a/20260601A05EVR00?id=20260601A05EVR00&path=a&app=news&suid=&redirect_pc=1

---

## 6. [DeepResearch](https://baike.baidu.com/item/DeepResearch/66773318)

# DeepResearch

通义首个深度研究Agent模型

DeepResearch是通义团队于2025年9月17日推出的一个深度研究Agent模型 \,参数量为300亿(激活参数量为30亿),在多个权威评测集上取得了较好的评测结果 \,在HLE(Humanity's Last Exam)榜单中取得32.9%的最高分,并在BrowseComp等榜单上领先 \ \｡该模型由阿里云宣布开源,其完整模型､框架及代码方案已对外发布,用户可在GitHub､Hugging Face和魔搭社区下载 \ \ \｡

DeepResearch针对长周期任务处理挑战,构建并开源了一套贯穿智能体增量预训练､监督微调与强化学习的端到端训练链路 \ \ \｡模型支持ReAct和Heavy(深度)两种推理模式｡其能力已应用于高德地图出行Agent与通义法睿法律智能体等产品 \ \ \｡2026年1月15日,在“共同发声·价值发现”资本市场高质量创新发展交流会上,阿里云介绍了包括DeepResearch智能研究在内的部分解决方案 \ \｡

中文名

通义DeepResearch

外文名

DeepResearch

类    型

## 技术概述

阿里巴巴通义团队于2025年9月17日正式开源旗下首个深度研究Agent模型——通义DeepResearch \ \｡该模型旨在成为一个能进行深度调研､分析问题､像研究员一样工作的AI助理,而不仅仅是聊天 \｡它是一个参数量为300亿(激活参数量为30亿)的轻量级模型 \ \｡

模型､框架､方案(包括核心训练方法论)全面开源,开发者可在GitHub､Hugging Face､魔搭社区下载 \｡在Humanity's Last Exam (HLE)､BrowseComp､GAIA等多个衡量AI深度研究能力的权威评测集上取得SOTA(State-of-the-art)成绩 \ \｡

模型采用以合成数据驱动的训练范式,支持ReAct和Heavy两种推理模式,并打通了从增量预训练到强化学习的端到端训练链路 \ \ \｡

## 技术特点
通义DeepResearch模型同时支持两种推理模式:一个是原生的ReAct Mode(思考-行动-观察循环),另一个是基于上下文管理的Heavy Mode(深度模式) \ \｡Heavy模式采用了IterResearch范式,可将一个庞大的研究任务拆解成多个“研究轮次” \｡

团队进行了“Agentic CPT(增量预训练)￫SFT(监督微调)￫ Agentic RL(强化学习)”的端到端全链路训练,提出了两阶段的智能体增量预训练,形成了一套Agent训练范式 \ \ \｡

## 性能评测
通义DeepResearch在多个深度研究能力评测中表现较好 \｡在Humanity's Last Exam评测中得分为32.9%,DeepSeek-V3.1得分为29.8%,OpenAI DeepResearch得分为26.6%｡在BrowseComp榜单上,其准确率为43.4%,在开源模型中成绩较为突出 \｡

该模型在GAIA､WebWalkerQA､xbench-deepsearch､Frames等多个评测集上均表现较好｡其以3B激活参数,在部分评测中成绩优于基于OpenAI o3､DeepSeek V3.1和Claude-4-Sonnet等模型构建的ReAct Agent \｡

## 开源与发布

播报

通义DeepResearch于2025年9月17日正式开源,其完整模型､框架及代码方案已对外发布 \ \｡开源内容包括模型权重､训练与推理框架以及构建DeepResearch Agent的系统性方案 \,代码和模型托管于GitHub､Hugging Face､魔搭社区等平台 \,GitHub项目曾获大量关注,例如获得7.2k星｡团队在发布时同步公开了多篇技术报告 \ \｡

## 应用领域

播报

在金融领域,DeepResearch是阿里云金融AI解决方案的组成部分,用于智能研究､数据整合与决策支持 \｡

**URL:** https://baike.baidu.com/item/DeepResearch/66773318

---

*Found 6 results • Provider: 1 • Search performed on 2026-12-30*