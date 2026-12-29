Source: https://claude.com/resources/articles/skills-over-mcp-tasks-and-more

[Skip to main content](#main-content)[](/)Product

Products

- [Claude](/product/overview)

- [Claude Code](/product/claude-code)

- [Claude Cowork](/product/cowork)

- [Claude Duet](/product/claude-duet)

- [Claude Platform](/platform/api)

- [Claude Tag](/product/tag)

Specialized

- [Claude Security](/product/claude-security)

- [Claude Science](/product/claude-science)

Capabilities

- [Artifacts](/features/artifacts)

- [Plugins](/marketplace/plugins)

- [Skills](/skills)

Extensions

- [Claude in Chrome](/claude-in-chrome)

- [Claude for Google Workspace](/claude-for-google-workspace)

- [Claude for Microsoft 365](/claude-for-microsoft-365)

Models

- [Mythos (including Fable)](https://www.anthropic.com/claude/mythos)

- [Opus](https://www.anthropic.com/claude/opus)

- [Sonnet](https://www.anthropic.com/claude/sonnet)

- [Haiku](https://www.anthropic.com/claude/haiku)

[Import to Claude](/import-memory)

[Download apps](/download)

[Login (opens in new tab)](https://claude.ai/login)

Developers

Build with

- [Claude Code](/product/claude-code)

- [Claude Platform](/platform/api)

- [Claude Ship](/product/claude-ship)

- [Code Review](/product/code-review)

- [Managed Agents](/platform/claude-managed-agents)

For developers

- [Changelog](https://claude.com/changelog?product=claude-code&product=claude-managed-agents&product=claude-developer-platform)

- [Claude Academy](https://academy.claude.com/)

- [Community](/community)

- [Cookbooks](https://platform.claude.com/cookbook/)

- [Developer blog](https://claude.dev/)

- [Platform Docs](https://platform.claude.com/docs/en/home)

[Developer docs](https://code.claude.com/docs/en/overview)

[Console](https://platform.claude.com/)

Enterprise

Enterprise

- [Overview](/solutions/enterprise)

- [Claude Code for Enterprise](/product/claude-code/enterprise)

- [Claude Platform](/platform/api)

- [Claude Ship](/product/claude-ship)

Use Cases

- [AI Agents](/solutions/agents)

- [Coding](/solutions/coding)

- [Commerce](/solutions/commerce)

Departments

- [Customer support](/solutions/customer-support)

- [Cybersecurity](/solutions/cybersecurity)

- [Legal](/solutions/legal)

- [Sales](/solutions/sales)

Industries

- [Financial advisors](/solutions/financial-advisors)

- [Financial services](/solutions/financial-services)

- [Government](/solutions/government)

- [Healthcare](/solutions/healthcare)

- [Higher education](/solutions/education)

- [K-12 teachers](/solutions/teachers)

- [Life sciences](/solutions/life-sciences)

- [Manufacturing](/solutions/manufacturing)

- [Nonprofits](/solutions/nonprofits)

More for enterprises

- [Claude Partner Network](/partners)

- [Startup program](/programs/startups)

[Browse marketplace](/marketplace)

[Customers](/customers?fcdaa149_sort_date=desc&38d7aa68_sort_date=desc)

[Contact sales](/contact-sales)

Resources

Insights

- [Resources](/resources)

- [Articles](/resources/articles)

- [Webinars](/resources/webinars)

- [Changelog](/changelog)

- [Customer stories](/customers)

- [Marketplace](/marketplace)

- [Anthropic news](https://www.anthropic.com/news)

Learn

- [Claude Academy](https://academy.claude.com/)

- [Courses](https://academy.claude.com/courses)

- [Tutorials](https://academy.claude.com/tutorials)

- [Use cases](https://academy.claude.com/use-cases)

Connect

- [Events](https://www.anthropic.com/events)

- [Community](/community)

Pricing

- [Overview](/pricing)

- [API](/pricing#api)

[Login](https://claude.ai/login)[Contact sales](/contact-sales)[Try Claude](https://claude.ai)

[Claude Resources](/resources)/MCP servers can now ship skills, run tasks, and more with Claude

[Home](/resources)[Articles](/resources/articles)[Guides](/resources/guides)[Webinars](/resources/webinars)[Videos](/resources/videos)

[Home](/resources)[Articles](/resources/articles)[Guides](/resources/guides)[Webinars](/resources/webinars)[Videos](/resources/videos)

Search

# MCP servers can now ship skills, run tasks, and more with Claude

-

Category [Product updates](/resources/product-updates)

-

Product Claude apps, Claude Platform

-

Date November 24, 2026

-

Reading time 6 min

-

ShareCopy link

Contents

- [Ship expertise alongside tools with Skills over MCP](#ship-expertise-alongside-tools-with-skills-over-mcp)

- [MCP servers can now take on long-running, interactive work with Claude](#mcp-servers-can-now-take-on-long-running-interactive-work-with-claude)

- [Add support to your plugins today](#add-support-to-your-plugins-today)

- [Built on stronger foundations for connecting agents in production](#built-on-stronger-foundations-for-connecting-agents-in-production)

- [Thank you to the MCP community](#thank-you-to-the-mcp-community)

***Update, December 18, 2026:** Skills over MCP is now generally available. [Learn more](https://claude.com/changelog/skills-from-mcp-servers-are-generally-available).*

Skills over MCP is now in public beta in Claude, so MCP servers can ship skills alongside their tools. We're also giving servers ways to handle longer, more interactive work with Claude: Tasks and Elicitation are now generally available, and File Uploads is rolling out soon.

Two years ago, Anthropic [launched the Model Context Protocol (MCP)](https://www.anthropic.com/news/model-context-protocol) as a new standard for connecting AI agents to the systems where data lives. The spec has kept evolving to meet the connectivity needs of agents in production, and is becoming foundational for agentic messaging and orchestration.

With today’s updates, Claude can work with a server more like it works with another agent: learning from it, delegating to it, and exchanging input and files along the way.

## Ship expertise alongside tools with Skills over MCP

Tool names and descriptions tell Claude what a server can do, but don't cover how to handle specific use cases. With [Skills over MCP](https://modelcontextprotocol.io/extensions/skills/overview), servers can publish skills alongside their tools to help Claude take on longer, multi-step work. Claude loads a skill only when it's needed, keeping context use low. Skills update with the server, so developers can ship tools and guidance together and users have nothing separate to install.

Skills can cover best practices, step-by-step workflows, or even playbooks tailored to a user's account or organization. Using Skills over MCP:

- [Shopify](https://claude.com/marketplace/connectors/shopify) helps Claude design and update a merchant's online store end to end.

- [HubSpot](https://claude.com/marketplace/connectors/hubspot) onboards customers and gets them set up in Claude.

- [Atlassian](https://claude.com/marketplace/connectors/atlassian) helps Claude draw on deep organizational context for insights and work analysis.

- [Carta](https://claude.com/marketplace/connectors/carta) will help Claude draft and issue equity from an uploaded document (coming soon).

Skills over MCP is generally available in Claude and Claude Code, on by default for Pro, Max, and Ultra plans. On Team and Enterprise plans, it is off by default, and your organization can turn it on.

![Skills over MCP (beta): an MCP server ships three layers to Claude. Skills carry domain knowledge tailored to each user or org, tools are actions Claude can take, and resources are context Claude can pull in. Skills load only when needed and update with the server.](assets/skills-over-mcp-tasks-and-more/image-01.png)

## MCP servers can now take on long-running, interactive work with Claude

Agents in production are taking on longer, more consequential jobs. Servers can now support that work by running it in the background, checking in with users, and receiving files from Claude.

**Hand off long-running work with** **[Tasks](https://modelcontextprotocol.io/extensions/tasks/overview).** Tool calls used to have to finish before Claude could move on. With Tasks, servers can run operations that take time, or even full agent loops, while Claude keeps working and picks up the result when it's ready. Using Tasks, [ZoomInfo](https://claude.com/marketplace/connectors/zoominfo) runs deeper accounts and contact research that previously took several prompts.

![Tasks: Claude hands off a long-running job to an MCP server, keeps working, and picks up the result when it's ready.](assets/skills-over-mcp-tasks-and-more/image-02.png)

**Ask for input mid-call with** **[Elicitation](https://modelcontextprotocol.io/specification/2026-07-28/client/elicitation).** Some actions need a user’s sign-off, like spending money or deleting data. With Elicitation, a server can pause to ask the user for input through a form or link, then continue where it left off. Using Elicitation:

- [Supabase](https://claude.com/marketplace/connectors/supabase) confirms costs before creating a paid project and before running destructive SQL.

- [Railway](https://claude.com/marketplace/connectors/railway) asks before making potentially destructive changes, like removing a service.

- [GitHub](https://claude.com/marketplace/plugins/github) has users enter a repository's name before an agent deletes it.

Tasks and Elicitation are now generally available in Claude and Claude Code for Pro, Max, and Ultra plans, and rolling out to Team and Enterprise organizations.

**Send and receive files with** **[File Uploads](https://github.com/modelcontextprotocol/experimental-ext-file-uploads).** Claude will be able to pass files to MCP servers, not just text. The File Uploads extension sends PDFs, spreadsheets, and images to a server without passing them through the context window.

File Uploads is rolling out soon in Claude and Claude Code to Pro, Max, Ultra, and eligible Team and Enterprise plans.

## Add support to your plugins today

These features are part of the open MCP spec and its extensions, so a server that supports them works in any compatible client, not just Claude. To add support, see the docs for [Skills over MCP](https://code.claude.com/docs/en/mcp#use-skills-from-mcp-servers), [Tasks](https://code.claude.com/docs/en/mcp#mcp-tasks-for-server-authors), [Elicitation](https://code.claude.com/docs/en/mcp#respond-to-mcp-elicitation-requests), and [File Uploads](https://claude.com/docs/connectors/building/files?open_in_browser=1).

## Built on stronger foundations for connecting agents in production

Thanks to contributions from across the AI ecosystem, MCP now sees over 700 million monthly SDK downloads, and there are over 10,000 MCP connectors for Claude. We've worked with the MCP community to improve how MCP works in Claude. Over the past year, it has become:

- **More token efficient:** [Tool search](https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-search-tool) loads tool definitions only when needed, which can cut the context they use by over 85% in multi-server setups.

- **Easier to scale:** The [latest MCP spec](https://claude.com/resources/articles/bringing-mcp-2026-07-28-to-claude) is stateless and supported across Claude products, making it easier to build servers and maintain their reliability as they grow.

- **Simpler to authorize:** The [Enterprise Managed Auth](https://claude.com/docs/connectors/building/enterprise-managed-auth) extension lets admins authorize supported servers once, so users connect automatically.

- **More interactive:** The [MCP Apps](https://claude.com/docs/connectors/building/mcp-apps/quickstart) extension brings full interfaces into Claude, beside the conversation or full screen.

Together, these improvements make MCP easier to build on and adopt, and give the standard a strong base to continue evolving for the needs of agents in production.

## Thank you to the MCP community

MCP is an open standard, hosted by the [Agentic AI Foundation](https://aaif.io/) and shaped by the people who build on it. [Two years of progress](https://blog.modelcontextprotocol.io/posts/mcp-turns-two) came from the maintainers, contributors, and developers who wrote the spec, built the SDKs, shipped servers, and added client support. Thank you for making MCP what it is today.

## Keep exploring

Explore more product news and best practices for teams building with Claude.

[Explore all resources](/resources)

[Article Dec 21, 2026 ### Claude Opus 5.6 and Claude Sonnet 5.6 More thorough, more perceptive models for the work teams do most. Claude Opus 5.6 brings new depth to complex coding and 3D design, and Claude Sonnet 5.6 can bring higher quality to everyday reports, reviews, and bug fixes. Claude apps 2 more: Claude Code and Claude PlatformClaude CodeClaude Platform (opens in new tab)](https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6)[Article Dec 21, 2026 ### Turn ideas into physical objects with Claude 3D Builds Go from idea to 3D model with Claude 3D Builds, now in beta. Claude apps](/resources/articles/claude-3d-builds)[Article Dec 17, 2026 ### Offer zero data retention with Enterprise Frontier Safeguards to your eligible customers Claude Platform](/resources/articles/offer-zero-data-retention-with-enterprise-frontier-safeguards)[Article Dec 17, 2026 ### Talk instead of type with Claude in more apps and languages Dictate in almost any app on your computer, have Claude help you write, and translate conversations out loud. Claude apps](/resources/articles/talk-instead-of-type)[Article Dec 16, 2026 ### Let users sign up and connect to your plugin with their Claude account Developers can now add Claude as a sign in option for their plugin. Available today in beta. Claude apps](/resources/articles/connect-plugins-with-claude-account)[Article Dec 16, 2026 ### Advancing Claude for Microsoft 365 Claude Enterprise](/resources/articles/claude-for-microsoft-365-enterprise)

View more

## Transform how your organization operates with Claude

[See pricing](/pricing#api)[Contact sales](/contact-sales)

### Get the developer newsletter

Product updates, how-tos, community spotlights, and more. Delivered monthly to your inbox.

Please provide your email address if you'd like to receive our monthly developer newsletter. By submitting, you acknowledge the Anthropic [Privacy Policy(opens in new tab)](https://www.anthropic.com/legal/privacy) and can unsubscribe at any time.

[](/)

© 2026 Anthropic PBC

## Products

- [Claude](/product/overview)

- [Claude Code](/product/claude-code)

- [Claude Cowork](/product/cowork)

- [Claude Duet](/product/claude-duet)

- [Claude Tag](/product/tag)

- [Claude Science](/product/claude-science)

- [Claude Security](/product/claude-security)

- [Claude Ship](/product/claude-ship)

- [Code Review](/product/code-review)

- [Download app](/download)

- [Pricing](/pricing)

- [Log in](https://claude.ai/login)

## Capabilities

- [Artifacts](/features/artifacts)

- [Plugins](/marketplace/plugins)

- [Skills](/skills)

## Extensions

- [Claude in Chrome](/claude-in-chrome)

- [Claude for Google Workspace](/claude-for-google-workspace)

- [Claude for Microsoft 365](/claude-for-microsoft-365)

## Models

- [Mythos (including Fable)](https://www.anthropic.com/claude/mythos)

- [Opus](https://www.anthropic.com/claude/opus)

- [Sonnet](https://www.anthropic.com/claude/sonnet)

- [Haiku](https://www.anthropic.com/claude/haiku)

## Enterprise

- [Overview](/solutions/enterprise)

- [Claude Code for Enterprise](/product/claude-code/enterprise)

## Departments

- [Customer support](/solutions/customer-support)

- [Cybersecurity](/solutions/cybersecurity)

- [Legal](/solutions/legal)

- [Sales](/solutions/sales)

## Industries

- [Financial advisors](/solutions/financial-advisors)

- [Financial services](/solutions/financial-services)

- [Government](/solutions/government)

- [Healthcare](/solutions/healthcare)

- [Higher education](/solutions/education)

- [K-12 teachers](/solutions/teachers)

- [Life sciences](/solutions/life-sciences)

- [Manufacturing](/solutions/manufacturing)

- [Nonprofits](/solutions/nonprofits)

- [Small business](/solutions/small-business)

## Programs

- [Campus](/programs/campus)

- [Frontier Academy](/programs/frontier-academy)

- [Scientists](/programs/team-plan-for-scientists)

- [Startups](/programs/startups)

## Developers

- [Developer docs](https://code.claude.com/docs/en/overview)

- [Developer blog](https://claude.dev)

- [Community](/community)

- [Console](https://platform.claude.com/docs/en/home)

- [Engineering at Anthropic](https://www.anthropic.com/engineering)

## Platform

- [Overview](/platform/api)

- [Marketplace](/marketplace)

- [Claude on AWS](/partners/claude-on-aws)

- [Google Cloud](/partners/google-cloud)

- [Microsoft Foundry](/partners/microsoft-foundry)

- [Managed Agents](/platform/claude-managed-agents)

## Resources

- [Overview](/resources)

- [Articles](/resources/articles)

- [Webinars](/resources/webinars)

- [Changelog](/changelog)

- [Claude partner network](/partners)

- [Claude Academy](https://academy.claude.com/)

- [Customer stories](/customers)

- [Events](https://www.anthropic.com/events)

- [Powered by Claude](/partners/powered-by-claude)

- [Service partners](/marketplace/service-partners)

## Help and security

- [Availability](https://www.anthropic.com/legal/supported-regions)

- [Check files](/check-files)

- [Regional compliance](/regional-compliance)

- [Report abuse](/form/anthropic-content-reporting)

- [Security and compliance](https://trust.anthropic.com/)

- [Status](https://status.anthropic.com/)

- [Support center](https://support.claude.com/en/)

## Company

- [Anthropic](https://www.anthropic.com/)

- [Careers](https://www.anthropic.com/careers)

- [Policy](https://www.anthropic.com/policy)

- [Research](https://www.anthropic.com/research)

- [Anthropic news](https://www.anthropic.com/news)

- [Policy on the AI Exponential](https://www.anthropic.com/policy-on-the-ai-exponential)

- [Responsible Scaling Policy](https://www.anthropic.com/news/announcing-our-updated-responsible-scaling-policy)

- [Transparency](https://anthropic.com/transparency)

## Terms and policies

- Privacy choices

- [Privacy policy](https://www.anthropic.com/legal/privacy)

- [Responsible disclosure policy](https://www.anthropic.com/responsible-disclosure-policy)

- [Terms of service: Commercial](https://www.anthropic.com/legal/commercial-terms)

- [Terms of service: Consumer](https://www.anthropic.com/legal/consumer-terms)

- [Terms of Service: US K-12](https://anthropic.com/legal/k12-terms)

- [Data Processing Agreement: US K-12](https://anthropic.com/legal/k12-dpa)

- [Usage Policy](https://www.anthropic.com/legal/aup)

## Products

- [Claude](/product/overview)

- [Claude Code](/product/claude-code)

- [Claude Cowork](/product/cowork)

- [Claude Duet](/product/claude-duet)

- [Claude Tag](/product/tag)

- [Claude Science](/product/claude-science)

- [Claude Security](/product/claude-security)

- [Claude Ship](/product/claude-ship)

- [Code Review](/product/code-review)

- [Download app](/download)

- [Pricing](/pricing)

- [Log in](https://claude.ai/login)

## Capabilities

- [Artifacts](/features/artifacts)

- [Plugins](/marketplace/plugins)

- [Skills](/skills)

## Extensions

- [Claude in Chrome](/claude-in-chrome)

- [Claude for Google Workspace](/claude-for-google-workspace)

- [Claude for Microsoft 365](/claude-for-microsoft-365)

## Models

- [Mythos (including Fable)](https://www.anthropic.com/claude/mythos)

- [Opus](https://www.anthropic.com/claude/opus)

- [Sonnet](https://www.anthropic.com/claude/sonnet)

- [Haiku](https://www.anthropic.com/claude/haiku)

## Enterprise

- [Overview](/solutions/enterprise)

- [Claude Code for Enterprise](/product/claude-code/enterprise)

## Departments

- [Customer support](/solutions/customer-support)

- [Cybersecurity](/solutions/cybersecurity)

- [Legal](/solutions/legal)

- [Sales](/solutions/sales)

## Industries

- [Financial advisors](/solutions/financial-advisors)

- [Financial services](/solutions/financial-services)

- [Government](/solutions/government)

- [Healthcare](/solutions/healthcare)

- [Higher education](/solutions/education)

- [K-12 teachers](/solutions/teachers)

- [Life sciences](/solutions/life-sciences)

- [Manufacturing](/solutions/manufacturing)

- [Nonprofits](/solutions/nonprofits)

- [Small business](/solutions/small-business)

## Programs

- [Campus](/programs/campus)

- [Frontier Academy](/programs/frontier-academy)

- [Scientists](/programs/team-plan-for-scientists)

- [Startups](/programs/startups)

## Developers

- [Developer docs](https://code.claude.com/docs/en/overview)

- [Developer blog](https://claude.dev)

- [Community](/community)

- [Console](https://platform.claude.com/docs/en/home)

- [Engineering at Anthropic](https://www.anthropic.com/engineering)

## Platform

- [Overview](/platform/api)

- [Marketplace](/marketplace)

- [Claude on AWS](/partners/claude-on-aws)

- [Google Cloud](/partners/google-cloud)

- [Microsoft Foundry](/partners/microsoft-foundry)

- [Managed Agents](/platform/claude-managed-agents)

## Resources

- [Overview](/resources)

- [Articles](/resources/articles)

- [Webinars](/resources/webinars)

- [Changelog](/changelog)

- [Claude partner network](/partners)

- [Claude Academy](https://academy.claude.com/)

- [Customer stories](/customers)

- [Events](https://www.anthropic.com/events)

- [Powered by Claude](/partners/powered-by-claude)

- [Service partners](/marketplace/service-partners)

## Help and security

- [Availability](https://www.anthropic.com/legal/supported-regions)

- [Check files](/check-files)

- [Regional compliance](/regional-compliance)

- [Report abuse](/form/anthropic-content-reporting)

- [Security and compliance](https://trust.anthropic.com/)

- [Status](https://status.anthropic.com/)

- [Support center](https://support.claude.com/en/)

## Company

- [Anthropic](https://www.anthropic.com/)

- [Careers](https://www.anthropic.com/careers)

- [Policy](https://www.anthropic.com/policy)

- [Research](https://www.anthropic.com/research)

- [Anthropic news](https://www.anthropic.com/news)

- [Policy on the AI Exponential](https://www.anthropic.com/policy-on-the-ai-exponential)

- [Responsible Scaling Policy](https://www.anthropic.com/news/announcing-our-updated-responsible-scaling-policy)

- [Transparency](https://anthropic.com/transparency)

## Terms and policies

- Privacy choices

- [Privacy policy](https://www.anthropic.com/legal/privacy)

- [Responsible disclosure policy](https://www.anthropic.com/responsible-disclosure-policy)

- [Terms of service: Commercial](https://www.anthropic.com/legal/commercial-terms)

- [Terms of service: Consumer](https://www.anthropic.com/legal/consumer-terms)

- [Terms of Service: US K-12](https://anthropic.com/legal/k12-terms)

- [Data Processing Agreement: US K-12](https://anthropic.com/legal/k12-dpa)

- [Usage Policy](https://www.anthropic.com/legal/aup)

© 2026 Anthropic PBC

[](https://x.com/claudeai)[](https://www.threads.com/@claudeai)[](https://www.linkedin.com/showcase/claude/)[](https://www.youtube.com/@anthropic-ai)[](https://www.instagram.com/claudeai)

[Add to Preferred Sources](https://www.google.com/preferences/source?q=claude.com)

English

- English

- 日本語

- Deutsch

- Français

- 한국어

- Italiano

- Español
