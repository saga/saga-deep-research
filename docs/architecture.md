# Architecture

## C-mode boundary

The workflow is the source of truth for task state and execution. The model is used only for research decisions and language work.

| Concern | Owner |
|---|---|
| Task lifecycle, checkpointing, resume | ResearchEngine + ResearchStore |
| Iteration/query/source/time budgets | ResearchEngine |
| Bounded parallel search | ResearchEngine |
| Research planning and evidence analysis | Configured model provider, guided by skills |
| Search and page extraction | WebResearchProvider |
| Source/evidence provenance | Task JSON and durable artifact files |
| Final synthesis | Configured model provider, guided by skills |

## Research method and deterministic validation

The parent method is `.skills/deep_research/index.md`. Focused sub-skills are loaded as role instructions at the planning, evidence-analysis and synthesis boundaries, then snapshotted into the task artifact directory. They are plain Markdown and do not require a particular agent framework. One agent session is the default; separate sub-agents are optional for independent branches or specialist review.

Node.js code validates plan structure, deduplicates queries, verifies that each evidence finding points to a supplied source and that its quote is an exact substring of that source, and checks report citation IDs against the source list. Invalid findings are retained in the validation artifacts as rejected records rather than silently accepted. Arithmetic, dates, units, hashes, URL handling, budgets and workflow state should likewise be computed in code. Python is reserved for tasks where its data/scientific ecosystem materially helps.

## Research loop

1. Plan a small set of research questions and search queries.
2. Search in bounded parallel groups.
3. Persist the raw search response and source metadata.
4. Download/read sources and persist the original response before extraction or transformation.
5. Persist extracted text, plans, evidence analyses, gaps and report drafts as the workflow advances.
6. Re-plan from unresolved gaps and contradictions.
7. Stop when coverage is adequate or a hard budget is reached.
8. Synthesize a report with source references.

The loop is deliberately single-agent. Parallelism is limited to independent search/read operations. Worker agents are not introduced until real workloads demonstrate that the added coordination improves coverage or latency.

## Persistence and recovery

Each research task has a repository-local artifact directory, by default `.data/research/<research-id>/`, containing `task.json`, `manifest.json`, and categorized `search/`, `sources/`, `extracted/`, `planning/`, `analysis/`, `skills/`, `validation/`, and `reports/` files. Its task record and durable files retain the raw retrieved material, metadata, extracted text, intermediate analysis, evidence and report versions. Persist the raw response before parsing or transforming it; a final report is not a substitute for its source evidence. Artifacts must remain available for later re-analysis and must not be stored only in memory or in an operating-system temporary directory.

A task is checkpointed after each iteration and at state transitions. A failed or cancelled task retains collected sources and evidence; resume continues from saved task data. If atomic replacement requires staging, stage within the same task directory. Credentials and SDK session objects are never stored. Raw captures must exclude or redact credentials, cookies, authorization headers and other secrets.

## Evidence and citation rule

Each extracted finding contains a claim, source URL, exact supporting excerpt and confidence, linked to a preserved raw source and extracted representation. The report cites the ordered source list as [S1], [S2], etc. A citation is useful only when the referenced source actually supports the associated claim. Gaps and contradictions remain visible in the task record.

## Limits

Defaults are intentionally conservative: four research iterations, twelve search queries, twenty sources and three concurrent searches. These are operational guardrails, not claims that every task needs that much research.

## Architecture decision records

- [ADR-0001: Workflow owns orchestration; agent owns research reasoning](adr/0001-workflow-agent-boundary.md)
- [ADR-0002: Use Microsoft Copilot SDK v2 in an isolated, tool-restricted runtime](adr/0002-copilot-sdk-v2-runtime.md)
- [ADR-0003: Persist resumable tasks and evidence provenance as JSON](adr/0003-task-checkpoint-and-evidence-records.md)
- [ADR-0004: Keep the research loop single-agent and parallelize I/O only](adr/0004-single-agent-bounded-parallelism.md)
- [ADR-0005: Keep original materials immutable and minimize architecture](adr/0005-immutable-original-and-minimal-design.md)
- [ADR-0006: Preserve raw research inputs and intermediate artifacts in the repository](adr/0006-durable-raw-evidence-and-intermediates.md)
- [ADR-0007: Provider-neutral deep research method with code-first validation](adr/0007-provider-neutral-code-first-method.md)
- [ADR-0008: Separate source material, claims and evidence assessment](adr/0008-source-claim-evidence-separation.md)


## Operational verification

Run `npm run verify` before merging changes. It runs the unit tests, rejects OS temporary-directory usage in runtime/scripts, and verifies every saved task manifest and artifact SHA-256/byte count. Run `npm run verify:artifacts` after research runs to audit the on-disk artifact store independently.


## Source, claim and evidence distinctions

Research materials are not assigned one universal trust score. Source records material type and publisher/provenance; Claim records epistemic status; Evidence links an exact source passage to a claim with a support/contradiction/qualification/context relation; assessment records claim-specific limitations. The workflow classifies sources during evidence analysis and persists the assessment on task sources. Missing classifications remain `unknown`. See [Evidence and source quality](evidence-and-source-quality.md) and [ADR-0008](adr/0008-source-claim-evidence-separation.md).

JavaScript validates classification/status/relation enums, source URL linkage and exact quotes. These checks establish structural traceability, not semantic entailment. Important or contested claims still need independent corroboration or human review.
