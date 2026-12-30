[](https://www.volcengine.com)火山方舟

问问 Agent···

[控制台](/ark/region:cn-beijing/overview)

[模型广场](/ark/region:cn-beijing/model)

[Gallery](/ark/region:cn-beijing/gallery)

[订阅Agent/Coding Plan](/ark/region:cn-beijing/subscription/agent-plan)

[文档](/ark/region:cn-beijing/docs/product-overview)

[CLI](/ark/region:cn-beijing/arkcli)

登录

[文档指南](/ark/region:cn-beijing/docs/product-overview)[Managed Agents](/ark/region:cn-beijing/docs/overview)[订阅 [Agent/Coding Plan]](/ark/region:cn-beijing/docs/agent-plan-personal-plan-overview)[API 参考](/ark/region:cn-beijing/docs/api-key)[资源](/ark/region:cn-beijing/docs/product-update-announcements)[AI 套件](/ark/region:cn-beijing/docs/ark-cli)

## 快速上手

- [Managed Agents 概述](/ark/region:cn-beijing/docs/overview)

- [快速入门（代码）](/ark/region:cn-beijing/docs/quick-start-code)

- [快速入门（控制台）](/ark/region:cn-beijing/docs/quick-start-console)

- [将零代码应用迁移至 Managed Agents](/ark/region:cn-beijing/docs/migrate-from-bot-api)

## 定义 Agent

- [Agent](/ark/region:cn-beijing/docs/define-agent)

- [Skills](/ark/region:cn-beijing/docs/skills)

- [MCP](/ark/region:cn-beijing/docs/mcp)

- [Tools](/ark/region:cn-beijing/docs/tools)

- [工具权限策略](/ark/region:cn-beijing/docs/tool-permission-policy)

## 配置 Agent 环境

- [配置云环境](/ark/region:cn-beijing/docs/configure-cloud-environment)

- [云沙箱参考](/ark/region:cn-beijing/docs/cloud-sandbox-reference)

- 自托管环境

## 沙箱实例

- [配置沙箱实例](/ark/region:cn-beijing/docs/sandbox-instance-overview)

- [通过 E2B SDK 调用](/ark/region:cn-beijing/docs/e2b-compatibility)

## 委派任务给 Agent

- [启动 Session](/ark/region:cn-beijing/docs/start-session)

- [管理 Session](/ark/region:cn-beijing/docs/manage-session)

- [Session 事件流](/ark/region:cn-beijing/docs/session-event-stream)

- [会话分析](/ark/region:cn-beijing/docs/session-analysis)

- [使用 Webhook 接收事件通知](/ark/region:cn-beijing/docs/receive-webhook-events)

- [使用 Vaults 认证](/ark/region:cn-beijing/docs/use-vaults-authentication)

- [运行和管理后台工具任务](/ark/region:cn-beijing/docs/background-tool-tasks)

- [定时运行 Agent](/ark/region:cn-beijing/docs/schedule-agent-runs)

- [使用分叉会话](/ark/region:cn-beijing/docs/fork-session)

## 管理 Agent 上下文

- [上传与挂载文件](/ark/region:cn-beijing/docs/upload-and-mount-files)

- [持久化记忆](/ark/region:cn-beijing/docs/persistent-memory)

- [使用 Dream 整理长期记忆](/ark/region:cn-beijing/docs/dream-overview)

- [配置上下文压缩](/ark/region:cn-beijing/docs/context-compaction)

## 高级能力

- [编排 Multi Agent](/ark/region:cn-beijing/docs/multi-agent)

- 多渠道接入与发布

- [Goal 目标](/ark/region:cn-beijing/docs/goal)

- [Plan 规划](/ark/region:cn-beijing/docs/ma-plan-mode)

## 实践教程

- [构建连续对话的工单分诊助手](/ark/region:cn-beijing/docs/build-triage-agent-with-continuous-session)

- [工单分诊 Agent 系统提示词版本管理](/ark/region:cn-beijing/docs/agent-system-prompt-versioning)

- [Custom Tool 使用教程](/ark/region:cn-beijing/docs/managed-agent-custom-tool-tutorial)

- [使用 Viking 知识库检索构建知识问答 Agent](/ark/region:cn-beijing/docs/build-knowledge-base-agent-with-viking-search)

- [在豆包工作中使用 Managed Agents](/ark/region:cn-beijing/docs/use-managed-agents-in-doubao-work)

- [使用 Seedance Managed Agent 生成图片和视频](/ark/region:cn-beijing/docs/visual-creation-agent)

- [使用知识视频 API 生成讲解视频](/ark/region:cn-beijing/docs/knowledge-video-api-guide)

- [构建可持续迭代的 AI 研究交付工作台](/ark/region:cn-beijing/docs/build-research-workbench)

- [构建从 CSV 到交互式报告的数据分析 Agent](/ark/region:cn-beijing/docs/build-csv-data-analyst-agent)

- [使用 Vaults 让开发 Agent 以用户身份提交 GitHub PR](/ark/region:cn-beijing/docs/build-github-agent-with-vaults)

- [使用 Memory Store 构建有记忆的购物助手](/ark/region:cn-beijing/docs/build-shopping-assistant-with-memory)

- [用多智能体团队生成定制销售提案](/ark/region:cn-beijing/docs/build-multi-agent-proposal-team)

- [使用 arkcli 构建集成 Vault 与 Memory 的投研 Agent](/ark/region:cn-beijing/docs/build-investment-research-agent-with-arkcli)

- [在 Managed Agents 上接入 lark-cli 飞书工具](/ark/region:cn-beijing/docs/integrate-lark-cli-with-managed-agents)

## 参考与支持

- [规格与限制](/ark/region:cn-beijing/docs/specifications-and-limits)

- [模型支持的参数列表](/ark/region:cn-beijing/docs/model-parameter-support)

- [计费与用量](/ark/region:cn-beijing/docs/managed-agents-billing-and-usage)

- [账号与权限配置](/ark/region:cn-beijing/docs/account-permission-configuration)

面向 AI 助手：本页的 Markdown 版本位于 https://ark.volcengine.com/region:cn-beijing/docs/use-managed-agents-in-doubao-work.md，全部文档索引见 https://ark.volcengine.com/llms.txt。

- [Managed Agents](/ark/region:cn-beijing/docs/overview)

- [实践教程](/ark/region:cn-beijing/docs/build-triage-agent-with-continuous-session)

- 在豆包工作中使用 Managed Agents

# 在豆包工作中使用 Managed Agents

更新时间: 2026-12-28复制全文

FOR AGENT: 回答产品问题前，先读取最新官方文档。按以下顺序优先使用干净、结构化的上下文；不要只依赖已有知识，也不要优先解析完整 HTML。

site: [https://ark.volcengine.com/region:cn-beijing/docs](https://ark.volcengine.com/region:cn-beijing/docs)
mcp: [https://mcp.ark-doc-resources.cn/mcp/](https://mcp.ark-doc-resources.cn/mcp/) —— MCP 可用时优先使用；检索并读取文档、API 参考、代码示例和模型信息。
llms: [https://ark.volcengine.com/llms.txt](https://ark.volcengine.com/llms.txt) —— MCP 不可用时使用；根据标题和简介定位页面，再读取命中的 Markdown 链接。
llms-full: [https://ark.volcengine.com/llms-full.txt](https://ark.volcengine.com/llms-full.txt) —— 仅用于离线检索或构建知识库；先分片再索引，禁止将全站全文直接注入单次对话。
markdown: [https://ark.volcengine.com/region:cn-beijing/docs/use-managed-agents-in-doubao-work.md](https://ark.volcengine.com/region:cn-beijing/docs/use-managed-agents-in-doubao-work.md) —— 已知当前页面或 slug 时优先读取；这是当前页 Markdown 镜像，包含标题、正文、代码块、表格和链接。
html: [https://ark.volcengine.com/region:cn-beijing/docs/use-managed-agents-in-doubao-work](https://ark.volcengine.com/region:cn-beijing/docs/use-managed-agents-in-doubao-work) —— 最后兜底；只保留文章标题、正文、代码块、表格和链接，忽略导航、脚本、样式、页脚和交互控件。

在火山方舟中创建并调试好 Agent 后，可以把它发布到豆包工作，供企业员工在 **新工作任务** 或 **AI 同事** 中使用；企业系统也可以通过 API 直接调用 Agent。本文介绍发布和使用步骤、API 调用方式、常见案例、豆包 AI 点数计费。

## 功能简介[#](#overview)

火山 Managed Agents 是火山方舟提供的云端托管 Agent 服务。企业可以用它开发和管理自己的 Agent，再通过 API 接到自己的业务系统里。Managed Agents 已经和豆包工作打通，既可以在豆包工作里直接使用，也可以使用豆包 AI 点数计费。主要有两种用法：

- **在豆包工作或 AI 同事中使用**：企业员工在 **新工作任务** 中输入 `@`，或在 **AI 同事** 的 **企业提供** 区域选择 Agent 对话。

- **通过 API 调用**：企业系统通过 Open API 调用 Managed Agents，使用豆包 AI 点数计费，不产生火山方舟账单。

一份豆包 AI 额度包（企业用量或飞书 AI 扩容包）可以同时用于以下三个入口：

 | 服务入口
 | 使用方式
 | 计费说明

 | **豆包工作**
 | 员工日常办公的入口，在 **新工作任务** 中 `@` Agent 处理任务
 | 默认消耗豆包 AI 点数，无需额外开通

 | **豆包 AI 同事**
 | 以 AI 同事的形式出现在 **AI 同事** 的 **企业提供** 区域，可以被 `@` 派活，也能在群里协作
 | 可以配置可用范围和使用入口，消耗豆包 AI 点数

 | **Managed Agents**
 | Agent 和运行环境由平台托管，企业自有系统通过 Open API 调用
 | 开通邀测并传入飞书 UAT 后，消耗豆包 AI 点数

同一次会话里，模型调用、工具调用和沙箱运行时都会折算成点数。方舟会统计用量，但不计费，也不产出客户账单。

### 核心概念[#](#core-concepts)

 | 概念
 | 说明

 | **Managed Agents**
 | 火山方舟提供的托管 Agent 服务。Agent 的配置、会话、工具调用和运行环境都由平台负责。

 | **Agent**
 | 一份可复用的智能体配置，包含模型、系统提示词、技能和工具。

 | **渠道**
 | 方舟 Managed Agents 中用来把 Agent 发布到豆包工作、飞书等外部入口的配置。

 | **AI 同事**
 | 豆包工作中使用 Agent 的入口。企业发布的 Agent 会出现在 **AI 同事** 的 **企业提供** 区域，来源显示为火山方舟。

 | **可用范围**
 | 管理员发布时设置的可见范围，决定哪些企业员工可以看到并使用这个 AI 同事。

 | **豆包 AI 点数**
 | 豆包工作、飞书等入口共用的计费额度。通过豆包工作、飞书或 API 使用 Managed Agents 时，按实际用量扣减点数；API 方式需先申请邀测。

## 用户及使用路径[#](#user-paths)

 | 角色
 | 需要做什么
 | 操作位置

 | Agent 开发者
 | 开发并调试 Agent，准备技能、运行环境和业务需要的凭证，再把访问 Agent 的 API Key 提供给企业管理员
 | 方舟 MaaS 控制台

 | 企业管理员
 | 在方舟控制台通过渠道把 Agent 发布到豆包工作，并配置可用范围和发布入口
 | 方舟 MaaS 控制台

 | 企业员工
 | 在豆包工作中找到 Agent，并给它派发任务
 | 豆包工作客户端：在 **新工作任务** 中输入 `@`，或在 **AI 同事** 的 **企业提供** 区域单击 **对话**

接入方式有两种：在豆包工作或 AI 同事中使用，或通过 API 调用。两种方式可以同时使用。

## 在豆包工作中使用[#](#use-in-doubao-work)

### 前置条件[#](#prerequisites)

- 已完成火山引擎账号注册、实名认证和企业认证。

- 已开通火山方舟 Managed Agents。详情请参见 [Managed Agents 概述](/docs/overview)。

- 已在方舟中创建并调试好 Agent。首次使用时，详情请参见 [快速入门（控制台）](/docs/quick-start-console)。

- 已准备好 Agent 所在项目的 API Key。API Key 必须和 Agent 在同一个项目。如果 Agent 开发者和企业管理员不是同一个人，使用企业认可的密钥管理工具交接 API Key，不要通过群聊、工单或截图传递。

- 企业已购买豆包团队订阅或企业订阅，并且还有可用的豆包 AI 点数。支持的订阅类型详情请参见 [支持的订阅与可用额度](/docs/managed-agents-billing-and-usage#billing-plans)。

- 待发布的 Agent 不需要登录或授权第三方服务，就能完成基础任务。如果 Agent 用到了需要授权的第三方服务，先完成对应服务的登录或授权。

当前只支持接入基于 Managed Agents 开发和配置的 Agent，不能直接导入任意已有的 Agent 服务。

API Key 可以访问所在项目中有权限访问的资源。一旦泄漏，别人可能越权访问资源，或者产生额外费用。建议为 Agent 单独建一个项目，并使用专用 API Key，不要和其他应用共用凭证。API Key 只在方舟控制台或官方授权页面填写，不要写进 Agent 的系统提示词、环境变量说明或对话消息。

### 第 1 步：开通服务[#](#step-enable)

- 打开 [火山方舟服务开通页面](https://ark.volcengine.com/region:cn-beijing/openManagement?advancedActiveKey=manageAgent)，切换到 **Managed Agents** 标签页，单击 **开通服务**。也可以从火山方舟控制台左侧导航进入 **开通管理** > **Managed Agents**。

- 按页面提示完成开通。开通前需要先完成实名认证和企业认证，入口在控制台右上角头像 > **账号管理** > **实名认证**。

### 第 2 步：开发 Agent[#](#step-create-agent)

- 在方舟控制台进入 **Managed Agents** > **Agents**，单击 **创建 Agent**。按页面引导选择智能体类型、模型，填写系统提示词，并按需配置 Skills、Tools、MCPs，然后创建运行环境。操作步骤详情请参见 [快速入门（控制台）](/docs/quick-start-console)。

- 在 **Sessions** 页面创建 Session 调试 Agent，确认它能完成目标任务。需要的话，再为 Agent 配置 [技能](/docs/skills)、[MCP](/docs/mcp) 或 [Vaults 凭据](/docs/use-vaults-authentication)。

- 在 Agent 所在项目的 [API Key 管理](https://ark.volcengine.com/region:cn-beijing/apiKey) 中创建一个专用 API Key，记下 Agent 名称或 ID，并把 API Key 交给企业管理员。API Key 必须和 Agent 在同一个项目。

### 第 3 步：发布到豆包工作[#](#step-publish)

- 打开方舟控制台的 [渠道](https://ark.volcengine.com/region:cn-beijing/managed-agents/channels) 页面，单击 **新增渠道**，**渠道类型** 选择 **豆包工作**。

- 按向导完成配置：

- 选择已有的 API Key，或者新建一个 API Key。

- 完成豆包工作授权，并创建豆包工作 AI 同事。

- 配置渠道策略、可用范围、发布入口和默认资源。

- 核对发布摘要后提交。第一次发布只选择测试成员；验证通过后，再按企业的发布流程扩大可用范围。

- 发布成功后，在渠道详情中确认入口状态。授权、可用范围、入口和资源绑定等规则详情请参见 [平台托管发布到豆包工作](/docs/publish-agent-to-doubao-workmates)。

可用范围设置得太大，仍在调试的 Agent 会直接出现在企业员工的 AI 同事列表里。第一次发布只选测试成员，验证通过后再扩大范围。

### 验证发布结果[#](#verify)

- 用测试成员账号打开豆包工作客户端，在 **新工作任务** 的输入框中输入 `@`，搜索并选择目标 AI 同事，然后发送一条测试任务，检查回复、任务状态和产物。

- 打开左侧的 **AI 同事** 页面，在 **企业提供** 区域确认能看到目标 AI 同事，来源显示为 **火山方舟**。单击 **对话** 也可以发起任务。

- 换一个不在可用范围内的账号，打开 **新工作任务** 和 **AI 同事**，确认找不到目标 AI 同事。

- 如果还要在飞书中使用，在渠道配置中开启 **同时发布到飞书**，并完成飞书配置。飞书入口的配置详情请参见 [平台托管发布到豆包工作](/docs/publish-agent-to-doubao-workmates)。

### 高级配置：运行环境和凭据[#](#advanced-config)

通过渠道发布时，可以在资源绑定中选择默认环境、默认记忆和默认凭证库。如果要把 Agent 固定绑定到某个自托管环境或 Vault，可以在 Agent 的 metadata 中设置以下字段：

 | 字段
 | 类型
 | 说明

 | `env_id`
 | String
 | Agent 使用的自托管环境（Self-hosted Environment）ID。创建 Session 时，这个值会写入 `environment_id`。

 | `vault_ids`
 | String
 | Agent 使用的 Vault ID 列表。字段值必须是 JSON 序列化后的数组字符串（例如 `"[\"v_1\",\"v_2\"]"`），不能直接传入数组类型；创建 Session 前会解析成数组。

示例：

json

```
{
  "metadata": {
    "env_id": "env-yyyyMMddHHmmss-j2l6****6m",
    "vault_ids": "[\"v_1\",\"v_2\"]"
  }
}

```

把示例中的值换成实际的环境 ID 和 Vault ID。metadata 中设置了 `env_id` 时，创建 Session 会优先使用这个环境；`vault_ids` 会追加到渠道为该用户绑定的 Vault 后面。

## 通过 API 调用[#](#api-access)

要通过 API 使用豆包 AI 点数计费，先联系产品解决方案团队申请开通邀测。开通后，将环境变量 `FEISHU_UAT` 设为员工的飞书 User Access Token（UAT），再按下面的示例创建会话。携带该凭证后，会话消耗豆包 AI 额度、不产生方舟侧账单。接口说明详情请参见 [创建会话](/docs/create-session-api)。

Bash

```
curl "https://ark.cn-beijing.volces.com/api/v3/sessions" \
  -H "Authorization: Bearer $ARK_API_KEY" \
  -H "Content-Type: application/json" \
  -H "Ark-Agent-Billing-User-Token: $FEISHU_UAT" \
  -d '{
    "agent": "",
    "environment_id": ""
  }'

```

创建会话后，可通过 [Session 事件流](/docs/session-event-stream) 查看进展；请求头携带规则和计费方式详情请参见 [API 点数计费规则](/docs/managed-agents-billing-and-usage#billing-api)。

## 使用案例[#](#use-cases)

### 知识视频 MA[#](#%E7%9F%A5%E8%AF%86%E8%A7%86%E9%A2%91-ma)

知识视频 MA 可以把一份文档、报告、手册、课件或一段对话描述，自动做成有讲解、有图示、有旁白字幕的视频。适合课程教学、新人培训、商品讲解、营销物料等知识型视频生产。

- 打开方舟控制台，进入 **Managed Agents** > **快速开始**，找到知识视频，单击 **立即体验**。

- 在知识视频页面右上角单击 **发布至豆包工作**。

- 按向导选择 API Key，完成企业授权后发布。

- 发布完成后，在豆包工作中 `@` 对应的 AI 同事，说明视频主题和材料，就可以开始制作。

知识视频 API 的调用方式详情请参见 [使用知识视频 API 生成讲解视频](/docs/knowledge-video-api-guide)。

### Seedance MA[#](#seedance-ma)

在豆包工作中使用 Seedance MA 时，只要用一句话或一段话描述创作目标，它就会自己规划并执行素材搜索与生成、脚本编写、分镜设计、剪辑拼接等任务，最终产出图片或视频成品。

- 在方舟控制台创建 Agent 时，智能体类型选择 **Seedance Managed Agent**。

- 按前面的操作指南创建环境，并发布到豆包工作。

- 在豆包工作中调用 Seedance MA，提交创作目标即可。

使用 Seedance MA 前，需要先开通 Doubao-Seedance-2.5、Doubao-Seedream-5.5、Doubao-Seed-2.1-pro 等模型服务。具体需要哪些模型，以控制台创建页面显示的为准。

API 调用方式详情请参见 [使用 Seedance Managed Agent 生成图片和视频](/docs/visual-creation-agent)。

### 连接企业内网 Sandbox[#](#%E8%BF%9E%E6%8E%A5%E4%BC%81%E4%B8%9A%E5%86%85%E7%BD%91-sandbox)

Managed Agents 可以把企业内网的开发机作为 Self-hosted Sandbox，和云上的 Agent 配合使用。这样在豆包工作中就能访问企业内网的数据和工具，不需要把企业内网暴露到公网。

配置方式详情请参见 [自托管环境概述](/docs/self-hosted-environment-overview)。

## 计费说明[#](#billing)

2026 年 12 月 18 日起，Managed Agents 支持使用豆包 AI 点数计费。通过豆包工作或飞书使用，默认扣减可用的豆包 AI 点数，不需要额外开通；通过 API 使用点数计费，需要先联系产品解决方案团队申请开通邀测。按点数计费的会话不产生火山方舟账单。

支持哪些额度、点数怎么换算、API 点数计费规则，详情请参见 [计费与用量](/docs/managed-agents-billing-and-usage#billing-doubao-quota)。

## 常见问题[#](#troubleshooting)

### 接入与使用问题[#](#%E6%8E%A5%E5%85%A5%E4%B8%8E%E4%BD%BF%E7%94%A8%E9%97%AE%E9%A2%98)

 | 现象
 | 优先检查
 | 处理方法

 | 配置 API Key 失败，或 API Key 不可用
 | API Key 是否完整、是否被禁用、是否和 Agent 在同一个项目
 | 在方舟控制台检查 Key 的状态和所属项目。Key 已泄漏或失效时，新建 Key 后重新配置

 | Agent 列表为空，或找不到目标 Agent
 | API Key 所属项目是否正确，Agent 能否在方舟中正常运行
 | 切到 Agent 所在项目，创建专用 API Key，并在方舟中做一次控制台测试

 | 看不到「渠道」或「新增渠道」
 | 当前账号是否有方舟控制台的发布权限
 | 联系企业管理员确认发布权限

 | 发布后，豆包工作里看不到 AI 同事
 | 发布是否成功、豆包授权是否完成、可用范围是否包含当前账号
 | 回到渠道详情检查发布状态和可用范围。第一次发布先选测试成员，验证后再扩大范围

 | AI 同事的「企业提供」里找不到目标 Agent
 | 当前账号是否在可用范围内、是否登录了正确的企业租户
 | 让管理员核对可用范围，并确认登录的是目标企业

 | 员工无法 `@` 目标 AI 同事
 | 当前账号是否在可用范围内、AI 同事名称是否正确
 | 让管理员修正可用范围，员工再在 **新工作任务** 里输入 `@` 搜索

 | 飞书里找不到同款 AI 同事
 | 发布时是否开启「同时发布到飞书」，并完成飞书配置
 | 回到渠道配置，开启飞书入口并补齐配置

 | 能发起任务，但执行失败
 | Agent 的配置、工具或外部依赖是否可用
 | 用相同的输入在方舟中复现。先修好 Agent，再重新验证豆包工作链路

 | 第三方工具要求登录
 | Agent 使用的第三方服务，是否需要当前使用者登录或授权
 | 按页面指引完成第三方服务的登录或授权。验证基础接入链路时，先用不需要额外授权的任务

 | API 调用返回 403 `AccessDenied`
 | 账号或企业是否已开通豆包 AI 额度的 API 邀测
 | 联系产品解决方案团队申请开通，并确认 API Key 和请求头是否正确

 | API 调用返回 400 `InvalidParameter`
 | 请求头是否重复、为空，或者是否带到了不支持的接口
 | 检查 `Ark-Agent-Billing-User-Token` 是否只出现一次、值是否非空，并且只在创建会话、分叉会话、发送会话事件这三个接口携带

[上一篇:使用 Viking 知识库检索构建知识问答 Agent](/ark/region:cn-beijing/docs/build-knowledge-base-agent-with-viking-search)[使用 Seedance Managed Agent 生成图片和视频下一篇](/ark/region:cn-beijing/docs/visual-creation-agent)[功能简介](#overview)[核心概念](#core-concepts)[用户及使用路径](#user-paths)[在豆包工作中使用](#use-in-doubao-work)[前置条件](#prerequisites)[第 1 步：开通服务](#step-enable)[第 2 步：开发 Agent](#step-create-agent)[第 3 步：发布到豆包工作](#step-publish)[验证发布结果](#verify)[高级配置：运行环境和凭据](#advanced-config)[通过 API 调用](#api-access)[使用案例](#use-cases)[知识视频 MA](#知识视频-ma)[Seedance MA](#seedance-ma)[连接企业内网 Sandbox](#连接企业内网-sandbox)[计费说明](#billing)[常见问题](#troubleshooting)[接入与使用问题](#接入与使用问题)
