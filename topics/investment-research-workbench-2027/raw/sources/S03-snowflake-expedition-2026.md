# S03 Snowflake Expedition 2026 发布博客（WebFetch 抽取文本）

- 来源 URL：https://snowflake.com/en/blog/ai-agents-governed-data-business-context
- 标题：Build Faster, Work Smarter with AI Agents and Apps Grounded in Data | Snowflake
- 发布：Nov 3, 2026 / 9 min read, Product and Technology
- 获取方式：WebFetch（工具抽取正文，非原始 HTML）；此前 save-url 直取返回 HTTP 403
- 原始表示：工具抽取 Markdown；完整性：partial（工具抽取正文、FAQ；页面导航/图表/脚注未含）
- 性质：厂商陈述（Snowflake 官方博客）

## 正文要点（工具抽取原文摘录）

Only 11% of organizations have agents in production despite 38% piloting them, according to Deloitte's 2026 Tech Trends report. ... Teams build a compelling demo and deploy it against real data, only to have it confidently return the wrong revenue number or miss a policy constraint that a junior analyst would have caught.

The problem is a lack of context. Agents need to know which metric definition is authoritative, which data is current, what permissions each user holds and what happened in the last conversation.

At Expedition 2026, Snowflake is announcing capabilities across three dimensions:
- **Ground:** Connect agents to your governed data, metrics and business logic so they answer questions from authoritative definitions.
- **Act:** Allow agents to execute real work following each user's own permissions, in the tools teams already use, with clear auditability. Quickly and securely ship Snowflake apps on governed data.
- **Compound:** Share proven skills, profiles and memory across the organization.

### Ground
- **Snowflake Cortex Sense** (public preview soon) autobuilds context from existing schemas, metric definitions and business logic; works across own, shared and Marketplace data.
- **Analytical Search** (public preview): AI functions across document collections ("How many contracts contain a price escalation clause?").
- **Cortex Search** now enforces row access and masking policies on source tables (private preview).
- **Arctic Embed 3S** (GA soon): +3% English, +6% multilingual, +23% for structured tables and columns vs Arctic Embed L-v2.0.
- **Snowflake Cortex Training** (public preview): posttrain open-weight models (Qwen, DeepSeek, Mistral, Gemma) on proprietary data; "up to 61% lower cost than competing serverless offerings".
- **AI Data Package** (public preview): 60+ curated external data sets with semantic views and a ready-to-use Snowflake CoWork agent.
- **Agentic Marketplace Discovery** (public preview), **Agents for Shared Data** (public preview) auto-generates a Cortex Agent and semantic view for any data shared.

### Act
- Quote: "Capgemini's research found that **trust in fully autonomous AI agents dropped from 43% to 27% in a single year** amid concerns about data privacy, the 'AI black box' opacity and limited data readiness."
- **Snowflake CoCo** coding agent: **CoCo Automations** (GA in Snowsight and CLI; public preview in CoCo Desktop) turn recurring work into scheduled tasks; "Each run produces a transcript, operates within the creator's permissions and runs within preset quotas that cap what an agent can spend." **Skills and Plugin Catalog** account-wide. **CoCo mode** in Snowsight: full-screen workspace with shell, file system, Git, live preview. **Cloud Agents** (GA) isolated Snowflake-managed environment for long-running tasks; "Every session uses the creating user's Snowflake permissions, and restricted session scope (GA) lets administrators further limit what each agent can do." **CoCo Slackbot** (public preview soon), **CoCo GitHub** (public preview), **CoCo in Snowflake Mobile** (iOS GA; Android public preview). **Cortex Agent SDK** (public preview): "developers can embed CoCo's coding capabilities inside any application they ship."
- **Snowflake CoWork**: "the personal work agent for knowledge workers across an organization." **CoWork Profiles** (public preview) let admins configure which agents, skills, connectors and instructions each team sees. **Snowflake Dashboards** (public preview) "enable anyone on the team to talk to their dashboard through CoWork: summarize it, ask what drove a change or filter to a segment. Analysts build the dashboards by describing them to CoCo and sharing them with the correct roles. The data behind the dashboard stays in Snowflake, governed by existing row access and masking policies." Snowflake is "incorporating Mora's inventive approach to AI for BI into Snowflake's platform."
- "For needs beyond dashboards, such as custom exploration, advanced visualizations or multistep workflows, teams can create Streamlit in Snowflake apps or React and Next.js apps on Snowflake App Runtime with built-in conversational AI."
- CoWork: **Automations**; **User Memory** (GA) and **User Skills**; "**MCP connectors, code execution and document generation** (PDF, PPTX, DOCX, HTML) turn answers into shareable work products, and **HTML Reports** (public preview) enable teams to publish polished, governed reports directly from a CoWork conversation."
- **Snowflake Bots** (private preview soon): proactive, goal-driven agents for CoCo and CoWork; "brings you in only when a decision needs human input".
- Apps: Streamlit user-based sharing (GA); **embedding support (GA)** embeddable in portals and third-party tools such as Salesforce without a Snowflake login while preserving governed access; **CoWork Artifacts** (private preview); **Automatic MCP exposure (public preview): Every app turns into a set of agent-callable tools, invoking app data and actions directly.**
- **App Runtime**: "an end-to-end solution for going from prompt to deployed web app inside your Snowflake account. Describe your app idea to Snowflake CoCo and it can build and publish it inside your Snowflake account, with SSO, RBAC and audit logging already turned on." **Serverless compute** (public preview soon) scales to zero. **Workspaces integration** (public preview soon). With Cortex Agent SDK, app.yml v2, deployment targets and horizontal scaling, "a clear path from CoCo-generated prototype to production operations."
- Snowflake Native Apps: **App Runtime as a frontend** (public preview soon); **Snowflake Postgres** access (public preview soon).

### Compound
- **Skills and Plugins Sharing** (GA): share a skill as snow:// link or discoverable catalog; "Admins certify trusted versions, pin what agents use and track adoption."
- **Agent Profiles**, **Memory**, **Model Tiers** with automatic routing.

### FAQ（原文摘录）
- "How does Snowflake make AI agents more reliable?" — "Snowflake grounds agents in governed data through Cortex Sense... Agents inherit existing permissions, row access policies and masking rules... Agent actions run under the user's or owner's Snowflake permissions and are auditable."
- "How is App Runtime different from Streamlit in Snowflake?" — "Streamlit in Snowflake is Python-first and designed for data dashboards and visualizations, exploratory analytics and lightweight workflows. App Runtime is for full-stack web apps: advanced data exploration, complex workflows, and AI apps and agents that need custom UI and UX, specialized JavaScript libraries, tailored navigation or API endpoints. Both run inside your Snowflake account and inherit its governance framework."
- "Does Snowflake have an app development platform?" — Streamlit in Snowflake (internal Python data apps), App Runtime (full-stack apps with custom UIs), Native App framework (external-facing monetizable data products).
- Closing principle: "Agents should run on the same platform as the data they need, inherit governance that already exists and improve with use."

## 备注
- 文中引用的 Deloitte 11%/38% 与 Capgemini 43%→27% 为 Snowflake 转述的第三方数据，本轮未取得原报告，按"来源陈述（厂商转述）"处理。
