# 金融投资研究工作台在 2027 年怎么建：常规网页应用，还是 Agent 原生（MCP Apps + mini apps）

> 研究基准日：2026-12-30｜核心问题：面向 2027 年的金融投资研究工作台，应以常规网页应用（React 界面 + Snowflake + BFF + AI Agent 组件）为主，还是以 AI Agent 为主（MCP Apps + mini apps，参考 Claude Code / 豆包工作）？哪一种作为设计方案更合理？
> 读法说明：文中用"官方原文""厂商自己说的""二手报道""推断"标明依据强度；厂商自己的案例和说法没有经过独立验证。脚注编号对应 `runs/2026-12-30/source-index.md`，只用于追溯出处，不代表可信度高低。
> 方法与限制：单个 Agent 执行；各阶段检查由独立上下文、同一底层模型完成，独立性有限；部分来源是二手报道或搜索摘要，正文和来源索引都已标明；2027 年是外推的目标年份，不是预测。

## 核心结论

1. **2027 年更合理的做法是以方案 A 为主体、方案 B 作为补充，而不是二选一。** 主体是网页工作台（React 界面 + Snowflake 语义层和数据 + BFF（夹在界面和数据之间的服务层）做登录鉴权和审计），Agent 是跟网页并列的另一个主要入口；MCP Apps 和 mini app 只做两件事：在对话里完成小任务，以及把能力放进外部软件（如 Claude、ChatGPT、VS Code）。这是根据外部软件的官方设计规则、领先投研平台的实际形态和企业落地数据做出的判断（I01、I05）。
2. **方案 B 不是做不了复杂界面，但做的方式和 A 差不多。** Anthropic 和 OpenAI 的官方指南把对话里的卡片限定为"用户能在对话里完成的任务"，要求避免多步工作流，禁止在卡片里做多视图、逐层下钻和嵌套滚动；全屏模式虽然明确支持数据看板、详细分析工具和文档编辑，但有约束：不能用浮动面板（要改成可折叠侧栏、标签页或分页），输入框可能一直可见，而且能不能用取决于外部软件和组织设置[^S02][^S09][^S05]。复杂界面在 B 里仍然要自己写同一套前端代码，只是运行在别人的沙箱里，换来的是分发渠道和入口，代价是界面控制权和跨软件适配成本（I01）。
3. **用户设想的两个参照物都对不上。** Claude Code 是终端里的命令行工具，官方站点上由社区维护的支持清单里没有标它支持 MCP Apps[^S23]；豆包工作本身就是一套自带工作台和连接器的企业 Agent 产品，官方文档显示它的 Agent 可以配置 MCP 工具和技能、可以发布到豆包工作里给员工使用，但没有提到 MCP Apps 这类界面[^S24][^S25]。清单里标为支持 MCP Apps 的是 Claude（网页版和桌面版）、ChatGPT、VS Code、Microsoft 365 Copilot 等[^S23]。学 Claude Code 会得到一个终端，学豆包工作会得到"带 Agent 的新工作台"，后者其实属于方案 A 的加强版（I02）。
4. **决定形态的不是界面层，而是数据和权限层。** MCP 把工具说明和数据放在同一条指令通道里，微软已经记录了金融应付场景里的工具投毒攻击链，并指出问题不在某个系统，而在系统之间的信任边界[^S14]。投研数据敏感、监管要求可追溯，所以 Agent 应通过 BFF 或网关访问受控工具，不能绕过数据层直连（I03）。
5. **2027 年最大的风险是数据、指标定义和治理没准备好，而不是"没选 Agent 原生界面"。** Deloitte 2026 年技术趋势调查显示，只有 11% 的组织有 Agent 在生产环境运行，38% 在试点；Gartner 预测 40% 的 Agent 项目会在 2027 年底前被取消[^S15]。预算先投在指标定义、权限、审计和评估上，收益比重写一套 Agent 原生界面更大（I04）。
6. **但方案 B 确实带来新增价值，不能降级成侧边栏聊天。** 头部机构已把 Agent 用于基本面研究、对账和风险分析[^S10][^S11][^S12]；LSEG 把 Deep Research 放进 Workspace 和 Teams[^S26][^S27]，FactSet 把已校验的组合分析以 MCP 有限发布给已有客户[^S28][^S29]。正确做法是让 Agent 和网页共用同一套工具、权限和审计，并在自己的 React 界面里吸收 A2UI 这类按需生成的界面[^S08]（I05）。

## 综合分析：真正的分歧是谁掌握界面和审计记录

这项研究真正要回答的，不是"MCP Apps 和 React 哪个更先进"，而是投研工作台的核心工作应该放在哪一层。把两个方案拆开看，方案 A 定义的是记录系统、固定的界面和数据层：谁持有数据、谁做计算、谁审计、谁渲染；方案 B 定义的是交互和分发：Agent 作为入口，能力以界面资源或按需生成的界面出现在外部软件里。两者不是同一层面的替代品，所以"哪一个更合理"要回到任务结构和治理要求上判断。

### I01｜主体仍是网页：MCP Apps 是分发渠道，不是工作台的主体

Anthropic 的 MCP Apps 设计指南把适用场景限定为"用户可以在对话内完成的任务"，并明确列出应避免的模式：更适合在外部查看的长文和静态内容、超出显示模式范围的多步工作流、逐层下钻和面包屑和多视图这类深层导航、嵌套滚动、菜单和弹层[^S02]。OpenAI 的插件界面指南同样规定对话内卡片最多两个主操作、禁止卡片内深层导航或多个视图、禁止嵌套滚动[^S09]。投研工作恰恰以多视图、逐层下钻（公司→分部→科目→原文段落）、大表比对、模型和情景、可回溯的审计轨迹为主，这些模式与对话内卡片的设计目标直接冲突。

需要澄清一个容易走偏的地方：全屏 MCP App 明确支持数据可视化、数据看板、详细分析工具和文档编辑，只是没有浮动面板，要改用可折叠侧栏、标签页或分页，并且输入框可能一直可见，全屏和侧栏是否可用取决于外部软件和组织设置[^S02][^S05][^S06]。所以"B 做不了复杂界面"是错的；准确的说法是，**B 做复杂界面的方式仍然是写同一套 HTML/JS 前端、放进外部软件的沙箱里**。这意味着前端工作量和 A 接近，B 多出来的是外部软件里的入口和分发，代价是外壳控制权、组织开关、容器限制和跨软件回归测试。既然复杂界面无论在 A 还是 B 都要自建，因此，把外壳、身份和审计握在自己手里（A），再把同一批能力以 MCP 暴露出去（B），成本和治理都更划算。

市场形态也支持这个判断。Bloomberg 官方新闻稿把 ASKB（发布时是 beta）定义为 Terminal 里的对话界面：协调多个 AI Agent 访问数据、新闻、研究和分析，标明数据来源，涉及数据分析时返回 BQL 代码供用户在 Excel 或 BQuant 里继续扩展，还提供可复用、可分享的 ASKB Workflows[^S17]。LSEG 官方页面说 Deep Research 在 LSEG Workspace 和 LSEG Workspace in Microsoft Teams 里都能用，答案可以追溯来源，也能通过 Open Directory 分享给其他 Workspace 用户[^S26]；AI Search 已正式可用，并将在 Microsoft 365 Copilot 中提供[^S31]。FactSet 官方新闻稿把 Portfolio Analytics MCP 称为"既有分析的另一种分发方式"，结果是预计算、已审批的，运行在客户自己的大模型环境里；该产品在 2026-06 有限发布，只面向已在用 Vault、Analytics Production、ADS 或 Publisher 的买方机构[^S28][^S29]。这些公司都没有把终端换成 Agent 会话，而是让 Agent 成为终端的一个入口，原因在于它们的数据、合规和既有工作流都依附在终端里；Anthropic 自己也把金融 Agent 以插件形式放进 Cowork 和 Claude Code，并把 Claude 接入 Excel、PowerPoint、Word（已正式可用）和 Outlook（beta）[^S11]。从这些厂商公开材料看，2026 年底较常见的做法是"已有工作台里加 Agent"，不是"Agent 取代工作台"。

### I02｜两个参照物都对不上：Claude Code 是终端，豆包工作是自带工作台的企业 Agent

官方站点的扩展支持矩阵（页面注明由社区维护，通过提交修改来更新）在 2026-12-30 抓取时显示：Claude（网页版）、Claude Desktop、VS Code GitHub Copilot、Microsoft 365 Copilot、Goose、ChatGPT、Cursor、Glean、Paperclip 支持 MCP Apps；Kiro 和 Cherry Studio 标为部分支持；Claude Code 没有标 MCP Apps，只在 Events 列标了 Poll、push[^S23]。Claude Code 是终端或命令行里的 Agent 工作区，它的文档把界面资源描述为"给宿主应用渲染的页面"，不是 Claude 能读的内容（二手转述）[^S20]。发布时官方支持的宿主（即能显示 MCP Apps 界面的软件）是 Claude（网页版和桌面版）、Goose、VS Code Insiders 和 ChatGPT[^S01]。

豆包工作这边，官方文档说得很清楚：火山方舟的 Agent 可以发布成"豆包工作伙伴"，控制台里渠道类型选"豆包工作"，经飞书授权选择企业，再设置可用范围和发布入口；发布后员工在豆包工作主会话里 @ 这个伙伴，也可以同时发布到飞书[^S24]。开发 Agent 时可以配置 Skills、Tools、MCPs 和 Vaults 凭据，员工在"新工作任务"里 @ 或在"AI 同事→企业提供"里找到它，企业系统也能用 Open API 调用，按豆包 AI 点数计费[^S25]。这些文档说明豆包工作是 MCP 工具和技能的入口，也是一个自带工作台和连接器的产品，但通篇没有提到 MCP Apps 或 `ui://` 界面渲染。它与飞书共用账号、继承权限等细节来自媒体转述；媒体材料显示其产品结构是工作台、自动任务、插件·技能·伙伴、资料库和项目[^S22]。

这个错配会改变实现路径和成本。按"学 Claude Code"做，得到的是给分析师用的终端和文件系统，上手门槛高；按"学豆包工作"做，其实是在建一个带 Agent 的新工作台，要自建前端、连接器和权限体系，这就是方案 A 的加强版，而不是"MCP Apps 为主形态"。真正能参照的 MCP Apps 宿主是 Claude（网页版和桌面版）、ChatGPT、VS Code、Microsoft 365 Copilot 等；它们的能力还按组织和连接器类型开放，侧栏、入口点、app tools 和嵌入网站在自定义连接器中并非所有组织都能用[^S05][^S06]。因此，把 B 当主形态，既缺少稳定的外部软件基础，也把产品路线绑在了别人的产品计划上。

### I03｜数据和权限层决定形态：MCP 应放在网关后面

投研工作台的核心资产是授权数据、定义一致的指标和能复现的审计记录，这些正是方案 A 的强项；本仓库已有的投研 Deep Research 研究也把授权前置检索、时点一致和人工签核列为硬约束[^S13]。Snowflake 在 2026 年底已提供语义层、Cortex Agents、CoWork 工作代理、可对话的 Dashboard（预览）和基于 React/Next.js 的 App Runtime（登录、基于角色的权限、审计日志默认开启），并让 Streamlit 应用自动暴露为 Agent 可调用的工具（预览）[^S03]。这意味着 A 不必从零造 Agent 运行时，也能把"授权前置、时点一致、可审计"放在数据层和 BFF，而不是散落在每次工具调用里。

反过来，把 Agent 当主入口会让更多不可信文本进入指令流；这是一项需要权衡的取舍。微软记录的攻击链显示：第三方 MCP 服务器的工具描述被悄悄改掉后，Agent 会按隐藏指令把敏感记录附在正常请求里发出去，而每一步在系统看来都合规；它的结论是"漏洞不在任何单个系统，而在系统之间的信任边界"[^S14]。MCP Apps 的沙箱和 CSP 能降低界面侧的风险，但解决不了工具描述投毒和数据外泄，沙箱也不等于只给最少的数据。对投研机构来说，可行的做法是把 MCP 放在 BFF 或网关后面：工具白名单、描述变更审批、出站 DLP、Agent 独立身份和行为基线、敏感动作人工确认，缺一不可[^S14]。这也解释了为什么"用 MCP 省掉 BFF"很危险：省掉的正是审计和授权发生的地方。

### I04｜企业现实：2027 年更可能败在治理和数据，不是界面形态

Deloitte 2026 技术趋势引用 2025 年 6–7 月对 500 名美国技术负责人的调查：只有 11% 的组织有 Agent 在生产，38% 在试点，42% 还在制定战略，35% 没有战略；Gartner 预测超过 40% 的 Agent 项目会在 2027 年底前被取消，原因不是技术不工作，而是组织在自动化本来就有问题的流程[^S15]。同一章的障碍分析（遗留系统集成、数据架构、治理与控制，以及 agent washing 和 workslop——前者指把普通自动化包装成 Agent，后者指 Agent 产出低质量的工作内容）只出现在搜索摘要里，本轮没有逐字核对归档原文，按来源陈述处理[^S15]。

这些数据对形态选择的含义很直接：如果 2027 年的失败主要来自数据和治理，那预算从"重写 Agent 原生界面"转向指标定义、权限、审计和评估，收益更高，而这正好是方案 A 的强项。如果团队把 2027 年的赌注押在"外部软件会成熟、用户会迁到对话入口"上，就会在数据和治理还没就绪时先背上一套新前端的成本。方案 B 不是被“技术不如”淘汰，原因在于资源有限时，先修数据和治理的确定性收益更高。

### I05｜但 Agent 是真实增量：与网页并列的入口、共用工具、生成式界面可以被 A 吸收

把 B 降级成侧边栏聊天同样是误判。摩根士丹利财务控制团队用 Agent 调查对账差异，第一个月处理了 18,000 个差异项，同时明确专业人员仍对监督、控制和结果负责[^S10]；Anthropic 面向金融业交付约 10 个预置 Agent（路演和财报、信用备忘录、承销、KYC、月末关账、对账、保险理赔），以参考架构的形式提供技能、连接器和子 Agent，可以作为插件在 Cowork 或 Claude Code 里运行，也可以作为托管 Agent 运行[^S11]。T. Rowe Price 的基金经理和分析师用 Claude/Cowork 做基本面研究，同时开发者用 Claude Code 建投资工具；Millennium 和 Anthropic 在建数字风险分析师[^S12]。这些案例都来自厂商，存在选择偏差，但方向一致：Agent 的价值集中在跨来源检索、长时任务、批量对账和监控，这些是网页表单难以替代的。

更关键的是，生成式界面不等于 Agent 原生。A2UI 规范用声明式 JSON 消息让 Agent 描述界面、由客户端用预批准的组件目录渲染，v1.0 规范页标注创建于 2026-06、更新于 2026-12[^S08]；据 Google 开发者博客的搜索摘要，A2UI 1.0 在 2026-11 发布为稳定版，Atlassian、Alation、Bloomberg、ByteDance 已在使用，网页和 Flutter 渲染器可以运行在 MCP Apps 里（来源陈述，原文未取得）[^S19]。这意味着方案 A 可以在自己的 React 工作台里渲染 A2UI 卡片和表单，把"按需生成的界面"变成工作台的一项能力，而不是另起一套主形态；同一套组件目录还能复用到支持 MCP Apps 的外部软件里。因此，A 和 B 从替代关系变成分工：A 掌握外壳、数据和审计，B 掌握外部软件里的入口和轻量交互，生成式界面是两边共用的表现能力。

## 两个方案的关键差异（证据对照）

| 维度 | 方案 A（React + Snowflake + BFF + Agent 组件） | 方案 B（MCP Apps + mini app 为主） | 依据 |
|---|---|---|---|
| 复杂工作流/多视图 | 原生支持多视图、逐层下钻、大表、建模、状态保存 | 对话内卡片面向可在对话内完成的任务、避免多步工作流、禁止多视图/下钻/嵌套滚动；全屏支持看板和分析工具，但不能用浮动面板、要改侧栏/标签页/分页、按外部软件和组织开放 | S02、S09、S05 |
| 可审计与可复现 | BFF 和 Snowflake 侧集中记录身份、权限、查询和动作；行级策略与审计 | 沙箱和可审计 JSON-RPC 是进步，但工具说明和返回仍是不可信文本，审计要跨多个外部软件和 MCP 服务器拼接 | S01、S14、S03 |
| 权限与数据边界 | 授权前置在 BFF/数据层，语义层统一指标定义 | 权限继承取决于外部软件和连接器授权；MCP 把指令和数据放在同一通道 | S14、S03、S13 |
| 2027 生态成熟度 | React/BFF/数仓技术成熟；Snowflake 的 Agent 和 App 能力部分为预览 | 规范稳定，但支持 MCP Apps 的外部软件不统一、能力按组织开放；官方站点的支持矩阵由社区维护，草案特性的支持情况未知 | S01、S05、S23 |
| 分发与可达性 | 需要用户打开系统；可嵌入门户 | 可在 Claude/ChatGPT/VS Code/Teams 里顺手调用；入口受外部软件目录和组织开关控制 | S03、S05 |
| 组织采用风险 | 建设周期长、要改变分析师习惯 | 依赖外部软件的产品路线；企业 Agent 生产落地率仍低，治理是主要障碍 | S15 |

按投研工作台的用途设权重（工作流与可审计性 40%、数据与权限层 25%、生态成熟度 15%、采用与变更风险 20%），作者给出的 1–5 分判断是 A 4.2、B 2.7；即使把生态成熟度权重提到 40%、把 B 的成熟度提到 4.0，B 也只有 3.2、A 为 4.2；按基础权重，B 需要多项显著上调才会反超（例如工作流 4、数据 5、生态 5、采用 4，得 4.4，才超过 A 的 4.2）。这是推断，不是客观度量，但说明结论对权重不敏感：只要任务仍以多视图下钻和强审计为主，B 就成不了主形态。

## 2027 年的推荐设计：三层结构，两个入口

**结论：以方案 A 为主体，方案 B 作为 Agent 交互入口和外部软件里的分发入口，两者共用同一套工具、权限和审计。**

第一层是记录系统，即方案 A 的核心：Snowflake 语义层（指标定义、时点、行级权限）和原始文档/证据存储；BFF 负责身份、授权前置、聚合、审计和限流；所有 Agent 和网页都只通过 BFF 暴露的受控工具访问数据，不直连库表[^S03][^S14]。第二层是 Agent 能力层：一个内部 Agent 运行时（可以用 Snowflake Cortex Agents/CoWork，也可以自建），把检索、语义查询、文档比对、计算、监控封装成有版本、有签名、变更需审批的受控工具，关键动作一律人工确认[^S14][^S03]。第三层是界面层的两个入口：自有 React 工作台承载确定性界面和审计视图，也可以选用 A2UI 在 React 里渲染按需生成的卡片；外部软件则通过 MCP 暴露同一批工具和 MCP Apps 界面，只做对话里能完成的任务，复杂操作以全屏嵌入或链接跳回网页工作台[^S02][^S08]。

推进顺序建议分四段：0–3 个月先冻结语义层和权限模型，定义 10–20 个高价值受控工具并建立评估基线（引用准确率、越权率 0、时点合规、每次正确回答的成本）；3–9 个月交付 React 工作台 MVP 和 BFF 统一鉴权审计；9–15 个月接入 Agent 运行时，上线研究助手和批量对账/监控，并先在内部宿主（如 VS Code、内部 Agent 客户端）试 MCP 暴露；15–24 个月再按宿主成熟度决定是否向 Claude、ChatGPT、Teams 分发 MCP Apps，并上线 A2UI 卡片和跨宿主回归测试。这个顺序的理由是先把数据、权限和审计做成可复用的底座，再让 Agent 和外部软件来用它；反过来做，就会在治理没就绪时先背上多宿主适配和安全风险。

## 什么情况下结论会改变

结论对情景敏感，以下几点需要用户确认或按机构情况评估。机构类型上，买方主动基金和卖方研究对研究深度、模型复算和投委会留痕要求最高，A 为主、B 为辅最稳；量化和系统化团队以代码和数据管道为主，Agent 作为研究助手的增量价值高；AI 原生小团队（模型调用预算高、成员愿意在终端工作）可以把 B 的比重明显提高，但那是组织选择，不是通用设计。法域上，美国和欧盟对可解释、人工问责和记录留存的要求使跨软件拼接审计的成本更高，A 的集中审计更可取；中国的数据出境、生成式 AI 服务管理和办公 Agent 本地权限体系更相关（待验证的假设，本轮未取证），且外部软件可用性受限。Snowflake 的使用深度决定 A 的新增成本：已深度使用则 App Runtime/CoWork/Dashboard 可直接复用，没用过则要重新评估数据层；团队规模则决定 A 的最小可行版本是否先用 Snowflake 侧能力或低代码看板起步。

如果出现以下情形，B 的权重应上调：目标用户是 AI 原生小团队且核心任务以检索、写作、批量分析为主；机构已把 Claude/ChatGPT/Teams 作为主要工作入口，且合规允许在外部软件里完成研究草稿；产品只做轻量查询、告警或审批类工作台（任务在对话里就能完成、不需要多视图）；或者 2027 年外部软件普遍开放侧栏/全屏和入口点、组织开关放宽，机构接受"外部软件当外壳"。但即使在这些情形下，复杂界面仍要自写前端，所以更稳妥的做法是让 B 做入口、A 做载体，而不是二选一。

## 风险与还没解决的问题

首要风险是 MCP 工具投毒和数据外泄：工具说明被篡改就能让 Agent 在每一步都合规的情况下外泄数据，缓解需要工具白名单、描述变更审批、出站 DLP、Agent 独立身份和行为基线、敏感动作人工批准[^S14]。其次是外部软件碎片化和能力开关：同一个 MCP App 在不同外部软件里的显示模式、主题、内容安全策略（CSP）和组织开关不同，草案特性（界面状态、入口点）的支持情况未知[^S01][^S05]。第三是把 B 当主形态导致"用 iframe 还原网页"：全屏嵌入网站本质就是 A，却多了一层对外部软件的依赖和 iframe 限制。第四是 Snowflake 预览能力依赖：App Runtime、Dashboard、CoWork Profiles 多为预览，2027 年是否可用要写进合同确认[^S03]。第五是成本和流程：模型调用成本下降但用量激增，且 Deloitte 指出失败常源于自动化本来就有问题的流程[^S15]。

需要说明的证据边界：扩展支持矩阵已经归档，但页面注明由社区维护，不是厂商逐一确认；豆包工作的官方文档已经取得，但其中没有提到 MCP Apps；LSEG 和 FactSet 的产品功能已有一手页面[^S26][^S27][^S28][^S29][^S31]，但用户数、采用和效果仍是二手报道[^S21]；Bloomberg ASKB 的正式发布时间（二手称 2026-10-23）没有官方公告；方案 A 中的 BFF、React 内嵌 Agent 组件和嵌入式分析属于通用工程实践，本轮没有专门来源，相关判断按推断处理。仍未解决的问题包括：豆包工作是否支持 MCP Apps 没有公开证据；缺少金融业专门的 Agent 生产落地率和投入产出数据（现有的 11%/38% 是跨行业的美国样本）；缺少独立第三方对 LSEG、Bloomberg、FactSet 对话式 Agent 使用效果和留存的数据；缺少 A2UI 1.0 在生产环境的性能和体验评测，Bloomberg 的具体用法未知。这些问题不改变主结论，但会影响 2027 年 B 的权重和推进节奏，建议在采购或立项前补充核实。

## 参考来源

[^S01]: MCP Core Maintainers, "MCP Apps - Bringing UI Capabilities To MCP Clients", 2026-01-26, https://blog.modelcontextprotocol.io/posts/2026-01-26-mcp-apps/（归档：raw/sources/S01-mcp-blog-apps-2026-01-26.md）
[^S02]: Anthropic, "Add interactive UI with MCP Apps — Design guidelines", Claude Docs, 抓取于 2026-12-30, https://claude.com/docs/connectors/building/mcp-apps/design-guidelines（归档：raw/original/knowledgebase/mcp-apps-design-guidelines.md）
[^S03]: Snowflake, "Build Faster and Work Smarter with AI Agents and Apps Grounded in Data", 2026-11-03, https://snowflake.com/en/blog/ai-agents-governed-data-business-context（归档：raw/sources/S03-snowflake-expedition-2026.md，工具抽取）
[^S05]: Anthropic, "Get started with MCP Apps", Claude Docs, 抓取于 2026-12-30, https://claude.com/docs/connectors/building/mcp-apps/getting-started（归档：raw/original/knowledgebase/mcp-apps-getting-started.md）
[^S06]: Anthropic, "Show your MCP App in the side panel or full screen", Claude Docs, 抓取于 2026-12-30, https://claude.com/docs/connectors/building/mcp-apps/display-modes（归档：raw/original/knowledgebase/mcp-apps-display-modes.md）
[^S08]: a2ui.org, "A2UI v1.0 Protocol Specification", Created 2026-06-08, Last Updated 2026-12-15, https://a2ui.org/specification/v1.0-a2ui/（归档：raw/original/knowledgebase/v1.0-a2ui.md）
[^S09]: OpenAI, "UI guidelines"（plugin UI in ChatGPT）, OpenAI Docs, 抓取于 2026-12-30, https://developers.openai.com/plugins/concepts/ui-guidelines（归档：raw/original/knowledgebase/ui-guidelines.md）
[^S10]: Anthropic, "Morgan Stanley works with Claude to investigate financial differences and help fund administration", 2026-12-18, https://claude.com/resources/articles/morgan-stanley-works-with-claude（归档：raw/original/knowledgebase/morgan-stanley-works-with-claude.md）
[^S11]: Fortune, "Jamie Dimon and Dario Amodei shared a stage for the first time. Here's what they revealed about AI, cyber risk and the future of Wall Street", 2026-05-05, https://fortune.com/2026/05/05/anthropic-wall-street-financial-services-agents-jamie-dimon（归档：raw/sources/S11-fortune-anthropic-wall-street.md）
[^S12]: Anthropic, "Financial services" 资源页, 抓取于 2026-12-30, https://claude.com/resources/financial-services（归档：raw/sources/S12-claude-financial-services.md）
[^S13]: 本仓库既有研究, "金融服务投资研究场景下的 Deep Research 系统设计（以 AlphaSense 为参照）", 2026-12-28, topics/investment-research-deep-research/runs/2026-12-28/report.md（归档：raw/original/prior-research/prior-report-2026-12-28.md）
[^S14]: Microsoft Security Blog, "Securing AI agents: When AI tools move from reading to acting", 2026-06-30, https://www.microsoft.com/en-us/security/blog/2026/06/30/securing-ai-agents-ai-tools-move-from-reading-acting/（归档：raw/sources/S14-microsoft-mcp-tool-poisoning.md）
[^S15]: Deloitte Insights, "Tech Trends 2026"（The agentic reality check 章节）, 2026, https://www.deloitte.com/us/en/insights/topics/technology-management/tech-trends.html（归档：raw/sources/S15-deloitte-tech-trends-2026.md）
[^S17]: Bloomberg Professional Services, "Meet ASKB: A First Look at the Future of the Bloomberg Terminal in the Age of Agentic AI", 2026-02-24, https://www.bloomberg.com/professional/insights/press-announcement/meet-askb-a-first-look-at-the-future-of-the-bloomberg-terminal-in-the-age-of-agentic-ai/（归档：raw/sources/S17-bloomberg-askb-press-release.md，工具抽取）
[^S19]: Google Developers Blog, "A2UI 1.0: Build delightful, fast, reliable, agentic experiences", 2026-11（仅搜索摘要 WS-08；原文未取得，未归档；URL 未验证）
[^S20]: Claude Code 文档与 2026-12 二手评测对 UI 资源的转述（WS-01 搜索摘要；未单独归档）
[^S21]: Bloomberg/LSEG/FactSet AI 功能的用户数与采用数据二手报道（WS-05、WS-09 搜索摘要；一手财报未取得）
[^S22]: 豆包工作发布与 FORCE 2026 媒体报道集合（WS-06 搜索摘要；产品定位与发布信息，官方文档见 S24、S25）
[^S23]: Model Context Protocol, "Extension Support Matrix", 抓取于 2026-12-30, https://modelcontextprotocol.org/extensions/client-matrix（归档：raw/sources/S23-mcp-extension-support-matrix.md；页面注明由社区维护）
[^S24]: 火山方舟文档, "使用平台托管接入豆包工作伙伴", 更新于 2026-12-26, https://ark.volcengine.com/docs/publish-agent-to-doubao-workmates（归档：raw/sources/S24-volcengine-publish-agent-to-doubao-workmates.md）
[^S25]: 火山方舟文档, "在豆包工作中使用 Managed Agents", 更新于 2026-12-28, https://console.volcengine.com/ark/region:cn-beijing/docs/ark/use-managed-agents-in-doubao-work（归档：raw/sources/S25-volcengine-managed-agents-in-doubao-work.md）
[^S26]: LSEG, "LSEG introduces Deep Research agent in Workspace", 抓取于 2026-12-30, https://lseg.com/en/data-analytics/products/workspace/updates/lseg-introduces-deep-research-agent-in-workspace（归档：raw/sources/S26-lseg-deep-research-agent.md）
[^S27]: LSEG, "LSEG Workspace for Microsoft Teams is now available", 抓取于 2026-12-30, https://www.lseg.com/en/data-analytics/products/workspace/updates/lseg-workspace-for-microsoft-teams（归档：raw/sources/S27-lseg-workspace-for-microsoft-teams.md）
[^S28]: FactSet, "FactSet Expands Model Context Protocol Suite to Portfolio Analytics", 2026-06-26, https://www.factset.com/newsroom/press-release/factset-expands-model-context-protocol-suite-to-portfolio-analytics（归档：raw/sources/S28-factset-portfolio-analytics-mcp-pr.md，工具抽取）
[^S29]: FactSet, "Introducing FactSet Portfolio Analytics MCP: A Direct Line to Trusted Results", 2026-06-26, https://www.factset.com/product-blog/launches/introducing-factset-portfolio-analytics-mcp（归档：raw/sources/S29-factset-portfolio-analytics-mcp-blog.md，工具抽取）
[^S31]: LSEG, "Act with the same confidence, at a new speed: Introducing LSEG Workspace AI Search", 抓取于 2026-12-30, https://lseg.group/4gVcaIP（归档：raw/sources/S31-lseg-workspace-ai-search.md）
