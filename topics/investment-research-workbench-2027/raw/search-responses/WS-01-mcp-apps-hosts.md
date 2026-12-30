# 搜索响应 WS-01

- 查询：MCP Apps specification hosts support Claude ChatGPT VS Code 2026
- 工具：WebSearch（mode=lite, count=8）
- 获取时间：2026-12-30T08:20:00+08:00（工具标注 Search performed on 2026-12-30）
- 原始表示：工具返回的 Markdown 结果列表（含 8 条结果，Provider 0）
- 完整性：完整保存工具返回的全部 8 条结果；第 1 条来自 blog.modelcontextprotocol.io 的 RSS 索引（含转义 HTML），按可读文本保存。

---

# Search Results for "MCP Apps specification hosts support Claude ChatGPT VS Code 2026"

## 1. [apps](https://blog.modelcontextprotocol.io/tags/apps/index.xml)

MCP Apps - Bringing UI Capabilities To MCP Clients https://blog.modelcontextprotocol.io/posts/2026-01-26-mcp-apps/ Mon, 26 Jan 2026 00:00:00 +0000

"Today, we're announcing that **MCP Apps are now live as an official MCP extension**. Tools can now return interactive UI components that render directly in the conversation: dashboards, forms, visualizations, multi-step workflows, and more." ... "clients like ChatGPT, Claude, Goose and Visual Studio Code have shipped support for this capability, with more clients coming soon."

What Are MCP Apps? MCP Apps let tools return rich, interactive interfaces instead of plain text. MCP Apps handles this through multiple layers:
- **Iframe sandboxing**: All UI content runs in sandboxed iframes with restricted permissions
- **Pre-declared templates**: Hosts can review HTML content before rendering
- **Auditable messages**: All UI-to-host communication goes through loggable JSON-RPC
- **User consent**: Hosts can require explicit approval for UI-initiated tool calls

"If something looks suspicious, hosts can block it before it ever renders."

"The projects proved that UI resources can and do fit naturally within the MCP ecosystem, with enterprises of all sizes adopting both the OpenAI and MCP-UI SDKs for production applications."

"MCP-UI isn't going anywhere. The SDKs support MCP Apps patterns, with the Client SDK as the recommended framework for Hosts looking to adopt MCP Apps."

Client Support: MCP Apps are supported in:
- **Claude** - available today both on web and desktop experiences
- **Goose** - available today
- **Visual Studio Code** - available in Visual Studio Code Insiders
- **ChatGPT** - starting this week

"For the first time, an MCP tool developer can ship an interactive experience that works across a broad range of widely-adopted clients without writing a single line of client-specific code."

Documentation: https://modelcontextprotocol.io/docs/extensions/apps ; Quickstart: https://apps.extensions.modelcontextprotocol.io/api/documents/Quickstart.html ; SDK: https://www.npmjs.com/package/@modelcontextprotocol/ext-apps ; Examples: https://github.com/modelcontextprotocol/ext-apps

"To ensure interoperability and establish consistent security and usage patterns across the ecosystem, Anthropic, OpenAI, and MCP-UI are collaborating to create an official MCP extension for interactive interfaces."

**URL:** https://blog.modelcontextprotocol.io/tags/apps/index.xml

---

## 2. [MCP Apps: Interactive AI Tools That Live Inside Your Chat Window](https://mcpapp-store.com/blog/mcp-apps-interactive-ai-tools)

MCP Apps are a special type of Model Context Protocol extension that returns **interactive HTML interfaces** instead of plain text. When an AI agent calls an MCP App, the response renders as a live UI component — a chart, a form, a configuration panel, a data table — directly inside the AI client's conversation.

The MCP host (Claude Desktop, VS Code Copilot, ChatGPT, Goose) renders the returned HTML inline.

Where MCP Apps Work — Currently supported by: Claude Desktop (Anthropic); VS Code Copilot (Microsoft); ChatGPT (OpenAI); Goose (Block); Any MCP-compatible host that implements the UI extension spec.

What You Can Build With MCP Apps — Data dashboards, configuration UIs, form wizards, real-time monitors, media viewers.

**URL:** https://mcpapp-store.com/blog/mcp-apps-interactive-ai-tools

---

## 3. [MCP Apps: Interactive UI Inside Claude and ChatGPT](https://fenbs.ai/blog/mcp-apps)

MCP Apps is the official MCP extension that lets a server show an interactive page inside the conversation. The server publishes an HTML page as a resource with a `ui://` address and the media type `text/html;profile=mcp-app`, and a tool points at that page in its metadata. When the model calls the tool, a host that supports the extension renders the page in a sandboxed iframe, hands it the tool's result, and lets it call the server's tools as the person clicks. The specification is stable, dated 2026-01-26, under the identifier `io.modelcontextprotocol/ui`. Claude on the web, desktop and mobile supports it, as do ChatGPT, VS Code, Cursor, Microsoft 365 Copilot, Goose and others.

How an MCP App works: two MCP primitives and a bridge — a tool whose definition carries `_meta.ui.resourceUri`, pointing at a `ui://` resource. The page does not speak MCP to your server itself. Every tool call it makes goes through the host, over the same connection and sign-in the conversation already uses, and any other network request it makes is limited to origins the server declared.

Status: an official, opt-in extension. MCP Apps went live on January 26, 2026 as the first official MCP extension. The specification, SEP-1865, is marked Stable at 2026-01-26, and its repository also carries a draft of the next revision. Extensions are not part of core conformance, and the extensions overview says they are always off until both sides opt in. Under the 2026-07-28 revision, a client advertises support in the capabilities it sends with each request, listing the media types it can render, and a server advertises it in its `server/discover` response. When only one side supports it, the tool falls back to behaving like any other tool, which is why every UI tool must still return a useful text result.

Which hosts support it:
- Claude (web, desktop, iOS, Android and Cowork). Anthropic calls these interactive connectors, marked with an Interactive badge in the directory. Help page: run in sandboxed iframes with strict Content Security Policies and use the permissions granted when connecting; Team and Enterprise owners can switch off interactive tool calls without disabling the connector.
- Claude Desktop with local servers: Claude asks before displaying an app; choose Allow, or Always allow.
- ChatGPT: OpenAI's guide to adding UI to an MCP server builds on the standard, with `_meta.ui.resourceUri` and `window.openai` extras (file uploads, checkout) only for what the standard does not cover.
- VS Code: Chat renders MCP Apps inline; support arrived January 2026, Insiders first.
- Cursor: MCP documentation lists MCP Apps, tools still work normally where UI is not supported.
- Others: community-maintained extension matrix lists Microsoft 365 Copilot, Goose, Postman, MCPJam, Archestra.AI and PostHog Code.
- Claude Code: "It is a terminal. Its MCP documentation treats UI resources as pages for a host application to render and leaves them out of `@` suggestions; rendering them is not documented. Codex and Gemini CLI do not document MCP Apps either."

The security model:
- Sandboxed iframe. The page cannot reach the host's DOM, cookies or storage, cannot navigate the host page, and can only send messages the host chooses to act on. Web hosts use a double iframe, with a sandbox proxy on a different origin from the host.
- Deny-by-default network access. With no declaration, the host's CSP blocks every outside connection. A resource lists the origins it needs in `_meta.ui.csp`: `connectDomains`, `resourceDomains`, `frameDomains`. The host may tighten this but must not allow anything undeclared.
- Declared permissions. Camera, microphone, geolocation and clipboard writes must be asked for in `_meta.ui.permissions`; the host decides whether to grant them.

MCP Apps and the ChatGPT Apps SDK: OpenAI's Apps SDK was one of the starting points for the standard, and ChatGPT now implements MCP Apps, keeping its older `openai/outputTemplate` field as an alias and `window.openai` for ChatGPT-only features.

**URL:** https://fenbs.ai/blog/mcp-apps

---

## 4. [MCP Apps: What They Are and How to Test Them](https://www.testmuai.com/blog/mcp-apps)

The MCP Apps specification became stable on **January 26, 2026**, under the extension identifier `io.modelcontextprotocol/ui`. It requires the resource URI to start with `ui://`, the MIME type to be `text/html;profile=mcp-app` and the content to be a valid HTML5 document. It also says tools "MUST return meaningful content array even when UI is available", because a host without MCP Apps support treats the tool as a standard text-only tool.

Which Hosts Support MCP Apps? The official Extension Support Matrix on modelcontextprotocol.io is the fullest public list, and it notes that it "is maintained by the community". Read on December 21, 2026, it ticks **nine host applications** for MCP Apps, marks two as partial and leaves five blank:
- Supported host apps: Claude (web), Claude Desktop, ChatGPT, VS Code GitHub Copilot, Microsoft 365 Copilot, Cursor, Goose, Glean, Paperclip
- Partial support: Kiro, Cherry Studio
- No support listed: Claude Code, OpenCode, Hermes Agent, OpenClaw, Docker Agent
- Developer tools: Postman, MCPJam, MCP Inspector

The MCP Apps overview page gives a shorter support list that leaves out ChatGPT and Cursor, so treat the matrix as the current record. For ChatGPT MCP apps, OpenAI confirms support in its ChatGPT UI documentation: "ChatGPT implements the open MCP Apps standard for UI returned by an MCP server."

For Claude MCP apps, the matrix ticks Claude on the web and Claude Desktop but not Claude Code. The Claude Code MCP docs describe UI resources as "pages for a host application to render rather than content for Claude to read" and keep them out of the `@` suggestions and the resource list, so plan for Claude Code users to work with the text your tool returns.

MCP Apps Spec Changes Since January 2026: The stable spec hasn't changed since its January 26 release... The MCP extensions overview says a Stable extension changes only with a new core protocol revision, and the core protocol has formally included extensions since version **2026-07-28**. The SDK, `@modelcontextprotocol/ext-apps`, tracks the draft. Its release notes show **2.2.0 on December 16** shipping view state, entrypoints and display modes the same day the draft added them. A view built on 2.2.0 can therefore ask for features a host on the stable spec doesn't have, so feature-detect the host's capabilities.

Examples: GitHub MCP Server turns on MCP Apps by default for `get_me`, `issue_write`, and create/update pull request forms. It omits the UI metadata for clients that don't advertise `io.modelcontextprotocol/ui` and is "Currently tested with VS Code".

Claude's MCP Apps troubleshooting guide documents: when a tool result passes about **150,000 characters** and Claude's code execution sandbox is active, Claude writes the result to the sandbox filesystem, and the app receives a pointer to that file instead of its structured content, "so it never hydrates".

PR #897 (merged December 10, 2026): the PDF viewer's fullscreen toolbar ended up under the header that mobile hosts draw over a fullscreen view, because the viewer stored the covered height the host reported as `safeAreaInsets.top` and no CSS had read it since an earlier change.

**URL:** https://www.testmuai.com/blog/mcp-apps

---

## 5. [MCP Apps](https://agentsurface.dev/docs/agentic-ui/mcp-apps)

MCP Apps is the first official MCP extension (SEP-1865, extension id `io.modelcontextprotocol/ui`), Stable at version `2026-01-26`. It merges the earlier MCP-UI and OpenAI Apps SDK lineages into one standard (OpenAI's Apps SDK documentation now lives under "Plugins" at developers.openai.com/plugins); the reference SDK (`@modelcontextprotocol/ext-apps` on npm) is at v2.2.0 (2026-12-16). Per the official client support matrix, supporting clients are Claude (web), Claude Desktop, VS Code GitHub Copilot, Microsoft 365 Copilot, Goose, ChatGPT, Cursor, Glean and Paperclip, with partial support in Kiro and Cherry Studio. Claude Code and OpenCode aren't marked as supporting it (read 2026-12-23) — and OpenAI directs new ChatGPT apps to the MCP Apps standard keys rather than a proprietary surface.

This page tracks the MCP Apps extension against the current `2026-07-28` MCP specification. Pin to the Stable `2026-01-26` MCP Apps extension, negotiate it explicitly, provide a text and structured-data fallback, and recheck the client matrix before release.

ChatGPT has shipped MCP Apps support since 2026-02-22, and OpenAI directs new apps to the standard MCP Apps keys with a bridge over the older `window.openai` surface. One proprietary key is still in circulation: `_meta["openai/visibility"]` was deprecated on 2026-07-21 in favor of the standard `_meta.ui.visibility`.

New in the Draft: Version 2.2.0 adds three features that exist in the SDK and the draft specification only. Treat each as an enhancement, because the release doesn't say which hosts support them: saved view state (`ui/set-view-state`), entrypoints (`_meta.ui.entrypoints`), display modes on the resource (`availableDisplayModes`, `preferredDisplayMode`).

Security Model: An MCP App is untrusted UI from a third-party server running inside a trusted client. Two boundaries: sandboxed rendering; declared CSP and public view origin. `_meta.ui.domain` gives the view a stable sandbox origin; exact origin format is host-dependent. The host fetches the view's HTML through MCP `resources/read` over its authenticated MCP connection.

Failure Modes:
- Assuming universal support: client support varies across the matrix. Always include text content the client can fall back to.
- No graceful degradation: every MCP App must carry a text representation of the same result.
- UI as the source of truth: the UI is untrusted input; validate its events like any other tool arguments.

**URL:** https://agentsurface.dev/docs/agentic-ui/mcp-apps

---

## 6. [MCP Apps: How Interactive UI in MCP Works (2026 Guide)](https://mcp.so/blog/mcp-apps-guide)

MCP Apps (SEP-1865, stable spec 2026-01-26) is the official Model Context Protocol extension for interactive UI. A tool links to a bundled HTML ui:// resource (MIME text/html;profile=mcp-app) via `_meta.ui.resourceUri`; compatible hosts—Claude, ChatGPT, VS Code, and Goose—render it inside a sandboxed iframe with default-deny CSP and bidirectional JSON-RPC messaging, while still returning plain text for non-UI clients.

- Wire contract: Register both the tool (with `_meta.ui.resourceUri`) and a `ui://` resource using RESOURCE_MIME_TYPE (text/html;profile=mcp-app) via `@modelcontextprotocol/ext-apps` v2.x; bundle the View as a single HTML file (e.g. Vite + vite-plugin-singlefile).
- Security boundary: Every View runs inside a sandboxed iframe with connect-src none by default; external fetch/WebSocket or asset origins must be allowlisted explicitly in ui.csp (connectDomains, resourceDomains, frameDomains, baseUriDomains).
- Standard vs legacy choice: Build new cross-host UIs on MCP Apps (ui.resourceUri + App class) rather than ChatGPT-only aliases; feature-detect window.openai extras only when targeting ChatGPT-specific flows like requestCheckout or requestModal.

Verified MCP Apps Host Support Compared (Dec 2026):
- Claude (Web & Desktop): Local stdio (Desktop) & Remote HTTP; SEP-1865 since Jan 2026 launch; prompts user approval (Allow / Always allow); remote ui.domain requires hashed *.claudemcpcontent.com. Best for interactive dashboards, maps, approval-gated workflows.
- ChatGPT (Custom MCP): Remote HTTPS only; fully compatible with MCP Apps spec since 2026-02-22; no local stdio; treat ui:// URI as a cache key on breaking UI deploys; optional window.openai extras.
- VS Code (Copilot Agent): Local stdio & Remote HTTP; native MCP Apps support (announced Jan 2026); display modes (inline / fullscreen / pip) vary by host; keep text fallback complete.
- Goose & MCP-UI / Custom Hosts: official Goose launch host + @mcp-ui/client AppRenderer & ext-apps/app-bridge; custom hosts must enforce iframe sandboxing, default-deny CSP, and JSON-RPC handshake.

Status at a Glance (October 2026): Spec SEP-1865 "MCP Apps: Interactive User Interfaces for MCP", Extensions track; Status Stable, version 2026-01-26. A draft version is in development. Announced January 26, 2026, as the first official MCP extension. Repo modelcontextprotocol/ext-apps. SDK @modelcontextprotocol/ext-apps (subpaths /server, /react, /app-bridge), v2.x. The SEP was first published on November 21, 2025. Its authors include the creators of MCP-UI and people from Anthropic and OpenAI.

The security model: Everything runs in a sandboxed iframe, and the CSP denies by default. If a resource declares no ui.csp, the spec makes the host use connect-src 'none', so the UI can't call any external API. To allow external origins you list them in connectDomains, resourceDomains, frameDomains and baseUriDomains. Hosts can make these rules stricter but must never allow a domain you didn't declare. The launch post adds that all UI-to-host messages are auditable JSON-RPC, and that hosts can ask the user to approve tool calls the UI starts.

**URL:** https://mcp.so/blog/mcp-apps-guide

---

## 7. [MCP Apps vs OpenAI Apps SDK: AI App Standards 2026](https://mcp.directory/blog/mcp-apps-standard-vs-openai-apps-sdk-2026)

TL;DR: If you need reach across every modern AI client — Claude, ChatGPT, Goose, VS Code Insiders, Copilot Studio, and the long tail — build to MCP Apps. It's the open Linux-Foundation-governed standard, the one every serious host implements.

Why UI-in-chat became a fight: By November 2025, the MCP steering group merged the two design lineages into SEP-1865 — the proposal that became the official MCP Apps spec, ratified as the dated specification `2026-01-26`. The launch post said: "MCP-UI and the OpenAI Apps SDK pioneered the patterns that MCP Apps now standardizes. We were excited to partner with both OpenAI and MCP-UI to create a shared open standard."

Side-by-side matrix:
| Dimension | MCP Apps standard | OpenAI Apps SDK |
| Governance | Linux Foundation (LF Projects, LLC); SEP process; multi-vendor steering committee | OpenAI (single-vendor); roadmap controlled internally |
| License model | Open spec, no royalties; reference impls under MIT/Apache-2 | SDK is OpenAI-published; standard fields underneath are open |
| Distribution | Install URL / MCP config — no centralised store | ChatGPT app store (approval-gated; self-serve publishing 'coming soon') |
| Hosts that support it (May 2026) | Claude (web + desktop), ChatGPT, Goose, VS Code Insiders, Copilot Studio, Cursor (partial), others | ChatGPT only (and Codex for plugin auto-creation) |
| Iframe + bridge architecture | Standard: sandboxed iframe, ui/* JSON-RPC over postMessage | Identical |
| UI declaration field | `_meta.ui.resourceUri` pointing at ui:// resource | `_meta.ui.resourceUri` (alias: `_meta['openai/outputTemplate']`) |
| Payments / checkout | Not in the spec; bring your own (Stripe etc.) | window.openai.requestCheckout() — OpenAI commerce rails |
| File pickers / modals | Standard ui/* methods; no host-modal primitive | window.openai.selectFiles, uploadFile, getFileDownloadUrl, requestModal |
| Security model | Host MUST sandbox iframe + enforce CSP from _meta.ui.csp | Same — sits on the open security model |
| When to choose | You want reach across clients, no vendor lock | You want ChatGPT store distribution + commerce |

Three takeaways: the protocol surface is identical; distribution is where the two diverge most; payments are a real spec gap.

**URL:** https://mcp.directory/blog/mcp-apps-standard-vs-openai-apps-sdk-2026

---

## 8. [MCP Apps: Putting Your Product Inside ChatGPT, Claude, and Copilot](https://www.antlr-interactive.com/blog/mcp-apps)

MCP Apps is the official extension to the Model Context Protocol that lets an MCP server show its own interactive screen — a chart, a form, or a draft to approve — inside an AI assistant's conversation. It's been live since January 26, 2026, and ChatGPT, Claude, Microsoft 365 Copilot, and VS Code all support it.

The MCP Apps specification, stable since January 26, 2026, names the extension io.modelcontextprotocol/ui. Hosts that don't support the extension skip it. The tool still runs and returns text.

MCP Apps began as SEP-1865, a proposal published in November 2025 by MCP core maintainers at OpenAI and Anthropic and the creators of MCP-UI. The July 2026 spec release made it part of a formal extensions framework. As of October 16, 2026, the community-maintained client matrix lists support in Claude on the web and desktop, GitHub Copilot in VS Code, Microsoft 365 Copilot, Goose, Postman, MCPJam, ChatGPT, Cursor, Archestra.AI, and PostHog Code. Anthropic's announcement adds Claude's mobile apps and Cowork.

MCP Apps and the OpenAI Apps SDK: OpenAI introduced apps in ChatGPT and the Apps SDK on October 6, 2025, with Booking.com, Canva, Coursera, Expedia, Figma, Spotify, and Zillow as launch partners. In November, OpenAI's MCP maintainers co-wrote the MCP Apps proposal. OpenAI's documentation now sends developers to the standard. window.openai is now for what the standard doesn't cover: Instant Checkout, ChatGPT's file handling, host-controlled modals, and saved widget state.

The names changed: ChatGPT's release notes for July 9, 2026 say OpenAI is "replacing the App Directory with the Plugin Directory," and that existing app connections are unaffected. A plugin can package skills, an MCP server, or both, and ChatGPT and Codex share one directory.

Start with the tools, and add a screen where someone has to decide: OpenAI's plugin docs say "Custom UI is not required for an MCP server" and suggest a screen when people "need to inspect, compare, edit, confirm, or navigate structured information." OpenAI's UI guidelines rule out "deep navigation or multiple views within a card," and Anthropic's design guidelines put drill-ins, breadcrumbs, and multiple views on their list of patterns to avoid.

What the model sees and what only your screen sees: OpenAI's plugin guidelines bar card data covered by PCI DSS, protected health information, government identifiers such as Social Security numbers, and credentials like passwords, API keys, and one-time codes. A server can't request the full conversation history, can't reconstruct the chat log, and can't ask for a precise location. Anthropic's review criteria add that a connector can't query Claude's memory, chat history, conversation summaries, or user files.

What the user confirms in each host:
- ChatGPT: Any tool without readOnlyHint counts as a write and asks first; approval can be remembered for one conversation.
- Claude: Destructive tools always ask; read-only tools can run without asking; outside links ask unless allowlisted.
- Microsoft 365 Copilot: readOnlyHint is supported and destructiveHint isn't; Agent Store rules require confirmation for consequential actions.

What builders run into: A blank screen — if a page declares no content security policy, the spec's default stops it from calling any server, and hosts must block any domain it didn't declare.

**URL:** https://www.antlr-interactive.com/blog/mcp-apps
