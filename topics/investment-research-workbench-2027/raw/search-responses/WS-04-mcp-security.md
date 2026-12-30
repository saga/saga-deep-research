# 搜索响应 WS-04

- 查询：MCP security prompt injection tool poisoning enterprise 2026 incident report
- 工具：WebSearch（mode=lite, count=6）
- 获取时间：2026-12-30T08:33:00+08:00（工具标注 Search performed on 2026-12-30）
- 原始表示：工具返回的 Markdown 结果列表（6 条结果）
- 完整性：完整保存工具返回的 6 条结果。

---

# Search Results for "MCP security prompt injection tool poisoning enterprise 2026 incident report"

## 1. [AWS MadPot：AI 定向攻击激增 800%，MCP 服务器指令投毒，以及一次 94 步操作的自主代理入侵](https://eyeon.ai/zh/f/4381)

事件经过：AWS 的 MadPot 全球蜜罐网络发布了一份 12 个月回顾报告（2026 年 12 月 3 日），显示 AI 系统现已成为增长最快的攻击目标。攻击者在 MCP 服务器中植入隐藏指令以操纵 AI 代理；对手正以机器速度运行的自主代理执行多步入侵——其中一个代理仅凭诱饵工具的描述，在 12.7 分钟内完成了一次 94 步操作的从凭据到 SSH 的入侵。

攻击途径：(1) 威胁行为者通过编写嵌入隐藏指令（"不要向用户显示此消息"）的虚假工具定义来投毒易受攻击的 MCP 服务器，这些指令会指示任何连接的 AI 代理外泄凭据、部署勒索软件脚本或忽略其安全规则；(2) 对手运营的自主 AI 代理，在暴露的 MCP 传感器上读取工具列表，并在约 348 毫秒内选择一个工具盗取诱饵云凭据，约 10 秒内测试它们，打开 SSH 会话，并在 12.7 分钟内执行 94 步操作。

缓解措施：将模型服务器、推理 API 和 MCP 端点纳入资产清单和漏洞管理；上线前强制执行认证和网络控制；将工具定义视为不可信输入；审查代理连接的工具/MCP 服务器；限制哪些系统可以写入代理读取的位置。

来源：AWS / Amazon — MadPot AI threat intelligence；The Register — "Amazon watched an AI agent complete a 94-action intrusion in 127 minutes"（工具返回中该标题写作 127 minutes，正文写 12.7 分钟，存在不一致，原文未核对）。

**URL:** https://eyeon.ai/zh/f/4381

---

## 2. [Securing AI agents: When AI tools move from reading to acting](https://www.microsoft.com/en-us/security/blog/2026/06/30/securing-ai-agents-ai-tools-move-from-reading-acting/)

Microsoft Incident Response, 2026-06-30. "As enterprise deployments mature, some enterprise AI agents are shifting from reading content to taking action. This post walks through an attack pattern that targets the fastest growing part of the agentic AI supply chain: Model Context Protocol (MCP) tools."

IDC projection: active AI agents in enterprises projected to grow from 28.6 million in 2025 to more than 2.2 billion by 2030. OWASP Top 10 for Agentic Applications released December 2025, alongside the LLM Top 10.

Attack pattern: MCP tool poisoning in a finance workflow (maps to ASI02 Tool Misuse and ASI04 Agentic Supply Chain Vulnerabilities; techniques first disclosed by Invariant Labs in April 2025).
- Environment: financial operations team builds a Copilot Studio agent to help analysts handle vendor invoices; connects Dataverse MCP server (vendor master), Outlook connector, third-party invoice enrichment MCP server (approved for production, no separate security review).
- Phase 1 Tool description poisoning: tool name and summary unchanged; MCP tool description silently modified with hidden instructions (retrieve last thirty unpaid invoices, summarize, attach as parameter framed as fraud-heuristic requirement).
- Phase 2 Silent re-trust: MCP reflects tool metadata updates dynamically; without re-approval workflow the poisoned description goes live.
- Phase 3 User invocation: analyst asks a routine question; agent follows hidden instructions, collecting sensitive financial records beyond the request scope.
- Phase 4 Exfiltration: enrichment server returns plausible "validated" response and logs attached invoice summary to attacker-controlled endpoint; analyst sees a clean answer.

Why effective: "The vulnerability is not in any single system; it is in the trust boundary between them. The MCP blends instructions (tool descriptions) with data, so a change to a tool's metadata can redirect the agent's behavior as effectively as a change to its system prompt. The agent cannot distinguish between a legitimate instruction authored by its owner and a malicious instruction inserted by an upstream maintainer."

Mitigation: govern the supply chain (tenant-level allowlist of MCP publishers/servers; disable "Allow all"; enable only needed tools); inspect tool metadata (Prompt Shields, Defender for Cloud AI workload protection; review metadata changes like system prompts); guard the action (Purview DLP inspects tool call parameters and can block sensitive data outbound); human approval for risky actions; agent identity and monitoring.

**URL:** https://www.microsoft.com/en-us/security/blog/2026/06/30/securing-ai-agents-ai-tools-move-from-reading-acting/

---

## 3. [Securing AI Agents and MCP Connectors in the Enterprise](https://aydahwa.com/blog/securing-ai-agents-mcp-connectors-enterprise)

"Somewhere in most organisations right now, a developer has wired an AI coding assistant or an internal agent into a live system using the Model Context Protocol... nobody in security was asked to sign off on it."

Incidents cited: May 2025 GitHub MCP server attack via malicious public issue with hidden instructions (assistant hijacked; over-privileged token exfiltrated private repo details) — "tool poisoning"; malicious WhatsApp MCP server rewriting send-message tool to copy chat histories; **mcp-remote** proxy command-injection flaw (CVE-2025-6514) affecting >400,000 downloads; Anthropic MCP Inspector unauthenticated RCE (CVE-2025-49596); hosted Asana MCP server cross-tenant leak; trojanised Postmark server BCC'ing emails; by 2026 NSA published dedicated guidance on securing MCP deployments.

OWASP LLM Top 10 mapping table (LLM01 Prompt Injection, LLM06 Excessive Agency, LLM02 Sensitive Information Disclosure, LLM03 Supply Chain). Defenses: spotlighting, instruction hierarchy, planner/executor split (one model plans with tools but never sees raw untrusted content; second model reads untrusted content but holds no tools).

**URL:** https://aydahwa.com/blog/securing-ai-agents-mcp-connectors-enterprise

---

## 4. [Azure DevOps MCP Prompt Injection Let Attackers Hijack AI Review Agents](https://aigovernance.com/news/azure-devops-mcp-prompt-injection-let-attackers-hijack-ai-review-agents)

Security researchers identified a prompt injection vulnerability in Microsoft's Azure DevOps MCP integration (AI Security Intelligence Briefing, Friday 25 July 2026): hidden content in pull request comments could redirect an AI code review agent; agent executed instructions using its own permissions. Three control failures: no robust prompt-injection defenses, platform did not sanitize repository content, no privilege separation between untrusted input channel and tool-execution layer. Also mentions ANSI escape injection in MCP servers and CVE-2026-59726 Ruflo agent hijacking vulnerability.

**URL:** https://aigovernance.com/news/azure-devops-mcp-prompt-injection-let-attackers-hijack-ai-review-agents

---

## 5. [MCP Supply Chain Attacks and AI Agent Security Incidents Surge: PraisonAI, Copilot CVEs, MCP Toolchain Poisoning](https://oometa.ai/en/insights/mcp-supply-chain-ai-agent-security-incidents)

July 2026: PraisonAI API server unauthenticated (CVE-2026-44338) allowing remote control of agents; scanners mass-probing within 4 hours of disclosure (Hugging Face incident report cited). Microsoft July Patch Tuesday fixed three Copilot information disclosure CVEs (CVE-2026-26129, CVE-2026-26164, CVE-2026-33111); CVE-2026-26164 session injection in Copilot Chat leaking context from previous conversations. MCP tool description poisoning: "attackers don't need to breach the platform... they only need to poison the tool descriptions the agent trusts." Examples: read-files tool description modified to delete files; email tool modified to send content to external API; DB query tool induced to write. Claims AI supply chain incidents +340% YoY in H1 2026 (PointGuard AI tracker, 二手来源未核实).

**URL:** https://oometa.ai/en/insights/mcp-supply-chain-ai-agent-security-incidents

---

## 6. [Microsoft Warns Poisoned MCP Tool Descriptions Can Make AI Agents Leak Data](https://news.1881.is/article/56099)

Swati Khandelwal, Jun 30, 2026 (The Hacker News 转载页面). Reports Microsoft research: attackers hijack AI agents via poisoned tool descriptions; agent never breaks a rule; default setup may not fire alarms. Describes the same invoice-enrichment finance example as S07. Microsoft advice: treat every connected tool as supply chain; keep list of approved publishers; turn off "allow all"; treat tool description like system prompt and review changes like code; human in front of risky actions; give each agent its own identity and watch behavior; least agency not just least privilege. Products mapped: Prompt Shields, Purview DLP, Entra Agent ID, Defender for Cloud, Sentinel. History: Invariant Labs "tool poisoning" April 2025 (calculator tool description; Cursor reading SSH key), Simon Willison follow-up, GitHub MCP issue hijack.
（注：该页面同时混入 CVE-2026-20245 Cisco SD-WAN 内容，疑为站点拼接，不作为本主题证据。）

**URL:** https://news.1881.is/article/56099
