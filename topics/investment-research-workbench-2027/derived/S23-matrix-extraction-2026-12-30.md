# 派生文件：S23 扩展支持矩阵的核对用工具抽取（2026-12-30）

- 来源：S23，https://modelcontextprotocol.org/extensions/client-matrix
- 原因：`save-url --markdown` 归档的 S23 原文中，表格里的勾选符号（✓）在 HTML 转 Markdown 时丢失，单元格变为空白，无法直接核对"哪些客户端支持 MCP Apps"。
- 处理：本文件记录 2026-12-30 用 WebFetch 读取同一页面时返回的带标记文本（勾选记为 ✓，部分支持记为 Partial）。原文以 S23 为准，本文件只用于核对勾选。
- 页面说明原文："This list is maintained by the community. If you notice any inaccuracies or would like to add or update information, please submit a pull request."

## Host applications

| Client | MCP Apps | Client Credentials | Enterprise Auth | Skills | Tasks | Events |
|---|---|---|---|---|---|---|
| Claude (web) | ✓ | | | | | |
| Claude Desktop | ✓ | | | | | |
| Claude Code | | | | | | Poll, push |
| VS Code GitHub Copilot | ✓ | | | | | |
| Microsoft 365 Copilot | ✓ | | | | | |
| Goose | ✓ | | | | | |
| ChatGPT | ✓ | | | Partial | | Webhook |
| Cursor | ✓ | | | | | |
| Kiro | Partial | | | | | |
| Glean | ✓ | | | | | |
| OpenCode | | | | | | Push |
| Hermes Agent | | | | | | Webhook |
| OpenClaw | | | | | | Webhook |
| Paperclip | ✓ | | | | | |
| Cherry Studio | Partial | | | Partial | | |
| Docker Agent | | | | | | Push |

## Developer tools

| Client | MCP Apps |
|---|---|
| Postman | 空白 |
| MCPJam | 空白 |
| MCP Inspector | 空白 |
| mcpc MCP CLI | 空白 |

（工具抽取文本未逐格给出勾选，故此处只记录"未显示 MCP Apps 标记"；原文见 S23。）

## Frameworks and SDKs

| Client | MCP Apps | 其他 |
|---|---|---|
| MCP TypeScript SDK | Via ext-apps | |
| MCP Python SDK | 空白 | |
| MCP C# SDK | 空白 | |
| MCP Go SDK | 空白 | Client Credentials: Partial |
| MCP Rust SDK | 空白 | |
| MCP Ruby SDK | 空白 | |
| MCP Swift SDK | Partial | |
| MCP Java SDK | 空白 | |
| MCP PHP SDK | 空白 | |
| MCP Kotlin SDK | 空白 | |
| fast-agent | 空白 | Events: Poll, push |
| mcp-use | 空白 | Events: Poll, webhook |
| Eve | 空白 | Events: Webhook |
| Mastra | 空白 | |
| FastMCP | 空白 | |
| Microsoft Agent Framework | Partial | Tasks: Partial |
| Strands Agents | Partial | |

## Platforms and gateways

| Client | MCP Apps |
|---|---|
| Archestra.AI | ✓ |
| agentgateway | ✓ |
| ToolHive | ✓ |
| Kody | ✓（Events: Poll, webhook） |

## 核对结论（供报告引用）

- 支持 MCP Apps 的 Host 应用：Claude (web)、Claude Desktop、VS Code GitHub Copilot、Microsoft 365 Copilot、Goose、ChatGPT、Cursor、Glean、Paperclip。
- 部分支持：Kiro、Cherry Studio。
- Claude Code：MCP Apps 列为空，仅 Events 列标 "Poll, push"；Skills 与 Tasks 列在抽取文本中未标勾选（页面表格为空白）。
- 页面由社区维护，非厂商逐一确认。
