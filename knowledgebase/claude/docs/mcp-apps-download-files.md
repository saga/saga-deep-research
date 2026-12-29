Source: https://claude.com/docs/connectors/building/mcp-apps/download-files

## Documentation Index

Fetch the complete documentation index at: [/docs/llms.txt](/docs/llms.txt)

Use this file to discover all available pages before exploring further.

[Skip to main content](#content-area)

Assistant

Responses are generated using AI and may contain mistakes.

[Claude.ai Documentation home page ![light logo](assets/mcp-apps-download-files/image-01.svg) ![dark logo](assets/mcp-apps-download-files/image-02.svg)](/docs)

Search...

⌘KAsk Assistant⌘I

- [Support](https://support.anthropic.com)

- [Go to Claude](https://claude.ai)

- [Go to Claude](https://claude.ai)

Search...

Navigation

Add interactive UI with MCP Apps

Download files from your MCP App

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
- [Send a file from a view](#send-a-file-from-a-view)
- [Check whether Claude offers downloads](#check-whether-claude-offers-downloads)

- [Add an export button to a view](#add-an-export-button-to-a-view)

- [Build the contents of a download request](#build-the-contents-of-a-download-request)

- [Send one download request at a time](#send-one-download-request-at-a-time)

- [Handle the result of a download request](#handle-the-result-of-a-download-request)

- [File types that Claude refuses](#file-types-that-claude-refuses)

- [Troubleshoot a rejected download request](#troubleshoot-a-rejected-download-request)
- [Invalid params for ui/download-file](#invalid-params-for-ui%2Fdownload-file)

- [Request timed out](#request-timed-out)

- [Code -32601, Method not found](#code-32601-method-not-found)

- [Next steps](#next-steps)

Add interactive UI with MCP Apps

# Download files from your MCP App

Open in Claude

Save a file from your MCP App to the user’s device with app.downloadFile. Handle the result, fix rejected requests, and avoid refused file types.

Open in Claude

You can save a file, such as a CSV file or an image, from your [MCP App](/docs/connectors/building/mcp-apps/getting-started) to the user’s device. For example, in a shopping list app, a user clicks an export button to save the list as a CSV file. Claude asks the user to confirm before the download starts.
Your app’s UI runs in Claude in a sandboxed frame, where no download starts from an `` link, a `blob:` URL, or a `data:` URL. Send each export through [`app.downloadFile`](https://modelcontextprotocol.github.io/ext-apps/api/classes/app.App.html#downloadfile) instead.
This page is for developers whose MCP App already renders in Claude.

These cases are covered on other pages:

- **Building your first MCP App**: see [Add an interactive UI to your MCP server](/docs/connectors/building/mcp-apps/quickstart)

- **Returning a file to Claude from a tool**: see [Support file uploads and downloads](/docs/connectors/building/files)

## [](#send-a-file-from-a-view)Send a file from a view

A view is one rendered instance of your app’s UI in Claude.
To save a file, call `app.downloadFile` with the file’s contents in the view’s script. The user sees the **Download file** dialog, or **Download files** for several files. The dialog lists the files in your request, and the user clicks **Download** to start the download.
`app.downloadFile` requires `@modelcontextprotocol/ext-apps` 1.1.2 or later.

### [](#check-whether-claude-offers-downloads)Check whether Claude offers downloads

Claude doesn’t offer downloads everywhere that your view can appear, so check each time a view starts. After `app.connect()` resolves, read `app.getHostCapabilities()?.downloadFile` in the view’s script:

- **If `downloadFile` is set**: show your export control

- **If `downloadFile` isn’t set**: offer the content another way, such as text that the user can copy

### [](#add-an-export-button-to-a-view)Add an export button to a view

Send the download request when the user clicks a control in the view, while the view is on screen, so that the user expects the dialog.
To run this sample, add `` and an element with `id="status"` to the view’s HTML. Clicks have no effect while a request is pending, and the user sees no button where Claude doesn’t offer downloads:

```
import { App } from "@modelcontextprotocol/ext-apps";

const app = new App({ name: "Shopping list", version: "1.0.0" });
await app.connect();

const button = document.querySelector("#export");
const status = document.querySelector("#status");

if (app.getHostCapabilities()?.downloadFile) {
  let waiting = false;
  button?.addEventListener("click", async () => {
    if (waiting) {
      return;
    }
    waiting = true;
    let message = "Download started.";
    try {
      const { isError } = await app.downloadFile(
        {
          contents: [
            {
              type: "resource",
              resource: {
                uri: "file:///shopping-list.csv",
                mimeType: "text/csv",
                text: "item,quantity\nmilk,2\n"
              }
            }
          ]
        },
        { timeout: 600_000 }
      );
      if (isError) {
        message = "The download didn't finish.";
      }
    } catch {
      message = "The download couldn't be confirmed.";
    }
    waiting = false;
    if (status) {
      status.textContent = message;
    }
  });
} else {
  button?.remove();
}

```

Open the view in Claude and click the button. The **Download file** dialog appears and lists `shopping-list.csv`.

### [](#build-the-contents-of-a-download-request)Build the `contents` of a download request

Put each file’s data and name inside the request’s `contents`, and don’t include links:

- **File data**: use the `text` field for text and the `blob` field for binary data. Encode `blob` as standard base64 with no `data:` prefix.

- **Links**: omit `resource_link` items, because Claude doesn’t fetch them for the view. If you send only `resource_link` items, Claude refuses the request. If you mix them with files, Claude can also refuse the request.

- **File name**: end `uri` with a name and an extension, such as `file:///report.csv`. The last path segment becomes the saved file’s name.

- **Characters in the file name**: write a literal space instead of `%20`. Percent-encoding isn’t decoded.

- Characters such as `%`, `:`, `"`, `*`, ``, `|`, `~`, and `\` become `_`.

- **Several files**: you can send several files in one request

### [](#send-one-download-request-at-a-time)Send one download request at a time

Wait for the result of one request before you send the next. If you send a second request from the same view while the **Download file** dialog is open, one of the two requests [ends with `isError: true`](#handle-the-result-of-a-download-request).

## [](#handle-the-result-of-a-download-request)Handle the result of a download request

Read `isError` in the result of `app.downloadFile`:

- **`false`**: Claude started the download

- **`true`**: tell the user that the download didn’t finish

You can’t tell from the result which of these cases occurred:

- Claude refused the request

- The user canceled

- Claude closed the **Download file** dialog

- Claude couldn’t start the download

If no dialog appeared, check the [file types that Claude refuses](#file-types-that-claude-refuses). If the promise rejects and you receive no result, catch the error and [find its cause](#troubleshoot-a-rejected-download-request).

## [](#file-types-that-claude-refuses)File types that Claude refuses

If you send a file whose name ends in an extension on Claude’s blocked list, Claude refuses the file.

- **Blocked**: the list includes programs, installers, shortcuts, and some script types. Blocked extensions include `.exe`, `.bat`, `.js`, `.jar`, `.dmg`, and `.lnk`.

- **Saved after the user confirms the download**: other script types, such as `.py` and `.sh`

If Claude refuses one file in a request, it refuses the whole request. No dialog appears, and the result has `isError: true`.

## [](#troubleshoot-a-rejected-download-request)Troubleshoot a rejected download request

For failures outside [the `isError` cases](#handle-the-result-of-a-download-request), the promise from `app.downloadFile` rejects. Read the error’s message and `code`.

### [](#invalid-params-for-ui/download-file)`Invalid params for ui/download-file`

The error’s message includes this text when you send a malformed request. Causes include a `blob` that isn’t [standard base64](#build-the-contents-of-a-download-request) and an item that has no `uri`.

### [](#request-timed-out)`Request timed out`

The error’s message includes this text when the [MCP Apps SDK](https://modelcontextprotocol.github.io/ext-apps/api/index.html) stops waiting for a result, after 60 seconds by default. Claude sets no time limit on the **Download file** dialog. To wait longer, pass `timeout` in milliseconds in the second argument to `app.downloadFile`, such as `{ timeout: 600_000 }`.
After a timeout, the dialog can remain open with a working **Download** button. Don’t tell the user that nothing was saved.

### [](#code-32601-method-not-found)Code `-32601`, `Method not found`

Claude doesn’t offer downloads where this view appears. [Check `app.getHostCapabilities()?.downloadFile`](#check-whether-claude-offers-downloads) before you send the request.

## [](#next-steps)Next steps

- [Open external links from MCP Apps](/docs/connectors/building/mcp-apps/external-links): take the user to a URL outside Claude

- [Design guidelines](/docs/connectors/building/mcp-apps/design-guidelines#interaction-patterns): decide which interactions belong in the app and which in the conversation

- [Troubleshoot MCP Apps](/docs/connectors/building/mcp-apps/troubleshooting): open developer tools to inspect the view’s requests

[Embed a website](/docs/connectors/building/mcp-apps/embedded-sites)[Match Claude's theme](/docs/connectors/building/mcp-apps/transparent-theming)

[Claude.ai Documentation home page ![light logo](assets/mcp-apps-download-files/image-01.svg) ![dark logo](assets/mcp-apps-download-files/image-02.svg)](/docs)[x](https://x.com/AnthropicAI)[linkedin](https://www.linkedin.com/company/anthropicresearch)

Company

[Anthropic](https://www.anthropic.com/company)[Careers](https://www.anthropic.com/careers)[Economic Futures](https://www.anthropic.com/economic-futures)[Research](https://www.anthropic.com/research)[News](https://www.anthropic.com/news)[Trust center](https://trust.anthropic.com/)[Transparency](https://www.anthropic.com/transparency)

Help and security

[Availability](https://www.anthropic.com/supported-countries)[Status](https://status.anthropic.com/)[Support center](https://support.claude.com/)

Learn

[Courses](https://academy.claude.com/)[MCP connectors](https://claude.com/partners/mcp)[Customer stories](https://www.claude.com/customers)[Engineering blog](https://www.anthropic.com/engineering)[Events](https://www.anthropic.com/events)[Powered by Claude](https://claude.com/partners/powered-by-claude)[Service partners](https://claude.com/partners/services)[Startups program](https://claude.com/programs/startups)

Terms and policies

[Privacy policy](https://www.anthropic.com/legal/privacy)[Disclosure policy](https://www.anthropic.com/responsible-disclosure-policy)[Usage policy](https://www.anthropic.com/legal/aup)[Commercial terms](https://www.anthropic.com/legal/commercial-terms)[Consumer terms](https://www.anthropic.com/legal/consumer-terms)
