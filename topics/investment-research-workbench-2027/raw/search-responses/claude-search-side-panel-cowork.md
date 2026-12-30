# Search results for "side panel Cowork unified MCP Apps"

## Check whether your organization has the side panel

Source: https://claude.com/docs/connectors/building/mcp-apps/display-modes#check-whether-your-organization-has-the-side-panel
Path: /connectors/building/mcp-apps/display-modes
Score: 0.9552

#### Check whether your organization has the side panel

To check your access to the side panel, use a view that supports `fullscreen`:

1. Reload Claude on the web, or reload the main Claude Desktop window
2. Open your app in a conversation that has the [unified Claude experience](https://support.claude.com/en/articles/16761823-claude-cowork-and-chat-are-one-claude), which combines chat and Cowork. If the message box offers a choice of **Chat** or **Cowork**, your account doesn't have it.
3. Look for the expand button, an icon that Claude shows above an inline view. A user clicks it to open the view in the side panel, or full screen where the panel can't open.

If Claude shows no expand button, your organization may not have access. Keep your app working without the side panel.

## Check what a capability requires

Source: https://claude.com/docs/connectors/building/mcp-apps/getting-started#check-what-a-capability-requires
Path: /connectors/building/mcp-apps/getting-started
Score: 0.7797

##### Check what a capability requires

Check requirements such as these before you build:

* **Organization access**: the side panel, entry points, app tools, and embedded websites in custom connectors aren't available in every organization. Before you build on one, check whether your organization has access by following the steps on that capability's page. Test with the [unified Claude experience](https://support.claude.com/en/articles/16761823-claude-cowork-and-chat-are-one-claude), which combines chat and Cowork. Having that experience doesn't mean that your organization has access.
* **Remote server**: app tools, entry points, and embedded websites need a connector that's backed by a [remote server](/connectors/building/index#choose-where-the-server-runs)
* **Verified listing**: for a directory connector, entry points and embedded websites are available only under a [Verified](/connectors/verification#verified) listing.
  * People who install your connector from a [Community](/connectors/verification#community) listing don't get either one, even if both worked while you tested with a custom connector.
  * To compare a directory connector with a custom connector, see [Directory connectors vs custom connectors](/connectors/building/directory-vs-custom).

Claude Desktop runs the [example servers](#try-an-example-mcp-app-in-claude-desktop) as local servers, so test app tools, entry points, and embedded websites with your own server.

[Add your server to Claude as a custom connector](/connectors/building/testing#test-in-claude-as-a-custom-connector), and [expose it through a tunnel](/connectors/building/testing#test-a-local-server) first if it runs on your machine. For the conditions on embedded websites in a custom connector, see [Where embedded sites load](/connectors/building/mcp-apps/embedded-sites#where-embedded-sites-load).

## Where you can use Cowork

Source: https://claude.com/docs/cowork/surfaces#where-you-can-use-cowork
Path: /cowork/surfaces
Score: 0.7519

#### Where you can use Cowork

Cowork is available on [Pro, Max, Ultra, Team, and Enterprise plans](https://claude.com/pricing). If your message box has no separate Chat and Cowork options, the [two are combined](/cowork/overview) and this page applies to every conversation. You can use it in these places:

* **Claude Desktop for macOS, Windows, and Linux (beta)**: [download or update the app](https://claude.com/download).
* **Web and mobile**: go to [claude.ai](https://claude.ai), or open the Claude app for iOS or Android.
* **Claude in Chrome side panel**: click the Claude icon in your toolbar. On Enterprise plans, an owner needs to enable Claude in Chrome and Cowork in the cloud. Check [Claude in Chrome admin controls](https://support.claude.com/en/articles/13065128) for the steps.

<Note>
  **Legacy:** If your message box shows **Chat** and **Cowork**, using Cowork on the web and mobile is in beta on Team plans. On Enterprise plans, an owner needs to turn on **Cowork in the cloud** first.
</Note>

## Next steps

Source: https://claude.com/docs/connectors/building/mcp-apps/entry-points#next-steps
Path: /connectors/building/mcp-apps/entry-points
Score: 0.7438

#### Next steps

* [Show your MCP App in the side panel or full screen](/connectors/building/mcp-apps/display-modes): lay out the view for full screen and for the side panel
* [Test your connector](/connectors/building/testing): add your server as a custom connector and open the app yourself
* [Submit a connector](/connectors/building/submission): list your connector and its MCP App in the directory

## Where your task runs

Source: https://claude.com/docs/cowork/safety#where-your-task-runs
Path: /cowork/safety
Score: 0.6995

#### Where your task runs

Cowork tasks run in the cloud: Claude's work runs in an isolated, temporary environment on Anthropic's servers. Where chat and Cowork are combined, a conversation starts as a chat and moves into that environment when a task needs to run code or work with files. The environment is created for that one session, can't reach your home or company network, and is stopped when it's idle. Its disk is saved so the session can continue, and the environment expires 30 days after it was created. When a task needs a local file, Claude reaches your computer through the Claude Desktop app, and only for the folders you've connected. Computer use, desktop extensions, and local MCP servers aren't limited to those folders. If the desktop app is offline, the session can't reach your local files. Because sessions run on Anthropic's servers, the work Claude does there, including any local files it opens through the desktop app, is processed on Anthropic's servers rather than staying on your computer.

On web and mobile, your tasks run in the cloud and work with the files and connectors saved to your Claude account. They can also reach a computer linked to your account, unless your organization has turned this off. A new task links to a computer automatically if it's the only one you've recently used the Claude Desktop app on. If you've used several, it links to the only one that's connected right now, or else to the one you last picked. On the web, that computer is selected for you, and you can deselect it.

<Note>
  **Legacy:** Some tasks run on your computer instead, including ones you started there before October 6 on Pro, Max, and Ultra plans. On Team and Enterprise plans with separate Chat and Cowork options, sessions can run there too. Check [Use Cowork on web, desktop, and mobile](/cowork/surfaces) for which tasks stayed.
</Note>

## Side panel

Source: https://claude.com/docs/connectors/building/mcp-apps/design-guidelines#side-panel
Path: /connectors/building/mcp-apps/design-guidelines
Score: 0.6918

##### Side panel

The side panel keeps your app open beside the conversation on web and desktop, so users can keep chatting while they watch the app update. Use the side panel for:

* Documents, boards, and maps that the user and Claude work on together
* Results the user refers to while they ask follow-up questions
* Editors and previews that change as the conversation goes on

The side panel has these constraints:

* By default, the panel opens at about half the width of the chat area, and users can resize it down to about 320px
* Your app reads the `fullscreen` display mode in the panel, as it does in full screen, so lay out by the container's size rather than by the mode
* Icon buttons at the top of the panel take users on to full screen or back to the conversation

## Missing app.connect() call

Source: https://claude.com/docs/connectors/building/mcp-apps/troubleshooting#missing-app-connect-call
Path: /connectors/building/mcp-apps/troubleshooting
Score: 0.6412

###### Missing `app.connect()` call

Your app must call [`app.connect()`](https://modelcontextprotocol.github.io/ext-apps/api/classes/app.App.html#connect) in vanilla JS or [`useApp()`](https://modelcontextprotocol.github.io/ext-apps/api/functions/_modelcontextprotocol_ext-apps_react.useApp.html) in React to establish communication with Claude Desktop. Register your handlers before connecting:

<CodeGroup>
  ```javascript Vanilla JS theme={null}
  import { App } from "@modelcontextprotocol/ext-apps";

  const app = new App({ name: "My App", version: "1.0.0" });

  // Register handlers before connecting
  app.ontoolresult = (result) => {
    // Handle tool results
  };

  await app.connect();
  ```

  ```javascript React theme={null}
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
</CodeGroup>

<Warning>Event handlers like `app.ontoolinput` and `app.ontoolresult` aren't invoked until the app is connected.</Warning>

## Test an app tool in Claude

Source: https://claude.com/docs/connectors/building/mcp-apps/app-tools#test-an-app-tool-in-claude
Path: /connectors/building/mcp-apps/app-tools
Score: 0.606

#### Test an app tool in Claude

To confirm that Claude can find and call your tool, test it in Claude on the web. For `add_item` from the [shopping list samples](#register-an-app-tool-in-a-view), follow these steps:

1. [Add your server to Claude as a custom connector](/connectors/building/testing#test-in-claude-as-a-custom-connector)
2. Start a new conversation with the [unified Claude experience](https://support.claude.com/en/articles/16761823-claude-cowork-and-chat-are-one-claude), which combines chat and Cowork. If the message box offers a choice of **Chat** or **Cowork**, your account doesn't have it.
3. Set the permission setting in the message box to **Manual**
4. Ask Claude to open the app, and name your connector in the message
5. In a second message, ask for a change, such as adding milk to the list.

Claude asks you to approve the **Add item** tool, and after you allow it, milk appears in the view.

## Organizations without Chat and Cowork unified

Source: https://claude.com/docs/claude-science-in-claude/overview#organizations-without-chat-and-cowork-unified
Path: /claude-science-in-claude/overview
Score: 0.5698

#### Organizations without Chat and Cowork unified

If your Team or Enterprise organization keeps **Chat and Cowork unified** off, you can still use Claude Science in Cowork tasks on your own computer. It doesn't run in Cowork tasks in the cloud. This option isn't available if your organization has HIPAA compliance or customer-managed encryption keys enabled.

1. An Owner checks that [Cowork is on](/cowork/team-enterprise-legacy#turn-cowork-on-or-off). If these settings appear, they also need to be on: **Local tasks** in [**Organization settings > Capabilities**](https://claude.ai/admin-settings/capabilities), and **Allow local MCP servers** in [**Organization settings > Connectors**](https://claude.ai/admin-settings/connectors). **Allow local MCP servers** also lets members run local servers they add themselves, and a [device policy](/desktop/enterprise-configuration) can override it.
2. An Owner selects **Set up** in [**Organization settings > Claude Science**](https://claude.ai/admin-settings/claude-science), then **Use Cowork instead** if it appears.
3. After set-up, an Owner checks that [**Members' computers**](/claude-science-in-claude/your-own-compute#team-and-enterprise-plans) is on. Custom roles also need **Local code execution**.
4. Members add **Claude Science** from **Plugins** or **Customize** in the sidebar, unless an Owner installed it for them.
5. Members start a Cowork task on their computer in the Claude desktop app, version 19.28495.1 or later.

Research sites, SSH, the Reviewer, and interactive viewers work as they do for [organizations with zero data retention](#organizations-with-zero-data-retention).

## Availability

Source: https://claude.com/docs/cowork/browser-setup#availability
Path: /cowork/browser-setup
Score: 0.4848

#### Availability

Browser controls are available on [Team and Enterprise plans](https://claude.com/pricing). The built-in browser works in [Claude Desktop](https://claude.com/download) on macOS, Windows, and Linux (beta). When the desktop app is online, it's also available on web and mobile.

If your organization has **Chat and Cowork unified** turned on, check the setup article for your plan too: [Team](https://support.claude.com/en/articles/18342806) or [Enterprise](https://support.claude.com/en/articles/17444462).
