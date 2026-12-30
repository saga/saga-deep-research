# Search results for "MCP Apps Claude Code support"

## Messages that Claude accepts

Source: https://claude.com/docs/connectors/building/mcp-apps/send-messages#messages-that-claude-accepts
Path: /connectors/building/mcp-apps/send-messages
Score: 0.7394

#### Messages that Claude accepts

If you break a length or character rule, Claude can refuse the message.

* **Content**: send `text` blocks that aren't blank. Claude refuses a blank message, and can refuse a message that contains any other kind of block.
* **Length**: send at most 8,000 characters, counted across all blocks, plus one for each block after the first
* **Invisible characters**: leave out invisible characters, such as soft hyphens and zero-width spaces, unless Claude recognizes them as part of an emoji or a writing system. Persian, Hindi, and Thai are examples of such writing systems.
* **Line breaks**: use at most three consecutive line breaks
* **Spaces and tabs**: use at most 64 consecutive spaces or tabs
* **Pace**: send a message when the user acts, not on a timer, and don't retry in code.
  * If you send messages quickly one after another, Claude can refuse them.
  * After the user declines a message, Claude can refuse later messages for a short time.

## MCP Apps in Code sessions

Source: https://claude.com/docs/third-party/claude-desktop/managed-mcp-servers#mcp-apps-in-code-sessions
Path: /third-party/claude-desktop/managed-mcp-servers
Score: 0.6492

##### MCP Apps in Code sessions

In a Code session on the device or in WSL, an MCP server that Claude Code connects itself can also return an MCP App. Claude Desktop shows that widget in a frame that the app serves itself, not on `*.claudemcpcontent.com`. The widget can't call tools. Requires Claude Desktop 19.9903.0 or later.

* **Network access**: the widget can load only from public websites that it names and that [`allowedEgressHosts`](/third-party/claude-desktop/web-tools#how-the-egress-allowlist-applies-in-code-sessions) allows, so a widget that needs any other host can stay blank.
* **With `allowedEgressHosts` unset**: the widget loads from no website where [the unset key turns on the sandbox](/third-party/claude-desktop/web-tools#unset-allowlist-in-code-sessions). On a device with only the local configuration file, the widget loads from every public website that it names.
* **With `disableNonessentialServices` set to `true`**: the conversation shows the plain tool result
* **Availability**: Code sessions on an SSH host don't show these widgets. In an organization managed from the [Enterprise Admin Console](/third-party/claude-desktop/admin-console), Claude Desktop doesn't show them if the organization is [HIPAA-ready](https://support.claude.com/en/articles/13296973-hipaa-ready-enterprise-plans).

## Allow the host font origin in your CSP

Source: https://claude.com/docs/connectors/building/mcp-apps/transparent-theming#allow-the-host-font-origin-in-your-csp
Path: /connectors/building/mcp-apps/transparent-theming
Score: 0.5944

##### Allow the host font origin in your CSP

For `applyHostFonts` to load the `@font-face` files, your resource's [`_meta.ui.csp`](https://modelcontextprotocol.github.io/ext-apps/api/interfaces/app.McpUiResourceMeta.html#csp) allowlist must include `https://assets.claude.ai` in [`resourceDomains`](https://modelcontextprotocol.github.io/ext-apps/api/interfaces/app.McpUiResourceCsp.html#resourcedomains), as the [`registerAppResource` snippet](#request-a-borderless-frame) shows. `resourceDomains` also adds the listed origins to `script-src` and `style-src`, so keep it to origins you trust to serve executable code. Prefer bundling third-party fonts into your widget rather than allowlisting public CDNs.

## Troubleshoot app tools

Source: https://claude.com/docs/connectors/building/mcp-apps/app-tools#troubleshoot-app-tools
Path: /connectors/building/mcp-apps/app-tools
Score: 0.4621

#### Troubleshoot app tools

To see the messages between your view and Claude, [open developer tools](/connectors/building/mcp-apps/troubleshooting#open-developer-tools). The SDK logs these protocol messages with `console.debug`, so in Chrome you see them at the **Verbose** level.

## Confirm that Claude lists your app

Source: https://claude.com/docs/connectors/building/mcp-apps/entry-points#confirm-that-claude-lists-your-app
Path: /connectors/building/mcp-apps/entry-points
Score: 0.3352

##### Confirm that Claude lists your app

To test the mark, follow these steps:

1. [Refresh the tools list](#refresh-the-tools-list-after-you-change-an-entry-point) for your connector
2. Open the [**Artifacts**](https://claude.ai/artifacts) page in Claude on the web

A listed app appears as its own tile, or in the page's **New** menu. If you mark many tools on one connector, some of its apps may not get a tile, even if they meet every condition.

If your app isn't listed, check the [conditions for showing an app](#conditions-for-showing-an-app-on-the-artifacts-page).

## Build with an AI coding agent

Source: https://claude.com/docs/connectors/building/mcp-apps/getting-started#build-with-an-ai-coding-agent
Path: /connectors/building/mcp-apps/getting-started
Score: 0.8245

##### Build with an AI coding agent

If you use an AI coding agent, the [MCP Apps skills](https://github.com/modelcontextprotocol/ext-apps/tree/main/plugins/mcp-apps) guide it through MCP App development. They work in any agent that supports the [Agent Skills](https://agentskills.io) standard, including Claude Code.

In Claude Code, install the MCP Apps skills plugin with these commands:

```text theme={null}
/plugin marketplace add modelcontextprotocol/ext-apps
/plugin install mcp-apps@mcp-apps
```

Once the MCP Apps skills plugin is installed, ask your agent to "Create an MCP App" or "Add a UI to my MCP tool".

## In a channel

Source: https://claude.com/docs/claude-tag/concepts/for-claude-code-users#in-a-channel
Path: /claude-tag/concepts/for-claude-code-users
Score: 0.8133

##### In a channel

In a channel, Claude acts with credentials of its own, service accounts that [an admin provisions](/claude-tag/concepts/agent-identity#channel-sessions). A pull request comes from the Claude GitHub App rather than from you, and a query against a connected service runs with the channel's credentials no matter who asked. For your own requests, Claude can also [use the connectors on your claude.ai account](/claude-tag/concepts/personal-connectors) in the channel, after you allow it.

## Where Claude shows elicitation requests

Source: https://claude.com/docs/connectors/building/elicitation#where-claude-shows-elicitation-requests
Path: /connectors/building/elicitation
Score: 0.7663

#### Where Claude shows elicitation requests

On specification version 2026-07-28, Claude shows forms and links from a remote MCP server in these places:

* Chat conversations in claude.ai on the web and in the Claude desktop and mobile apps, when the call [declares `elicitation`](#check-what-each-call-declares)
* Interactive Claude Code sessions in the terminal and local sessions in the Code tab of the Claude desktop app, for servers [added to Claude Code directly](https://code.claude.com/docs/en/mcp#installing-mcp-servers)
* Local sessions in the Code tab of the Claude desktop app, for servers added to Claude as connectors, when the call declares `elicitation`
* The [Claude Code extension for VS Code](https://code.claude.com/docs/en/vs-code), version 2.1.346 or later&#x20;
* [Claude Code on the web](https://code.claude.com/docs/en/claude-code-on-the-web) at claude.ai/code, for the person who owns the cloud session and has it open
* Cloud sessions in the Code tab of the Claude mobile apps, for the person who owns the session and has it open, if the session runs on infrastructure that Anthropic manages. Don't expect `accept` there for a form with a `date`, `date-time`, or multi-select field. Plan for `decline`, `cancel`, or no second call. The [form and time limits for Claude Code on the web](#elicitation-requests-in-claude-code-on-the-web) apply there too. In the Android app, a cloud session doesn't always show a form or link, so test your request at claude.ai/code
* Threads in [Claude Code projects](https://code.claude.com/docs/en/claude-projects) on the web and in the Claude desktop app, for the person who owns the project and has the thread open, if the thread runs on infrastructure that Anthropic manages. The [form and time limits for Claude Code on the web](#elicitation-requests-in-claude-code-on-the-web) apply there too

Older versions of the mobile apps don't always show a request, so update the app before you test there.

Don't expect these requests in Cowork where it's separate from chat. In non-interactive mode (`claude -p`) and in scheduled or unattended runs, nobody is there to answer. For cloud sessions in the desktop app's Code tab, see [Answer an elicitation request in a cloud session](https://code.claude.com/docs/en/mcp#answer-an-elicitation-request-in-a-cloud-session).

Claude can't always show a request. Your server then sees one of these:

* No `elicitation` capability on the call
* `cancel` or `decline` at once
* `cancel` when the tool call times out
* No second call

Claude can also cancel a request without showing it when earlier requests went unanswered while Claude answered the same message from the person.

After `cancel`, return an ordinary result that says the request wasn't answered, so that Claude can tell the person.

## Claude Desktop

Source: https://claude.com/docs/connectors/building/mcp-apps/troubleshooting#claude-desktop
Path: /connectors/building/mcp-apps/troubleshooting
Score: 0.746

##### Claude Desktop

Claude Desktop's Developer Tools can help you debug MCP Apps. To use them:

<Steps>
  <Step title="Enable Developer Mode">
    Open **Help > Troubleshooting** and click **Enable Developer Mode**. A new **Developer** menu appears in the menu bar.
  </Step>

  <Step title="Open Developer Tools">
    Open Developer Tools by pressing `Cmd+Option+I` on Mac or `Ctrl+Shift+I` on Windows.
  </Step>

  <Step title="Find your app's iframe">
    Inspect the tool call element and look for an iframe nested inside another iframe. Your app is loaded as the content of the inner iframe.
  </Step>
</Steps>

<Tip>From the **Developer** menu, select **Reload MCP Configuration** after editing your `claude_desktop_config.json` to apply changes without restarting.</Tip>

## Choose how users authenticate

Source: https://claude.com/docs/connectors/building/index#choose-how-users-authenticate
Path: /connectors/building/index
Score: 0.7346

##### Choose how users authenticate

Decide on authentication before you write tool code. Claude's OAuth client differs from the generic MCP specification in a few places.

Your server can let Claude in with OAuth 2.0, where each user signs in with their own account; with a static credential that Claude sends as a request header on every call; or with no authentication at all. [Supported authentication types](/connectors/building/authentication#supported-authentication-types) lists each type and which ones you contact Anthropic to use.

If you use OAuth, check these parts of your setup against Claude's client:

* **Specification version**: Claude follows the [2025-03-26](https://modelcontextprotocol.io/specification/2025-03-26/basic/authorization), [2025-06-18](https://modelcontextprotocol.io/specification/2025-06-18/basic/authorization), and [2025-11-25](https://modelcontextprotocol.io/specification/2025-11-25/basic/authorization) authorization specifications
* **Client registration**: Claude can register itself with your authorization server through Dynamic Client Registration (DCR). If your server doesn't support DCR, [Register Claude as an OAuth client](/connectors/building/authentication#register-claude-as-an-oauth-client) lists the other ways to give Claude a client identity
* **Redirect URI**: allow `https://claude.ai/api/mcp/auth_callback` for the hosted surfaces and a loopback redirect for Claude Code, as [Callback URLs](/connectors/building/authentication#callback-urls) describes
* **Token refresh**: Claude refreshes access tokens when they expire. [Token refresh](/connectors/building/authentication#token-refresh) has the requirements for your token endpoint

If you need one of these related flows, follow its page:

* **[Lazy authentication](/connectors/building/lazy-authentication)**: if some of your tools work without the user's account, people can use those right away and sign in only when Claude reaches a tool that needs it
* **[Enterprise Managed Auth](/connectors/building/enterprise-managed-auth)**: support auto-connect, so an organization can connect its users without a consent screen
