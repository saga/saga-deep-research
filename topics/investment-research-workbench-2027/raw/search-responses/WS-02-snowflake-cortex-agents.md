# 搜索响应 WS-02

- 查询：Snowflake Intelligence Cortex Agents 2026 semantic view agentic analytics
- 工具：WebSearch（mode=lite, count=6）
- 获取时间：2026-12-30T08:24:00+08:00（工具标注 Search performed on 2026-12-30）
- 原始表示：工具返回的 Markdown 结果列表（6 条结果）
- 完整性：完整保存工具返回的 6 条结果。

---

# Search Results for "Snowflake Intelligence Cortex Agents 2026 semantic view agentic analytics"

## 1. [Upgrade from Cortex Analyst to Cortex Agents](https://www.snowflake.com/en/developers/guides/migrate-cortex-analyst-to-cortex-agents)

Cortex Agents is Snowflake's next-generation API for conversational analytics. It builds on everything Cortex Analyst offers — text-to-SQL over semantic views — and adds agentic orchestration that delivers higher accuracy, self-correction, and a unified interface for structured data, unstructured data, and custom tools. "Your existing semantic views work as-is."

Capability comparison (Cortex Analyst vs Cortex Agents):
- Open-ended and complex questions: limited to single-shot SQL vs reasons through multi-step questions, breaks them into sub-tasks
- Ambiguous questions: returns suggestions, requires user to rephrase vs asks clarifying questions naturally
- SQL accuracy: high vs higher — agent can inspect results and self-correct errors
- Recovery from incorrect answers: user re-asks vs agent detects issues and retries with a different approach
- Charts and visualizations: not supported vs generates charts automatically when data benefits from it
- Unstructured data (RAG): not supported vs combines SQL answers with document search via Cortex Search

How Cortex Agents Works: Cortex Analyst is a single-purpose text-to-SQL endpoint; Cortex Agents wraps it in an orchestrator that can: reason about the question; generate SQL against the semantic view; execute SQL and inspect results; self-correct; combine tools (structured + document search).

Creating agents: Snowsight UI (AI & ML → Agents), SQL, or REST API. Add Cortex Analyst tool with a semantic view, choose warehouse, write description ("this directly impacts routing accuracy"). Multiple semantic views → add each as separate tool; agent routes by descriptions.

API changes: endpoint `/api/v2/cortex/analyst/message` → `/api/v2/databases/{db}/schemas/{schema}/agents/{name}:run`; semantic view specified at agent creation; agents stream by default; response returns tool_use and tool_results blocks; agents execute SQL and return results directly.

**URL:** https://www.snowflake.com/en/developers/guides/migrate-cortex-analyst-to-cortex-agents

---

## 2. [Build Agentic Analytics with Semantic Views](https://publish-p57963-e462109.adobeaemcloud.com/en/developers/guides/snowflake-semantic-view-agentic-analytics)

Hands-on lab: build business-friendly semantic views on top of enterprise data warehouses and enhance them with natural-language querying through Cortex Analyst; create intelligent agents using Snowflake Intelligence that answer cross-functional business questions by routing across Sales, Marketing, Finance, HR semantic views. Covers Semantic View Autopilot (SVA), Semantic SQL, Cortex Analyst, Streamlit visualizations and chat interfaces, cross-functional agents.

**URL:** https://publish-p57963-e462109.adobeaemcloud.com/en/developers/guides/snowflake-semantic-view-agentic-analytics

---

## 3. [Ontology-grounded Reasoning with Cortex Agents](https://snowflake.com/en/blog/engineering/ontology-grounded-cortex-agents)

Snowflake engineering blog: many industries maintain formal ontologies that add domain-specific reasoning beyond tables/columns/joins (hierarchy, synonymy, concepts). In financial services, FIBO provides a shared model for instruments, entities and regulatory classifications. Benchmark: 22 hard biomedical questions, each agent run 5 times; compared baseline semantic-view Cortex Agent vs knowledge graph / GraphRAG / terminology mappings. "These results are directional evidence... to measure incremental lift." Baseline uses semantic view + Cortex Analyst (NL to validated SQL).

**URL:** https://snowflake.com/en/blog/engineering/ontology-grounded-cortex-agents

---

## 4. [Build a Multi-Domain Operations Agent with Semantic Views and Cortex Agents](https://www.snowflake.com/en/developers/blog/operations-intelligence-agent-semantic-views)

Cortex Agents, Cortex Analyst, Cortex Search, Semantic View Autopilot and `SNOWFLAKE.CORTEX.DATA_AGENT_RUN` are generally available.

Design: one agent, three structured tools (semantic views) and two document tools (Cortex Search); agent routes questions to the right tool. "The semantic views hold the meaning. The agent doesn't know what a metric means, but it knows which tool to ask. Other clients can reuse the same semantic layer."

"The agent reports the results but doesn't analyze them. It doesn't diagnose the causes of the rejects or the downtime; that's up to the responsible staff."

Avoid averaging percentages in semantic view metrics; model snapshots with NON ADDITIVE BY. Testing: build expected answers, follow-ups and unsupported questions; inject errors for QA. Verified Query Repository of hand-written queries used to train Semantic View Autopilot.

**URL:** https://www.snowflake.com/en/developers/blog/operations-intelligence-agent-semantic-views

---

## 5. [Build Faster and Work Smarter with AI Agents and Apps Grounded in Data](https://snowflake.com/en/blog/ai-agents-governed-data-business-context)

Expedition 2026 announcements across three dimensions — Ground, Act, Compound:
- Ground: Cortex Sense (public preview soon) autobuilds context from existing schemas, metric definitions and business logic; Cortex Training (public preview) posttrains open-weight models on proprietary data; AI Data Package (public preview) with 60+ curated external data sets, semantic views and a ready-to-use Snowflake CoWork agent; Agentic Marketplace Discovery (public preview); Agents for Shared Data (public preview) automatically generates a Cortex Agent and semantic view for any data shared.
- Act: Snowflake CoCo coding agent can execute work autonomously across sessions, schedules and tools; CoCo Slackbot Integration (public preview); CoCo GitHub Integration (public preview); CoCo in Snowflake Mobile; Cortex Agent SDK (public preview) to embed CoCo's coding capabilities inside any application.
- Compound: share skills, profiles and memory across the organization.

Quotes: "A crucial reason agents didn't work well was a lack of proper data context" (a16z research, March 2026, as quoted by Snowflake). "Agents inherit existing permissions, row access policies and masking rules... Agent actions run under the user's or owner's Snowflake permissions and are auditable."

FAQ: What is App Runtime vs Streamlit in Snowflake? "Streamlit in Snowflake is Python-first and designed for data dashboards and visualizations, exploratory analytics and lightweight workflows. App Runtime is for full-stack web apps: advanced d..." (返回内容截断，原文见归档 S03)

**URL:** https://snowflake.com/en/blog/ai-agents-governed-data-business-context

---

## 6. [Modernizing Retail Banking Analytics: Conversational Intelligence for Credit and Loan Portfolios](https://publish-p57963-e462109.adobeaemcloud.com/en/developers/guides/retail-banking-credit-card-and-loan-analyst/)

Solution: retail banks use Snowflake Cortex Agents + semantic views for conversational analytics across Auto Loans and Credit Cards. Consumer Bank Agent orchestrates multiple analytical tools; Snowflake CoWork provides chat interface for business users; AISQL as translation layer. Architecture: User input → Agent orchestration (Cortex Analyst tool) → query generation → execution against governed semantic views → result delivered through chat interface.

**URL:** https://publish-p57963-e462109.adobeaemcloud.com/en/developers/guides/retail-banking-credit-card-and-loan-analyst/
