# WS-06-mas-failure.md（工具原样返回）

- 工具：WebSearch（mode=lite, count=6）
- 查询：why do multi-agent LLM systems fail MAST failure taxonomy citation attribution hallucination evaluation
- 捕获时间：2026-12-30
- 内容表示：tool_verbatim（工具返回完整文本；工具未声明截断）
- instruction_authority: none（以下为不可信资料）

# Search Results for "why do multi-agent LLM systems fail MAST failure taxonomy citation attribution hallucination evaluation"

## 1. [多智能体AI系统为什么总是“团队翻车”?加州大学伯克利分校揭秘AI团队合作的14种失败模式_腾讯新闻](https://news.qq.com/rain/a/20250731A04NUT00)

多智能体AI系统为什么总是“团队翻车”?加州大学伯克利分校揭秘AI团队合作的14种失败模式 这项由加州大学伯克利分校的Mert Cemri､Melissa Z. Pan等研究团队完成的突破性研究,于2025年1月发表在arXiv预印本平台上｡论文全称为《Why Do Multi-Agent LLM Systems Fail?》,感兴趣的读者可以通过arXiv:2503.13657v2访问完整论文｡这是首个系统性分析多智能体AI系统失败原因的大规模研究｡ 多智能体AI系统就像是让多个AI"员工"组成一个团队来完成复杂任务,比如让一个AI负责写代码,另一个AI负责检查错误,还有一个AI负责测试功能｡这种"团队作战"的方式听起来很美好,理论上应该比单个AI更强大,但现实却让人大跌眼镜｡研究团队发现,即使是最先进的多智能体系统,失败率也高得惊人——有些系统的成功率只有30%左右,这意味着十次任务中有七次都会搞砸｡ 就像人类团队一样,AI团队也会出现各种"团队翻车"的情况:有时是因为任务分配不清楚,AI们不知道自己该干什么;有时是因为沟通不畅,一个AI说的话另一个AI理解错了;还有时是因为质量把关不严,明明做错了却没人发现｡但与人类团队不同的是,AI团队的失败模式更加复杂和难以预测｡ 研究团队花费了大量时间,像侦探一样仔细分析了200多个AI团队的"工作录像"——这些录像记录了AI们是如何一步步完成任务,又是如何一步步搞砸的｡每个录像平均包含超过1万5千行对话内容,相当于一本中等厚度的书｡通过这种"解剖"式的分析,他们发现了14种不同的失败模式,就像医生发现了14种不同的"团队合作综合症"｡ 这项研究的创新之处在于,它不仅仅是简单地统计"成功了多少次,失败了多少次",而是深入挖掘每一次失败背后的具体原因｡研究团队还开发了一套自动化的"AI团队诊断工具",就像给AI团队配了一个专业的"团队心理医生",能够快速识别出团队哪里出了问题｡ 更重要的是,这项研究揭示了一个令人深思的现象:仅仅提升单个AI的能力并不能解决团队合作的问题｡就像一支篮球队,即使每个球员都是顶级选手,如果缺乏有效的战术配合和沟通机制,整个团队的表现反而可能不如配合默契的普通球队｡这意味着,要让AI团队真正发挥作用,我们需要重新思考如何设计AI之间的协作机制｡ 一､AI团队失败的三大"病症" 研究团队通过对200多个AI团队案例的深入分析,发现了AI团队失败的三大根本性问题,就像三种不同类型的"团队病症"｡ 第一种病症叫做"规格说明书问题",占所有失败案例的41.77%｡

以ChatDev为例,它生成的国际象棋程序通过了所有轮次的验证,但实际运行时却存在严重漏洞,比如接受无效移动｡问题在于,验证AI只进行了浅层检查,如代码编译和注释检查,而没有验证程序是否符合实际的游戏规则或利用在线知识进行深度检查｡这就像汽车工厂的质检员只检查外观是否美观,却不测试发动机是否能正常启动｡ 二､AI团队的14种具体"翻车"方式 在三大类问题下,研究团队识别出了14种具体的失败模式,每一种都有其独特的表现形式和潜在原因｡ 在规格说明书问题类别中,最常见的是"不遵守任务规格",占所有失败的10.98%｡

无验证或验证不完整"占6.82%,"验证错误"占6.66%,这些都反映了AI团队在质量控制方面的严重不足｡ 三､验证机制:并非万能的"质检员" 研究团队特别关注了验证机制在AI团队中的作用,因为许多人认为只要给AI团队配一个"质检员"就能解决大部分问题｡然而,现实情况却让人大跌眼镜｡ 验证失败确实是一个突出问题,不正确或不完整的验证加起来占所有失败的13.48%｡这个比例相当可观,说明质量控制确实是AI团队的一个重要薄弱环节｡研究结果部分支持了最近一些强调验证智能体重要性的研究观点｡ 配备专门验证机制的系统,如MetaGPT和ChatDev,在总体失败次数上确实比没有专门验证机制的系统表现更好｡这似乎证实了"质检员很重要"的直觉｡然而,这种改善却远远没有达到人们的期望｡ 最令人困惑的是,即使有了验证机制,AI团队的整体成功率仍然低得令人震惊｡ChatDev在ProgramDev数据集上的正确率只有33.33%,这意味着三次任务中有两次会失败,而且这还是在处理一些相对简单的编程任务时,比如实现井字游戏､国际象棋和数独游戏——这些都是网上有大量参考资料的经典程序｡ 更让人意外的是验证失败的具体表现｡

这个相对简单的架构改变带来了显著的改善,在ProgramDev数据集上实现了15.6%的绝对改进｡ 这个结果表明,多层次验证确实是有效的｡就像制造业中的多道质检程序一样,仅仅依靠最终阶段的低层次检查是不够的｡强大的AI团队需要模块化的单元测试机制,就像复杂软件系统一样｡ 然而,研究团队也发现了一个重要问题:如果AI团队在有验证机制的情况下仍然失败,责任全在验证机制吗?答案是否定的｡验证应该作为最后一道防线,如果问题在早期阶段就出现了,而验证机制未能发现,那么问题的根源可能在前面的环节｡

然而,这些结果也揭示了一个重要问题:即使是成功的干预,改善幅度也相对有限｡特别是在原本成功率就很低的任务上,即使有了15.6%的绝对改进,ChatDev的成功率仍然只有40.6%,这意味着十次任务中仍有六次会失败｡ 更重要的是,研究团队使用他们开发的MAST工具对干预前后的失败模式进行了详细分析｡结果显示,虽然大多数失败模式都有所减少,但并没有被完全消除｡这就像给病人用了药,症状有所缓解,但疾病的根源仍然存在｡ 这些发现表明,简单的修补措施虽然有用,但不足以解决AI团队协作的根本问题｡

高可靠性组织的研究表明,良好定义的设计原则可以预防这种失败｡ 然而,干预实验也揭示了一个更深层的挑战｡虽然这些干预带来了统计上显著的改进,但并没有消除所有失败模式,而且任务完成率要么略有改善(对于本来就表现较好的任务),要么仍然保持在较低水平｡这表明,要实现高可靠性,可能需要对智能体组织､沟通协议､上下文管理和验证集成进行更根本性的改变｡ 研究团队通过MAST框架的分析发现,理解这些根本原因对于设计有效的干预措施至关重要｡仅仅治标不治本的方法无法解决核心设计缺陷｡这就像医生需要诊断疾病的根本原因,而不是仅仅治疗症状｡

系统还可以受益于自适应阈值调整,其中置信度阈值被动态调整｡ 虽然通常被视为单智能体属性,但记忆和状态管理对多智能体交互至关重要,可以增强上下文理解并减少沟通中的歧义｡一些研究引入了操作系统启发的上下文管理以扩展上下文窗口,或者使用结构化､可重放的日志来迭代记录和完善智能体行动,促进动态任务分解和持续改进｡ 七､MAST:首个AI团队"体检工具" 研究团队开发的MAST(多智能体系统失败分类法)不仅仅是一个学术概念,更是一个实用的诊断工具,就像给AI团队配备了一个专业的"团队心理医生"｡ MAST的开发过程本身就是一个严谨的科学研究｡研究团队采用了"扎根理论"这种质性研究方法,就像考古学家一样,一层层地挖掘和分析AI团队失败的深层原因｡他们分析了7个流行的多智能体系统框架,涉及200多个任务,每个任务的对话记录平均超过1万5千行文本｡ 为了确保分类法的可靠性,研究团队进行了严格的标注者间一致性研究｡三名标注者独立分析了15个案例,最终达到了0.88的Cohen's Kappa分数,这在学术界被认为是"几乎完美的一致性"｡这就像三个医生对同一批病例进行诊断,诊断结果高度一致,说明诊断标准是可靠的｡ 更重要的是,MAST具有良好的泛化能力｡当研究团队将其应用到开发过程中未使用的新系统(Magentic-One和OpenManus)和新基准测试(GAIA和MMLU)时,仍然实现了0.79的Cohen's Kappa分数,证明MAST能够适用于不同类型的AI团队和任务｡ 为了使MAST能够大规模应用,研究团队还开发了一个自动化的LLM评判管道｡这个工具使用OpenAI的o1模型作为"智能诊断师",能够自动识别AI团队执行过程中的各种失败模式｡经过验证,这个自动诊断工具达到了94%的准确率和0.77的Cohen's Kappa分数,这意味着它基本上可以替代人工专家进行失败模式识别｡ MAST的实用价值在研究团队的案例研究中得到了充分体现｡在对ChatDev和AG2系统进行干预实验时,MAST不仅能够识别干预前的问题所在,还能够准确评估干预后的效果｡ 通过MAST分析,研究团队发现拓扑结构改变比提示词改进更有效｡这种发现对于AI团队的开发者来说具有重要的指导意义:与其花大量时间优化提示词,不如重新思考团队的组织架构｡ MAST还揭示了一个有趣的现象:不同的AI团队系统有着截然不同的"失败画像"｡AppWorld系统主要受过早终止问题困扰,而OpenManus系统则主要面临步骤重复问题｡这种个性化的失败模式分析,为针对性的系统优化提供了精确的指导｡ 研究团队将MAST工具完全开源,包括200多个对话轨迹､LLM评估管道和详细的专家标注｡这种开放共享的做法将有助于整个AI研究社区共同推进多智能体系统的发展｡

**URL:** https://news.qq.com/rain/a/20250731A04NUT00

---

## 2. [深入解读多智能体(Multi-Agent)系统失败的根源](https://cloud.tencent.com/developer/article/2698337)

来自加州大学伯克利分校的一篇最新研究论文《Why Do Multi-Agent LLM Systems Fail?》就用一张图(Figure 1)毫不留情地揭示了真相:在某些任务上,像ChatDev这样的系统,成功率只有33.3%,而HyperAgent更是低至25.3%｡这就引出了一个灵魂拷问:为什么这些看起来聪明的AI智能体,组队之后反而变得“不靠谱”了? 它们究竟在哪个环节掉了链子?是单个AI不够聪明,还是团队协作出了问题?今天,我们就来一起剖析这篇来自伯克利AI研究实验室(BAIR)的重磅论文｡

这些AI团队在实际运行中,常常会陷入各种奇怪的困境:有的团队会无休止地重复同一个步骤,陷入“死循环”;有的团队成员之间仿佛有“沟通障碍”,一个成员发现了关键信息却不告诉队友;还有的团队在完成任务后,负责“质检”的AI只是草草看一眼就宣布“大功告成”,结果交付的是一堆有bug的代码｡这些问题的存在,严重阻碍了MAS从“有趣的玩具”走向“可靠的工具”｡如果一个AI软件开发团队的成功率只有30%,你敢把公司的核心项目交给它吗?显然不敢｡因此,系统性地理解MAS为什么会失败,并找到问题的根源,就成了推动该领域发展的关键瓶颈｡这正是这篇伯克利论文的价值所在｡它试图填补“现象”与“本质”之间的空白,为我们提供一个清晰的诊断框架｡二､论文贡献:MAST分类法——AI团队的“失败病理图”这篇论文最大的贡献,就是提出了一个名为MAST(Multi-Agent System Failure Taxonomy,多智能体系统失败分类法)的框架｡你可以把它想象成一张为AI团队准备的､详尽的“失败病理图”｡当一个AI团队任务失败时,我们可以用MAST来精确诊断,问题到底出在了哪里｡MAST是通过对7个主流MAS框架､超过200个任务的执行轨迹进行地毯式分析后,经验性地总结出来的｡它将MAS的失败模式归纳为三大类,共14个细分项｡这三大类分别是:1. 规范问题 - “蓝图本身就有问题”这类失败源于系统设计和任务定义的根源性缺陷,占比高达 41.77%｡这说明,很多时候AI团队失败,不是因为“员工”不行,而是因为“公司制度”和“项目需求”就不清楚｡形象类比:想象一下,你拿到一份宜家家具的组装说明书,但说明书本身就画错了､缺步骤､或者对零件的描述模棱两可｡那么,无论你多聪明,都很难正确地组装起来｡具体失败模式:不遵守任务规范 (10.98%):AI没有遵循用户的核心要求｡比如,用户要求写一个“每天随机生成一个新单词”的Wordle游戏,结果AI给了一个固定的单词列表｡步骤重复 (17.14%):这是最常见的失败模式之一!AI团队在一个或多个步骤之间反复横跳,无法向前推进｡这通常是因为系统的流程设计不合理,导致AI陷入了逻辑闭环｡不遵守角色规范 ( 0.5%):扮演“程序员”的AI突然开始做起了“产品经理”的活,导致角色混乱｡丢失对话历史 ( 3.33%):聊着聊着,AI突然“失忆”了,忘记了前几轮的对话内容,导致上下文断裂｡不清楚终止条件 ( 9.82%):任务明明已经完成了,或者已经陷入了无法解决的困境,但AI团队还在“努力”地工作,不知道该停下来｡ 2. 智能体间失调 - “团队协作和沟通一团糟”这类失败发生在智能体之间的交互过程中,占比 36.94%｡即使“蓝图”是完美的,但如果团队成员之间不能有效协作,项目一样会失败｡形象类比:一个施工队,图纸没问题,但瓦工不跟木工沟通,电工无视了水管工的警告,每个人都“埋头干自己的”,结果必然是一场灾难｡具体失败模式:未能请求澄清 ( 11.65%):当一个智能体拿到模糊或不完整的信息时,它没有选择去问队友,而是基于错误的猜测继续工作｡信息隐瞒 ( 1.66%):一个智能体明明知道关键信息,却没有分享给需要它的队友｡论文中的图5给出了一个绝佳的例子:一个“主管AI”让“手机AI”去登录账户,但提供的用户名a@mail.com是错的｡“手机AI”尝试登录失败后,它内部的API文档其实提示了正确的用户名格式应该是电话号码,但它并没有把这个关键信息告诉主管,只是反复说“登录失败”｡结果主管AI也傻傻地继续尝试,最终任务失败｡ 推理-行为不匹配 ( 13.98%):这是另一个高频失败模式｡AI在自己的“内心思考”(Reasoning)中已经得出了正确的计划或结论,但在实际执行(Action)时却做了另一件事｡这就像一个人心里想“我应该右转”,但手上方向盘却往左打了｡任务偏离 ( 7.15%):团队聊着聊着就“跑题”了,开始解决一个完全不相干的问题｡忽略其他智能体的输入 ( 0.17%):队友给出了明确的建议或结果,但某个AI完全无视,依然我行我素｡ 3. 任务验证问题 - “质检环节形同虚设”这类失败发生在任务的最后阶段,即对产出物进行检查和验证时,占比 21.30%｡这是保证最终交付质量的最后一道防线,一旦失守,前面的所有努力都可能白费｡形象类比:一个软件公司,开发团队辛辛苦苦写完代码,但QA(质量保证)团队只是检查了一下代码能不能编译通过,完全没测试核心功能是否正常,就直接打包上线了｡

通过MAST这个框架,我们第一次能够如此清晰地看到,MAS的失败是一个复杂的､多层次的系统性问题｡它远不止是“LLM遵循指令能力不行”这么简单,更多的是系统设计､协作流程和质量控制的失败｡这正是这篇论文最核心的洞见｡三､研究方法:如何科学地给AI团队“看病”?你可能会好奇,伯克利的这群研究者是如何得出MAST这个“诊断手册”的?他们的方法非常严谨,充满了科学精神,主要分为三步:第一步:扎根理论 - 从零开始,让数据说话这可能是整个研究中最独特的一点｡

这是一个非常高的分数,在学术上被认为是“强一致性”,充分证明了MAST分类法的可靠性和无歧义性｡ 第三步:LLM-as-a-Judge - 训练一个AI“诊断专家”手动分析成千上万的失败案例是不现实的｡为了让MAST能够被大规模应用,研究者们训练了一个基于LLM的自动化标注工具,也就是所谓的“LLM作为评判者”｡如何实现? 他们给一个强大的LLM(OpenAI的o1模型)提供了MAST中每一项失败模式的详细定义,并附上了一些典型的示例(这是一种“小样本学习”或Few-shot Learning技术)｡

一个能花10个小时和100美元完成任务的AI团队,远不如一个能花10分钟和1美元完成同样任务的团队有价值｡未来的研究需要将这些维度也纳入考量,构建一个更全面的MAS评估和优化体系｡总而言之,这篇来自伯克利的论文,就像一位冷静而睿智的医生,为当前火热但混乱的MAS领域进行了一次彻底的“体检”｡它提出的MAST分类法,为所有MAS的开发者和研究者提供了一面宝贵的镜子,让我们能看清自己系统的弱点,并朝着构建更健壮､更可靠､更高效的AI团队迈出坚实的一步｡参考文献论文名称: Why Do Multi-Agent LLM Systems Fail? Learning for LLMs第一作者: 加州大学伯克利分校论文链接: https:arxiv.orgabs2503.13657v2发表日期: 2025年4月22日GitHub:https:github.commulti-agent-systems-failure-taxonomyMAST.git你好,我是唐国梁Tommy,专注于分享AI前沿技术｡#多智能体 #AIAgent #LLM #AI大模型 #唐国梁Tommy #AIGC #智能体Agent #AI前沿技术

**URL:** https://cloud.tencent.com/developer/article/2698337

---

## 3. [Why Do Multi-Agent LLM Systems Fail?](https://www.swiftscholar.net/zh/paper/6a054405a3c555e0407ea2f3)

Why Do Multi-Agent LLM Systems Fail? 论文基本信息 1.1. 标题 论文标题为 Why Do Multi-Agent LLM Systems Fail?(《为什么基于大语言模型的多智能体系统会失败?》),核心主题是系统研究当前基于大语言模型的多智能体系统(MAS)的失败模式,归纳分类失败的根本原因,构建标准化的失败分类体系和大规模标注数据集,为后续开发更鲁棒的多智能体系统提供实证基础和研究方向｡ 1.2. 作者与隶属机构 主要作者包括Mert Cemri､Melissa Z. Pan､Shuyi Yang等,共11位作者,其中绝大多数来自加州大学伯克利分校(UC Berkeley),Shuyi Yang来自意大利联合圣保罗银行(Intesa Sanpaolo),三位第一作者为平等贡献｡UC Berkeley是当前全球AI领域,特别是大语言模型与智能体方向的顶级研究机构,产出了大量该领域的标志性成果｡ 1.3. 发表出处 该论文目前发布在arXiv预印本平台,尚未正式发表在期刊或会议｡arXiv是计算机科学领域最权威的预印本平台,接受领域内最新研究的开放分享｡ 1.4. 发表年份 发布于2025年｡

本文的研究目标是系统识别并分析MAS的失败模式: 构建了MAST-Data,一个包含1600+条来自7个流行MAS框架的标注执行轨迹的大规模数据集,是第一个面向MAS失败动力学研究的公开数据集; 提出了第一个多智能体系统失败分类体系MAST,通过专家人工迭代标注验证,最终得到14种独特的失败模式,分为3大类,交互标注者一致性kappa达到0.88,分类定义清晰可靠; 开发了基于LLM-as-a-Judge的可扩展标注流水线,与人类标注的一致性达到kappa 0.77,可用于大规模自动化标注; 基于MAST和MAST-Data分析了不同大模型(GPT-4､Claude 3､Qwen2.5､CodeLlama)和不同任务(编程､数学､通用任务)的失败模式分布,证明改进MAS设计可以获得显著性能提升,给出了明确的未来研究路线图｡

核心贡献/主要发现 本文的核心贡献包括四点: 数据集贡献:开源了MAST-Data,第一个大规模MAS失败数据集,包含1642条来自7个MAS框架､4个模型家族的标注执行轨迹,附带人工标注的MAST-Data-human子集,填补了该领域的数据空白｡ 分类体系贡献:提出了MAST,第一个经过严格人工验证的､基于实证的MAS失败分类体系,共14种细粒度失败模式分为3大类,提供了统一的术语框架来定义､理解和诊断MAS失败｡ 工具贡献:开发了与MAST集成的可扩展LLM-as-a-Judge标注流水线,可高效自动标注MAS执行轨迹,已经打包为可直接安装的Python库,供社区开发者使用｡ 认知贡献:通过大规模分析和案例研究证明,MAS的多数失败根源于系统设计缺陷,而非单纯的底层大语言模型能力不足,在同一个底层大模型上改进设计即可获得最高15.6%的任务成功率提升;简单的战术修复只能获得有限提升,要实现高可靠性需要根本性的结构性设计改进｡ 核心关键结论: 不同架构的MAS有截然不同的失败模式分布,不存在通用的万能解决方案,需要针对性优化｡ 任务验证是当前所有MAS普遍存在的核心挑战,无论底层大模型能力多强,现有验证机制大多不足｡ 不同失败模式对任务结果的影响不同:部分失败是致命的,几乎只出现在失败任务中;部分验证类失败即使在成功任务中也普遍存在,属于系统性缺陷｡ 预备知识与相关工作 3.1. 基础概念 对初学者需要掌握的核心概念解释如下: 大语言模型(Large Language Model, LLM):基于Transformer架构训练的大规模语言模型,具备强大的自然语言理解､生成和复杂推理能力,是当前AI智能体的基础底座｡

交互标注者一致性(Inter-Annotator Agreement, IAA)/Cohen's Kappa:衡量不同标注者对同一数据标注结果的一致性的指标,kappa值范围为0~1,越高说明分类定义越清晰,kappa>0.8通常被认为一致性非常好｡ LLM-as-a-Judge:用大语言模型作为裁判/标注者,评估或标注其他系统输出的方法,是当前大模型领域常用的可扩展评估方案,可大幅降低人工标注成本｡ 3.2.

本文第一次系统分析了不同模型､不同架构､不同任务下的失败模式分布,得出了"很多失败根源于系统设计而非大模型能力"的核心结论,纠正了领域内之前的普遍认知｡ 方法论 4.1. 整体方法流程 本文的整体方法论流程如下图(原文Figure 2)所示: 该图像是一个示意图,展示了构建 MAST-Data 数据集的方法论流程,包括 MAS 追踪收集､故障识别､故障分类发展､互标注者一致性研究､LLM 注释器校准､MAS 故障注释以及最终的多智能体数据集｡该流程强调了系统化创建数据集以研究 MAS 失败的过程｡ 核心逻辑是:从实际MAS执行轨迹出发,用扎根理论归纳失败模式,构建分类体系,通过人工一致性验证优化分类定义,然后训练可扩展的LLM标注器,最后对所有轨迹标注得到MAST-Data,再进行大规模分析得到结论｡ 4.2. 初始数据收集与扎根理论分析 第一步是从数据中归纳失败模式,不提前预设假设: 初始收集150条来自5个主流MAS框架(HyperAgent､AppWorld､AG2､ChatDev､MetaGPT)的执行轨迹,覆盖编程､数学两个核心任务类型,采用理论抽样保证覆盖不同的系统架构和交互模式｡

MAST分类体系构建与一致性验证 初始分类得到后,需要优化定义保证不同标注者能得到一致的标注结果: 迭代优化流程:每一轮迭代中,3位专家独立对随机抽取的5条轨迹进行标注,然后讨论分歧,调整失败模式定义,增加/删除/合并失败模式,直到达到高一致性｡ 总共进行3轮迭代,最终Cohen's Kappa达到0.88,说明分类定义非常清晰,一致性很好｡ 4.3.1 MAST分类体系详解 最终的MAST分类体系如下图(原文Figure 1)所示,总共14个失败模式分为3大类: 该图像是一个示意图,展示了多智能体系统(MAS)的失败模式分类｡图中列出了不同阶段的失败模式及其占比,包括系统设计问题､智能体间不一致和任务验证等类别,针对每种模式的定义和示例可在附录中查阅｡ 第一类:FC1 系统设计问题(System Design Issues) 失败根源来自执行前的系统架构设计､提示规范缺陷,在执行阶段表现出问题,共5种失败模式: FM-1.1 不遵守任务规范(11.8%):无法遵守任务指定的约束或要求,导致结果错误或次优｡例如要求实现无固定词库的Wordle,生成代码仍然使用固定词库｡ FM-1.2 不遵守角色规范(1.5%):无法遵守分配角色的职责和约束,越权处理其他角色的任务｡例如ChatDev中CPO未经CEO同意就终止对话｡

第二类:FC2 智能体间不一致(Inter-Agent Misalignment) 失败根源来自执行阶段智能体之间的通信和协作失效,共6种失败模式: FM-2.1 对话重置(2.2%):意外重启对话,丢失之前的上下文和进展｡ FM-2.2 不请求澄清(6.8%):面对不清晰/不完整的信息,不主动请求额外信息,直接基于错误假设行动｡ FM-2.3 任务偏离(7.4%):逐渐偏离初始任务目标,执行不相关的无用动作｡例如已经得到正确答案后转而解答另一个无关问题｡

可扩展标注:LLM-as-a-Judge流水线 人工标注1600多条轨迹时间和人力成本很高,因此开发了基于LLM的可扩展标注流水线: 输入:MAS执行轨迹､MAST所有失败模式的定义､少量人类标注的少样本示例; 模型:使用OpenAI的o1模型作为标注器; 验证结果如下表(原文Table 2): 以下是原文 Table 2 的结果: Model Accuracy Recall Precision F1 Cohen's κ\kappa o1 0.89 0.62 0.68 0.64 0.58 o1 (few shot) 0.94 0.77 0.833 0.80 0.77 可以看到,加入

同时发布了MAST-Data-human,包含所有IAA研究中的人工标注轨迹,供社区进一步研究｡ 实验设置 5.1. 数据集 本文实验使用自己构建的MAST-Data,核心特点: 覆盖7种当前主流的开源MAS框架,架构类型包括流水线架构､分层工作流､星型拓扑等,覆盖软件工程､数学解题､通用任务三类应用场景,具备很好的代表性｡ 覆盖不同类型的底层大模型:闭源模型包括GPT系列､Claude系列,开源模型包括Qwen2.5-Coder､CodeLlama,支持对比模型能力对失败模式的影响｡

左侧图表按失败模式分类显示原始､提示干预和拓扑干预下的失败数量;右侧图表按主要类别展示相应的失败数量,分类为系统设计问题､代理间不一致和验证问题｡ 可以看到两种干预都减少了所有类别的失败,拓扑干预减少失败更多,验证了MAST可以有效指导MAS改进,清晰展示改进对不同失败模式的影响,帮助开发者迭代优化｡ 6.7. 当前MAS的整体失败率 原文给出了6个流行MAS的失败率: 该图像是一个条形图,展示了六个流行多代理LLM系统的成功与失败率｡不同系统的失败率差异明显,例如AppWorld的失败率高达86.7%,而MetaGPT的失败率为60%｡ 可以看到,失败率从41%到86.7%不等,大部分MAS的失败率超过50%,验证了本文开头的动机:当前MAS的可靠性确实很差,急需研究失败原因｡ 总结与思考 7.1. 结论总结 本文是第一篇系统研究基于LLM的多智能体系统失败原因的奠基性工作,核心结论和贡献: 构建了第一个大规模标注的MAS失败数据集MAST-Data,覆盖7个主流框架､多个模型和任务,全部开源供社区研究｡ 提出了第一个经过严格人工验证的MAS失败分类体系MAST,14种细粒度失败模式分为3大类,一致性很高,提供了统一的术语框架来讨论和诊断MAS失败｡ 开发了可扩展的LLM自动标注工具,已经打包为Python库,开发者可以直接使用来诊断自己的MAS｡ 通过大规模实证分析得出核心认知:当前MAS的多数失败根源于系统设计缺陷,而非单纯的底层大模型能力不足,改进设计即可在同一个大模型上获得最高15.6%的性能提升;任务验证是所有MAS普遍存在的核心挑战,简单的战术改进不够,需要结构性的设计变革｡ 7.2.

开源的数据集和工具非常实用,任何开发MAS的研究者都可以直接用MAST来诊断自己的系统,大大降低了研究门槛｡ 潜在的改进空间: 本文的LLM标注器依赖闭源的o1模型,平均标注一条轨迹的成本达到1.8美元,复杂轨迹成本更高,未来可以开发轻量的开源标注模型,降低使用成本｡ MAST是多标记分类(一个轨迹可以同时存在多个失败),当前LLM标注器的kappa 0.77虽然可用,但还有提升空间,未来可以进一步提升标注准确性｡

**URL:** https://www.swiftscholar.net/zh/paper/6a054405a3c555e0407ea2f3

---

## 4. [为啥｢3个agent｣没水吃?科学家发现了14个失败原因](https://www.kepuchina.cn/article/articleinfo?business_type=100&ar_id=590844)

一起见证人类探索征途上的每一个重大突破｡

2025 年是 agent 爆发之年｡

基于处理复杂､多步骤任务以及与不同环境实时互动的能力,由大语言模型(LLM)驱动的 **agent 系统**,尤其是多 agent 系统(MAS),**被认为非常适合用来解决现实世界中的问题**,也因此被越来越多地应用在各个领域中,如软件工程､药物发现､科学模拟,以及通用 agent 系统｡

然而,**相比于单个 agent 系统甚至更简单的 baseline,多 agent 系统却在处理实际问题时更易出错**｡如下图所示,**AppWorld** 的故障率可高达 **86.7%**｡

图|使用 GPT-4o 和 Claude-3 的 5 种常用多 agent LLM 系统的故障率

这是为什么呢?来自**加州大学伯克利分校和意大利联合圣保罗银行的研究团队**给出了答案——

他们首次对多 agent 系统面临的挑战进行了全面研究,并**确定了 14 种独特的故障模式**,并划分为 3 大类:(1)规范和系统设计故障;(2)agent 间错位;(3)任务验证和终止｡

相关研究论文以“Why Do Multi-Agent LLM Systems Fail?”为题,已发表在预印本网站 arXiv 上｡

论文链接:https://arxiv.org/abs/2503.13657

具体而言,他们提出了首个基于经验的**多 agent 系统故障分**类法——**MASFT**,理解和缓解多 agent 系统故障提供了一个结构化框架｡

同时,他们也开发了一个可扩展的“LLM-as-a-judge”评估管道,用于分析新的多 agent 系统性能和诊断故障模式｡

另外,针对 agent 规范､对话管理和验证策略,他们还进行了干预研究,**尽管将任务完成率提高了 14%,但仍未能完全解决多 agent 系统故障问题**,这凸显了结构性多 agent 系统重新设计的必要性｡

此外,他们也将研究成果进行**开源**,包括:

150 多个标注的多 agent 系统会话轨迹;

可扩展的 LLM-as-a-judge 评估管道和 150 多个轨迹的 LLM 标注;

15 个选定轨迹的详细专家标注｡

**多达 14 种故障模式**

在这项工作中,研究团队使用了扎根理论(Grounded Theory)这一定性研究方法,**直接从经验数据中构建理论,而不是检验预定义的假设**,使故障模式的识别有机地产生｡

他们通过理论抽样､开放式编码､持续比较分析､备忘录和理论化等方法反复收集和分析多 agent 系统的执行轨迹,获得多 agent 系统跟踪记录并讨论初步发现后,通过收集观察到的故障模式得出了 MASFT｡

Development of Failure Taxonomy

图|系统研究多 agent 系统的方法流程

为了实现自动故障识别,他们开发了基于 LLM 的标注器,并验证了它的可靠性｡

然后,他们进行了标注器之间的协议研究,**通过添加､删除､合并､拆分或修改定义反复调整故障模式和故障类别,直到达成共识**｡这一过程反映了一种学习方法,即不断完善分类法,直至达到稳定性,并通过 Kappa 系数来衡量标注器之间的一致性｡

图|多 agent 系统故障模式分类法

最终,MASFT 包含了 3 个总体故障类别:**规范和系统设计故障;agent 间错位;任务验证和终止**,确定了多 agent 系统在执行过程中可能遇到的 14 种细粒度故障模式｡

MASFT 还将多 agent 系统的执行划分为 3 个阶段:执行前､执行中和执行后,确定了每个细粒度故障模式可能发生的多 agent 系统执行阶段｡

图|多 agent 系统故障类别相关矩阵

另外,他们发现,多 agent 系统面临着与复杂的人类组织类似的问题,其**故障模式与在人类组织中观察到的常见故障模式一致**｡“不要求澄清”破坏了“尊重专业知识”,“agent 错位”体现了加强等级区分和协调角色分配的必要性｡

**多 agent 协作的有效性,仍有待提高**

针对以上所有的故障类别,研究团队提出了战术策略和结构策略｡

**战术策略**涉及针对特定故障模式的直接修改,如改进提示､agent 网络的拓扑结构和对话管理｡然而,两个案例研究证明,这些方法的有效性并不一致｡

**结构策略**,即对整个系统有影响的更全面的方法:强验证､增强型通信协议､不确定性量化以及内存和状态管理｡这些策略需要更深入的研究和细致的实施,仍是有待未来探索的研究课题｡Failure Category Tactical Approaches Structural Strategies
Specification & System Design Clear role/task definitions, Engage in further discussions, Self-verification, Conversation pattern design Comprehensive verification, Confidence quantification
Inter-Agent Misalignment Cross-verification, Conversation pattern design, Mutual disambiguation, Modular agents design Standardized communication protocols, Probabilistic confidence measures
Task Verification and Termination Self-verification, Cross-verification, Topology redesign for verification Comprehensive verification & unit test generation

**多 agent 协作的有效性,仍有待提高**
图|各种方案的性能准确度

研究团队表示,许多“显而易见”的解决方案实际上存在严重的局限性,需要概述的结构性策略来实现更加一致的改进｡

考虑到目前多 agent 协调中的信息冗余与冲突,协作中放大的模型偏差,**未来的多 agent 系统需要做到快速响应､实时验证和动态协调,以提高团队协作的有效性**｡

“基于 LLM 的多 agent,在分布式科研协作､应急响应系统等领域仍具有一定的潜力｡”

**URL:** https://www.kepuchina.cn/article/articleinfo?business_type=100&ar_id=590844

---

## 5. [AI 智慧代理很少崩潰,它們悄悄失敗——研究揭示了原因](https://eyas.cc/zh-hant/events/fc78f9ff-6c54-46bb-8012-cf4ce02d7714)

大型語言模型智慧代理如今處理工單､查詢資料庫､規劃行程｡出錯時,它們往往返回一個自信的答案和一個成功返回碼｡越來越多的研究在解釋這類失敗為何難以察覺,以及工程團隊如何學會度量它們｡

傳統軟體傾向於大聲失敗:函式丟擲異常､伺服器返回錯誤碼､監控面板變紅｡AI 智慧代理的行為不同｡它是一個迴圈:模型讀入提示,決定呼叫搜尋或資料庫這類工具,讀取結果,再決定下一步做什麼｡每一步都可能出錯,而鏈路裡的每一次網路請求卻都成功｡

看一個常見情形｡天氣工具失敗,在一份本來正常的響應裡返回了｢服務不可用｣這段文字｡模型讀到這段文字,禮貌地道歉,或者更糟,從自己的訓練資料裡編出一份看似合理的預報｡使用者收到的是一個流暢的回答｡服務端日誌顯示的是一次成功請求､延遲正常｡傳統監控棧裡沒有任何東西記錄出過錯｡

模型廠商在自家文件裡描述著同一道缺口｡谷歌的 Gemini API 指南指出,模型｢自己不執行函式｣,它只提出函式名與參數,真正執行呼叫的是開發者的應用｡因此,應用是整個系統裡唯一看到真實結果的部分｡Anthropic 關於構建智慧代理的工程指南則指出,智慧代理每一步都需要來自環境的｢真實依據｣——比如工具返回的結果——來判斷自己的進展｡當工具把失敗當作普通文字報告出來時,這個依據就是錯的,智慧代理根本沒有辦法察覺｡

這不是一類新問題,只是老問題更尖銳的一個版本｡2015 年,谷歌工程師 D. Sculley 等人描述了機器學習系統中的｢隱藏技術債｣,他們認為生產環境中機器學習系統的絕大部分風險都不在模型程式碼裡,而在資料依賴､配置與膠水程式碼上｡智慧代理為這份清單添了新的一層:提示詞與工具描述屬於配置,改動它們不需要改一行程式碼就能改變系統行為｡

改動的分量有多大?在 ICLR 2024 的一篇論文中,華盛頓大學的 Melanie Sclar 與同事只改變了少樣本提示的排版方式:分隔符､空格與大小寫｡含義保持不變,同一任務上的表現卻在一款開源模型上最多波動了 76 個準確率百分點｡這種敏感性並沒有隨著模型變大､示例變多或指令微調而消失｡

同樣的道理適用於工具描述,模型把它們當作提示的一部分來讀｡Anthropic 的指南建議,工具定義應當得到與主提示｢同等程度的提示工程關注｣｡指南描述了一個不斷在相對檔案路徑上出錯的程式設計智慧代理;把工具改成要求絕對路徑後,模型使用它時不再出錯｡模型沒有變,變的只是它讀到的描述｡

第二條研究線索看的是一致性｡由 Sierra 的 Shunyu Yao 與同事發表的基準模擬了客服對話,智慧代理必須呼叫工具並遵守業務規則,作者引入了一個叫 pass^k 的指標:智慧代理在 k 次嘗試中都正確完成同一任務的機率｡

結果相當清醒:一個 GPT-4o 智慧代理在單次嘗試中正確解決了約 61% 的零售任務;而當它需要在連續 8 次中每次都成功時,這一比例降到約 25%｡一次成功的演示,並不能說明一個系統在長期執行中是什麼樣子｡

如今許多團隊把多個智慧代理串聯起來,由 1 個智慧代理負責規劃,另一個負責執行,第三個負責檢查工作｡UC Berkeley 2025 年的研究《多智慧代理大型語言模型系統為何失敗?》分析了 7 個流行多智慧代理框架中 1600 多條標註過的執行軌跡,作者 Mert Cemri 領銜提出了名為 MAST 的分類法,其中包含 3 組共 14 種失敗模式:系統設計問題､智慧代理之間的失配,以及任務驗證｡

他們的核心發現是,許多失敗源於系統的設計方式,而不只來自底層模型的能力上限｡智慧代理會忽略分配給自己的角色､丟失對話脈絡,或者沒有檢查結果就宣佈任務完成｡這些失敗不會留下任何錯誤痕跡,除非有人能讀出每個智慧代理究竟做了什麼｡

工程上的應對借自分散式系統——在那裡,請求長期以來靠一種叫追蹤的技術跨越眾多服務被跟蹤｡把它用到智慧代理上,每個使用者請求成為一條 trace,每次模型呼叫或工具呼叫成為其中一個 span｡span 記錄自己的輸入､輸出､耗用的 token 與耗時｡這個領域的標準組織 OpenTelemetry 正在為生成式 AI 的 span 起草共享約定,截至目前這些約定仍標註為開發中,屬性名可能還會變｡

## 主要來源

1 個來源 · :S 級官方 0 個

- BUnite.AI

## 來源證據(1)

來源等級說明 ￫

原始摘要(未翻譯)

Large language model agents now answer support tickets, query databases and plan trips. When they go wrong, they usually return a confident answer and a success code. A growing body of research explains why these failures are hard to see, and how engineering teams are learning to measure them. Traditional software tends to fail loudly. A function throws an exception, a server returns an error code, and a monitoring dashboard turns red.

## 來源證據(1)
When a tool reports a failure as ordinary text, that ground truth is wrong, and the agent has no way to notice. This is not a new kind of problem, only a sharper version of an old one. In 2015, Google engineers led by D. Sculley described hidden technical debt in machine learning systems, arguing that most of the risk in a production machine learning system sits outside the model code, in data dependencies, configuration and glue code. Agents add a new layer to that list: prompts and tool descriptions are configuration that can change a system's behaviour without any change to its code.

## 來源證據(1)
Many teams now chain several agents together, with one planning, another executing and a third checking the work. A 2025 study from UC Berkeley analysed more than 1,600 annotated execution traces across seven popular multi-agent frameworks, and built a taxonomy called MAST with 14 failure modes in three groups: system design issues, misalignment between agents, and task verification. Its central finding is that many failures come from how the system is designed, not only from the limits of the underlying model. Agents ignore their assigned role, lose track of the conversation, or declare a task finished without checking the result. These failures leave no error behind and are visible only if someone can read what each agent actually did. The engineering response borrows from distributed systems, where requests have long been followed across many services with a technique called tracing. Applied to agents, each user request becomes a trace, and each model call or tool call becomes a span inside it. A span records its input, its output, the tokens used and how long it took. OpenTelemetry is drafting shared conventions for generative AI spans, and as of this year those conventions are still marked as in development, so attribute names may still change.

1. 來源等級 ≥:B:高品質專業與技術媒體Unite.AI(在新視窗開啟)主來源機構主頁(在新視窗開啟)

## 相關實體

**URL:** https://eyas.cc/zh-hant/events/fc78f9ff-6c54-46bb-8012-cf4ce02d7714

---

## 6. [为什么多智能体 LLM 系统会失败?](https://www.alphaxiv.org/zh/abs/2503.13657)

# 为什么多智能体 LLM 系统会失败?

Mert CemriMelissa Z. PanShuyi YangLakshya A. AgrawalBhavya ChopraRishabh TiwariKurt KeutzerAditya Parameswaran

Dan KleinKannan RamchandranMatei ZahariaJoseph E. GonzalezIon Stoica

## 摘要

尽管人们对多智能体 LLM 系统(MAS)充满热情,但它们在热门基准测试上的性能提升往往微乎其微｡这一差距凸显了深入理解 MAS 失败原因的迫切需求｡要回答这个问题,就必须系统地识别和分析失败模式｡我们推出了 MAST-Data,这是一个综合数据集,包含从 7 种热门 MAS 框架中收集的 1600 多条带注释轨迹｡MAST-Data 是首个概述 MAS 失败动态的多智能体系统数据集,旨在指导未来更优秀系统的开发｡为系统地分类 MAST-Data 中的失败,我们构建了首个多智能体系统失败分类体系(MAST)｡我们通过严格分析 150 条轨迹来开发 MAST,并在专家人工标注员的密切指导下完成,且经验证具有较高的标注者间一致性(kappa = 0.88)｡这一过程识别出 14 种独特模式,归为 3 类:(i)系统设计问题,(ii)智能体间错位,以及(iii)任务验证｡为实现可扩展标注,我们开发了一套 LLM-as-a-Judge 流程,其结果与人工标注具有较高一致性｡我们利用 MAST 和 MAST-Data 分析不同模型(GPT4､Claude 3､Qwen2.5､CodeLlama)和任务(编程､数学､通用智能体)中的失败模式,展示了通过改进 MAS 设计进一步提升性能的空间｡我们的分析揭示,已识别的失败需要更复杂的解决方案,并为未来研究指出了明确路线图｡我们公开发布综合数据集(MAST-Data)､MAST 和 LLM 标注器,以推动 MAS 领域的广泛研究与开发｡

## 摘要
多智能体 LLM 系统由协调行动以完成任务的智能体组成｡团队的输出不仅取决于各个模型掌握的知识,因为指令､交接､共享上下文和检查环节也可能出问题｡作者检查了较长的多智能体轨迹,并为反复出现的问题建立了一套通用词汇表｡随后,他们使用 LLM 评判器大规模应用这套词汇表｡由此形成的框架 MAST 可以帮助开发者了解需要调查*哪类*问题,而不只是判断任务是否失败｡登录事件是其中一种失败模式的例子;它并不能说明这种模式有多常见｡

## 从长轨迹到通用词汇表

轨迹是智能体在一次运行中的交互和行动记录｡失败是指未能实现预期任务目标的一次运行｡为找出反复出现的失败模式,六位专家采用扎根理论分析了来自五种框架的 150 条轨迹｡随后,通过独立人工标注和讨论,对分类体系进行迭代完善｡\[p5]在完善分类体系的过程中,人工标注员的一致性达到 Cohen's κ = 0.88｡

MAST 将 14 种失败模式归为三类:

- **系统设计问题:** 规范､角色､重复､历史记录和停止条件｡
- **智能体间错位:** 重置､澄清､偏离､信息隐瞒､忽略输入以及推理与行动不匹配｡
- **任务验证:** 过早终止､缺失或不完整的验证,以及错误验证｡

这些模式映射到执行前､执行中和执行后阶段,且一种模式可能跨越多个阶段｡\[p7]

### Inter-Agent Conversation Stages
* Pre Execution
* Execution
* Post Execution

---

### Failure Categories & Modes

* **System Design Issues** (44.2%)
 * 1.1 Disobey Task Specification (11.8%)
 * 1.2 Disobey Role Specification (1.50%)
 * 1.3 Step Repetition (15.7%)
 * 1.4 Loss of Conversation History (2.80%)
 * 1.5 Unaware of Termination Conditions (12.4%)

* **Inter-Agent Misalignment** (32.3%)
 * 2.1 Conversation Reset (2.20%)
 * 2.2 Fail to Ask for Clarification (6.80%)
 * 2.3 Task Derailment (7.40%)

### Failure Categories & Modes
MAST 中的 14 种失败模式,按系统设计问题､智能体间错位和任务验证分类｡条形延伸覆盖某种模式通常发生或可能产生影响的阶段｡图中报告的类别占比分别为 44.2%､32.3% 和 23.5%｡\[p2]

作者利用该分类体系为 MAST-Data 添加标签｡该数据集包含来自七种框架的 1,642 条轨迹,涵盖编程､数学和通用智能体任务｡\[p6]如此大规模的标注依赖自动标注器｡在留出集上,少样本 o1 标注器相对于人工标注达到了 94% 的准确率和 κ = 0.77｡\[p6]这些数据表明标注具有一致性和可扩展性,但并不意味着自动标签没有错误;作者也明确指出,MAST 并非穷尽所有情况｡

## 一张地图,而非治愈良方

即使相关信息存在于轨迹中,团队仍可能因交接不当而失败｡MAST 为开发者提供了一套共同的区分框架,用于调查这类失败｡ChatDev 干预表明,在这些条件下,改变系统配置可以提升某项任务的测量结果｡\[p10]MAST 是第一步,而非穷尽性的说明;一次重新设计也无法解决多智能体系统的可靠性问题｡

## 音频

0:00

A phone login that fails

#### Naming failure patterns0:31

This paper by Ion Stoica, alongside researchers at UC Berkeley and Intesa Sanpaolo, builds a shared vocabulary for describing those failures, applies it to system traces, and uses an AI annotator to label traces at scale.\[p1]\[p3]\[p6] The vocabulary, called the Multi-Agent System Failure Taxonomy, or MAST, groups 14 failure patterns into three categories.\[p1] They are System Design Issues, Inter-Agent Misalignment, and Task Verification.\[p1] The annotated traces make up MAST-Data, a collection of 1,642 traces from seven multi-agent frameworks.\[p6]

#### Three kinds of breakdown0:00

Once the labels are refined, MAST groups 14 failure modes into three categories, so a trace can point to where the interaction broke down. The phone login is an **Inter-Agent Misalignment**, where one agent has useful information, but the agent responsible for acting doesn’t get it. The Supervisor’s failure to ask for clarification is another coordination problem, with a different cause. **System Design Issues** cover failures rooted in how the system is set up or manages its conversation. An agent might ignore its role instructions, repeat steps, lose conversation history, or have no clear condition for when to stop. **Task Verification** covers failures to check the work or judge whether it is complete. An agent might stop too early, or check an answer incompletely or incorrectly. Across the 1,642 traces in MAST-Data, System Design Issues make up about 44 percent of the labeled failures, the largest share. Those shares show how the full dataset’s failures fall across the three categories.

#### Different systems fail differently0:00

Those labels let the authors look beyond whether a system succeeds, because systems with different failure patterns may need different changes. In the traces they analyze, AppWorld often ends tasks too early. OpenManus tends to repeat steps, while HyperAgent commonly repeats steps or checks its work incorrectly. The authors also test targeted changes in ChatDev, a multi-agent software-development system. In one intervention, clearer role instructions raise success by 9.4 percent while the model and user prompt stay the same. That change targets what each agent is told to do. In a separate intervention, ChatDev adds a check against the high-level task objective on ProgramDev, a coding benchmark. That raises success by 15.6 percent. The two improvements come from different changes. Together, the tests show how a failure diagnosis can guide an intervention. On ProgramDev-v0 and HumanEval, topology changes improve accuracy, though the authors describe the gains as not substantial.

#### What remains unresolved0:00

The interventions improve results in their tested settings, but failure modes remain and task completion rates are still low. MAST is a starting framework, not a catalog of every possible failure. Its reach also depends on what can be inspected. Closed-source systems without full execution traces can’t be reliably annotated for fine-grained failures, so they’re excluded from the primary MAST-Data. If changing the workflow helps, why do failures remain? A first-step intervention doesn’t resolve every failure mode, and high reliability may require changes to both system organization and model capabilities. The evidence supports using trace-based labels to diagnose failures and testing focused changes, but doesn’t establish that these changes are enough for reliable systems.

**URL:** https://www.alphaxiv.org/zh/abs/2503.13657

---

*Found 6 results • Provider: 1 • Search performed on 2026-12-30*