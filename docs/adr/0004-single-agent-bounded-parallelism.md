# ADR-0004: Keep the research loop single-agent and parallelize I/O only

- Status: Accepted
- Date: 2026-12-27

## Context

Multi-agent research can increase coverage for genuinely independent branches, but it also introduces coordination, duplicated work, conflicting state and additional model cost. The current project does not yet have workload evidence that justifies those costs.

## Decision

Use one research agent for planning, evidence analysis and synthesis. Allow bounded concurrency for independent search and source-fetch operations, with limits enforced by the workflow. Introduce parallel research agents only when measured workloads show a clear benefit that cannot be achieved by parallel I/O.

## Consequences

- The execution model remains understandable and easier to resume.
- Search throughput is improved without distributed agent coordination.
- Independent research branches remain a future optimization, not a default architecture.
