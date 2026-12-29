Source: https://claude.com/docs/connectors/building/mcp-apps/troubleshooting

## Documentation Index

Fetch the complete documentation index at: [/docs/llms.txt](/docs/llms.txt)

Use this file to discover all available pages before exploring further.

[Skip to main content](#content-area)

Assistant

Responses are generated using AI and may contain mistakes.

[Claude.ai Documentation home page ![light logo](assets/mcp-apps-troubleshooting/image-01.svg) ![dark logo](assets/mcp-apps-troubleshooting/image-02.svg)](/docs)

Search...

⌘KAsk Assistant⌘I

- [Support](https://support.anthropic.com)

- [Go to Claude](https://claude.ai)

- [Go to Claude](https://claude.ai)

Search...

Navigation

Add interactive UI with MCP Apps

Troubleshoot MCP Apps

[Welcome](/docs)[Customize](/docs/extend/overview)[Build](/docs/build/overview)[Cowork](/docs/cowork/overview)[Claude Tag](/docs/claude-tag/overview)[M365](/docs/office-agents/overview)[Science in Claude](/docs/claude-science-in-claude/overview)[Science desktop app](/docs/claude-science/overview)[Third-party platforms](/docs/third-party/claude-desktop/overview)[Government](/docs/government/overview)

###

- [Overview](/docs/build/overview)

- [What to include in your plugin](/docs/connectors/building/what-to-build)

### Build a plugin

- [Quickstart](/docs/plugins/quickstart)

- [Plugin structure and testing](/docs/plugins/build)

- [Plugin support by app](/docs/plugins/platform-support)

### Build an MCP server

- [Overview](/docs/connectors/building)

- [Build your first MCP server](/docs/connectors/building/quickstart)

- Authentication

- [Elicitation](/docs/connectors/building/elicitation)

- [Test your server](/docs/connectors/building/testing)

- [File uploads and downloads](/docs/connectors/building/files)

- [Troubleshooting](/docs/connectors/building/troubleshooting)

- [Skills over MCP](/docs/connectors/building/skills)

- [Package a local server for the desktop app](/docs/connectors/building/mcpb)

- [How MCP works](/docs/connectors/building/mcp)

### Add interactive UI with MCP Apps

- [Get started](/docs/connectors/building/mcp-apps/getting-started)

- [Add a UI to your server](/docs/connectors/building/mcp-apps/quickstart)

- [Design guidelines](/docs/connectors/building/mcp-apps/design-guidelines)

- [Display modes](/docs/connectors/building/mcp-apps/display-modes)

- [Entry points](/docs/connectors/building/mcp-apps/entry-points)

- [Let Claude call app tools](/docs/connectors/building/mcp-apps/app-tools)

- [Send messages](/docs/connectors/building/mcp-apps/send-messages)

- [Embed a website](/docs/connectors/building/mcp-apps/embedded-sites)

- [Download files](/docs/connectors/building/mcp-apps/download-files)

- Theming, links, and instances

- [Troubleshooting](/docs/connectors/building/mcp-apps/troubleshooting)

### Publish to the directory

- [Overview](/docs/directory/publish)

- [Choose a directory listing or a custom connector](/docs/connectors/building/directory-vs-custom)

- Submit a plugin

- Submit a connector

- After you submit

## On this page

Back to top
- [Open developer tools](#open-developer-tools)
- [Claude Desktop](#claude-desktop)

- [iOS](#ios)

- [Fix common problems](#fix-common-problems)
- [Tool call appears but the app is invisible](#tool-call-appears-but-the-app-is-invisible)

- [Missing app.connect() call](#missing-app-connect-call)

- [Iframe has zero height](#iframe-has-zero-height)

- [App stays invisible with no cause found](#app-stays-invisible-with-no-cause-found)

- [App doesn’t render when tool results are large](#app-doesn%E2%80%99t-render-when-tool-results-are-large)

- [Assets or API requests fail only on iOS](#assets-or-api-requests-fail-only-on-ios)

- [ui.domain validation fails](#ui-domain-validation-fails)

- [Next steps](#next-steps)

Add interactive UI with MCP Apps

# Troubleshoot MCP Apps

Open in Claude

Debug MCP Apps in Claude with developer tools on desktop and iOS, and fix invisible apps, large tool results, iOS-only request failures, and ui.domain errors.

Open in Claude

When an MCP App doesn’t render or load correctly in Claude, the tool call usually still appears in the conversation. This page is for developers debugging their own MCP App. [Open the developer tools](#open-developer-tools) in Claude Desktop or on iOS to inspect the app’s iframe, then match what you see against the [common problems](#fix-common-problems).

## [](#open-developer-tools)Open developer tools

Claude Desktop and the Claude iOS app both let you inspect a running MCP App with browser developer tools.

### [](#claude-desktop)Claude Desktop

Claude Desktop’s Developer Tools can help you debug MCP Apps. To use them:

1

Enable Developer Mode

Open **Help > Troubleshooting** and click **Enable Developer Mode**. A new **Developer** menu appears in the menu bar.

2

Open Developer Tools

Open Developer Tools by pressing `Cmd+Option+I` on Mac or `Ctrl+Shift+I` on Windows.

3

Find your app's iframe

Inspect the tool call element and look for an iframe nested inside another iframe. Your app is loaded as the content of the inner iframe.

From the **Developer** menu, select **Reload MCP Configuration** after editing your `claude_desktop_config.json` to apply changes without restarting.

### [](#ios)iOS

On iOS, the Claude app renders your MCP App inside a `WKWebView`. You can inspect it from a connected Mac using Safari’s Web Inspector. Follow Apple’s guide to [inspecting iOS](https://developer.apple.com/documentation/safari-developer-tools/inspecting-ios) for setup. Once connected, the Claude web view appears under your device in Safari’s **Develop** menu, and you can use the console, network panel, and element inspector as you would on desktop.

## [](#fix-common-problems)Fix common problems

These are the problems developers hit most often when an MCP App doesn’t render or load correctly in Claude, each with its cause and fix.

### [](#tool-call-appears-but-the-app-is-invisible)Tool call appears but the app is invisible

An invisible app under a visible tool call is the most common issue when developing MCP Apps. The cause is usually a missing `app.connect()` call or an iframe with zero height.

#### [](#missing-app-connect-call)Missing `app.connect()` call

Your app must call [`app.connect()`](https://modelcontextprotocol.github.io/ext-apps/api/classes/app.App.html#connect) in vanilla JS or [`useApp()`](https://modelcontextprotocol.github.io/ext-apps/api/functions/_modelcontextprotocol_ext-apps_react.useApp.html) in React to establish communication with Claude Desktop. Register your handlers before connecting:
Vanilla JS

React

```
import { App } from "@modelcontextprotocol/ext-apps";

const app = new App({ name: "My App", version: "1.0.0" });

// Register handlers before connecting
app.ontoolresult = (result) => {
  // Handle tool results
};

await app.connect();

```

```
import { useApp } from "@modelcontextprotocol/ext-apps/react";

function MyComponent() {
  // The useApp hook handles connection automatically
  const { app } = useApp({
    appInfo: { name: "My App", version: "1.0.0" },
    capabilities: {},
    onAppCreated: (app) => {
      app.ontoolresult = (result) => {
        // Handle tool results
      };
    }
  });
}

```

Event handlers like `app.ontoolinput` and `app.ontoolresult` aren’t invoked until the app is connected.

#### [](#iframe-has-zero-height)Iframe has zero height

Your app needs a non-zero height to be visible. A zero height can occur if:

- Your app’s container has no content yet

- You called `sendSizeChanged({ width, height: 0 })`

Check that your root element has explicit dimensions or content that gives it height.

#### [](#app-stays-invisible-with-no-cause-found)App stays invisible with no cause found

If your server runs locally (such as through `claude_desktop_config.json`) and can also serve [Streamable HTTP](/docs/connectors/building/index#choose-where-the-server-runs), connect it as a custom connector too. On Team and Enterprise plans, an Owner adds the connector for the organization. [Test a local server](/docs/connectors/building/testing#test-a-local-server) covers exposing your server through a tunnel, and [Add a connector by URL](/docs/connectors/custom/add-unlisted#add-a-connector-by-url) has the steps for each plan. Then turn the connector on in a chat and compare the same tool call on both connections.

If the server has no sign-in, anyone who can reach the tunnel’s URL can call its tools. Shut the tunnel down as soon as you finish.

[Send feedback](/docs/connectors/building/mcp-apps/getting-started#send-feedback-on-mcp-apps) with what you tried and what you saw.

### [](#app-doesn’t-render-when-tool-results-are-large)App doesn’t render when tool results are large

When a tool result exceeds approximately 150,000 characters and Claude’s code execution sandbox is active, Claude writes the result to the sandbox filesystem instead of passing it inline to the conversation. Your app receives a pointer to the stored file rather than the structured content it needs, so it never hydrates.

This ~150,000-character threshold is specific to claude.ai and Claude Desktop. Claude Code uses a separate 25,000-token default limit, configurable through `MAX_MCP_OUTPUT_TOKENS`.

To stay under the threshold, keep initial tool result payloads lean:

- **Paginate large results**: return a summary or the first page of data, and let the user request more through follow-up interactions

- **Fetch details on demand**: use app-initiated tool calls to load additional data from within your widget as the user explores, rather than returning everything upfront

- **Defer heavy content**: if your data includes large blobs such as full document text, base64-encoded images, or extensive logs, return identifiers or previews in the initial result and provide a separate tool to retrieve the full content when needed

### [](#assets-or-api-requests-fail-only-on-ios)Assets or API requests fail only on iOS

If your app loads on desktop and web but fails to fetch scripts, images, or API data on iOS, check whether your server, CDN, or WAF is gating access on the `Referer` header.
WebKit on iOS, in both Safari and the Claude iOS app, omits the `Referer` header on cross-origin subresource requests as part of its tracking prevention, per WebKit bugs [206521](https://bugs.webkit.org/show_bug.cgi?id=206521) and [179053](https://bugs.webkit.org/show_bug.cgi?id=179053#c8). A server that requires a `Referer` to allow the request rejects iOS traffic even though the same app works elsewhere.
To fix the iOS failures, allowlist on the `Origin` header instead of `Referer`, because WebKit does send `Origin`. Requests from your app carry an `Origin` under `claudemcpcontent.com`. Configure your infrastructure to allow requests whose `Origin` matches `*.claudemcpcontent.com` and return a corresponding `Access-Control-Allow-Origin` header. That pattern also matches the MCP Apps of other connectors, which can then read the responses. Don’t return `Access-Control-Allow-Credentials`, and use the pattern only for these:

- Public files

- An API that requires a token that your app adds to each request, and that returns `Cache-Control: no-store`

The missing `Referer` header affects requests your app makes directly from the user’s device, such as loading bundles and images or calling your own API from client-side code. MCP tool calls are proxied through Claude’s backend and egress from Anthropic’s published IP ranges, not the user’s device.

### [](#ui-domain-validation-fails)`ui.domain` validation fails

Setting [`_meta.ui.domain`](https://modelcontextprotocol.github.io/ext-apps/api/interfaces/app.McpUiResourceMeta.html#domain) on your resource lets conversations share one sandbox origin, which you need if your app runs its own OAuth flow. Claude validates the value against your connector URL, and when validation fails on the web or in Claude Desktop it shows an error instead of rendering the app.
The value must be exactly `{hash}.claudemcpcontent.com`, where `{hash}` is the first 32 hexadecimal characters of the SHA-256 digest of your full connector URL. Compute it by running this command with your own URL:

```
node -e 'const yourServerUrl = "https://example.com/mcp"; console.log(require("crypto").createHash("sha256").update(yourServerUrl).digest("hex").slice(0,32) + ".claudemcpcontent.com")'

```

A mismatch usually has one of these causes:

- **The URL you hashed differs from the URL Claude connects to**: the hash covers the full URL string including scheme, path, and any trailing slash, so `https://example.com/mcp` and `https://example.com/mcp/` produce different values. Hash the exact URL configured for the connector in Claude

- **The connector is a local stdio server**: local connectors have no URL to hash, so `ui.domain` isn’t available for them. Remove the field, or deploy the server as a remote connector to use `ui.domain`

## [](#next-steps)Next steps

- [Debug an embedded site that fails to load](/docs/connectors/building/mcp-apps/embedded-sites#debug-an-embedded-site-that-fails-to-load): match the console message to its cause

- [Troubleshoot app tools](/docs/connectors/building/mcp-apps/app-tools#troubleshoot-app-tools): fix tools that Claude doesn’t find or can’t run

- [Set `ui.domain` for Claude](/docs/connectors/building/mcp-apps/getting-started#set-ui-domain-for-claude): compute the sandbox origin Claude expects for your app

- [Design guidelines](/docs/connectors/building/mcp-apps/design-guidelines#mobile-guidelines): mobile layout, safe areas, and sizing rules that prevent clipped or invisible content

- [Get started with MCP Apps](/docs/connectors/building/mcp-apps/getting-started#build-your-own-mcp-app): SDK quickstart, examples, and agent skills

[Open external links](/docs/connectors/building/mcp-apps/external-links)[Overview](/docs/directory/publish)

[Claude.ai Documentation home page ![light logo](assets/mcp-apps-troubleshooting/image-01.svg) ![dark logo](assets/mcp-apps-troubleshooting/image-02.svg)](/docs)[x](https://x.com/AnthropicAI)[linkedin](https://www.linkedin.com/company/anthropicresearch)

Company

[Anthropic](https://www.anthropic.com/company)[Careers](https://www.anthropic.com/careers)[Economic Futures](https://www.anthropic.com/economic-futures)[Research](https://www.anthropic.com/research)[News](https://www.anthropic.com/news)[Trust center](https://trust.anthropic.com/)[Transparency](https://www.anthropic.com/transparency)

Help and security

[Availability](https://www.anthropic.com/supported-countries)[Status](https://status.anthropic.com/)[Support center](https://support.claude.com/)

Learn

[Courses](https://academy.claude.com/)[MCP connectors](https://claude.com/partners/mcp)[Customer stories](https://www.claude.com/customers)[Engineering blog](https://www.anthropic.com/engineering)[Events](https://www.anthropic.com/events)[Powered by Claude](https://claude.com/partners/powered-by-claude)[Service partners](https://claude.com/partners/services)[Startups program](https://claude.com/programs/startups)

Terms and policies

[Privacy policy](https://www.anthropic.com/legal/privacy)[Disclosure policy](https://www.anthropic.com/responsible-disclosure-policy)[Usage policy](https://www.anthropic.com/legal/aup)[Commercial terms](https://www.anthropic.com/legal/commercial-terms)[Consumer terms](https://www.anthropic.com/legal/consumer-terms)
