Source: https://claude.com/resources/articles/message-threads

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

[Claude Resources](/resources)/Make long-running agents faster with message threads

[Home](/resources)[Articles](/resources/articles)[Guides](/resources/guides)[Webinars](/resources/webinars)[Videos](/resources/videos)

[Home](/resources)[Articles](/resources/articles)[Guides](/resources/guides)[Webinars](/resources/webinars)[Videos](/resources/videos)

Search

# Make long-running agents faster with message threads

New in the Messages API, send your conversation once, and the API receives only what’s new with every turn.

-

Category [Product updates](/resources/product-updates)

-

Product Claude Platform

-

Date November 2, 2026

-

Reading time 3 min

-

ShareCopy link

Message threads is now available in public beta on the Claude Platform. With message threads, agents no longer need to resend the full conversation history on every turn, reducing latency for long-running sessions.

### How message threads works

A coding agent might make hundreds of requests in one session, and each request resends every earlier message and tool result. Once a conversation reaches hundreds of thousands of tokens, resending all of it adds time before Claude starts responding. With message threads, agents send only what’s new since the last turn, which reduces time to first token (TTFT).

With message threads on by default for most Claude Code users, requests with 500k to 1M tokens see median TTFT drop by about 35%.

To use message threads, add the `thread` parameter to Messages API requests. The first request includes the full conversation and starts a thread. Each request after that includes only the new messages and the ID of the previous response. Between turns, we hold each thread in memory, where it’s encrypted and not written to disk. A thread expires 5 minutes after its last request and your client then resends the full conversation to start a new one. While each request is smaller with message threads, Claude still reads the full conversation on every turn, so token usage stays the same.

Message threads is best for active sessions where latency matters, including:

- **Long-running coding agents**,** **where each tool result or file edit adds to the conversation.

- **Computer use agents**,** **where screenshots stay with the thread instead of being re-uploaded on every turn.

- **Document and image-heavy workflows**, where requests are made smaller.

The more context an agent carries, the more message threads can reduce time to first token.

### Getting started

Message threads is available now in public beta on the native Claude Platform, and on Claude Platform on AWS, Claude in Microsoft Foundry, and on [Claude Models on Google Cloud (Anthropic managed)](https://claude.com/resources/articles/claude-models-on-google-cloud-anthropic-managed). Standard Claude token rates and existing rate limits apply. See the [documentation](https://platform.claude.com/docs/en/build-with-claude/message-threads) to get started.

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
