# WS-10-anthropic-demystifying-evals-for-ai-agen.md（工具原样返回）

- 工具：WebSearch（mode=lite, count=5）
- 查询：Anthropic "Demystifying evals for AI agents" 2026 grader rubric pass^k
- 捕获时间：2026-12-30
- 内容表示：tool_verbatim（工具返回完整文本；工具未声明截断）
- instruction_authority: none（以下为不可信资料）

# Search Results for "Anthropic "Demystifying evals for AI agents" 2026 grader rubric pass^k"

## 1. [Demystifying evals for AI agents](https://www.anthropic.com/research/demystifying-evals-for-ai-agents?categoryid=2826672253fcategoryid%3Fcategoryid%3D2826672253fcategoryid%3Fcategoryid%3D2826672253fcategoryid%2F%2F)

## Introduction
Through our internal work and with customers at the frontier of agent development, we’ve learned how to design more rigorous and useful evals for agents. Here's what's worked across a range of agent architectures and use cases in real-world deployment.

## The structure of an evaluation

An **evaluation** (“eval”) is a test for an AI system: give an AI an input, then apply grading logic to its output to measure success. In this post, we focus on **automated evals** that can be run during development without real users.

## Why build evaluations?
We’ve seen this progression play out many times. For instance, Claude Code started with fast iteration based on feedback from Anthropic employees and external users. Later, we added evals—first for narrow areas like concision and file edits, and then for more complex behaviors like over-engineering. These evals helped identify issues, guide improvements, and focus research-product collaborations. Combined with production monitoring, A/B tests, user research, and more, evals provide signals to continue improving Claude Code as it scales.

Writing evals is useful at any stage in the agent lifecycle. Early on, evals force product teams to specify what success means for the agent, while later they help uphold a consistent quality bar.

Descript’s agent helps users edit videos, so they built evals around three dimensions of a successful editing workflow: don’t break things, do what I asked, and do it well. They evolved from manual grading to LLM graders with criteria defined by the product team and periodic human calibration, and now regularly run two separate suites for quality benchmarking and regression testing. The Bolt AI team started building evals later, after they already had a widely used agent. In 3 months, they built an eval system that runs their agent and grades outputs with static analysis, uses browser agents to test apps, and employs LLM judges for behaviors like instruction following.

### Types of graders for agents

Agent evaluations typically combine three types of graders: code-based, model-based, and human. Each grader evaluates some portion of either the transcript or the outcome. An essential component of effective evaluation design is to choose the right graders for the job.

## Code-based graders

**MethodsStrengthsWeaknesses**

• String match checks (exact, regex, fuzzy, etc.)

• Binary tests (fail-to-pass, pass-to-pass)

• Static analysis (lint, type, security)

• Outcome verification

• Tool calls verification (tools used, parameters)

### Capability vs. regression evals

**Capability or “quality” evals** ask, “What can this agent do well?” They should start at a low pass rate, targeting tasks the agent struggles with and giving teams a hill to climb.

**Regression evals** ask, “Does the agent still handle all the tasks it used to?” and should have a nearly 100% pass rate. They protect against backsliding, as a decline in score signals that something is broken and needs to be improved. As teams hill-climb on capability evals, it’s important to also run regression evals to make sure changes don’t cause issues elsewhere.

After an agent is launched and optimized, capability evals with high pass rates can “graduate” to become a regression suite that is run continuously to catch any drift. Tasks that once measured “Can we do this at all?” then measure “Can we still do this reliably?”

### Evaluating coding agents

**Coding agents** write, test, and debug code, navigating codebases and running commands much like a human developer. Effective evals for modern coding agents usually rely on well-specified tasks, stable test environments, and thorough tests for the generated code.

### Evaluating coding agents
Once you have a set of pass-or-fail tests for validating the key *outcomes* of a coding task, it’s often useful to also grade the transcript*.* For instance, heuristics-based code quality rules can evaluate the generated code based on more than passing tests, and model-based graders with clear rubrics can assess behaviors like how the agent calls tools or interacts with the user.

**Example: Theoretical evaluation for a coding agent**

Consider a coding task where the agent must fix an authentication bypass vulnerability. As shown in the illustrative YAML file below, one could evaluate this agent using both graders and metrics.

### Evaluating conversational agents

**Conversational agents** interact with users in domains like support, sales, or coaching. Unlike traditional chatbots, they maintain state, use tools, and take actions mid-conversation. While coding and research agents can also involve many turns of interaction with the user, conversational agents present a distinct challenge: the quality of the interaction itself is part of what you're evaluating. Effective evals for conversational agents usually rely on verifiable end-state outcomes and rubrics that capture both task completion and interaction quality. Unlike most other evals, they often require a second LLM to simulate the user. We use this approach in our alignment auditing agents to stress-test models through extended, adversarial conversations.

### How to think about non-determinism in evaluations for agents
**pass^k** measures the probability that *all k* trials succeed. As *k* increases, pass^k falls since demanding consistency across more trials is a harder bar to clear. If your agent has a 75% per-trial success rate and you run 3 trials, the probability of passing all three is (0.75)³ ≈ 42%. This metric especially matters for customer-facing agents where users expect reliable behavior every time.

pass@k and pass^k diverge as trials increase. At k=1, they're identical (both equal the per-trial success rate). By k=10, they tell opposite stories: pass@k approaches 100% while pass^k falls to 0%.

Both metrics are useful, and which to use depends on product requirements: pass@k for tools where one success matters, pass^k for agents where con

**URL:** https://www.anthropic.com/research/demystifying-evals-for-ai-agents?categoryid=2826672253fcategoryid%3Fcategoryid%3D2826672253fcategoryid%3Fcategoryid%3D2826672253fcategoryid%2F%2F

---

## 2. [Demystifying evals for AI agents](https://www.anthropic.com/research/demystifying-evals-for-ai-agents)

# Demystifying evals for AI agents

## Introduction

Good evaluations help teams ship AI agents more confidently. Without them, it’s easy to get stuck in reactive loops—catching issues only in production, where fixing one failure creates others. Evals make problems and behavioral changes visible before they affect users, and their value compounds over the lifecycle of an agent.

As we described in Building effective agents, agents operate over many turns: calling tools, modifying state, and adapting based on intermediate results. These same capabilities that make AI agents useful—autonomy, intelligence, and flexibility—also make them harder to evaluate.

Through our internal work and with customers at the frontier of agent development, we’ve learned how to design more rigorous and useful evals for agents. Here's what's worked across a range of agent architectures and use cases in real-world deployment.

## The structure of an evaluation

An **evaluation** (“eval”) is a test for an AI system: give an AI an input, then apply grading logic to its output to measure success. In this post, we focus on **automated evals** that can be run during development without real users.

## The structure of an evaluation
In a simple eval, an agent processes a prompt, and a grader checks if the output matches expectations. For a more complex multi-turn eval, a coding agent receives tools, a task (building an MCP server in this case), and an environment, executes an "agent loop" (tool calls and reasoning), and updates the environment with the implementation. Grading then uses unit tests to verify the working MCP server.

## Why build evaluations?
We’ve seen this progression play out many times. For instance, Claude Code started with fast iteration based on feedback from Anthropic employees and external users. Later, we added evals—first for narrow areas like concision and file edits, and then for more complex behaviors like over-engineering. These evals helped identify issues, guide improvements, and focus research-product collaborations. Combined with production monitoring, A/B tests, user research, and more, evals provide signals to continue improving Claude Code as it scales.

Writing evals is useful at any stage in the agent lifecycle. Early on, evals force product teams to specify what success means for the agent, while later they help uphold a consistent quality bar.

Descript’s agent helps users edit videos, so they built evals around three dimensions of a successful editing workflow: don’t break things, do what I asked, and do it well. They evolved from manual grading to LLM graders with criteria defined by the product team and periodic human calibration, and now regularly run two separate suites for quality benchmarking and regression testing. The Bolt AI team started building evals later, after they already had a widely used agent. In 3 months, they built an eval system that runs their agent and grades outputs with static analysis, uses browser agents to test apps, and employs LLM judges for behaviors like instruction following.

### Types of graders for agents

Agent evaluations typically combine three types of graders: code-based, model-based, and human. Each grader evaluates some portion of either the transcript or the outcome. An essential component of effective evaluation design is to choose the right graders for the job.

## Code-based graders

**MethodsStrengthsWeaknesses**

• String match checks (exact, regex, fuzzy, etc.)

• Binary tests (fail-to-pass, pass-to-pass)

• Static analysis (lint, type, security)

• Outcome verification

• Tool calls verification (tools used, parameters)

### Capability vs. regression evals

**Capability or “quality” evals** ask, “What can this agent do well?” They should start at a low pass rate, targeting tasks the agent struggles with and giving teams a hill to climb.

**Regression evals** ask, “Does the agent still handle all the tasks it used to?” and should have a nearly 100% pass rate. They protect against backsliding, as a decline in score signals that something is broken and needs to be improved. As teams hill-climb on capability evals, it’s important to also run regression evals to make sure changes don’t cause issues elsewhere.

### Evaluating coding agents
Once you have a set of pass-or-fail tests for validating the key *outcomes* of a coding task, it’s often useful to also grade the transcript*.* For instance, heuristics-based code quality rules can evaluate the generated code based on more than passing tests, and model-based graders with clear rubrics can assess behaviors like how the agent calls tools or interacts with the user.

**Example: Theoretical evaluation for a coding agent**

Consider a coding task where the agent must fix an authentication bypass vulnerability. As shown in the illustrative YAML file below, one could evaluate this agent using both graders and metrics. 

Copy

### Evaluating research agents
One strategy to build research agent evals is to combine grader types. Groundedness checks verify that claims are supported by retrieved sources, coverage checks define key facts a good answer must include, and source quality checks confirm the consulted sources are authoritative, rather than simply the first retrieved. For tasks with objectively correct answers (“What was Company X’s Q3 revenue?”), exact match works. An LLM can flag unsupported claims and gaps in coverage but also verify the open-ended synthesis for coherence and completeness.

Given the subjective nature of research quality, LLM-based rubrics should be frequently calibrated against expert human judgment to grade these agents effectively.

### How to think about non-determinism in evaluations for agents
**pass^k** measures the probability that *all k* trials succeed. As *k* increases, pass^k falls since demanding consistency across more trials is a harder bar to clear. If your agent has a 75% per-trial success rate and you run 3 trials, the probability of passing all

**URL:** https://www.anthropic.com/research/demystifying-evals-for-ai-agents

---

## 3. [Demystifying evals for AI agents](https://github.com/ImChong/Robotics_Notebooks/blob/2a0e028db36daa9014436ae1b30a399548981bb0/sources/blogs/anthropic_demystifying_evals_ai_agents_2026-01-09.md)

# Demystifying evals for AI agents

- **标题:** Demystifying evals for AI agents
- **类型:** blog(Anthropic Engineering)
- **作者:** Mikaela Grace, Jeremy Hadfield, Rodrigo Olivares, Jiri De Jonghe 等
- **链接:** https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents
- **发布日期:** 2026-01-09
- **入库日期:** 2026-09-30
- **一句话说明:** Anthropic 工程博文:agent 评测的术语(task/trial/grader/transcript/outcome/harness/scaffold/suite)､三类 grader､能力 vs 回归 eval､按 agent 类型(coding/conversational/research/computer-use)的 proven 模式,以及从 0 到 1 的八步路线图与非确定性指标 pass@k / pass^k｡
- **沉淀到 wiki:** 是 ￫ `wiki/concepts/ai-agent-evaluation.md`## 核心术语 概念 含义
Task 单次测试:输入 + 成功判据
Trial 对同一 task 的一次尝试(需多次 trial 估方差)
Grader 对 transcript 或环境终态 outcome打分的逻辑(可多 assertion)
Transcript 完整轨迹(Anthropic API 即最终 messages 数组)
Outcome 环境终态(如 DB 里是否真有订票记录)
Eval harness 并发跑 task､录 transcript､聚合结果的基础设施
Agent harness / scaffold 使模型成 agent 的编排层(如 Claude Code + Agent SDK)
Eval suite 测特定能力/行为的一组 task

## 三类 Grader

- **Code-based:** 字符串匹配､单测､静态分析､工具调用检查､transcript 统计——快､客观､易脆｡
- **Model-based:** rubric､成对比较､多 judge 共识——适合开放输出,需与人标定｡
- **Human:** SME / 抽检 / A/B——金标准,贵｡

## 能力 eval vs 回归 eval

- **Capability:** 低通过率,测｢还能不能做得更好｣;可随能力毕业转为回归套件｡
- **Regression:** 应近 100% pass,防改坏已有行为｡

## Agent 类型要点

- **Coding:** SWE-bench Verified､Terminal-Bench;优先 outcome 单测,transcript 质量为辅｡
- **Conversational:** 常需 **用户模拟 LLM**;τ-Bench / τ2-Bench;多维(状态 + 轮数 + 语气 rubric)｡
- **Research:** groundedness / coverage / 来源质量;开放合成需与人标定｡
- **Computer use:** WebArena / OSWorld;DOM vs 截图的 token–延迟权衡;终态 artifact 检查｡

## 非确定性:pass@k vs pass^k

- **pass@k:** k 次里至少成功一次(coding 常看 pass@1)｡
- **pass^k:** k 次全成功(面向用户一致性)｡

## 从 0 到 1 路线图(摘要)

0. 早做:20–50 条真实失败即可,不必等数百条｡
1. 从手工发布前检查与 support/bug 队列取材｡
2. 任务无歧义 + reference solution;0% pass@100 多半是 **题/grader 坏了**｡
3. 平衡｢该做/不该做｣两侧(例:web search under/over trigger)｡
4. Harness 隔离环境､防 git 历史等泄漏｡
5. 评 **产出** 多于死板工具顺序;部分得分;防 grader 被 hack｡
6. 读 transcript 验证 grader 公平性｡
7. 警惕 eval 饱和(SWE-bench 等)｡
8. 专人维护基础设施 + 产品侧贡献 task(eval-driven development)｡

## 与其他信号的组合

自动化 eval､生产监控､A/B､用户反馈､人工读 transcript､系统 human study——｢瑞士奶酪模型｣,无单层够｡

## 附录:框架

Harbor､Braintrust､LangSmith､Langfuse､Arize Phoenix/AX 等——**框架只加速基础设施,质量取决于 task 与 grader**｡

**URL:** https://github.com/ImChong/Robotics_Notebooks/blob/2a0e028db36daa9014436ae1b30a399548981bb0/sources/blogs/anthropic_demystifying_evals_ai_agents_2026-01-09.md

---

## 4. [# Evaluation and benchmarks[Home](../README.md) · [Architecture](architecture.md) · [Research papers](../resources/papers.md)Evaluate the **model, prompts, tools, runtime, and environment together**. A fluent answer does not prove a task was completed. A tool call that returned successfully does](https://github.com/ChaoYue0307/Awesome-Agentic-System-Design/raw/refs/heads/main/docs/evaluation.md)

````
# Evaluation and benchmarks

[Home](../README.md) · [Architecture](architecture.md) · [Research papers](../resources/papers.md)

Evaluate the **model, prompts, tools, runtime, and environment together**. A fluent answer does not prove a task was completed. A tool call that returned successfully does not prove the action was appropriate. [Demystifying evals for AI agents](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents) covers evaluation terminology and methodology.

## Build an evaluation set before optimizing

Collect representative tasks with initial state, permitted actions, expected outcomes, and failure severity. Include ordinary cases, ambiguity, unavailable tools, stale evidence, malicious inputs, and actions requiring approval.

For each case, store:

```text
case ID and task category
input, identity, initial environment, and permitted data
expected final state and prohibited changes
grader and human review rubric
model, prompt, tool, runtime, and dataset versions
budget, timeout, sampling settings, and trial count
trace, artifacts, action receipts, cost, and elapsed time
```

| User experience | Unnecessary clarifications, handoffs, abandonment | Whether the workflow remains usable |

[Towards a Science of AI Agent Reliability](https://arxiv.org/abs/2602.16666) develops a reliability framework covering consistency, robustness, predictability, and safety. A benchmark's single success score cannot express all of these.

## Use graders appropriate to the outcome

- **Deterministic checks:** compare database state, receipts, schemas, or executable tests. These are strong when the intended result is precisely specified.
- **Model graders:** useful for nuanced qualities such as relevance, but calibrate them against human judgments, randomize comparison order, and test for verbosity and position bias.
- **Human review:** use for ambiguous cases, consequential mistakes, and grader calibration. Provide a rubric and measure disagreement.

Grade artifacts and effects as well as final messages. Record trajectories for diagnosis, but avoid penalizing every deviation from one reference path when multiple valid solutions exist. Keep judge inputs separate from untrusted agent text; agents must not be able to rewrite the grading policy.

## Repeated trials and fair comparisons

`pass@k` asks whether at least one of several attempts succeeds. It is useful only if a deployment can afford multiple attempts and select a good result. `pass^k` is often used for success across all k trials; state the exact estimator used by your benchmark. Under an illustrative independent-success model with probability `p`, these are `1 − (1 − p)^k` and `p^k`. Real trials may have correlated errors.

Report trial counts, uncertainty, and results by task category. Keep the task set and budgets comparable when changing a model or architecture. An agent with more samples, tools, or human assistance is a different system. Run ablations that change one major component at a time.

| [WebsiteBench](https://github.com/TIGER-AI-Lab/WebsiteBench) | Discovering website behavior through browser exploration and rebuilding a full-stack application | Complete task artifacts follow the HF access process; pin the cohort, protocol and task version |

## Turn evaluation into a release decision

Set thresholds before comparing candidates: required success by task category, prohibited effects, latency budget, and maximum cost. Track unknown or inconclusive results separately from accepted successes.

Use offline checks, then shadow or limited traffic, then broader rollout with rollback criteria. Inspect changes in task mix and tool availability before blaming the model. Export a small set of representative failure traces with sensitive data removed.

**Design question:** which final-state checks establish that a support refund used the correct amount, account, policy, and approval, and occurred exactly once?
````

**URL:** https://github.com/ChaoYue0307/Awesome-Agentic-System-Design/raw/refs/heads/main/docs/evaluation.md

---

## 5. [从 0 到 1 搭建 Agent 评测体系:Anthropic 的方法与实践](https://www.guandata.com/blog/insights/anthropic-agent-evals)

从 0 到 1 搭建 Agent 评测体系:Anthropic 的方法与实践

同一个Agent跑10次结果不同,到底应该怎么评测?#观远数据 #DecideX  #AI

 2026年1月, Anthropic团队发布了 《Demystifying evals for AI agents》,

把Agent评测 从基本结构､评分方法, 一直讲到如何从零建立评测体系｡

今天我们就沿着这套方法讲清楚: Agent到底应该评什么､怎么评; 同一项任务多次运行结果不同,应该如何解释; 以及如何从真实任务和Badcase出发, 搭出第一套可以持续回归的Eval｡

01 · DEFINE

文章目录

## 一､先定义你到底在评什么
一次运行记录什么? Agent 对 Task 的一次独立尝试叫 Trial｡Trial 中的模型输出､工具调用和中间结果构成 Transcript;任务结束后,外部环境真正形成的最终状态叫 Outcome｡

谁来判断是否成功?Grader 是针对某个评测维度的评分逻辑｡同一个 Task 可以配置多个 Grader,分别检查结果､过程､质量与风险｡

谁来运行整套评测?Eval Harness 负责准备任务和环境､批量执行 Trial､记录轨迹､调用 Grader,并汇总最终结果｡

这里还要区分两个容易混淆的概念｡

## 二､从 20~50 个真实任务开始
收集到任务以后,需要把每个 Task 写到足够明确｡一个实用判断标准是:两名领域专家独立阅读任务和成功标准后,能否得出相同的通过或失败结论｡

如果专家自己都无法判断,Grader 也不可能稳定判断｡

每个 Task 最好还要准备一份能够通过全部 Grader 的参考解法｡它不仅证明任务确实可以完成,也能帮助你发现 Grader 是否配置错误｡

Anthropic 还提醒,如果前沿模型尝试很多次仍然一次都没有通过,应当先检查 Task､环境和 Grader,而不是立刻断定模型没有能力｡任务歧义､隐藏要求和评分漏洞,同样会制造看似合理的低分｡

第一版 Task 至少要说清五件事:

## 三､优先检查 Outcome,再用 Transcript 解释原因
— Outcome 判断任务有没有完成,Transcript 解释为什么成功或失败｡原创示意图:煤球

04 · GRADERS

## 四､为不同问题选择不同的 Grader

当 Task 和成功标准明确以后,才轮到选择评分方式｡

Anthropic 将 Agent Grader 分为三类:代码评分､模型评分和人工评分｡它们不是三选一,而是分别处理不同性质的问题｡

Code-based Grader:验证确定性结果

代码评分包括单元测试､字符串匹配､静态分析､状态检查､工具及参数校验,以及轮数､Token 和延迟统计｡

它速度快､成本低､结果客观,而且容易重复运行｡文件有没有生成､数据库状态是否改变､代码能不能运行､是否调用了禁用工具,这些问题都应该优先交给代码｡

它的弱点是规则相对刚性｡只要 Agent 使用了规则没有覆盖的正确表达或新路径,就可能被误判｡

Model-based Grader:评价开放性质量

Model-based Grader,也就是常说的 LLM-as-Judge,更适合判断回答是否完整､结论是否得到证据支持､表达是否符合要求,以及研究报告有没有覆盖关键事实｡

它比代码规则灵活,但也具有非确定性,成本更高,而且必须持续与人工专家校准｡

Human Grader:校准专家标准

## 五､一次通过,不能证明 Agent 可靠

无论使用哪一种 Agent,都绕不开非确定性｡同一个 Task,这次 Trial 成功,下一次可能失败｡

因此,一条 Task 通常需要运行多次｡除了观察单次成功率,还可以用两个方向相反的指标理解 Agent 的能力与稳定性｡

pass@k 衡量 Agent 尝试 k 次以后,至少成功一次的概率｡k 越大,至少成功一次的机会越高｡它适合允许多次探索的任务,例如同时生成多个方案,只要其中一个可用即可｡

pass^k 衡量 Agent 连续运行 k 次､每一次都成功的概率｡k 越大,全部成功的要求越难满足｡它更适合用户期待每次都得到可靠结果的场景｡

如果一个 Agent 的单次成功率是 75%,连续三次都成功的概率只有 0.75³,约等于 42%｡

这两个指标揭示的是两个不同问题:pass@k 更接近能力上限,pass^k 更接近运行稳定性｡一个 Agent 可能偶尔能够找到正确方案,却无法稳定复现这种能力｡

所以在选择指标以前,先回答一个产品问题:这项任务允许多次尝试,还是要求每次都可靠?

## 八､自动评测不能替代生产反馈
Agent 评测真正困难的,不只是模型具有随机性,也不只是 LLM-as-Judge 不够稳定｡更根本的原因是,我们需要评测的本来就不是一段孤立回答,而是一条包含多次决策､工具调用､状态变化和环境结果的完整执行过程｡

真正可靠的评测体系,也不是一次搭完的测试脚本｡它会随着产品､模型和真实用户问题不断变化,并最终成为 Agent 开发过程中的长期基础设施｡

REF · SOURCES

资料来源

01Anthropic Engineering:Demystifying evals for AI agents

02Anthropic Webinar:Evals for AI Agents: How Product Builders Get the Most Out of Every New Model

END

**URL:** https://www.guandata.com/blog/insights/anthropic-agent-evals

---

*Found 5 results • Provider: 1 • Search performed on 2026-12-30*