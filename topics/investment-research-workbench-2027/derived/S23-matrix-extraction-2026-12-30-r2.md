# S23 扩展支持矩阵 HTML 重新解析（run 2026-12-30-r2）

- 来源原始 HTML：`raw/sources/S23-mcp-client-matrix-2026-12-30-r2.html`（curl 经 `127.0.0.1:10809` 直接落盘的原始字节，保留内联 SVG 勾选图标）。
- 解析规则：提取每个 `<td>`/`<th>` 文本，若含 `check.svg` 则记为「✓」，空单元格记为空白；表格行列与页面一致。

## 表 0（7 行）

| Extension | Identifier | Description |
|---|---|---|
| MCP Apps | io.modelcontextprotocol/ui | Interactive HTML interfaces rendered inline in the conversation |
| OAuth Client Credentials | io.modelcontextprotocol/oauth-client-credentials | Machine-to-machine auth without interactive user login |
| Enterprise-Managed Authorization | io.modelcontextprotocol/enterprise-managed-authorization | Centralized access control via enterprise IdP |
| Skills over MCP | io.modelcontextprotocol/skills | Discover skills and read their instructions and supporting files |
| Tasks | io.modelcontextprotocol/tasks | Asynchronous task execution for long-running operations |
| Events | io.modelcontextprotocol/events | Subscribe to upstream events and receive them by poll, push or webhook |

## 表 1（17 行）

| Client | MCP Apps | Client Credentials | Enterprise Auth | Skills | Tasks | Events |
|---|---|---|---|---|---|---|
| Claude (web) | ✓ |  |  | ✓ | ✓ |  |
| Claude Desktop | ✓ |  |  |  |  |  |
| Claude Code |  |  |  | ✓ | ✓ | Poll, push |
| VS Code GitHub Copilot | ✓ |  |  | ✓ |  |  |
| Microsoft 365 Copilot | ✓ |  |  |  |  |  |
| Goose | ✓ |  |  |  |  |  |
| ChatGPT | ✓ |  |  | Partial |  | Webhook |
| Cursor | ✓ |  |  |  |  |  |
| Kiro | Partial | ✓ | ✓ | ✓ | ✓ |  |
| Glean | ✓ |  | ✓ | ✓ | ✓ |  |
| OpenCode |  |  |  | ✓ |  | Push |
| Hermes Agent |  |  |  |  |  | Webhook |
| OpenClaw |  |  |  |  |  | Webhook |
| Paperclip | ✓ | ✓ |  | ✓ | ✓ |  |
| Cherry Studio | Partial |  |  | Partial |  |  |
| Docker Agent |  |  |  | ✓ | ✓ | Push |

## 表 2（5 行）

| Client | MCP Apps | Client Credentials | Enterprise Auth | Skills | Tasks | Events |
|---|---|---|---|---|---|---|
| Postman | ✓ |  |  |  |  | ✓ |
| MCPJam | ✓ |  |  | ✓ | ✓ | ✓ |
| MCP Inspector | ✓ |  | ✓ | ✓ | ✓ | ✓ |
| mcpc MCP CLI |  | ✓ | ✓ | ✓ |  |  |

## 表 3（18 行）

| Client | MCP Apps | Client Credentials | Enterprise Auth | Skills | Tasks | Events |
|---|---|---|---|---|---|---|
| MCP TypeScript SDK | Via ext-apps | ✓ | ✓ | ✓ | ✓ | ✓ |
| MCP Python SDK |  | ✓ | ✓ | ✓ |  |  |
| MCP C# SDK |  |  | ✓ | ✓ | ✓ |  |
| MCP Go SDK |  | Partial | ✓ |  |  |  |
| MCP Rust SDK |  | ✓ | ✓ | ✓ | ✓ |  |
| MCP Ruby SDK |  | ✓ | ✓ | ✓ | ✓ |  |
| MCP Swift SDK | Partial | ✓ | ✓ | ✓ | ✓ |  |
| MCP Java SDK |  |  |  |  |  |  |
| MCP PHP SDK |  | ✓ | ✓ |  |  |  |
| MCP Kotlin SDK |  |  |  |  |  |  |
| fast-agent |  |  |  | ✓ | ✓ | Poll, push |
| mcp-use | ✓ |  |  | ✓ |  | Poll, webhook |
| Eve |  |  |  |  |  | Webhook |
| Mastra | ✓ |  |  | ✓ | ✓ | ✓ |
| FastMCP |  |  |  | ✓ | ✓ | ✓ |
| Microsoft Agent Framework |  |  |  | Partial | Partial |  |
| Strands Agents |  | Partial |  |  | ✓ |  |

## 表 4（5 行）

| Client | MCP Apps | Client Credentials | Enterprise Auth | Skills | Tasks | Events |
|---|---|---|---|---|---|---|
| Archestra.AI | ✓ |  | ✓ | ✓ |  |  |
| agentgateway | ✓ |  | ✓ | ✓ | ✓ |  |
| ToolHive |  |  |  | ✓ |  |  |
| Kody |  |  |  |  | ✓ | Poll, webhook |
