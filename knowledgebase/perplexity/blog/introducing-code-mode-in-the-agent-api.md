Source: https://www.perplexity.ai/hub/blog/introducing-code-mode-in-the-agent-api

[](/hub)
- Products

- Business

- [Customers](/hub/customers)

- Resources

- [Pricing](/hub/pricing)

[See a demo](/contact-sales)[Try Perplexity](https://www.perplexity.ai/)

[Blog](/hub/blog)/[Developers](/hub/blog/category/developers)/Introducing Code Mode in the Agent API

# Introducing Code Mode in the Agent API

Code Mode in the Agent API replaces tool-call round-trips with one parallel script, raising WANDR scores at lower cost.

Dec 3, 2026

![Code Mode in the Agent API artwork with green and orange light streaks across dark panels.](assets/introducing-code-mode-in-the-agent-api/image-01.png)

Agents do research by calling tools, and a wide task can take dozens of calls. Standard tool calling forces a full model round-trip after every search, fetch, or API call, pulling raw payloads into the context window along the way. The newest models write code well enough to replace those round-trips with one short script.

Today we're introducing **Code Mode** (programmatic_tool_calling) in the [Agent API](https://www.perplexity.ai/hub/blog/agent-api-one-place-to-build-with-llms-the-web-and-agents). With Code Mode, the model writes a script that calls its tools directly, runs the calls in parallel, and keeps only the results that matter. It ships in our updated high, xhigh, and ultra [effort levels](https://www.perplexity.ai/hub/blog/improvements-to-every-agent-api-effort-level) and is available directly in custom requests.

Code Mode builds on [Search as Code](https://www.perplexity.ai/hub/blog/rethinking-search-as-code-generation), which we introduced in June for retrieval: agents ran Python against pplx_sdk inside a Linux sandbox container to fan out queries and filter results in code. Unlike pplx_sdk, Code Mode doesn't require booting a sandbox container or staying inside a separate Python search library. Scripts run as JavaScript inside an embedded QuickJS WebAssembly runtime directly in the agent loop.

That preserves every advantage of `pplx_sdk` (parallel fan-out, branching, deduplication, and filtering raw payloads outside the context window) while letting the model call **any enabled Agent API tool natively** through one typed `tools.*` interface: `web_search`, `fetch_url`, `people_search`, `finance_search`, MCP servers, and sandbox file or shell tools. It’s all composable in a single script with non-blocking yielding via `exec_wait`.

## Moving the WANDR frontier: new models, then Code Mode

[WANDR](https://www.perplexity.ai/hub/blog/wandr-benchmark-evaluating-research-agents-that-must-search-wide-and-deep) is Perplexity’s benchmark and evaluation harness for wide and deep research. We measured two changes on it, sequentially.

First, we upgraded from our November 5 presets to newer reasoning models. This raised the score and lowered the cost per task for both top effort levels. **Sol-6.2** moved `xhigh` from 76.5% ($7.30) to 78.7% ($5.57), and **Opus 5.5 + 3 Sol-6.2** moved `ultra` from 85.9% ($21.71) to 88.5% ($12.12).

Then, we turned on Code Mode. Turning this on with those same models pushed the frontier further: **Sol-6.2 + Code Mode** reached **80.5% at $3.85/task** (47% less than the November 5 xhigh), and **Opus 5.5 + 3 Sol-6.2 + Code Mode** reached **89.4% at $10.30/task** (53% less than the November 5 ultra).

*FIG. 01*

## Bringing Code Mode to high

Until now, code execution was limited to xhigh and ultra, our two most powerful effort levels. Earlier experiments in high and lower levels didn't pay off: mid-tier models scored lower and cost more than with direct tool calling. With newer mid-tier models, **high + Code Mode** reaches **47.7% at $0.38/task** (+2.9 pts over baseline) without any hand-crafted research workflows or prompts. Given only programmatic tools and a workspace, the model builds its own multi-stage pipelines: fanning out searches in parallel, deduplicating results in JavaScript, and saving raw payloads to disk.

*JAVASCRIPT · REAL TRAJECTORY, SIMPLIFIED (HIGH EFFORT)javascript*

`const regions = ["Ernakulam", "Thrissur", "Kozhikode", "Kottayam"];

const searches = await Promise.all(regions.map((region) =>
  tools.search_web({ query: `NABH accredited hospitals in ${region}`, limit: 5 })
));

const urls = new Set(searches.flat().map((hit) => hit.url));
const pages = await tools.fetch_url({ urls: Array.from(urls).slice(0, 8) });

await tools.write({ file_path: "/tmp/hospitals.json", content: JSON.stringify(pages) });
text(pages.map(({ url, title, content }) => ({ url, title, chars: content.length })));`

## Code Mode supports multiple tools

Code Mode isn’t limited to web search. Any tool with `allowed_callers: ["programmatic"]`, including structured `finance_search` tools, sandbox commands, or MCP servers, can be called from the same script. Instead of streaming megabytes of raw filings into context, the model batches calls, saves raw payloads to disk, and emits only a compact summary.

*JAVASCRIPT · REAL TRAJECTORY, SIMPLIFIED (FINANCE + SANDBOX)javascript*

`const tickers = ["AMKR", "PLAB", "CLS", "ASX", "FN", "ONTO"];

await Promise.all(tickers.map(async (ticker) => {
  const [segments, transcript] = await Promise.all([
    tools.finance_segments({ ticker_symbols: [ticker], period_type: "quarterly", limit: 2 }),
    tools.finance_earnings_transcript({ ticker_symbol: ticker, query: "revenue guidance and CapEx" }),
  ]);

  const file_path = `/tmp/${ticker}.json`;
  await tools.write({ file_path, content: JSON.stringify({ segments, transcript }) });
  text({ ticker, saved: file_path });
}));`

*FIG. 02*

## Models are getting better at Code Mode

Code Mode used to carry a noticeable overhead: earlier models made syntax mistakes, misread tool outputs, or spent extra steps recovering from script errors, which meant it only paid off on top-tier models and broad research tasks. As models have gotten better at writing code, that overhead has shrunk. Code Mode now improves our mid-tier high effort level where earlier attempts regressed. The chart below shows the remaining gap against direct tool calling narrowing across consecutive model generations.

As that overhead keeps dropping for newer, smaller models, we expect more of our effort levels, and eventually most agent loops, to run in Code Mode by default.

## Shortening slowest runs with exec_wait

Fan-out or sandbox jobs block the entire agent loop and take a while. Instead, exec returns partial output after 10 seconds while the script keeps running in the background. The main agent can then continue its research on other branches of the task instead of sitting idle. When it is ready for the results, it collects them with `exec_wait` or cancels a stalled script. This pays off most on broad, multi-step research tasks like WANDR, where the agent always has other work to do while finishing long scripts.

*FIG. 03*

In paired WANDR runs at identical spend, `exec_wait` cut median duration by **12.5%** (28.9 → 25.3 min), p95 by **40.9%** (97.3 → 57.5 min), and max duration by **56.6%** (174.2 → 75.6 min).

*FIG. 04*

## Methodology

Every experiment holds the prompt, agent harness, search backend, and grading pipeline fixed, varying only the single factor under evaluation: model generation, execution mode (direct tool calling vs. Code Mode), or cell scheduling (synchronous `exec` vs. yielding `exec` + `exec_wait`).

### Benchmarks and grading

- **WANDR.** We evaluate on the first 100 of the 500 tasks in WANDR (Wide ANd Deep Research), using the public evaluation harness and its standard fetch, judge, and scoring pipeline. We report soft recall: quality-adjusted completion against the requested volume, with partial credit for incomplete records and any shortfall counted as zero. See the [WANDR post](https://www.perplexity.ai/hub/blog/wandr-benchmark-evaluating-research-agents-that-must-search-wide-and-deep) for the full methodology.

- Costs are average cost per task under each configuration.

## Using Code Mode in the Agent API

To enable Code Mode for a request, add `programmatic_tool_calling` to tools and set allowed_callers on each tool that a script can call. The latest `high`, `xhigh`, and ultra effort levels use Code Mode by default.

Try Code Mode on your own workloads and compare score, cost, and latency against direct tool calling. Setup details are in the [Agent API documentation](https://docs.perplexity.ai/docs/agent-api/quickstart), and the [effort guide](https://docs.perplexity.ai/docs/agent-api/effort) covers what each level includes.

Share this post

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

![](assets/introducing-code-mode-in-the-agent-api/image-02.gif)
