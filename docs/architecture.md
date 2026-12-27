# Architecture

## C-mode boundary

The workflow is the source of truth for task state and execution. The model is used only for research decisions and language work.

| Concern | Owner |
|---|---|
| Task lifecycle, checkpointing, resume | ResearchEngine + ResearchStore |
| Iteration/query/source/time budgets | ResearchEngine |
| Bounded parallel search | ResearchEngine |
| Research planning and evidence analysis | Copilot model |
| Search and page extraction | WebResearchProvider |
| Source/evidence provenance | Task JSON |
| Final synthesis | Copilot model |

## Research loop

1. Plan a small set of research questions and search queries.
2. Search in bounded parallel groups.
3. Read newly discovered sources.
4. Extract claims with exact supporting passages, source URLs and confidence.
5. Re-plan from unresolved gaps and contradictions.
6. Stop when coverage is adequate or a hard budget is reached.
7. Synthesize a report with source references.

The loop is deliberately single-agent. Parallelism is limited to independent search/read operations. Worker agents are not introduced until real workloads demonstrate that the added coordination improves coverage or latency.

## Persistence and recovery

A task is stored as one JSON document. The engine checkpoints after each iteration and at state transitions. A failed or cancelled task retains its collected sources and evidence; resume continues from the saved task. Credentials and SDK session objects are never stored.

## Evidence and citation rule

Each extracted finding contains a claim, source URL, exact short quote and confidence. The report cites the ordered source list as [S1], [S2], etc. A citation is useful only when the referenced source actually supports the associated claim. Gaps and contradictions remain visible in the task record.

## Limits

Defaults are intentionally conservative: four research iterations, twelve search queries, twenty sources and three concurrent searches. These are operational guardrails, not claims that every task needs that much research.

## Architecture decision records

- [ADR-0001: Workflow owns orchestration; agent owns research reasoning](adr/0001-workflow-agent-boundary.md)
- [ADR-0002: Use Microsoft Copilot SDK v2 in an isolated, tool-restricted runtime](adr/0002-copilot-sdk-v2-runtime.md)
- [ADR-0003: Persist resumable tasks and evidence provenance as JSON](adr/0003-task-checkpoint-and-evidence-records.md)
- [ADR-0004: Keep the research loop single-agent and parallelize I/O only](adr/0004-single-agent-bounded-parallelism.md)
- [ADR-0005: Keep original materials immutable and minimize architecture](adr/0005-immutable-original-and-minimal-design.md)
