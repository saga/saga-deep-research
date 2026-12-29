Source: https://claude.com/docs/connectors/building/mcp-apps/send-messages

## Documentation Index

Fetch the complete documentation index at: [/docs/llms.txt](/docs/llms.txt)

Use this file to discover all available pages before exploring further.

[Skip to main content](#content-area)

Assistant

Responses are generated using AI and may contain mistakes.

[Claude.ai Documentation home page ![light logo](assets/mcp-apps-send-messages/image-01.svg) ![dark logo](assets/mcp-apps-send-messages/image-02.svg)](/docs)

Search...

⌘KAsk Assistant⌘I

- [Support](https://support.anthropic.com)

- [Go to Claude](https://claude.ai)

- [Go to Claude](https://claude.ai)

Search...

Navigation

Add interactive UI with MCP Apps

Send messages to Claude from your MCP App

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
- [Send a message from a view](#send-a-message-from-a-view)

- [Write a message that the user can agree to](#write-a-message-that-the-user-can-agree-to)

- [Handle the result of app.sendMessage](#handle-the-result-of-app-sendmessage)

- [Messages that Claude accepts](#messages-that-claude-accepts)

- [Next steps](#next-steps)

Add interactive UI with MCP Apps

# Send messages to Claude from your MCP App

Open in Claude

Send a message from your MCP App’s view to Claude with app.sendMessage. Handle each result, and keep messages within what Claude accepts.

Open in Claude

You can send Claude a message from your [MCP App](/docs/connectors/building/mcp-apps/getting-started) when a user acts in the app and needs Claude to do something. For example, in a shopping list app, a user clicks a button to ask Claude to plan dinners from the list.
Claude acts on a message only with the user’s agreement. Unless the user has already agreed to your app’s messages, they agree by allowing the message or by sending it themselves from their message box.

This page is for developers whose MCP App already renders in Claude. If you don’t have an MCP App yet, start with [Add an interactive UI to your MCP server](/docs/connectors/building/mcp-apps/quickstart).

## [](#send-a-message-from-a-view)Send a message from a view

A view is one rendered instance of your app’s UI in Claude.
To send Claude a message, call [`app.sendMessage`](https://modelcontextprotocol.github.io/ext-apps/api/classes/app.App.html#sendmessage) in the view’s script. Claude receives the call as a `ui/message` request. Pass these fields:

- **`role`**: set it to `"user"`

- **`content`**: put the message here as `text` blocks

Send the message when the user clicks or presses a key in the view, not when the view loads, so that the user expects what follows.
This sample is the script for a view that shows a shopping list. It sends a message when the user clicks a button. To run the sample, add `` and an element with `id="status"` to the view’s HTML.

```
import { App } from "@modelcontextprotocol/ext-apps";

const app = new App({ name: "Shopping list", version: "1.0.0" });
await app.connect();

const button = document.querySelector("#plan");
const status = document.querySelector("#status");

button?.addEventListener("click", async () => {
  let message = "Continue in the conversation.";
  try {
    const { isError } = await app.sendMessage({
      role: "user",
      content: [
        { type: "text", text: "Plan three dinners from this shopping list: milk, eggs, rice, and spinach." }
      ]
    });
    if (isError) {
      message = "Claude didn't take the request.";
    }
  } catch {
    message = "The request couldn't be confirmed.";
  }
  if (status) {
    status.textContent = message;
  }
});

```

To test the sample, click the button in Claude. Unless you’ve already agreed to this app’s messages, Claude does one of these once it accepts the message:

- Asks you to allow the message

- Places the text in your message box, ready to send

## [](#write-a-message-that-the-user-can-agree-to)Write a message that the user can agree to

Write the message as a request that the user can read and agree to. Put everything that Claude needs in the message itself.

- **Caution**: when Claude fills the message box with your view’s text, a caution can appear above the box. The caution opens with “Use caution before running this prompt.”

- **Existing draft**: Claude doesn’t replace a draft that the user already has in the message box unless they agree

## [](#handle-the-result-of-app-sendmessage)Handle the result of `app.sendMessage`

In the view’s script, handle an error result, a result with no error, and a rejected promise, as the sample does:

- **`isError: true`**: treat the message as not accepted

- **A result with no error**: you can receive this result before the user agrees, and you can’t learn their decision from it. Don’t treat it as evidence that Claude read the message.

- **A rejected promise**: when the [MCP Apps SDK](https://modelcontextprotocol.github.io/ext-apps/api/index.html) stops waiting, after 60 seconds by default, the promise rejects. Don’t tell the user that the message wasn’t sent, because Claude can still have it after that time.

If you send a malformed request, the promise rejects or the result has `isError: true`.
Keep the control that sends the message usable, so that the user can try again.

## [](#messages-that-claude-accepts)Messages that Claude accepts

If you break a length or character rule, Claude can refuse the message.

- **Content**: send `text` blocks that aren’t blank. Claude refuses a blank message, and can refuse a message that contains any other kind of block.

- **Length**: send at most 8,000 characters, counted across all blocks, plus one for each block after the first

- **Invisible characters**: leave out invisible characters, such as soft hyphens and zero-width spaces, unless Claude recognizes them as part of an emoji or a writing system. Persian, Hindi, and Thai are examples of such writing systems.

- **Line breaks**: use at most three consecutive line breaks

- **Spaces and tabs**: use at most 64 consecutive spaces or tabs

- **Pace**: send a message when the user acts, not on a timer, and don’t retry in code.

- If you send messages quickly one after another, Claude can refuse them.

- After the user declines a message, Claude can refuse later messages for a short time.

## [](#next-steps)Next steps

- [Let Claude call tools in your MCP App](/docs/connectors/building/mcp-apps/app-tools): let Claude change what the user has open in the view

- [Supersede older widget instances](/docs/connectors/building/mcp-apps/instance-supersession): stop an older copy of your app from sending messages

- [Design guidelines](/docs/connectors/building/mcp-apps/design-guidelines#interaction-patterns): decide which interactions belong in the app and which in the conversation

- [Troubleshoot MCP Apps](/docs/connectors/building/mcp-apps/troubleshooting): open developer tools to inspect the view’s requests

[Let Claude call app tools](/docs/connectors/building/mcp-apps/app-tools)[Embed a website](/docs/connectors/building/mcp-apps/embedded-sites)

[Claude.ai Documentation home page ![light logo](assets/mcp-apps-send-messages/image-01.svg) ![dark logo](assets/mcp-apps-send-messages/image-02.svg)](/docs)[x](https://x.com/AnthropicAI)[linkedin](https://www.linkedin.com/company/anthropicresearch)

Company

[Anthropic](https://www.anthropic.com/company)[Careers](https://www.anthropic.com/careers)[Economic Futures](https://www.anthropic.com/economic-futures)[Research](https://www.anthropic.com/research)[News](https://www.anthropic.com/news)[Trust center](https://trust.anthropic.com/)[Transparency](https://www.anthropic.com/transparency)

Help and security

[Availability](https://www.anthropic.com/supported-countries)[Status](https://status.anthropic.com/)[Support center](https://support.claude.com/)

Learn

[Courses](https://academy.claude.com/)[MCP connectors](https://claude.com/partners/mcp)[Customer stories](https://www.claude.com/customers)[Engineering blog](https://www.anthropic.com/engineering)[Events](https://www.anthropic.com/events)[Powered by Claude](https://claude.com/partners/powered-by-claude)[Service partners](https://claude.com/partners/services)[Startups program](https://claude.com/programs/startups)

Terms and policies

[Privacy policy](https://www.anthropic.com/legal/privacy)[Disclosure policy](https://www.anthropic.com/responsible-disclosure-policy)[Usage policy](https://www.anthropic.com/legal/aup)[Commercial terms](https://www.anthropic.com/legal/commercial-terms)[Consumer terms](https://www.anthropic.com/legal/consumer-terms)
