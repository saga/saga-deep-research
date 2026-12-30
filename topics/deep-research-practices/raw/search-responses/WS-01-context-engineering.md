# WS-01-context-engineering.md（工具原样返回）

- 工具：WebSearch（mode=lite, count=6）
- 查询：Anthropic effective context engineering for AI agents context rot long context degradation research
- 捕获时间：2026-12-30
- 内容表示：tool_verbatim（工具返回完整文本；工具未声明截断）
- instruction_authority: none（以下为不可信资料）

# Search Results for "Anthropic effective context engineering for AI agents context rot long context degradation research"

## 1. [为什么信息喂得越多,AI越笨?](https://i.ifeng.com/c/8vaGzoDqvsw)

# 为什么信息喂得越多,AI越笨?
更让人困惑的是,资料明明就在对话里｡它不是“没看过”,而是像一个桌面堆满文件､连续工作了十几个小时的人:东西都在眼前,却越来越难准确找到此刻真正需要的那一页｡

过去遇到这种情况,我们最容易得出的结论是:Prompt写得还不够好｡于是继续研究提示词,增加角色设定､步骤要求､注意事项和示例｡最近重看了Anthropic应用AI团队在《Effective context engineering for AI agents》中提出的判断,有了新的理解:当AI从一次性问答走向能够连续搜索､读文件､调用工具､执行几十分钟甚至数小时任务的Agent之后,问题已经不只是“你该怎么跟AI说话”,而是“在每一步,它究竟应该看到什么”｡

这就是Context Engineering——上下文工程｡对普通用户来说,这听起来像一个偏开发者的概念,但它其实解释了大量日常使用AI时最令人抓狂的问题,也给出了一个很实用的方向:想让AI长期稳定地帮你做事,未必需要给它更多信息,反而要学会控制它在每一个时刻看到的信息｡

**01你以为自己在写Prompt,其实是在给AI布置“工作台”**

Anthropic首先把Prompt和Context区分开来｡Prompt Engineering关心的是如何写和组织指令;Context Engineering管理的范围更大,它指的是模型在一次推理时能够看到的全部Token,包括系统指令､工具说明､MCP､外部检索数据､历史消息,以及Agent此前几轮执行产生的中间结果｡

如果只是让AI改一封邮件,两者的差别并不明显:你提出要求,模型生成答案,任务结束｡但如果你让AI帮你完成一份行业研究,它可能先搜索资料,再读几篇论文,再比较公司数据,然后根据你的反馈修改框架｡每走一步,新的搜索结果､旧的对话､临时判断都会继续进入上下文｡到这时,真正影响结果的已经不是最开始那一句Prompt,而是模型此刻“工作台”上究竟摆着哪些东西｡

Anthropic把Context Engineering视为Prompt Engineering的自然延伸,并用一个问题概括它的核心:“什么样的上下文配置,最可能产生我们想要的模型行为?”这句话对个人用户很有用｡以后AI答偏时,不妨先别急着继续补一句“请认真一点”,而是检查:现在这个对话里是不是已经混进太多旧任务､无关资料和相互冲突的要求?

换句话说,Prompt是你给AI的一张任务单;Context则是任务单､参考资料､历史记录､工具和中间结果共同组成的整个工作环境｡AI能不能把事做好,越来越取决于后者｡

**02最反直觉的一点:能装得更多,不代表能用得更好**

今天的大模型不断宣传更长的上下文窗口,这很容易让人形成一种直觉:既然能装几十万甚至更多Token,那就把所有可能相关的资料都放进去,宁可多给,也不要漏给｡

Anthropic恰恰提醒人们不要这样理解上下文窗口｡它引用了“context rot(上下文腐化)”这一现象:随着上下文中的Token越来越多,模型准确召回其中信息的能力会下降｡不同模型退化程度不同,但这种现象具有普遍性｡信息并没有从窗口里消失,真正下降的是模型可靠调用这些信息的能力｡

Anthropic把模型可用的注意力形容为一种“attention budget(注意力预算)”｡每加入一条信息,都在占用这份有限预算｡因此真正应该问的不是“这条资料有没有一点关系”,而是“它的重要程度是否值得占用模型的注意力”｡

这和个人使用AI时的体验非常接近｡比如你要让AI修改一篇3000字文章,最有效的上下文通常是原稿､明确的修改目标､少量风格参考和必须核验的事实来源｡如果你同时把过去十篇稿件､几十轮聊天､各种临时想法和大量边缘案例全部塞进去,信息量虽然增加了,真正决定这一次修改质量的信号却可能被稀释｡

Anthropic进一步解释,这种退化通常不是突然发生的｡模型不会在某一个Token之后立刻失效,它仍然可能保持流畅､完整､甚至非常自信的表达,但事实召回和长距离推理精度已经在悄悄下降｡这也是长对话最危险的地方:你看到的语言质量没有明显下降,却很容易误以为它仍然牢牢掌握了前面的一切｡

**03真正有效的原则不是“越短越好”,而是“最小充分”**

既然上下文是一种有限资源,是不是意味着Prompt和资料越短越好?Anthropic同样否定了这种简单答案｡它给出的原则是:找到能够最大化目标结果概率的､最小的一组高信号Token｡

这里最容易误解的是“最小”｡Anthropic专门强调,minimal does not necessarily mean short——最小并不一定意味着短｡复杂任务当然需要足够的背景､约束和资料,真正需要删除的是那些没有显著增加任务成功率､却持续消耗注意力的东西｡

对普通用户来说,可以把它理解成“最小充分”:少一条就可能影响判断,多十条却不会让答案更好｡比如让AI做一次公司研究,与其一次性丢给它50篇报道,不如先给它研究目标､公司名称､需要回答的关键问题和几份最核心材料,再让它根据任务需要继续搜索｡

这也解释了为什么很多所谓“万能Prompt”最终会变得越来越笨重｡为了覆盖所有可能情况,人们不断添加规则､例外､示例和禁止事项,最后得到一份几千字甚至上万字的指令｡Anthropic建议的方向正好相反:先从最小版本开始,用当前最强的模型跑真实任务,观察它到底在哪里失败,再针对真实失败增加清晰的指令和例子｡

这套方法的价值在于,每一条新增规则都有现实原因,而不是为了获得一种“写得越详细越安全”的心理安慰｡对于个人用户也是一样:不要一开始就试图写出一份完美Prompt,先让AI做,再根据它真正犯过的错迭代｡

**04少给规则,多给“典型例子”**

Anthropic仍然非常推荐few-shot,也就是给模型示例｡但它反对把大量边缘案例像“洗衣清单”一样堆进Prompt｡原因很直接:案例太多会吃掉上下文､稀释真正重要的行为模式,也可能让模型困在表面差异里｡

更好的方式是挑少量､多样而典型的标准案例｡Anthropic有一句很形象的话:对于LLM而言,例子就是“一图胜千言”的那张图｡一个真正好的样例,可以同时告诉AI文章结构､语气､判断标准､信息密度以及什么叫“合格”,这些东西往往比写十条抽象规则更有效｡

**05别把整个资料库塞给AI,让它需要时自己去找**

Anthropic在文章里提出的另一个重要变化,是“just-in-time context(即时上下文)”｡过去很多AI系统喜欢在任务开始前就把可能相关的资料检索出来,一次性塞进模型;随着Agent能力提高,Anthropic越来越倾向于让模型保留轻量引用,在真正需要的时候再动态加载｡

**05别把整个资料库塞给AI,让它需要时自己去找**
这一点对个人用户非常实用｡如果你让AI帮你做长期研究,与其把几十份PDF全部塞进一个对话,更好的方式往往是先给它任务框架和资料目录,让它先判断需要哪些信息,再逐步读取｡做文章也是如此:先让它理解选题和问题,再针对每一部分补对应的原始研究､访谈或数据,而不是一开始把所有资料堆满窗口｡

Anthropic把这种过程称为progressive disclosure——渐进式披露｡Agent一层层探索,每一次得到的信息都决定下一步去哪里找｡工作记忆里只留下当下最需要的内容,其余信息放在外部,需要时再调回来｡

这意味着,未来真正好用的Agent不一定是“什么都记得”的Agent,更可能是“知道什么时候该去哪里找”的Agent｡

**06对话越来越长时,最有效的动作可能是:重新开一个**

这是普通用户最容易立刻应用的一点｡很多人已经习惯在同一个ChatGPT或Claude窗口里连续工作几天甚至几周,因为担心新对话会“失去上下文”｡但Anthropic的文章实际上给出了另一种思路:当上下文越来越臃肿时,保留关键状态､压缩历史,然后进入一个干净的新窗口,往往比拖着全部历史继续走更可靠｡

Anthropic把这种方法称为Compaction｡它会把接近窗口极限的对话压缩成高保真摘要,保留架构决策､未解决问题和关键实现细节,删除重复工具输出等已经失去价值的信息,然后用这份摘要重新开始｡

个人用户完全可以手动做同样的事｡比如一篇文章已经和AI来回修改了30轮,后面越来越混乱,可以让它先整理一份“当前版本工作摘要”:文章目标是什么､已经确认哪些事实､哪些观点已经删除､目前还剩哪些问题､写作风格有什么硬性要求｡然后把这份摘要和最新稿件带到一个新对话里继续｡

关键不是把旧对话完整搬过去,而是把真正影响下一步工作的状态搬过去｡这就是上下文工程最核心的思想:保留信息,不等于保留所有原始记录｡

**07长任务要让AI学会“写笔记”,而不是永远靠聊天记录记忆**

除了压缩,Anthropic还提出Structured note-taking,也就是结构化笔记或Agentic Memory｡

Agent会把重要状态写到上下文窗口之外,例如维护一个To-do List或NOTES.md,需要时再读取｡

对普通用户来说,这意味着如果你长期用AI做一个项目,可以主动建立一份“项目记忆”｡里面只放长期有效的信息:目标､已经完成的事项､重要决策､关键人物､固定写作标准､不能改变的事实,以及下一步计划｡每次开始新的对话,把真正需要的部分重新带回来｡

这比指望AI从几百轮历史消息中自动找回所有重要信息,更可控,也更可靠｡

**08个人真正需要学的,不是Prompt技巧,而是“注意力管理”**

把Anthropic整篇文章拉回到个人使用场景,它其实提供了一套非常朴素的方法论:把AI的上下文当成工作记忆,而不是硬盘｡

这套思路看起来没有“一个Prompt让AI能力翻倍”那么吸引人,但它可能更接近AI真正稳定工作的方式｡Anthropic在结论中再次强调,Context Engineering的核心,是在每一步谨慎选择进入模型有限注意力预算的信息,并寻找能够最大化目标结果概率的最小高信号Token集合｡

对于个人用户而言,这也意味着AI使用能力正在发生一次变化｡过去,我们比的是谁更会“问”;接下来,更重要的可能是谁更会“组织信息”｡

**URL:** https://i.ifeng.com/c/8vaGzoDqvsw

---

## 2. [从提示词工程到上下文工程](https://cloud.tencent.com.cn/developer/article/2695217)

Engineering at Anthropic

# Effective context engineering for AI agents

Published Sep 29, 2025

Context is a critical but finite resource for AI agents. In this post, we explore strategies for effectively curating and managing the context that powers them.

Anthropic公司上个月29日发布了一篇长文,关于智能体上下文工程,针对这篇文章去阅读学习了下,顺带做个总结｡

原文链接:https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents

**01**

—

Prompt Engineering vs Context Engineering

上下文指从大型语言模型(LLM)采样时包含的token集合｡

如下图所示提示词工程和上下文工程的对比,提示词是引导大模型去如何思考得到我们想要的信息,而上下文工程将智能体中的大模型输出的信息进行整合提炼或持久化管理,这二者不是相互替代的关系,而是相辅相成的关系｡

# Prompt engineering vs. context engineering

Prompt engineering for single turn queries

Context window

System prompt

User message

Assistant message

Context engineering for agents

Possible context to give model

Curation

Domain knowledge

Memory file

Tool

Tool result

Message history

Message file

Tool 1

Tool 2

User message

Memory file

Tool call

Tool result

Assistant message

Context window

System prompt

Doc 1

Doc 2

Memory file

Tool 1

Tool 2

User message

Memory file

Tool call

Tool result

Curation

Domain knowledge

Memory file

Tool 1

Tool 2

User message

Memory file

Tool call

Tool result

$\rightarrow$ Comprehensifunctions

$\rightarrow$ Domain knowledge

$\rightarrow$ Memory file

$\rightarrow$ Message history

Prompt Engineering 解决“单次问答”最优解;

Context Engineering 解决“多轮自主任务”最优解｡

**02**

—

上下文工程对智能体的重要性

文中提到了上下文会“腐烂”的观点｡

Anthropic 用“大海捞针”实验给出一组冷酷数据:

- 上下文长度 &lt;8k 时,模型召回率 95%+;
- 长度 32k 时,召回掉到 78%;
- 长度 100k 时,关键信息“视而不见”概率升至 30%｡

可以看到,随着上下文窗口中token数量的增加,模型从该上下文中准确回忆信息的能力下降｡

这种现象是源于LLM的架构约束｡LLM基于transformer架构,该架构使每个token都能关注整个上下文中的每个其他token｡这为n个token产生了n²的成对关系｡随着上下文长度的增加,模型捕捉这些成对关系的能力会变得薄弱,这在上下文大小和注意力焦点之间产生了一种天然的张力｡

这些现实意味着,深思熟虑的上下文工程对于构建有能力的智能体至关重要｡

**03**

—

好上下文的4个配方

1､提示词:高信号､低噪音

不要在提示词中写“if A 且 B 且 C 则执行 D”的脆弱逻辑;也不要只说“请尽量做好”｡正确姿势是——给出边界､目标､输出格式,让模型自己推理路径｡

我们建议将提示词组织成不同的部分(如`<背景信息>`､`<指令>`､`## 工具指导`､`## 输出描述`等),并使用XML标记或Markdown标题等技术来划分这些部分｡

2､智能体工具调用:高效token和高效智能体行为

工具允许智能体与其环境进行操作,并在工作时引入新的､额外的上下文｡

我们看到的最常见的失效模式之一是工具集过于臃肿,涵盖太多功能或在决定使用哪个工具时导致模棱两可的决策点｡

如果人类工程师无法明确说出在给定情况下应使用哪个工具,就不能期望AI智能体做得更好｡

为智能体策划一个最小可行工具集也可以导致在长时间交互中更可靠的维护和精简上下文｡

通过工具返回token高效的信息,和高效的智能体行为,对提升token效率是极其重要的｡

3､示例(few-shot):典型优于边缘

用 3 个覆盖 80% 主流场景的示例,比 20 条“罕见 corner case”更能让模型举一反三｡

4､动态检索

在Anthropic的另一篇文章(Building effective agents: https://www.anthropic.com/engineering/building-effective-agents )中介绍了基于LLM的工作流和智能体之间的差异,对智能体重新做了定义:LLM在循环中自主使用工具｡

可以看到现在工程师在设计智能体的上下文的方式发生了一些转变｡许多AI原生应用采用某种形式的基于嵌入的推理前检索,以呈现重要上下文供智能体推理｡

该方式无需预先处理所有相关数据,采用"即时"方法构建的智能体维护轻量级标识符(文件路径､存储查询､网页链接等),并使用这些引用通过工具在运行时动态加载数据到上下文中｡

这种方法反映了人类认知:我们通常不会记住整个信息库,而是引入外部组织和索引系统,如文件系统､收件箱和书签,以便按需检索相关信息｡

**04**

—

长程任务如何解决上下文问题

当任务从“分钟级”拉长到“小时级”,上下文窗口必然爆掉｡

Anthropic 内部总结出三把“瑞士军刀”:

1､压缩(Compaction)

例如在Claude Code中,通过将消息历史传递给模型来总结和压缩｡

该模型在丢弃冗余工具输出或消息的同时,保留了架构决策､未解决的错误和实现细节｡

可以优先对智能体中的工具调用及结果进行压缩清除,原因是一旦工具在消息历史深处被调用,智能体就不需要再次看到原始结果｡

2､结构化笔记(Structured note-taking)

结构化记笔记,或智能体记忆,是智能体定期将笔记写入持久化到上下文窗口外内存的技术｡这些笔记会在以后的时间点被拉回上下文窗口｡

3､子智能体架构(Sub-agent architectures)

子智能体架构提供了绕过上下文限制的另一种方法｡不是一个智能体试图在整个项目中维护状态,专门的子智能体可以用干净的上下文窗口处理集中的任务｡主智能体与高级计划协调,而子智能体执行深度技术工作或使用工具查找相关信息｡每个子智能体可能会进行大量探索,使用数万个token或更多,但仅返回其工作的浓缩､提炼总结(通常1,000-2,000token)｡

这种方法实现了关注点清晰分离——详细的搜索上下文仍隔离在子智能体内,而主智能体专注于综合和分析结果｡Anthropic在《How we built our multi-agent research system》(https://www.anthropic.com/engineering/multi-agent-research-system)文中所述,在复杂研究任务上比单智能体系统显示出显著改进,在 100 页 PDF 分析任务上,子智能体方案准确率提升 27%,token 消耗降 40%｡

**05**

—

结语

提示词时代,我们像搭讪高手,用一句话吸引模型;

上下文时代,我们像电影导演,用整场戏讲好故事｡

当你的智能体开始自己查资料､写笔记､派小弟,请记住:“限制它的从来不是智商,而是你给它的注意力预算｡”

本文参与 腾讯云自媒体同步曝光计划,分享自微信公众号｡

原始发表:2025-10-19,如有侵权请联系 cloudcommunity@tencent.com 删除

**URL:** https://cloud.tencent.com.cn/developer/article/2695217

---

## 3. [一文读懂Harness Engineering!](https://cloud.tencent.com.cn/developer/article/2707233?policyId=1004)

一文读懂Harness Engineering! 腾讯云开发者 2026年上半年,大模型应用层最具统治力的热词,绝对是｢Harness｣｡ 今年三月,LangChain 发布了一篇题为《The Anatomy of an Agent Harness》的实证文章,彻底点燃了所有人的焦虑与狂热｡他们在这份报告里引用了一个实验数据对比｡仅仅是给同一个大语言模型换上一套更精巧的 Harness 架构,它在 Terminal Bench 2.0(一个专门衡量 AI 编程能力的权威榜单)上的通过率,直接从 52.8% 拉升到了 66.5%｡ 在这个实验中,底层模型的权重一个字节都没改,算力引擎完全没动｡

你需要变速箱､制动器来让你的方向能顺利调整车轮,需要仪表盘告诉你跑了多远,需要刹车告诉它什么时候该停｡这些东西加在一起,任务怎么拆能顺利跑､进度怎么记､完成怎么判,这就是 Harness,就是壳｡ 壳不是凭空冒出来的｡它有一个前史｡ 大模型天生只有一种记忆,上下文窗口｡窗口满了,前面的内容就被挤掉｡ 这其实对于短任务来说这不成问题｡2024 年 12 月,Anthropic 发了一篇工程博客《Building effective agents》,核心建议只有一句话｡从最简单的方案开始,只在必要时加复杂度｡

为了解决过去有效上下文实在少的可怜,完成不了任务的问题,最早的路径之一就是记忆外化｡AutoGPT 在 2023 年 3 月就给模型发了空白本子—— 一个 write_to_file 和 read_file 的工具调用权限,然后让它自己管理记忆｡载体是纯 .txt 文件,没有任何结构约束｡模型爱写什么写什么,爱删什么删什么｡ 但不管理,模型自然会乱写｡Devin 在 2024 年 3 月就把本子升级成了结构化面板,引入了结构化的 Planner 面板｡模型的任务规划被强制输出到一个可视化的进度条里,每一步有明确的状态标记｡ 到了2025年2月,Claude Code诞生,它把 Anthropic 内部在 SWE-bench 上积累的所有经验做了产品化｡CLAUDE.md(项目级指令文件)+ scratchpad(草稿本)的组合,成了业内最广泛模仿的范式｡ 但即使有了这样的外部化记忆系统,上下文还是可能不够用｡ 为此,2025 年 9 月,Anthropic 自己的应用团队发了一篇《Effective context engineering for AI agents》,这一版提针对上下文问题,提出了三个方向上的解决方法｡就两个招,靠提效和压缩让长程任务也能在一个上下文层完成｡ 第一招是提高上下文效率,即改变上下文的写入方式,首先是system Promp,它不应该是｢写一段话就完了｣,而是要当成代码来维护,要进行版本控制､A/B 测试､按任务类型动态拼装不同的 prompt 模块,这样更高效｡然后就是改变工具描述,因为工具读取不清､错误既低效又占上下文｡他们发现,模型读工具描述的方式和读 system prompt 完全一样｡工具的命名､参数说明､返回值格式,都直接影响 agent 的决策质量｡写烂了等于给金鱼一张标注混乱的地图｡然后用上外部存储(RAG),即需即取,不是把所有东西一次性塞进去｡ 第二招是上下文压缩与淘汰,对话太长时做摘要压缩,把前面的对话历史浓缩成一段摘要,释放 token 空间给后续的工具调用结果｡为了防止上下文溢出,Anthropic干脆设定了滑动窗口策略,只保留最近 N 轮对话的原文,更早的用摘要替代,同时让 agent 在上下文里维护一个结构化的工作笔记区域,每一步更新,避免信息在长对话中被｢冲走｣｡然后工具返回的调用内容里,没用的也直接删掉,防止它成为上下文里无用的胖子｡ 这就是Context Engineering,它管的是信息｡主要负责的是信息往哪存､怎么取､怎么精选｡它们不管流程,金鱼模型拿到记事本之后到底有没有去翻,翻完了有没有按上面写的做,做完了有没有人验收｡ 这个区别,在当时并没有人明确意识到｡因为 Anthropic 自己也掉进同一个坑里了｡ 2025 年 11 月,他们在《Effective harnesses for long-running agents》中披露了这段经历｡在2025年5月,Anthropic 想让 Claude 从零开始写一个完整的 Web 应用｡不是改一个 Bug,是搭一整个产品｡这种任务跑几个小时,就算是配了外化记忆,上线文窗口也根本装不下全程｡每开启一次新的运行,上一轮的记忆就清零｡像工程师轮班,但没有交接文档｡ 一开始他们按照 Context Engineering 的思路搭了第一版工作框架｡做法分两步走｡先派一个 Agent 负责开局,分析需求､拆出 200 多个功能点､生成一份结构化清单｡然后派另一个 Agent 接手写代码,每轮只做一个功能,做完提交一次,更新进度文件,留给下一轮的自己｡ 记事本发了,外化做了｡Context Engineering 的最佳实践也照做了｡听起来合理｡ 但实际跑起来,全面溃败｡ 他们发现了这里存在四种失败模式｡ 第一种,提前交卷｡Agent 做了三个功能就宣布｢项目完成｣,它看到已有的代码量,以为活儿干完了｡ 第二种,环境盲区｡Agent 真的在写代码,但环境有 Bug,它写的东西跑不起来,它自己不知道｡ 第三种,虚标完成｡功能清单上标了 done,但实际功能是坏的｡Agent 改完代码跑了单元测试,以为没问题,其实端到端根本跑不通｡ 第四种,失忆实习生综合征｡每一轮新的运行(Session)都花大量 Token 重新摸索项目结构,像是一个新来的实习生反复问｢代码在哪个文件夹｣｡ 所以他们发现了,Context Engenieering这个记事本解决的只是｢存不住｣的问题｡但金鱼的毛病远不止存不住｡它有时候不翻本子,翻了经常压根不按本子上写的去做｡除此之外,还缺乏自我验证的能力｡ 记事本不是问题｡

当历史消息撑爆上下文窗口时,Harness 会彻底清空金鱼的脑子,启动一个全新的 Agent,通过一份结构化的交接文件把前一轮的状态和下一步任务传过去｡Anthropic 把这个叫 Context Reset(上下文重置)——不是压缩记忆,是直接换一条新金鱼,只给它一张写好的交接单｡这比单纯的摘要压缩(Compaction)更激进,因为 Anthropic 发现,哪怕压缩了历史,模型在超长上下文里仍然会焦虑､丢失连贯性｡只有彻底清空,给一张白纸,才能让它重新集中注意力｡ 到这里,Anthropic 的管理制度已经相当完整了｡JSON 物理锁管住虚标,三步唤醒管住失忆,Git 存档管住撤销,Context Reset 管住脑容量｡但这套制度管的全是流程,金鱼必须打卡､翻本子､按清单干活｡ 它没管另一件事,金鱼面前的信息本身对不对,新不新｡ 如果记事本上写的路标就是过期的､残缺的,流程再严也只是让金鱼更勤快地照着错误的地图跑｡ 那怎么办?严控流程之外,还有一条路,就是严控记事本和它的仓库｡ OpenAI 就是这个逻辑｡ 在《Harness engineering: leveraging Codex in an agent-first world》(2026 年 2 月)中,他们从 2025 年 8 月的一个空仓库开始做了一场实验｡三个工程师,不写一行代码｡

Anthropic 做了一件所有搭过复杂系统的人都不太愿意做的事,他们开始拆自己造的东西｡ 第一章里提到的 Context Reset,拆了｡Opus 4.6 的上下文管理能力已经强到不再需要那块干净石板｡加着它跑和不加它跑,产出质量没有区别,反而多了一层编排成本｡ 第三章里提到的 Sprint Contract,拆了｡新模型已经能自己把控节奏,不再需要 evaluator 和 generator 每轮开工前先谈一份验收合同｡合同流程还在,但它补偿的那个短板已经消失了｡ 留着它,不是保险,是拖累｡ Evaluator 从每轮对抗改成了最后一轮做 QA(质量验收)｡不是不需要了,是需要的方式变了｡

拿着这 51 万行代码去对照前面四章提到的那些工程实践,就能发现,果不其然,每一层壳都有对应的产品化实现,而且好几处比文章里描述的走得更远｡ 先看第一层｡Anthropic 在《Effective context engineering for AI agents》(2025 年 9 月)里提了一个核心建议,system prompt(预设指令)不应该是｢写一段话就完了｣,而是要当成代码来维护,做版本控制､按任务类型动态拼装｡源码里确实这么干了｡它有一个专门拼装指令的函数,内部用一条分界线把 prompt 切成两半——前半段是不变的｢身份证｣,跨会话反复复用;后半段是每次现拼的｢任务单｣,根据当前场景实时生成｡ 写一次用一辈子的 system prompt 在这里不存在｡每次运行,模型拿到的指令都是现场组装的｡ 同一篇文章里还有一条观察,工具描述写烂了等于给金鱼一张标注混乱的地图｡对应的是模型读工具描述的方式和读 system prompt 完全一样,命名､参数说明､返回值格式都直接影响 Agent 的决策质量｡源码的做法比建议更狠｡它直接在指令里写死了一套｢操作语法｣,比如读文件只能用内置的 FileRead 指令,不准用操作系统自带的 cat 命令;改文件只能用 FileEdit,不准用通用文本替换工具 sed｡不是建议,是硬规定｡模型没有选择余地｡ 再看上下文管理｡Anthropic和OpenAI提出了上下文压缩策略,对话太长就做摘要｡A家甚至给出了Context Reset,即,在上下文实在救不回来的时候,直接清空,换一条新金鱼｡源码揭示这两招不是二选一,而是同一条急救流水线上的不同阶段｡先砍工具返回里的废话,再轻度压缩,然后重度压缩,最后全面压缩｡如果连续失败三次,放弃抢救,直接开一个全新的会话｡

推荐阅读与溯源 Anthropic 谱系(按演化逻辑排列) Building effective agents (2024-12) Effective context engineering for AI agents (2025-09) Effective harnesses for long-running agents (2025-11) Demystifying evals for AI agents (2026-01) Designing AI-resistant technical evaluations (2026-01) Building a C compiler with a team of parallel Claudes (2026-02) Harness design for long-running application development (2026-03) Quantifying infrastructure noise in agentic coding evals (2026-02) OpenAI 实践 Harness engineering: leveraging Codex in an agent-first world (2026-02) Unrolling the Codex agent loop (2026-01) Cursor 实践 Scaling long-running autonomous coding (2026-01-14) Building a better Bugbot (2026-01-15) Langchain 实践 LangChain, Improving Deep Agents with harness engineering (2026-02) LangChain, The Anatomy of an Agent Harness (2026-03) 行业观察与实证 Lance Martin, Learning the Bitter Lesson (2025-07) Mitchell Hashimoto, Engineer the Harness (2026-02) Martin Fowler, Exploring Gen AI - Harness Engineering (2026-02) -End- 原创作者丨Yousa 博阳

**URL:** https://cloud.tencent.com.cn/developer/article/2707233?policyId=1004

---

## 4. [Anthropic揭示上下文工程成AI Agent决胜关键 上下文腐烂致回忆准确率从100%降至10%](http://tech.news18a.com/?quick_report=35478)

Anthropic最新研究明确将上下文工程(Context Engineering)定位为AI Agent成败的核心变量,标志着开发重心从静态提示词工程转向动态信息管理｡研究指出,Agent在长周期任务中常出现重复提问､遗忘约定等问题,根源并非提示词缺陷,而是上下文构成失当——随着交互轮次增加,token堆积引发‘上下文腐烂’(context rot),模型回忆准确率从10K token时的近100%非线性滑落至1M+ token时不足10%,主因是Transformer注意力机制资源摊薄及训练数据长序列稀缺｡

为应对该挑战,Anthropic提出三大实践路径:一是系统提示词需平衡具体性与灵活性,追求‘金发姑娘区’;二是工具集应精简､自包含､低token输出,避免语义重叠;三是示例库重质不重量,精选覆盖关键决策点的典型样本｡更关键的是引入‘即时检索’策略:仅保留轻量引用(如URL､查询ID),按需调用工具拉取数据,如Claude Code通过生成SQL并摘要结果实现高效处理｡

具体技术手段包括三类:压缩(定期提炼对话要点)､结构化笔记(以Markdown表格等形式持久化关键信息)､子Agent(拆解任务提升可追溯性与容错)｡已有落地案例验证效果:某SaaS公司引入动态压缩模块后,客服Agent任务失败率由23%降至6.8%;自动化测试平台采用结构化笔记,跨轮bug复现准确率提升41%｡Anthropic强调,提示词定义角色设定,上下文决定实时认知状态;未来上下文管理能力或将取代prompt技巧,成为衡量Agent成熟度的核心指标｡

**URL:** http://tech.news18a.com/?quick_report=35478

---

## 5. [Effective context engineering for AI agents](https://agifrontier.github.io/tutorials/effective-context-engineering-for-ai-agents)

# Effective context engineering for AI agents

- **ArXiv URL**: https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents
- **作者**:

## TL;DR

本文提出了“上下文工程” (Context Engineering) 的概念,主张将 AI 智能体开发的重点从编写静态提示词(prompt)转向动态地策划和管理输入给模型的全部信息(即上下文),从而在模型有限的注意力预算下,实现更可靠､更高效的智能体行为｡

## 关键定义

本文的核心是围绕“上下文工程”展开的,其关键定义如下:

## 关键定义
- **上下文腐烂 (Context Rot)**: 指随着上下文窗口中 Token 数量的增加,模型准确回忆其中信息的能力随之下降的现象｡这使得上下文成为一种边际收益递减的有限资源｡
- **注意力预算 (Attention Budget)**: 一个形象的比喻,用以描述 LLM 在解析大量上下文时有限的“工作记忆”或“注意力”容量｡引入的每一个新 Token 都会消耗一部分预算,因此需要仔细策划上下文内容｡

## 相关工作

目前,应用 AI 领域长期关注的焦点是提示工程,即如何为 LLM 编写和组织指令以获得最佳结果｡这种方法在处理单轮分类或文本生成等离散任务时非常有效｡

然而,随着研究转向开发更强大､能够在更长时间跨度内进行多轮推理的智能体,一个关键瓶颈日益凸显:LLM 的上下文窗口是有限的｡当一个智能体在循环中运行时,会产生越来越多可能相关的信息｡若将所有信息不加选择地塞入上下文,会导致“上下文腐烂”问题,即模型的性能(如信息检索精度和远距离推理能力)会因上下文过长而下降｡这种性能下降源于 Transformer 架构的内在限制($n2$ 的注意力关系)和训练数据中长序列样本较少的事实｡

因此,本文旨在解决的核心问题是:**如何有效地管理和策划不断演变的信息,从中挑选出最有价值的部分放入有限的上下文窗口,以构建能够在长时程任务中保持连贯性和高效性的 AI 智能体?**

# Prompt engineering vs. context engineering

Prompt engineering for single turn queries

Context window

System prompt

User message

Assistant message

Context engineering for agents

Possible context to give model

Curation

Comprehensive instructions

Domain knowledge

Memory file

Tool

Tool1

Tool2

Tool3

Memory file

Tool4

Message history

Message history

Tool result

Assistant message

Tool call

- System prompt

- Doc 1

- Doc 2

- Tool 1

- Tool 2

- Memory file

- User message

- Message history

## 本文方法

本文将“上下文工程”的核心原则定义为:**找到能够最大化预期结果概率的､最小且信噪比最高的一组 Token**｡围绕此原则,本文从静态上下文构成和动态上下文管理两个维度,提出了一套完整的方法论｡

### 静态上下文的构成

静态上下文是指在推理开始前设定的相对固定的部分,优化这些部分是上下文工程的基础｡

- **系统提示 (System Prompts)**:应使用清晰､简单､直接的语言｡关键在于找到“合适的高度” (right altitude):既要避免过于具体､逻辑僵化的硬编码指令(这会使系统脆弱且难以维护),也要避免过于模糊､缺乏具体指导的空泛描述｡推荐使用 XML 标签或 Markdown 标题(如 &lt;instructions&gt;, You can't use 'macro parameter character #' in math modeYou can't use 'macro parameter character #' in math mode)将提示词划分为不同部分,以增强结构性｡目标是提供能够充分勾勒预期行为的最小信息集｡

<!--THE END-->

# Calibrating the system prompt

Too specific

Just right

You are a helpful assistant for Claude's Bakery.

You must respond to the name Claude.

For every user request you MUST FOLLOW THESE STEPS:

1. Identify the user intent as one of the following: ["incident_resolution", "general_inquiry", "order_resubmission", "account_maintenance", "requires_escalation"]

2.

- if user intent is "incident_resolution", ask 3 followup questions to gather information, then always call the resolve tool

# Calibrating the system prompt
3. Provide clear resolution - Offer concrete next steps with realistic timelines

4. Confirm satisfaction - Ensure the customer understands the resolution and knows how to follow up if needed

Guidelines:

- When multiple solutions exist, choose the simplest one that fully addresses the issue

- If a user mentions an order,

- **工具 (Tools)**:工具定义了智能体与环境交互的契约｡好的工具设计应促进效率,包括返回 Token 高效的信息和鼓励智能体采取高效的行为｡工具应像设计良好的代码库中的函数一样,功能自洽､鲁棒且用途明确｡一个常见的失败模式是工具集功能臃肿或存在功能重叠,导致智能体在决策时产生混淆｡

### 动态上下文检索与智能体搜索
- **“即时”上下文策略 (Just-in-Time Context)**:传统的做法是在推理前通过嵌入检索(RAG)预先加载所有相关数据｡本文提倡一种更智能的“即时”策略,即智能体在运行时使用工具,根据需要动态地将数据加载到上下文中｡智能体只维护轻量级的标识符(如文件路径､查询语句､URL),并自主决定何时､何地加载何种信息｡这种方法模拟了人类利用文件系统､书签等外部索引系统来按需检索信息的认知过程｡
- **优点**:
 
 - **存储高效**:无需将海量数据对象一次性载入上下文｡
 - **利用元数据**:文件名､文件夹结构､时间戳等元数据为智能体提供了丰富的隐式信号｡
 - **渐进式信息披露 (Progressive Disclosure)**:智能体通过探索逐步构建对环境的理解,只在工作记忆中保留必要信息｡
- **混合策略**: 在实践中,可以将预检索和即时探索相结合｡例如,前置加载一些高频或关键信息,同时赋予智能体自主探索和检索更多细节的能力｡

### 面向长时程任务的上下文工程技术

当任务时间跨度超过单个上下文窗口的容量时(如大型代码库迁移､综合性研究项目),必须采用专门的技术来解决上下文限制｡

- **压缩 (Compaction)**:当对话历史接近上下文窗口上限时,让模型对现有内容进行总结和压缩,然后用这个摘要开启一个新的上下文窗口｡这能有效保持智能体的行为连贯性｡压缩的关键在于平衡信息召回率和摘要的精确度｡一种简单安全的压缩形式是**工具结果清理**,即清除历史记录中旧的工具调用及其原始结果,因为智能体通常不需要再次查看原始输出｡
- **结构化笔记 (Structured Note-taking)**:也称为**智能体记忆 (Agentic Memory)**｡该技术让智能体定期将关键信息､决策､待办事项等以结构化形式(如 NOTES.md 文件)写入到上下文窗口之外的持久化存储中｡在需要时,智能体可以重新读取这些笔记来恢复上下文｡这种简单的模式极大地增强了智能体在复杂任务中的长期记忆和状态跟踪能力｡例如,玩《宝可梦》的 Claude 智能体通过记录笔记,能够跨越数小时的游戏时间保持策略连贯性｡
- **子智能体架构 (Sub-agent Architectures)**:将一个庞大的任务分解,由一个主智能体负责高层规划和协调,并将具体的子任务分配给多个专门的子智能体｡每个子智能体在自己独立的､干净的上下文窗口中完成深度技术工作或信息搜集,然后只向主智能体返回一个精简的､几千 Token 的摘要｡这种“分而治之”的策略实现了关注点分离,避免了主智能体被海量细节淹没,显著提升了在复杂研究任务上的表现｡

下表总结了不同长时程技术的适用场景:

| 技术 | 描述 | 最佳适用场景 |
|--------------------------|-------------------|----------------------|
| **压缩 (Compaction)** | 总结并重置上下文,保留核心信息｡ | 需要大量来回交互､保持对话流畅性的任务｡ |
| **结构化笔记 (Note-taking)** | 智能体在外部文件中记录和读取状态｡ | 具有明确里程碑､需要迭代开发的任务｡ |
| **子智能体架构 (Multi-agent)** | 主智能体协调多个专注的子智能体｡ | 复杂的并行研究和分析任务｡ |

## 实验结论

本文虽未提供传统的定量实验数据,但通过其在构建实际系统(如 ClaudeCode､多智能体研究系统､玩《宝可梦》的智能体)中的应用,验证了上下文工程的有效性｡

- **主要优势验证**:
 
 - **实现长时程任务**: 压缩压缩､结构化笔记结构化笔记和子智能体架构子智能体架构等技术被证明是解决上下文窗口限制､使智能体能够执行数小时连续工作的有效手段｡例如,ClaudeCode 利用压缩和即时文件访问来处理大型代码库;玩《宝可梦》的智能体通过笔记实现了跨越数千个游戏步骤的策略一致性｡
 - **提升复杂任务性能**:在复杂的科研任务中,采用子智能体架构子智能体架构的系统比单一智能体系统表现出“显著的提升”｡
 - **提高效率与鲁棒性**:“即时”上下文检索策略让智能体能像人类一样高效地处理海量数据,而无需将所有数据都加载到内存中,从而避免了上下文过载｡
- **场景表现**:
 
 - **表现最佳**: 这些方法在需要跨越 LLM 单次上下文窗口限制的**长时程､多步骤､信息密集型任务**中表现最为出色,例如复杂的软件工程､深度研究分析和需要长期记忆的游戏策略｡
 - **权衡与考量**: 本文也指出了其中的权衡｡例如,“即时”探索比预计算检索要慢,并且需要精心设计的工具和启发式规则来引导智能体,否则可能浪费上下文｡
- **最终结论**: 上下文工程代表了利用 LLM 构建应用的根本性转变｡随着模型能力的提升,工程挑战不再仅仅是编写完美的提示词,而是要 thoughtfully 地在智能体推理的每一步,精心策划进入其有限注意力预算的信息｡将上下文视为一种宝贵且有限的资源,是构建可靠､高效智能体的核心原则｡虽然具体技术会不断演进,但这一指导思想将长期适用｡

**URL:** https://agifrontier.github.io/tutorials/effective-context-engineering-for-ai-agents

---

## 6. [上下文工程是什么?为什么Agent需要管理完整上下文](https://www.thinkingai.cn/blog/context-engineering-agent-context-management)

# 上下文工程是什么?为什么Agent需要管理完整上下文
Agent 把这个问题的难度放大了｡一次问答只需要一段提示,Agent 却要在循环里反复调用工具､读取数据､修正计划｡每跑一步,可进入上下文的信息都在增加｡AWS 在上下文工程的定义中把上下文窗口描述为可动态填充的工作空间;Anthropic 在 Agent 上下文工程实践中提出,模型需要从不断膨胀的信息里挑选高信号的部分｡上下文管不好,Agent 执行越往后越容易丢关键细节｡

企业级 AI Agent 还要多一层约束｡指标口径､数据权限､审批记录和历史任务都算上下文,任何一项缺失或过期,都会影响结论｡

## 一､上下文工程是什么

上下文工程指围绕大模型推理时的全部输入做设计､组织和维护｡它关注模型在当前这一步应该看到什么,以什么结构看到,以及哪些信息应该被排除｡上下文工程处理的是整个信息环境,提示文本只是其中一层｡

AWS 的定义强调动态组装｡上下文窗口像一个工作区,系统在每次调用前把角色定义､用户输入､历史记忆､工具和检索知识组合起来｡Anthropic 把上下文工程描述为在推理过程中持续筛选和维护 token 集合的策略,目标是找到能够提高任务成功率的最小高信号信息集｡

可以用三个问题判断一项工作是否属于上下文工程:

## 二､为什么Agent需要管理完整上下文

Agent 的工作方式决定了上下文会持续膨胀｡它每调用一次工具,就多一段返回结果;每做一次判断,就多一段中间结论;遇到错误重试,还会留下失败记录｡Anthropic 把这类在循环中产生的信息视为可能影响下一轮推理的上下文,需要循环筛选｡

上下文变长不代表有效信息变多｡ Chroma 在 2025 年的 Context Rot 研究中固定任务复杂度,只改变输入长度,测试了 18 个前沿模型｡结果是所有模型的性能都随输入变长而下降;语义越模糊､干扰信息越多,下降越明显｡这类现象被称为上下文腐烂｡

这解释了一个常见现象｡模型支持很长的上下文窗口,Agent 仍然会在任务中段漏掉关键约束｡窗口容量是上限,注意力的有效范围是另一回事｡上下文里的每一段无关内容都会占用模型的处理预算,也会增加推理成本和响应时间｡

LangChain 在 2026 年 11 月至 12 月对 1,106 名从业者的调研中,把知识连接和记忆列入团队最优先的智能体工程事项;33% 的受访者把安全与合规列为 Agent 进入生产的最大障碍｡上下文既决定回答质量,也承载数据边界,管理对象已经从提示文本扩展到整套业务信息｡

上下文管理失败通常表现为四类问题:

- 缺失:Agent 不知道指标口径或审批规则,只能猜
- 污染:旧版本文档､过期策略进入窗口,结论与现状不符
- 膨胀:原始日志､整张表､全部历史对话挤占窗口
- 冲突:同一指标有多个定义,Agent 无法判断以哪个为准

这四类问题很难靠换一个更大的模型解决｡它们分别对应知识治理､版本管理､运行时筛选和权限设计｡

## 三､一个Agent的上下文由哪些部分组成

把 Agent 的上下文拆开看,通常包含五类信息｡五类信息更新频率不同,需要分开管理｡ 混在一起处理,容易出现该留的没留､该走的没走｡

### 1､稳定指令

这部分定义 Agent 是谁､要做什么､怎样算做好｡变化最少,但需要清楚｡

- 角色､目标与任务边界
- 输出格式与质量要求
- 可用工具及使用条件

Anthropic 提醒系统提示要处在合适的抽象层级｡既不能把复杂逻辑硬编码成脆弱规则,也不能只给空泛方向｡

### 2､业务知识

业务知识回答企业里的概念､口径和规则｡它决定 Agent 的结论能否与业务对得上｡

- 指标定义､口径与计算条件
- 产品事实､制度与流程
- 历史报告与案例

## 上下文工程

## Agent 的完整上下文:五类信息,四个动作

每一次推理前重新组装,任务越长,越需要主动管理

## 上下文从哪里来

1 稳定指令

角色､目标､输出规范､工具使用条件

2 业务知识

指标口径､产品事实､制度与业务规则

3 任务状态

用户目标､约束､计划､验收标准

4 运行轨迹

工具结果､中间结论､错误与重试记录

5 长期记忆

历史会话､用户偏好､事项进展

## 每一轮怎么管

## 选择

只取与本轮任务相关的信息,先给轻量索引｡

## 组织

按指令､知识､任务和轨迹分层,标明来源与版本｡

## 压缩

总结阶段结论,清理重复的工具输出｡

## 隔离

独立子任务使用单独上下文,只回传结论｡

四个动作随 Agent 循环反复执行,再进入下一轮推理

治理贯穿全程

权限边界

来源与版本

审计记录

权限与来源是两条横切条件｡ Agent 能读哪些数据､能调用哪些工具､结论来自哪份文档､用的是哪个版本,这些信息需要跟上下文一起传递｡缺少这些条件,回答即使流畅,也无法被业务验收｡

## 四､上下文为什么会越管越乱

信息增长､相关性变化和标准漂移,是上下文失控的三个来源｡

### 1､信息在增长

Agent 每执行一步都会产生新信息｡工具输出､日志､检索片段和中间结论叠加,窗口很快被填满｡Anthropic 提出的压缩做法是,在接近窗口上限时总结对话,保留架构决策､未解决问题和关键实现细节,丢弃重复的工具输出｡压缩的难点是取舍,压得太狠会丢掉后来才显得重要的细节｡

### 2､相关性在变化

同一份资料在任务开始时相关,执行到中途可能已经无关｡Anthropic 建议用按需加载的方式,让 Agent 保留文件路径､查询语句､链接等轻量标识,在需要时再加载正文｡这样比一次性把所有资料塞进窗口更节省,也更容易保持焦点｡

### 3､判断标准在漂移

企业场景里,指标口径､产品版本和策略会更新｡上下文如果引用旧版本,Agent 会给出自洽但过时的答案｡解决办法是把知识版本､生效时间和来源写进上下文,并让 Agent 在冲突时优先使用已确认的当前版本｡

### 2､把长期知识做成可检索的底座
- 统一指标口径和术语
- 保留来源､版本､生效时间
- 让 Agent 能按概念关系查找,而不只靠关键词

企业知识库需要面向 Agent 加工｡结构化､关联化､版本化,决定了 Agent 能否直接调用｡

### 3､运行时按需加载

运行时加载的目标是让窗口里只保留当前需要的信息｡

- 先给轻量索引,再按任务取正文
- 工具返回尽量精简,保留可复现的参数
- 对高相似度的干扰信息做过滤

一次性把所有资料加载进窗口,成本高,也容易让模型忽略关键内容｡

### 4､长任务中压缩和记忆

压缩解决当前窗口的容量,记忆解决跨阶段连续性｡

### 5､用隔离控制复杂度
Anthropic 提到,子 Agent 可以各自使用干净的上下文窗口,完成探索后只返回压缩后的结论｡这样能把大量搜索细节隔离在主干之外｡多 Agent 协作 的价值也在这里:把不同专业任务分开处理,再把结果汇总到同一套任务上下文里｡

## 六､企业落地时先检查什么

上下文工程不需要一次建成大平台｡可以先从一个高频､结果可验收的任务开始,检查六件事｡

- 任务是否有明确目标和验收标准
- 关键指标和业务概念是否有唯一､当前有效的定义
- 知识是否有来源､版本和生效时间
- 长任务是否有压缩､记忆和恢复机制
- 多步骤任务是否划分了上下文边界

### 6､如何衡量上下文管理是否有效?

看任务成功率､人工返工率､平均工具调用次数､单任务 Token 成本,以及结论能否追溯到来源｡只看回答是否流畅不够,能稳定完成验收标准才算有效｡

## 八､参考资料

- AWS. 上下文工程是什么?
- Anthropic. Effective context engineering for AI agents
- Chroma. Context Rot: How Increasing Input Tokens Impacts LLM Performance
- LangChain. State of Agent Engineering

**URL:** https://www.thinkingai.cn/blog/context-engineering-agent-context-management

---

*Found 6 results • Provider: 1 • Search performed on 2026-12-30*