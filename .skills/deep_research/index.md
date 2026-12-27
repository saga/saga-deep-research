# Deep Research

This is the parent research method. Apply the relevant sub-skills as focused roles; they are guidance, not framework-specific agents or executable plugins.

## Method

1. Define the decision or question the research must answer. Clarify scope, time range, geography, definitions and expected output when they materially affect the answer.
2. Decompose the question into answerable sub-questions. Identify the evidence needed to answer each and which questions can be investigated independently.
3. Search broadly enough to map the field, then prioritize primary sources: original research, official documentation, standards, filings, datasets and first-party announcements.
4. Read sources before treating search snippets as evidence. Preserve raw responses, extracted text, metadata and retrieval provenance.
5. Evaluate source authority, recency, methods, conflicts of interest, sample size and limitations. Authority is contextual; do not assign credibility from domain name alone.
6. Extract atomic claims with exact supporting passages and source links. Distinguish direct facts, source assertions, calculations and inference.
7. Track coverage against sub-questions. Identify missing evidence, stale evidence, contradictions and unsupported assumptions. Search again only to close meaningful gaps.
8. Synthesize a direct answer. Explain what is established, what is inferred, where sources disagree and what remains unknown. Cite every material factual claim.
9. Validate the result. Use deterministic code for arithmetic, dates, counts, schema checks, quote matching, URL deduplication, hashes and citation-reference integrity. Use an LLM only where semantic judgment is required.

## Role separation

- Research Planning: question decomposition, evidence plan and gap-driven iteration.
- Search Web: query formulation and discovery, not final evidence validation.
- Web Extract: source capture and relevant passage extraction.
- Source Classification: material type, publisher, publication status, independence and known limitations.
- Source Criticism: authority, methodology, recency, bias and limitations in the context of a particular claim.
- Claim-Evidence Mapping: atomic claims, epistemic status, exact quotations, and support/contradiction/qualification relationships.
- Evidence Assessment: claim-specific evidence directness, method quality, independence, recency and limitations.
- Evidence Analysis: claim extraction, exact quotations, confidence, contradictions and gaps.
- Quantitative Analysis: definitions, calculations, units, denominators, time periods and reproducibility.
- Synthesis: evidence-led narrative, citations, caveats and unanswered questions.

These roles may be run in one agent session using separate skill instructions. A separate sub-agent is optional, not the default.

## Tool and framework neutrality

The method must not depend on Copilot SDK, a specific agent framework, a search vendor or a particular model. Provider adapters supply model/search/read capabilities; the workflow owns budgets, persistence, validation and recovery. Skills are plain Markdown and can be used by different providers.

## Code before model

Use JavaScript/Node.js for deterministic work because it is the project runtime. Use Python only when a concrete task benefits from its data/scientific ecosystem and no reasonable JS implementation is available. Do not introduce a Python service or dependency just to perform simple parsing, arithmetic or file operations.

## Stop criteria

Stop when every material sub-question is answered to the required confidence, remaining gaps are explicitly bounded, additional search is unlikely to change the conclusion, or a hard budget is reached. State which condition applied.
