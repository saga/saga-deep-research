Source: https://claude.com/docs/connectors/building/mcp-apps/design-guidelines

## Documentation Index

Fetch the complete documentation index at: [/docs/llms.txt](/docs/llms.txt)

Use this file to discover all available pages before exploring further.

[Skip to main content](#content-area)

Assistant

Responses are generated using AI and may contain mistakes.

[Claude.ai Documentation home page ![light logo](assets/mcp-apps-design-guidelines/image-01.svg) ![dark logo](assets/mcp-apps-design-guidelines/image-02.svg)](/docs)

Search...

⌘KAsk Assistant⌘I

- [Support](https://support.anthropic.com)

- [Go to Claude](https://claude.ai)

- [Go to Claude](https://claude.ai)

Search...

Navigation

Add interactive UI with MCP Apps

Design guidelines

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
- [Design for the conversation](#design-for-the-conversation)

- [Choose what to build as an MCP App](#choose-what-to-build-as-an-mcp-app)

- [Display modes](#display-modes)
- [Inline card](#inline-card)

- [Inline carousel](#inline-carousel)

- [Side panel](#side-panel)

- [Full screen](#full-screen)

- [Mobile guidelines](#mobile-guidelines)
- [Host context for layout](#host-context-for-layout)

- [Safe areas](#safe-areas)

- [Borderless inline content](#borderless-inline-content)

- [Declare supported display modes](#declare-supported-display-modes)

- [Content security policy](#content-security-policy)

- [Viewport and layout](#viewport-and-layout)

- [Touch targets](#touch-targets)

- [Scrolling and gestures](#scrolling-and-gestures)

- [Transitions](#transitions)

- [Dark mode](#dark-mode)

- [Loading states](#loading-states)

- [Visual design](#visual-design)
- [Color](#color)

- [Typography](#typography)

- [Borders](#borders)

- [Icons](#icons)

- [Declare an app icon for Claude](#declare-an-app-icon-for-claude)

- [Spacing](#spacing)

- [Accessibility](#accessibility)

- [Interaction patterns](#interaction-patterns)
- [Decide between app and chat interactions](#decide-between-app-and-chat-interactions)

- [Reveal complexity progressively](#reveal-complexity-progressively)

- [Prefer visible controls over hidden menus](#prefer-visible-controls-over-hidden-menus)

- [Style variables](#style-variables)
- [Color tokens](#color-tokens)

- [Typography tokens](#typography-tokens)

- [Radius tokens](#radius-tokens)

- [Border width tokens](#border-width-tokens)

- [Shadow tokens](#shadow-tokens)

- [Example usage](#example-usage)

- [Related resources](#related-resources)

Add interactive UI with MCP Apps

# Design guidelines

Open in Claude

Design MCP Apps that feel native to Claude: display modes, mobile layout, visual style, interaction patterns, and the host’s style variables.

Open in Claude

MCP Apps are interactive interfaces that appear within Claude’s conversational flow. These guidelines are for developers designing an MCP App’s UI.

If you haven’t built and connected an MCP App yet, see [Get started with MCP Apps](/docs/connectors/building/mcp-apps/getting-started).

Use the guidelines to [pick a display mode](#display-modes), [adapt to mobile](#mobile-guidelines), match Claude’s [visual design](#visual-design) with the host’s [style variables](#style-variables), and decide which [interactions](#interaction-patterns) belong in your app and which belong in chat.

The [Figma UI kit](https://www.figma.com/community/file/1597641111449594397/mcp-apps-for-claude) has components and patterns to start from.

## [](#design-for-the-conversation)Design for the conversation

Design your app as an extension of the conversation rather than a separate app that appears alongside it. Your app helps users accomplish meaningful tasks without breaking flow. These principles follow from that:

- **Conversational**: fit naturally into dialogue, and don’t force users to learn new interaction patterns

- **Contextual**: use the arguments that Claude passes to your tool to inform what you display and when

- **Integrated**: inherit styling and conventions from the containing environment

- **Adaptive**: handle variable sizing, mobile viewports, and diverse accessibility needs gracefully

## [](#choose-what-to-build-as-an-mcp-app)Choose what to build as an MCP App

An MCP App works best for a task the user can finish inside the conversation. Good candidates include:

- Tasks that fit naturally into conversation, like data analysis, document review, or project coordination

- Communication and collaboration context, like message search results, conversation threads, or team member profiles

- Tasks with a clear start and end, like booking, ordering, or scheduling

- Information users can act on immediately

- Functionality that extends Claude’s capabilities meaningfully

Avoid these patterns:

- Long-form or static content better suited for external viewing

- Complex multi-step workflows that exceed the display mode’s scope

- Deep navigation such as drill-ins, breadcrumbs, or multiple views

- Nested scrolling, because inline cards should auto-fit content height

- Menus and popovers: dropdowns, context menus, and popover panels can get clipped by container boundaries or create z-index conflicts with the host UI, so prefer visible controls like segmented buttons, toggles, or inline options

- Chat inputs or conversational UI that replicate Claude’s own features

## [](#display-modes)Display modes

The [side panel](#side-panel) isn’t available in every organization or conversation. Where it isn’t available, a fullscreen request from a click or key press in your app opens it full screen if Claude offers that mode. To check, see [Show your MCP App in the side panel or full screen](/docs/connectors/building/mcp-apps/display-modes).

An MCP App appears inline in the conversation as a card or a carousel, in a side panel beside the conversation, or full screen. Each placement suits different content and carries its own constraints. To declare and request display modes in code, see [Show your MCP App in the side panel or full screen](/docs/connectors/building/mcp-apps/display-modes).

### [](#inline-card)Inline card

An inline card is a compact component embedded directly in the conversation. Keep it focused. Use an inline card for:

- Status updates and confirmations

- Simple data displays or selections

- Brief summaries with optional expansion

- Quick actions that continue the conversation

![Inline card example showing a compact component](assets/mcp-apps-design-guidelines/image-03.png)

![Inline card example showing a data display](assets/mcp-apps-design-guidelines/image-04.png)

Inline cards have these constraints:

- Height auto-fits to content, with no nested scrolling

- At most 2 actions, placed at the bottom of the card

- At most 4-5 data points

- No drill-ins, breadcrumbs, or multiple views

- No menus or popovers, only visible controls

On mobile, inline cards render full-width within the conversation. Make every tap target at least 44pt, and adapt content to narrower viewports without horizontal scrolling.

![Inline card mobile examples](assets/mcp-apps-design-guidelines/image-05.png)

### [](#inline-carousel)Inline carousel

An inline carousel shows items side by side for browsing options. Users swipe or scroll horizontally to explore. Use an inline carousel for:

- Product listings or search results

- Location or venue options

- Media galleries

- Any set of comparable items

![Inline carousel example showing browsable items](assets/mcp-apps-design-guidelines/image-06.png)

Inline carousels have these constraints:

- 3-8 items for scannability

- Each card has an image, a title, up to 3 lines of metadata, and an optional CTA

- 1 optional CTA per card

- Consistent card dimensions within a carousel

- Consistent visual hierarchy across cards

On mobile, carousel cards are optimized for horizontal swipe. Design for thumb reach by keeping primary actions in the lower portion of cards, and let the next card peek into view to signal that the row scrolls.

![Inline carousel mobile examples](assets/mcp-apps-design-guidelines/image-07.png)

### [](#side-panel)Side panel

The side panel keeps your app open beside the conversation on web and desktop, so users can keep chatting while they watch the app update. Use the side panel for:

- Documents, boards, and maps that the user and Claude work on together

- Results the user refers to while they ask follow-up questions

- Editors and previews that change as the conversation goes on

The side panel has these constraints:

- By default, the panel opens at about half the width of the chat area, and users can resize it down to about 320px

- Your app reads the `fullscreen` display mode in the panel, as it does in full screen, so lay out by the container’s size rather than by the mode

- Icon buttons at the top of the panel take users on to full screen or back to the conversation

### [](#full-screen)Full screen

Full screen mode gives complex interactions an immersive interface. The conversation composer can remain available, so that users continue talking to your app through Claude. Use full screen for:

- Data visualizations and dashboards

- Detailed analysis tools

- Document editing

- Content that benefits from focused attention

- Rich tasks requiring more space than inline allows

![Full screen mode example](assets/mcp-apps-design-guidelines/image-08.png)

![Full screen mode with data visualization](assets/mcp-apps-design-guidelines/image-09.png)

Full screen mode has these constraints:

- Your app provides its own fullscreen button, and a close button appears in the native header bar

- Where the [side panel](#side-panel) is available, Claude also shows its own expand button above an inline app that supports `fullscreen` on web and desktop

- A fullscreen request from a click or key press in your app opens the side panel where there is one, and users go on to full screen from the panel

- The composer can stay visible, so design your UX to work with it

- No floating panels, so use collapsible sidebars, tabs, or pagination to disclose details

On mobile, your app fills the entire screen with the chat input and navigation bar overlaid on top, so keep critical UI within the safe area. Use the full viewport width, and support both portrait and landscape where it makes sense.

![Full screen mobile examples](assets/mcp-apps-design-guidelines/image-10.png)

## [](#mobile-guidelines)Mobile guidelines

MCP Apps on mobile follow the same principles as on web, but the constrained viewport and touch-based interaction require specific adaptations. On mobile, Claude renders apps in a native WebView, `WKWebView` on iOS and `WebView` on Android.
On Android, apps have no camera, microphone, or location access. On iOS, an app that requests the camera or the microphone in `_meta.ui.permissions` can use it after the user allows it. A view that Claude allows to embed a site [can’t use either](/docs/connectors/building/mcp-apps/embedded-sites#device-features-in-views-that-embed-sites). Claude on mobile doesn’t report these features in `app.getHostCapabilities()?.sandbox?.permissions`, so call the browser API, such as `getUserMedia()`, without checking that field, and handle a refusal.

### [](#host-context-for-layout)Host context for layout

The host passes layout hints to your app through `hostContext`. Apps always fill the container width, with no fixed breakpoints, so design responsively from 320px up to fullscreen using container queries and the `hostContext` CSS variables.

#### [](#safe-areas)Safe areas

Render the interactive portion of your app inside the safe area so the mobile navigation bar and chat input don’t obscure it and it respects the chat screen’s content margins. The user can’t interact with anything rendered outside the safe area, such as a button under the mobile navigation bar.
Read `hostContext.safeAreaInsets.{top, right, bottom, left}`, which are pixel values, and apply them as padding on your root container, or as `scroll-padding` on scroll-snap containers so items come to rest inside the visible region. Safe areas aren’t mobile-specific: on web and desktop the composer can overlay the bottom of an inline app, so avoid placing interactive controls flush against any edge.

![Safe area insets in full screen mode on web and mobile](assets/mcp-apps-design-guidelines/image-11.png)

#### [](#borderless-inline-content)Borderless inline content

Set `_meta.ui.prefersBorder` to `true` or `false` to control whether your content renders with a border. If you don’t set it, content renders borderless on web and bordered on mobile.
In borderless mode your content runs edge-to-edge with no host padding, so honoring `safeAreaInsets` becomes essential. The bordered card’s built-in padding otherwise absorbs most of them. Borderless works well for carousels and other horizontally scrolling content that should bleed to the screen edges while in motion: apply `safeAreaInsets.left` and `.right` as `scroll-padding-inline` on the scroll container so items at rest sit clear of the device edges but can scroll underneath them.

![Safe area insets for borderless inline apps on mobile](assets/mcp-apps-design-guidelines/image-12.png)

### [](#declare-supported-display-modes)Declare supported display modes

Declare which modes your app supports through `appCapabilities.availableDisplayModes` in `ui/initialize`. The host responds with the modes it supports, and your app can request a switch with `ui/request-display-mode`. Claude offers `inline` and `fullscreen`. For the request, its result, and the size that Claude reports, see [Show your MCP App in the side panel or full screen](/docs/connectors/building/mcp-apps/display-modes).

### [](#content-security-policy)Content security policy

All external origins are blocked by default. Declare the origins each `ui://` resource needs through `_meta.ui.csp`. Put it on the content item that your `resources/read` handler returns, with the rest of the resource’s `_meta.ui`. This `_meta` object declares one origin of each kind:

```
{
  "_meta": {
    "ui": {
      "csp": {
        "connectDomains": ["https://api.example.com"],
        "resourceDomains": ["https://cdn.example.com"],
        "frameDomains": ["https://editor.example.com"]
      }
    }
  }
}

```

Each field allows a different kind of request to the origins it lists:

- `connectDomains`: origins your app reaches with `fetch`, `XMLHttpRequest`, or a WebSocket

- `resourceDomains`: origins your app loads scripts, styles, images, fonts, media, and web workers from

- `frameDomains`: origins your app embeds in an ``. Claude also has to allow these origins for your connector, as [Embed a website in an MCP App](/docs/connectors/building/mcp-apps/embedded-sites) explains.

Start each entry with its scheme, such as `https://` or `wss://`. In `connectDomains` and `resourceDomains`, Claude drops an entry it can’t read and applies the rest. A request to a dropped origin fails with a Content Security Policy error in the browser console. If you set `baseUriDomains`, Claude ignores it and keeps the base URI on your app’s own origin.

### [](#viewport-and-layout)Viewport and layout

- Design for variable widths, from a 320pt minimum up to tablet

- Respect safe areas on notched devices

- Use full-width layouts, without side margins that waste mobile screen space

- Let content reflow gracefully, and avoid fixed-width layouts

![Viewport and layout do's and don'ts](assets/mcp-apps-design-guidelines/image-13.png)

### [](#touch-targets)Touch targets

- Minimum tap target of 44 x 44pt, per the Apple HIG and Material guidelines

- Sufficient spacing between interactive elements to prevent mis-taps

- Larger, thumb-friendly buttons rather than small text links

- Primary actions within natural thumb reach, in the lower portion of the screen

![Touch target do's and don'ts](assets/mcp-apps-design-guidelines/image-14.png)

### [](#scrolling-and-gestures)Scrolling and gestures

On mobile touch devices, the conversation view owns vertical scrolling. When your app is rendered inline, vertical pan gestures that start inside it go to the conversation scroll instead of to your content, so a tall widget can’t trap the user. The host also caps inline height and clips content that exceeds it, so fit your inline app to its content height rather than relying on an internal vertical scroll container.
Horizontal gestures, such as swiping a carousel or panning a map, and taps work normally.
If your app needs its own vertically scrollable viewport, request fullscreen presentation with `ui/request-display-mode` instead of rendering inline, as described in [Full screen](#full-screen).

### [](#transitions)Transitions

- Inline cards expand to fullscreen with a smooth transition

- Provide a clear visual affordance for expansion, such as a fullscreen button or tap-to-expand

- Closing fullscreen returns to the conversation at the same scroll position

![Transition from inline card to full screen](assets/mcp-apps-design-guidelines/image-15.png)

### [](#dark-mode)Dark mode

All views must support both light and dark themes. Use the host’s style tokens, which adapt automatically, and never hardcode colors. Test both modes.

![Dark mode examples on mobile](assets/mcp-apps-design-guidelines/image-16.png)

### [](#loading-states)Loading states

Show skeleton screens while content loads, and match the layout structure of the final content so the swap is smooth. Avoid spinners for inline content, because skeletons feel more native.

![Loading state examples on mobile](assets/mcp-apps-design-guidelines/image-17.png)

## [](#visual-design)Visual design

MCP Apps should feel native to their environment while maintaining consistent visual hierarchy and accessibility standards. You can still express your brand through accent colors, custom controls, and content.

### [](#color)Color

Use host tokens for all structural elements: backgrounds, text, borders, and icons. You can use your own brand colors for accents and identity, but the core UI should use the provided palette.

![Color token examples for light and dark mode](assets/mcp-apps-design-guidelines/image-18.png)

### [](#typography)Typography

Stick to the three-level size scale of heading, body, and caption, and the two weights of regular and emphasized. This creates clear hierarchy without visual noise.

![Typography scale examples](assets/mcp-apps-design-guidelines/image-19.png)

The Figma Community File uses Anthropic Sans and Anthropic Serif. When your app runs inside Claude, the host client provides Anthropic Sans at runtime through style variables. For local development, [download and install the fonts](https://brand.anthropic.com/typography).

### [](#borders)Borders

Use a limited set of corner radii and border thicknesses to keep your app feeling native to the surrounding UI.

![Border radius examples](assets/mcp-apps-design-guidelines/image-20.png)

### [](#icons)Icons

Use monochromatic, outlined icons that match the host’s icon color tokens. Icons should support understanding rather than be essential to it.

![Icon style examples](assets/mcp-apps-design-guidelines/image-21.png)

### [](#declare-an-app-icon-for-claude)Declare an app icon for Claude

Claude can show an icon of your own for an MCP App, in place of your connector’s icon or your listing’s logo. The icon can appear in the title bar in the side panel and in full screen, and on the view’s tab where the panel shows views as tabs. Where the app has an [entry point](/docs/connectors/building/mcp-apps/entry-points), the icon can also appear on the app’s tile on the [**Artifacts**](https://claude.ai/artifacts) page. Declared icons aren’t available in every organization or conversation.
Declare the icon in the `icons` list of your server’s `serverInfo`, as an inline `data:` URI:

```
import { readFileSync } from "node:fs";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

const icon = {
  src: `data:image/png;base64,${readFileSync("icon.png").toString("base64")}`,
  mimeType: "image/png",
};

const server = new McpServer({
  name: "board",
  version: "1.0.0",
  icons: [icon],
});

```

Your server’s `initialize` result then holds the icon in `serverInfo.icons`.
These have to hold:

- **Source**: an inline `data:` URI in `src`. Claude doesn’t fetch an icon from a URL. An `https:` entry for other clients can stay in the list, after the inline one

- **Format**: `data:image/png;base64,` or `data:image/jpeg;base64,`. Claude removes an inline SVG entry from `serverInfo`

- **Size**: keep the icon to 64 to 128 px and under 10 KB. Declare one inline icon in `serverInfo`, where the whole object, icons included, can take about 16,000 characters of JSON. Beyond that, Claude drops all of it

- **Connector**: the connector has a [Verified](/docs/connectors/verification#verified) listing, or it’s a custom connector whose address matches no directory listing

- **Names**: the tool’s [title](/docs/connectors/building/mcp-apps/entry-points#set-the-title-name-and-description-of-the-marked-tool), and a custom connector’s name, leave out Claude’s name and Anthropic’s name

When no declared icon meets the requirements, Claude shows the listing’s logo or the connector’s icon, and shows no error. If your icon meets the requirements and doesn’t appear, your organization may not have access, or the conversation may not offer it.
To give each app its own icon, add an `icons` list to the tool that opens the app, in your server’s `tools/list` result. Claude uses the tool’s icon before the server’s. To check that the field is there, [list your server’s tools](/docs/connectors/building/testing#validate-with-mcp-inspector).
Version 1 of the TypeScript SDK (`@modelcontextprotocol/sdk`), which the [quickstart](/docs/connectors/building/mcp-apps/quickstart) uses, doesn’t send a tool’s `icons` through `registerTool` or `registerAppTool`. With it, use `serverInfo`, which gives all your apps one icon, or answer `tools/list` yourself. Version 2 (`@modelcontextprotocol/server`) sends them through `registerTool`, and through `registerAppTool` in JavaScript.

### [](#spacing)Spacing

Maintain generous padding and logical groupings. Balance information density with readability, adapting to viewport constraints.

### [](#accessibility)Accessibility

Your app must be usable by everyone. Maintain high contrast at WCAG AA minimum, support keyboard navigation, and provide text alternatives for visual content. Test with assistive technologies.

## [](#interaction-patterns)Interaction patterns

Some interactions belong inside your app and others belong in Claude’s chat input. Drawing that boundary correctly, revealing complexity progressively, and keeping controls visible make your app feel cohesive with the conversation.

### [](#decide-between-app-and-chat-interactions)Decide between app and chat interactions

Handle these within your app:

- Direct manipulation like sliders, toggles, and selections

- Filtering or sorting data you’re already displaying

- Expanding and collapsing content sections

- Confirming or executing a prepared action, such as “Mark complete,” “Send,” or “Save”

- Interacting with visualizations, like hover states or clicking data points

Push these to the chat input:

- Text entry and freeform input

- Follow-up questions or requests for clarification

- Requests to modify, refine, or redo something

- Navigation to different contexts or topics

- Anything that benefits from Claude’s interpretation

If the interaction requires language understanding or generates a response from Claude, it goes through chat. If it’s a direct UI action on content your app already controls, handle it in the app.
When your app loads again, it starts from your HTML, so store on your server anything that you need to keep.

### [](#reveal-complexity-progressively)Reveal complexity progressively

Reveal complexity only when users need it. The inline card might show a summary, and fullscreen mode can offer the detailed view.

### [](#prefer-visible-controls-over-hidden-menus)Prefer visible controls over hidden menus

Prefer controls with visible options, such as segmented buttons, toggle chips, and inline tabs, over menus and dropdowns. Menus conflict with the host container and are harder to use on mobile.

## [](#style-variables)Style variables

MCP Apps automatically receive style variables from the host client. Reference these CSS custom properties to create interfaces that feel native to Claude. [Blend your MCP App with Claude’s theme](/docs/connectors/building/mcp-apps/transparent-theming) shows how to apply them at runtime.

### [](#color-tokens)Color tokens

Color tokens cover backgrounds, text, and borders, and semantic accent colors signal status. All tokens automatically adapt to light and dark mode.
 |  | Light mode | Dark mode

 | **Background** |  |

 | `color-background-primary` | `#FFFFFF` | `#30302E`

 | `color-background-secondary` | `#F5F4ED` | `#262624`

 | `color-background-tertiary` | `#FAF9F5` | `#141413`

 | `color-background-inverse` | `#141413` | `#FAF9F5`

 | `color-background-ghost` | `#FFFFFF (0%)` | `#30302E (0%)`

 | `color-background-info` | `#D6E4F6` | `#253E5F`

 | `color-background-danger` | `#F7ECEC` | `#602A28`

 | `color-background-success` | `#E9F1DC` | `#1B4614`

 | `color-background-warning` | `#F6EEDF` | `#483A0F`

 | `color-background-disabled` | `#FFFFFF (50%)` | `#30302E (50%)`

 | **Text** |  |

 | `color-text-primary` | `#141413` | `#FAF9F5`

 | `color-text-secondary` | `#3D3D3A` | `#C2C0B6`

 | `color-text-tertiary` | `#73726C` | `#9C9A92`

 | `color-text-inverse` | `#FFFFFF` | `#141413`

 | `color-text-ghost` | `#73726C (50%)` | `#9C9A92 (50%)`

 | `color-text-info` | `#3266AD` | `#80AADD`

 | `color-text-danger` | `#7F2C28` | `#EE8884`

 | `color-text-success` | `#265B19` | `#7AB948`

 | `color-text-warning` | `#5A4815` | `#D1A041`

 | `color-text-disabled` | `#141413 (50%)` | `#FAF9F5 (50%)`

 | **Border** |  |

 | `color-border-primary` | `#1F1E1D (40%)` | `#DEDCD1 (40%)`

 | `color-border-secondary` | `#1F1E1D (30%)` | `#DEDCD1 (30%)`

 | `color-border-tertiary` | `#1F1E1D (15%)` | `#DEDCD1 (15%)`

 | `color-border-inverse` | `#FFFFFF (30%)` | `#141413 (15%)`

 | `color-border-ghost` | `#1F1E1D (0%)` | `#DEDCD1 (0%)`

 | `color-border-info` | `#4682D5` | `#4682D5`

 | `color-border-danger` | `#A73D39` | `#CD5C58`

 | `color-border-success` | `#437426` | `#599130`

 | `color-border-warning` | `#805C1F` | `#A87829`

 | `color-border-disabled` | `#1F1E1D (10%)` | `#DEDCD1 (10%)`

 | **Ring** |  |

 | `color-ring-primary` | `#141413 (70%)` | `#FAF9F5 (70%)`

 | `color-ring-secondary` | `#3D3D3A (70%)` | `#C2C0B6 (70%)`

 | `color-ring-inverse` | `#FFFFFF (70%)` | `#141413 (70%)`

 | `color-ring-info` | `#3266AD (50%)` | `#80AADD (50%)`

 | `color-ring-danger` | `#A73D39 (50%)` | `#CD5C58 (50%)`

 | `color-ring-success` | `#437426 (50%)` | `#599130 (50%)`

 | `color-ring-warning` | `#805C1F (50%)` | `#A87829 (50%)`

### [](#typography-tokens)Typography tokens

Typography tokens include the font family, sizes, weights, and line heights.
 | Family |

 | `font-sans` | `"Anthropic Sans, sans-serif"`

 | `font-mono` | `"ui-monospace, monospace"`

 | **Weight** |

 | `font-weight-normal` | `400`

 | `font-weight-medium` | `500`

 | `font-weight-semibold` | `600`

 | `font-weight-bold` | `700`

 | **Size** |

 | `font-text-xs-size` | `12px`

 | `font-text-sm-size` | `14px`

 | `font-text-md-size` | `16px`

 | `font-text-lg-size` | `20px`

 | `font-heading-xs-size` | `12px`

 | `font-heading-sm-size` | `14px`

 | `font-heading-md-size` | `16px`

 | `font-heading-lg-size` | `20px`

 | `font-heading-xl-size` | `24px`

 | `font-heading-2xl-size` | `28px`

 | `font-heading-3xl-size` | `36px`

 | **Line-height** |

 | `font-text-xs-line-height` | `1.4`

 | `font-text-sm-line-height` | `1.4`

 | `font-text-md-line-height` | `1.4`

 | `font-text-lg-line-height` | `1.25`

 | `font-heading-xs-line-height` | `1.4`

 | `font-heading-sm-line-height` | `1.4`

 | `font-heading-md-line-height` | `1.4`

 | `font-heading-lg-line-height` | `1.25`

 | `font-heading-xl-line-height` | `1.25`

 | `font-heading-2xl-line-height` | `1.1`

 | `font-heading-3xl-line-height` | `1`

### [](#radius-tokens)Radius tokens

Radius tokens provide border radius values.
 | Radius |

 | `border-radius-xs` | `4px`

 | `border-radius-sm` | `6px`

 | `border-radius-md` | `8px`

 | `border-radius-lg` | `10px`

 | `border-radius-xl` | `12px`

 | `border-radius-full` | `9999px`

### [](#border-width-tokens)Border width tokens

Border width tokens provide border width values.
 |  |

 | `border-width-regular` | `0.5px`

### [](#shadow-tokens)Shadow tokens

Shadow tokens provide drop-shadow values.
 |  |

 | `shadow-hairline` | `0 1px 2px 0 rgba(0, 0, 0, 0.05)`

 | `shadow-sm` | `0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px -1px rgba(0, 0, 0, 0.1)`

 | `shadow-md` | `0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)`

 | `shadow-lg` | `0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1)`

### [](#example-usage)Example usage

This CSS applies the host tokens to an app container, a card, and a button:

```
.my-app {
  background: var(--color-background-primary);
  color: var(--color-text-primary);
  font-size: var(--font-text-md-size);
  line-height: var(--font-text-md-line-height);
}

.card {
  background: var(--color-background-secondary);
  border-color: var(--color-border-primary);
  border-width: var(--border-width-regular);
  border-radius: var(--border-radius-md);
}

.button {
  background: var(--color-background-inverse);
  color: var(--color-text-inverse);
  font-weight: var(--font-weight-semibold);
  border-radius: var(--border-radius-md);
}

```

## [](#related-resources)Related resources

- [Blend your MCP App with Claude’s theme](/docs/connectors/building/mcp-apps/transparent-theming): apply the style variables and keep your background transparent

- [Set `ui.domain` for Claude](/docs/connectors/building/mcp-apps/getting-started#set-ui-domain-for-claude): compute the sandbox origin Claude expects for your app

- [Submit a connector](/docs/connectors/building/submission#carousel-screenshots-for-mcp-apps): screenshot specifications for listing an MCP App in the directory

[Add a UI to your server](/docs/connectors/building/mcp-apps/quickstart)[Display modes](/docs/connectors/building/mcp-apps/display-modes)

[Claude.ai Documentation home page ![light logo](assets/mcp-apps-design-guidelines/image-01.svg) ![dark logo](assets/mcp-apps-design-guidelines/image-02.svg)](/docs)[x](https://x.com/AnthropicAI)[linkedin](https://www.linkedin.com/company/anthropicresearch)

Company

[Anthropic](https://www.anthropic.com/company)[Careers](https://www.anthropic.com/careers)[Economic Futures](https://www.anthropic.com/economic-futures)[Research](https://www.anthropic.com/research)[News](https://www.anthropic.com/news)[Trust center](https://trust.anthropic.com/)[Transparency](https://www.anthropic.com/transparency)

Help and security

[Availability](https://www.anthropic.com/supported-countries)[Status](https://status.anthropic.com/)[Support center](https://support.claude.com/)

Learn

[Courses](https://academy.claude.com/)[MCP connectors](https://claude.com/partners/mcp)[Customer stories](https://www.claude.com/customers)[Engineering blog](https://www.anthropic.com/engineering)[Events](https://www.anthropic.com/events)[Powered by Claude](https://claude.com/partners/powered-by-claude)[Service partners](https://claude.com/partners/services)[Startups program](https://claude.com/programs/startups)

Terms and policies

[Privacy policy](https://www.anthropic.com/legal/privacy)[Disclosure policy](https://www.anthropic.com/responsible-disclosure-policy)[Usage policy](https://www.anthropic.com/legal/aup)[Commercial terms](https://www.anthropic.com/legal/commercial-terms)[Consumer terms](https://www.anthropic.com/legal/consumer-terms)
