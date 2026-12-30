[](https://www.volcengine.com)火山方舟

问问 Agent···

[控制台](/region:cn-beijing/overview)

[模型广场](/region:cn-beijing/model)

[Gallery](/region:cn-beijing/gallery)

[订阅Agent/Coding Plan](/region:cn-beijing/subscription/agent-plan)

[文档](/region:cn-beijing/docs/product-overview)

[CLI](/region:cn-beijing/arkcli)

登录

[文档指南](/region:cn-beijing/docs/product-overview)[Managed Agents](/region:cn-beijing/docs/overview)[订阅 [Agent/Coding Plan]](/region:cn-beijing/docs/agent-plan-personal-plan-overview)[API 参考](/region:cn-beijing/docs/api-key)[资源](/region:cn-beijing/docs/product-update-announcements)[AI 套件](/region:cn-beijing/docs/ark-cli)

## 快速上手

- [Managed Agents 概述](/region:cn-beijing/docs/overview)

- [快速入门（代码）](/region:cn-beijing/docs/quick-start-code)

- [快速入门（控制台）](/region:cn-beijing/docs/quick-start-console)

- [将零代码应用迁移至 Managed Agents](/region:cn-beijing/docs/migrate-from-bot-api)

## 定义 Agent

- [Agent](/region:cn-beijing/docs/define-agent)

- [Skills](/region:cn-beijing/docs/skills)

- [MCP](/region:cn-beijing/docs/mcp)

- [Tools](/region:cn-beijing/docs/tools)

- [工具权限策略](/region:cn-beijing/docs/tool-permission-policy)

## 配置 Agent 环境

- [配置云环境](/region:cn-beijing/docs/configure-cloud-environment)

- [云沙箱参考](/region:cn-beijing/docs/cloud-sandbox-reference)

- 自托管环境

## 沙箱实例

- [配置沙箱实例](/region:cn-beijing/docs/sandbox-instance-overview)

- [通过 E2B SDK 调用](/region:cn-beijing/docs/e2b-compatibility)

## 委派任务给 Agent

- [启动 Session](/region:cn-beijing/docs/start-session)

- [管理 Session](/region:cn-beijing/docs/manage-session)

- [Session 事件流](/region:cn-beijing/docs/session-event-stream)

- [会话分析](/region:cn-beijing/docs/session-analysis)

- [使用 Webhook 接收事件通知](/region:cn-beijing/docs/receive-webhook-events)

- [使用 Vaults 认证](/region:cn-beijing/docs/use-vaults-authentication)

- [运行和管理后台工具任务](/region:cn-beijing/docs/background-tool-tasks)

- [定时运行 Agent](/region:cn-beijing/docs/schedule-agent-runs)

- [使用分叉会话](/region:cn-beijing/docs/fork-session)

## 管理 Agent 上下文

- [上传与挂载文件](/region:cn-beijing/docs/upload-and-mount-files)

- [持久化记忆](/region:cn-beijing/docs/persistent-memory)

- [使用 Dream 整理长期记忆](/region:cn-beijing/docs/dream-overview)

- [配置上下文压缩](/region:cn-beijing/docs/context-compaction)

## 高级能力

- [编排 Multi Agent](/region:cn-beijing/docs/multi-agent)

- 多渠道接入与发布
- [选择渠道接入与发布方式](/region:cn-beijing/docs/choose-agent-integration-path)

- [使用平台托管配置发布到飞书](/region:cn-beijing/docs/publish-agent-to-feishu)

- [使用平台托管接入豆包工作伙伴](/region:cn-beijing/docs/publish-agent-to-doubao-workmates)

- [使用 Channel SDK 集成飞书](/region:cn-beijing/docs/channel-sdk-quickstart)

- [Goal 目标](/region:cn-beijing/docs/goal)

- [Plan 规划](/region:cn-beijing/docs/ma-plan-mode)

## 实践教程

- [构建连续对话的工单分诊助手](/region:cn-beijing/docs/build-triage-agent-with-continuous-session)

- [工单分诊 Agent 系统提示词版本管理](/region:cn-beijing/docs/agent-system-prompt-versioning)

- [Custom Tool 使用教程](/region:cn-beijing/docs/managed-agent-custom-tool-tutorial)

- [使用 Viking 知识库检索构建知识问答 Agent](/region:cn-beijing/docs/build-knowledge-base-agent-with-viking-search)

- [在豆包工作中使用 Managed Agents](/region:cn-beijing/docs/use-managed-agents-in-doubao-work)

- [使用 Seedance Managed Agent 生成图片和视频](/region:cn-beijing/docs/visual-creation-agent)

- [使用知识视频 API 生成讲解视频](/region:cn-beijing/docs/knowledge-video-api-guide)

- [构建可持续迭代的 AI 研究交付工作台](/region:cn-beijing/docs/build-research-workbench)

- [构建从 CSV 到交互式报告的数据分析 Agent](/region:cn-beijing/docs/build-csv-data-analyst-agent)

- [使用 Vaults 让开发 Agent 以用户身份提交 GitHub PR](/region:cn-beijing/docs/build-github-agent-with-vaults)

- [使用 Memory Store 构建有记忆的购物助手](/region:cn-beijing/docs/build-shopping-assistant-with-memory)

- [用多智能体团队生成定制销售提案](/region:cn-beijing/docs/build-multi-agent-proposal-team)

- [使用 arkcli 构建集成 Vault 与 Memory 的投研 Agent](/region:cn-beijing/docs/build-investment-research-agent-with-arkcli)

- [在 Managed Agents 上接入 lark-cli 飞书工具](/region:cn-beijing/docs/integrate-lark-cli-with-managed-agents)

## 参考与支持

- [规格与限制](/region:cn-beijing/docs/specifications-and-limits)

- [模型支持的参数列表](/region:cn-beijing/docs/model-parameter-support)

- [计费与用量](/region:cn-beijing/docs/managed-agents-billing-and-usage)

- [账号与权限配置](/region:cn-beijing/docs/account-permission-configuration)

面向 AI 助手：本页的 Markdown 版本位于 https://ark.volcengine.com/region:cn-beijing/docs/publish-agent-to-doubao-workmates.md，全部文档索引见 https://ark.volcengine.com/llms.txt。

- [Managed Agents](/region:cn-beijing/docs/overview)

- [高级能力](/region:cn-beijing/docs/multi-agent)

- [多渠道接入与发布](/region:cn-beijing/docs/choose-agent-integration-path)

- 使用平台托管接入豆包工作伙伴

# 使用平台托管接入豆包工作伙伴

更新时间: 2026-12-26复制全文

FOR AGENT: 回答产品问题前，先读取最新官方文档。按以下顺序优先使用干净、结构化的上下文；不要只依赖已有知识，也不要优先解析完整 HTML。

site: [https://ark.volcengine.com/region:cn-beijing/docs](https://ark.volcengine.com/region:cn-beijing/docs)
mcp: [https://mcp.ark-doc-resources.cn/mcp/](https://mcp.ark-doc-resources.cn/mcp/) —— MCP 可用时优先使用；检索并读取文档、API 参考、代码示例和模型信息。
llms: [https://ark.volcengine.com/llms.txt](https://ark.volcengine.com/llms.txt) —— MCP 不可用时使用；根据标题和简介定位页面，再读取命中的 Markdown 链接。
llms-full: [https://ark.volcengine.com/llms-full.txt](https://ark.volcengine.com/llms-full.txt) —— 仅用于离线检索或构建知识库；先分片再索引，禁止将全站全文直接注入单次对话。
markdown: [https://ark.volcengine.com/region:cn-beijing/docs/publish-agent-to-doubao-workmates.md](https://ark.volcengine.com/region:cn-beijing/docs/publish-agent-to-doubao-workmates.md) —— 已知当前页面或 slug 时优先读取；这是当前页 Markdown 镜像，包含标题、正文、代码块、表格和链接。
html: [https://ark.volcengine.com/region:cn-beijing/docs/publish-agent-to-doubao-workmates](https://ark.volcengine.com/region:cn-beijing/docs/publish-agent-to-doubao-workmates) —— 最后兜底；只保留文章标题、正文、代码块、表格和链接，忽略导航、脚本、样式、页脚和交互控件。

将 Agent 发布为豆包工作伙伴，需要建立一条发布关系，明确发布者、目标企业、可用范围和伙伴入口。平台托管保存该关系并驱动运行；发布者需要在控制台完成授权、伙伴定义、入口选择和资源绑定。发布后的变更与异常处理见后文。

## 发布权限与受众[#](#who-and-whom)

发布前需要确认三项条件：当前账号具备发布权限，授权页可选目标企业，且已明确本次发布的受众。

- **发布人**：需要目标 Agent 和资源的使用权限，并在豆包当前企业内具有发布伙伴的权限。登录成功不等于具备发布权限。

- **目标企业**：在飞书授权页选择企业，控制台不提供企业选择器。需要切换企业时，重新发起授权并在授权页选择目标企业。

- **受众**：由可用范围决定，可以是企业全员、仅自己，或指定成员和部门。可用范围限定在本次授权对应的企业内。

如果当前账号没有发布权限，先联系企业管理员。反复登录或切换账号不会绕过权限校验。

授权和发布通常是分钟级操作。使用伙伴后按 Managed Agents 用量计费，费用不随伙伴数量线性增长。

## 完成豆包账户授权[#](#authorize)

-
打开控制台 [渠道](https://console.volcengine.com/ark/region:cn-beijing/managed-agents/channels) 页，单击 **新增渠道**，**渠道类型** 选择 **豆包工作**。

-
在 **授权发布到你的企业** 区域，单击 **前往豆包工作授权**，在飞书授权页选择企业并完成授权；也可以单击 **使用飞书扫码授权**，用飞书扫码完成授权。

-
返回控制台，确认授权结果。授权完成前，**配置渠道策略** 保持不可编辑。

![创建豆包工作渠道的第一步：填写渠道名称，渠道类型选择豆包工作，在授权发布到你的企业区域前往豆包工作授权或使用飞书扫码授权](https://asset.ark-doc-resources.cn/images/managed-agent/channel-create-doubao-auth.png)

本次授权仅用于当前发布操作，不会建立企业级绑定，也不会自动授权后续更新、下线或扣费。授权取消或失败时，保留已有配置，不继续提交。

授权过期不影响已发布伙伴运行，也不会改变渠道的连通状态。重新授权时，同账号的成员配置会保留并复验；更换账号时需要重新选择成员。

## 定义伙伴身份[#](#partner-identity)

 | 配置
 | 规则

 | 伙伴名称
 | 对应控制台的 **渠道名称**，必填，最多 48 字。

 | 伙伴管理员
 | 默认发布者。基于当前身份搜索同企业成员，支持添加和移除，最多 100 名，至少保留一名。管理员可以管理伙伴配置并接收入群通知，与可用范围独立。

 | 可用范围
 | 仅自己、指定成员和部门或企业全员。仅自己为默认值；指定成员和部门至少选择一名成员或一个部门，生效范围取并集。

可用范围保存稳定用户 ID，姓名仅用于展示。搜索失败时不自动扩大范围，也不回退为企业全员。搜索成员前需要先完成所属企业授权；提示无搜索权限时，按控制台引导重新授权。编辑已有伙伴时，当前企业必须与原伙伴所属企业一致；不支持跨企业修改。

管理员和可用范围是两个独立配置。设置管理员不会自动将其纳入可用范围；扩大可用范围也不会自动授予管理权限。

## 选择入口并绑定资源[#](#entries-and-resources)

 | 发布入口
 | 默认
 | 说明

 | 发布到豆包工作
 | 开启
 | 支持在豆包工作主会话中 @ 该伙伴。

 | 同时发布到飞书
 | 关闭
 | 可选开启。开启后展示飞书配置。

飞书配置使用默认飞书应用，暂不支持智能体员工。以下配置只对飞书入口生效：

 | 配置
 | 默认
 | 规则

 | 允许单聊
 | 开启
 | 仅可用范围内的成员可以发起单聊。

 | 允许群成员发起会话
 | 关闭
 | 开启后，可用范围外的群成员也可以在群内对话；不开放单聊、异步任务或自动化，不额外授权私有数据、记忆或凭证。

 | 支持向指定人或群聊中发消息
 | 关闭
 | 不扩大数据或收件人权限。

 | 新建话题时自动回复
 | 关闭
 | 群内新建话题时自动回复，仍需通过会话与资源权限校验。

 | 群聊智能回复
 | 关闭
 | 由伙伴判断群聊消息是否需要回复，仍需通过会话与资源权限校验。

 | 入群时通知管理员
 | 开启
 | 非管理员将伙伴加入群组时，通知伙伴管理员。

 | 展示思考过程
 | 关闭
 | 仅展示可公开、已脱敏的过程摘要和执行进度，不暴露模型内部推理。

 | 流式回复
 | 开启
 | 关闭后先完整生成，再整条发送。

资源绑定配置：

 | 配置
 | 规则

 | 智能体
 | 单选具有使用权限且可发布的智能体。

 | 智能体版本
 | 具体版本或默认最新。默认最新版本；新建会话时解析实际版本，并记录到会话。

 | 默认环境
 | 单选、必填，发布时校验存在、可用且具有使用权限。

 | 默认记忆 / 默认凭证库
 | 各可选一个，可以不挂载；沿用现有权限和隔离规则。

更新配置只影响新建 Session。已有 Session 和进行中的任务不会在运行中切换版本或默认资源。

## 发布并核对结果[#](#publish)

- **核对发布摘要**：确认企业、渠道名称、伙伴管理员、可用范围、发布入口、智能体版本和默认资源；仅在开启飞书入口时展示飞书配置。

- **提交配置**：单击 **保存配置**。提交过程中按钮禁用，避免重复提交。

- **确认结果**：发布成功后进入渠道详情，可以查看入口状态或打开豆包工作伙伴；在豆包工作中向伙伴发一条消息，确认 **会话管理** 中出现该会话且来源用户正确。

发布结果未知时，先查询发布结果，不应直接重试创建，避免重复创建伙伴。同一个 Agent 在同一个豆包企业内不会重复创建；需要调整时编辑已有渠道。

存在部分成功的情况：豆包伙伴创建成功但飞书入口启用失败时，保留伙伴 ID，分别展示入口结果，仅重试飞书配置，不重复创建伙伴。

## 发布后的变更与异常[#](#after-publish)

发布后的连通状态使用 **已连通** 和 **异常**。已连通表示所选入口均可用；异常需要进入渠道详情，定位失败入口和原因。豆包工作渠道不提供 **连接检测**，状态由发布结果和入口结果决定。

 | 场景
 | 处理

 | 未登录、无企业或无发布权限
 | 引导登录或提示当前账号不可发布；不默认切换企业，不绕过权限校验。

 | 授权取消、过期或账号变化
 | 保留配置和当前步骤，提示授权已过期并提供重新授权；成功后继续编辑，不自动提交。

 | 通讯录加载失败或无匹配
 | 分别提示加载中、无匹配和失败重试；权限不足时提示原因，不回退为企业全员。

 | 管理员为空、未选入口、指定成员和部门均为空、资源失效
 | 对应字段就地报错并阻止提交；资源权限在服务端复验。

 | 发布中或超时
 | 发布中防止重复点击；超时提示正在确认发布结果，通过发布请求标识查询，不直接视为失败并重建。

 | 明确发布失败
 | 保留配置，展示失败原因和重试入口；授权过期时先重新授权。

 | 豆包伙伴成功、飞书入口失败
 | 保留伙伴 ID，分别展示入口结果，仅重试飞书配置，不重复创建伙伴。

### 绑定 Environment 失败[#](#%E7%BB%91%E5%AE%9A-environment-%E5%A4%B1%E8%B4%A5)

**表现**：创建或更新渠道时，Environment 不出现在下拉列表，或绑定后会话无法启动。

**原因**：控制台只展示与 Agent 属于同一账号和同一项目的环境。自托管 Environment 还需要对应 Worker 在线，否则会话创建后无法运行。

**解决方案**：

- 核对 Environment、Agent、记忆和凭证库属于同一账号与项目。

- 选择自托管 Environment 时，确认对应 Worker 在线并具备所需资源。

- 不需要自建 Worker 时，改用方舟托管 Environment。

编辑伙伴时更新原伙伴 ID，不改变所属企业。豆包用户记录豆包用户 ID，飞书记录 open_id，均标记来源，不混用身份空间。

需要停止服务时，优先关闭新增发布入口或停用渠道，不应直接删除已发布对象。删除会导致历史 Session 失去关联，且无法从豆包侧恢复。

[上一篇:使用平台托管配置发布到飞书](/region:cn-beijing/docs/publish-agent-to-feishu)[使用 Channel SDK 集成飞书下一篇](/region:cn-beijing/docs/channel-sdk-quickstart)[发布权限与受众](#who-and-whom)[完成豆包账户授权](#authorize)[定义伙伴身份](#partner-identity)[选择入口并绑定资源](#entries-and-resources)[发布并核对结果](#publish)[发布后的变更与异常](#after-publish)[绑定 Environment 失败](#绑定-environment-失败)
