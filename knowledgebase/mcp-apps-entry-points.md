Source: https://claude.com/docs/connectors/building/mcp-apps/entry-points

## Documentation Index

Fetch the complete documentation index at: [/docs/llms.txt](/docs/llms.txt)

Use this file to discover all available pages before exploring further.

[Skip to main content](#content-area)

Assistant

Responses are generated using AI and may contain mistakes.

[Claude.ai Documentation home page ![light logo](assets/mcp-apps-entry-points/image-01.svg) ![dark logo](assets/mcp-apps-entry-points/image-02.svg)](/docs)

Search...

⌘KAsk Assistant⌘I

- [Support](https://support.anthropic.com)

- [Go to Claude](https://claude.ai)

- [Go to Claude](https://claude.ai)

Search...

Navigation

Add interactive UI with MCP Apps

Let people open your MCP App without asking Claude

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
- [Mark a tool as a global entry point](#mark-a-tool-as-a-global-entry-point)
- [Confirm that Claude lists your app](#confirm-that-claude-lists-your-app)

- [Adapt a tool that declares entry points for another host](#adapt-a-tool-that-declares-entry-points-for-another-host)

- [Design the view that people open from an entry point](#design-the-view-that-people-open-from-an-entry-point)
- [Set the title, name, and description of the marked tool](#set-the-title-name-and-description-of-the-marked-tool)

- [Refresh the tools list after you change an entry point](#refresh-the-tools-list-after-you-change-an-entry-point)

- [Conditions for showing an app on the Artifacts page](#conditions-for-showing-an-app-on-the-artifacts-page)
- [Check whether your organization has access to entry points](#check-whether-your-organization-has-access-to-entry-points)

- [Entry points that appear while you test and stay hidden for other people](#entry-points-that-appear-while-you-test-and-stay-hidden-for-other-people)

- [Next steps](#next-steps)

Add interactive UI with MCP Apps

# Let people open your MCP App without asking Claude

Open in Claude

Mark a tool as a global entry point so people can open your MCP App from the Artifacts page in Claude, and check why it might not appear.

Open in Claude

A global entry point is a mark on one of your connector’s tools. After you mark a tool, Claude can list your MCP App on the [**Artifacts**](https://claude.ai/artifacts) page. People open the app from that page without asking Claude for it, and they can pin it to the sidebar.
This page is for developers of a remote connector whose MCP App already renders in Claude. Check which organizations, connectors, and users can use entry points before you build:

- **Organizations**: [check whether your organization has access](#check-whether-your-organization-has-access-to-entry-points)

- **Connectors**: [Verified](/docs/connectors/verification#verified) directory connectors and [custom connectors](/docs/connectors/verification#custom) can have entry points. Connectors installed from a Community listing can’t.

- **Users**: a user needs the unified Claude experience, which combines chat and Cowork

Outside these limits, people open your app by asking Claude for it in a conversation.

If your MCP App doesn’t render in Claude yet, start with [Get started with MCP Apps](/docs/connectors/building/mcp-apps/getting-started).

## [](#mark-a-tool-as-a-global-entry-point)Mark a tool as a global entry point

To mark a tool, change its `_meta` on your server:

- Add the `openai/ui` key

- Set the key to an object whose `entrypoints` list contains a `global` entry

- Keep `ui.resourceUri` in `_meta` as well

This example shows a marked tool as it appears in your server’s `tools/list` result:

```
{
  "name": "open_studio",
  "title": "Example Studio",
  "description": "Open Example Studio.",
  "inputSchema": { "type": "object" },
  "_meta": {
    "ui": { "resourceUri": "ui://example/home" },
    "openai/ui": { "entrypoints": [{ "type": "global" }] }
  }
}

```

If you use the MCP Apps SDK, pass the same `_meta` object to [`registerAppTool()`](https://modelcontextprotocol.github.io/ext-apps/api/functions/server-helpers.registerAppTool.html).
You can mark several tools, and Claude can list one app for each marked tool.

### [](#confirm-that-claude-lists-your-app)Confirm that Claude lists your app

To test the mark, follow these steps:

- [Refresh the tools list](#refresh-the-tools-list-after-you-change-an-entry-point) for your connector

- Open the [**Artifacts**](https://claude.ai/artifacts) page in Claude on the web

A listed app appears as its own tile, or in the page’s **New** menu. If you mark many tools on one connector, some of its apps may not get a tile, even if they meet every condition.
If your app isn’t listed, check the [conditions for showing an app](#conditions-for-showing-an-app-on-the-artifacts-page).

### [](#adapt-a-tool-that-declares-entry-points-for-another-host)Adapt a tool that declares entry points for another host

If your tool already declares the `openai/ui` key for a different host, check that the tool’s `_meta` also has `ui.resourceUri`, which Claude needs. The key comes from the OpenAI MCP extensions.

## [](#design-the-view-that-people-open-from-an-entry-point)Design the view that people open from an entry point

A view is one rendered instance of your app’s UI in Claude. When a user opens your app from an entry point, the view starts with no request from the user and no existing conversation.

- **Arguments**: make every input optional and show a useful starting state when the arguments are `{}`.

- Claude can choose a value for an optional input, so don’t treat a value as proof of the user’s choice.

- **Conversation**: on the web, the app opens in a new conversation each time a user opens it from an entry point

- **Icon**: Claude can show an [icon that you declare](/docs/connectors/building/mcp-apps/design-guidelines#declare-an-app-icon-for-claude) on the app’s tile and over the open view

- **Display mode**: on the web, Claude shows the view full screen when the view supports `fullscreen`, so include `fullscreen` if you declare [`availableDisplayModes`](/docs/connectors/building/mcp-apps/design-guidelines#declare-supported-display-modes).

- Without `fullscreen`, the view appears in the conversation.

- **Approval**: Claude can ask the user for approval before the view opens, so don’t count on the view being the first thing that the user sees. Whether it asks can depend on the [tool’s permission](/docs/connectors/getting-started#manage-or-disconnect-a-connector), such as **Needs approval**, and on the conversation’s permission setting.

### [](#set-the-title-name-and-description-of-the-marked-tool)Set the title, name, and description of the marked tool

- **`title`**: set a `title`, because Claude displays it with the connector’s name. Use 60 characters or fewer, and leave out Claude’s name and Anthropic’s name.

- **`name`**: don’t put two underscores in a row, two dots in a row, or a dot next to an underscore in the `name`. With any of these, Claude lists the app, but opening it from the entry point can fail.

- **`description`**: write it for conversations too, because Claude can also call the same tool in a conversation where the connector is turned on

## [](#refresh-the-tools-list-after-you-change-an-entry-point)Refresh the tools list after you change an entry point

After you add or edit an entry point, the change can take up to about two hours to appear, even after you reload the page.
To see the change immediately, refresh the tools list:

- Go to [your connectors](https://claude.ai/customize/connectors/yours) and select your connector

- Open the three-dot menu and click **Refresh tools list**

You refresh the list for your own account. Other people can still wait for the change.

## [](#conditions-for-showing-an-app-on-the-artifacts-page)Conditions for showing an app on the Artifacts page

Claude shows no error when it doesn’t list your app on the [**Artifacts**](https://claude.ai/artifacts) page. If your app isn’t listed, [refresh the tools list](#refresh-the-tools-list-after-you-change-an-entry-point) first, then check each condition.
In your server’s `tools/list` result, check the `_meta` of the tool that you marked:

- **Entry point**: `_meta["openai/ui"].entrypoints` contains `{ "type": "global" }`

- **View**: `_meta.ui.resourceUri` points to a `ui://` resource

- **Visible to Claude**: `_meta.ui.visibility` is omitted or contains `model`, so that Claude can call the tool

Check the tool’s connector:

- **Remote**: the connector is remote, not a local server

- **Verified or custom**: the connector has the Verified label in the directory, or it’s a [custom connector](/docs/connectors/verification#custom).

- If a user installs the connector from a Community listing, Claude doesn’t show its apps on the **Artifacts** page or in the sidebar, including pinned apps.

- For what each label means, see [Connector verification](/docs/connectors/verification#connector-labels).

For each user, including you while you test, check the account and the organization:

- **Unified Claude experience**: the user has [this experience](https://support.claude.com/en/articles/16761823-claude-cowork-and-chat-are-one-claude), which combines chat and Cowork.

- If the message box offers a choice of **Chat** or **Cowork**, the account doesn’t have it.

- On Team and Enterprise plans, an Owner or Primary Owner controls it with the **Chat and Cowork unified** setting in [**Organization settings > Capabilities**](https://claude.ai/admin-settings/capabilities).

- **Connected**: the user has connected the connector

- **Turned on**: the user hasn’t turned off the connector or set the tool to **Blocked**

- **Allowed by the organization**: on Team and Enterprise plans, the organization hasn’t set the tool or the connector to **Blocked**

- **Organization access**: the user’s organization [has access to entry points](#check-whether-your-organization-has-access-to-entry-points)

Claude can still list an app whose tool is set to **Needs approval**.

### [](#check-whether-your-organization-has-access-to-entry-points)Check whether your organization has access to entry points

To check your own organization, follow these steps:

- [Refresh the tools list](#refresh-the-tools-list-after-you-change-an-entry-point), then reload Claude on the web

- If none of your apps is listed and they meet all the other [conditions](#conditions-for-showing-an-app-on-the-artifacts-page), your organization may not have access

- Keep your app working without an entry point

### [](#entry-points-that-appear-while-you-test-and-stay-hidden-for-other-people)Entry points that appear while you test and stay hidden for other people

An app that you see on the **Artifacts** page while you test can still be hidden for other people. For example, suppose you add your server by URL and the same server also has a Community listing:

- **You**: you keep the entry point on the connector that you added by URL

- **People who install the Community listing**: they have no entry point

To move from a Community listing to Verified, see [Connector verification](/docs/connectors/verification#list-your-own-connector).

## [](#next-steps)Next steps

- [Show your MCP App in the side panel or full screen](/docs/connectors/building/mcp-apps/display-modes): lay out the view for full screen and for the side panel

- [Test your connector](/docs/connectors/building/testing): add your server as a custom connector and open the app yourself

- [Submit a connector](/docs/connectors/building/submission): list your connector and its MCP App in the directory

[Display modes](/docs/connectors/building/mcp-apps/display-modes)[Let Claude call app tools](/docs/connectors/building/mcp-apps/app-tools)

[Claude.ai Documentation home page ![light logo](assets/mcp-apps-entry-points/image-01.svg) ![dark logo](assets/mcp-apps-entry-points/image-02.svg)](/docs)[x](https://x.com/AnthropicAI)[linkedin](https://www.linkedin.com/company/anthropicresearch)

Company

[Anthropic](https://www.anthropic.com/company)[Careers](https://www.anthropic.com/careers)[Economic Futures](https://www.anthropic.com/economic-futures)[Research](https://www.anthropic.com/research)[News](https://www.anthropic.com/news)[Trust center](https://trust.anthropic.com/)[Transparency](https://www.anthropic.com/transparency)

Help and security

[Availability](https://www.anthropic.com/supported-countries)[Status](https://status.anthropic.com/)[Support center](https://support.claude.com/)

Learn

[Courses](https://academy.claude.com/)[MCP connectors](https://claude.com/partners/mcp)[Customer stories](https://www.claude.com/customers)[Engineering blog](https://www.anthropic.com/engineering)[Events](https://www.anthropic.com/events)[Powered by Claude](https://claude.com/partners/powered-by-claude)[Service partners](https://claude.com/partners/services)[Startups program](https://claude.com/programs/startups)

Terms and policies

[Privacy policy](https://www.anthropic.com/legal/privacy)[Disclosure policy](https://www.anthropic.com/responsible-disclosure-policy)[Usage policy](https://www.anthropic.com/legal/aup)[Commercial terms](https://www.anthropic.com/legal/commercial-terms)[Consumer terms](https://www.anthropic.com/legal/consumer-terms)
