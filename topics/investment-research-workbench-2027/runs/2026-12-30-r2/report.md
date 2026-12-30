# 金融投资研究工作台在 2027 年怎么建：常规网页应用，还是 Agent 原生（修订版）

> 研究基准日：2026-12-30｜核心问题：面向 2027 年的金融投资研究工作台，应以常规网页应用（React 界面 + Snowflake 大数据分析 + BFF + AI Agent 组件，方案 A）为主，还是以 AI Agent 为主（MCP Apps + mini apps，参考 Claude / 豆包工作，方案 B）？哪一种更合理，边界条件是什么？
> 本轮说明：这是对上一轮报告（`runs/2026-12-30/`）的纠错重跑，旧报告原样保留，本报告（`runs/2026-12-30-r2/report.md`）为当前最新结论。上一轮“用户设想的两个参照物都对不上”的判断已被本轮官方一手证据推翻，正式收回。
> 证据读法：正文用“官方原文”“厂商自己说的”“二手报道”“推断”标明依据强度；厂商白皮书和案例属于厂商自述，不等于独立审计。脚注编号对应同目录 `source-index.md`。机构类型、法域、数据出域政策和现有宿主采购情况未向你逐项确认，报告按情景给出适用条件。

## 核心结论

1. **上一轮说“两个参照物都对不上”是错的，予以收回。** 你给的 Claude 官方文档明确写 MCP App 在 Claude 会话内渲染，支持侧栏、全屏、Artifacts 页入口与固定到左侧栏、app tools、消息、嵌入自有网站和下载[^S05]。你给的豆包官方文档就是《查看并使用工作台》，明确有“工作台”产品；它列表页官方截图推荐栏的第一个卡片就是「金融投研工作台」[^S32]。两个参照都成立，只是不在同一层：Claude 是开放标准 MCP Apps 的宿主参照，豆包是平台内“场景工作台”的参照（I01）。
2. **Claude 里能做复杂投研界面，而且已有的 React 前端可以复用，不必推倒重写。** MCP App 不只是一张对话小卡片：官方把全屏定位用于数据看板、详细分析工具和文档编辑，侧栏能开着看板同时聊天，还能用 `<iframe>` 在应用里直接加载你自己的网站（官方举例就是产品的编辑器或 dashboard）[^S02][^S47]。真正的代价从“重写界面”转移到了分发准入、组织开关和 iframe 运行限制：目录连接器默认上架为 Community，没有入口点和嵌入网站权限，而 Verified 标签官方写明没有单独申请入口[^S66]；自定义连接器的嵌入网站只对部分组织和部分会话开放[^S47]（I02、I03）。
3. **豆包工作的「工作台」是介于方案 A 与 MCP Apps 之间的第三种形态。** 官方把它定义为把同一工作场景的技能、插件、偏好指令和常用任务入口集中在一个页面，界面主体是问候语、对话框和场景技能/插件快捷条[^S32]。它的插件官方写明通过 **MCP 或 CLI** 连接外部数据（自定义连接器支持 HTTP 和 STDIO），内置插件覆盖金融领域；技能上传要求带符合 Agent Skills 规范的 `SKILL.md`[^S38][^S54]。但在本轮已核查的豆包官方帮助中心、白皮书和火山方舟文档范围内，未见它支持 MCP Apps（`ui://`）界面渲染的公开证据（I04）。
4. **Claude Code 适合当开发协作者，不适合当投研工作台主界面外壳的参照。** 官方定义里的 Claude Code 包含终端、IDE 扩展和桌面 App 的 Code 标签页[^S68]。Claude Code 官方 MCP 文档写明：`ui://` 资源是“给宿主应用渲染的页面，不是给 Claude 读的内容”，默认从 `@` 提示和资源列表工具结果里排除[^S51]。它的可视化产出主要是发布到 claude.ai 的 Artifacts 网页，官方明确建议需要后端的内部工具部署在自己基础设施上，不要发布成 artifact[^S53]。桌面版 Code 会话确有官方记载的受限 widget 渲染路径，但限制较多且出自特定部署文档（详见 I01），不能据此把 Claude Code 当成通用 MCP Apps 宿主。
5. **不管外壳选自有网页、Claude 还是豆包，权限、审批和审计都必须放在你自己的后端。** Claude 官方文档写明：视图代码用 `app.callServerTool` 直接调后端工具时，用户看不到审批提示框[^S67]；官方安全文档也承认 `Always ask` 在深度研究（research）里尚不完全支持、还能被其他工具绕过，甚至提醒用户避开金融文档和凭据[^S62]。因此 Snowflake 语义层加自有 BFF（负责登录鉴权、权限过滤、审计和限流的服务层）继续作为受控 MCP 网关，是三条路线共同需要的地基（I05）。
6. **2027 年的推荐从“固定方案 A 为主”改成“底座共用、外壳按机构条件选”。** 数据、权限、审计层和工具接口（MCP）、工作方法（`SKILL.md`）做成一套标准资产。对强监管、多视图建模重的机构，主外壳用升级后的方案 A：自有 React 工作台吸收豆包“场景模板工作台”的做法（预配技能、工具、指令和上下文），Claude 和豆包作可插拔入口；对检索写作为主、团队小、已经合规采购了 Claude 或豆包企业版的机构，直接拿宿主当主外壳（纯 Claude 路线或纯豆包路线）更快、更省前端维护成本（I06，算数情景见下文对比表）。

## 综合分析：上一轮为什么把三个东西比错了

这项研究表面上是问“React 网页好，还是 Agent 对话好”，真正决定架构的是三层的归属：底层的数据、权限和审计归谁管，中间的工具和技能用什么协议封装，外层的窗口、入口和交互容器放在谁的软件里。上一轮把这三层捆在了一起，因此用一个局部事实（Claude Code 在社区矩阵未勾选）推出了过大的整体结论；这一轮把三层拆开核对后，参照物的真实能力和真实约束才同时显出来。

| 上一轮的说法 | 本轮核对官方一手材料后的事实 | 出错原因 |
|---|---|---|
| “用户设想的两个参照物都对不上”（旧报告核心结论第 3 条、I02 标题） | Claude 官方文档支持 MCP Apps 完整宿主能力[^S05]；豆包官方帮助中心有专门工作台功能，官方截图首推「金融投研工作台」[^S32] | `context.json` 里 `topic.question` 写“参考 Claude/豆包工作”，`topic.background` 写“Claude Code / 豆包工作”，两处表述并存。上一轮只查了 Claude Code 的社区矩阵状态，拿它否定了整个参照 |
| 引 [^S05] 只为证明“部分能力按组织开放”，未引用其正面能力 | 同一页面明确列出侧栏/全屏、Artifacts 入口、嵌入自有网站（编辑器/dashboard）和一次开发跨宿主运行[^S05] | 选择性采信：该页上一轮已经在本地归档，正文只摘了限制段，漏掉了能力段 |
| 豆包“官方文档没提工作台，产品结构是媒体转述”，“学豆包工作就是方案 A 的加强版” | 豆包官方帮助中心有 43KB 的全量 `llms.txt` 目录和十几篇工作台、插件、标签页、审核文档；工作台是技能/插件/指令聚合的场景首页容器[^S32][^S34][^S38] | 只看了火山方舟的 Agent 发布渠道文档[^S24][^S25]和媒体摘要，没去读豆包产品自身的帮助中心；又把场景工作台误认成传统 dashboard |
| “官方扩展矩阵里 Claude Code 没勾 MCP Apps”（该具体事实成立） | 原始 HTML 复核确认 Claude Code 在 Host 主表确实无 MCP Apps 勾选[^S23]；但 Claude Code 官方文档有专门的 `ui://` 说明[^S51]，且 Desktop on 3P 文档另有 Code 会话受限渲染说明[^S61] | 把 Claude Code 的矩阵状态当成 Claude 产品家族的结论；上一轮归档的矩阵 Markdown 还丢失了全部 SVG 勾选图标（本轮已补原始 HTML） |

## 综合分析：洞察与论证主线

### I01｜Claude、Claude Code 和豆包工作台各自是什么层级

先把 Claude 家族的名字对齐。Anthropic 官方插件支持文档把三个表面定义得很清楚：**Chat** 指 claude.ai 网页、Claude 桌面 App 和移动端 App；**Cowork** 指桌面 App 里执行多步任务的 Cowork；**Claude Code** 指终端、IDE 扩展和桌面 App 的 Code 标签页[^S68]。官方正在把 Chat 和 Cowork 合并成“统一 Claude 体验”（unified Claude experience）：同一个对话既能快速问答，也能多步调研、跑代码、生成带公式的表格和 PPT，不需要用户事先选模式[^S46][^S59]。这就是 Claude 官方面向 2027 年的主力产品形态。

Claude Code 在这个家族里承担的是写代码、跑脚本、操作本地文件和生成开发产出。它在桌面 App 里是一个 Code 标签页，支持并行会话、diff 审阅，还能在右侧 Browser pane 启动本地 dev server 预览正在开发的网页应用[^S50]。当它要产出交互页面给用户看时，官方主推的是 **Artifacts**：把页面发布到 `claude.ai` 的实时网页链接，在浏览器打开、可以分享，也能通过 MCP 连接器拉数据更新；官方在 Artifacts 文档里直接提醒“需要后端的内部工具部署在自己的基础设施上，而不是发布成 artifact”[^S53]。插件跨表面加载的组件也不一样：远程 MCP 服务器在 Chat、Cowork、Claude Code 都能加载使用，插件内打包的本地 MCP 服务器在普通 Chat 里会被忽略，Agents 和 Hooks 在普通 Chat 里也会被忽略（统一体验中可用）[^S68]。注意这不等于所有本地 MCP 都不能显示界面：Claude Desktop 经 `claude_desktop_config.json` 直连的本地服务器可在会话内渲染 inline MCP App，只是 app tools、入口点和嵌入网站仍要求远程服务器[^S05]。

**Claude Code 能不能显示 MCP Apps 界面？** 要分三句话说准，少说任何一句都会偏：

- 在 Claude Code 官方 MCP 文档里，`ui://` 和 `text/html;profile=mcp-app` 资源被明确定义为“供宿主应用渲染、而非供模型阅读的页面”，默认不出现在 `@` 提示和资源列表工具的结果里（用户按 URI 手动读取仍可以）；官方社区维护的支持矩阵 Host 主表也未给 Claude Code 勾选 MCP Apps（该矩阵给 Claude 网页版、Claude Desktop、VS Code、M365 Copilot、ChatGPT、Cursor 等标了支持）[^S51][^S23]。
- 但官方《Add managed MCP servers》文档里有一节《MCP Apps in Code sessions》：在本机或 WSL 的 Code 会话中，Claude Code 自己连接的 MCP 服务器若返回 MCP App，**Claude Desktop 可以显示这个 widget**，前提是 Claude Desktop 版本不低于 19.9903.0；widget 渲染在应用自己提供的 frame 里（非 `*.claudemcpcontent.com`），**不能调用工具**，受 `allowedEgressHosts` 出站域名白名单限制，设了 `disableNonessentialServices=true` 或走 SSH 远端会话或组织为 HIPAA-ready 时不显示[^S61]。该页位于 `Claude Desktop on 3P`（自配模型推理提供方的桌面版）文档集下，这一 Code 会话渲染规则在普通订阅版桌面端是否完全一致适用，页面没有单独写明。
- 同一页还披露了一个容易忽略的安全差异：用户自己在 Claude Desktop 里添加的本地 MCP 服务器 widget 在 Code 会话里调用自身服务器工具时**没有审批弹窗**，甚至用户在界面里把该工具设为关闭或 Blocked 也不拦，除非组织在策略里显式阻止或设为 ask（19.28495.1 之前版本行为另有差异）[^S61]。

**这对你的问题意味着什么（推断）**：如果你想参照“Claude 里的 MCP Apps + mini app 工作台”，正主是 **Claude 网页版和桌面版（含统一体验/Cowork）**，不是 Claude Code。Claude Code 可以作为投研人员的自动化助手（写分析脚本、批量跑数据、生成报告网页）接同一套后端 MCP 工具，但把它的界面当主工作台外壳，会押在受限且面向开发场景的容器上。

### I02｜Claude 的 MCP Apps 能承载多复杂的界面，前端能复用多少

上一轮说“复杂界面在方案 B 里仍要自己写一套前端，只是放进别人的沙箱”。本轮核对官方文档后，前半句要改成：**Claude 支持三种界面位置，而且可以直接嵌入你已有的网页应用，所以前端代码本身能够复用**。

| 界面位置或入口 | 官方原文能力 | 具体限制（官方原文） |
|---|---|---|
| 对话内卡片（inline） | 适合状态确认、简单数据展示和选择、带少量展开的摘要、短平快操作[^S02] | 高度随内容自适应、不能有嵌套滚动；最多 2 个操作（放卡片底部）、4–5 个数据点；无下钻/面包屑/多视图、无菜单和弹层[^S02] |
| 侧栏（side panel） | 在对话旁边持续打开应用，用户边看应用边聊天，适合文档、看板、地图和协同编辑[^S02]；可在卡片上方点展开或让代码请求打开[^S06] | 默认宽约聊天区一半，最窄可缩到约 320px；代码里读到的模式值是 `fullscreen`（传 `sidebar` 会报参数错误，侧栏也算 `fullscreen`）；只在支持侧栏的组织/会话可用[^S06][^S02] |
| 全屏（full screen） | 官方明确列出用途：数据可视化和 dashboard、详细分析工具、文档编辑、需要更大空间的富任务[^S02] | 不能用浮动面板，要改用可折叠侧栏、标签页或分页；对话输入框可以一直显示；如果环境支持侧栏，代码请求打开会先落在侧栏，再进入全屏；视图脚本调用 `requestDisplayMode` 的展开请求须由用户点击或按键触发（服务端 `preferredDisplayMode` 可免点击打开侧栏，但不直接进全屏）[^S02][^S06] |
| Artifacts 页入口与固定侧栏 | 标记一个全局入口点工具后，Claude 可在 Artifacts 页显示应用磁贴，用户不用先提问就能打开；还能固定（Pin）到左侧导航栏[^S48][^S58] | 必须是远程服务器；目录连接器必须 Verified（或自定义连接器），**Community 上架安装的用户看不到 Artifacts 入口和侧栏固定**；用户要有统一体验且未禁用连接器，组织须开放入口点权限[^S48]。帮助中心另注明：部分免费账号没有「+」，银行类（banking）应用暂不能固定到侧栏[^S58] |

用户侧的官方帮助中心也说明，交互式连接器不只是看图表：用户可以直接在界面里**筛选、排序和下钻数据**，勾选、确认和执行操作，或者让 Claude 代为修改；整个连接器的界面工具可以被个人或企业管理员单独设为 Blocked，同时保留文本工具正常使用[^S58][^S45]。OpenAI 侧的规则类似但容器规定不完全相同，例如 OpenAI 界面指南同样限制 inline 卡片的操作数量与深导航，全屏用于更复杂的多步任务[^S09]。这些资料放在一起说明，**限制复杂度的地方是“inline 小卡片”这一种形态，不是所有 MCP App**。

真正的复用通道是 **嵌入自有网站（Embedded websites）**：官方文档明确写，你可以在 MCP App 视图里用 `<iframe>` 加载自己的产品网站，“例如你产品的编辑器或 dashboard”[^S47]。这意味着你按方案 A 写好的 React 投研 dashboard 可以原样嵌进 Claude 的侧栏或全屏视图，外层再挂一个薄薄的 MCP App 视图负责接收 Claude 的工具调用和给 Claude 发消息。

**但 iframe 嵌入不是把网址填进去就完事，官方文档给了一组很具体的工程约束**（以下全部来自官方原文[^S47]）：

- **来源权限（谁能嵌）**：目录连接器里，只有 Verified 上架且上架白名单包含该 origin 的网站能加载；Community 上架的来源直接被拦截，界面静默缺内容。自定义连接器里，嵌入网站**只对部分组织开放、且不是每个会话都能用**；用户需在会话里批准来源，批准弹窗还会提示 Anthropic 未审核该网站。若你的自定义服务器地址和某个 Community 上架项撞地址，会被当作目录项处理从而拦截。Claude 匹配上架地址时不看 query string，测试新版本应换独立地址；路径要全小写、不能含 `%`、`;` 或 `//`。
- **跨域安全头**：MCP 服务器的 `ui://` 资源要在 `_meta.ui.csp.frameDomains` 声明你的站点 origin（如 `https://research.example.com`）。你的网站响应头 `Content-Security-Policy: frame-ancestors` 必须同时允许 `https://claude.ai` 和你的固定沙箱域名。固定沙箱域名由服务器 URL 的 SHA-256 哈希前 32 位十六进制字符加 `.claudemcpcontent.com` 组成（`ui.domain`）[^S05][^S47]。官方特别提醒：`frame-ancestors` 里不能写 `https://*.claudemcpcontent.com` 通配符，否则别的连接器的 App 也能框住你的网站[^S47]。
- **网页功能受限**：嵌入后你的页面在浏览器眼里是第三方 iframe 里的页面。`window.open` 和 `target="_blank"` 打不开（要发消息给外层视图转 `ui/open-link`）；`alert`、`prompt`、`print` 无效，`confirm` 永远返回 `false`（所有确认框得自己在页面里画）；文件链接点击不会下载；`requestFullscreen` 会失败；摄像头、麦克风、定位和剪贴板写入权限会失去——而且自定义连接器一旦允许嵌入 origin，**该连接器其他视图也会一起失去这几项权限**[^S47]。
- **登录与令牌风险**：Claude 不往 iframe 里传登录会话，`requestStorageAccess()` 会被拒；Cookie 需要设 `SameSite=None; Secure; Partitioned` 并配置固定 `ui.domain` 才稳妥[^S47]。官方推荐的免密登录做法是：服务器提供一个返回短期单次 token 的工具，标 `_meta.ui.visibility: ["app"]`，视图用 `app.callServerTool` 取 token 再 `postMessage` 给精确域名，由 iframe 换 session。官方紧跟着给出警告：**不能靠 `visibility` 保证 token 保密**，客户端仍可能让模型调用这个工具，token 进入对话记录后，拿到的人在有效期内就能换 session[^S47]。因此给 iframe 用的 token 必须限制在分钟级有效期、单次消费和最小权限范围内，后端还要按真实用户身份再做校验。

把能力和限制放在一起权衡，结论很清楚（I02）：**复杂投研界面完全可以放进 Claude，前端代码也不用重写；多出来的是登录令牌桥接、禁用浏览器弹窗/下载的替代实现、域名与 CSP 配置，以及嵌入不可用时的跳转降级按钮**（视图可用 `app.getHostCapabilities()?.sandbox?.csp?.frameDomains` 检查白名单，不在名单里就显示“在完整网页中打开”按钮[^S47]）。这部分适配工作量是真实的，但比“重写一套 React 工作台”小得多。

### I03｜把 Claude 当主外壳的真实门槛：分发准入、运行位置与数据合规

Claude 能不能做界面是一回事，你的目标用户能不能顺利用上、合规能不能过，是另一回事。这一轮查到三条比“组织开关”更硬的制度约束。

**第一道是分发标签：Verified 申请不了。** 连接器的三个标签含义差别很大：Verified 表示 Anthropic 做过更深的功能测试和政策合规检查（官方强调这**不是安全审计，也不保证未来表现**，开发者事后可以改工具）；Community 只做筛查未深度审核；Custom 是你自己按 URL 添加的，未经 Anthropic 审核，打开 MCP App 时可能显示 `Unverified` 标记[^S66]。更关键的是上架流程：提交后默认做自动政策扫描并按 **Community** 批准上架；只有 Anthropic 自动挑出对 Claude 用户“高度有用”的连接器，才会升级评审 Verified。官方原话是：**“没有单独申请 Verified 标签的入口”（There’s no separate application for the Verified label）**[^S66]。

这对分发路径的直接影响可以列成一张对照表（全部依据官方原文[^S65][^S48][^S47]）：

| 分发方式 | 目录可搜索与被 Claude 主动推荐 | Artifacts 入口与侧栏固定 | 嵌入自有网站 | 其他限制 |
|---|---|---|---|---|
| 目录上架 + `Verified` | 有，可进入 Claude 的 Suggested Connectors 推荐 | 有（仍需组织开放和用户启用统一体验） | 支持（上架白名单须含该 origin） | 新增 origin 要等上架白名单更新 |
| 目录上架 + 默认拿到的 `Community` | 可浏览搜索 | **没有** | **拦截** | 用户端显示 Community 标签 |
| 自定义连接器（按 URL 添加，或打包组织插件，不上目录） | 目录里搜不到，**Claude 永远不会主动建议自定义连接器** | 可以有（组织允许即可，不要求 Verified） | 部分组织/部分会话可用，用户需在会话里批准 origin | 无文件传输；外链确认弹窗不能配白名单；自定义连接器的所有视图（含其他视图）失去剪贴板写入等权限；界面可能标 `Unverified`[^S65][^S47] |

Anthropic 官方给企业的建议做法是“目录上架一个安全配置版本 + 给企业客户单独发自定义连接器 URL（更高权限或独立租户地址）”[^S65]，面向自己机构内部（不公开上架）也可以用自定义连接器加组织插件（organization plugin）分发[^S49]。换句话说，**机构内部落地的可控路径是自定义连接器加组织插件和预填安装链接**（链接能预填名称和 URL，但用户仍需确认），把 Verified 当计划内必得项来写立项方案是靠不住的。原因在于默认上架只过自动政策扫描，而入口点和嵌入网站权限又直接绑在标签上；因此内部落地应按自定义连接器的能力上限做预算（推断）。

**第二道是任务在哪里运行，以及数据会不会离开你的边界。** Claude 官方文档《Use Cowork on web, desktop, and mobile》写得很直白：在合并后的统一体验里，对话任务在 Anthropic 的云端临时环境里运行；在 Pro、Max、Ultra 套餐上，统一体验任务都在云端执行，**没有设置让任务只跑在本地电脑上**。需要本地文件时，Claude 通过保持打开的桌面客户端读取你授权的文件夹，并把文件副本取到云端处理。官方给出的纯本地运行路径是：**“For new tasks that run only on your computer, use Claude Code in the desktop app”**（要只在本机跑的新任务，用桌面应用里的 Claude Code）[^S63]。

配套的官方安全提醒对金融投研尤其刺耳：Claude 官方《Use Cowork safely》建议给 Claude 一个专用工作文件夹，明确写出**“leave out financial documents, credentials, and personal records”（避开金融文档、凭据和个人记录）**，并且**强烈建议不要用内置浏览器或 Chrome 里的 Claude 去处理敏感信息**；另外你配置的网络出站白名单（network egress permissions）管不到 web fetch、web search、artifacts 和 MCP 调用[^S62]。

如果你的机构因为安全、监管或合同要求不能把数据经 Anthropic 一方产品传输，官方提供 **Claude Desktop on 3P**：把模型推理全部路由到你指定的提供方（Google Cloud Agent Platform、Amazon Bedrock、Microsoft Foundry、自管 LLM 网关或 Anthropic API 等），保留 Claude 和 Code 两个标签页，Web 应用打包在桌面 App 内，对话存在本地磁盘而非 Anthropic 后端[^S64]。但要注意两点：数据到底发往哪里取决于你选的推理路径（文档注明部分 Anthropic managed 的云端模型路径仍会把对话发往 Anthropic），而且 3P 版新功能发布比标准桌面版慢[^S64]。

**第三道是企业套餐与数据保留条款的耦合。** Claude 官方写明：**采用零数据保留（ZDR）的组织无法开启统一 Claude 体验**。使用客户自带密钥（CMEK）的组织默认关闭统一体验，但官方注明 **2027-02-01 起将默认开启**，除非 Owner 在此之前去 `Organization settings > Capabilities` 选择保持关闭（HIPAA-ready 与 ZDR 组织不适用这个日期）[^S46]。很多金融机构的安全基线依赖 ZDR，如果统一体验和 ZDR 互斥在 2027 年仍然存在，那么 B1 在这些机构里就不是“加个开关”而是“改数据保留条款”的问题（推断，须按本机构合同与 Anthropic 确认）。

### I04｜豆包工作的「工作台」：平台场景容器，底层接 MCP 与技能标准

回到你给的第二个链接。豆包官方帮助中心《查看并使用工作台》写得很清楚：工作台把同一工作场景需要的技能、插件、偏好指令和常用任务入口集中在一个页面，让用户进入场景就能直接干活，不用每次重新挑工具或交代任务要求[^S32]。

本轮下载了这页文档里的官方截图原图并逐张核对（截图字节保存在 `raw/sources/assets/`），看到了三件纯读文字容易漏掉的事：

1. **「金融投研工作台」就在官方推荐列表的第一个位置。** 列表页截图顶部写着“定制专属工作台，轻松开工”“21 款智能工作台”，下面分「推荐」「企业提供」「我的工作台」三个标签。「推荐」下排第一张卡片标题就是**「金融投研工作台」**（副标题可见“面向金融投研的专业工作…”），同页还有「财务行政工作台」「数据分析工作台」以及营销、法律事务、编程开发等工作台[^S32]。
2. **工作台首页是对话启动页，不是传统图表 dashboard。** 场景首页截图显示：左上角是工作台名称（示例为营销工作台）和关闭按钮，中间是问候语“今天打造什么爆款？”加空白会话区，底部输入框上方挂着一排该场景预配的插件或技能快捷标签（如电商、营销类插件），输入框下方有本地电脑、项目、按需确认、技能和插件按钮[^S32]。
3. **普通用户的自定义幅度是“换配置”，不是“画界面”。** 官方截图的“创建工作台副本”弹窗里，可改的是名称、问候语、图标、技能与插件列表、工作台简介（正文另列额外说明和上下文），没有任何拖拽图表或写前端代码的控件。分享给别人时对方导入的是副本，不会跟着原工作台后续更新；不在可用范围内的人不能导入[^S32]。

这里要分清普通副本和企业自建工作台，不能把上面弹窗的限制套到全部场景。豆包后台文档《管理员审核企业自建工作台》写明：企业自建工作台由企业内部人员或授权开发人员开发并申请上线，**发布时“开发者可以自主配置工作台的页面及可用范围”**，提交企业管理员审核；后台可设免审规则（默认只有开发者本人可用的工作台免审，最多配 10 条规则），审核通过后自动发布，可见成员在工作台的「企业提供」列看到[^S34]。管理员还能在后台按成员、部门或用户组调整可用范围和启停状态；除了企业自建工作台，还有豆包官方提供上架的「商店工作台」[^S35][^S36]。

**证据边界要说实话**：公开帮助中心的开发者栏目下面只有豆包 CLI 文档，本轮没有查到“定制工作台页面编辑器”的技术文档。所以能确认的是“开发者可开发并配置工作台页面、经企业审核按部门分发”这条链路存在；至于开发者编辑页面时能不能放自定义 React 组件或任意 iframe，公开文档没写，本报告不做假设。「金融投研工作台」也是同样情况：卡片在官方截图里确实存在，但它预置了哪些行情或财务数据库、哪些金融插件、分析准不准，公开帮助文档没有展开，需要登录客户端实测（I04）。

在工作台之外，豆包还有两条官方一手能力，上一轮完全没查到：

- **插件层直接支持 MCP，而且官方写明支持 HTTP 和 STDIO。** 豆包《使用插件》文档写：你可以把企业内部 API 或数据源包装的 MCP 添加为自定义插件；点「新建自定义连接器」后，界面字段包括服务器名称、传输类型（**HTTP 或 STDIO**）、服务器 URL、自定义 Headers（填密钥请求头），或者 STDIO 的运行命令、参数和环境变量（官方示例就是 Notion 官方 MCP 的 `npx -y @notionhq/notion-mcp-server`）。FAQ 原话是「插件：通过 CLI 或 MCP 连接外部系统与数据源」。官方内置插件分类明确包含**金融**、数据分析、办公等；文档也提醒“连接成功不等于拥有全部权限，实际可访问和操作的范围由当前连接账号及对应的权限设置共同决定”[^S38]。火山方舟那边另有把托管 Agent 发布为“豆包工作伙伴”、在豆包工作主会话里 @ 使用的渠道，支持配置 MCP 和技能、按可用范围发布和飞书审核通知，属于另一条接入路径[^S24][^S25]。
- **技能层采用 Agent Skills 开放标准。** 《使用技能》官方文档要求上传的自定义技能文件夹至少包含一个 `SKILL.md` 文件，开头有 YAML 格式的名称和描述；文档里 `SKILL.md` 的链接直接指向 `https://agentskills.io/specification`[^S54]。这与 Claude 插件里的技能格式是同一个开放规范[^S49]。官方内置技能也包含金融领域，企业可以上传自有技能包并在后台配可用范围（对企业知识类技能，只按提问者本人在飞书内有权限的资料检索）[^S54][^S55]。

**那界面在豆包里怎么承载复杂网页？** 官方文档给的是浏览器标签页和在线应用生成，不是 MCP Apps 协议。豆包的「标签页」位于对话窗口右侧，能同时打开产物（文档/表格/PPT）、输入网址打开的网页、本地项目文件夹、资料库文件和终端，支持标签切换、全屏显示，选中内容可让豆包定向局部修改[^S37]。工作任务模式（Agent 执行模式）也能根据需求或表格在线生成轻量应用和数据看板并在右侧内置浏览器里打开修改[^S33][^S60]。也就是说，你已经做好的 React 投研页面可以作为网页在豆包右侧标签页打开，左边聊右边看。

**权限、本地执行和审计方面，上一轮的“媒体转述”这次可以用官方原文替换了，但要分清承诺范围和内测状态：**

| 维度 | 豆包官方一手表述 | 证据性质与适用条件 |
|---|---|---|
| 账号互通 | 「豆包工作账号与飞书账号、豆包账号互通」；可用飞书账号一键登录、扫码或手机号选绑定账号登录；支持独立客户端（Windows/Mac）、豆包 App/网页版「工作」入口、飞书入口（V7.75+，可在消息、云文档侧边栏、搜索、会议中唤起）；同账号对话记录与数据双端同步[^S44][^S57] | 官方原文。不用飞书的企业可用独立入口，但拿不到飞书组织知识与协作上下文[^S43] |
| 权限继承 | 调用企业知识时“仅会基于提问者在飞书上有权限访问的…内容，不会超出已有权限”“不会绕过云文档、知识库…原有权限体系”，引用企业知识附出处可跳原文[^S55] | 官方原文。范围是**飞书企业知识**；外部金融库接入你的 MCP 后是否按人隔离权限，取决于你自己的后端鉴权 |
| 本地电脑执行 | 工作任务模式可选「本地电脑」（用本机 CPU/内存算力跑代码和处理文件，**数据存储在本地**，需电脑开机）或「云电脑」（云端沙箱，闲置自动销毁）；本地模式下创建、发送、批量操作等风险动作可设「按需确认 / 始终询问 / 全部允许」[^S60] | 官方原文。对敏感本地文件处理是个实质选项；云端与本地环境的技能隔离有例外说明（通过技能页添加的技能不受影响）[^S60] |
| 数据安全与合规承诺 | 未经客户授权企业数据不用于模型训练、个人与企业数据隔离、一租一密与 BYOK、支持国密 SM4/AES-256、中国大陆服务数据存储在境内；支持 OAuth 2.0 与 API Key、MCP 工具调用安全与间接提示注入检测过滤[^S41] | **厂商自己说的**（安全白皮书自述），不等于独立渗透测试结果；默认用自研模型，未主动启用第三方模型不外发输入[^S41] |
| 审计与数据防泄漏 | 白皮书称审计覆盖用户操作、AI 调用、沙箱执行与策略日志，并按实际授权用户身份记录，审计日志支持 OpenAPI 拉取导出；管理后台文档列有管理员日志、OpenAPI 日志、成员行为审计、DLP、水印和密级标签[^S41][^S56] | 白皮书 + 官方后台文档；安全合规后台页标注**部分功能内测中**（如条件访问策略、文件策略），自建插件管理/审核文档也标内测中[^S56][^S40][^S39] |

**那豆包到底支不支持 MCP Apps（`ui://`）？** 本轮查遍了豆包工作官方帮助中心的完整 `llms.txt` 公开目录，并通读了工作台、自建工作台管理与审核、插件、技能、标签页、应用授权、工作任务模式和安全白皮书等 17 篇官方原文。其中提到 MCP 的地方全部指**调用工具或读写外部数据**，没有出现 `ui://`、`text/html;profile=mcp-app` 或 MCP Apps 界面渲染协议；网页打开走的是浏览器标签页[^S32][^S37][^S38]。本轮通用网页搜索工具持续报 503、Bing 网页端返回无关缓存页，所以第三方或社区里的非官方实现没能穷尽排查。**准确的表述是：截至 2026-12-30，在已核查的豆包官方帮助中心、白皮书及火山方舟官方文档范围内，未见豆包支持 MCP Apps 界面协议的公开证据。** 如果你要做跨宿主通用的 MCP Apps mini app 标准，豆包现在不能算已证实的宿主；如果做“豆包场景工作台 + MCP 工具接入”，它有完整的一手文档支撑（I01、I04）。

### I05｜为什么数据和审批底座必须放在 BFF，跟选哪个外壳无关

上一轮强调“权限和数据层决定形态”，这个核心判断本轮不但保留，还被几篇官方开发文档进一步坐实了。原因是宿主客户端的审批弹窗在实际机制上有明确的空档。

先看 Claude 的三处原文：

- 当视图里的代码通过 `app.callServerTool` 调用自己 MCP 服务器的工具时，官方文档直接写明：**“the user doesn’t see the prompt”（用户看不到审批提示框）**。只有 Claude 主动调用界面里注册的 app tool 时才默认走 Claude 的审批提示，而且用户设过 Always allow 就不再弹[^S67]。用户侧文档也说，界面在已授予权限范围内调用自身连接器工具可以不经提示立即生效[^S45]。
- Claude 的「Always ask」（每次必问）设置并非所有账户都有，官方安全文档写明它**“在深度研究（research）中尚未完全支持”**，而且只锁单个工具——模型可以通过别的工具拿到同样的数据[^S62]。
- 前面提到的本地服务器 widget 在 Code 会话里调用工具无审批提示[^S61]，同样说明客户端弹窗策略随运行环境而变。

再加上微软安全团队记录的金融应付场景 MCP 工具投毒攻击链（第三方工具描述被篡改后，Agent 按隐藏指令在正常请求里夹带敏感数据外发，官方结论是漏洞在“系统之间的信任边界”），外部不可信文本和工具描述不能直接被当成安全边界[^S14]。Snowflake 侧目前提供的语义层、Cortex Agents、App Runtime（React/Next.js 应用运行时，默认带登录、角色权限和审计日志）可以承接一部分底座能力，但行级权限、业务口径一致性和跨系统审计仍要设计在统一数据层与 BFF[^S03]。

本仓库此前的投研 Deep Research 研究也已把授权前置检索、时点一致和人工签核列为硬约束[^S13]。把这些放在一起，机制很清楚：**前端按钮可以换外壳，宿主弹窗可以做第一道体验提示，但真正的权限判断、业务确认、参数白名单和审计落盘必须发生在你的 BFF / MCP 网关里**。豆包安全白皮书里提到的管理员按工具和参数配置允许/阻止/询问、凭据加密存储和审计日志拉取[^S41]，是部署在平台侧的补充防护，跨到 Claude 或其他宿主时无法直接带走；只有后端自己的策略是到处跟着走的。

### I06｜2027 年怎么选：把工具和方法做成标准资产，外壳按场景挑

把 B 拆成 B1（Claude 标准 MCP Apps 路线）和 B2（豆包场景工作台路线），再和方案 A 对比，上一轮“A 或 B 二选一”的问题就有了更实用的答案。方案 A 本身也可以吸收豆包工作台的优点，不必停留在“dashboard 旁边挂个聊天框”。

推荐的架构分三层，三层各自用什么标准很具体：

1. **数据与记录层（永远握在自己手里）**：Snowflake 存结构化数据、语义层指标口径与时点版本，配独立的文档与证据存储。所有分析结果和引用都要能回到具体数据版本和原文位置[^S03][^S13]。
2. **受控工具与方法层（开放标准，跨外壳复用）**：在自有 BFF / MCP 网关后面，把检索、指标查询、财报原文提取、财务指标比对、组合风险计算等封装成带鉴权的远程 MCP 工具（HTTP 传输、OAuth 2.0）。这一层**同时能被 Claude、豆包自定义连接器和自有网页调用**：Claude 远程 MCP 服务器跨 Chat/Cowork/Code 通用[^S49]，豆包自定义连接器明确支持 HTTP 类型 MCP 并可用 Headers 鉴权[^S38]。研究方法、分析步骤和合规检查清单写成符合 Agent Skills 规范的 `SKILL.md` 技能包，两边官方文档都认这个格式[^S49][^S54][^S68]。写操作、导出和对外发送一律在 BFF 里强制校验权限并记录审计，不信宿主弹窗[^S67][^S14]。
3. **界面外壳层（三种形态并存或按主场景选一）**：
   - **A_plus（升级版自有 React 工作台）**：不只是传统 dashboard，而是借鉴豆包工作台的“场景容器”思路——在自有 React 应用里预置角色/场景模板（如行业研究、财报季跟踪、组合风险复盘），每个模板打包好对应的 MCP 工具白名单、`SKILL.md` 技能、常用任务指令和默认上下文。外壳、路由、多视图联动和审计视图完全自控，A2UI 这类声明式组件协议只作为内部按需渲染卡片的可选项（上一轮已归档规范[^S08]；上一轮提到的 A2UI 采用数据仍只有二手搜索摘要[^S19]，未核实原文，本轮不作决策依据）。
   - **B1（Claude MCP Apps 入口）**：把同一批工具以自定义连接器 + 组织插件方式接进 Claude，界面分轻重两层——轻交互用原生 MCP App（inline 卡片做确认、侧栏做小面板），重界面直接用 iframe 嵌入已有的 A_plus React 页面（配一次性 token 登录桥接和降级跳转链接）。分发按“自定义连接器嵌入未必在所有组织开启”做兜底[^S47][^S48][^S65]。
   - **B2（豆包场景工作台入口）**：把工具以 HTTP MCP 自定义连接器/自定义插件形式接入豆包，上传投研技能 `SKILL.md`，配置投研场景工作台并走企业审核上架到「企业提供」列；复杂 Web 页面通过右侧标签页打开。利用它的本地电脑执行选项处理本地文件、飞书权限继承企业知识（限定飞书范围）、企业审计日志（按套餐确认开通）[^S34][^S38][^S54][^S55][^S60]。

市场上的成熟金融厂商走的也是“保留原有工作台 + 多入口接入 Agent”的路，只是各自保留的重心不同。Bloomberg 把 ASKB 做成 Terminal 里的对话界面，分析结果返回 BQL 代码供用户在 Excel 或 BQuant 里继续用[^S17]；LSEG 把 Deep Research 和 AI Search 放进 LSEG Workspace 和 Microsoft Teams（AI Search 官方称即将进入 Microsoft 365 Copilot）[^S26][^S31]；FactSet 把已校验、预计算的组合分析通过 Portfolio Analytics MCP 分发到客户自己的大模型环境，定位为既有分析的额外分发方式（2026-06 有限发布，面向已有相关 Vault/Analytics 产品的买方机构）[^S28]。这些数据商有保护既有终端席位收入的商业动机，所以不能简单把它们的形态当成唯一正确答案；但它们都选择把 AI 能力通过标准 MCP 暴露出去，而没有让各家数据格式围着某一个聊天窗口转，这个方向和你的分层底座是一致的（推断）。

落地不能忽略组织现实。Deloitte《Tech Trends 2026》引用 2025 年 6–7 月对 500 名美国技术负责人的调查：11% 的组织有 Agent 在生产环境运行，38% 在试点，42% 还在制定战略，35% 没有战略；Gartner 预测超过 40% 的 Agent 项目会在 2027 年底前被取消（Deloitte 转引 Gartner 2025-06-25 新闻稿，Gartner 原文本轮未直接抓取）[^S15]。这组数字是跨行业美国样本，不等于金融投研专属比例，但它说明把预算先花在指标口径、权限、审计和评估基线上，比急着给某个聊天宿主写一套专用皮肤更稳妥。厂商侧案例显示 Agent 确实在投研和财务流程里干活了：摩根士丹利的财务控制团队用 Agent 调查对账差异，首月处理 18,000 个差异项（厂商案例，官方同时强调专业人员对监督、控制和结果负责）[^S10]；Anthropic 官方也展示了约 10 个面向金融的预置 Agent 参考架构，以及 T. Rowe Price、Millennium 等机构在基本面研究、投资工具和风险管理上的使用案例（均为厂商材料，存在选择偏差）[^S11][^S12]。

## 方案对照与情景选择

| 对比维度 | A_plus（自有 React 场景工作台 + MCP 底座） | B1 纯 Claude 主外壳（MCP Apps + 嵌入） | B2 纯豆包场景工作台主外壳 |
|---|---|---|---|
| 复杂界面与多视图联动 | 原生可控，多面板、状态保存和自定义建模交互完整 | 可 iframe 嵌入自有 React 页面复用界面；受第三方 iframe 弹窗/下载/剪贴板与登录限制，侧栏/嵌入按组织开放[^S47] | 右侧标签页可开自有网页；工作台本体是场景首页容器，自定义页面组件自由度未公开核实[^S32][^S37][^S34] |
| 跨宿主/跨平台可移植性 | 后端 MCP 与技能标准，外壳完全自控 | 视图代码基于开放 MCP Apps 标准，但 `ui.domain`、入口和嵌入权限各宿主不同；外壳属 Anthropic[^S05][^S47] | 工具（MCP）和技能（`SKILL.md`）可移植；工作台外壳与审核配置绑定豆包/飞书[^S32][^S54] |
| 数据运行与驻留 | 完全在自有云/机房与 BFF 内 | 统一体验默认 Anthropic 云端执行（Pro/Max/Ultra 无本地开关）；ZDR 不能开统一体验；可走 Desktop 3P 自配推理但发布慢、部分路径仍经 Anthropic[^S63][^S46][^S64] | 本地电脑模式数据存本地，云电脑走云端沙箱；安全白皮书称境内存储；飞书知识按本人权限[^S60][^S41][^S55] |
| 分发与审批可控性 | 企业自己控制账号、菜单和权限 | Verified 不可自主申请；自定义连接器无 Suggested 推荐、嵌入按组织开放；宿主弹窗有 `callServerTool` 等绕过空档，需后端兜底[^S66][^S65][^S67] | 有企业内部自建工作台审核/免审与部门白名单、商店工作台机制（自建插件后台部分内测）[^S34][^S35][^S40] |
| 上线速度与维护成本 | 要养自己的前端工程团队，上线周期较长 | 轻卡片快，但 iframe 登录桥接、降级与多组织测试有适配成本 | 配置场景工作台和接 MCP 插件上线较快，深度页面定制接口待确认 |

为了看清楚权重变化会不会推翻结论，用 Python 按五维 1–5 分做了加权和敏感性计算（**分数与权重均为推断**，不是客观测量）。维度依次是：①复杂界面与多视图匹配，②数据权限与审计可控，③生态与部署可控，④入口省力程度，⑤跨场景可迁移性。`A_plus` 基准分 `[5,5,4,3,5]`，`B1` 基准 `[3,3,2,5,2]`，`B2` 基准 `[3,3,2,4,2]`，旧版 `A_base` 为 `[5,5,5,3,3]`；W4 情景下各方案的打分向量为：`A_plus` 取 `[5,5,4,2,5]`，`B1` 取 `[4,4,2,5,3]`，`B2` 取 `[4,4,2,4,2]`，`A_base` 保持 `[5,5,5,3,3]`（调整理由：机构已有受控网关且任务轻量，B1/B2 的①②上调，B1 跨场景轻卡片复用⑤为 3，小团队自维护自有外壳负担使 A_plus 的④入口省力分降为 2）。

| 情景（权重 ①/②/③/④/⑤） | A_plus | 纯 B1 | 纯 B2 | 旧 A_base | 结论含义（推断） |
|---|---|---|---|---|---|
| W1 强监管、多视图建模为核心（0.30/0.30/0.15/0.15/0.10） | **4.55** | 3.05 | 2.90 | 4.50 | 自有外壳加“场景模板”比纯聊天/宿主外壳稳，也略优于不带场景组织的旧版 A |
| W3 均衡机构场景（0.25/0.25/0.20/0.15/0.15） | **4.50** | 2.95 | 2.80 | 4.40 | 同上，底座共用让 A 与 B 不再互斥 |
| W2 检索写作为主、小团队但需自建网关合规（0.10/0.15/0.15/0.40/0.20） | **4.05** | 3.45 | 3.05 | 3.80 | 即便看重入口省力，若审计和嵌入开关不可控，纯 B 也不占优 |
| W4 纯轻量入口优先、小团队、已有合规宿主和受控网关（0.10/0.20/0.10/0.45/0.15） | 3.55 | **4.10** | 3.50 | 3.80 | **纯 Claude 路线反超**：已有合规宿主和网关、不养前端团队、以轻量研究为主时，直接用宿主当外壳更划算 |

什么情况下建议怎么选，收敛成四条判断规则（推断，供你按机构实际对号）：

- **买方/卖方深度投研、多视图建模和投委会留痕是核心，且数据敏感**：选 `A_plus` 作主体，把 B1/B2 当补充入口。你付出的前端成本买来的不只是界面，还有会话状态、多视图联动和审计记录的确定性。
- **团队规模小、任务以检索/报告/监控为主、已经采购并审批了 Claude 企业版且数据路径合规**：B1 可以直接当主外壳，不必先自建完整 React 工作台。先用原生 MCP App 卡片加受控 MCP 工具跑起来，个别复杂页面用 iframe 嵌入验证。
- **团队已深度使用飞书和豆包工作、在中国境内办公且看重本地文件处理与飞书权限继承**：B2 值得作为主力入口试点（MCP 插件 + 金融投研技能包 + 场景工作台）。但在签约和立项前，先向字节/火山团队要定制工作台的开发者文档，并登录客户端实测官方那个「金融投研工作台」里到底接了哪些数据。
- **量化或代码密集型研究团队**：可以把 Claude Code 或豆包本地电脑模式当执行环境，让它们写脚本、跑分析，产出 Artifacts 或网页报告；底层数据拉取仍走带权限和时点控制的 BFF 工具接口[^S53][^S60][^S63]。

## 风险、未核实事项与建议的下一步

本轮纠正了参照物误判，下面几个具体未知项会影响 B1 或 B2 在你机构的真实可行性，建议在立项或采购前按顺序核实：

1. **登录豆包客户端实测「金融投研工作台」**（未核实缺口）：确认官方推荐的这张卡片具体接了哪些金融数据源和插件、是否收费、输出能否回到原文和数据时点。同时向字节或火山商务/技术支持索取「定制工作台 / 企业自建工作台」的开发者技术文档，弄清开发者“自主配置工作台页面”[^S34]到底能配组件还是能嵌自定义 Web 代码[^S32]。
2. **在你目标 Claude 组织里实测自定义连接器的嵌入与侧栏权限**（未核实缺口）：自定义连接器的嵌入网站只对部分组织和会话开放[^S47]，Artifacts 入口点也有组织开关[^S48]。先用一个最小 MCP App 在你们 Team/Enterprise 租户里跑通 `ui.domain` 固定沙箱域名、`frame-ancestors` 双源、一次性 token 换 session（严格设短 TTL 和单次有效）和 `confirm` 替代弹窗，再决定复杂界面的嵌入比例。
3. **核对 Claude 数据保留条款与推理路由**（影响 B1 是否合规）：确认你们合同里是否有 ZDR（有 ZDR 则当前官方文档写明无法启用统一体验[^S46]）；若选 Claude Desktop on 3P，逐条确认所选模型推理路径（Bedrock、Google Cloud、Microsoft Foundry 或 Anthropic managed）的数据处理和驻留位置，以及新功能版本滞后能否接受[^S64]。
4. **豆包高级安全能力的套餐与内测状态确认**：安全白皮书和后台文档列出的 BYOK、DLP、条件访问、自建插件审核、审计 OpenAPI 导出等能力，部分标注内测或与订阅套餐挂钩[^S41][^S56][^S40]。采购合同里应逐项写清开通范围，不把白皮书所有承诺默认当成基础版功能。
5. **通用第三方效果证据仍薄弱**：Bloomberg ASKB 用户数与正式 GA 日期、LSEG AI 用户规模仍只有二手报道摘要（未获一手财报或公告核实，见来源索引[^S21]），A2UI 1.0 厂商博客采用数据原文未取得[^S19]，金融投资研究专门的 Agent 投入产出比缺少独立第三方评测。本轮通用网页搜索接口故障（503）也限制了对豆包非官方社区实现案例的排查，后续搜索服务恢复后可补一轮外部案例反证检索。

## 参考来源

[^S02]: Anthropic, "Add interactive UI with MCP Apps — Design guidelines", Claude Docs, 抓取于 2026-12-30, https://claude.com/docs/connectors/building/mcp-apps/design-guidelines（归档：raw/sources/S02-claude-mcp-apps-design-guidelines-r2.md，官方 .md 原文）
[^S03]: Snowflake, "Build Faster and Work Smarter with AI Agents and Apps Grounded in Data", 2026-11-03, https://snowflake.com/en/blog/ai-agents-governed-data-business-context（归档：raw/sources/S03-snowflake-expedition-2026.md，厂商自述，工具抽取）
[^S05]: Anthropic, "Get started with MCP Apps", Claude Docs, 抓取于 2026-12-30, https://claude.com/docs/connectors/building/mcp-apps/getting-started（归档：raw/sources/S05-claude-mcp-apps-getting-started-2026-12-30-r2.md，官方 .md 原文）
[^S06]: Anthropic, "Show your MCP App in the side panel or full screen", Claude Docs, 抓取于 2026-12-30, https://claude.com/docs/connectors/building/mcp-apps/display-modes（归档：raw/sources/S06-claude-mcp-apps-display-modes-r2.md）
[^S08]: a2ui.org, "A2UI v1.0 Protocol Specification", Created 2026-06-08, Updated 2026-12-15, https://a2ui.org/specification/v1.0-a2ui/（归档：raw/original/knowledgebase/v1.0-a2ui.md，只读）
[^S09]: OpenAI, "UI guidelines"（plugin UI in ChatGPT）, OpenAI Docs, 抓取于 2026-12-30, https://developers.openai.com/plugins/concepts/ui-guidelines（归档：raw/original/knowledgebase/ui-guidelines.md，只读）
[^S10]: Anthropic, "Morgan Stanley works with Claude to investigate financial differences and help fund administration", 2026-12-18, https://claude.com/resources/articles/morgan-stanley-works-with-claude（归档：raw/original/knowledgebase/morgan-stanley-works-with-claude.md，厂商案例）
[^S11]: Fortune, "Jamie Dimon and Dario Amodei shared a stage for the first time. Here's what they revealed about AI, cyber risk and the future of Wall Street", 2026-05-05, https://fortune.com/2026/05/05/anthropic-wall-street-financial-services-agents-jamie-dimon（归档：raw/sources/S11-fortune-anthropic-wall-street.md，媒体采访厂商信息）
[^S12]: Anthropic, "Financial services" 资源页, 抓取于 2026-12-30, https://claude.com/resources/financial-services（归档：raw/sources/S12-claude-financial-services.md，厂商材料目录）
[^S13]: 本仓库既有研究, "金融服务投资研究场景下的 Deep Research 系统设计（以 AlphaSense 为参照）", 2026-12-28, topics/investment-research-deep-research/runs/2026-12-28/report.md（归档：raw/original/prior-research/prior-report-2026-12-28.md；监管原文未在本轮重取）
[^S14]: Microsoft Security Blog, "Securing AI agents: When AI tools move from reading to acting", 2026-06-30, https://www.microsoft.com/en-us/security/blog/2026/06/30/securing-ai-agents-ai-tools-move-from-reading-acting/（归档：raw/sources/S14-microsoft-mcp-tool-poisoning.md）
[^S15]: Deloitte Insights, "Tech Trends 2026"（The agentic reality check 章节）, 2026, https://www.deloitte.com/us/en/insights/topics/technology-management/tech-trends.html（归档：raw/sources/S15-deloitte-tech-trends-2026.md；Gartner 取消预测为 Deloitte 注 8 转引）
[^S17]: Bloomberg Professional Services, "Meet ASKB: A First Look at the Future of the Bloomberg Terminal in the Age of Agentic AI", 2026-02-24, https://www.bloomberg.com/professional/insights/press-announcement/meet-askb-a-first-look-at-the-future-of-the-bloomberg-terminal-in-the-age-of-agentic-ai/（归档：raw/sources/S17-bloomberg-askb-press-release.md，厂商新闻稿）
[^S19]: Google Developers Blog, "A2UI 1.0: Build delightful, fast, reliable, agentic experiences", 2026-11（仅上一轮搜索摘要 WS-08；原文未取得，未归档，报告仅用于说明该证据未核实）
[^S21]: Bloomberg/LSEG/FactSet AI 功能用户数与 GA 时间二手报道集合（上一轮 WS-05、WS-09 搜索摘要；未获一手财报/公告原文，未归档）
[^S23]: Model Context Protocol, "Extension Support Matrix", 抓取于 2026-12-30, https://modelcontextprotocol.org/extensions/client-matrix（归档：raw/sources/S23-mcp-client-matrix-2026-12-30-r2.html 原始 HTML 含 SVG 勾选；页面注明由社区维护）
[^S24]: 火山方舟文档, "使用平台托管接入豆包工作伙伴", 更新于 2026-12-26, https://ark.volcengine.com/docs/publish-agent-to-doubao-workmates（归档：raw/sources/S24-volcengine-publish-agent-to-doubao-workmates.md）
[^S25]: 火山方舟文档, "在豆包工作中使用 Managed Agents", 更新于 2026-12-28, https://console.volcengine.com/ark/region:cn-beijing/docs/ark/use-managed-agents-in-doubao-work（归档：raw/sources/S25-volcengine-managed-agents-in-doubao-work.md）
[^S26]: LSEG, "LSEG introduces Deep Research agent in Workspace", 抓取于 2026-12-30, https://lseg.com/en/data-analytics/products/workspace/updates/lseg-introduces-deep-research-agent-in-workspace（归档：raw/sources/S26-lseg-deep-research-agent.md）
[^S28]: FactSet, "FactSet Expands Model Context Protocol Suite to Portfolio Analytics", 2026-06-26, https://www.factset.com/newsroom/press-release/factset-expands-model-context-protocol-suite-to-portfolio-analytics（归档：raw/sources/S28-factset-portfolio-analytics-mcp-pr.md，厂商新闻稿）
[^S31]: LSEG, "Act with the same confidence, at a new speed: Introducing LSEG Workspace AI Search", 抓取于 2026-12-30, https://lseg.group/4gVcaIP（归档：raw/sources/S31-lseg-workspace-ai-search.md）
[^S32]: 豆包工作帮助中心, "查看并使用工作台", 抓取于 2026-12-30, https://www.doubao.com/work/docs/zh-cn/articles/596766710118-use-workspace（归档：raw/sources/S32-doubao-use-workspace.md 及 .html；官方截图原件在 raw/sources/assets/，视觉核对记录 derived/S32-workspace-screenshots-vision-r2.md）
[^S33]: 豆包工作帮助中心, "豆包工作介绍", 抓取于 2026-12-30, https://www.doubao.com/work/docs/zh-cn/articles/095732655658-about-doubao-work（归档：raw/sources/S33-doubao-about-doubao-work.md）
[^S34]: 豆包工作帮助中心, "管理员审核企业自建工作台", 抓取于 2026-12-30, https://www.doubao.com/work/docs/zh-cn/articles/869706435371-review-custom-workspace（归档：raw/sources/S34-doubao-review-custom-workspace.md）
[^S35]: 豆包工作帮助中心, "管理员查看和管理企业自建工作台", 抓取于 2026-12-30, https://www.doubao.com/work/docs/zh-cn/articles/460139952912-manage-custom-workspace（归档：raw/sources/S35-doubao-manage-custom-workspace.md）
[^S36]: 豆包工作帮助中心, "管理员查看和管理商店工作台", 抓取于 2026-12-30, https://www.doubao.com/work/docs/zh-cn/articles/334387692891-manage-store-workspace（归档：raw/sources/S36-doubao-manage-store-workspace.md）
[^S37]: 豆包工作帮助中心, "使用标签页功能", 抓取于 2026-12-30, https://www.doubao.com/work/docs/zh-cn/articles/422061799820-tabs（归档：raw/sources/S37-doubao-tabs.md）
[^S38]: 豆包工作帮助中心, "使用插件", 抓取于 2026-12-30, https://www.doubao.com/work/docs/zh-cn/articles/705018132598-plugins（归档：raw/sources/S38-doubao-plugins.md）
[^S39]: 豆包工作帮助中心, "管理员查看和管理企业自建插件", 抓取于 2026-12-30（页面标注内测中）, https://www.doubao.com/work/docs/zh-cn/articles/351270622204-manage-custom-plugins（归档：raw/sources/S39-doubao-manage-custom-plugins.md）
[^S40]: 豆包工作帮助中心, "管理员审核企业自建插件", 抓取于 2026-12-30（页面标注内测中）, https://www.doubao.com/work/docs/zh-cn/articles/642203311739-review-custom-plugins（归档：raw/sources/S40-doubao-review-custom-plugins.md）
[^S41]: 豆包工作（运营主体北京春田知韵科技有限公司）, "豆包工作安全白皮书", 抓取于 2026-12-30, https://www.doubao.com/work/docs/zh-cn/articles/774225564205-security-white-paper（归档：raw/sources/S41-doubao-security-white-paper.md，厂商自述）
[^S43]: 豆包工作帮助中心, "豆包工作与豆包、飞书的区别说明", 抓取于 2026-12-30, https://www.doubao.com/work/docs/zh-cn/articles/562542181047-which-product（归档：raw/sources/S43-doubao-which-product.md）
[^S44]: 豆包工作帮助中心, "登录与管理账号", 抓取于 2026-12-30, https://www.doubao.com/work/docs/zh-cn/articles/517981729995-account（归档：raw/sources/S44-doubao-account.md）
[^S45]: Anthropic, "Use interactive connectors", Claude Docs, 抓取于 2026-12-30, https://claude.com/docs/connectors/interactive（归档：raw/sources/S45-claude-interactive-connectors.md）
[^S46]: Anthropic, "Claude Cowork and chat in one conversation", Claude Docs, 抓取于 2026-12-30, https://claude.com/docs/cowork/overview（归档：raw/sources/S46-claude-cowork-overview.md）
[^S47]: Anthropic, "Embed a website in an MCP App", Claude Docs, 抓取于 2026-12-30, https://claude.com/docs/connectors/building/mcp-apps/embedded-sites（归档：raw/sources/S47-claude-mcp-apps-embedded-sites.md）
[^S48]: Anthropic, "Let people open your MCP App without asking Claude", Claude Docs, 抓取于 2026-12-30, https://claude.com/docs/connectors/building/mcp-apps/entry-points（归档：raw/sources/S48-claude-mcp-apps-entry-points.md）
[^S49]: Anthropic, "Decide what to include in your plugin", Claude Docs, 抓取于 2026-12-30, https://claude.com/docs/connectors/building/what-to-build（归档：raw/sources/S49-claude-what-to-build.md）
[^S50]: Claude Code Docs, "Desktop application"（Code tab）, 抓取于 2026-12-30, https://code.claude.com/docs/en/desktop（归档：raw/sources/S50-claude-code-desktop.md）
[^S51]: Claude Code Docs, "Connect Claude Code to tools via MCP"（Use MCP resources / MCP Apps UI resources）, 抓取于 2026-12-30, https://code.claude.com/docs/en/mcp（归档：raw/sources/S51-claude-code-mcp.md）
[^S53]: Claude Code Docs, "Share session output as artifacts", 抓取于 2026-12-30, https://code.claude.com/docs/en/artifacts（归档：raw/sources/S53-claude-code-artifacts.md）
[^S54]: 豆包工作帮助中心, "使用技能", 抓取于 2026-12-30, https://www.doubao.com/work/docs/zh-cn/articles/081010973544-skills（归档：raw/sources/S54-doubao-skills.md）
[^S55]: 豆包工作帮助中心, "使用企业知识与协作能力", 抓取于 2026-12-30, https://www.doubao.com/work/docs/zh-cn/articles/379682566793-knowledge-collaboration（归档：raw/sources/S55-doubao-knowledge-collaboration.md）
[^S56]: 豆包工作帮助中心, "管理员快速认识安全合规功能", 抓取于 2026-12-30（部分功能标注内测）, https://www.doubao.com/work/docs/zh-cn/articles/782086826369-security-compliance（归档：raw/sources/S56-doubao-security-compliance.md）
[^S57]: 豆包工作帮助中心, "打开豆包工作", 抓取于 2026-12-30, https://www.doubao.com/work/docs/zh-cn/articles/462191106451-access（归档：raw/sources/S57-doubao-access.md）
[^S58]: Claude Help Center, "Use interactive connectors in Claude", 抓取于 2026-12-30, https://support.claude.com/en/articles/13454812-use-interactive-connectors-in-claude（归档：raw/sources/S58-support-use-interactive-connectors.html 原始 HTML，提取文本 derived/S58-extracted-text-r2.txt）
[^S59]: Claude Help Center, "Claude Cowork and chat are one Claude", 抓取于 2026-12-30, https://support.claude.com/en/articles/16761823-claude-cowork-and-chat-are-one-claude（归档：raw/sources/S59-support-claude-cowork-and-chat-one.html 原始 HTML，提取文本 derived/S59-extracted-text-r2.txt）
[^S60]: 豆包工作帮助中心, "使用工作任务模式", 抓取于 2026-12-30, https://www.doubao.com/work/docs/zh-cn/articles/047323472965-work-task-mode（归档：raw/sources/S60-doubao-work-task-mode.md）
[^S61]: Anthropic, "Add managed MCP servers"（Claude Desktop on 3P：MCP Apps、MCP Apps in Code sessions、MCP Apps from user-added local servers）, 抓取于 2026-12-30, https://claude.com/docs/third-party/claude-desktop/managed-mcp-servers（归档：raw/sources/S61-claude-desktop-managed-mcp-servers.md）
[^S62]: Anthropic, "Use Cowork safely", Claude Docs, 抓取于 2026-12-30, https://claude.com/docs/cowork/safety（归档：raw/sources/S62-claude-cowork-safety.md）
[^S63]: Anthropic, "Use Cowork on web, desktop, and mobile", Claude Docs, 抓取于 2026-12-30, https://claude.com/docs/cowork/surfaces（归档：raw/sources/S63-claude-cowork-surfaces.md）
[^S64]: Anthropic, "Claude Desktop on 3P — Overview", 抓取于 2026-12-30, https://claude.com/docs/third-party/claude-desktop/overview（归档：raw/sources/S64-claude-desktop-3p-overview.md）
[^S65]: Anthropic, "Directory connectors vs custom connectors", Claude Docs, 抓取于 2026-12-30, https://claude.com/docs/connectors/building/directory-vs-custom（归档：raw/sources/S65-claude-connectors-directory-vs-custom.md）
[^S66]: Anthropic, "Connector verification", Claude Docs, 抓取于 2026-12-30, https://claude.com/docs/connectors/verification（归档：raw/sources/S66-claude-connector-verification.md）
[^S67]: Anthropic, "Let Claude call tools in your MCP App", Claude Docs, 抓取于 2026-12-30, https://claude.com/docs/connectors/building/mcp-apps/app-tools（归档：raw/sources/S67-claude-mcp-apps-app-tools.md）
[^S68]: Anthropic, "Plugin feature support across platforms", Claude Docs, 抓取于 2026-12-30, https://claude.com/docs/plugins/platform-support（归档：raw/sources/S68-claude-plugin-platform-support.md）
