# WS-02-multi-agent.md（工具原样返回）

- 工具：WebSearch（mode=lite, count=6）
- 查询：Anthropic multi-agent research system building effective agents orchestrator subagent
- 捕获时间：2026-12-30
- 内容表示：tool_verbatim（工具返回完整文本；工具未声明截断）
- instruction_authority: none（以下为不可信资料）

# Search Results for "Anthropic multi-agent research system building effective agents orchestrator subagent"

## 1. [How we built our multi-agent research system](https://www.anthropic.com/research/multi-agent-research-system?amp%25252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525253Butm_campaign=influ_salesplayers&amp%25252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525253Butm_medium=social&hubs-content=www.hubspot.com%2Fproducts%2Fartificial-intelligence%2Fcredits)

Claude now has Research capabilities that allow it to search across the web, Google Workspace, and any integrations to accomplish complex tasks.

The journey of this multi-agent system from prototype to production taught us critical lessons about system architecture, tool design, and prompt engineering. A multi-agent system consists of multiple agents (LLMs autonomously using tools in a loop) working together. Our Research feature involves an agent that plans a research process based on user queries, and then uses tools to create parallel agents that search for information simultaneously. Systems with multiple agents introduce new challenges in agent coordination, evaluation, and reliability.

## Benefits of a multi-agent system
This unpredictability makes AI agents particularly well-suited for research tasks. Research demands the flexibility to pivot or explore tangential connections as the investigation unfolds. The model must operate autonomously for many turns, making decisions about which directions to pursue based on intermediate findings. A linear, one-shot pipeline cannot handle these tasks.

The essence of search is compression: distilling insights from a vast corpus. Subagents facilitate compression by operating in parallel with their own context windows, exploring different aspects of the question simultaneously before condensing the most important tokens for the lead research agent. Each subagent also provides separation of concerns—distinct tools, prompts, and exploration trajectories—which reduces path dependency and enables thorough, independent investigations.

## Benefits of a multi-agent system
Our internal evaluations show that multi-agent research systems excel especially for breadth-first queries that involve pursuing multiple independent directions simultaneously. We found that a multi-agent system with Claude Opus 4 as the lead agent and Claude Sonnet 4 subagents outperformed single-agent Claude Opus 4 by 90.2% on our internal research eval. For example, when asked to identify all the board members of the companies in the Information Technology S&amp;P 500, the multi-agent system found the correct answers by decomposing this into tasks for subagents, while the single agent system failed to find the answer with slow, sequential searches.

Multi-agent systems work mainly because they help spend enough tokens to solve the problem. In our analysis, three factors explained 95% of the performance variance in the BrowseComp evaluation (which tests the ability of browsing agents to locate hard-to-find information). We found that token usage by itself explains 80% of the variance, with the number of tool calls and the model choice as the two other explanatory factors. This finding validates our architecture that distributes work across agents with separate context windows to add more capacity for parallel reasoning. The latest Claude models act as large efficiency multipliers on token use, as upgrading to Claude Sonnet 4 is a larger performance gain than doubling the token budget on Claude Sonnet 3.7. Multi-agent architectures effectively scale token usage for tasks that exceed the limits of single agents.

There is a downside: in practice, these architectures burn through tokens fast. In our data, agents typically use about 4× more tokens than chat interactions, and multi-agent systems use about 15× more tokens than chats. For economic viability, multi-agent systems require tasks where the value of the task is high enough to pay for the increased performance. Further, some domains that require all agents to share the same context or involve many dependencies between agents are not a good fit for multi-agent systems today. For instance, most coding tasks involve fewer truly parallelizable tasks than research, and LLM agents are not yet great at coordinating and delegating to other agents in real time. We’ve found that multi-agent systems excel at valuable tasks that involve heavy parallelization, information that exceeds single context windows, and interfacing with numerous complex tools.

## Architecture overview for Research

Our Research system uses a multi-agent architecture with an orchestrator-worker pattern, where a lead agent coordinates the process while delegating to specialized subagents that operate in parallel.

The multi-agent architecture in action: user queries flow through a lead agent that creates specialized subagents to search for different aspects in parallel.

When a user submits a query, the lead agent analyzes it, develops a strategy, and spawns subagents to explore different aspects simultaneously. As shown in the diagram above, the subagents act as intelligent filters by iteratively using search tools to gather information, in this case on AI agent companies in 2025, and then returning a list of companies to the lead agent so it can compile a final answer.

Traditional approaches using Retrieval Augmented Generation (RAG) use static retrieval. That is, they fetch some set of chunks that are most similar to an input query and use these chunks to generate a response. In contrast, our architecture uses a multi-step search that dynamically finds relevant information, adapts to new findings, and analyzes results to formulate high-quality answers.

Process diagram showing the complete workflow of our multi-agent Research system. When a user submits a query, the system creates a LeadResearcher agent that enters an iterative research process. The LeadResearcher begins by thinking through the approach and saving its plan to Memory to persist the context, since if the context window exceeds 200,000 tokens it will be truncated and it is important to retain the plan. It then creates specialized Subagents (two are shown here, but it can be any number) with specific research tasks. Each Subagent independently performs web searches, evaluates tool results using interleaved thinking, and returns findings to the LeadResearcher. The LeadResearcher synthesizes these

**URL:** https://www.anthropic.com/research/multi-agent-research-system?amp%25252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525253Butm_campaign=influ_salesplayers&amp%25252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525252525253Butm_medium=social&hubs-content=www.hubspot.com%2Fproducts%2Fartificial-intelligence%2Fcredits

---

## 2. [Claude 多 Agent 系统的技术实现原理](https://www.langchain.cn/t/topic/842)

# Claude 多 Agent 系统的技术实现原理

## 由 admin 于 2月 25 日 发布

admin

2月 25 日

# Claude 多 Agent 系统的技术实现原理

Anthropic 的多 Agent 方案核心是 **编排器-工作器(Orchestrator-Worker)架构**:一个主导 Claude Agent 动态生成专用子 Agent,每个子 Agent 在独立的上下文窗口中运行｡这一模式已在 Claude Research 功能中投入生产,在内部基准测试中比单个 Claude Opus 4 Agent **高出 90.2%**｡技术栈由 Claude Agent SDK(Python/TypeScript)､Task 工具(子进程生成)､MCP(工具集成)以及实验性 Agent Teams(跨会话协调)组成｡Anthropic 的核心理念是:组合式的简洁优于框架的复杂——从最简单的系统开始,仅在有可衡量改进时才引入多 Agent｡

## 一､编排器-工作器模式:一切的基础

Anthropic 在 2025 年 6 月发布的工程博客中详细介绍了其生产级多 Agent 架构,遵循清晰的层级结构:**主导 Agent**(通常为 Claude Opus 4 或 4.6)分析用户查询､制定研究策略､将计划保存到持久化内存,然后生成专用 **子 Agent**(通常为 Claude Sonnet 4)｡每个子 Agent 在自己的上下文窗口中运行,拥有定制的系统提示词､专用工具访问权限和独立权限｡子 Agent 完成工作后,主导 Agent 综合结果,并可选择性地生成更多轮次的子 Agent｡最终由专门的 **CitationAgent** 处理来源引用｡

2024 年 12 月发布的基础性文章《Building Effective Agents》概述了五种复杂度递增的可组合工作流模式:提示链(顺序步骤)､路由(基于意图的分发)､并行化(同时多路 LLM 调用)､编排器-工作器(动态委派)和评估-优化器(生成后评审循环)｡Anthropic 明确建议 **不要过早跳到多 Agent 系统**——大多数问题通过单次 LLM 调用配合检索和工具使用即可解决｡他们的指导原则是:**“只在能够明确改善结果时才增加复杂度｡”**

性能数据验证了多 Agent 在复杂任务上的价值｡仅 Token 使用量就能解释 BrowseComp 基准测试中 **80% 的性能方差**｡多 Agent 系统的 Token 消耗大约是 **标准对话的 15 倍**｡并行工具调用——子 Agent 同时执行 3 个以上工具调用——使复杂查询的研究时间减少了 **90%**｡架构在提示词中嵌入了精力分配规则:简单的事实查找触发 1 个 Agent 进行 3-10 次工具调用,而复杂研究会生成 10 个以上子 Agent,各有明确的职责划分｡

## 二､Task 工具:子 Agent 的生成与管理机制

**Task 工具** 是 Claude Code 和 Claude Agent SDK 中多 Agent 委派的核心原语｡当 Claude 调用它时,系统会启动一个全新的 CLI 子进程——一个完全独立的 Agent 实例,拥有自己的 200K Token 上下文窗口｡每个子进程继承全局配置但独立运行,仅向父 Agent 返回摘要｡这种子进程架构保持主 Agent 的上下文干净,同时支持子 Agent 进行深度､专注的工作｡

Claude Code 内置三个子 Agent:**Explore**(运行在 Haiku 上)是一个快速只读 Agent,用于代码库搜索,支持配置搜索深度级别;**Plan**(Sonnet)在规划阶段收集上下文;**通用 Agent**(Sonnet)处理需要同时探索和修改的复杂多步任务｡一个关键的架构约束是:**子 Agent 不能再生成子 Agent**｡这是刻意的限制,用于防止无限嵌套､Token 成本失控和错误累积｡

自定义子 Agent 定义为带有 YAML frontmatter 的 Markdown 文件,存储在 `.claude/agents/`(项目级)或 `~/.claude/agents/`(用户级)｡每个文件指定名称､描述､可用工具､模型选择和系统提示词｡Claude 根据子 Agent 的 `description` 字段自动匹配任务——用户也可以显式请求委派｡SDK 还支持通过 `AgentDefinition` 数据类进行编程定义:

```python
from claude_agent_sdk import query, ClaudeAgentOptions, AgentDefinition

async for message in query(
 prompt="审查 auth 模块的安全问题",
 options=ClaudeAgentOptions(
 allowed_tools=["Read", "Grep", "Glob", "Task"],
 agents={
 "security-reviewer": AgentDefinition(
 description="专注漏洞检测的安全专家",
 prompt="你是安全专家,专注于注入､XSS...",
 tools=["Read", "Grep", "Glob"],
 model="sonnet",
 ),
 },
 ),
):
 print(message)
```

## 三､Agent Teams:跨会话协调

除了单会话子 Agent 之外,Claude Code 还提供实验性的 **Agent Teams** 功能(通过 `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1` 启用),可协调多个完整的 Claude Code 会话并行工作｡与子 Agent 仅向父级报告不同,Agent Team 成员通过 **共享任务列表和基于邮箱的消息系统** 直接相互通信｡

## 三､Agent Teams:跨会话协调
Anthropic 自己的工程团队展示了该模式的规模——**16 个并行 Agent 在约 2,000 个会话中** 构建了一个能够编译 Linux 6.9 内核的 C 编译器｡Agent Teams 的 Token 消耗约为 **标准会话的 7 倍**,因此 Anthropic 建议队友使用 Sonnet,而将 Opus 留给团队负责人｡

## 四､MCP:连接 Agent 与工具,而非 Agent 之间

**模型上下文协议(MCP)**——Anthropic 于 2024 年 11 月推出､2025 年 12 月捐赠给 Linux 基金会 Agentic AI Foundation 的开放标准——本质上是 **Agent 到工具的协议,而非 Agent 到 Agent 的协议**｡MCP 标准化了单个 AI Agent 如何使用 JSON-RPC 2.0 消息(通过 stdio､HTTP 或 Server-Sent Events 传输)连接到外部工具､数据源和系统｡截至 2025 年底,MCP 已有 **9700 万+月度 SDK 下载量** 和 **5800+ 个服务器** 的生态｡

## 五､Agent 间的内存､上下文与状态流转

Claude 多 Agent 系统中的上下文共享依赖四种机制,而非单一的共享内存空间:

**(1)持久化 Memory:** 主导 Agent 将其研究计划和关键发现保存到 Memory 存储中,即使在 200K Token 限制临近上下文窗口截断时也能确保连续性｡

**(2)Artifact 系统:** 子 Agent 将输出写入外部系统(文件､数据库),并向协调器传回轻量级引用,在最小化 Token 开销的同时防止信息丢失｡

## 六､SDK 生态与第三方集成

**Claude Agent SDK**(2025 年 9 月从 Claude Code SDK 更名)是 Anthropic 构建多 Agent 系统的主要框架｡提供 Python(`pip install claude-agent-sdk`)和 TypeScript(`npm install @anthropic-ai/claude-agent-sdk`)版本,提供与 Claude Code 相同的 Agent 循环､工具和上下文管理｡SDK 支持子 Agent 定义､MCP 服务器集成､作为进程内 MCP 服务器实现的自定义工具､生命周期管理钩子(`PreToolUse`､`PostToolUse`､`SubagentStop`)以及结构化输出验证｡

## 六､SDK 生态与第三方集成
第三方框架提供了替代编排层:**AWS Agent Squad**(前 Multi-Agent Orchestrator)提供具有智能意图分类的 `AnthropicAgent` 类;**CrewAI** 通过 LiteLLM 提供基于角色的多 Agent 设计并集成 Claude;**LangGraph** 提供基于图的状态机编排并带自动检查点;**Microsoft 的 Agent Framework** 和 **Google 的 ADK** 都包含原生 Claude Agent 类｡社区构建的 **claude-flow** 实现了具有多种拓扑和共识协议的群体编排｡

## 七､Anthropic 的战略路径:走向自主 Agent

Anthropic 的多 Agent 路线图遵循清晰的演进路径:Claude Code(开发者工具)￫ Claude Agent SDK(可编程 Agent 平台)￫ Cowork(面向知识工作者的桌面 Agent,2026 年 1 月发布)￫ Enterprise Agents(2026 年 2 月发布,集成 Google Drive､Gmail､DocuSign 连接器)｡每一步都在扩大受众的同时建立在相同的编排器-工作器基础之上｡

## 总结

Anthropic 的多 Agent 实现体现了务实的工程哲学,而非框架驱动的方法｡编排器-工作器模式､基于子进程的隔离､刻意禁止嵌套子 Agent 生成,以及强调从简单开始——这些都源于生产部署的经验教训｡他们工作中最关键的技术洞察是:**Token 预算是多 Agent 性能的主导因素**——不是模型选择,不是架构精巧度｡MCP 作为工具集成胶水(而非 Agent 通信协议)的角色将其定位为基础设施,而非多 Agent 解决方案本身,Agent SDK 和 Agent Teams 才是实际的协调层｡Claude Agent SDK､Linux 基金会治理下的 MCP 以及 Cowork 桌面 Agent 的融合表明,Anthropic 正在构建一个多 Agent 编排对终端用户透明的未来——抽象在产品背后,而非作为框架暴露出来｡

**URL:** https://www.langchain.cn/t/topic/842

---

## 3. [Supervisor / Orchestrator-Worker 模式](https://aieng-zh.cn/lessons/16-multi-agent-and-swarms/05-supervisor-orchestrator-pattern)

# Supervisor / Orchestrator-Worker 模式

一个 lead agent 做规划和分派;专精的 worker 在并行的上下文里执行､然后汇报｡这就是 Anthropic Research 系统背后的模式(Claude Opus 4 当 lead,Sonnet 4 当 subagent),在内部研究评测上相比单 agent Opus 4 测得 +90.2%｡Anthropic 的工程博客指出,BrowseComp 上 80% 的方差仅靠 token 用量就能解释——多 agent 之所以赢,很大程度上是因为每个 subagent 都拿到一个全新的上下文窗口｡本课从原语出发构建 supervisor 模式,并覆盖 2026 年生产部署给出的工程教训｡

**类型:** Learn + Build

## 问题背景
supervisor 模式把这点修好:一个 lead agent 规划搜索､把每个子问题分派给一个 worker,再做综合｡每个 worker 为一个狭窄的问题拿到自己的 200k token 窗口｡lead 永远看不到原始论文——只看 worker 的摘要｡

Anthropic 的生产 Research 系统报告称,在内部研究评测上相比单个 Opus 4 取得 +90.2%｡同一篇博客指出,BrowseComp 上 80% 的方差仅靠 *token 用量* 就能解释｡每个 subagent 的全新上下文是主要机制｡

## 核心概念

### 这个模式

代码复制

### 这个模式
lead 从不阅读原始材料｡worker 在 lead 做综合之前从不看到彼此的工作｡每个箭头都是一次带狭窄产物的 handoff｡

### 它为什么赢

三个机制:

1. **每个 subagent 全新的上下文｡** 一个探索｢FIPA-ACL 遗产｣的 worker,不会背上 lead 在规划上花掉的那 40k token｡它为一个问题拿到一个 200k 窗口｡
2. **靠 prompt 实现专精｡** lead 的 prompt 是｢拆解和综合｣,不是｢调研｣｡每个 worker 的 prompt 很窄:｢找出 X 里有什么变化｡｣聚焦的 prompt 产出聚焦的输出｡

### 它为什么赢
3. **并行｡** worker 并发运行｡墙钟时间大致是 `max(worker_times) + plan + synthesis`,而不是 `sum(worker_times)`｡

### 工程教训(Anthropic 2025)

Anthropic 那篇博客列了几条到 2026 年仍然适用的生产教训:

### 工程教训(Anthropic 2025)
- **彩虹部署(Rainbow deployment)｡** agent 是长时间运行､有状态的｡传统的蓝绿部署不管用｡Anthropic 用彩虹部署:新版本逐步铺开,同时让旧版本逐渐排空｡
- **token 用量是主导因素｡** 多 agent 大约是单 agent 的 15 倍 token｡只在任务价值配得上这笔成本时才跑它｡

### 什么时候 supervisor 是错的
- **严格确定性｡** supervisor 用的是 LLM 选择式的分派｡当审计/回放比适应性更重要时,静态图更好｡

全屏

监督者层级拖动分支数与深度

分支因子 b**3**

深度**2**

监督者层级监督者把任务分给多个工作 agent,工作 agent 也可以继续担任监督者｡agent 总数是各深度分支数的几何级数之和,所以即使每个节点只分出少量子节点,数量也会迅速膨胀｡应保持较浅的树｡

分支数 3,深度 2 ￫ 共 13 个 agent(叶节点执行,内部节点委派)

## 动手构建
`code/main.py` 用 `threading` 实现了一个管三个并行 worker 的 supervisor｡lead 把一个查询拆成子问题,worker 各自对一个子问题并发运行,lead 做综合｡没有真实 LLM——worker 是脚本化的,用来模拟｢抓取并总结｣｡

关键结构:

- `Lead.plan(query)` 把一个查询拆成 3 个子问题｡
- `Worker.run(sub_q)` 返回一份假摘要(生产里可以是任何用工具的 agent)｡
- `Lead.run(query)` 在线程里启动 worker､join､再做综合｡

运行:

代码复制

## 拿去用

打开本课 outputs/ 文件夹中的产物,将它用于自己的工作｡ 查看这一部分的学习方法

部署 supervisor 模式之前的检查清单:

- **模型搭配｡** lead 用推理档模型(Opus 类､`o3` 类)｡worker 用更快更便宜的模型(Sonnet､`o4-mini`)｡
- **worker 超时｡** 任何超过中位运行时长 2 倍的 worker 都被杀掉;lead 要么以更窄的范围重新派生,要么不带它继续｡
- **每个 worker 的 token 上限｡** 一个硬限制(比如预期综合输入的 10 倍)能防止一个失控的 worker 把预算烧穿｡

# Supervisor / Orchestrator-Worker 模式 / ## 练习
## 关键术语 术语 大家嘴上怎么说 它实际是什么意思
Supervisor ｢lead agent｣ 一个做规划､分派､综合的 orchestrator agent｡自己不干活儿｡
Worker ｢subagent｣ 由 supervisor 用狭窄范围调起的聚焦 agent,有自己的上下文窗口｡
Orchestrator-worker ｢supervisor 模式｣ 同一回事,叫法不同｡2026 年的文献两种都用｡
Fresh context ｢干净窗口｣ worker 的上下文从它的 system prompt 和分配到的问题开始,不带 lead 的历史｡
Rainbow deployment ｢逐步铺开｣ 长时间运行的有状态 agent 需要分版本的排空-替换,而不是蓝绿部署｡
Token dominance ｢上下文才是变量｣ 据 Anthropic,研究评测 80% 的方差来自总 token 用量,而不是模型选择｡
Scale effort ｢按复杂度匹配 agent 数量｣ lead 估算查询难度,相应派生 1 个还是 10+ 个 worker｡
Synthesis conflict ｢worker 意见不合｣ 两个 worker 返回矛盾事实;lead 必须把分歧摆出来,而不是悄悄挑一个｡

## 延伸阅读

- Anthropic engineering — How we built our multi-agent research system —— supervisor 模式的生产参考
- LangGraph workflows and agents —— 工具调用式 supervisor 现在是推荐形式
- LangGraph supervisor reference —— 旧的辅助函数,2026 年生产里仍在用
- OpenAI cookbook — Orchestrating Agents: Routines and Handoffs —— 基于 handoff 的 supervisor 变体

O

本节课交付了什么

可以马上拿来用的提示词､技能和产出

技能supervisor-designer

为给定的调研类查询设计 supervisor/orchestrator-worker 系统,规定主控 prompt､worker 角色､拆解规则和综合模板｡

打开文件安装复制安装命令

**URL:** https://aieng-zh.cn/lessons/16-multi-agent-and-swarms/05-supervisor-orchestrator-pattern

---

## 4. [调度者-工作者 Orchestrator-Worker](https://aigccamp.com/multi-agent/orchestrator-worker)

多 Agent 协作

# 调度者-工作者 Orchestrator-Worker

业界 80% 的多 Agent 生产系统是这个形态——一个 orchestrator 负责拆解､路由､聚合,N 个 worker 各自专精一件事｡本文讲清楚为什么是它､它的核心架构怎么设计､Anthropic 多 Agent Research System 怎么搭､什么时候并行什么时候串行､失败怎么兜底｡

适合阶段:多 Agent 生产化核心:orchestrator + workers + 聚合面试重点:架构权衡 + 真实案例

## 面试官想考什么
**Worker 失败时 orchestrator 怎么决策?**考失败处理策略:重试､换 worker､降级､放弃,以及怎么把失败信息回传给 orchestrator 做下一轮决策｡

**Anthropic 多 Agent Research System 的架构是什么样的?**考是否读过 2024 年那篇真实生产案例的博客——lead agent + N 个 subagent 并行检索､token 消耗 4 倍换准确率提升 90%｡

**什么场景 worker 该并行 / 该串行?**考依赖关系和副作用分析——无依赖且 read-only 可并行,有依赖或有副作用必须串行｡

## 为什么 orchestrator-worker 几乎是默认选择
业界对这类长任务的应对很统一:**把它拆成 orchestrator + workers**｡一个 orchestrator agent 负责"想清楚要做哪些子任务",N 个 worker agent 各自做一件事(专门检索､专门对比､专门写作)｡每个 worker 有自己的 context 窗口､自己的工具集､自己的 system prompt——干完一件事把摘要回报给 orchestrator｡

Anthropic 在 Building Effective Agents(2024-12)里把这个模式叫做 **orchestrator-workers**,并且明确说:"This pattern works well for complex tasks where you can't predict the subtasks needed."——它不是"一种可选模式",而是**长任务+不确定子结构**场景的事实默认｡

## 为什么 orchestrator-worker 几乎是默认选择
Cognition Labs(Devin 的公司)2025 年也在 Don't Build Multi-Agents 里强调一个细节——它们反对的不是 orchestrator-worker 本身,而是"worker 之间互通的对等 multi-agent"｡**有显式 orchestrator + worker 严格分层的多 Agent**反而是它们生产里在用的形态｡

## 核心架构 

流程图 图示 源码

sub-task 1

sub-task 2

sub-task 3

summary

summary

summary

可能再分发

final draft

User Request

Orchestrator Agent 
拆解 + 路由 + 聚合

Worker A 
research

Worker B 
research

Worker C 
code

Worker D 
write

Final Response

### Orchestrator:决策中枢
关键设计点:**orchestrator 的输出必须 schema 化**｡不是"自由文本说调用谁",而是结构化的 JSON——上游代码可以验证､上游 router 可以路由｡这是 orchestrator hallucinate 时的兜底(详见后面"陷阱"章节)｡

### Worker:专业化执行体 

每个 worker 也是一个 agent——但**比 orchestrator 简单**｡典型 worker 的特征:

- **单一职责**:research worker 只检索和摘要,不写报告;write worker 只写文本,不查资料
- **独立 context**:worker 的 context 只有自己的 system prompt + orchestrator 派给它的输入 + 它调用工具的中间结果,**看不到其他 worker 的内容**
- **小工具集**:每个 worker 配 2-5 个相关工具,避免选择疲劳
- **结构化输出**:返回 `{summary, evidence, status}` 这种固定 schema,方便 orchestrator 聚合

text

```
research_worker 的 system prompt:
你是一个调研 worker｡你的任务是给定 query,
用 web_search / arxiv_search / read_url 查到准确信息,
返回 JSON: {"summary": "...", "sources": [...], "confidence": 0-1}
不要超过 5 次工具调用｡如果信息找不到,confidence < 0.5 并说明｡
```

Worker 的 prompt 可以深度优化——因为职责窄,可以塞很多 few-shot 示例､很多 edge case 说明｡**这是 orchestrator-worker 的核心质量来源**:把"什么都会一点"的万金油 prompt 拆成几个"一项做到极致"的窄 prompt｡### State:共享 vs 隔离这是 orchestrator-worker 设计里最容易翻车的决策点——**全局 state 怎么管理**｡三种常见方案: 方案 State 怎么传 优点 缺点
完全隔离 worker 只看到 orchestrator 给的输入,不知道其他 worker 存在 context 小､worker 行为可预测 orchestrator 要做所有协调,prompt 复杂
共享 blackboard 有一块全局 state,所有 worker 都能读 worker 可以参考前序结果 context 会膨胀,worker 之间隐式耦合
半隔离 / 选择性传递 orchestrator 给 worker 的输入里精选包含前序 worker 的 summary 灵活,可控 orchestrator 要会"挑相关上下文"——这本身是 LLM 任务

业界主流是**半隔离**——orchestrator 决定每个 worker 看到什么｡Anthropic 多 Agent Research System 就是这种:lead agent 给每个 subagent 派任务时,只给它"你这部分要查什么",不给它"全局都查了什么"｡这样 subagent 的 context 始终保持小(5-10K token),可以并行起 5-10 个不爆 rate limit｡

## 真实生产案例:Anthropic 多 Agent Research System 

2024 年 6 月 Anthropic 发布了 How we built our multi-agent research system,公开了 Claude.ai 里 Research 功能的架构｡这是 orchestrator-worker 最经典的真实生产范例｡

**架构**:

流程图 图示 源码

web\_search × M

web\_search × M

web\_search × M

web\_search × M

findings

findings

findings

findings

User Query 
研究问题

Lead Agent 
Claude Opus

Plan: 拆成 N 个子问题

Subagent 1 
Claude Sonnet 
独立 context

Subagent 2 
Claude Sonnet

Subagent 3 
Claude Sonnet

Subagent N 
Claude Sonnet

Web

Citation Agent 
核对引用

Final Report

几个关键工程决策值得记:

1. **Lead 用 Opus,Subagent 用 Sonnet**——orchestrator 的决策质量决定整体上限,用最强模型;worker 工作专一,用便宜模型够用｡这是工程的钱思维:钱花在刀刃上｡
2. **Subagent 并行**——Lead 把 query 拆成多个独立子问题后**同时启动**所有 subagent｡论文里提到:相比串行执行,并行让端到端延迟从 20+ 分钟降到 5 分钟｡
3. **Subagent 互不通信**——每个 subagent 只看到自己的子问题,**完全不知道其他 subagent 在干什么**｡这是工程简化——星形拓扑(lead 是中心,subagent 是叶子),通信复杂度 O(N) 而不是 O(N²)｡
4. **专门的 Citation Agent**——subagent 返回的事实和引用,再由一个 citation agent 核对｡这是把"调度 ￫ 执行 ￫ 校验" 用三层 agent 分开,每层职责单一｡

## 主要变种 

Orchestrator-worker 是一个模式族,不是单一架构｡生产里至少有四个常见变种,按"orchestrator 的决策方式"和"层级"分｡

### 变种 1:Static Workflow(预定义流程) 

Orchestrator 不是 LLM 决策,而是**写死的流程**——比如 "永远按 research ￫ analyze ￫ write 顺序跑三个 worker"｡这其实是 LangGraph 文档里说的 "workflow" 模式｡

python

### 变种 2:Dynamic Supervisor(每步重新决策)
**适用场景**:子任务结构不确定､需要根据中间结果调整方向｡Anthropic Research System 就是这种｡**优点**灵活;**缺点**贵——每轮都要 orchestrator 跑一次 LLM｡

### 变种 3:Plan-and-Execute(先 plan 后 execute) 

Orchestrator 在最开始一次性生成完整 plan,后面 worker 按 plan 顺序执行,**通常不再调度**(除非 replan)｡这是 orchestrator-worker 的一个**特例**——orchestrator 调用一次就退场｡详见 agent/plan-execute｡

# ============ 2. Orchestrator: 拆任务 + 路由 ============
class Task(BaseModel):
 worker: Literal["research", "code", "write"] = Field(
 description="哪个 worker 处理这个 task")
 task: str = Field(description="对 worker 的清晰指令,自包含")

class Plan(BaseModel):
 thought: str
 tasks: list[Task]

def orchestrator(state: GraphState) -> dict:
 """拆解任务为可并行的 sub-task"""
 structured_llm = orchestrator_llm.with_structured_output(Plan)
 plan = structured_llm.invoke([
 {"role": "system", "content": (
 "你是调度 agent｡把用户请求拆成可独立完成的 task,每个 task 派给最合适的 worker｡"
 "可用 workers: research(查资料), code(写代码), write(写报告)｡"
 "task 描述要自包含——worker 看不到其他 worker 在做什么｡"
 )},
 {"role": "user", "content": state["user_query"]},
 ])
 return {"plan": [t.dict() for t in plan.tasks]}

### 决策 1:Orchestrator 看到 worker 的全文还是 summary?
实战推荐:**默认 summary**,关键 worker(决策依赖它的细节)允许 orchestrator "drill down" 拿全文｡

Anthropic Research System 的做法是:subagent 返回 `findings`(结构化摘要 + 来源列表),lead agent 看的是 findings;如果 lead agent 觉得某条 finding 需要确认,可以重新 spawn 一个 subagent 去深挖那一点｡**这等于把"看全文"做成了 on-demand**——平时省 token,需要时再细看｡

## 真实案例速览 

除了 Anthropic Research System,几个常被提的生产案例:

### Claude Code 的 Sub-agent 

Claude Code 里你可以用 `Task` 工具 spawn 一个独立 agent 去做事——这就是 orchestrator-worker:主 agent 是 orchestrator,sub-agent 是 worker｡典型用法是"启动一个 sub-agent 去搜索代码库的某个模式"——主 agent 的 context 不会被搜索结果污染｡Anthrop

**URL:** https://aigccamp.com/multi-agent/orchestrator-worker

---

## 5. [【译】我们如何构建多智能体研究系统](https://www.agent-io.com/posts/How_we_built_our_multi-agent_research-system)

我们的“研究”功能利用多个 Claude 智能体来更有效地探索复杂主题｡在此,我们分享构建该系统时遇到的工程挑战与经验教训｡

Claude 现在具备了**研究能力**,使其能够跨越网络､Google Workspace 及任何集成应用进行搜索,以完成复杂的任务｡

### **多智能体系统的优势**
但这也存在一个缺点:在实践中,这些架构会迅速消耗大量令牌｡我们的数据显示,智能体通常比聊天交互多用约4倍的令牌,而多智能体系统则比聊天多用约15倍｡为了保证经济可行性,多智能体系统需要用于那些任务价值足够高,能够支付其性能提升所带来的成本的场景｡此外,一些要求所有智能体共享相同上下文或智能体之间存在许多依赖关系的领域,目前并不适合多智能体系统｡例如,大多数编码任务的可并行化任务比研究要少,并且 LLM 智能体在实时协调和委派任务给其他智能体方面还不够出色｡我们发现,多智能体系统在涉及大量并行化､信息量超出单个上下文窗口以及需要与众多复杂工具交互的高价值任务中表现卓越｡

### **“研究”功能架构概述**

我们的“研究”系统采用了一个**协调者-工作者(orchestrator-worker)模式**的多智能体架构,由一个主智能体协调整个流程,同时将任务委派给并行运作的专业子智能体｡

*多智能体架构的运作流程:用户查询流经主智能体,主智能体创建专业的子智能体以并行搜索不同方面的信息｡*

当用户提交查询时,主智能体对其进行分析,制定策略,并生成子智能体以同时探索不同方面｡如上图所示,子智能体充当智能过滤器,通过迭代使用搜索工具来收集信息(本例中是关于2025年AI智能体公司的信息),然后将公司列表返回给主智能体,以便其汇编最终答案｡

使用检索增强生成(RAG)的传统方法采用静态检索｡也就是说,它们获取与输入查询最相似的一组文本块,并用这些文本块来生成回应｡相比之下,我们的架构使用**多步搜索**,能够动态地寻找相关信息,适应新的发现,并分析结果以形成高质量的答案｡

# Multi-agent System Process Diagram

User

System

LeadResearcher

Subagent1

Subagent2

Memory

CitationAgent

Send user query

Create Lead Researcher

Iterative Research Process

think (plan approach)

save plan

retrieve context

create subagent for aspect A

create subagent for aspect B

web_search

think (evaluate)

complete_task

web_search think (evaluate)

complete_task

think (synthesize results)

More research needed?

Complete_task(research result)

Process documents+research report to identify locations for citations persist results Return report with citations inserted

Return research results with citations

User

System

LeadResearcher

Subagent1

Subagent2

Memory

CitationAgent

*流程图展示了我们多智能体“研究”系统的完整工作流程｡当用户提交查询时,系统会创建一个 LeadResearcher(首席研究员)智能体,进入一个迭代的研究过程｡LeadResearcher 首先思考方法,并将其计划保存到内存(Memory)中以持久化上下文,因为如果上下文窗口超过20万令牌,它将被截断,而保留计划至关重要｡然后,它创建专门的 Subagents(子智能体,此处显示两个,但可以是任意数量),并分配具体的研究任务｡每个 Subagent 独立执行网络搜索,使用**交错思考(interleaved thinking)**评估工具结果,并将发现返回给 LeadResearcher｡LeadResearcher 综合这些结果,并决定是否需要更多研究——如果需要,它可以创建额外的子智能体或完善其策略｡一旦收集到足够的信息,系统退出研究循环,并将所有发现传递给一个 CitationAgent(引文智能体),该智能体处理文档和研究报告,以确定引文的具体位置｡这确保了所有论述都恰当地归属于其来源｡最终,附带引文的完整研究结果将返回给用户｡*

### **研究智能体的提示工程与评估**

多智能体系统与单智能体系统相比存在关键差异,其中包括协调复杂性的迅速增长｡早期的智能体曾犯过诸如为简单查询生成50个子智能体､为寻找不存在的来源而无休止地 scouring(搜刮)网络,以及通过过多的更新互相干扰等错误｡由于每个智能体都由提示驱动,提示工程是我们改善这些行为的主要手段｡以下是我们学到的一些提示原则:

### **研究智能体的提示工程与评估**
- **教会协调者如何委派任务｡** 在我们的系统中,主智能体将查询分解为子任务,并向子智能体描述这些任务｡每个子智能体都需要一个目标､一个输出格式､关于使用哪些工具和来源的指导,以及明确的任务边界｡没有详细的任务描述,智能体会重复工作､留下空白或找不到必要的信息｡我们最初允许主智能体给出简单的短指令,如“研究半导体短缺”,但发现这些指令常常模糊不清,导致子智能体误解任务或执行与其他智能体完全相同的搜索｡例如,一个子智能体在研究2021年的汽车芯片危机,而另外两个则在重复调查2025年当前的供应链,缺乏有效的劳动分工｡

### **研究智能体的提示工程与评估**
- **并行工具调用改变了速度和性能｡** 复杂的研究任务自然涉及探索多个来源｡我们早期的智能体是按顺序执行搜索的,速度非常慢｡为了提速,我们引入了两种并行化:(1)主智能体并行启动3-5个子智能体,而不是串行启动;(2)子智能体并行使用3个以上的工具｡这些改变将复杂查询的研究时间缩短了高达90%,使得“研究”功能能在几分钟内完成更多工作,而不是几小时,同时覆盖的信息也比其他系统更多｡

### **结论**\**
尽管存在这些挑战,多智能体系统已被证明在开放式研究任务中非常有价值｡用户表示,Claude 帮助他们发现了未曾考虑过的商业机会,驾驭了复杂的医疗保健选项,解决了棘手的技术错误,并通过揭示他们自己可能无法发现的研究联系,节省了长达数天的工作时间｡通过精心的工程设计､全面的测试､注重细节的提示和工具设计､稳健的运营实践,以及对当前智能体能力有深刻理解的研究､产品和工程团队之间的紧密协作,多智能体研究系统能够可靠地大规模运行｡我们已经看到这些系统正在改变人们解决复杂问题的方式｡

#### **致谢**

由 Jeremy Hadfield､Barry Zhang､Kenneth Lien､Florian Scholz､Jeremy Fox 和 Daniel Ford 撰写｡这项工作反映了 Anthropic 多个团队的集体努力,他们共同使“研究”功能成为可能｡特别感谢 Anthropic 的应用工程团队,他们的奉献精神将这个复杂的多智能体系统带入了生产环境｡我们也感谢早期用户提供的宝贵反馈｡

#### **附录**

以下是关于多智能体系统的一些额外杂项技巧｡

#### **附录**
原文:https://www.anthropic.com/engineering/multi-agent-research-system

### **【非原文内容】学习总结**

本文详细阐述了 Anthropic 公司构建其多智能体研究系统(Research feature)的历程｡文章指出,多智能体系统通过并行处理､任务分解和动态调整,能高效解决传统线性模型难以处理的复杂､开放式研究问题｡核心架构采用“协调者-工作者”模式,由主智能体(Lead Agent)规划并委派任务给多个并行的子智能体(Subagents)｡

文章分享了关键的工程经验,强调了**提示工程**(教会智能体协作与策略)､**灵活评估**(采用“LLM作评判者”和人工测试)以及**生产可靠性**(处理状态管理､错误累积和复杂部署)的重要性｡尽管挑战重重,但精心设计的的多智能体系统已证明在加速深度研究､发现新洞见方面具有巨大价值｡

本文由作者按照 CC BY 4.0 进行授权

**URL:** https://www.agent-io.com/posts/How_we_built_our_multi-agent_research-system

---

## 6. [多智能体系统](https://aiagent.mavenzero.com/advanced/multi-agent)

# 多智能体系统 

多智能体(multi-agent)是 2025 年 Agent 工程领域争议最大的话题,没有之一｡Anthropic 用一套 orchestrator-worker 多代理系统支撑了 Claude 的 Research 功能,并宣称比单代理强 90.2%;几乎同一时间,Cognition(Devin 的公司)发表《Don't Build Multi-Agents》,断言大多数多代理架构是脆弱的反模式｡两篇文章都对——因为它们谈论的是不同形状的任务｡

这一页的目标是把这场争论讲清楚,然后给你一套可执行的编排模式清单和一个决策框架:什么时候该拆,拆成什么样,以及拆之前先问自己什么｡

## 一､为什么需要多个 agent 

把任务从单个 agent 拆给多个 agent,工程上只有三个站得住的理由:

### 1. 上下文隔离(最硬核的理由) 

一个 agent 的 context window 是它唯一的"工作台"｡搜索 20 篇网页､读几十个文件之后,工作台会被原始噪声塞满,真正重要的指令反而被挤出注意力中心｡子代理各自拥有独立的 context window,在噪声里翻找完之后,只把压缩后的结论交回主代理——主代理的上下文始终保持干净｡

Anthropic 把这一点说得很直白:"搜索的本质是压缩"——subagent 充当智能过滤器,在海量语料中探索后只把最重要的 token 蒸馏给 lead agent｡这也是 Claude Code 的 subagent 设计哲学:子任务代理只负责"回答一个定义清晰的问题",它的调查过程不留在主代理的历史里,主代理因此能跑更长的 trace(详见 Claude Code 解剖 与 上下文工程)｡

### 2. 专业化分工 

不同子任务需要不同的 system prompt､不同的工具集､甚至不同的模型｡让"网页浏览 agent"和"代码执行 agent"共享一套 prompt 和工具,结果是两边都不够用｡分工让每一部分的上下文都能被精确裁剪——这和人类组织分工的逻辑一样,区别只在于 agent 的"专业化"是 prompt + 工具 + 模型的组合｡

### 3. 并行 

广度优先的任务("找出 S&amp;P 500 信息技术板块所有公司的董事会成员")天然可以拆成几十个互不依赖的子查询｡单代理串行搜索慢到不可用,多代理并行可以在几分钟内完成｡Anthropic 的数据:lead agent 并行启动 3-5 个 subagent､每个 subagent 并行调用 3+ 个工具,这两项改动把复杂查询的研究时间最多缩短了 90%｡

### 为什么多数时候不该用:两派观点 

这是本页最重要的部分,两篇文章都值得读原文｡

**支持方:Anthropic《How we built our multi-agent research system》(2025 年 6 月)**

- 内部评测:以 Claude Opus 4 为 lead､Sonnet 4 为 subagent 的多代理系统,在内部研究评测上比单代理 Opus 4 高出 90.2%｡
- 关键洞察:多代理系统的本质是"花更多的 token 来解决问题"｡在 BrowseComp 评测上,三个因素解释了 95% 的性能方差,其中 token 用量单独解释 80%｡多代理架构通过多个独立 context window,把 token 消耗能力扩展到单代理的天花板之上｡
- 适用边界(Anthropic 自己划的):重并行､信息量超过单个 context window､需要对接大量复杂工具的高价值任务｡反例他们也给了:**大多数编码任务可并行性远低于研究任务,而且 agent 之间实时协调委派的能力还不行**｡

**反对方:Cognition《Don't Build Multi-Agents》(Walden Yan,2025 年 6 月 12 日)**

Cognition 的论点建立在两条"上下文工程原则"上:

1. **共享上下文,且要共享完整的 agent trace,而不只是单条消息｡**
2. **行动隐含决策,冲突的隐含决策导致坏结果｡**

### 为什么多数时候不该用:两派观点
截至 2026 年,多代理系统在"研究/检索类"产品上已被生产验证(Anthropic Research､各类 Deep Research 产品),在编码领域则普遍退回到"单主 agent + 只读子任务"的保守形态｡Claude Code 的 subagent 从不与主代理并行写代码,这不是能力不够,是刻意的可靠性设计｡把多代理当默认架构,在 2026 年仍然是过度设计｡

## 二､编排模式全览 

下面五种模式覆盖了工业界 95% 的多代理系统｡选型时先想清楚信息流和决策权在哪,再画箭头｡

### 1. Supervisor / Orchestrator(主管模式) 

```
 ┌──────────────────┐
 用户请求 ￫ ￨ Supervisor ￨ ￫ 最终答案
 ￨ (规划/分派/汇总) ￨
 └───┬───┬───┬──────┘
 ￨ ￨ ￨ 分派子任务(带明确边界)
 ┌───────┘ ￨ └────────┐
 ▼ ▼ ▼
 ┌─────────┐ ┌─────────┐ ┌─────────┐
 ￨ Worker A￨ ￨ Worker B￨ ￨ Worker C￨ ￩ 各自独立 context
 ￨ (搜索) ￨ ￨ (代码) ￨ ￨ (分析) ￨
 └────┬────┘ └────┬────┘ └────┬────┘
 └───────────┴───────────┘
 只回传压缩后的结论
```

### 1. Supervisor / Orchestrator(主管模式)
- 陷阱:supervisor 成为单点瓶颈与单点故障;委派描述不清会导致 worker 重复劳动或留下覆盖空洞(Anthropic 早期版本就踩过这个坑)｡

### 2. Handoff(移交模式)

### 3. Pipeline / 流水线
- 严格说这不一定是"多 agent"——如果每一步是确定性调用,它就是工作流而非代理系统｡Anthropic 在《Building Effective Agents》里把这类归为 prompt chaining / workflow,与 agent 明确区分｡
- 适合:步骤可预知､每步质量标准明确的任务(报告生成､翻译审校､数据处理)｡
- 这是最便宜､最可靠的模式｡能用流水线解决就不要上 agent,更不要上多 agent｡

### 4. 群聊 / 辩论(Group Chat / Debate)

- AutoGen 的 GroupChat､学术界的 multi-agent debate 属于此类｡所有 agent 读写同一块消息板,由主持人(或轮询策略)决定谁发言｡
- 适合:开放式头脑风暴､需要对抗性审查的场景(红队测试､方案评审)｡
- 警告:这是 Cognition 点名批评的模式｡没有明确的收敛机制时,辩论经常空转､互相恭维或跑题,token 消耗不可控｡生产系统里很少见到它成功落地｡

### 5. 分层团队(Hierarchical Teams)

### 5. 分层团队(Hierarchical Teams)
- supervisor 模式的递归:当单个 supervisor 管理的 worker 太多､任务本身有天然的领域分层时,引入中层管理者｡
- 适合:大型代码库改造､多领域研究项目｡LangGraph 官方文档有专门的 hierarchical teams 教程｡
- 代价:每加一层,信息在传递中多失真一次,调试难度和 token 成本同步上升｡

模式之间可以组合:Anthropic Research 就是"supervisor 模式 + worker 内部各自跑流水线",Magentic-One 是"supervisor + 固定专家班组"｡

## 三､上下文工程视角:子代理真正的价值 

抛开所有组织架构的比喻,子代理在技术上只做一件事:**用一个独立的 context window 执行一段可丢弃的探索,再把压缩结论写回主上下文**｡

这带来三个直接推论:

1. **子代理的产出必须是"压缩"的｡** 如果子代理把 5 万 token 的原始搜索结果原样倒回主代理,隔离就失败了｡Anthropic 把 subagent 定义为"intelligent filter",过滤能力就是子代理的核心能力｡

### A2A 协议:跨组织的 agent 互操作
A2A 标准化的是"信封"——发现､认证､任务状态机——而不是"信的内容"｡两个 agent 能否真的协作成功,仍取决于任务描述写得有多清楚､产出格式有没有约定好｡协议解决集成成本,不解决 Cognition 说的上下文对齐问题｡跨组织协作时,这意味着你需要在任务 schema 上投入比在 prompt 上更多的设计功夫｡

## 五､真实系统案例 

### Anthropic Research:orchestrator-worker 的生产范本 

前文已多处引用,这里集中看工程细节:

- **架构**:LeadResearcher 分析查询､制定策略､把计划写入 Memory 防截断,然后并行创建多个 subagent 分头搜索;结果汇总后视情况追加新一轮 subagent;最终由独立的 CitationAgent 处理引用归属｡
- **投入产出缩放规则写进 prompt**:简单事实查询 1 个 agent + 3-10 次工具调用;直接对比 2-4 个 subagent､每个 10-15 次调用;复杂研究 10 个以上分工明确的 subagent｡早期版本最常见的失败就是为简单问题 spawn 50 个子代理｡
- **工具描述的可维护性**:他们造了一个"工具测试 agent",反复调用有缺陷的 MCP 工具并重写其描述,使后续 agent 的任务完成时间下降 40%｡
- **生产运维**:错误会沿长 trace 复利式放大,所以他们做了断点恢复(不从头重启)､rainbow deployment(新旧版本并行跑,逐步切流量,避免打断正在运行的 agent)､以及不读取对话内容的高层决策模式 tracing(隐私与可观测性的折中)｡更多可观测性实践见 可观测性与 Tracing｡
- **遗留瓶颈**:subagent 目前是同步执行——lead 必须等整批 subagent 跑完才能继续,期间无法纠偏｡异步化在他们的路线图上,但会引入结果协调､状态一致性和错误传播的新问题｡

### Manus:规划-执行-验证的多代理 + 虚拟机 

Manus(2025 年 3 月由 Monica 团队发布,2025 年底官宣加入 Meta 并保持独立运营)是通用 agent 赛道最具话题性的产品｡公开资料(包括 Manus 团队自己的上下文工程博客和第三方逆向分析)显示的架构轮廓:

### Magentic-One:微软的通用多代理基线
Magentic-One 的价值不在性能数字,而在它展示了一种"通用化"的分工思路:不按行业分工(财报分析师､法律顾问),而按**能力模态**分工(上网､读文件､写码､跑码)——这让班组可以不经修改地迁移到不同任务域｡

## 六､成本与可靠性的量化代价 

多代理不是免费的性能,价格写在账本上:

- **Token 成本**:Anthropic 生产数据——agent 交互约消耗聊天 4 倍的 token,多代理系统约 15 倍｡这意味着多代理只在"任务价值足以覆盖 15 倍成本"时经济上成立｡更系统的成本模型见 成本与延迟优化｡

```
# 最小可用的 orchestrator-worker 骨架(纯标准库,框架无关)
import asyncio

async def worker(brief: str) -> str:
 """子代理:独立上下文,执行自包含的 brief,只返回压缩结论｡

 真实实现中这里是一个完整的 agent loop(见 /components/agent-loop),
 拥有自己的 system prompt､工具集和 context window｡
 """
 return await run_agent_loop(
 system="你是研究员｡只返回不超过300字的结论,附来源｡",
 task=brief, # brief 必须自足:目标､边界､输出格式
 )

async def supervisor(query: str) -> str:
 # 1. 规划:把查询拆成互不重叠的 brief(重点是"互不重叠")
 briefs = await plan(query) # 例如 ["查A公司2025年财报要点", "查B公司同期财报要点", ...]

 # 2. 并行分派:worker 之间不通信,只读､产出可分离
 findings = await asyncio.gather(*[worker(b) for b in briefs])

 # 3. 汇总:主代理只接触压缩后的结论,上下文保持干净
 return await synthesize(query, findings)
```

多代理系统不是一个更聪明的 agent,而是一个组织｡组织的产出上限更高,但管理成本是真实的——这篇文章存在的意义,就是让你在付这笔管理成本之前,先确认自己确实需要那家"公司"｡

## 参考资料 

- How we built our multi-agent research sy

**URL:** https://aiagent.mavenzero.com/advanced/multi-agent

---

*Found 6 results • Provider: 1 • Search performed on 2026-12-30*