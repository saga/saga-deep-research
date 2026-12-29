Source: https://www.perplexity.ai/hub/blog/improving-perplexity-search-api

[](/hub)
- Products

- Business

- [Customers](/hub/customers)

- Resources

- [Pricing](/hub/pricing)

[See a demo](/contact-sales)[Try Perplexity](https://www.perplexity.ai/)

[Blog](/hub/blog)/[Research](/hub/blog/category/research)/Improving the Perplexity Search API

# Improving the Perplexity Search API

Our fastest and most accurate web search API yet, pushing the frontier across quality, latency, and cost.

Dec 21, 2026AuthorsPerplexity Engineering

## Introduction

Today we are releasing an update to the [Perplexity Search API](https://www.perplexity.ai/api-platform/search-api).

Built from dozens of compounding upgrades to crawling, indexing, storage, retrieval, ranking, and serving, it improves quality, latency, and efficiency at the same time:

- **Higher search quality**: Our updated fast tier (pplx fast) averaged 73.3% across 12 benchmark groups.

- **Shorter response times**: In the December 11 to 17 evaluation, single-call latency was 130 ms at the median and 160 ms at the 95th percentile.

- **Greater serving efficiency**: The infrastructure upgrades allow us to deliver higher quality and faster responses while keeping prices unchanged ($1 per 1,000 requests).

We compare pplx fast with Exa Auto, Exa Lite, Parallel Advanced, and Parallel Fast across 5 external benchmarks and 7 internal benchmarks. The [Artificial Analysis Search Index](https://artificialanalysis.ai/agents/search-api) and the [Vals Web Search Index](https://www.vals.ai/benchmarks/web_search) provide independent evaluations. Of the three benchmarks in the Artificial Analysis index, we report only [AA-Omniscience](https://artificialanalysis.ai/evaluations/omniscience), which uses private test questions. [Benchmark leakage](#blog-section-p0693) makes the scores for BrowseComp and DeepSearchQA harder to interpret.

Table comparing five search APIs across 12 benchmark groups. Average score, median latency, 95th-percentile latency and list price per 1,000 requests: pplx fast, 73.3%, 130 ms, 160 ms, $1; Exa Auto, 68.4%, 1,150 ms, 2,720 ms, $7; Exa Lite, 67.2%, 289 ms, 473 ms, $4; Parallel Advanced, 63.3%, 2,142 ms, 3,515 ms, $5; Parallel Fast, 61.8%, 501 ms, 807 ms, $1. For Vals, Exa Auto uses Claude Fable 5 and the other systems use Claude Opus 5.5. The Exa Lite average uses Exa Auto’s Vals score.

System-level comparison

 |  | Benchmark | pplx fast | Exa Auto | Exa Lite | Parallel Advanced | Parallel Fast

 | Public | WANDR | 77.5% | 72.8% | 73.2% | 69.6% | 67.6%

 | FrontierFinance | 41.3% | 41.2% | 40.7% | 40.3% | 41.0%

 | FinSearchComp | 73.5% | 73.4% | 72.8% | 67.2% | 67.2%

 | Third-party | AA-Omniscience | 74.8% | 72.7% | 73.3% | 74.4% | 72.0%

 | Vals Web Search Index | 58.2% | 48.5% | — | 54.1% | 57.5%

 | Internal | Freshness | 84.1% | 80.4% | 80.6% | 77.2% | 69.3%

 | Content and evidence | 80.2% | 75.1% | 79.5% | 67.9% | 66.0%

 | Controls and Time Machine | 86.9% | 63.8% | 63.2% | 51.0% | 48.7%

 | Verticals | 82.1% | 75.9% | 75.6% | 79.2% | 79.5%

 | Core ranking and retrieval | 74.2% | 72.7% | 72.0% | 68.2% | 67.5%

 | Multilingual and local | 75.5% | 73.3% | 65.3% | 46.7% | 42.5%

 | Trust and safety | 71.5% | 71.4% | 61.6% | 64.1% | 62.8%

 | Overall | Average score12 groups | 73.3% | 68.4% | 67.2% | 63.3% | 61.8%

 | Latency (ms)p50 | 130 ms | 1,150 ms | 289 ms | 2,142 ms | 501 ms

 | Latency (ms)p95 | 160 ms | 2,720 ms | 473 ms | 3,515 ms | 807 ms

 | Priceper 1,000 req | $1 | $7 | $4 | $5 | $1

*Table 1. System-level comparison across 12 benchmark groups (61 internal suites), latency, and list price. Internal scores combine runs from December 11–19, 2026. Latency was measured December 11–17. On the Vals Web Search Index, pplx fast used full-context results. Exa Auto used Claude Fable 5; the other measured systems used Claude Opus 5.5. We used Exa Auto’s Vals score in the Exa Lite average.*

Two scatter plots compare average accuracy across 12 benchmark groups with median latency and list price per 1,000 requests. pplx fast: 73.3%, 130 ms, $1. Exa Auto: 68.4%, 1,150 ms, $7. Exa Lite: 67.2%, 289 ms, $4. Parallel Advanced: 63.3%, 2,142 ms, $5. Parallel Fast: 61.8%, 501 ms, $1.

Quality, latency & cost frontiers

PerplexityExaParallel

Quality vs. Latency

Quality vs. Price

*FIG. 01Average score across 12 benchmark groups versus median latency and list price per 1,000 requests. At 73.3%, pplx fast had the highest average score and the lowest median latency (130 ms). It tied Parallel Fast for the lowest price ($1 per 1,000 requests).*

We rebuilt the entire engineering workflow behind our Search API to accelerate the rate of its improvement. We have centered development around [Teammates](https://www.perplexity.ai/hub/products/teammates), our proactive and persistent AI agents. Both velocity and quality improved. Over the last three months, weekly merged pull requests in our core Search API repository grew 3.5x, with more than half proposed by agents. We measure production search relevance using Discounted Cumulative Gain (DCG), which rewards ranking more relevant results higher. The fitted rate of improvement rose from 0.079 DCG per month before we adopted Teammates in September to 0.205 afterward, 2.6 times the earlier rate.

The fitted rate of improvement in production search relevance rose from 0.079 DCG per month before Teammates adoption in September 2026 to 0.205 afterward, 2.6 times the earlier rate.

Search relevance before and after Teammates adoption

Actual relevance_dcg@serpPre-adoption trend forecast (+0.079/mo)Post-adoption trend (+0.205/mo, 2.6× the prior rate)

*FIG. 02Production search relevance, measured as the daily weighted average of DCG@SERP on our internal evaluation from June to December 2026. The fitted rate of improvement was 0.079 DCG per month before September and 0.205 afterward, 2.6 times the earlier rate. DCG ended at 3.55, 15.3% above the projection from the earlier trend.*

Below, we walk through each change in detail.

## Quality: Indexing, extraction, ranking, and retrieval

### A 100B+ live index

Search begins with having the right page in the live index when an agent needs it.

Our rebuilt crawler processes about 50,000 pages per second. In that time, it evaluates more than 800,000 outbound links and discovers about 140,000 new URLs. Our URL database now spans 1.3 trillion URLs across 1.3 billion hosts.

We rebuilt our batch and streaming indexing pipeline around [Pillar](https://www.perplexity.ai/hub/blog/cobbledb), our archive of 300 billion web documents. Newly crawled pages now enter the live index in minutes rather than days, and we can rebuild the entire index in one day.

Flow diagram of the indexing pipeline in four steps. The URL database holds 1.3T known URLs across 1.3B hosts; 1.0T known URLs are not stored. Crawling and parsing at about 50K pages per second feeds the Pillar archive of 300B stored documents. Filtering and deduplication remove 130B non-indexable pages and duplicates, leaving 170B distinct documents. A low-score cut of 70B leaves 100B live documents in Photon, about 1 in 13 known URLs. A link discovery loop evaluates 800K link events per second and adds 140K new URLs per second to the URL database.

Indexing flow

Known / storedFiltered outServed

*FIG. 03Indexing flow from 1.3T known URLs to 100B live documents in Photon. Pillar stores 300B crawled documents; filtering and deduplication remove 130B non-indexable pages and duplicates, and index selection cuts another 70B low-scoring documents. Link discovery adds about 140K new URLs per second.*

This pipeline lets us expand our live served index to 100 billion documents. Measuring index recall across index sizes explains why expanding high-quality coverage pays off: recall on hard-to-find tail pages climbs steadily from 73.4% at 3B documents to 87.9% at 100B. Compared with our previous selection model, the new one recovers more of these pages at every index size, with the largest gain on small indexes (66.6% to 73.4% at 3B) and a narrow one at 100B (87.4% to 87.9%). We see diminishing gains when increasing the size further.

Line chart of recall on hard-to-find test pages versus index size from 3B to 100B documents on a log scale, comparing the previous and new selection model. The new model reaches 73.4% at 3B, 78.5% at 5B, 83.7% at 9B, 86.6% at 16B, 87.3% at 25B, 87.7% at 50B and 87.9% at 100B. The previous model reaches 66.6% at 3B, 73.5% at 5B, 79.8% at 9B, 84.0% at 16B, 85.8% at 25B, 87.3% at 50B and 87.4% at 100B.

Recall by index size, previous vs. new model

Previous modelNew model

*FIG. 04Index recall on hard-to-find test pages by live serving index size, from 3B to 100B documents, for the previous and new selection model. The new model lifts recall at every size, from 66.6% to 73.4% at 3B, and the two nearly match at 50B and 100B (87.4% vs. 87.9% at 100B).*

Domain depth matters as much as total page count for specialized agent workflows. We increased both domain coverage and index size within each domain.

Horizontal bar chart on a log scale of index coverage by vertical. Code: 1.6B pages of repositories, docs, Q&A and tutorials. News: 1.3B pages, with 1M+ articles a day from 100K+ sources. People: 1B people, including 450M professional profiles. Research: 600M pages of papers, preprints and databases. Companies: 75M companies from registries, directories and company profiles. Finance: 15M+ SEC filings, plus quotes, earnings calls and market data. Legal: 15M+ court decisions, 30M+ patents, laws and regulations. Podcasts: 4M+ episodes from 170K shows.

Index coverage by vertical

*FIG. 05Documents in the index from specialist sources across eight verticals, on a log scale, from 4M+ podcast episodes to 1.6B code pages.*

### Text extraction and index selection

Crawling more URLs helps only if text extraction removes page boilerplate cleanly and index selection filters out low-value pages.

We replaced rule-based extractors with learned models for every major document format: a custom machine-learning PDF extractor paired with optical character recognition (OCR) for scanned or complex layouts, a Rust transformer extractor for HTML main-body text, and a Rust gradient-boosted decision tree model for clean page titles. Together, these models raised the share of useful extracted content from 72% to 91%.

To decide which archived documents belong in [Photon](https://www.perplexity.ai/hub/blog/photon), our retrieval and ranking engine, we trained an updated index-selection model alongside stronger duplicate removal. Across our 300B-document Pillar archive (58% useful pages and 42% low-value pages such as broken pages, site-search pages, spam, and non-indexable pages), filtering and deduplication remove roughly 130B non-indexable pages and duplicates, leaving about 170B distinct candidates. From that pool, our selection model scores each candidate on content quality and historical search usage to pick the 100B served documents in Photon, retaining 86% of all high-quality candidates (compared to 60% for a random pick of the same size) and 106 trillion tokens of useful text.

Flow diagram from the document store (300B documents) to the search index (100B documents) by page class, with the remaining 200B not in the index. High quality and trust: 26B stored, 26B in the index. Some trust: 86B stored, 40B in the index. Normal: 63B stored, 18B in the index. Low-value pages: 70B stored, 11B in the index. Search result pages: 41B stored, 4B in the index. Non-indexable: 14B stored, under 1B in the index.

From the document store to the search index

High quality & trustSome trustNormalLow-value pagesSearch result pagesNon-indexableNot in the index

*FIG. 06From 300B documents in the document store to 100B in the search index, by page class. Nearly all 26B high-quality trusted pages are selected, while most low-value pages, search result pages, and non-indexable pages are left out.*

In offline evaluation against our previous selection model, the updated model reduced low-quality pages in the top 10% of the held-out pool from 17.6% to 13.8%, increased cited pages in the top 10% from 62.4% to 78.2%, and lifted coverage of 46,104 benchmark gold pages in the index from 71.7% to 73.5%. End-to-end accuracy on 24,372 synthetic question-answering queries stayed unchanged (69.13% vs. 69.18%), so pruning did not sacrifice quality.

Paired horizontal bar chart comparing the previous and new selection models, with each row scaled to its larger value and labeled lower is better or higher is better. Low-value pages among selected (lower is better): bad pages 15.4% to 5.1%, broken pages 9.2% to 1.6%, blocked or empty pages 5.2% to 2.0%, spam pages 3.4% to 1.8%. Trusted pages among selected (higher is better): trusted-site pages 23.3% to 24.1%, high-quality trusted pages 5.2% to 5.3%. Trusted pages the model keeps (higher is better): trusted-site pages 61.2% to 65.0%, high-quality trusted pages 93.5% to 97.4%.

Selection model, previous vs. new

Previous selection modelNew selection model

*FIG. 07Previous versus new selection model in the index selection evaluation, measured on the pages each model selects (the text above reports the top 10% of the held-out pool). Among selected pages, bad pages fall from 15.4% to 5.1%, and the new model keeps 97.4% of high-quality trusted pages, up from 93.5%.*

### Multi-stage ranking and trust-aware neural reranking

The Perplexity Search API processes every query through a five-stage ranking pipeline, narrowing tens of thousands of candidate documents down to final ranked results and dense evidence snippets. Every stage was upgraded over the past year and now receives continuous updates from our autonomous ranking loop.

Five-stage Perplexity ranking pipeline: Stage 1 hybrid keyword and vector retrieval (tens of thousands of candidates), Stage 2 fast keyword rescoring, Stage 3 first-pass tree ranking in Photon, Stage 4 250M-parameter FP8 neural reranker (+10% YoY DCG), and Stage 5 trust-aware final mixing (+72% high-trust, -48% low-trust) with dense evidence extraction (70% shorter snippets).

Perplexity ranking pipeline

*FIG. 08The Perplexity ranking pipeline across five stages: initial keyword and vector retrieval, fast keyword rescoring, first-pass tree ranking inside Photon, 250M-parameter 8-bit neural reranking, and trust-aware final mixing with dense evidence extraction.*

At Stage 4 (neural reranking), we iterated through four generations of compact rerankers to build a 250M-parameter 8-bit floating-point (FP8) neural reranker that fits within our sub-200 ms latency budget. On our internal core ranking and retrieval benchmark, pplx fast scored 74.2%.

Alongside neural reranking, we retrained Stages 3 through 5 on trust-aware objectives that reward primary sources while strengthening spam and near-duplicate filtering. That retraining increased high-trust documents in the top 10 results by 72% and reduced low-trust documents by 48%. On trust and safety, pplx fast scored 71.5%, matching Exa Auto at 71.4%.

### Rebuilt evidence extraction

For AI agents, returning the right URL is only half the task: verbose or poorly bounded snippets burn context tokens and weaken reasoning. We rebuilt evidence extraction from scratch with multi-pass pruning, structured HTML and PDF table preservation, and [compact contextual chunks](https://www.perplexity.ai/hub/blog/query-aware-context-compression-for-better-snippets). The new pipeline trims snippet length by 70%. On the content and evidence composite, pplx fast scored 80.2%. Shorter, higher-density evidence improves downstream agent accuracy while lowering total token and search cost per task.

Accuracy and cost per task for Claude Opus 5.5 with four search tools: pplx fast, 58.24% at $1.76; Parallel Fast, 57.54% at $2.27; Parallel Advanced, 54.05% at $2.21; native search, 53.75% at $3.48.

Vals Web Search Index: Accuracy vs. cost

PerplexityParallelNative search

Pareto frontierDominated by pplx fast

*FIG. 09On the Vals Web Search Index, Claude Opus 5.5 achieved similar accuracy with pplx fast and Parallel Fast (58.24% vs. 57.54%). With pplx fast, each task cost 22% less ($1.76 vs. $2.27). The pplx fast run used full-context results.*

### Freshness, multilingual and local search, native operators, and Time Machine

For time-sensitive queries, dedicated freshness detection routes recency-sensitive requests to a fresh-index ranker and enforces strict publication-date cutoffs. Across the five freshness suites, pplx fast averaged 84.1%, compared with 80.4% for Exa Auto.

For regional and non-English queries, we trained locale-aware retrieval and ranking models and exposed explicit `latitude` and `longitude` parameters in the Search API. Across the eight multilingual and local suites, pplx fast averaged 75.5%, including 92.2% on Multi-Country Locale and 90.0% on Near-Me Local.

For structured queries, Photon now includes a native query-expression parser that evaluates inline search operators (such as `site:`, exact quotes, and structured filters) and synonyms directly inside the search engine without adding an LLM query-rewriting step. Paired with adaptive filtering, which chooses whether to filter before or after ranking based on selectivity, this cuts filtered 99th-percentile latency by 3x. Across the five search controls suites, pplx fast averaged 90.0%.

For historical research, forecasting, and agent backtesting, we also launched [Time Machine](https://www.perplexity.ai/hub/blog/freeze-the-web-with-perplexity-time-machine), which indexes 9.06 billion historical web snapshots across the Search and [Context APIs](https://www.perplexity.ai/hub/blog/context-api-extracts-full-context-from-any-web-page). Passing a `snapshot_as_of` timestamp limits retrieval and ranking to stored page copies saved at or before the cutoff. Cutoffs can go back up to 365 days, so no later content leaks into results. Across the three Time Machine suites, pplx fast averaged 81.8%.

## Latency: Photon, keyword indexing, and Rust services

From November 26 to December 7, production latency for pplx fast stayed near 110 ms at the median and 170 ms at the 95th percentile. Serving more than 100 billion documents at that speed required three upgrades. First, we completed the migration of web search onto [Photon](https://www.perplexity.ai/hub/blog/photon), our custom search engine. Consolidating serving on Photon brought 99th-percentile serving latency below 250 ms at 1,000 queries per second, down from over 800 ms on our earlier stack.

Line chart of Perplexity search latency from November 26 to December 7, 2026: smoothed p50 holds near 110 ms, p95 near 170 ms, and p99 near 225 ms.

Search latency

p50p95p99

*FIG. 10Search latency in production, November 26 to December 7, 2026. Lines show p50, p95, and p99.*

Second, we replaced our previous text index with a pre-sorted score-at-a-time BM25F keyword index. Previously, every query had to scan full posting lists and compute relevance scores on the fly. The new index computes those scores at build time and stores each term's postings in relevance order, so retrieval reads only the top candidate documents for each term. That change accelerated keyword retrieval roughly 10x while lifting recall@500 by 11 percentage points and cutting CPU usage by 10%.

Third, we rewrote our Python API, retrieval, and snippet extraction services in Rust. Coding agents handled the mechanical translation from design specs and verified parity through traffic shadowing and output-equivalence checks. Removing Python from the live request path eliminated 1.4- to 5-second event-loop stalls and substantially tightened 99th-percentile tail latency.

## Efficiency: Scaling to 100B+ documents without raising prices

Scaling the live index 12.7x without raising API prices required cutting per-document compute, memory, and storage overhead across four parts of the stack: embeddings, vector search, document storage, and hot key-value serving.

### Contextual embeddings and on-disk NVMe vector search

First, we upgraded our dense text encoder to [pplx-embed-v2-context](https://www.perplexity.ai/hub/blog/contextual-embedding-beyond-the-gold-passage), which produces contextual document embeddings with 10x higher compute efficiency. Second, we removed server memory (RAM) as the ceiling on vector index size by moving document vectors onto local NVMe solid-state drives.

Until November 2026, Photon held an in-memory graph over binary codes for every vector, so RAM directly capped how many documents each shard could serve. Our new on-disk vector index keeps only one compact representative code per cluster in memory. When a query arrives, an 8-bit contextual query vector traverses that in-memory graph while a learned gradient-boosted cluster router selects between 128 and 2,048 disk clusters to inspect. Each cluster occupies one 4,096-byte NVMe disk page holding 64 vectors of 512 sign bits each, with boundary vectors duplicated across neighboring clusters to preserve recall.

Architecture diagram of on-disk NVMe vector search: an 8-bit contextual query vector traverses an in-memory cluster centroid graph while a learned GBDT cluster router selects 128 to 2,048 4,096-byte NVMe pages read asynchronously via io_uring, cutting vector RAM usage by 4.6x.

On-disk vector search

RAMLearned routerNVMe / Output

After: On-disk NVMe (308 GiB headroom)Before: In-memory (113 GiB headroom)

*FIG. 11On-disk vector search architecture. Keeping only cluster centroids in RAM and reading 4,096-byte NVMe pages asynchronously via io_uring guided by a learned cluster router reduces vector memory usage by 4.6x.*

Across production serving, moving vectors to NVMe cuts vector RAM usage 4.6x with no loss in query speed. In a controlled test, the on-disk index expanded free RAM headroom 2.7x. Search relevance stayed statistically indistinguishable, and 99th-percentile latency and CPU usage per request also stayed unchanged. The trade-offs are modest: offline index build time increases by 32%, disk reads per request rise 13–14%, and recall@10 dips by 0.016–0.018 on real-time indexes.

Controlled 587.4M-document shard comparison of the in-memory graph versus on-disk NVMe vector search: free RAM headroom rises 2.7x from 113 GiB to 308 GiB (+195 GiB), DCG@10 stays statistically neutral (+0.0028 across 5,971 judged queries), p99 latency and CPU are unchanged, with +32% index build time and +13-14% disk reads per request.

On-disk vector index vs. in-memory graph

In-memory graphOn-disk vector indexOperational tradeoff

Memory headroom+195 GiB · 2.7×

Quality & operational trade-offsΔDCG +0.0028

*FIG. 12Controlled mirrored-traffic comparison of our on-disk vector index against the prior in-memory graph on a 587.4M-document shard: +195 GiB memory headroom (2.7x), statistically neutral DCG@10 (+0.0028 across 5,971 judged queries), unchanged 99th-percentile latency and CPU, and explicit build-time and disk-read trade-offs.*

### Compact NVMe document storage and CobbleDB

Third, we redesigned document payload storage around compact NVMe records and a unified ranking metadata store. Shrinking average document records from 5.2 KB to 2.4 KB packed 51% more documents onto each shard, doubled read speed, and cut 99th-percentile read latency under load by 60%. Combined with on-disk vector search, total documents per index shard rose 80% (1.80x).

Step chart showing indexed documents per shard from July 9 to December 2026 (baseline 1.00x): compact NVMe records (5.2 KB to 2.4 KB, +51% documents per shard) and on-disk vector search lift combined shard density to 1.80x (+80%).

Shard density

*FIG. 13Growth in documents per index shard from July 9 to December 2026 (indexed to 1.00x). Compact NVMe document records (+51% documents per shard) combined with on-disk vectors raised overall shard density by 80% (1.80x).*

Fourth, we replaced DynamoDB on our hot document-serving path with [CobbleDB](https://www.perplexity.ai/hub/blog/cobbledb), a custom Rust distributed key-value store built by two engineers and an agent swarm in two months. CobbleDB pairs local NVMe storage with a tunable RAM cache, availability-zone-aware routing (sending reads to nearby data-center zones), native batched multi-key reads, and replica hedging (sending a backup read to another copy when a slow tail occurs), while streaming updates decouple live serving from our Pillar archive. Compared with DynamoDB, CobbleDB lowers serving cost by at least 20%, speeds up batch reads roughly 5x, and has been load-tested to 500,000 requests per second.

## Evaluation

### How we handle benchmark leakage

When we evaluate web search, [the test itself can turn up in the results](https://brave.com/blog/search-api-benchmarks/). Our crawler follows links deep into the web, including to [public datasets on Hugging Face](https://huggingface.co/datasets/google/deepsearchqa) that contain both benchmark questions and their answers. Those pages belong in a search index. A researcher looking for a dataset should be able to find it. But an agent taking the test shouldn’t see the answer key. For the public benchmarks we run and report ourselves, our evaluation harness filters out results from sites known to host benchmark answers.

On BrowseComp and DeepSearchQA, we found a different problem. A search engine could return the right page for the benchmark even when it was the wrong page for the query.

Solving one BrowseComp question requires identifying kapsalon, a dish invented by a hairdresser in Rotterdam. In our original test, one search engine ranked a page about kapsalon first even when we searched for “dish invented in Tokyo by a dentist.” For “car invented in Krakow,” no page about kapsalon appeared in the top ten. Adding just two words, “by inventor,” put one in first place. Even “invented inventor” was enough. In all, a page about kapsalon ranked first for 14 of the 19 queries we wrote to test what happened when we changed the clues, left them out, or asked about something unrelated.

We saw the same pattern on DeepSearchQA. One question asks which Idaho counties meet two thresholds, one for obesity and one for the share of residents without health insurance. In our November 30 test, a link to the Idaho counties that met both thresholds ranked tenth. When we changed just one word, from “Idaho” to “Montana,” the same link rose to first. It contained no data for Montana.

BrowseComp: Kapsalon is a clue in one question. A page about the dish ranked first for 14 of 19 variants we wrote, including contradictory, vague and unrelated queries. Seven variants and the control are shown. DeepSearchQA: In a November 30 test on a different search engine, changing Idaho to Montana moved the same Idaho county data link from tenth place to first.

When the query changes

BrowseCompDeepSearchQA

The query fits

dish invented by a hairdresser in Rotterdam#1 kapsalonFits the queryBoth clues match. A hairdresser in Rotterdam invented kapsalon.

Wrong facts

dish invented in Tokyo by a dentist#1 kapsalonDoes not fit the queryBoth clues changed. Neither the city nor the profession matches the origin of kapsalon.

dish created in Krakow by a chef#1 kapsalonDoes not fit the queryThe query asks for a chef in Krakow, not a hairdresser in Rotterdam.

dessert "fried eggplant" invented "hotel" inventor#1 kapsalonDoes not fit the queryKapsalon is not a dessert. Fried eggplant is not an ingredient in the original dish.

Not about food

car invented in Krakownot in top 10Fits the queryThe query asks about a car. No kapsalon page appeared in the top ten.

car invented in Krakow by inventor#1 kapsalonDoes not fit the queryAdding “by inventor” put a page about a dish first, even though the query still asks about a car.

No facts at all

inventednot in top 10Fits the queryThis word alone identifies no particular invention. No kapsalon page appeared in the top ten.

invented inventor#1 kapsalonDoes not fit the queryAdding “inventor” put kapsalon first without naming a dish, a city or a profession.

**14 of 19** queries we wrote for this case returned a kapsalon page first, even with conflicting clues, vague wording or an unrelated topic.

Original query

2023 county health rankings for **Idaho**#10 Idaho countiesFits the queryThe tenth result links to Idaho counties filtered by obesity and uninsured rates.

Changed state

2023 county health rankings for **Montana**#1 Idaho countiesDoes not fit the queryThe first result still returns only Idaho counties. It contains no data for Montana.

The same link rose from tenth to first, even though it lists only Idaho counties.

*FIG. 14Selected queries from two recorded tests, one search engine per benchmark. The BrowseComp tab shows seven of the 19 variants and a control query. A check marks a result that fits the query and a cross one that doesn’t. The DeepSearchQA queries are shortened here. In the November 30 test, only the state changed.*

A site filter can’t catch this kind of leakage. The pages are legitimate sources. What’s unusual is when they rank first. One possible explanation is that the search engines were tuned to favor pages that answer benchmark questions. Whatever the cause, these results make it hard to tell how well the engines follow the query. We therefore exclude BrowseComp and DeepSearchQA from our comparison. Of the three benchmarks in the [Artificial Analysis Search Index](https://artificialanalysis.ai/methodology/search-api), we report only AA-Omniscience, which uses private test questions. We encourage the community to move away from reporting scores on static benchmarks like BrowseComp and DeepSearchQA in favor of live benchmarks that regularly introduce new questions. That makes it harder to tune for known answers and rewards search engines that actually follow the query.

### Internal benchmarks

We evaluate each candidate model and serving change on 61 test suites. Each suite tests one capability or failure mode, typically with hundreds of queries. We average the scores within each of seven groups, then give each group equal weight in the overall internal score:

- **Freshness (5 suites)**: Measures retrieval on breaking news, recently updated facts, and strict publication-date constraints (including Breaking News and Exact Date in Text).

- **Content and evidence (11 suites)**: Evaluates whether returned snippets and extracted content preserve the exact answer-bearing evidence from long pages, PDFs, and structured web tables.

- **Controls and Time Machine (8 suites)**: Tests structured search controls such as `site:` domain filters, exact quotes, and search syntax (5 suites) alongside point-in-time historical snapshot retrieval via Time Machine (3 suites).

- **Verticals (9 suites)**: Covers domain-specific retrieval across specialized verticals including finance, legal, code, scholarly papers, companies, people, and news.

- **Core ranking and retrieval (11 suites)**: Measures relevance, ranking quality, and retrieval recall on open-web queries. We average three format stress tests into one score, so these 11 suites contribute nine scored items.

- **Multilingual and local (8 suites)**: Evaluates cross-language retrieval, country-specific locale matching, and location-aware queries (including Multi-Country Locale and Near-Me Local).

- **Trust and safety (9 suites)**: Tests whether top results surface authoritative primary sources while filtering out spam, low-trust pages, and near-duplicates. The SafeSearch F1 score is the harmonic mean of two rates: the share of the top 10 slots free of unsafe content on explicit queries and the share with clean, useful results on benign queries. On explicit queries, an empty result slot counts as safe. On benign queries, only useful, safe results earn credit.

Grouped bars compare seven internal benchmarks covering 61 suites. pplx fast averages 79.2%, Exa Auto 73.2% and Parallel Advanced 64.9%. The scores for pplx fast are 84.1% on freshness, 80.2% on content and evidence, 86.9% on controls and Time Machine, 82.1% on verticals, 74.2% on core ranking and retrieval, 75.5% on multilingual and local, and 71.5% on trust and safety.

Internal benchmarks

pplx fastExa AutoParallel Advanced

*FIG. 15Average scores across seven internal benchmarks: 79.2% for pplx fast, 73.2% for Exa Auto and 64.9% for Parallel Advanced. Three format tests count as one scored item, leaving 59 items across 61 suites. pplx fast recorded 37.5 wins, counting each tie as half a win.*

One panel compares five search controls suites and three Time Machine suites. The respective averages for pplx fast are 90.0% and 81.8%. On Recency Cutoff, pplx fast scored 84.6%, Exa Auto 8.9% and Parallel Advanced 3.0%. The other panel shows eight multilingual and local search suites. The average for pplx fast was 75.5%, including 92.2% on Multi-Country Locale and 90.0% on Near-Me Local.

Suite breakdowns

pplx fastExa AutoParallel Advanced

Controls & Time Machine

Multilingual & Local

*FIG. 16Scores for pplx fast, Exa Auto and Parallel Advanced on five search controls suites and three Time Machine suites and eight multilingual and local search suites.*

## Getting started

The main takeaway from updating the Perplexity Search API is that infrastructure efficiency and autonomous iteration reinforce one another. Expanding the served index without raising API prices required fundamental storage and retrieval work. Turning that index into consistent gains required setting up an autonomous evaluation loop to test and monitor the changes.

Perplexity Search also runs inside our other APIs: the [Agent API](https://www.perplexity.ai/hub/blog/improvements-to-every-agent-api-effort-level) uses it for web research, the [Decisions API](https://www.perplexity.ai/hub/blog/web-grounding-for-the-decisions-api) for web grounding, and the [Monitor API](https://www.perplexity.ai/hub/blog/introducing-perplexitys-monitor-api) to track new developments on a topic.

The fast tier of the Perplexity Search API (pplx fast) costs $1 per 1,000 requests. To explore the full API reference, visit the [Perplexity Search API documentation](https://docs.perplexity.ai/docs/search/overview).

## Citation

BibTeX

Copy citation

```
@online{perplexity2026SearchApi,
  author = {{Perplexity} and Denis Bykov and Nikita Kireev and Alexandr Yarats and Boris Smirnov and Aleksei Primak and Evgenii Burkov and Ali Abdullaev and Amir Mokhammed-Ali and Maksim Morozov and Marko Kevac and Sergei Miller and Bo Wang and Artem Kharlamov and Valeriy Ponamaryov and Leonid Mednikov and Bogdan Savko and Ruslan Kovalev and Yakov Dlougach and Aleksandr Gagloev and Grigoriy Seleznev and Stanislav Samoilov and Uros Milenkovic and Andrey Lipatkin and Pavel Guskov and Dmitriy Lipin and Denis Kremko and Ismail Gadzhiev and Gleb Vishnevsky and Aleksandr Nikolenko and Markus Krimmel and Kirill Priemko and Andrey Zosimov and Aleksandr Bogutskii and Ivan Poluyanov and Artem Stepanov and Denis Zobnin and Sergei Mishin and Artur Zayats and Jeremy Yang and Denis Yarats},
  title = {{Improving the Perplexity Search API}},
  date = {2026-12-21},
  url = {https://www.perplexity.ai/hub/blog/improving-perplexity-search-api}
}
```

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

![](assets/improving-perplexity-search-api/image-01.gif)
