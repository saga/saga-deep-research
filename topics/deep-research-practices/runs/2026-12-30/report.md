# Deep Research 中需要注意的点：业界实践与研究综述

研究日期：2026-12-30。范围：公开可核验的官方文档、工程博客、论文与基准，覆盖 2023–2026 年；这是为便于覆盖近年实践设的执行假设，不是用户指定的边界。

文中证据分四档写明：**官方原文/厂商自述**指产品或团队自己发布的说明和内部评测，**独立研究**指论文、基准和行业安全框架，**推断**指由多条证据合起来推出、没有单一来源直接写明的判断。数字与日期均回到已保存原文核对；来源 ID、原始文件路径、字节数和 SHA-256 见 `source-index.md`。

## 核心结论

1. **上下文管理要做三件事：控制预算、安排证据位置、保证压缩后还能回到原文。** 输入变长会让召回和位置利用变差，缓存命中率又决定前缀和工具集能不能动；不可逆压缩会直接毁掉引用核验的前提。[^S02][^S08][^S09][^S11]
2. **规划和提示词要硬化成任务契约、停止条件与恢复机制，而不是指望模型自己说"我完成了"。** 明确分工、按难度分配步数、先宽后窄搜索、定期 checkpoint 和确定性重试，比堆规则更管用。[^S01][^S03][^S13]
3. **多 Agent 不是默认答案。** 广度优先、可并行的研究任务能靠并行 token 预算拿到明显收益，代价是约 15 倍聊天 token；高耦合写入任务更容易因隐含决策冲突翻车，较稳的折中是写入单线程、审查用干净上下文。[^S01][^S06][^S07][^S12]
4. **搜索与召回要同时管住检索接口、来源分级和抓取解析失败。** 语义加 BM25 加上下文补写与重排适合大静态语料；需要精确约束和多步核验时，固定 top-k 接口会成为瓶颈。排名靠前不等于来源可靠，页面打不开或只返回校验页时不能把搜索片段当原文。[^S20][^S31][^S01]
5. **引用"能打开、看起来相关"和"真的支持这句话"是两回事。** 搜索越深，表层引用指标往往还很好看，事实核查却明显下滑；所以每条关键论断都要逐句回到已保存原文。[^S17][^S16]
6. **评测、成本与安全决定系统能否长期跑下去。** 基准覆盖有限、LLM 裁判有相关性污染、单次成功率高不代表稳定；外部网页内容只能当资料，高风险动作要有权限边界和人工批准。[^S04][^S32][^S15][^S18][^S19]

## 关键注意点

### 一、Context 管理与长程信息保真

大窗口不等于能可靠用好。Chroma 的实验显示，输入 token 增加后召回准确率下降，干扰项、问句和材料的相似度、语料结构都会改变结果；发布方本身做向量检索产品，所以这组结果应读作独立实验但需留意立场。[^S09] Liu 等人的多文档问答实验给出 U 型位置曲线：相关信息放在开头或结尾最好，放中间最差，GPT-3.5-Turbo 在中间位置甚至低于不给任何文档的闭卷 56.1%。[^S11] 后续研究又说明偏置可以被校准改善，图任务里上下文距离比绝对位置更有解释力，因此不能把 U 型曲线当成所有模型的固定常数。[^S27][^S28]

工程上要围绕"最小高信号 token"做取舍。系统提示要处在能指导行为、又不写死脆弱条件分支的高度；工具定义少而边界清楚，示例选少量典型而不是穷举边界；能按需读取的资料就先只留路径、链接和查询，用时再取。[^S02] 长时任务按形态选机制：连续对话适合压缩，里程碑清晰的任务适合结构化笔记，并行探索适合子 Agent 把上万 token 的搜索压成 1000–2000 token 摘要。[^S02] 压缩最怕丢掉以后要用到的细节，所以 Anthropic 建议先按真实轨迹把召回调高，再逐步提高精度。[^S02]

**可回溯是压缩的硬约束。** Manus 明确说不可逆压缩必然有信息损失风险，因此把文件系统当最终上下文：网页正文可以丢，但 URL 要留；文档内容可以丢，但沙箱路径要留。没有原文指针，报告里的论断就无法回到原句。[^S08] 同一个来源还指出 KV-cache 命中率直接影响生产 Agent 的成本和延迟：他们平均输入输出比约 100:1，缓存命中与未命中在 Claude Sonnet 上有 10 倍价差；系统提示开头放秒级时间戳、JSON 序列化键顺序不稳定、迭代中动态增删工具定义，都会让前缀缓存失效，因此改用解码时遮蔽而不是移除工具。[^S08] 这是厂商自身经验，换模型和服务要重测。此外，反复重写 `todo.md` 把全局计划放到最近上下文、把失败轨迹留在上下文里让模型从错误中调整，也被报告为有效做法，但同样没有独立对照实验。[^S08]

### 二、任务规划、Prompt 优化与停止/恢复条件

先把投入和产出定清楚，再谈提示词。Anthropic 把"投入随问题复杂度变化"写进主 Agent 提示词：简单事实查询 1 个 Agent、3–10 次工具调用；直接比较 2–4 个子 Agent、各 10–15 次；复杂研究可超过 10 个子 Agent 且职责明确。[^S01] 搜索策略是先用短而宽的查询摸清版图，再逐步收窄；他们承认早期 Agent 常犯"查询过长过窄"和"已有足够结果还继续跑"的错。[^S01] 工具描述质量同样关键：一个专门改写有缺陷 MCP 工具描述的测试 Agent，反复试错后让后续任务完成时间下降 40%；如果人类都分不清该用哪个工具，模型更分不清。[^S01][^S02]

停止条件要可判定，不能只靠模型自我声明。Anthropic 的长时编码运行框架用结构化功能清单、进度笔记和启动脚本应对四类失败：过早宣布整个项目完成、留下未记录的 bug、过早把功能标为通过、每次重新摸索怎么启动应用；每个功能自验证后才标记通过。[^S03] 在恢复侧，Agent 有状态且错误会复合，不能出错就从头重来；Anthropic 同时用"告知模型工具正在失败并让它调整"和"确定性重试逻辑加定期 checkpoint"，部署时用渐进流量迁移避免更新打断在跑的任务。[^S01] 保留错误轨迹与会话开始先读进度文件，是同一条思路在上下文和文件系统两侧的表现。[^S03][^S08]

什么时候不该上 Agent，官方口径也很明确。OpenAI 指南建议从单 Agent 开始，只有需要不同指令、工具或策略时才引入多 Agent，并用最终输出工具或无工具调用作为循环退出条件。[^S13] Anthropic 的早期指南同样给出路由、并行、编排—工作者、评估—优化等固定工作流，并强调先做最简单可行的事。[^S05][^S02]

问题歧义时先澄清还是直接开跑，本次证据集没有可核验的一手材料，因此不给出无依据的流程断言；能核实的相邻事实只有按复杂度分配投入[^S01]和以最终输出或退出条件结束循环[^S13]，这一子项按未覆盖处理。

证据不足、来源冲突或预算耗尽时，应交付"已收敛的部分结论加未决问题"，而不是硬凑一份看起来完整的报告。这条收尾原则与上述 checkpoint 恢复、自验证和保留失败轨迹一致。幂等提交、预算硬上限与超时降级可以作为工程落地补充，但本次未取得可核验的一手来源支撑其具体设计，因此不把它算作已核实证据。

### 三、Multi-Agent 编排与模型分层

两家一线团队的立场看似相反，实际切的是不同任务面。Anthropic 内部研究评测中，Opus 4 主 Agent 加 Sonnet 4 子 Agent 比单 Opus 4 高 90.2%；在 BrowseComp 上，token 用量、工具调用次数和模型选择三项解释 95% 的性能方差，其中 token 用量单独解释 80%。代价是 Agent 约用 4 倍聊天 token，多 Agent 约 15 倍。[^S01] 这是厂商内部评测，未经独立复现。Cognition 在编码任务上主张默认不用多 Agent，因为子 Agent 看不到完整轨迹，而且每个动作都带着未说出口的假设，并行者之间容易冲突。[^S06]

Cognition 后来的文章给出了更细的边界：写入保持单线程，额外 Agent 主要提供判断而不是直接动手；干净上下文的审查 Agent 能发现编写者看不见的问题，Devin Review 平均每个 PR 抓到 2 个 bug，约 58% 严重，再用沟通桥接把审查结果接回主上下文。[^S07] 这与 Anthropic 的"主 Agent 总结 + 独立 CitationAgent 核对引用"在结构上收敛。[^S01] 学术侧给出了更系统的失败清单：MAST 先基于 150 条人工标注轨迹归纳出 14 种失败模式（标注一致性 kappa=0.88），分属系统设计、Agent 间失配、任务核验三类，再在 1600+ 条轨迹的 MAST-Data 上分析分布。[^S12] 所以多 Agent 的麻烦不只是更贵，还包括不遵守任务规格、重复步骤、信息不共享和核验缺位。

模型分层不能想当然。Anthropic 用强主 Agent 配较弱子 Agent；Cognition 反方向试过让小主模型在卡住时向强模型求助，结果发现小主模型判断不出自己何时该求助，这个模式只在两边都强时有效，并把原因归结为尚未解决的训练问题。[^S01][^S07] 运维上还要注意版本漂移：Agent 是由提示词、工具、执行逻辑组成的有状态网络，更新时不能一次切换所有在跑实例，因此记录模型与提示词版本、渐进迁移流量是必要配套。[^S01]

### 四、搜索、召回与来源质量

静态语料上的成熟做法是把语义向量与 BM25 关键词检索结合，再重排。Anthropic 的 Contextual Retrieval 在切块前补 50–100 token 的文档级上下文，top-20 检索失败率从 5.7% 降到 3.7%（上下文嵌入），加上下文 BM25 降到 2.9%（降 49%），再加 rerank 总共降 67%。机制很直白：切块常丢掉"哪家公司、哪个季度"，纯向量检索又容易漏掉 `TS-999` 这类精确编号。[^S31] 这组数字来自厂商自有知识库与代码库，迁移到开放网页要重测。

对需要精确约束、稀疏线索组合和多步假设修正的任务，固定 top-k 接口会成为瓶颈。DCI 论文让 Agent 通过 grep、文件读取、shell 与脚本直接操作语料，提出"检索接口分辨率"概念：在 BrowseComp-Plus 上，同样用 Sonnet 4.6，把 Qwen3-Embedding-8B 换成 DCI，准确率从 69.0% 升到 80.0%，成本从 $1440 降到 $1016；多跳 QA 平均 83.0%，比最强检索基线高 30.7。[^S20] 作者同时划清了边界：稠密与稀疏检索对大型静态语料依然有效，DCI 更适合本地、异构、持续变化且需要高分辨率核验的工作空间；开放网页上的规模化仍要靠检索与抓取基础设施。这篇是预印本，比例数字不宜直接外推。

来源质量要单独把关，排序靠前不等于可信。Anthropic 的人工测试发现早期 Agent 系统性地偏好 SEO 内容农场，而不是学术 PDF 或个人博客等更权威但排名靠后的来源，加入来源质量启发式后才缓解；因此来源分级、转载去重与独立性判断要写进检索层，而不是指望搜索引擎排序。[^S01] 抓取与解析失败是独立于召回的另一面：页面可能返回浏览器校验、403 或动态加载，解析不到正文就不能把搜索片段当已读原文。本次研究自己也遇到这类情况：3 篇 PMC 页面只返回 197–198 字节浏览器校验页，OpenAI 编排文档返回 403，Perplexity 两篇博客抓取失败，全部按受限或未获取登记并换了官方替代来源。

时间新鲜度与跨语言都会影响结论寿命。Anthropic 指出研究评测的正确答案会随参考资料变化而漂移[^S04]，也提到预计算索引可能过期、按需检索需要与预取配合[^S02]；因此时间敏感问题要记录来源发布时间和抓取时间，把新鲜度纳入来源分级。跨语言方面，本次可核验一手来源以英文为主，S32 的裁判污染实验也只覆盖英文基准[^S32]；中文检索虽已执行并落盘，但没有取得可核验中文一手来源，跨语言召回表现因此没有结论。

### 五、证据核验、引用与幻觉控制

引用质量至少分三层：链接能打开、内容与论断相关、内容真的支持论断。S17 用 Markdown AST 解析报告里的行内引用，再实际取回被引用内容逐项评估。GPT-5.4 在 2 次工具调用时事实核查 78.6%，10 次降到 45.9%，150 次只剩 16.7%；同期 Link Works 与 Relevant Content 最低仍有 97.7% 与 95.3%。Claude Opus 4.6 的事实核查为 80.0%→74.4%→57.9%，两项表层指标最低 92.3%。表层质量掩盖了事实失败，原因在于来源增多后综合事实陈述更容易出错；来源变多时，必须逐条做论断与原文对齐。[^S17] 这是预印本，具体下降幅度受模型与评估器影响。

错误还可能出在传话途中。EMNLP 2026 的一篇论文指出，Deep Research 系统里内容和引用都可能经多个 Agent 传递时被改坏，当前系统引用召回率偏低；他们用局部测试单次 Agent 调用的方法定位是哪个 Agent 引入了忠实性错误或引用召回错误。[^S16] Anthropic 的 CitationAgent 是厂商侧同类实现：研究循环结束后由专门的引用 Agent 给报告里的论断匹配具体出处。[^S01] 落地时，每条关键论断都应能回到已保存原文的具体段落、页码或表格，并区分事实、来源陈述、计算和推断；数值与日期尤其要回原文，不从摘要转述。

### 六、评测、失败模式、成本与安全

评测口径先要认清自己测了什么。BrowseComp 用 1266 道短答案、可核验的难题衡量持续浏览能力，原文明确说明它避开了长答案与歧义这类真实用户分布。[^S10][^S30] DeepResearch Bench 用 22 个领域的 100 个博士级任务，配参考式自适应标准和人工一致性检验。[^S15][^S29] GAIA 把任务分三级并给出人类与 Agent 对照，适合作为早期任务设计参考。[^S34] Anthropic 建议把 groundedness、coverage、source quality 组合起来评研究 Agent，并用专家定期校准 LLM 裁判。[^S04]

裁判本身也会带偏。ICLR 2026 的偏好泄漏研究显示，合成数据生成器与 LLM 裁判同源时，裁判会偏爱继承其风格的学生模型：同模型在 Arena-Hard 的 PLS 达 28.7%，同家族同系列与不同系列在两基准平均 PLS 为 8.9% 与 2.8%，裁判自己难以识别这种关联；五种缓解尝试中留出集上的 Contextual Calibration 效果最好，Error Bias 从 17.8 降到 7.3，思维链也有下降，而简单提示和改写几乎无效。[^S32] 实验限于受控 SFT 与英文基准，不能直接等同 Deep Research 榜单，但足以提醒"同一家模型既生成又当裁判"要解耦。非确定性也要按口径报告：pass@k 是 k 次至少一次成功，随 k 上升；pass^k 是 k 次全成功，随 k 下降，单次通过率 75% 的 Agent 在 k=10 时两者给出相反印象。[^S04]

成本要按任务价值选择编排深度，不能拼成一条通用曲线。Anthropic 的多 Agent 约 15 倍聊天 token[^S01]，Manus 报告 100:1 输入输出比和缓存命中带来的 10 倍价差[^S08]，DCI 论文则显示直接语料交互在 BrowseComp-Plus 上同时提高准确率并降低成本[^S20]；三者任务不同，但共同支持"按价值选编排、按前缀稳定性控成本"的取舍。

失败归因需要可观测性支撑。Anthropic 在排查"找不到明显信息"这类报告时，用完整生产追踪区分查询词、来源选择和工具失败，并在保护用户隐私的前提下监控决策模式与交互结构，而不是逐条监控对话内容[^S01]；MAST 的 14 类失败模式可当归因标签[^S12]，S16 的单调用局部测试则把错误定位到具体 Agent[^S16]。

安全方面，OWASP LLM01 把直接和间接提示注入列为首要风险，缓解措施包括约束输出格式、最小权限与权限校验、高风险动作人工批准、隔离并标记外部内容、对抗测试。[^S18] IPI-proxy 进一步说明，即使 Agent 只能访问白名单域名，攻击者仍可在真实 HTTP 响应中嵌入隐藏指令；其工具用 820 条去重攻击串做受控红队测试并追踪外传回调。[^S19] 把外部内容视为资料而非指令，是流程层面能与这类风险对齐的做法。状态持久化、错误可见和权限隔离必须同时存在，因为单点失败会改变后续整条轨迹。

## 综合分析：几组需要放在一起看的判断

把六个方向连起来看，有几组互相牵制的取舍。

第一组是上下文、检索和回溯（I01、I03）。位置偏置和长输入衰减决定了不能把资料一股脑塞进窗口，缓存命中率又决定了前缀和工具定义不能频繁变；可另一方面，压缩掉原文就再也无法核验引用。因此合理的形状是：外部保存完整原始内容，窗口里只放当前需要的高信号摘要与指针，需要精确核验时再通过高分辨率接口回到原文。检索接口决定能看到什么，上下文压缩决定看到的是否还能核验，两者在同一条信息链上。

第二组是多 Agent 的收益与冲突（I02）。Anthropic 与 Cognition 的结论之所以同时成立，是因为前者测的是广度优先、可并行的研究任务，后者处理的是写入耦合紧密的编码任务。收益来自并行 token 预算和干净上下文，风险来自隐含决策冲突；所以分工时要写清目标、边界、工具和输出格式，写入和最终综合保持单线程，把独立审查当作注入新信息的环节而不是另一个并行写者。

第三组是成果可信度与评测可信度（I04、I05）。引用链接有效和事实正确之间的落差，与基准得分和真实质量之间的落差，根源相同：表层信号便宜，逐句核验昂贵。既然搜索越深事实核查越容易掉，评测又存在裁判相关性和非确定性，就不能用一次榜单分数或"引用齐全"来担保报告质量，必须把原文回溯、人工校准和稳定性指标一起做进流程。

第四组是可靠性与安全（I06）。长流程里错误会复合，外部内容又不可信，这两件事共同要求系统在任何一步都能停下来、保留证据、从检查点恢复，并且不让抓取到的网页文本获得指令权限。这与前文"停止条件可判定、压缩可回溯"是同一条主线的不同侧面。

## 实践清单

| 分类 | 条目 | 依据 |
|---|---|---|
| 必须先做 | 原始搜索响应与来源正文完整落盘、只读保存，派生摘要另存；压缩时保留 URL/路径指针 | S02、S08、S17、`source-index.md` |
| 必须先做 | 停止条件可判定（证据覆盖、预算上限、连续无新增）；出错可从 checkpoint 恢复，不从头重跑 | S01、S03 |
| 必须先做 | 每条关键论断逐句对齐原文，区分事实、来源陈述、计算与推断；外部内容只作资料 | S16、S17、S18 |
| 按条件做 | 广度优先、可并行且任务价值高时用多 Agent；写入单线程，审查用干净上下文 | S01、S06、S07、S12 |
| 按条件做 | 静态大语料用语义+BM25+上下文补写+重排；本地/异构语料与精确核验加高分辨率接口 | S20、S31 |
| 按条件做 | 稳定前缀、append-only、确定性序列化以保 KV-cache；用遮蔽而非动态增删工具 | S08 |
| 按条件做 | 裁判与生成链解耦，固定裁判配置，并同时报告覆盖、引用正确率与 pass@k/pass^k | S04、S32 |
| 不要做 | 只靠模型自称完成；用搜索片段或校验页冒充已读原文；把厂商内部评测当独立事实 | S01、S03、S30、本研究的受限捕获记录 |
| 不要做 | 让并行子 Agent 同时写同一份产物；把系统提示写死成脆弱 if-else；无结构 Agent 群体自由协商 | S02、S06、S07、S12 |

## 局限与未决问题

1. 证据集以英文一手来源为主。中文检索已执行并完整落盘（`WS-21`），但未能取得可核验的中文一手来源，因此计划中"中英文并重"的执行假设在来源层未完全落实，跨语言召回没有结论，报告也没有把中文二手教程当作能力依据。
2. 计划采纳的"公开事故复盘"没有找到与 Deep Research 直接对应的一手材料；失败视角由 MAST 失败分类、引用错误定位、基准 bad case 与本次抓取受限记录补足。
3. 已确认范围中的"问题澄清与拒答"（D2）没有找到可核验的一手材料，正文第二节按未覆盖披露，只列出相邻证据；不据此给出流程断言。
4. 厂商自述占相当比例（S01–S08、S13、S31），其中内部评测和产品数字未经独立复现；正文已逐处标注，不应读作独立事实。
5. S17、S19、S20 为预印本，结论受其实验语料与评估器限制；S32 的裁判污染实验限于受控 SFT 与英文基准。
6. 成本与延迟数据来自不同任务，没有统一口径，因此没有给出通用临界值。工程参数应按本方评测集实测调优。

## 脚注

[^S01]: Anthropic, *How we built our multi-agent research system*（2025-06-13），官方原文/厂商自述，`raw/sources/S01-anthropic-multi-agent-research-system.html`。
[^S02]: Anthropic, *Effective context engineering for AI agents*（2025-09-29），官方原文/厂商自述，`raw/sources/S02-anthropic-effective-context-engineering.html`。
[^S03]: Anthropic, *Effective harnesses for long-running agents*（2025-11-26），官方原文/厂商自述，`raw/sources/S03-anthropic-effective-harnesses.html`。
[^S04]: Anthropic, *Demystifying evals for AI agents*（2026-01-09），官方原文/厂商自述，`raw/sources/S04-anthropic-demystifying-evals.html`。
[^S05]: Anthropic, *Building effective agents*（2024-12-19），官方原文/厂商自述，`raw/sources/S05-anthropic-building-effective-agents.html`。
[^S06]: Cognition (Walden Yan), *Don't Build Multi-Agents*（2025-06-12），厂商工程观点，`raw/sources/S06-cognition-dont-build-multi-agents.html`。
[^S07]: Cognition, *Multi-Agents: What's Actually Working*（2026），厂商工程观点，`raw/sources/S07-cognition-multi-agents-working.html`。
[^S08]: Manus (Yichao 'Peak' Ji), *Context Engineering for AI Agents: Lessons from Building Manus*（2025-07-18），厂商工程实践，`raw/sources/S08-manus-context-engineering.html`。
[^S09]: Chroma, *Context Rot: How Increasing Input Tokens Impacts LLM Performance*（2025-07-14），独立研究（厂商发布），`raw/sources/S09-chroma-context-rot.html`。
[^S10]: OpenAI, *BrowseComp: a benchmark for browsing agents*（2025-04-10），基准官方说明，`raw/sources/S10-openai-browsecomp.html`。
[^S11]: Liu et al., *Lost in the Middle: How Language Models Use Long Contexts*（2023），论文原文，`raw/sources/S11-lost-in-the-middle-arxiv-html.html`。
[^S12]: Cemri et al., *Why Do Multi-Agent LLM Systems Fail?*（2025-03-17，v3 2025-10-26），论文原文 PDF，`raw/sources/S12-mast-why-multi-agent-fail.pdf`。
[^S13]: OpenAI, *A practical guide to building agents*（2025），官方指南 PDF，`raw/sources/S13-openai-practical-guide-agents.pdf`。
[^S15]: Du et al., *DeepResearch Bench: A Comprehensive Benchmark for Deep Research Agents*（2025-06-13），基准论文 PDF，`raw/sources/S15-deepresearch-bench-paper.pdf`。
[^S16]: Hirsch et al., *Who is the Agent to Blame? Localizing Faithfulness and Citation Mistakes in Agentic Deep Research*（EMNLP 2026），论文原文 PDF，`raw/sources/S16-who-is-the-agent-to-blame.pdf`。
[^S17]: Onweller et al., *Cited but Not Verified: Parsing and Evaluating Source Attribution in LLM Deep Research Agents*（2026-05），预印本 PDF，`raw/sources/S17-cited-but-not-verified.pdf`。
[^S18]: OWASP GenAI Security Project, *LLM01:2025 Prompt Injection*（2025），行业安全框架，`raw/sources/S18-owasp-llm01-prompt-injection.html`。
[^S19]: Chen et al., *IPI-proxy: An Intercepting Proxy for Red-Teaming Web-Browsing AI Agents Against Indirect Prompt Injection*（2026-05-12），预印本 PDF，`raw/sources/S19-ipi-proxy-red-teaming.pdf`。
[^S20]: Li et al., *Beyond Semantic Similarity: Rethinking Retrieval for Agentic Search via Direct Corpus Interaction*（2026-05-03），预印本 PDF，`raw/sources/S20-direct-corpus-interaction.pdf`。
[^S27]: Hsieh et al., *Found in the Middle: Calibrating Positional Attention Bias Improves Long Context Utilization*（2024-06-23），论文原文 PDF，`raw/sources/S27-found-in-the-middle.pdf`。
[^S28]: Firooz et al., *Lost-in-Distance: Impact of Contextual Proximity on LLM Performance in Graph Tasks*（2024-10-02），论文原文 PDF，`raw/sources/S28-lost-in-distance.pdf`。
[^S29]: DeepResearch Bench 项目页，基准官方页面，`raw/sources/S29-deepresearch-bench-site.html`。
[^S30]: Wei et al., *BrowseComp: A Simple Yet Challenging Benchmark for Browsing Agents*（2025-04），论文原文 PDF，`raw/sources/S30-browsecomp-paper.pdf`。
[^S31]: Anthropic, *Introducing Contextual Retrieval*（2024-09），官方原文/厂商自述，`raw/sources/S31-anthropic-contextual-retrieval.html`。
[^S32]: Li et al., *Preference Leakage: A Contamination Problem in LLM-as-a-judge*（ICLR 2026），论文原文 PDF，`raw/sources/S32-preference-leakage.pdf`。
[^S34]: Mialon et al., *GAIA: a benchmark for General AI Assistants*（2023-11-21），论文原文 PDF，`raw/sources/S34-gaia-paper.pdf`。
