Source: https://claude.com/docs/connectors/building/mcp-apps/embedded-sites

## Documentation Index

Fetch the complete documentation index at: [/docs/llms.txt](/docs/llms.txt)

Use this file to discover all available pages before exploring further.

[Skip to main content](#content-area)

Assistant

Responses are generated using AI and may contain mistakes.

[Claude.ai Documentation home page ![light logo](assets/mcp-apps-embedded-sites/image-01.svg) ![dark logo](assets/mcp-apps-embedded-sites/image-02.svg)](/docs)

Search...

⌘KAsk Assistant⌘I

- [Support](https://support.anthropic.com)

- [Go to Claude](https://claude.ai)

- [Go to Claude](https://claude.ai)

Search...

Navigation

Add interactive UI with MCP Apps

Embed a website in an MCP App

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
- [Where embedded sites load](#where-embedded-sites-load)
- [Allowed origins in a directory connector](#allowed-origins-in-a-directory-connector)

- [Allowed origins in a custom connector](#allowed-origins-in-a-custom-connector)

- [Availability of embedded sites for custom connectors](#availability-of-embedded-sites-for-custom-connectors)

- [Declare the origins that a view embeds](#declare-the-origins-that-a-view-embeds)
- [Accepted forms for a frameDomains entry](#accepted-forms-for-a-framedomains-entry)

- [Hosts that Claude refuses in frameDomains](#hosts-that-claude-refuses-in-framedomains)

- [Wildcard entries in a directory connector](#wildcard-entries-in-a-directory-connector)

- [Read the allowed origins in the view](#read-the-allowed-origins-in-the-view)

- [Allow Claude to frame your site](#allow-claude-to-frame-your-site)

- [Test embedded sites with a custom connector](#test-embedded-sites-with-a-custom-connector)
- [Check whether your organization has access to embedded sites](#check-whether-your-organization-has-access-to-embedded-sites)

- [Limits on origins in a custom connector](#limits-on-origins-in-a-custom-connector)

- [Design your site for the iframe sandbox](#design-your-site-for-the-iframe-sandbox)
- [Sessions and cookies in an embedded site](#sessions-and-cookies-in-an-embedded-site)

- [Sign a user in to an embedded site](#sign-a-user-in-to-an-embedded-site)

- [Device features in views that embed sites](#device-features-in-views-that-embed-sites)

- [Debug an embedded site that fails to load](#debug-an-embedded-site-that-fails-to-load)
- [Content Security Policy error names frame-src](#content-security-policy-error-names-frame-src)

- [Content Security Policy error names frame-ancestors](#content-security-policy-error-names-frame-ancestors)

- [Console error names X-Frame-Options](#console-error-names-x-frame-options)

- [Console line names frameDomains](#console-line-names-framedomains)

- [Next steps](#next-steps)

Add interactive UI with MCP Apps

# Embed a website in an MCP App

Open in Claude

Embed your own website in an MCP App. Declare its origin in frameDomains, check whether it loads for your connector, and set your site’s frame-ancestors header.

Open in Claude

An embedded site is a website that your [MCP App](/docs/connectors/building/mcp-apps/getting-started) loads in an `` inside its view. A view is one rendered instance of your app’s UI in Claude. For example, you can show your product’s own editor or dashboard in a view.
This page is for developers who have a working MCP App in Claude, served by a remote MCP server.

These cases are covered on other pages:

- **Opening a site in a new tab instead**: see [Open external links from MCP Apps](/docs/connectors/building/mcp-apps/external-links)

- **Building your first MCP App**: see [Add an interactive UI to your MCP server](/docs/connectors/building/mcp-apps/quickstart)

You declare your site’s origin, and Claude has to allow that origin for your connector. Before you build, check these points:

- **Where sites load**: Claude applies different rules to directory connectors and custom connectors, so start with [where embedded sites load](#where-embedded-sites-load)

- **Device features**: check [which device features your connector’s views lose](#device-features-in-views-that-embed-sites), such as the camera

- **Sign-in**: Claude passes no session to your site, so plan [how users sign in](#sign-a-user-in-to-an-embedded-site)

## [](#where-embedded-sites-load)Where embedded sites load

Claude has to allow a site’s origin for your connector before the site loads.

- **Directory connector**: a connector that has a listing in the [Connectors Directory](/docs/connectors/directory)

- **Custom connector**: a connector that a user adds to Claude by URL

 | Your connector | When a site loads

 | Directory connector with a [Verified](/docs/connectors/verification#verified) listing | Only when the listing allows the site’s origin

 | Directory connector with a [Community](/docs/connectors/verification#community) listing | Claude blocks the origin

 | Custom connector | Only after the user allows the origin in a conversation. Available to a [limited set of organizations](#availability-of-embedded-sites-for-custom-connectors), and not in every conversation.

 | Local server | Claude blocks the origin. A server on your own machine that Claude reaches through a [tunnel URL](/docs/connectors/building/testing#test-a-local-server) is a custom connector.

### [](#allowed-origins-in-a-directory-connector)Allowed origins in a directory connector

For a directory connector, the Verified listing has to allow each origin. If you [declare a new origin](#declare-the-origins-that-a-view-embeds), it can’t load until the listing allows it as well. For how a listing becomes Verified, see [Connector verification](/docs/connectors/verification#list-your-own-connector).
When Claude blocks an origin for a directory connector, the view opens and the `` doesn’t show the site. Claude shows no message, so [show a fallback in the view](#read-the-allowed-origins-in-the-view).

### [](#allowed-origins-in-a-custom-connector)Allowed origins in a custom connector

Where embedded sites are available for custom connectors, Claude lists the origins that you declare for the view and asks the user to allow them. That request can also warn the user that Anthropic hasn’t reviewed the connector or the websites, and the user can still allow them. Under a Verified listing that allows the origins, users get no such warning.
For embedded sites, a connector counts as custom when a user added it by URL and its address matches no directory listing. Check these details of your connector:

- **Characters in the path**: use a lower-case path without `%`, `;`, or `//`. If the path contains a capital letter or one of those characters, the connector doesn’t count as custom, and Claude blocks its origins.

- **Query string**: to test a new build of a listed connector, serve the build at its own address. Claude doesn’t use the query string when it matches an address to a listing.

- **Server URL that matches a listing**: Claude treats the connector as that directory connector. A site that loaded while you tested is blocked under a [Community](/docs/connectors/verification#community) listing.

- **Connector added many months ago**: the connector may not count as custom. If Claude doesn’t ask you to allow the origins, remove the connector and add it again.

### [](#availability-of-embedded-sites-for-custom-connectors)Availability of embedded sites for custom connectors

For custom connectors, embedded sites are available to a limited set of organizations, and not in every conversation. Where they aren’t available, expect this behavior:

- Claude blocks the origins, whatever the user allows

- Claude usually doesn’t ask the user to allow the origins

- The view opens without the site

Keep a [fallback in the view](#read-the-allowed-origins-in-the-view) for these conversations.
To check your own organization, [test with a custom connector](#test-embedded-sites-with-a-custom-connector). You can’t tell from your own organization’s result what people in other organizations see.

## [](#declare-the-origins-that-a-view-embeds)Declare the origins that a view embeds

On your server, declare each origin that you put in an `` in the view:

- Add one entry for each origin to [`_meta.ui.csp.frameDomains`](https://modelcontextprotocol.github.io/ext-apps/api/interfaces/app.McpUiResourceCsp.html#framedomains) on the view’s `ui://` resource

- Put `_meta` on the content item that your `resources/read` handler returns. The quickstart’s [`resourceDomains` declaration](/docs/connectors/building/mcp-apps/quickstart#add-the-ui-to-the-tool) is in the same place.

This `_meta` object declares one origin:

```
{
  "_meta": {
    "ui": {
      "csp": {
        "frameDomains": ["https://editor.example.com"]
      }
    }
  }
}

```

Put the `_meta.ui` fields `csp`, `domain`, and `permissions` together on the content item. If you set `_meta.ui` on the content item, Claude ignores `_meta.ui` on the `resources/list` entry.

### [](#accepted-forms-for-a-framedomains-entry)Accepted forms for a `frameDomains` entry

Write each entry as an `https` origin in one of three forms:
 | Form | Example | What the entry matches

 | Exact origin | `https://editor.example.com` | That host on the default HTTPS port

 | Origin with a port | `https://editor.example.com:8443` | That host on that port

 | Subdomain wildcard | `https://*.example.com` | Hosts below `example.com`, at any depth

- You can also add a port to a wildcard entry, such as `https://*.example.com:8443`

- To embed `example.com` itself, add a separate `https://example.com` entry. A wildcard entry doesn’t match that host.

- For a custom connector, declare each site with no wildcard

- Omit the path and the trailing slash

- Write an internationalized host name in its `xn--` form

If you write an entry in any other form, Claude treats it as undeclared and still applies the remaining entries.

### [](#hosts-that-claude-refuses-in-framedomains)Hosts that Claude refuses in `frameDomains`

Claude refuses some hosts in any form. Examples are:

- Anthropic’s own domains

- IP addresses

- Private-network names, such as `app.internal`

- Wildcards over a suffix that unrelated parties share, such as `https://*.co.uk`

### [](#wildcard-entries-in-a-directory-connector)Wildcard entries in a directory connector

For a directory connector, compare your wildcard entry with the origins that the listing allows:

- **The listing has the same wildcard or a wider one**: your entry matches all the hosts below the domain

- **The listing is narrower**: your entry matches the listed origins that the wildcard includes

## [](#read-the-allowed-origins-in-the-view)Read the allowed origins in the view

To see which origins Claude allowed for a view, read [`app.getHostCapabilities()?.sandbox?.csp?.frameDomains`](https://modelcontextprotocol.github.io/ext-apps/api/classes/app.App.html#gethostcapabilities) in the view’s script after `app.connect()` resolves.
Choose what the view shows from the list that you read:

- **The list is empty, or it doesn’t cover your site’s origin**: show a fallback, such as a button that sends [`ui/open-link`](/docs/connectors/building/mcp-apps/external-links)

- **The list is missing**: Claude hasn’t reported what it allowed. Load the ``, and keep the fallback on screen.

- **The list covers your site’s origin**: load the ``, and keep the fallback on screen. The site also has to [let Claude frame it](#allow-claude-to-frame-your-site).

Don’t treat your declaration as a limit on what a view can embed. The reported list can include origins that the listing allows and that you didn’t declare for the view.
Declare every origin that you embed anyway, because Claude can restrict a view to the origins that you declare for it.

## [](#allow-claude-to-frame-your-site)Allow Claude to frame your site

If your site restricts which pages can frame it, allow two origins in its response header: `https://claude.ai` and your connector’s sandbox host.
The sandbox host serves the view and is a subdomain of `claudemcpcontent.com`.

- On your server, set `ui.domain` on the view’s `ui://` resource. Without `ui.domain`, the sandbox host differs between conversations. To compute the value, see [Set `ui.domain` for Claude](/docs/connectors/building/mcp-apps/getting-started#set-ui-domain-for-claude).

- On your site, add both origins to the `frame-ancestors` directive of the `Content-Security-Policy` header

This response header from the site allows both origins. Replace `c3d80a4ed901ee05b21755a88273b4a4.claudemcpcontent.com` with your connector’s own sandbox host:

```
Content-Security-Policy: frame-ancestors https://c3d80a4ed901ee05b21755a88273b4a4.claudemcpcontent.com https://claude.ai

```

The site can render in the view once the [`frameDomains` list that Claude reports to the view](#read-the-allowed-origins-in-the-view) covers the site’s origin.
Browsers test `frame-ancestors` against every frame above the site, so the site doesn’t load if either entry is missing.

List only the exact sandbox host. If you list a wildcard such as `https://*.claudemcpcontent.com`, the MCP Apps of other connectors can frame your site.

## [](#test-embedded-sites-with-a-custom-connector)Test embedded sites with a custom connector

To try a site before your connector has a listing, add your server to Claude as a custom connector.
For custom connectors, embedded sites are available to a [limited set of organizations](#availability-of-embedded-sites-for-custom-connectors), and not in every conversation.

- [Declare the origin](#declare-the-origins-that-a-view-embeds)

- [Allow Claude to frame your site](#allow-claude-to-frame-your-site). [Compute the sandbox host](/docs/connectors/building/mcp-apps/getting-started#set-ui-domain-for-claude) for the address that you test with, because the host derives from the server URL.

- [Add your server to Claude as a custom connector](/docs/connectors/building/testing#test-in-claude-as-a-custom-connector)

- In Claude on the web, start a conversation with the [unified Claude experience](https://support.claude.com/en/articles/16761823-claude-cowork-and-chat-are-one-claude), which combines chat and Cowork. If the message box offers a choice of **Chat** or **Cowork**, your account doesn’t have it.

- Ask Claude to open the view, and name your connector in the message

- Allow the origins. Claude lists them in one of these places:

- In the approval request for the tool that opens the view.

- In a review that you open from a line beside the view. Use the review if no approval request lists them.

- Confirm that the site renders in the view

After you allow the origins, each one appears in `app.getHostCapabilities()?.sandbox?.csp?.frameDomains`. A view that opened before you allowed them receives an empty list.
On Team and Enterprise plans, an Owner or Primary Owner controls the unified Claude experience with the **Chat and Cowork unified** setting in [**Organization settings > Capabilities**](https://claude.ai/admin-settings/capabilities).

### [](#check-whether-your-organization-has-access-to-embedded-sites)Check whether your organization has access to embedded sites

To see whether embedded sites are available for custom connectors where the view opened, read the [console line that names `frameDomains`](#console-line-names-framedomains).
After you follow the [test steps](#test-embedded-sites-with-a-custom-connector), your organization may not have access if all of these are true:

- Your connector [counts as custom](#allowed-origins-in-a-custom-connector)

- Claude didn’t ask about the origins, in the approval request or beside the view

- The view opens without the site

### [](#limits-on-origins-in-a-custom-connector)Limits on origins in a custom connector

- **All or none**: the view receives every origin that you declare in an accepted form, or none of them

- **Repeated requests**: expect Claude to ask again, for example in a new conversation, or when you declare an origin that the user hasn’t seen listed. Keep the list of origins short and stable.

- **Claude’s own check of the origins**: if the origins don’t pass the check, the view doesn’t open, and Claude shows a message in its place. If a single origin is refused, the whole view doesn’t open. Delete that origin from `frameDomains`.

## [](#design-your-site-for-the-iframe-sandbox)Design your site for the iframe sandbox

An embedded site inherits the sandbox of the view around it, and the browser treats the site as a third-party frame.

- **Pop-ups and new tabs**: `window.open()` and `target="_blank"` links don’t open. To open a link:

- Post a message from the site to the view.

- In the view’s script, verify `event.origin` before you send [`ui/open-link`](/docs/connectors/building/mcp-apps/external-links).

- **Dialogs**: `alert()`, `prompt()`, and `print()` have no effect. `confirm()` returns `false`. Build dialogs into the page.

- **Downloads**: a link to a file doesn’t download the file

- **Navigation**: the site can navigate its own frame and submit forms to its own origin. The site can’t navigate the Claude page.

- **Redirects**: for a redirect in the frame, the destination and each origin that the redirect passes through must be origins that Claude allows

A connector’s views load from its own sandbox host under `claudemcpcontent.com`. If you don’t set [`ui.domain`](/docs/connectors/building/mcp-apps/getting-started#set-ui-domain-for-claude), each conversation has a different host. If you set it, conversations can share one host, but don’t depend on it in every conversation.

### [](#sessions-and-cookies-in-an-embedded-site)Sessions and cookies in an embedded site

Claude passes no session to the site, and a call to `document.requestStorageAccess()` is rejected. To keep a session inside the frame:

- Set [`ui.domain`](/docs/connectors/building/mcp-apps/getting-started#set-ui-domain-for-claude) on the view’s `ui://` resource, so that the site can use `localStorage` in the frame, and cookies in browsers that allow cookies in embedded sites

- Set the session cookie’s attributes to `SameSite=None; Secure; Partitioned`

- Don’t depend on a session from another tab

### [](#sign-a-user-in-to-an-embedded-site)Sign a user in to an embedded site

To sign a user in, pass a token from your server to the site through the view:

- On your server, add a tool that returns a short-lived, single-use token

- Set the tool’s `_meta.ui.visibility` to `["app"]`, which tells clients not to offer the tool to the model

- In the view’s script, call the tool with [`app.callServerTool()`](https://modelcontextprotocol.github.io/ext-apps/api/classes/app.App.html#callservertool)

- From the view, send the token to the frame with `postMessage`, and set the target origin to the site’s exact origin

- On the site, exchange the token for a session

Don’t rely on `visibility` to keep the token secret, in any client. A client can still let the model call the tool. The token can then enter the conversation, and anyone who gets it from there can exchange it for a session until it expires.

If your sign-in pages [can be framed](#allow-claude-to-frame-your-site), you can show a sign-in form inside the frame instead, so that no token passes through a tool.

## [](#device-features-in-views-that-embed-sites)Device features in views that embed sites

A view can’t use the camera, the microphone, location, or clipboard write when Claude allows an origin for it. The sites that the view embeds can’t use them either. The view loses these features even if you request them in `_meta.ui.permissions`.
Plan for other views to lose the same features, including views that embed nothing:

- **Directory connector**: when the listing allows an origin, plan for the connector’s other views to lose them

- **Custom connector**: plan for every view of the connector to lose them

To see which features Claude granted a view, read `app.getHostCapabilities()?.sandbox?.permissions` in the view’s script after `app.connect()` resolves. Each key is a granted feature. Claude on mobile doesn’t report these features.
Also plan for `Element.requestFullscreen()` to fail, in views and in embedded sites. Don’t depend on a video player’s full-screen button.

## [](#debug-an-embedded-site-that-fails-to-load)Debug an embedded site that fails to load

When a view opens without its site, open the browser’s developer console on the Claude page and match the message to its cause. In a Claude app, open the console from the [developer tools](/docs/connectors/building/mcp-apps/troubleshooting#open-developer-tools).

### [](#content-security-policy-error-names-frame-src)Content Security Policy error names `frame-src`

Claude didn’t allow the origin for this view, and your site receives no request. Check each of these:

- The entry has an [accepted form](#accepted-forms-for-a-framedomains-entry)

- The `_meta` object is [on the content item](#declare-the-origins-that-a-view-embeds)

- Claude [allows origins for your kind of connector](#where-embedded-sites-load)

### [](#content-security-policy-error-names-frame-ancestors)Content Security Policy error names `frame-ancestors`

Your site’s header doesn’t include the sandbox host or `https://claude.ai`, or the view has no fixed sandbox host. Follow the steps in [Allow Claude to frame your site](#allow-claude-to-frame-your-site).

### [](#console-error-names-x-frame-options)Console error names `X-Frame-Options`

Your site sends `DENY` or `SAMEORIGIN` in `X-Frame-Options`, and it sends no `frame-ancestors` directive. Send a [`frame-ancestors` directive](#allow-claude-to-frame-your-site) that lists the sandbox host and `https://claude.ai`. When a browser receives both headers, it obeys `frame-ancestors`.

### [](#console-line-names-framedomains)Console line names `frameDomains`

Look for a console line that begins with `[mcp-ext-apps-host]` and names `frameDomains`. In that line, Claude reports what it did with the origins that you declared. If the console has no such line, don’t conclude that Claude allowed the origin.
For a custom connector, use the wording of the line to identify your case:

- `was opened without the sites its resource declares`: embedded sites are available for the connector in that conversation. Either the origins weren’t allowed, or they didn’t pass Claude’s own check.

- `Not among the sites that Claude allows this connector to show`: embedded sites aren’t available for custom connectors where the view opened, or the connector [doesn’t count as custom](#allowed-origins-in-a-custom-connector)

Ignore errors such as `Unrecognized Content-Security-Policy directive 'webrtc'.`, which come from Claude’s own frames.

## [](#next-steps)Next steps

- [Show your MCP App in the side panel or full screen](/docs/connectors/building/mcp-apps/display-modes): give the embedded site more room than the conversation offers

- [Design guidelines](/docs/connectors/building/mcp-apps/design-guidelines#content-security-policy): declare the other `_meta.ui.csp` fields, for the requests and assets that the view itself loads

[Send messages](/docs/connectors/building/mcp-apps/send-messages)[Download files](/docs/connectors/building/mcp-apps/download-files)

[Claude.ai Documentation home page ![light logo](assets/mcp-apps-embedded-sites/image-01.svg) ![dark logo](assets/mcp-apps-embedded-sites/image-02.svg)](/docs)[x](https://x.com/AnthropicAI)[linkedin](https://www.linkedin.com/company/anthropicresearch)

Company

[Anthropic](https://www.anthropic.com/company)[Careers](https://www.anthropic.com/careers)[Economic Futures](https://www.anthropic.com/economic-futures)[Research](https://www.anthropic.com/research)[News](https://www.anthropic.com/news)[Trust center](https://trust.anthropic.com/)[Transparency](https://www.anthropic.com/transparency)

Help and security

[Availability](https://www.anthropic.com/supported-countries)[Status](https://status.anthropic.com/)[Support center](https://support.claude.com/)

Learn

[Courses](https://academy.claude.com/)[MCP connectors](https://claude.com/partners/mcp)[Customer stories](https://www.claude.com/customers)[Engineering blog](https://www.anthropic.com/engineering)[Events](https://www.anthropic.com/events)[Powered by Claude](https://claude.com/partners/powered-by-claude)[Service partners](https://claude.com/partners/services)[Startups program](https://claude.com/programs/startups)

Terms and policies

[Privacy policy](https://www.anthropic.com/legal/privacy)[Disclosure policy](https://www.anthropic.com/responsible-disclosure-policy)[Usage policy](https://www.anthropic.com/legal/aup)[Commercial terms](https://www.anthropic.com/legal/commercial-terms)[Consumer terms](https://www.anthropic.com/legal/consumer-terms)
