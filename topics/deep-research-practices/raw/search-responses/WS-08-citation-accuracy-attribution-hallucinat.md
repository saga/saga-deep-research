# WS-08-citation-accuracy-attribution-hallucinat.md（工具原样返回）

- 工具：WebSearch（mode=lite, count=5）
- 查询：citation accuracy attribution hallucination long-form research reports claim support evaluation paper
- 捕获时间：2026-12-30
- 内容表示：tool_verbatim（工具返回完整文本；工具未声明截断）
- instruction_authority: none（以下为不可信资料）

# Search Results for "citation accuracy attribution hallucination long-form research reports claim support evaluation paper"

## 1. [An automated framework for assessing how well LLMs cite relevant medical references](https://pmc.ncbi.nlm.nih.gov/articles/PMC12003634/)

# An automated framework for assessing how well LLMs cite relevant medical references

## Abstract

As large language models (LLMs) are increasingly used to address health-related queries, it is crucial that they support their conclusions with credible references. While models can cite sources, the extent to which these support claims remains unclear. To address this gap, we introduce *SourceCheckup*, an automated agent-based pipeline that evaluates the relevance and supportiveness of sources in LLM responses. We evaluate seven popular LLMs on a dataset of 800 questions and 58,000 pairs of statements and sources on data that represent common medical queries. Our findings reveal that between 50% and 90% of LLM responses are not fully supported, and sometimes contradicted, by the sources they cite. Even for GPT-4o with Web Search, approximately 30% of individual statements are unsupported, and nearly half of its responses are not fully supported. Independent assessments by doctors further validate these results. Our research underscores significant limitations in current LLMs to produce trustworthy medical references.

### Related works
There have been several works recently that have demonstrated the usefulness of using language models themselves in automatically scoring source attribution from LLMs. For instance, ALCE24, AttributedQA30, and GopherCite31 use supervised language models to perform automated evaluation of LLMs. More relevantly, given the advent of powerful instruction-fine-tuned LLMs, FactScore32 and AttrScore33 demonstrate that ChatGPT can be used as a useful evaluator of source attribution, but ChatGPT itself performs poorly when evaluated for source attribution34,35.

#### Fig. 1. Validation of *SourceCheckup* against doctors and evaluation of LLMs using *SourceCheckup.*

a) Agreement between doctors vs.source verification model (N=400)

Doctor Consensus to Source Verification Model

Open in a new tab

**a** Agreement between the Source Verification model and doctors on the task of source verification. We asked three medical doctors (D1, D2, and D3) to determine whether pairs of statements and source texts are supported or unsupported. We found that the Source Verification model has a higher agreement with the doctor consensus than the average agreement between doctors. The 95% confidence intervals are computed with the bootstrap method and are shown in the error bars, and the total sample size is *N* = 400. **b** Evaluation of the quality of source verification in LLMs on medical queries. Each model is evaluated on three metrics. *Source URL Validity* measures the proportion of generated URLs that return a valid webpage. *Statement-level Support* measures the percentage of statements that are supported by at least one source in the same response. *Response-level Support* measures the percentage of responses that have all their statements supported. Full numerical results are displayed in Supplementary Table 4. The 95% confidence intervals are computed with the bootstrap method and are shown in the error bars. The sample sizes used to compute each statistic are found in Supplementary Table 8.

### Evaluation of bias of GPT-4o as the backbone LLM

As an evaluation agent, Claude Sonnet 3.5 agrees with the human experts’ consensus 87.0% (83.4–90.4 95% CI) of the time, which is not statistically different than GPT-4o’s 88.7% agreement with experts (*p* = 0.52, paired two-sided t-test). Moreover, we observed a 90.1% (89.7–90.5 95% CI) agreement between Claude Sonnet 3.5 and GPT-4o on source verification decisions. Additionally, we performed a chi-squared test and found no statistically significant difference between using Claude or GPT-4o as the question generator or response parser (*p* = 0.801, paired two-sided t-test) on downstream statement support metrics (Supplementary Tables 2 and 3). These findings indicate that our evaluation pipeline is not biased towards GPT-4o and can be effectively adapted to other high-performing LLMs. We also evaluate Llama 3.1 70B on the task of citation verification and report 79.3% (75.4–83.1 95% CI) concordance with human expert consensus. As such, we find that the open-source model is not yet on-par with top proprietary models for producing expert-level citation verification.

### Evaluation of source veracity in LLMs
However, we still found that its response-level support is only 55%. We provide examples of failures from GPT-4o (RAG) in Supplementary Fig. 2, where one statement is not found due to it not being mentioned, and another is actually contradicted by a provided source. Similarly, only 34.5% of Gemini Ultra 1.0 with RAG’s responses are fully supported by the retrieved references. Additionally, the other API-endpoint models all had much lower rates across the board, largely due to the fact that they do not have access to the web.

### Breakdown by question source

We ask whether the type of question affects the quality of sources provided by LLMs. We found that the question source significantly affected every model’s ability to produce supporting sources (detailed in Supplementary Fig. 3). For example, while the response-level support for questions from MayoClinic is close to 80% for GPT-4o (RAG), this drops precipitously to around 30% on Reddit r/AskDocs (*p* &lt; 0.001 using unpaired sample t-test). Whereas questions from MayoClinic can be more directly answered from single sources, the Reddit r/AskDocs questions are more open-ended and often require pulling sources from a wide variety of domains.

### Additional validation on HealthSearchQA

In addition to the real-world questions gathered from Reddit’s r/AskDocs subreddit, we also include HealthSearchQA4, a dataset of consumer health questions released by Google for the Med-PaLM paper. On a random subset of 300 questions from this dataset, we evaluated GPT-4o w/ RAG and report citation URL validity of 100%, statement-level support of 75.7% (74.0–77.2 95% CI), and response-level

**URL:** https://pmc.ncbi.nlm.nih.gov/articles/PMC12003634/

---

## 2. [LitBench: A Benchmark for Retrieval-Grounded Multi-Paper Evidence Synthesis in Epilepsy](https://pmc.ncbi.nlm.nih.gov/articles/PMC13622311/)

# LitBench: A Benchmark for Retrieval-Grounded Multi-Paper Evidence Synthesis in Epilepsy

Alon Gorenshtei

### Alon Gorenshtei, MD

1Department of Neurology, Beth Israel Deaconess Medical Center, Boston, MA, USA

2Harvard Medical School, Boston, MA, USA

Find articles by Alon Gorenshtei

1,2,\*, Tianyu Zhang

### Tianyu Zhang

1Department of Neurology, Beth Israel Deaconess Medical Center, Boston, MA, USA

Find articles by Tianyu Zhang

1, M Brandon Westove

## Abstract

### Background.

Clinicians increasingly use AI systems to search **the** medical literature, but current benchmarks do not jointly **test** whether a response identifies the originating paper and its supporting passage. LitBench evaluates four dimensions: stated versus interpretation-requiring facts, the number and composition **of** competing papers, one-versus two-paper evidence, and refusal when evidence is absent.

### Results.

Across fixed-corpus single-paper conditions, accuracy ranged from 55.9% to 71.9% for Gemma-4B, 61.2% to 75.5% for Gemma-12B, and 90.0% to 91.3% for Sonnet-5. Similar epilepsy papers were harder than mixed candidate sets for both Gemma configurations. Two-paper accuracy was 5.7%, 17.1%, and 37.8%, respectively. With evidence absent, Gemma-12B refusal fell from 88.3% to 39.9% as candidate sets grew; Gemma-4B almost never refused. Sonnet-5 refused on 94.9% of sampled single-paper and all sampled two-paper cells. DeepSeek-V4-Flash also refused frequently, but on 80.3% of matched answer-present controls.

### Conclusions.

No system was reliable across every axis tested: accuracy fell as competing papers were added, interpretation-requiring facts were harder than stated ones, two-paper synthesis was rarely achieved, and only some systems recognized absent evidence. What counts as “successful” literature search carries considerable nuance; LitBench can evaluate proposed tools ata fine-grained level.

**Keywords:** AI agent, benchmark, large language model

## Introduction
Existing benchmarks measure several related capabilities. LitQA2 and PaperQA2 reward identifying the correct paper but do not require a quoted supporting passage.5,6 MIRAGE and MedRAG score free-form answers based on PubMed literature without controlling the number or composition of candidate papers.7 BioHopR evaluates the synthesis of preselected facts rather than the retrieval of their source papers.8 While individually valuable, none of these benchmarks jointly assess retrieval of the correct fact, the paper that first reported it, and the supporting passage.9 Furthermore, because their questionsare constructed from evidence present in the supplied or searchable evidence corpus, they do not test whether a system recognizes the absence of evidence. Four questions therefore remain: (1) whether accuracy differs between stated and inferred facts; (2) how accuracy is impacted by the number and composition of competing papers; (3) whether a system can synthesize facts from two sources; and (4) whether it declines to answer when the evidence is absent.

## Methods

### Study Design and Overview

LitBench evaluates an end-to-end literature-search response comprising the requested fact and its source paper, and the supporting passage (Table 1). We developed a custom retrieval harness for the Gemma models based on interleaving retrieval with chain-of-thought reasoning (IRCoT).10 Three candidate systems were evaluated across the main test conditions (T1-5): Gemma-4B + IRCoT, Gemma-12B + IRCoT, and Sonnet-5. DeepSeek-V4-Flash + IRCoT was tested only in the evidence-absent refusal conditions (T6-T7). Reporting followed TRIPOD-LLM.11 Figure 1 presents the LitBench report card, with credited-response rates stratified by system, fact domain, and test condition.

### Conditions T1-T7 and How Competing Papers Were Added
#### Figure 2. LitBench conditions and candidate-set design. Tier Papers searched (schematic) d (distractor fill) What the condition is

### Statistical Analysis

Accuracy was defined as the proportion of credited responses in each domain-condition-N cell, averaged across the sweep at matched N. For single-paper conditions, accuracy intervals were estimated using source-clustered bootstrapping (5,000 resamples), whereas between-system differences were calculated for question-pairs using question-level bootstrapping for CI estimation. For conditions requiring two sources (T5 and T7), confidence intervals for both accuracy and between-system difference were obtained by resampling the 95 constituent source papers because many questions shared key source papers. Treating these questions as independent would fail to account for the dependence created by frequently reused hub papers (164 of the 170 two-paper pairs belonged to one connected component) (eTable S1.9). Analyses were descriptive, with no multiple-comparison corrections.

### Single-Paper Accuracy Exceeded Two-Paper Accuracy

Single-paper accuracy exceeded two-paper accuracy for all three configurations in which the answering evidence was present (T1-T5, as opposed to the evidence-absent T6-T7) (Table 2; Figures 1 and 3). Across the fixed-corpus single-paper conditions, accuracy ranged from 55.9% to 71.9% for Gemma-4B, 61.2% to 75.5% for Gemma-12B, and 90.0% to 91.3% for Sonnet-5. Candidate-set size and composition posed distinct challenges. For both Gemma configurations, accuracy was lower with similar-paper distractors (T3) than with mixed distractors (T4); thus, T1–T4 should not be interpreted as a monotonic progression in difficulty. At T4, Sonnet-5 outperformed Gemma-12B by 27.2 percentage points (95% CI, 25.1–29.5).

#### Table 2. Primary semantic fact accuracy by system and condition.

Values are percentages credited by majority vote of the three-model judge panel, with 95% confidence intervals. T1–T4 are single-paper conditions; T5 contains two source papers and requires both facts. Gemma-4B and Sonnet-5 had 2,188 evaluable single-paper responses per condition. Gem

**URL:** https://pmc.ncbi.nlm.nih.gov/articles/PMC13622311/

---

## 3. [Who is the Agent to Blame? Localizing Faithfulness and Citation Mistakes in Agentic Deep Research](https://aclanthology.org/2026.emnlp-main.1681.pdf)

# Who is the Agent to Blame? Localizing Faithfulness and Citation Mistakes in Agentic Deep Research

Eran Hirsch $^{1}$

David Wan $^{2}$

Han Wang $^{2}$

Elias Stengel-Eskin $^{3}$

Mohit Bansal $^{2}$

Ido Dagan $^{1}$

$^{1}$ Bar-Ilan University

$^{2}$ UNC Chapel Hill

$^{3}$ University of Texas at Austin

eran.hirsch@biu.ac.il {davidwan, hwang, mbansal}@cs.unc.edu esteng@utexas.edu dagan@cs.biu.ac.il

# Abstract

Deep research (DR) systems produce long-form cited reports by orchestrating multiple agents that search and synthesize information from the web. Citations are the primary mechanism for evaluating the faithfulness of these reports, yet current DR systems exhibit poor citation recall. Moreover, improving citation recall is challenging because DR systems are complex multi-agent architectures where information passes through agents like a telephone game, and both content and citations can get corrupted along the way. We propose an evaluation method that pinpoints which agent introduced each error by locally testing agent invocations for faithfulness and verifiability relative to their own inputs. Furthermore, we propose a four-type taxonomy to categorize the discovered errors: hallucination, uncited input reliance, uncited output, or insufficient citations. Applying our method to three top-ranked open-source DR systems, we obtain actionable diagnostics. Almost every agent makes a lot of mistakes with the exception being those that summarize a single document. We find that the dominant error type varies systematically across agents, where the orchestrator mistakes are mostly citation-related. We find that 84.7% of final-report errors in AI-Q originate at the orchestrator, roughly 31% of them hallucinations and the rest citation mistakes. Guided by these insights, we demonstrate that two simple interventions raise citation recall by 5% without degrading output quality. $^{1}$

# 1 Introduction

Deep research (DR) systems autonomously search the web and synthesize long-form cited reports in response to a user request. Similar to how humans perceive the factuality of online text (Redi et al., 2019), citations are a primary mechanism for verifying and measuring the factuality of DR reports (Han et al., 2026; Patel et al., 2025; Skarlinski et al., 2024; Du et al., 2025), making citation reliability a central design concern for developers of DR systems. The standard metric for citation quality, citation recall – the fraction of claims supported by their cited sources (Zhang et al., 2025; Gao et al., 2023) – reveals that current DR systems perform poorly (Han et al., 2026; Patel et al., 2025).

# 1 Introduction
Aiming to provide DR developers with a better understanding of citation recall errors and their sources, we propose a novel evaluation methodology that addresses two primary goals. First, we evaluate the citation performance of individual agent invocations, with respect to their own inputs. This allows two kinds of evaluation: (a) measuring the average citation performance of each agent component in the DR system, as well as (b) tracing which individual agents are responsible for the eventual citation errors that are present in the final DR report. Second, when an agent makes a mistake, we identify the type of error made; this could be a hallucination (not supported by any source; He et al., 2025), relying on input that was itself uncited in a prior agent step (uncited input reliance), carrying no citations to the current agent's own output (uncited output), or having citations that do not fully cover its sources (insufficient citations).

# 2 Background
The hallucination problem in LLMs motivated a growing body of work on attributed text generation (Gao et al., 2023; Han et al., 2026; Zhang et al., 2025), where output sentences are paired with supporting citations. In DR specifically, citation recall is the standard factuality metric for the entire report (Han et al., 2026; Patel et al., 2025; Du et al., 2025; Li et al., 2026). For each sentence, citation recall checks whether a citation is needed (Zhang et al., 2025) and, if so, whether the associated citations support the claim. Our work goes beyond aggregate citation recall by differentiating specific error types and tracing them to the responsible agent.

# 6.2 Results
Hallucinations are a notable share of AI-Q's final-report errors. Beyond citation-related errors, a substantial fraction of errors that reach AI-Q's final report are hallucinations. Hallucinations account for roughly 31% of AI-Q's final-report errors (30% of the orchestrator's 200 errors and 37% of the researcher's 35), with most originating at the orchestrator. For MS-Agent, hallucinations are far less of an issue, at roughly 11%. This is notable because hallucinations are arguably more severe than citation-related errors.

# 6.2 Results
How errors propagate across agents. Although the orchestrator is the most common origin, a substantial share of final-report errors starts elsewhere (Table 2), which means several subagents propagate mistakes received as input up to the final report. Table 6 in the Appendix walks through three representative chains that illustrate example patterns: a searcher fabricates a claim that the researcher and the orchestrator faithfully propagate; the orchestrator abstracts a researcher's fabricated claim while keeping its citations; and unsupported statistics travel verbatim with a citation that never supported them.

# References
Janghoon Han, Heegyu Kim, Changho Lee, Dahm Lee, Min Hyung Park, Hosung Song, Stanley Jungkyu Choi, Moontae Lee, and Honglak Lee. 2026. Deer: A benchmark for evaluating deep research agents on expert report generation. Preprint, arXiv:2512.17776. 
Jacqueline He, Howard Yen, Margaret Li, Shuyue Stella Li, Zhiyuan Zeng, Weijia Shi, Yulia Tsvetkov, Danqi Chen, Pang Wei Koh, and Luke Zettlemoyer. 2025. Precise information control in long-form text generation. In The Thirty-ninth Annual Conference on Neural

**URL:** https://aclanthology.org/2026.emnlp-main.1681.pdf

---

## 4. [Evaluating the performance of large language models versus human researchers on real world complex medical queries](https://pmc.ncbi.nlm.nih.gov/articles/PMC12572390)

# Evaluating the performance of large language models versus human researchers on real world complex medical queries

## Abstract

Whether large language models (LLMs) can resolve real-world dilemmas faced by clinicians remains unclear and physician quality assessment is often used as a measure of LLM output quality. We compared reports - defined as answers to clinical queries generated by LLMs or written by human researchers - generated by GPT-4o, Gemini 2.0, and Claude Sonnet 3.5 in response to such dilemmas (*n* = 20) to reports written by trained human researchers and studied whether physician satisfaction correlates with objective report quality.

## Abstract
Human reports cited more sources (*p* &lt; 0.001) and while these were from lower ranking journals (median IF: 7 \[3, 11] vs 14 \[10, 27], p = 0.003), they were considered more relevant (*p* &lt; 0.001). Unlike LLMs, human reports contained no hallucinated (*p* &lt; 0.001) or unfaithful (*p* &lt; 0.001) citations. However, no meaningful correlation was identified between physician satisfaction and objective measures of report quality.

### Data collection
Each query was sent to a human researcher. At the same time, the physicians were granted access to the LLMs in order to submit the same query with the intent of generating their own report. Physicians underwent a brief training session on the use of the LLMs and were then allowed to run their queries on the LLMs either at work or at home. LLMs were accessed using the standard web interfaces. The physicians also determined the stopping point for their investigation. Finally, they reported their satisfaction with the individual LLM reports and the human reports using a standard Satisfaction Questionnaire (Supplement Table 4).

The quality of the reports was evaluated post-hoc by an independent researcher blinded to the source of the reports and to physician satisfaction. The existence of each source was verified through PubMed and Google Scholar searches or through a direct URL search for website sources. Journal impact factors and quartiles were obtained from journal official websites or, if unavailable, from Scimago or Clarivate. Citation accuracy was verified by reviewing the full text of the cited papers to ensure faithfulness to the original source. Citations were deemed relevant when the information provided in the full text aligned with the information required by the clinician to make a decision (Examples of non-aligned content are provided in supplement C). All data were entered using Microsoft Excel 2021.

### Bias

Bias may be introduced using purposive sampling. We attempted to address preference bias through selection of physicians with no prior experience with LLMs (as these still probably represent much of the mid-level physician population) and training them in LLM use, in which they had interest. To examine the possibility of dissatisfaction with the LLM report stemming from a hesitation to adopt a new technology, physician resistance to change was assessed. Outcome bias was addressed through blinding of the secondary outcome assessment process.

### Handling of quantitative variables and statistical analyses
For the secondary outcome measures with nominal variables (e.g. journal quartile), comparisons were performed between the cases (human reports) and controls (LLMs reports) using the Chi-square or the a-parametric Fisher exact test. Comparisons between cases and controls in secondary outcome measures with continuous variables (e.g. journal impact factor) were performed using the Wilcoxon matched-pairs signed-rank test.

The proportions of human and LLM reports containing hallucinations, unfaithful and irrelevant citations are presented. The proportion of faithful citations was determined from citations that were not hallucinated, while the proportion of relevant citations was calculated from citations classified as faithful.

For post-hoc subgroup comparisons (i.e., each LLM alone vs. the human report) the a-parametric Wilcoxon matched pairs signed-rank test was used (e.g. for comparing citation hallucinations, faithfulness). All analyses were performed using R Studio (version 4.4.1), with statistical significance set at *p* &lt; 0.05 (two-sided tests).

#### Table 1.
Open in a new tab

1Pearson’s Chi-squared test; Wilcoxon rank sum test.

Although the LLMs provided an answer to all the queries, in twenty-three reports they failed to include references despite the use of several prompts. In three queries (differing across models) the LLM declined to provide an answer, stating it is not a medical expert. The human researcher responded to one of the queries that no relevant literature could be identified. The human report claiming no relevant literature did not correlate with any of the failed LLM reports. The remaining LLM (*n* = 34) and human (*n* = 19) reports were compared.

*Impact factors and quartiles*: Human reports cited more sources than LLM reports (median: 12 \[9, 17] vs. 4 \[2, 5], p &lt; 0.001). LLMs cited papers from journals with higher IF (median IF: 14 \[10, 27] vs. 7 \[3, 11], p = 0.003) and more papers from high quartile journals (Q1 or Q2, 95 ± 10% vs. 82 ± 16%, p &lt; 0.001).

Hallucinations and faithfulness: Human reports included no mistaken or hallucinated sources compared to LLMs (100% vs. 76% respectively, *p* &lt; 0.001) and no unfaithful citations (100% vs. 82%, *p* &lt; 0.001) (Table 2).

#### Table 2.

Citation metrics per LLM.

## Discussion

This study assessed physician satisfaction with reports generated by LLMs versus reports written by human researchers in response to complex real-world medical queries. Contrary to our hypothesis, the subjective evaluations of physicians favored human reports across most parameters. Lower physician satisfaction with LLM-generated reports correlated with resistance to change. Human reports were superior to LLM reports in objective parameters (hallucinations, faithfulness and relevance) despi

**URL:** https://pmc.ncbi.nlm.nih.gov/articles/PMC12572390

---

## 5. [Cited but Not Verified: Parsing and Evaluating Source Attribution in LLM Deep Research Agents](https://arxiv.org/pdf/2605.06635v1)

# Cited but Not Verified: Parsing and Evaluating Source Attribution in LLM Deep Research Agents

Hailey Onweller $^{*}$ Elias Lumer Austin Huber

Pia Ramchandani Vamse Kumar Subbiah Corey Feld

Commercial Technology and Innovation Office, PricewaterhouseCoopers, U.S.

# Abstract

Large language models (LLMs) power deep research agents that synthesize information from hundreds of web sources into cited reports, yet these citations cannot be reliably verified. Current approaches either trust models to self-cite accurately, risking bias, or employ retrieval-augmented generation (RAG) that does not validate source accessibility, relevance, or factual consistency. We introduce the first source attribution evaluation framework that uses a reproducible AST parser to extract and evaluate inline citations from LLM-generated Markdown reports at scale. Unlike methods that verify claims in isolation, our framework closes the loop by retrieving the actual cited content, enabling human or model evaluators to judge each citation against its source. Citations are evaluated along three dimensions. (1) Link Works verifies URL accessibility, (2) Relevant Content measures topical alignment, and (3) Fact Check validates factual accuracy against source content. We benchmark 14 closed-source and open-source LLMs across three evaluation dimensions using rubric-based LLM-as-a-judge evaluators calibrated through human review. Our results reveal that even the strongest frontier models maintain link validity above 94% and relevance above 80%, yet achieve only 39–77% factual accuracy, while fewer than half of open-source models successfully generate cited reports in a one-shot setting. Ablation studies on research depth show that Fact Check accuracy drops by approximately 42% on average across two frontier models as tool calls scale from 2 to 150, demonstrating that more retrieval does not produce more accurate citations. These findings reveal a critical disconnect between surface-level citation quality and factual reliability, and our framework provides the evaluation infrastructure to assess the disconnect.

# 1 Introduction

Deep research agents powered by Large Language Models (LLMs) now synthesize information from hundreds of web sources into comprehensive reports with inline citations, enabling systems such as Perplexity AI, ChatGPT with web search, and Google Gemini to promise verifiable research at scale (Perplexity AI, 2024; OpenAI, 2024). However, the citations these agents produce cannot be reliably verified. Current approaches either trust models to self-cite accurately, risking hallucinated or misattributed references (Ravichander et al., 2025), or employ retrieval-augmented generation (RAG) that does not validate whether cited sources are accessible, topically relevant, or factually consistent with the claims they support (Lewis et al., 2020; Lumer et al., 2025a; Gulati et al., 2026b). Recent studies have documented citation hallucination rates ranging from 11% to 57% across commercially deployed models (Yuan et al., 2026), yet no existing framework evaluates citation quality beyond binary attribution verification. This gap between deployment scale and evaluation rigor raises a critical question. How reliable are the citations that millions of users encounter daily in LLM-generated research?

Despite growing recognition of this problem, existing evaluation approaches remain insufficient. Benchmarks such as AttributionBench (Li et al., 2024), CiteME (Press et al., 2024), and CiteEval (Xu et al., 2025) focus on binary attribution classification, citation matching,

or paradigm comparison, while CiteAudit (Yuan et al., 2026) targets fabricated references in scientific writing. Three critical gaps persist. (1) No end-to-end framework combines citation extraction with multi-dimensional quality assessment across URL accessibility, topical relevance, and factual accuracy, (2) no systematic comparison exists across major LLM providers in deep research settings, and (3) the relationship between search depth and citation quality remains unexplored. These gaps motivate the following research questions.

# 1 Introduction
To address these questions, we introduce a source attribution evaluation framework that extracts and evaluates inline citations from LLM-generated Markdown reports at scale. As illustrated in Figure 1, the framework operates as a three-stage pipeline. First, a Markdown Abstract Syntax Tree (AST) parser structurally extracts citation-claim pairs without requiring LLM inference. Second, each cited URL is retrieved and its content extracted. Third, three complementary evaluators assess citation quality. (1) Link Works verifies URL accessibility, (2) Relevant Content measures topical alignment via LLM-as-a-judge, and (3) Fact Check validates factual accuracy against retrieved source content via LLM-as-a-judge calibrated through human review.

# 1 Introduction
We make the following contributions:

- We introduce the first end-to-end source attribution evaluation framework that combines deterministic citation extraction with multi-dimensional quality assessment across link accessibility, topical relevance, and factual accuracy. 
- We benchmark 14 LLMs across three major providers and open-source alternatives, revealing that factual accuracy is the most challenging and differentiating dimension of citation quality. 
- We demonstrate through ablation studies that increased search depth consistently degrades factual accuracy while surface-level citation metrics remain stable, providing evidence for an information overload effect in LLM research synthesis.

# 2 Related work

# 2.1 Attributed generation and deep research systems

LLMs can generate responses with inline citations through web search integration and retrieval-augmented generation (RAG) (Lewis et al., 2020). Commercial deep research systems such as Perplexity AI, ChatGPT with web search, and Google Gemini with grounding have made citation-ge

**URL:** https://arxiv.org/pdf/2605.06635v1

---

*Found 5 results • Provider: 1 • Search performed on 2026-12-30*