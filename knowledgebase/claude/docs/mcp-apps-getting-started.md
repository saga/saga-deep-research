Source: https://claude.com/docs/connectors/building/mcp-apps/getting-started

## Documentation Index

Fetch the complete documentation index at: [/docs/llms.txt](/docs/llms.txt)

Use this file to discover all available pages before exploring further.

[Skip to main content](#content-area)

Assistant

Responses are generated using AI and may contain mistakes.

[Claude.ai Documentation home page ![light logo](assets/mcp-apps-getting-started/image-01.svg) ![dark logo](assets/mcp-apps-getting-started/image-02.svg)](/docs)

Search...

⌘KAsk Assistant⌘I

- [Support](https://support.anthropic.com)

- [Go to Claude](https://claude.ai)

- [Go to Claude](https://claude.ai)

Search...

Navigation

Add interactive UI with MCP Apps

Get started with MCP Apps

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
- [What an MCP App can do in Claude](#what-an-mcp-app-can-do-in-claude)
- [Check what a capability requires](#check-what-a-capability-requires)

- [Try an example MCP App in Claude Desktop](#try-an-example-mcp-app-in-claude-desktop)
- [Connect an example server](#connect-an-example-server)

- [Ask Claude to use the app](#ask-claude-to-use-the-app)

- [Build your own MCP App](#build-your-own-mcp-app)
- [Register tools and resources once for every host](#register-tools-and-resources-once-for-every-host)

- [Set ui.domain for Claude](#set-ui-domain-for-claude)

- [Build with an AI coding agent](#build-with-an-ai-coding-agent)

- [Migrate from the OpenAI Apps SDK](#migrate-from-the-openai-apps-sdk)

- [Send feedback on MCP Apps](#send-feedback-on-mcp-apps)

- [Next steps](#next-steps)

Add interactive UI with MCP Apps

# Get started with MCP Apps

Open in Claude

See what an MCP App can do in Claude, such as the side panel, app tools, and embedded websites, then try an example and build your own with the SDK.

Open in Claude

An MCP App is interactive UI that your MCP server renders inside a Claude conversation, such as an interactive chart or map. You build one with the [MCP Apps SDK](https://modelcontextprotocol.github.io/ext-apps/api/index.html) as part of your own MCP server.
This page is for developers who have an MCP server, or are building one, and want it to show UI in Claude.

These cases are covered on other pages:

- **Deciding whether your MCP server needs UI**: see [Decide what to include in your plugin](/docs/connectors/building/what-to-build)

- **Building the server first**: see [Build an MCP server for Claude](/docs/connectors/building/index)

- **Finding and using connectors that have an MCP App**: see [Use interactive connectors in Claude](https://support.claude.com/en/articles/13454812-use-interactive-connectors-in-claude)

Start at the section that matches where you are:

- **Scoping an app, or extending one that already renders in Claude**: see [what an MCP App can do in Claude](#what-an-mcp-app-can-do-in-claude), such as open in the side panel, embed your website, or give Claude tools to call

- **New to MCP Apps**: [try an example in Claude Desktop](#try-an-example-mcp-app-in-claude-desktop) to see how an MCP App looks and behaves

- **Ready to build**: [build your own MCP App](#build-your-own-mcp-app) from a quickstart, an example implementation, or the MCP Apps skills for AI coding agents. First, [check what a capability requires](#check-what-a-capability-requires).

## [](#what-an-mcp-app-can-do-in-claude)What an MCP App can do in Claude

- **[Side panel and full screen](/docs/connectors/building/mcp-apps/display-modes)**: show your app beside the conversation or full screen when it needs more room than the conversation gives it

- **[Entry points](/docs/connectors/building/mcp-apps/entry-points)**: let people open your app from the **Artifacts** page in Claude, without asking Claude for the app, and let them pin it to the sidebar

- **[App tools](/docs/connectors/building/mcp-apps/app-tools)**: register tools in your app’s UI so that Claude can change what your app shows, such as a list on screen or the selected rows

- **[Messages](/docs/connectors/building/mcp-apps/send-messages)**: send Claude a message from your app, such as when someone clicks a button in your app that asks Claude for a plan

- **[Embedded websites](/docs/connectors/building/mcp-apps/embedded-sites)**: load your own website in an `` inside your app, such as your product’s editor or dashboard

- **[Downloads](/docs/connectors/building/mcp-apps/download-files)**: save a file from your app to the user’s device

### [](#check-what-a-capability-requires)Check what a capability requires

Check requirements such as these before you build:

- **Organization access**: the side panel, entry points, app tools, and embedded websites in custom connectors aren’t available in every organization. Before you build on one, check whether your organization has access by following the steps on that capability’s page. Test with the [unified Claude experience](https://support.claude.com/en/articles/16761823-claude-cowork-and-chat-are-one-claude), which combines chat and Cowork. Having that experience doesn’t mean that your organization has access.

- **Remote server**: app tools, entry points, and embedded websites need a connector that’s backed by a [remote server](/docs/connectors/building/index#choose-where-the-server-runs)

- **Verified listing**: for a directory connector, entry points and embedded websites are available only under a [Verified](/docs/connectors/verification#verified) listing.

- People who install your connector from a [Community](/docs/connectors/verification#community) listing don’t get either one, even if both worked while you tested with a custom connector.

- To compare a directory connector with a custom connector, see [Directory connectors vs custom connectors](/docs/connectors/building/directory-vs-custom).

Claude Desktop runs the [example servers](#try-an-example-mcp-app-in-claude-desktop) as local servers, so test app tools, entry points, and embedded websites with your own server.
[Add your server to Claude as a custom connector](/docs/connectors/building/testing#test-in-claude-as-a-custom-connector), and [expose it through a tunnel](/docs/connectors/building/testing#test-a-local-server) first if it runs on your machine. For the conditions on embedded websites in a custom connector, see [Where embedded sites load](/docs/connectors/building/mcp-apps/embedded-sites#where-embedded-sites-load).

## [](#try-an-example-mcp-app-in-claude-desktop)Try an example MCP App in Claude Desktop

The MCP Apps repository publishes example servers that you run locally with `npx` and connect to Claude Desktop through its configuration file.

### [](#connect-an-example-server)Connect an example server

1

Install Claude Desktop

Install Claude Desktop and sign in.

2

Open the configuration file

Go to [**Settings > Developer**](https://claude.ai/desktop/settings/desktop/developer) and click **Edit Config**.

3

Add an example server

Add one of these example servers to your `claude_desktop_config.json`: | Example | Description

 | [Customer Segmentation](https://github.com/modelcontextprotocol/ext-apps/tree/main/examples/customer-segmentation-server) | Data visualization with scatter charts and clustering analysis

 | [Map](https://github.com/modelcontextprotocol/ext-apps/tree/main/examples/map-server) | Interactive 3D globe viewer using CesiumJS

 | [ShaderToy](https://github.com/modelcontextprotocol/ext-apps/tree/main/examples/shadertoy-server) | Real-time GLSL shader compilation and display

 | [Sheet Music](https://github.com/modelcontextprotocol/ext-apps/tree/main/examples/sheet-music-server) | ABC notation rendering with interactive audio playback

The MCP Apps repository has [more examples](https://github.com/modelcontextprotocol/ext-apps/tree/main/examples), each with a ready-to-use config snippet. The config entry for each example in the table runs its server with `npx`, which fetches the latest published version each time. Pin a version, such as `@modelcontextprotocol/server-map@2.0.1`, if you keep an entry beyond trying it out:Customer Segmentation

Map

ShaderToy

Sheet Music

```
{
  "mcpServers": {
    "customer-segmentation": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-customer-segmentation", "--stdio"]
    }
  }
}

```

```
{
  "mcpServers": {
    "map": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-map", "--stdio"]
    }
  }
}

```

```
{
  "mcpServers": {
    "shadertoy": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-shadertoy", "--stdio"]
    }
  }
}

```

```
{
  "mcpServers": {
    "sheet-music": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-sheet-music", "--stdio"]
    }
  }
}

```

4

Save and restart

Save the file and restart the desktop app to connect the server.

### [](#ask-claude-to-use-the-app)Ask Claude to use the app

Once the server is connected, prompt Claude to use it. For example, with the customer segmentation server connected, ask Claude to show you recent customer data.
If Claude asks for permission to display the app, click **Allow once**, or **Always allow** for a server you trust. The MCP App renders inline in the conversation.
If the tool runs but no app appears, [Troubleshoot MCP Apps](/docs/connectors/building/mcp-apps/troubleshooting#tool-call-appears-but-the-app-is-invisible) lists what to check.

## [](#build-your-own-mcp-app)Build your own MCP App

- [Add an interactive UI to your MCP server](/docs/connectors/building/mcp-apps/quickstart): add a one-tool MCP App to the quickstart server on this site, in plain JavaScript with no build step

- [MCP Apps Quickstart](https://modelcontextprotocol.github.io/ext-apps/api/documents/Quickstart.html): step-by-step guide to building your first MCP App

- [SDK API documentation](https://modelcontextprotocol.github.io/ext-apps/api/index.html): full API reference

- [Example implementations](https://github.com/modelcontextprotocol/ext-apps/tree/main/examples): vanilla JS, React, Vue, Svelte, and more

To test a server on your machine as a custom connector in Claude, see [Test a local server](/docs/connectors/building/testing#test-a-local-server).

### [](#register-tools-and-resources-once-for-every-host)Register tools and resources once for every host

An MCP App can run in Claude and in other hosts that support MCP Apps from one codebase.

- **On the server**: register your tools and resources with [`registerAppTool()`](https://modelcontextprotocol.github.io/ext-apps/api/functions/server-helpers.registerAppTool.html) and [`registerAppResource()`](https://modelcontextprotocol.github.io/ext-apps/api/functions/server-helpers.registerAppResource.html), which generate each host’s metadata for you

- **In the app**: call [`App.connect()`](https://modelcontextprotocol.github.io/ext-apps/api/classes/app.App.html#connect) without a transport argument, and the SDK detects the host and picks the transport

### [](#set-ui-domain-for-claude)Set `ui.domain` for Claude

Each host defines its own format for the [`Resource._meta.ui.domain`](https://modelcontextprotocol.github.io/ext-apps/api/interfaces/app.McpUiResourceMeta.html#domain) field, the sandbox origin your app is served from. Put the field on the content item that your `resources/read` handler returns, with the rest of the resource’s `_meta.ui`.
For Claude, the value is the first 32 hex characters of the SHA-256 of your server URL, followed by `.claudemcpcontent.com`. Compute it with this command, replacing `https://example.com/mcp` with your server URL:

```
node -e 'const yourServerUrl = "https://example.com/mcp"; console.log(require("crypto").createHash("sha256").update(yourServerUrl).digest("hex").slice(0,32) + ".claudemcpcontent.com")'

```

For `https://example.com/mcp`, the command prints:

```
c3d80a4ed901ee05b21755a88273b4a4.claudemcpcontent.com

```

If Claude shows an error instead of your app after you set this value, see [Troubleshoot MCP Apps](/docs/connectors/building/mcp-apps/troubleshooting#ui-domain-validation-fails).

### [](#build-with-an-ai-coding-agent)Build with an AI coding agent

If you use an AI coding agent, the [MCP Apps skills](https://github.com/modelcontextprotocol/ext-apps/tree/main/plugins/mcp-apps) guide it through MCP App development. They work in any agent that supports the [Agent Skills](https://agentskills.io) standard, including Claude Code.
In Claude Code, install the MCP Apps skills plugin with these commands:

```
/plugin marketplace add modelcontextprotocol/ext-apps
/plugin install mcp-apps@mcp-apps

```

Once the MCP Apps skills plugin is installed, ask your agent to “Create an MCP App” or “Add a UI to my MCP tool”.

### [](#migrate-from-the-openai-apps-sdk)Migrate from the OpenAI Apps SDK

If you have an existing app built on the OpenAI Apps SDK, follow the [migration reference](https://modelcontextprotocol.github.io/ext-apps/api/documents/Migrate_OpenAI_App.html) to move it to the MCP Apps SDK. The MCP Apps skills can also do the migration: ask your agent to “Migrate from OpenAI Apps SDK” or “Convert my OpenAI App to an MCP App”.
If your tools already declare global [entry points](/docs/connectors/building/mcp-apps/entry-points) under the `openai/ui` key, check what else each tool needs in Claude in [Mark a tool as a global entry point](/docs/connectors/building/mcp-apps/entry-points#mark-a-tool-as-a-global-entry-point).
After you migrate, [one codebase can run in Claude and in other hosts that support MCP Apps](#register-tools-and-resources-once-for-every-host). One thing that differs is [`ui.domain`](#set-ui-domain-for-claude): each host has its own format.

## [](#send-feedback-on-mcp-apps)Send feedback on MCP Apps

To report a problem or suggest a change to MCP Apps, email [mcp-apps@anthropic.com](mailto:mcp-apps@anthropic.com) or open an issue on the [ext-apps repository](https://github.com/modelcontextprotocol/ext-apps/issues).

## [](#next-steps)Next steps

- [Design guidelines](/docs/connectors/building/mcp-apps/design-guidelines): display modes, mobile layout, and style variables for an app that feels native to Claude

- [Troubleshoot MCP Apps](/docs/connectors/building/mcp-apps/troubleshooting): developer tools and fixes for an app that doesn’t render

- [Submit a connector](/docs/connectors/building/submission): list your server and its MCP App screenshots in the directory

- [Manage your listing after publishing](/docs/connectors/building/after-publishing#update-a-published-connector-or-plugin): update a connector that’s already listed in the directory

[How MCP works](/docs/connectors/building/mcp)[Add a UI to your server](/docs/connectors/building/mcp-apps/quickstart)

[Claude.ai Documentation home page ![light logo](assets/mcp-apps-getting-started/image-01.svg) ![dark logo](assets/mcp-apps-getting-started/image-02.svg)](/docs)[x](https://x.com/AnthropicAI)[linkedin](https://www.linkedin.com/company/anthropicresearch)

Company

[Anthropic](https://www.anthropic.com/company)[Careers](https://www.anthropic.com/careers)[Economic Futures](https://www.anthropic.com/economic-futures)[Research](https://www.anthropic.com/research)[News](https://www.anthropic.com/news)[Trust center](https://trust.anthropic.com/)[Transparency](https://www.anthropic.com/transparency)

Help and security

[Availability](https://www.anthropic.com/supported-countries)[Status](https://status.anthropic.com/)[Support center](https://support.claude.com/)

Learn

[Courses](https://academy.claude.com/)[MCP connectors](https://claude.com/partners/mcp)[Customer stories](https://www.claude.com/customers)[Engineering blog](https://www.anthropic.com/engineering)[Events](https://www.anthropic.com/events)[Powered by Claude](https://claude.com/partners/powered-by-claude)[Service partners](https://claude.com/partners/services)[Startups program](https://claude.com/programs/startups)

Terms and policies

[Privacy policy](https://www.anthropic.com/legal/privacy)[Disclosure policy](https://www.anthropic.com/responsible-disclosure-policy)[Usage policy](https://www.anthropic.com/legal/aup)[Commercial terms](https://www.anthropic.com/legal/commercial-terms)[Consumer terms](https://www.anthropic.com/legal/consumer-terms)
