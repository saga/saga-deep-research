Source: https://www.perplexity.ai/hub/blog/context-api-extracts-full-context-from-any-web-page

[](/hub)
- Products

- Business

- [Customers](/hub/customers)

- Resources

- [Pricing](/hub/pricing)

[See a demo](/contact-sales)[Try Perplexity](https://www.perplexity.ai/)

[Blog](/hub/blog)/[Developers](/hub/blog/category/developers)/Context API extracts full context from any web page

# Context API extracts full context from any web page

Use Perplexity Context API to give AI agents clean Markdown, links, and relevant passages from cached or live web pages.

Nov 17, 2026

![Context API artwork with a luminous mineral cross-section and geometric lines.](assets/context-api-extracts-full-context-from-any-web-page/image-01.png)

When someone asks a chatbot a question, an AI agent may need to read several web pages to answer it. Standard search results often return only snippets. Fetching a page directly can return raw HTML, which is full of navigation, cookie banners, and ads. Agents need the page’s context in a format a model can use, while developers need a way to control how fresh that context must be.

Today we’re launching the Perplexity Context API, which reads up to 10 URLs and returns clean markdown, HTML, links, and query-based snippets for each page. The information comes from Perplexity's vast web index or a live fetch. Agents can specify the freshness of each request, and validate the source of each result.

## Context API supports a variety of formats

Agents can initiate a request by providing a list of URLs and specifying the output formats. The API returns a result for each URL in the same order.

Context API supports a variety of response formats:

- **Markdown:** The page content as clean Markdown, ready to place in a model’s context.

- **HTML:** The page's HTML, for applications that run their own parsing.

- **Links:** The links on the page as absolute URLs, without duplicates and in page order so an agent can decide where to go next.

- **Snippets:** The passages of the page most relevant to a query provided, within the token limit set by the developer for each page.

Context API selects passages from each page that are relevant to the query, rather than generating a summary. As a result, the model receives the page’s original wording, but only the selected passages, so there is less text to process.

Every successful result also includes metadata such as the title, description, language, author, and published date, plus the page's Open Graph tags. To build the Markdown, the Context API splits a page into blocks and a model scores each block as main content or boilerplate. Only the content blocks are kept.

How the Context API reads a page

- 1 · Fetch the page

A stored copy inside your freshness window, or a live fetch.

-

2 · Score every block

NavigationHeadlineAdsArticleRelatedTableCookie bannerFooterA model scores each block as main content or boilerplate.

-

3 · Return clean context

Markdown#|||||---|---|---|||||Metadatatitleauthorpublished_datelanguageKept blocks become clean Markdown, with page metadata.

*FIG. 01*

## Essential for tasks that need the full picture

Finding a relevant page isn’t always enough to complete a job. Using Context API, agents can retrieve the content they need from selected URLs to complete complex tasks.

- **Implementing an API integration:** A search result may identify the right documentation without including the required parameters, authentication instructions, or error cases. Context API can help a coding agent retrieve the documentation and API references to write an integration based on those details.

- **Comparing current prices:** A listed price may depend on usage limits, billing terms, or eligibility conditions that are missing from a search excerpt. An agent can request a live fetch of selected pricing pages and read those conditions before making a comparison.

- **Answering policy questions:** A return-policy excerpt may state the standard return window but omit exceptions for particular products or regions. A support agent can retrieve the policy page so its answer accounts for those exceptions.

- **Researching across multiple sources:** A search excerpt may surface a finding without the methodology, qualifications, or surrounding argument. A research agent can retrieve the selected articles and reports, then compare the evidence rather than relying on excerpts alone.

## Control freshness and handle URLs reliably

By default, the Context API first checks Perplexity’s web index for a copy of the page fetched within the last two days. If there isn't one, it fetches the page live. Developers can change  `max_age_seconds` to `0` to always read the live pages, for prices, scores, and breaking news. For reference material that rarely changes, they can raise it. Set `cache_only` to true for workloads that should never trigger a live request.

Each result records whether the content came from a stored copy or a live fetch, and when it was fetched.

URLs in a request are fetched in parallel, each with its own time budget and its own status. One slow or broken page doesn’t fail the others. The status indicates what happened with each URL, so an agent can retry only the pages that timed out and keep the rest.

## Context API returns usable, complete content

We tested the Context API against Firecrawl, Exa, Parallel, Keenable and Context.dev on thousands of URLs sampled from real agent fetch requests. The set covers 715 sites and includes government and academic sources and non-English pages. A separate judge model then scored the outputs without knowing which provider produced each one.

The chart measures performance on three criteria:

- **Usable:** The share of URLs that came back with the page's real content, not an error page or an empty result.

- **Fact recall:** The judge collects the key facts found on a page across all providers, then checks which of them each output contains. A failed fetch scores zero.

- **Content precision:** The share of returned text that is page content, not cookie notices, navigation, or ads, averaged over all URLs. A failed fetch scores zero.

In this evaluation the Context API returned usable content for 92.3% of URLs, recovered 87.9% of the key facts, and scored 80.3% precision on content precision.

Extraction quality

PerplexityContext.devFirecrawlKeenableParallelExa

### Usable

Perplexity92.3%Context.dev92.1%Firecrawl91.2%Keenable86.1%Parallel81.8%Exa80.6%

7580859095

### Fact recall

Perplexity87.9%Context.dev87.6%Firecrawl86.6%Keenable76.1%Parallel76.4%Exa73.0%

7075808590

### Content precision

Perplexity80.3%Context.dev77.6%Firecrawl75.7%Keenable79.5%Parallel59.9%Exa76.4%

55657585

Hover or tap a provider to compare its scores.

*FIG. 02*

## Pricing

Context API costs $1 per 1,000 URLs fetched. Developers pay for each URL that returns ok. URLs that fail aren’t billed.

## Getting started

*bash*

`curl --request POST https://api.perplexity.ai/v1/context \
  --header "Authorization: Bearer $PERPLEXITY_API_KEY" \
  --header "Content-Type: application/json" \
  --data '{
    "urls": ["https://info.cern.ch/hypertext/WWW/TheProject.html"],
    "formats": ["markdown"]
  }'`

Each result comes back with the page's Markdown, the passages that match the query, the page metadata, and a status. Check the status of each result before using its content.

Read the [Context API docs](https://docs.perplexity.ai/docs/context/quickstart) or see the [API reference](https://docs.perplexity.ai/api-reference/context-post).

Share this post

## More like this

- [### Orchestrator: One API for reliable inference Developers · Nov 17, 2026](/hub/blog/orchestrator-one-api-for-reliable-inference)

- [### Introducing Perplexity’s Monitor API Developers · Nov 16, 2026](/hub/blog/introducing-perplexitys-monitor-api)

[](https://perplexity.ai)

### Products

- [Teammates](/hub/products/teammates)

- [Computer](https://perplexity.ai/hub/products/computer)

- [Search](https://perplexity.ai/hub/products/search)

- [API](https://perplexity.ai/api-platform)

- [Comet](https://perplexity.ai/comet)

- [Deep research](https://perplexity.ai/hub/products/deep-research)

- [Premium sources](/hub/premium-sources)

- [Pricing](/hub/pricing)

### Solutions

- [Enterprise](/hub/enterprise)

- [Growing businesses](/hub/solutions/growing-businesses)

- [Finance](/hub/solutions/finance)

- [Legal](/hub/solutions/legal)

- [Healthcare](/hub/solutions/healthcare)

- [Consulting](/hub/solutions/consulting)

- [Tech](/hub/solutions/tech)

- [Education](/hub/solutions/education)

- [E-commerce](/hub/solutions/ecommerce)

- [Advertising](/hub/solutions/advertising)

- [Government](/hub/solutions/government)

- [Marketing](/hub/solutions/marketing)

- [Sales](/hub/solutions/sales)

- [Product](/hub/solutions/product)

- [Engineering](/hub/solutions/engineering)

- [IT](/hub/solutions/information-technology)

- [Security](/hub/solutions/security)

- [People](/hub/solutions/people)

- [Data science](/hub/solutions/data-science)

### Resources

- [Blog](/hub/blog)

- [Resource hub](/hub/resources)

- [Guides](/hub/guides)

- [Customers](/hub/customers)

- [Academy](/hub/academy)

- [Workshops](/hub/workshops)

- [Docs](https://docs.perplexity.ai/docs/getting-started/overview)

- [Help center](https://www.perplexity.ai/help-center/en)

- [Research blog](https://research.perplexity.ai/)

- [Security](https://perplexity.ai/hub/security)

- [Trust center](https://trust.perplexity.ai/)

### Company

- [Careers](https://perplexity.ai/hub/careers)

- [Brand guidelines](/hub/brand)

- [Supply store](https://perplexity.supply/)

- [Privacy policy](/hub/legal/privacy-notice)

- [Terms & conditions](/hub/legal/terms-of-service)

- [](https://x.com/perplexity_ai)

- [](https://discord.gg/perplexity-ai)

- [](https://instagram.com/perplexity)

- [](https://threads.net/@perplexity)

- [](https://linkedin.com/company/perplexity-ai/)

- [](https://www.youtube.com/channel/UCYqxnCFtaC4-iC_bwt2bRLg)

[](https://pplx.ai/tm5vnAY)[](https://pplx.ai/PQ1sogC)

Perplexity ©2026

AI for the Curious

![](assets/context-api-extracts-full-context-from-any-web-page/image-02.gif)
