# ADR-0003: Persist resumable tasks and evidence provenance as JSON

- Status: Accepted
- Date: 2026-12-27

## Context

Research may take multiple iterations and can be interrupted by process termination, provider errors or budget limits. Final prose alone is insufficient for resuming work or auditing how a conclusion was reached.

## Decision

Persist each research task as a JSON document. Save meaningful stage and iteration checkpoints, including the plan, queries, discovered sources, extracted evidence, unresolved gaps and task status. Each finding must retain its source URL and supporting excerpt; reports cite the corresponding source records.

## Consequences

- A task can resume without repeating all completed work.
- Evidence and claims remain traceable for review.
- Credentials, provider sessions and transient secrets must never be persisted.
- JSON is adequate for the current single-process workflow. A database or event-sourcing layer is deferred until a demonstrated requirement justifies it.
