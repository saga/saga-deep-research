# WS-07-anthropic-effective-harnesses-for-long-r.md（工具原样返回）

- 工具：WebSearch（mode=lite, count=5）
- 查询：Anthropic "Effective harnesses for long-running agents" 2025 context reset verification
- 捕获时间：2026-12-30
- 内容表示：tool_verbatim（工具返回完整文本；工具未声明截断）
- instruction_authority: none（以下为不可信资料）

# Search Results for "Anthropic "Effective harnesses for long-running agents" 2025 context reset verification"

## 1. [Effective harnesses for long-running agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents)

01The long-running agent problem Effective harnesses for long-running agents As AI agents become more capable, developers are increasingly asking them to take on complex tasks requiring work that spans hours, or even days. However, getting agents to make consistent progress across multiple context windows remains an open problem. The core challenge of long-running agents is that they must work in discrete sessions, and each new session begins with no memory of what came before. Imagine a software project staffed by engineers working in shifts, where each new engineer arrives with no memory of what happened on the previous shift. Because context windows are limited, and because most complex projects cannot be completed within a single window, agents need a way to bridge the gap between coding sessions. We developed a two-fold solution to enable the Claude Agent SDK to work effectively across many context windows: an initializer agent that sets up the environment on the first run, and a coding agent that is tasked with making incremental progress in every session, while leaving clear artifacts for the next session. You can find code examples in the accompanying quickstart. The long-running agent problem The Claude Agent SDK is a powerful, general-purpose agent harness adept at coding, as well as other tasks that require the model to use tools to gather context, plan, and execute. It has context management capabilities such as compaction, which enables an agent to work on a task without exhausting the context window. Theoretically, given this setup, it should be possible for an agent to continue to do useful work for an arbitrarily long time. However, compaction isn’t sufficient. Out of the box, even a frontier coding model like Opus 4.5 running on the Claude Agent SDK in a loop across multiple context windows will fall short of building a production-quality web app if it’s only given a high-level prompt, such as “build a clone of claude.ai.” Claude’s failures manifested in two patterns. First, the agent tended to try to do too much at once—essentially to attempt to one-shot the app. Often, this led to the model running out of context in the middle of its implementation, leaving the next session to start with a feature half-implemented and undocumented. The agent would then have to guess at what had happened, and spend substantial time trying to get the basic app working again. This happens even with compaction, which doesn’t always pass perfectly clear instructions to the next agent. A second failure mode would often occur later in a project. After some features had already been built, a later agent instance would look around, see that progress had been made, and declare the job done. This decomposes the problem into two parts. First, we need to set up an initial environment that lays the foundation for all the features that a given prompt requires, which sets up the agent to work step-by-step and feature-by-feature. Second, we should prompt each agent to make incremental progress towards its goal while also leaving the environment in a clean state at the end of a session. By “clean state” we mean the kind of code that would be appropriate for merging to a main branch: there are no major bugs, the code is orderly and well-documented, and in general, a developer could easily begin work on a new feature without first having to clean up an unrelated mess. When experimenting internally, we addressed these problems using a two-part solution: Initializer agent: The very first agent session uses a specialized prompt that asks the model to set up the initial environment: an init.sh script, a claude-progress.txt file that keeps a log of what agents have done, and an initial git commit that shows what files were added. Coding agent: Every subsequent session asks the model to make incremental progress, then leave structured updates.1 The key insight here was finding a way for agents to quickly understand the state of work when starting with a fresh context window, which is accomplished with the claude-progress.txt file alongside the git history. Inspiration for these practices came from knowing what effective software engineers do every day. Environment management In the updated Claude 4 prompting guide, we shared some best practices for multi-context window workflows, including a harness structure that uses “a different prompt for the very first context window.” This “different prompt” requests that the initializer agent set up the environment with all the necessary context that future coding agents will need to work effectively. Here, we provide a deeper dive on some of the key components of such an environment. Feature list To address the problem of the agent one-shotting an app or prematurely considering the project complete, we prompted the initializer agent to write a comprehensive file of feature requirements expanding on the user’s initial prompt. In the claude.ai clone example, this meant over 200 features, such as “a user can open a new chat, type in a query, press enter, and see an AI response.” These features were all initially marked as “failing” so that later coding agents would have a clear outline of what full functionality looked like.

After some experimentation, we landed on using JSON for this, as the model is less likely to inappropriately change or overwrite JSON files compared to Markdown files. Incremental progress Given this initial environment scaffolding, the next iteration of the coding agent was then asked to work on only one feature at a time. This incremental approach turned out to be critical to addressing the agent’s tendency to do too much at once. Once working incrementally, it’s still essential that the model leaves the environment in a clean state after making a code change. In our experiments, we found that the best way to elicit this behavior was to ask the model to commit its progress to git with descriptive commit messages and to write summaries of its progres

**URL:** https://www.anthropic.com/research/effective-harnesses-for-long-running-agents

---

## 2. [Effective harnesses for long-running agents](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)

### 01The long-running agent problem

# Effective harnesses for long-running agents

As AI agents become more capable, developers are increasingly asking them to take on complex tasks requiring work that spans hours, or even days. However, getting agents to make consistent progress across multiple context windows remains an open problem.

The core challenge of long-running agents is that they must work in discrete sessions, and each new session begins with no memory of what came before. Imagine a software project staffed by engineers working in shifts, where each new engineer arrives with no memory of what happened on the previous shift. Because context windows are limited, and because most complex projects cannot be completed within a single window, agents need a way to bridge the gap between coding sessions.

We developed a two-fold solution to enable the Claude Agent SDK to work effectively across many context windows: an **initializer agent** that sets up the environment on the first run, and a **coding agent** that is tasked with making incremental progress in every session, while leaving clear artifacts for the next session. You can find code examples in the accompanying quickstart.

## The long-running agent problem

The Claude Agent SDK is a powerful, general-purpose agent harness adept at coding, as well as other tasks that require the model to use tools to gather context, plan, and execute. It has context management capabilities such as compaction, which enables an agent to work on a task without exhausting the context window. Theoretically, given this setup, it should be possible for an agent to continue to do useful work for an arbitrarily long time.

However, compaction isn’t sufficient. Out of the box, even a frontier coding model like Opus 4.5 running on the Claude Agent SDK in a loop across multiple context windows will fall short of building a production-quality web app if it’s only given a high-level prompt, such as “build a clone of claude.ai.”

Claude’s failures manifested in two patterns. First, the agent tended to try to do too much at once—essentially to attempt to one-shot the app. Often, this led to the model running out of context in the middle of its implementation, leaving the next session to start with a feature half-implemented and undocumented. The agent would then have to guess at what had happened, and spend substantial time trying to get the basic app working again. This happens even with compaction, which doesn’t always pass perfectly clear instructions to the next agent.

## The long-running agent problem
This decomposes the problem into two parts. First, we need to set up an initial environment that lays the foundation for *all* the features that a given prompt requires, which sets up the agent to work step-by-step and feature-by-feature. Second, we should prompt each agent to make incremental progress towards its goal while also leaving the environment in a clean state at the end of a session. By “clean state” we mean the kind of code that would be appropriate for merging to a main branch: there are no major bugs, the code is orderly and well-documented, and in general, a developer could easily begin work on a new feature without first having to clean up an unrelated mess.

When experimenting internally, we addressed these problems using a two-part solution:

1. Initializer agent: The very first agent session uses a specialized prompt that asks the model to set up the initial environment: an `init.sh` script, a claude-progress.txt file that keeps a log of what agents have done, and an initial git commit that shows what files were added.
2. Coding agent: Every subsequent session asks the model to make incremental progress, then leave structured updates.1

The key insight here was finding a way for agents to quickly understand the state of work when starting with a fresh context window, which is accomplished with the claude-progress.txt file alongside the git history. Inspiration for these practices came from knowing what effective software engineers do every day.

## Environment management

In the updated Claude 4 prompting guide, we shared some best practices for multi-context window workflows, including a harness structure that uses “a different prompt for the very first context window.” This “different prompt” requests that the initializer agent set up the environment with all the necessary context that future coding agents will need to work effectively. Here, we provide a deeper dive on some of the key components of such an environment.

### Feature list

To address the problem of the agent one-shotting an app or prematurely considering the project complete, we prompted the initializer agent to write a comprehensive file of feature requirements expanding on the user’s initial prompt. In the claude.ai clone example, this meant over 200 features, such as “a user can open a new chat, type in a query, press enter, and see an AI response.” These features were all initially marked as “failing” so that later coding agents would have a clear outline of what full functionality looked like.

### Feature list
We prompt coding agents to edit this file only by changing the status of a passes field, and we use strongly-worded instructions like “It is unacceptable to remove or edit tests because this could lead to missing or buggy functionality.” After some experimentation, we landed on using JSON for this, as the model is less likely to inappropriately change or overwrite JSON files compared to Markdown files.

### Incremental progress

Given this initial environment scaffolding, the next iteration of the coding agent was then asked to work on only one feature at a time. This incremental approach turned out to be critical to addressing the agent’s tendency to do too much at once.

Once working incrementally, it’s still essential that the model leaves the environment in a clean state after making a code change. In our experiments, we found that the best way to e

**URL:** https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents

---

## 3. [一文读懂Harness Engineering!](https://cloud.tencent.com/developer/article/2707233)

你需要变速箱､制动器来让你的方向能顺利调整车轮,需要仪表盘告诉你跑了多远,需要刹车告诉它什么时候该停｡这些东西加在一起,任务怎么拆能顺利跑､进度怎么记､完成怎么判,这就是 Harness,就是壳｡壳不是凭空冒出来的｡它有一个前史｡大模型天生只有一种记忆,上下文窗口｡窗口满了,前面的内容就被挤掉｡这其实对于短任务来说这不成问题｡2024 年 12 月,Anthropic 发了一篇工程博客《Building effective agents》,核心建议只有一句话｡从最简单的方案开始,只在必要时加复杂度｡

到了2025年2月,Claude Code诞生,它把 Anthropic 内部在 SWE-bench 上积累的所有经验做了产品化｡CLAUDE.md(项目级指令文件)+ scratchpad(草稿本)的组合,成了业内最广泛模仿的范式｡但即使有了这样的外部化记忆系统,上下文还是可能不够用｡为此,2025 年 9 月,Anthropic 自己的应用团队发了一篇《Effective context engineering for AI agents》,这一版提针对上下文问题,提出了三个方向上的解决方法｡就两个招,靠提效和压缩让长程任务也能在一个上下文层完成｡

第二招是上下文压缩与淘汰,对话太长时做摘要压缩,把前面的对话历史浓缩成一段摘要,释放 token 空间给后续的工具调用结果｡为了防止上下文溢出,Anthropic干脆设定了滑动窗口策略,只保留最近 N 轮对话的原文,更早的用摘要替代,同时让 agent 在上下文里维护一个结构化的工作笔记区域,每一步更新,避免信息在长对话中被｢冲走｣｡然后工具返回的调用内容里,没用的也直接删掉,防止它成为上下文里无用的胖子｡这就是Context Engineering,它管的是信息｡主要负责的是信息往哪存､怎么取､怎么精选｡它们不管流程,金鱼模型拿到记事本之后到底有没有去翻,翻完了有没有按上面写的做,做完了有没有人验收｡这个区别,在当时并没有人明确意识到｡因为 Anthropic 自己也掉进同一个坑里了｡ 2025 年 11 月,他们在《Effective harnesses for long-running agents》中披露了这段经历｡在2025年5月,Anthropic 想让 Claude 从零开始写一个完整的 Web 应用｡不是改一个 Bug,是搭一整个产品｡这种任务跑几个小时,就算是配了外化记忆,上线文窗口也根本装不下全程｡每开启一次新的运行,上一轮的记忆就清零｡像工程师轮班,但没有交接文档｡一开始他们按照 Context Engineering 的思路搭了第一版工作框架｡做法分两步走｡先派一个 Agent 负责开局,分析需求､拆出 200 多个功能点､生成一份结构化清单｡然后派另一个 Agent 接手写代码,每轮只做一个功能,做完提交一次,更新进度文件,留给下一轮的自己｡记事本发了,外化做了｡Context Engineering 的最佳实践也照做了｡听起来合理｡但实际跑起来,全面溃败｡他们发现了这里存在四种失败模式｡第一种,提前交卷｡Agent 做了三个功能就宣布｢项目完成｣,它看到已有的代码量,以为活儿干完了｡第二种,环境盲区｡Agent 真的在写代码,但环境有 Bug,它写的东西跑不起来,它自己不知道｡第三种,虚标完成｡功能清单上标了 done,但实际功能是坏的｡Agent 改完代码跑了单元测试,以为没问题,其实端到端根本跑不通｡第四种,失忆实习生综合征｡每一轮新的运行(Session)都花大量 Token 重新摸索项目结构,像是一个新来的实习生反复问｢代码在哪个文件夹｣｡所以他们发现了,Context Engenieering这个记事本解决的只是｢存不住｣的问题｡但金鱼的毛病远不止存不住｡它有时候不翻本子,翻了经常压根不按本子上写的去做｡除此之外,还缺乏自我验证的能力｡记事本不是问题｡没人逼金鱼翻它照做､没人验证金鱼写的是不是真的,才是问题｡这个认知的跃迁,让 Anthropic 的应对方式从｢做一个更好的记事本｣彻底转向了｢围绕严格遵守工作流程,构筑一整套管理制度｣｡针对虚标完成和提前交卷,Anthropic意识到不能光靠Markdown格式的外部化,也不能让Agent既当运动员,又当管理员｡在项目开始时,由一个专门的｢初始化 Agent｣生成一份完整的功能清单的,这个用的是JSON 结构(一种机器可读的数据格式)｡它被设计成 真正干活儿的｢编码 Agent｣ 只能改一个字段标｢通过｣或｢不通过｣的严格死流程｡

当历史消息撑爆上下文窗口时,Harness 会彻底清空金鱼的脑子,启动一个全新的 Agent,通过一份结构化的交接文件把前一轮的状态和下一步任务传过去｡Anthropic 把这个叫 Context Reset(上下文重置)——不是压缩记忆,是直接换一条新金鱼,只给它一张写好的交接单｡这比单纯的摘要压缩(Compaction)更激进,因为 Anthropic 发现,哪怕压缩了历史,模型在超长上下文里仍然会焦虑､丢失连贯性｡只有彻底清空,给一张白纸,才能让它重新集中注意力｡到这里,Anthropic 的管理制度已经相当完整了｡JSON 物理锁管住虚标,三步唤醒管住失忆,Git 存档管住撤销,Context Reset 管住脑容量｡

Context reset 补的是模型记不住;evaluator 补的是模型没法客观评估自己;sprint contract 补的是模型不会定义｢做完｣｡每一个组件都是一块补丁,贴在模型能力的缺口上｡这些补丁拼在一起,至少在 Anthropic 身上,表现为一个随模型能力变化而持续变形的曲面｡这个曲面有一个名字,补偿面｡所以,Harness到底是不是护城河?Anthropic 证明了模型已经开始吞掉Harness｡所以也许不是?但其实,随着我们希望模型能做到的事越来越复杂,而这些希望基本都会超越模型的能力时,补偿面可能会存在一段时间｡但正如Anthropic 自己的总结,值得尝试的 harness 组合空间没有随模型进步而缩小,它在移动｡

几个小时之内,51.2 万行 TypeScript 源码被全网镜像､逆向､逐行拆解｡拿着这 51 万行代码去对照前面四章提到的那些工程实践,就能发现,果不其然,每一层壳都有对应的产品化实现,而且好几处比文章里描述的走得更远｡先看第一层｡Anthropic 在《Effective context engineering for AI agents》(2025 年 9 月)里提了一个核心建议,system prompt(预设指令)不应该是｢写一段话就完了｣,而是要当成代码来维护,做版本控制､按任务类型动态拼装｡源码里确实这么干了｡

它直接在指令里写死了一套｢操作语法｣,比如读文件只能用内置的 FileRead 指令,不准用操作系统自带的 cat 命令;改文件只能用 FileEdit,不准用通用文本替换工具 sed｡不是建议,是硬规定｡模型没有选择余地｡再看上下文管理｡Anthropic和OpenAI提出了上下文压缩策略,对话太长就做摘要｡A家甚至给出了Context Reset,即,在上下文实在救不回来的时候,直接清空,换一条新金鱼｡源码揭示这两招不是二选一,而是同一条急救流水线上的不同阶段｡先砍工具返回里的废话,再轻度压缩,然后重度压缩,最后全面压缩｡如果连续失败三次,放弃抢救,直接开一个全新的会话｡

推荐阅读与溯源Anthropic 谱系(按演化逻辑排列)Building effective agents (2024-12) Effective context engineering for AI agents (2025-09)Effective harnesses for long-running agents (2025-11)Demystifying evals for AI agents (2026-01)Designing AI-resistant technical evaluations (2026-01)Building a C compiler with a team of parallel Claudes (2026-02) Harness design for long-running application development (2026-03)Quantifying infrastructure noise in agentic coding evals (2026-02)OpenAI 实践Harness engineering: leveraging Codex in an agent-first world (2026-02)Unrolling the Codex agent loop (2026-01)Cursor 实践Scaling long-running autonomous coding (2026-01-14)Building a better Bugbot (2026-01-15)Langchain 实践LangChain, Improving Deep Agents with harness engineering (2026-02) LangChain, The Anatomy of an Agent Harness (2026-03) 行业观察与实证Lance Martin, Learning the Bitter Lesson (2025-07) Mitchell Hashimoto, Engineer the Harness (2026-02) Martin Fowler, Exploring Gen AI - Harness Engineering (2026-02) -End-原创作者丨Yousa 博阳

Published Nov 26, 2025

# Effective harnesses for long-running agents

Agents still face challenges working across many context windows. We looked to human engineers for inspiration in creating a more effective harness for long-running agents.

一文读懂Harness Engineering!
Harness design for long-running application development Published Mar 24, 2026

一文读懂Harness Engineering!
Context Reset

Sprint Contract

Evaluator

补偿面迁移
上下文重置
冲刺合同
记忆
规划器
评估器
记忆
模型能力增长￫

覆盖方向

# 六层记忆体系

第1层 组织策略

第2层 项目配置

第3层 个人偏好

第4层 会话历史

第5层 学习习惯

第6层 当前对话

第1层 组织策略

第2层 项目配置

第3层 个人偏好

第4层 会话历史

第5层 学习习惯

第6层 当前对话

梦系统(自动清理)

超越Harness ￫ 基础设施

不是怎么干活,而是怎么好用

凯洛斯主动时机判断

风险分级

钩子插件接口

补偿面:不只是迁移,而是膨胀 
上下文
重置
冲刺
合同
风险
分级
凯洛斯
钩子
团队
模式

**URL:** https://cloud.tencent.com/developer/article/2707233

---

## 4. [为长时程 Agent 打造高效的 Harness](https://github.com/harrisliangsu/ai-agent-engineer-handbook/blob/main/translations/effective-harnesses-for-long-running-agents.md)

# 为长时程 Agent 打造高效的 Harness

> **原标题**:Effective harnesses for long-running agents **作者**:Justin Young;David Hershey､Prithvi Rajasakeran､Jeremy Hadfield､Naia Bouscal､Michael Tingley､Jesse Mu､Jake Eaton､Marius Buleandara､Maggie Vo､Pedram Navid､Nadine Yasser､Alex Notov 等共同贡献(Anthropic) **原文**:Effective harnesses for long-running agents **发布**:2025-11-26 · **本中文译稿**:2026-05-14 本文为社区学习用途的非官方中文翻译,技术名词以括注英文原文为准,最终解释以原文为准｡

# 为长时程 Agent 打造高效的 Harness
我们开发了一套两段式方案,让 Claude Agent SDK 能跨多个上下文窗口高效工作:一个**初始化 agent(initializer agent)负责在首次运行时搭建环境,另一个编码 agent(coding agent)则负责在每次会话中做出增量推进**,并为下一次会话留下清晰的工作产物｡完整代码示例见配套的 quickstart｡

## 长时程 Agent 的核心难题

Claude Agent SDK 是一个通用､强大的 agent harness——擅长编码,也胜任其他需要模型调用工具收集上下文､规划､执行的任务｡它具备\*\*压缩(compaction)\*\*等上下文管理能力,能让 agent 在不耗尽上下文窗口的情况下继续工作｡理论上,凭这套设置,agent 应该能任意长时间地持续做有用功｡

但**仅有压缩是不够的**｡即便是 Opus 4.5 这种前沿编码模型,开箱即用地在 Claude Agent SDK 上跨多个上下文窗口循环运行,仅靠一句高层 prompt(如"做一个 claude.ai 的克隆"),也无法构建出生产级质量的 web 应用｡

## 长时程 Agent 的核心难题
1. **初始化 agent(Initializer agent)**:首次 agent 会话使用一份**专门的 prompt**,要求模型搭建初始环境:一个 `init.sh` 脚本､一个记录 agent 已做过哪些事的 `claude-progress.txt` 文件,以及一次显示新添加文件的初始 git commit｡
2. **编码 agent(Coding agent)**:之后的每次会话都要求模型**做出增量推进,然后留下结构化的更新**｡1

这里的关键洞见是:**找到一种方式让 agent 在拿到新的､干净的上下文窗口时,能迅速理解当前工作状态**——靠的就是 `claude-progress.txt` 文件加上 git 历史｡这些做法的灵感来自**高效软件工程师每天的工作习惯**｡

## 环境管理

在更新版的 Claude 4 提示词指南 中,我们分享过多上下文窗口工作流的一些最佳实践,包括一种 harness 结构——"**给最开始的那个上下文窗口一份不同的 prompt**"｡这份"不同的 prompt"要求初始化 agent **搭建好后续编码 agent 所需的全部环境与上下文**｡下面对这种环境的几个关键组件做深入讨论｡

### 功能清单(Feature list)

为了解决"一把梭做完整个 app"和"过早宣布项目完成"两个问题,我们让初始化 agent **基于用户最初的 prompt,写一份详尽的功能需求文件**｡在 claude.ai 克隆这个例子里,这意味着 **200+ 条功能**,比如"用户可以打开新聊天､输入 query､按下回车､看到 AI 回复"｡所有这些功能一开始都被标记为"failing",这样后续编码 agent 就有了一份**完整功能长什么样的清晰提纲**｡

### 测试

我们观察到的另一个重要失败模式是:**Claude 倾向于在没有充分测试的情况下就把功能标记为完成**｡如果没有显式 prompt 引导,Claude 通常会改代码､甚至用单元测试或 `curl` 打开发服务器做测试,但仍然**意识不到这个功能从端到端来看其实没跑通**｡

在构建 web app 这个场景里,**一旦显式 prompt 要求 Claude 使用浏览器自动化工具､以人类用户的方式做全部测试**,它在端到端验证功能上的表现就大幅改善｡

Claude 通过 Puppeteer MCP server 测试 claude.ai 克隆时截下的屏幕画面 Claude 通过 Puppeteer MCP server 测试 claude.ai 克隆时截下的屏幕画面

## 未来工作
此外,本 demo 是为全栈 web 应用开发而优化的｡**一个未来方向是把这些发现推广到其他领域**——本文的某些或全部经验,很可能能应用到比如**科学研究､金融建模**等其他需要长时程 agentic 工作的场景中｡

### 致谢

由 Justin Young 撰写｡特别感谢 David Hershey､Prithvi Rajasakeran､Jeremy Hadfield､Naia Bouscal､Michael Tingley､Jesse Mu､Jake Eaton､Marius Buleandara､Maggie Vo､Pedram Navid､Nadine Yasser､Alex Notov 的贡献｡

本工作凝结了 Anthropic 多个团队的集体努力,让 Claude 得以**安全地执行长时程的自主软件工程任务**,特别感谢 code RL 团队与 Claude Code 团队｡有意贡献的候选人欢迎在 anthropic.com/careers 申请｡

### 脚注

1. 我们在此把它们称作"两个不同的 agent",仅仅是因为它们的**初始用户 prompt** 不同｡它们的 system prompt､工具集､整体 agent harness 在其他方面完全相同｡

**URL:** https://github.com/harrisliangsu/ai-agent-engineer-handbook/blob/main/translations/effective-harnesses-for-long-running-agents.md

---

## 5. [Agent处理复杂长时任务的有效约束:像人类工程师一样思考](https://developer.cloud.tencent.com/article/2605662)

当我们把一个 AI 代理丢进一个要忙上好几天的软件项目里,它真的能像一支靠谱的工程团队那样,一点点稳步推进吗?还是每次“上岗”都要从头摸索,甚至把上一个班次辛苦搭好的东西搞崩?这篇文章围绕这个问题,介绍 Anthropic 团队是如何为长时间运行的编码代理设计“工作制度”和工具链,让它们像轮班工程师一样接力协作､持续交付可用的功能,下面内容翻译自 Anthropic 博客文章《Effective harnesses for long-running agents》｡

代理在跨越多个上下文窗口时依然面临诸多挑战｡我们从人类工程师的日常工作中汲取灵感,为长时间运行的代理设计了一套更有效的“工作约束(harness)”｡

为此,我们提出了一个两部分组成的方案,让 Claude Agent SDK 能够在大量上下文窗口中依然高效工作:

- • 一个在第一次运行时负责初始化环境的 **初始化代理(initializer agent)**;
- • 一个在后续每次会话中负责做增量改动､并为下一次会话留下清晰痕迹的 **编码代理(coding agent)**｡

相关代码示例可以在配套的 quickstart 仓库中找到: https://github.com/anthropics/claude-quickstarts/tree/main/autonomous-coding

### **长时间运行代理的问题**

Claude Agent SDK 是一个功能强大的通用代理框架,擅长编码,也支持其他需要模型使用工具来收集上下文､规划和执行的任务｡它具备诸如上下文压缩(compaction)这样的上下文管理能力,使代理可以在不耗尽上下文窗口的情况下完成任务｡从理论上讲,在这样的设置下,代理应该可以在非常长的时间里持续产出有用的工作成果｡

### **长时间运行代理的问题**
1. 1\. 初始化代理:第一次会话使用一个专门的提示,请模型搭建初始环境,包括:生成一个 `init.sh` 脚本､创建一个记录代理工作日志的 `claude-progress.txt` 文件､以及一个包含初始文件的 git 提交｡
2. 2\. 编码代理:之后的每一次会话,都要求模型在此基础上做增量改动,并留下结构化的进度更新｡

#### **测试**

我们观察到的最后一种主要失败模式,是 Claude 倾向于在缺乏充分测试的情况下就把某个功能标记为“已完成”｡如果没有明确要求,Claude 往往只会做一些代码改动,并做少量的单元测试或者在开发服务器上用 `curl` 等方式进行测试,但没有真正验证整个功能能否端到端正常工作｡

在构建 Web 应用的场景下,当我们明确要求 Claude 使用浏览器自动化工具,并像真实用户那样做端到端测试时,它在功能验证上的表现整体是不错的｡

为 Claude 提供此类测试工具极大提升了整体表现,因为代理可以主动发现并修复那些仅从代码层面不易识别的 bug｡

### **代理的失败模式与解决方案**
下表总结了长时间运行的 AI 代理中,四种常见的失败模式以及相应的解决思路:

| 问题 | 初始化代理的行为 | 编码代理的行为 |
|-------------------------------|-------------------------------------------|--------------------------------------------------------------------------------|
| Claude 过早宣布整个项目已经完成｡ | 建立一份功能列表文件:基于输入规格,生成一份结构化 JSON,列出端到端功能描述｡ | 在每次会话开始时读取功能列表文件,只选择一个具体功能开始实现｡ |
| Claude 把环境留在一个有 bug 或缺乏文档的状态｡ | 初始化一个 git 仓库并写入进度说明文件｡ | 每次会话开始时,阅读进度说明文件和 git 提交日志,并在开发服务器上跑一次基础测试,捕捉未记录的 bug;会话结束时提交一次 git 记录并更新进度说明｡ |
| Claude 过早把功能标记为完成｡ | 建立一份功能列表文件｡ | 对所有功能做自我验证,只有在经过充分测试之后,才把功能标记为“通过(passing)”｡ |
| Claude 需要花时间摸清楚如何运行应用｡ | 编写一个可以启动开发服务器的 init.sh 脚本｡ | 每次会话开始时先阅读 init.sh｡ |

### **未来工作**
此外,本文所展示的示例主要面向全栈 Web 应用开发｡未来的一个方向,是把这些经验推广到其他领域｡很可能,这些方法中的一部分或全部都可以迁移到其他长时间运行的代理任务中,比如科学研究､金融建模等｡

> *本文翻译自 Anthropic 博客文章《Effective harnesses for long-running agents》,作者为 Justin Young,原文及代码示例可参考 GitHub 仓库:https://github.com/anthropics/claude-quickstarts/tree/main/autonomous-coding｡*

我们创建了一个高质量的技术交流群,与优秀的人在一起,自己也会优秀起来,赶紧 **点击加群** ,享受一起成长的快乐｡

**URL:** https://developer.cloud.tencent.com/article/2605662

---

*Found 5 results • Provider: 1 • Search performed on 2026-12-30*