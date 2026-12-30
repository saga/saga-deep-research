# WS-11-cognition-don-t-build-multi-agents-walde.md（工具原样返回）

- 工具：WebSearch（mode=lite, count=5）
- 查询：Cognition "Don't Build Multi-Agents" Walden Yan context principles
- 捕获时间：2026-12-30
- 内容表示：tool_verbatim（工具返回完整文本；工具未声明截断）
- instruction_authority: none（以下为不可信资料）

# Search Results for "Cognition "Don't Build Multi-Agents" Walden Yan context principles"

## 1. [Don’t Build Multi-Agents](https://cognition.ai/blog/dont-build-multi-agents?ref=siliconnoon.com)

## **Principles of Context Engineering**

We’ll work our way up to the following principles:

**Why think about principles?**

HTML was introduced in 1993. In 2013, Facebook released React to the world. It is now 2025 and React (and its descendants) dominates the way developers build sites and apps. Why? Because React is not just a scaffold for writing code. It is a philosophy. By using React, you embrace building applications with a pattern of reactivity and modularity, which people now accept to be a standard requirement, but this was not always obvious to early web developers.

In the age of LLMs and building AI Agents, it feels like we’re still playing with raw HTML &amp; CSS and figuring out how to fit these together to make a good experience. No single approach to building agents has become the standard yet, besides some of the absolute basics.

> In some cases, libraries such as https://github.com/openai/swarm by OpenAI and https://github.com/microsoft/autogen by Microsoft actively push concepts which I believe to be the wrong way of building agents. Namely, using multi-agent architectures, and I’ll explain why.

That said, if you’re new to agent-building, there are lots of resources on how to set up the basic scaffolding \ \. But when it comes to building serious production applications, it's a different story.

## **A Theory of Building Long-running Agents**

Let’s start with reliability. When agents have to actually be reliable while running for long periods of time and maintain coherent conversations, there are certain things you must do to contain the potential for compounding errors. Otherwise, if you’re not careful, things fall apart quickly. At the core of reliability is Context Engineering.

*Context Engineering*

In 2025, the models out there are extremely intelligent. But even the smartest human won’t be able to do their job effectively without the context of what they’re being asked to do. “Prompt engineering” was coined as a term for the effort needing to write your task in the ideal format for a LLM chatbot. “Context engineering” is the next level of this. It is about doing this automatically in a dynamic system. It takes more nuance and is effectively the #1 job of engineers building AI agents.

Take an example of a common type of agent. This agent

1. breaks its work down into multiple parts
2. starts subagents to work on those parts
3. combines those results in the end

Don’t Build Multi-Agents

This is a tempting architecture, especially if you work in a domain of tasks with several parallel components to it. However, it is very fragile. The key failure point is this:

> Suppose your **Task** is “build a Flappy Bird clone”. This gets divided into **Subtask 1** “build a moving game background with green pipes and hit boxes” and **Subtask 2** “build a bird that you can move up and down”.
> 
> It turns out subagent 1 actually mistook your subtask and started building a background that looks like Super Mario Bros. Subagent 2 built you a bird, but it doesn’t look like a game asset and it moves nothing like the one in Flappy Bird. Now the final agent is left with the undesirable task of combining these two miscommunications.

This may seem contrived, but most real-world tasks have many layers of nuance that all have the potential to be miscommunicated. You might think that a simple solution would be to just copy over the original task as context to the subagents as well. That way, they don’t misunderstand their subtask. But remember that in a real production system, the conversation is most likely multi-turn, the agent probably had to make some tool calls to decide how to break down the task, and any number of details could have consequences on the interpretation of the task.

> *Principle 1* 
> Share context, and share full agent traces, not just individual messages

Let’s take another revision at our agent, this time making sure each agent has the context of the previous agents.

Don’t Build Multi-Agents

Unfortunately, we aren’t quite out of the woods. When you give your agent the same Flappy Bird cloning task, this time, you might end up with a bird and background with completely different visual styles. Subagent 1 and subagent 2 cannot not see what the other was doing and so their work ends up being inconsistent with each other.

The actions subagent 1 took and the actions subagent 2 took were based on conflicting assumptions not prescribed upfront.

> *Principle 2* 
> Actions carry implicit decisions, and conflicting decisions carry bad results

I would argue that Principles 1 &amp; 2 are so critical, and so rarely worth violating, that you should by default rule out any agent architectures that don’t abide by them. You might think this is constraining, but there is actually a wide space of different architectures you could still explore for your agent.

The simplest way to follow the principles is to just use a single-threaded linear agent:

Don’t Build Multi-Agents

Here, the context is continuous. However, you might run into issues for very large tasks with so many subparts that context windows start to overflow.

Don’t Build Multi-Agents

To be honest, the simple architecture will get you very far, but for those who have truly long-duration tasks, and are willing to put in the effort, you can do even better. There are several ways you could solve this, but today I will present just one:

Don’t Build Multi-Agents

In this world, we introduce a new LLM model whose key purpose is to compress a history of actions &amp; conversation into key details, events, and decisions. This is *hard to get right.* It takes investment into figuring out what ends up being the key information and creating a system that is good at this. Depending on the domain, you might even consider fine-tuning a smaller model (this is in fact something we’ve done at Cognition).

The benefit you get is an agent that is effective at longer contexts. You will still eventually hit a limit t

**URL:** https://cognition.ai/blog/dont-build-multi-agents?ref=siliconnoon.com

---

## 2. [Multi-Agents: What's Actually Working](https://www.cognition-labs.com/blog/multi-agents-working)

# Multi-Agents: What's Actually Working

10 months ago, I wrote Don't Build Multi-Agents, arguing that most people shouldn't try to build multi-agent systems \. Parallel agents make implicit choices about style, edge cases, and code patterns. At the time, these decisions often conflicted with each other, leading to fragile products. A lot has changed since then.

At Cognition, we've begun to deploy multi-agent systems that actually work in practice. Our original observations still hold today for parallel-writer swarms: most of the sexy ideas in that space still don’t see meaningful adoption. But we've found a narrower class of patterns that do: setups where multiple agents contribute intelligence to a task while writes stay single-threaded. In this post, I'll summarize what we've learned building them.

### **A Refresher on Context Engineering**

In the last post, we encouraged readers to reframe agent-building from “prompt engineering” to “context engineering”. Prompt engineering encourages gimmicky techniques like “you’re a senior software engineer” or “think for longer.” Context engineering is more durable and focuses on giving the right context to models while assuming the models become more capable over time. For many reasons, context engineering can get very challenging in a multi-agent setup. In the past, we recommended the following principles:

1. **Share as much context as possible between the agents.** Make sure they see the same sources of information, stay on the same page (todo list, plan files), and share the same priors about the overall task they are meant to accomplish. Help them communicate if needed
2. **Actions carry implicit decisions.** When one agent makes certain changes or edits, it might make implicit choices (style, code patterns, how certain edge cases should be handled) that might conflict with the implicit choices of other parallel agents. As a result, decision-making can get quite fragmented in a multi-agent world where multiple agents are taking write actions.

Though many things have changed in the last few months, the need for thoughtful context engineering has not. As a consequence of principle 2, most multi-agent setups in the world are limited to “readonly” subagents, like web search subagents and code search subagents. For example, Devin can call out to a Deepwiki subagent to acquire codebase context. But these types of subagents mostly resemble tool calls rather than true multi-agent collaboration. We wanted to explore what capabilities we can unlock when agents collaborate in a more interactive way.

### **What Changed in the Last 10 Months**

To start, models have become way more naturally “agentic.” They intuitively understand tool use, their own context limits, and how to distill their context for collaborators (human or otherwise). As a result, usage of agents has grown … **a shit ton.** Even when we look at Devin usage in our largest enterprises segment, the segment that has traditionally been cautious toward adopting new technologies, we see an explosion over the last 6 months (\~8x).

Largest Enterprises

### **What Changed in the Last 10 Months**
This explosion of usage has led to both a push and a pull to multi-agents.

On the push side of things, the increased capabilities have led users to naturally experiment with many more multi-agent setups. When you are using so many agents, you naturally start to become bottlenecked on everything around those agents: the management, planning, and reviewing. For instance, some have created scripts for Devins to manage other Devins. Many have also leaned into having their coding agents iterate back and forth with their review agents.

### **What Changed in the Last 10 Months**
There's also been a wave of sensational demos of throwing tons of agents at large engineering projects. Notable examples include building a web browser (200k LOC), building a C compiler (100k LOC), and optimizing an LLM training script (10k+ iterations). These are exciting but they all share a property most real software doesn't: a simple, verifiable success criterion. Real software requires a system that scales human taste and decision-making, which is the context in which we set out to explore multi-agent systems.

## Some Practical Multi-agent Experiments

### **1) The Code-Review-Loop that’s so stupid it shouldn’t work**

You would think that making a model review its own code would not result in any useful findings. But even on PRs written by Devin, Devin Review catches an average of 2 bugs per PR, of which roughly 58% are severe (logic errors, missing edge cases, security vulnerabilities). Often the system will loop through multiple code-review cycles, finding new bugs each time (which isn't always great since it can take a while). Today, we make Devin and Devin Review natively iterate against one another, so that most bugs are already resolved by the time a human opens the PR.

*The counterintuitive part*. Interestingly, we found this technique to work best when the coding and review agents do not share any context beforehand. Why?

There’s a mix of philosophical and technical justifications for this. To start, we must remember that putting the same model in two agents, even if the agent harness is exactly the same, does not quite make them self-biased/correlated in the same way you might imagine one human doing both tasks would be. These agents are ultimately systems that perform based on their context. They don’t have egos, and any shared bias that might exist ultimately comes from their training process, which nowadays we can assume is quite high-quality.

The review agent having a completely clean context also helps it go deeper into areas the original coding agent may not. For one, this is because it is forced to reason backward from the implementation without the spec, and can openly question things which the original agent might have overlooked due to errors in user instruction (ex. a user telling the agent to

**URL:** https://www.cognition-labs.com/blog/multi-agents-working

---

## 3. [Multi-Agents: What's Actually Working](https://cognition.ai/blog/multi-agents-working?utm_campaign=ai-agents-when-do-you-actually-need-more-than-one&utm_medium=newsletter&utm_source=BH)

10 months ago, I wrote Don't Build Multi-Agents, arguing that most people shouldn't try to build multi-agent systems \. Parallel agents make implicit choices about style, edge cases, and code patterns. At the time, these decisions often conflicted with each other, leading to fragile products. A lot has changed since then.

At Cognition, we've begun to deploy multi-agent systems that actually work in practice. Our original observations still hold today for parallel-writer swarms: most of the sexy ideas in that space still don’t see meaningful adoption. But we've found a narrower class of patterns that do: setups where multiple agents contribute intelligence to a task while writes stay single-threaded. In this post, I'll summarize what we've learned building them.

### **A Refresher on Context Engineering**

In the last post, we encouraged readers to reframe agent-building from “prompt engineering” to “context engineering”. Prompt engineering encourages gimmicky techniques like “you’re a senior software engineer” or “think for longer.” Context engineering is more durable and focuses on giving the right context to models while assuming the models become more capable over time. For many reasons, context engineering can get very challenging in a multi-agent setup. In the past, we recommended the following principles:

1. **Share as much context as possible between the agents.** Make sure they see the same sources of information, stay on the same page (todo list, plan files), and share the same priors about the overall task they are meant to accomplish. Help them communicate if needed
2. **Actions carry implicit decisions.** When one agent makes certain changes or edits, it might make implicit choices (style, code patterns, how certain edge cases should be handled) that might conflict with the implicit choices of other parallel agents. As a result, decision-making can get quite fragmented in a multi-agent world where multiple agents are taking write actions.

Though many things have changed in the last few months, the need for thoughtful context engineering has not. As a consequence of principle 2, most multi-agent setups in the world are limited to “readonly” subagents, like web search subagents and code search subagents. For example, Devin can call out to a Deepwiki subagent to acquire codebase context. But these types of subagents mostly resemble tool calls rather than true multi-agent collaboration. We wanted to explore what capabilities we can unlock when agents collaborate in a more interactive way.

### **What Changed in the Last 10 Months**

To start, models have become way more naturally “agentic.” They intuitively understand tool use, their own context limits, and how to distill their context for collaborators (human or otherwise). As a result, usage of agents has grown … **a shit ton.** Even when we look at Devin usage in our largest enterprises segment, the segment that has traditionally been cautious toward adopting new technologies, we see an explosion over the last 6 months (\~8x).

This explosion of usage has led to both a push and a pull to multi-agents.

On the push side of things, the increased capabilities have led users to naturally experiment with many more multi-agent setups. When you are using so many agents, you naturally start to become bottlenecked on everything around those agents: the management, planning, and reviewing. For instance, some have created scripts for Devins to manage other Devins. Many have also leaned into having their coding agents iterate back and forth with their review agents.

On the pull side of things, the explosion of agent usage has resulted in an explosion of costs. With a new Mythos class of even larger &amp; more capable models on the horizon, the natural question of how one can achieve frontier capabilities at a lower cost arises. And multi-agent systems may be a natural answer.

There's also been a wave of sensational demos of throwing tons of agents at large engineering projects. Notable examples include building a web browser (200k LOC), building a C compiler (100k LOC), and optimizing an LLM training script (10k+ iterations). These are exciting but they all share a property most real software doesn't: a simple, verifiable success criterion. Real software requires a system that scales human taste and decision-making, which is the context in which we set out to explore multi-agent systems.

## Some Practical Multi-agent Experiments

### **1) The Code-Review-Loop that’s so stupid it shouldn’t work**

You would think that making a model review its own code would not result in any useful findings. But even on PRs written by Devin, Devin Review catches an average of 2 bugs per PR, of which roughly 58% are severe (logic errors, missing edge cases, security vulnerabilities). Often the system will loop through multiple code-review cycles, finding new bugs each time (which isn't always great since it can take a while). Today, we make Devin and Devin Review natively iterate against one another, so that most bugs are already resolved by the time a human opens the PR.

*The counterintuitive part*. Interestingly, we found this technique to work best when the coding and review agents do not share any context beforehand. Why?

There’s a mix of philosophical and technical justifications for this. To start, we must remember that putting the same model in two agents, even if the agent harness is exactly the same, does not quite make them self-biased/correlated in the same way you might imagine one human doing both tasks would be. These agents are ultimately systems that perform based on their context. They don’t have egos, and any shared bias that might exist ultimately comes from their training process, which nowadays we can assume is quite high-quality.

The review agent having a completely clean context also helps it go deeper into areas the original coding agent may not. For one, this is because it is forced to reason backward from the implement

**URL:** https://cognition.ai/blog/multi-agents-working?utm_campaign=ai-agents-when-do-you-actually-need-more-than-one&utm_medium=newsletter&utm_source=BH

---

## 4. [不要构建多智能体:Cognition 的两个上下文原则](https://www.fdechina.org/dont-build-multi-agents)

> 一句话定性:这篇文章正面否定了多智能体架构,并给出两条可以直接拿来审查自己 Agent 设计的原则｡
> 
> 最值得拿走的是两条原则:第一,共享上下文,且要共享完整的 Agent 轨迹而不是零散的单条消息;第二,行动携带隐含决策,冲突的决策会产出糟糕的结果｡最容易误用的地方有两处:一是以为把原始任务原样复制给子智能体就能避免误解,但真实生产系统中多轮对话和中间工具调用会不断改变任务解读;二是以为让多个决策者互相对话就能解决冲突,而今天的模型尚不具备这种长上下文主动式讨论所需的智能｡文中 Claude Code 子代理与编辑应用模型两个案例,展示了在不违背原则的前提下如何获得子代理与独立编辑模型的收益｡
> 
> 中文读者为什么要读:国内 Agent 开发热度极高,多智能体框架被大量照搬,这篇来自 Devin 生产一线的反向判断是极好的清醒剂,可与站内《多智能体到底什么在起作用》对照阅读｡国内语境下还需叠加一层:不少团队按组织分工把系统切成多个 Agent 并行开发,这种结构恰恰最容易违反共享上下文原则,值得先用这两条原则自查架构｡
> 
> 行动建议:把你当前的 Agent 架构图拿出来,逐个行动检查它能否看到系统中其他部分的相关决策,凡是不能的,标出来重新设计｡
> 
> —— FDEChina编辑部 · 犀利评审

**上下文工程的原则(Principles of Context Engineering)**｡我们会一路推导出下面这两条原则:

- 共享上下文(Share context)
- 行动携带隐含决策(Actions carry implicit decisions)

## 为什么要去思考原则?
在 LLM 与 AI Agent 的时代,我们的处境仿佛还停留在玩弄原始 HTML 与 CSS 的阶段,正在摸索如何把它们拼装出好的体验｡除了少数绝对基础性的共识之外,构建 Agent 还没有哪一种方法成为标准｡某些情况下,OpenAI 的 Swarm 和微软的 AutoGen 这类库甚至在积极推广一些我认为属于错误构建方式的概念——具体来说就是多智能体(multi-agent)架构｡我会在下文解释为什么｡

话虽如此,如果你刚入门 Agent 构建,关于如何搭建基础脚手架的资源已经很多 \\｡但当你要构建的是严肃的生产级应用时,就是另一回事了｡

## 一个关于构建长时程 Agent 的理论

先从可靠性说起｡当 Agent 必须在长时间运行中真正可靠､并维持连贯的对话时,你必须采取某些做法来抑制误差不断叠加(compounding errors)的可能性;否则稍不留神,事情会迅速崩坏｡而可靠性的核心,正是上下文工程(Context Engineering)｡

### 上下文工程

在 2025 年,市面上的模型已经极其聪明｡但即便是绝顶聪明的人,如果缺少｢要他做什么｣的上下文,也无法有效地完成工作｡｢提示词工程(prompt engineering)｣这个词,描述的是为 LLM 聊天机器人把任务写成理想格式所需的功夫;｢上下文工程｣是它的下一个层级:在一个动态系统中自动地做到这件事｡它需要更多细微的功夫,而它实际上就是构建 AI Agent 的工程师的头号工作｡

以一类常见的 Agent 为例｡这类 Agent 会:

- 把工作拆成多个部分
- 启动子智能体(subagent)分别处理这些部分
- 最后把结果合并起来

### 上下文工程
这听起来可能有点刻意,但现实世界的任务带有层层叠叠的细节,每一层都有被误传的可能｡你也许会想,简单的解法就是把原始任务也复制一份､作为上下文一并交给子智能体,这样它们就不会误解各自的子任务｡但请记住:在真实的生产系统里,对话大概率是多轮的,Agent 可能已经做过若干次工具调用才决定如何拆分任务,而任何数量的细节都可能影响对任务的解读｡

## 原则一:共享上下文,并且共享完整的 Agent 轨迹,而不只是单条消息

我们再改造一次前面的 Agent,这一次确保每个 Agent 都能拿到之前那些 Agent 的上下文｡

*(图:两个子智能体各自带着彼此的轨迹工作,但产出仍然不一致｡)*

遗憾的是,我们并没有因此脱险｡当你把同一个 Flappy Bird 克隆任务交给它,这次你可能会得到一只鸟和一个背景,但两者的视觉风格完全不同｡子智能体 1 与子智能体 2 看不到对方正在做什么,所以它们的工作成果彼此不一致｡

子智能体 1 采取的行动与子智能体 2 采取的行动,各自建立在事先未被规定､且相互冲突的假设之上｡

## 原则二:行动携带隐含决策,而冲突的决策会带来糟糕的结果

我想说的是:原则一与原则二至关重要,以至于几乎从不值得被违反——你应该默认排除任何不遵守它们的 Agent 架构｡你可能觉得这是一种束缚,但实际上,仍然有一片广阔的架构空间等待你去探索｡

遵守这两条原则的最简单方式,就是使用单线程线性 Agent:

*(图:单个 Agent 顺序完成任务,上下文在全程中连续传递,没有任何信息被截断或丢失｡)*

在这种架构里,上下文是连续的｡但对于子部件多到上下文窗口开始溢出的超大型任务,你会遇到困难｡

说实话,这个简单架构已经能带你走得很远;但如果你手上真的有超长时程的任务,并且愿意投入精力,你还可以做得更好｡解法有好几种,今天我只介绍其中一种:

*(图:引入一个压缩模型,把行动与对话历史压缩成关键细节､事件与决策｡)*

在这个方案里,我们引入一个新的 LLM 模型,它的核心职责是把行动与对话的历史压缩成关键细节､事件与决策｡这件事很难做对:需要投入精力弄清楚究竟什么才是关键信息,并构建一个擅长此事的系统｡视领域而定,你甚至可以考虑对一个小模型做微调(我们在 Cognition 内部实际上就是这么做的)｡

你得到的回报,是一个在更长上下文下依然有效的 Agent｡不过你最终仍会撞上某个上限｡对于热心的读者,我鼓励你去想出管理任意长上下文的更好办法——这最终是一个相当深的兔子洞!

## 把原则落到实处

如果你在构建 Agent,请确保它的每一个行动,都参考了系统中其他部分所做出的全部相关决策｡理想状态下,每个行动都能直接看到其他一切行动｡遗憾的是,受限于有限的上下文窗口与现实中的种种权衡,这并不总是可能的;你可能需要在自己愿意承担的复杂度与想要达到的可靠性水平之间做出取舍｡

在你思考如何设计 Agent 架构以避免决策冲突时,这里有几个真实世界的案例供你琢磨:

### Claude Code 的子智能体

截至 2025 年 6 月,Claude Code 是一个会派生子任务的 Agent 案例｡不过,它从不与子任务代理并行工作,而且子任务代理通常只被要求回答一个问题,并不写任何代码｡为什么?因为子任务代理缺少来自主 Agent 的上下文——缺少这些上下文,它无法可靠地完成｢回答一个定义清晰的问题｣之外的任何事情｡而如果并行运行多个子智能体,它们可能给出相互冲突的回应,造成我们前面例子中看到的那类可靠性问题｡在这种情况下使用子代理的好处是:子代理所做的全部调查性工作不必留在主 Agent 的历史里,从而让主 Agent 在上下文耗尽之前能走得更远｡Claude Code 的设计者采取了一个刻意从简的方案｡

### 多智能体
自 ChatGPT 发布后不久,人们就一直在探索让多个 Agent 相互协作以达成目标的想法 \\｡虽然我对 Agent 之间长期协作的可能性保持乐观,但显而易见:在 2025 年,让多个 Agent 协同运行只会得到脆弱的系统｡决策过于分散,上下文也无法在 Agent 之间被足够彻底地共享｡目前我还没有看到有人在专门下功夫攻克这个困难的跨 Agent 上下文传递问题｡我个人认为,随着我们把单线程 Agent 打磨得更擅长与人类沟通,这个能力会随之｢免费｣到来｡到那一天,它将解锁多得多的并行度与效率｡

## 迈向更通用的理论

这些关于上下文工程的观察,只是起点——未来某天,它们或许会被视为构建 Agent 的标准原则的一部分｡此外还有许多这里没有讨论到的挑战与技术｡在 Cognition,构建 Agent 是我们持续思考的关键前沿｡我们围绕这些一再被自己重新领会的原则来搭建内部工具与框架,以此把理念固化下来｡但我们的理论很可能并不完美,我们也预期随着领域前进,事情会发生变化,因此同样需要一些灵活性与谦逊｡

欢迎到 app.devin.ai 试用我们的工作｡如果你也乐意和我们一起发现这些构建 Agent 的原则,欢迎联系 Walden Yan(Cognition)｡

关于多智能体架构的另一面,即哪些多 Agent 实践确实有效,参见站内《多智能体到底什么在起作用》;系统性地了解 Agent 架构与上下文管理,可到 Agent 主题页查阅;如果你正在用编码类 Agent 改造日常工作流,参见 AI Coding 主题页;更多可上手的工程方法,见 FDE 实战指南｡

*本文由 FDEChina 团队翻译自原文,转载已注明出处;如需引用请以原文为准｡*

**来源与原文** 本文由 FDEChina 编辑整理排版,内容版权归原作者所有;｢编辑说｣为本站编辑观点｡ 阅读原文 ↗

**URL:** https://www.fdechina.org/dont-build-multi-agents

---

## 5. [为什么我们不建议盲目构建多 Agent 系统](https://book.oiloil.org/articles/dont-build-multi-agents)

为什么我们不建议盲目构建多 Agent 系统 封面

# 为什么我们不建议盲目构建多 Agent 系统

本文编译自 Cognition(Devin 背后团队)联合创始人兼联席总裁 Walden Yan 于 2025 年 6 月发表的架构文章 Don't Build Multi-Agents｡针对开源社区与企业工程中一股脑采用｢主控拆分 + 多子 Agent 并发执行｣的风潮,Walden Yan 从 Devin 大规模长周期编码任务的实战教训出发,剖析了多 Agent 架构在真实生产环境中频频失灵的根源,并提炼出决定 Agent 可靠性的两条上下文工程原则｡

## 长周期 Agent 的可靠性根基:从提示词工程走向｢上下文工程｣

当我们需要让 Agent 在长周期任务中持续运行､调用数十次工具并维持前后一致的对话与状态时,系统的头号敌人是**复合误差(Compounding Errors)**｡只要中间某一步出现轻微的语境偏差,后续的每一次推理和工具调用都会将这个偏差指数级放大,整条任务链条很快就会分崩离析｡

决定长周期 Agent 可靠性的核心命门,正是**上下文工程(Context Engineering)**｡

到了 2025 年,主流基座大模型的单次推理智商已经非常惊人｡但哪怕是世界上最聪明的人类专家,如果在接手任务时拿不到完整的背景材料､历史决策记录和前因后果,他照样无法把活干好｡早期聊天机器人时代流行｢提示词工程(Prompt Engineering)｣,研究的是人类如何用单次对话把问题描述清楚;而在动态运行的 Agent 系统中,｢上下文工程｣将这个问题推向了更高的维度:系统如何在不断推进的多轮工具调用与状态变迁中,动态､自动地为每一次模型推理组装最完整､最准确的上下文｡这已经成为今天所有 AI Agent 工程师排在第一位的核心工作｡

为了看清上下文工程是如何决定系统生死的,我们先来看一种在社区中最流行､看起来最符合直觉的多 Agent 拆分架构:

1. 主控 Agent(`Orchestrator Agent`)接收用户的顶层任务,将其拆解为多个相互独立的子任务(`Subtasks`);
2. 主控 Agent 同时拉起多个并发运行的子 Agent(`Subagent 1`､`Subagent 2`……),分别认领各自的子任务;
3. 等所有子 Agent 执行完毕后,主控 Agent 收集各路返回的结果,将它们拼装合并成最终产物｡

孤立并发子 Agent 架构:几乎注定不可靠

如果业务场景刚好包含几个看似能够并行的模块,这种｢分而治之｣的架构简直让人难以抗拒｡然而在真实的工程实践中,这套架构几乎注定不可靠(`Almost Surely Unreliable`)｡

### 一场代价高昂的｢传话游戏｣:以克隆 Flappy Bird 为例

为什么这套看似清晰的分工一上生产就会崩盘?我们不妨看一个具体的编程案例｡

假设你给主控 Agent 下达了一个顶层任务:｢帮我写一个《Flappy Bird》克隆版小游戏｣｡主控 Agent 经过思考,把任务一分为二,分发给两个互不通气的子 Agent:

- 派给 `Subagent 1` 的指令是:｢构建一个不断向后滚动的游戏背景,包含绿色的上下水管以及碰撞检测盒(`hit-boxes`)｣｡
- 派给 `Subagent 2` 的指令是:｢构建一只可以受玩家控制上下移动的小鸟角色｣｡

表面上看,这两个子任务边界清晰､分工明确｡但当两个子 Agent 各自埋头写完代码交差时,灾难发生了:

## 上下文工程的两条黄金原则

### 原则一:共享上下文,而且必须共享完整的执行轨迹,而非零散的单条指令

面对上面《Flappy Bird》的翻车现场,很多工程师的第一反应是:｢那我把用户最初的原始任务提示词也一并复制给每一个子 Agent 不就行了吗?只要大家都知道是在写《Flappy Bird》,就不会把绿色水管写成《超级马里奥》了｡｣

如果只把最后拆出来的那句干巴巴的 `Subtask Prompt` 丢给子 Agent,子 Agent 就丧失了此前所有的探索语境｡这就引出了上下文工程的第一条黄金原则:**共享上下文,而且必须共享完整的 Agent 执行轨迹(`Full Agent Traces`),绝不能只传递孤立的单条消息片段｡**

既然如此,我们不妨对架构做第一次升级:在启动 `Subagent 1` 和 `Subagent 2` 时,把主控 Agent 截至目前所有的对话历史与工具调用轨迹(`Conversation & actions so far`)完整地传递给每一个子 Agent;等它们干完活,再把各自的工作轨迹全部汇总回主控 Agent｡

共享前置历史但并发执行的子 Agent:依然不可靠

### 原则二:每一个动作都隐含着决策,相互冲突的隐性决策必然带来坏结果

在软件工程中,顶层规范永远不可能穷尽所有实现细节｡当一个 Agent 写下一行代码､定义一个数据结构､或者选择一个坐标原点时,这个动作本身就已经拍板了数十个微观层面的架构决策｡如果两个子 Agent 在同一时间各自独立采取行动,它们实际上是在并行地做出互不知情的隐性决策｡

这就是上下文工程的第二条黄金原则:**动作本身承载着隐性决策(`Actions carry implicit decisions`),而相互冲突的决策必然导致糟糕的结果｡**

Walden Yan 在文中给出了一个极为坚定的工程判断:原则一(共享完整轨迹)与原则二(避免隐性决策冲突)是如此根本,以至于在绝大多数场景下都不值得为了贪图并发而去违背它们｡**作为一条默认的架构纪律,你应当直接排除掉任何无法同时满足这两条原则的 Agent 架构｡**

听起来这像是一道紧箍咒,但实际上,在严格遵守这两条原则的前提下,我们依然拥有广阔的架构设计空间｡

## 从单线程线性架构到｢上下文压缩大模型｣

遵守上述两条原则最简单､最直接的做法,就是彻底抛弃花哨的多 Agent 并发图,回归**单线程线性 Agent(Single-threaded Linear Agent)**｡

## 从单线程线性架构到｢上下文压缩大模型｣
- 它一眼就能看到子任务 1 已经把画布设为 `400 × 600`､水管间距设为 `120px`､碰撞检测接口命名为 `checkPipeCollision(birdRect)`｡因此,它在写小鸟代码时,会自然而然地对齐同一套物理常量､坐标体系与视觉风格,彻底消除了隐性决策冲突｡

对于绝大多数中短周期的工程任务,这套看似朴素的单线程线性架构不仅实现简单,而且可靠性远超复杂的多 Agent 编排｡

然而,当任务规模继续扩大､执行周期拉长到数十个子阶段时,单线程线性架构会撞上一堵物理高墙:**上下文窗口溢出(`Context Overflow`)**｡

单线程线性架构在长周期任务下遭遇上下文溢出

随着子任务 1､子任务 2､子任务 3……不断累积,工具返回的文件内容､终端报错日志与中间推理过程会迅速塞满 `128K` 甚至 `200K` 的上下文窗口｡这不仅会导致推理延迟飙升､注意力涣散,最终还会直接触发模型的最大 Token 限制｡

既然不能靠并发拆分子 Agent 来逃避上下文膨胀,真正面向长周期任务的生产级系统该怎么破局?Cognition 给出了一套经过实战检验的进阶架构:**在单线程主干之上,引入专门的｢上下文压缩大模型(`Context Compression LLM`)｣**｡

引入专用上下文压缩大模型的长周期可靠架构

在这套架构中,Agent 的执行依然保持单线程线性推进,避免两个写入动作在互不知情时并发冲突;每完成一个阶段性子任务后,系统会调用专门负责上下文压缩的 `Context Compression LLM`,把此前冗长的原始对话和工具调用记录,提炼浓缩为高密度的**｢关键节点与核心决策(`Key moments & decisions`)｣**摘要块｡

这样一来,当 Agent 进入下一个子任务时,它不需要背负前几个阶段成千上万行已经过时的终端调试输出,但前序阶段定下的所有关键接口契约､架构决策､全局常量与踩坑结论,都以极小体积的压缩态完整保留在上下文中｡

Walden Yan 坦言,要把这个 `Context Compression LLM` 做好,工程难度极高(`hard to get right`)｡你必须投入大量精力去界定:在特定业务领域里,究竟哪些信息属于｢不可丢失的隐性决策｣,哪些信息属于｢用完即弃的搜寻噪音｣｡在 Cognition 内部开发 Devin 的过程中,团队甚至针对代码工程场景专门微调(`Fine-tune`)了定制的小尺寸模型来承担这项上下文压缩工作｡为了直观对比这四种架构在工程落地中的表现,我们可以将它们的核心特征整理如下: 架构模式 上下文传递机制 隐性决策一致性 长周期扩展性 生产环境可靠性评估
孤立并发子 Agent 仅传递拆解后的单条子任务指令 极差(完全盲盒猜谜) 高(天然隔离) 几乎注定不可靠,仅适合毫无耦合的玩具级任务
共享前置历史的并发子 Agent 共享分叉前的历史,分叉后彼此隔离 差(并发执行期假设冲突) 中(分叉后各自累积) 依然不可靠,合并阶段极易爆发接口与风格冲突
单线程线性 Agent 全程连续追加完整对话与工具轨迹 极佳(后一步完全看见前一步) 受限(长任务易触发Context Overflow) 简单且高度可靠,中短周期任务的默认首选架构
带上下文压缩的单线程架构 完整当前工作区 + 历史关键决策压缩块 优秀(核心决策链全程对齐) 极佳(支持超长周期运行) 长周期任务高度可靠,但压缩器研发与微调门槛极高

## 为什么不让多个 Agent｢互相开会商量｣?
如果你强行让两个分别拥有数万 Token 历史轨迹的子 Agent 通过自然语言对话来｢协商解决冲突｣,你会发现它们要么陷入客套而空洞的互相附和,要么在漫长的拉锯对话中双双迷失焦点,其最终可靠性远远比不上让一个单线程 Agent 从头到尾把两件事顺着干完｡

Walden Yan 对多 Agent 的未来并没有持彻底的悲观态度｡他认为,多 Agent 真正走向实用的前提,是｢跨 Agent 的高保真上下文传递与主动协商｣这一底层难题被攻克｡而极具讽刺意味的是,目前行业里几乎没有人真正在死磕这个硬核的跨 Agent 上下文同步难题;大家只是在用简单的消息拼接搭建脆弱的多 Agent 玩具｡

### 读完这一篇,记住这三件事

1. **警惕｢分而治之｣的多 Agent 陷阱**——在真实生产任务中,将任务简单拆给多个并行子 Agent 各自闭门造车,几乎注定会因为隐性假设不一致而产出一堆无法缝合的碎片｡
2. **死守上下文工程的两条黄金原则**——第一,传递上下文时必须共享完整的执行轨迹(`Full Agent Traces`),绝不能只传孤立的单条指令;第二,每一个动作都隐含着未言明的架构决策,必须从架构上杜绝多个写入动作在互不知情的情况下并行发生｡

**URL:** https://book.oiloil.org/articles/dont-build-multi-agents

---

*Found 5 results • Provider: 1 • Search performed on 2026-12-30*