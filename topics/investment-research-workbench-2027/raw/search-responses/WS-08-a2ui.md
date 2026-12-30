# 搜索响应 WS-08

- 查询：A2UI protocol generative UI adoption 2026（首次查询 "A2UI protocol adoption 2026 CopilotKit agent generative UI production" 返回 Web Search API 524 超时，重试后成功）
- 工具：WebSearch（mode=lite, count=5）
- 获取时间：2026-12-30T08:58:00+08:00
- 原始表示：工具返回的 Markdown 结果列表（5 条结果）
- 完整性：完整保存工具返回的 5 条结果。

---

# Search Results for "A2UI protocol generative UI adoption 2026"

## 1. [A2UI 1.0: Build delightful, fast, reliable, agentic experiences](https://googledevelopers.blogspot.it/a2ui-10-build-delightful-fast-reliable-agentic-experiences)

Google Developers Blog. "Today, we're releasing A2UI 1.0, the first stable version of our open protocol for generative UI. It lets AI agents answer with interactive screens, such as a form to confirm or a chart. Developers can use it now with open-source renderer SDKs for the web, Android, and iOS and agent SDKs for Python, TypeScript, and Dart. Companies such as Atlassian, Alation, Bloomberg, and ByteDance are already building with it."

"With A2UI, the agent describes what to show, and every app draws the UI with its own native components... Users get the same low latency, high trust, and complete native fidelity whether they reach a company's agent in its own app or in a third-party AI assistant that hosts MCP apps, such as Gemini or Claude."

Why A2UI: personalized in the moment; native to brand (agents use your design system and only registered components); "Fast, reliable, and secure in production. LLMs compose UI with A2UI Express or with 'system one' decision models that pick components instead of writing text. A2UI reliably binds to your data and child components on the server, so sensitive values never reach the model, and the app streams in the UI as the agent works."

What's new in 1.0: stable protocol with bidirectional function calls; renderer libraries (React, Angular, Lit on web; Flutter; SwiftUI; Jetpack Compose currently v0.9.1, v1.0 coming soon); "The web and Flutter renderers also work inside MCP Apps, so A2UI screens can appear in AI assistants that support MCP Apps, such as Claude and Gemini."; Agent SDKs TypeScript, Dart, Python; swappable inference formats.

Alation: AIOS builds feeds using A2UI: metric cards, charts; each chart can show the SQL query and data behind it; ask Claude for a feed, renders in the conversation using A2UI; same feed viewable directly inside Alation with nearly identical layout.

ByteDance: released an A2UI renderer for Lynx (cross-platform framework) in June 2026; Lynx supports A2UI 0.9 today and is adapting to 1.0. Quote from Shouqun Liu, Engineering Lead for Lynx at ByteDance: "A2UI is headed in the right direction: it separates how a model produces an interface from how an app renders it... even LLMs can be swapped for a System 1 model."

Inside Gemini: organizations can register agents that respond with A2UI; Gemini renders using its A2UI component gallery and supports A2UI 0.9.1 today. Several other Google teams building with A2UI.

A2UI and MCP Apps: "A2UI and MCP Apps work together. Alation already uses both to show its A2UI feeds in Claude." A2UI in MCP Apps guide shows how to run A2UI screens inside an MCP App.

What's next: Jetpack Compose 1.0 coming soon; agents in Gemini Enterprise can already use A2UI, upgrading to 1.0.

**URL:** https://googledevelopers.blogspot.it/a2ui-10-build-delightful-fast-reliable-agentic-experiences

---

## 2. [A2UI 1.0：Agent 开始画界面](https://openai-hub.com/news/2786)

Google 于 11 月 11 日正式发布 A2UI 1.0，首个稳定版本；A2UI 是让 Agent 用结构化数据描述交互界面、客户端用原生组件渲染的开放协议，不要求模型生成 HTML/JS/React 代码，而是从应用预先允许的组件目录中选择组件，通过 JSON 消息发送组件结构和数据。

1.0 新增：双向函数调用；单消息创建界面（createSurface 可内联组件树与数据模型）；可访问性支持；扩展元数据（审计标签、权限信息、遥测标识）；组件目录混用。0.9.1 → 1.0 对比表（Action → Action + 双向函数 RPC；首屏创建；协议层可访问性属性；metadata.extensions；Catalog 混用）。

安全来自能力白名单：客户端只注册允许的组件和函数，Agent 生成不存在组件、非法参数或错误 ID 会在 Schema 校验或服务端状态验证被拒绝。Apache 2.0。截至 2026-11-12 GitHub 约 1.7 万 Star。

多平台渲染器：React/Angular/Lit（1.0）、Flutter（1.0）、SwiftUI（1.0）、Jetpack Compose（当前主要 0.9.1，1.0 推进中）。

AG-UI（CopilotKit）与 A2UI 关系：AG-UI 通过 SSE 或二进制传输文本增量、工具调用、状态变化和运行生命周期事件；A2UI 更关注组件树、数据绑定、渲染目录和跨平台原生展示；AG-UI 可以承载一次 Agent 运行，其中生成式界面可用 A2UI 描述。A2UI 也可运行在 MCP Apps 环境中（Web 和 Flutter 渲染器）。

性能：Google 10 月底公布 A2UI Express 更紧凑推理格式，官方测试称生成同类 UI 最多减少约 3 倍 Token、延迟降至约三分之一；使用 Jev 一类布局决策模型时布局决策速度最高可达传统生成方式的 80 倍（该文提醒 80 倍仅指布局选择，不代表端到端加速）。

"如果产品只是简单聊天、问答或代码补全，引入完整的组件目录、渲染器和协议状态机，收益可能覆盖不了工程成本。"

**URL:** https://openai-hub.com/news/2786

---

## 3. [A2UI (Agent to UI) Protocol](https://agenticweb.wiki/protocols/a2ui)

A2UI 是 Google 发起的声明式生成式 UI 标准：Agent 流式发送 application/a2ui+json 消息（createSurface、updateComponents、updateDataModel），客户端映射到预先批准的 React/Flutter/Angular/Lit 组件目录，而不是在沙箱中渲染不可信 LLM 生成的 HTML/JS。与 MCP Apps 的关系：MCP Apps（SEP-1865）渲染预构建 ui:// HTML；A2UI 发送组件蓝图；A2UI 1.0 增加双向函数调用、可访问性、元数据扩展；Web 与 Flutter A2UI 渲染器可运行在 MCP Apps 内。

Adoption 表（社区整理）：AG2 A2UIAgent（supported 2026-03-20）；Google ADK（partial，v0.8 basic catalog）；A2UI Python agent packages（supported，2026-12-22）；A2UI over MCP samples（partial，2026-06-17）；Gemini Enterprise（partial，2026-05-30，shell 与 renderer 用于 a2aAgentDefinition agents，adkAgentDefinition agents 不渲染 A2UI）；ADK Web（partial）；CopilotKit（supported，2025-12-15）；Flutter GenUI SDK（supported 2026-05-14）；Official web renderers（supported 2026-04-17）；Lynx GenUI（supported，ByteDance，支持 0.9，正在适配 1.0）；SwiftUI（Alpha/Preview，2026-12-21）；Jetpack Compose（Experimental）；json-render（Vercel React 库）；AGenUI；Google Opal（Experimental，用 A2UI 做 mini-apps）。

**URL:** https://agenticweb.wiki/protocols/a2ui

---

## 4. [A2UI 1.0 生成式 UI 开放协议](https://aiwiki.clawcaff.com/a2ui-1-0)

A2UI 1.0 是谷歌于 2026 年 11 月 11 日发布的生成式界面开放协议首个稳定版；最早在 2025 年底公布；Apache 2.0；CopilotKit 与社区参与贡献。

核心：描述与渲染分离；数据与子组件绑定在服务端完成，敏感数值不必进入模型上下文；渲染器：React/Angular/Lit、Flutter、SwiftUI、Jetpack Compose（alpha，1.0 即将到来）；Agent SDK：Python/TypeScript/Dart；1.0 新增双向功能调用、可访问性、元数据扩展。

接入方：Atlassian（计划把 A2UI 引入 Jira：团队把工作项指派给智能体，智能体需补充细节时在工作项内以交互卡片提问，团队直接在 Jira 内作答）、Alation、彭博社、字节跳动（Lynx 渲染器 2026-06）；Gemini Enterprise 可注册 A2UI 智能体，但生产环境当前支持 0.9.1。

**URL:** https://aiwiki.clawcaff.com/a2ui-1-0

---

## 5. [A2UI](https://money.tomrochette.com/agents/protocols/a2ui)

A2UI 是 Google 的 Apache-2.0 声明式格式，agent 用数据描述 UI，客户端用自身可信组件目录渲染而非执行 agent 生成代码。"agents speak MCP to tools, A2A to each other, and AG-UI to frontends, and A2UI is the bet for what an agent says when the answer is a UI".

v1.0 current since 2026-11-06（该站说法，与 Google 博客 11-11 发布略有差异）；renderer libraries Lit、Angular、React、Flutter、Markdown、SwiftUI、Jetpack Compose；社区渲染器 Lynx、Svelte、Vue、Compose Multiplatform、Go 等。Google 创建并于 2025-12-15 开源；仓库位于 a2ui-project GitHub org，CopilotKit 团队参与。约 16,690 stars、1,328 forks（2026-10-13）。安全模型：客户端维护预批准组件目录，"safe like data, but expressive like code"。

Adoption: Google Opal 团队用 A2UI 做 mini-app builder；Gemini Enterprise 在集成；Flutter GenUI SDK 用 A2UI 作为服务端 agent 与 app 之间的声明格式；AG-UI 文档把 A2UI 列为支持的生成式 UI 规范；A2A 是列出的传输。2026-10-26 仓库合并 MCP Apps bridge stream：新包 @a2ui/catalog-mcp，configureMcpCatalog v1.0，MCP Apps host bridge，"A2UI now ships tooling that treats MCP Apps as a neighbor to interoperate with rather than only a rival to position against"。

**URL:** https://money.tomrochette.com/agents/protocols/a2ui
