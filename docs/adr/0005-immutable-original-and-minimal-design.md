# ADR-0005: Keep original materials immutable and minimize architecture

- Status: Accepted
- Date: 2026-12-27

## Context

The repository contains original source material that must remain a trustworthy baseline. The research workflow is intentionally small; speculative abstractions and infrastructure would add maintenance cost before the project has corresponding needs.

## Decision

Treat `original/` as read-only input: never modify, move, rename or delete its contents. Write generated state and reports only to configured data/output locations. Build the smallest implementation that satisfies the current workflow; prefer Node.js built-ins and existing dependencies, and do not add frameworks, services, registries, worker fleets or configuration options without a concrete requirement.

## Consequences

- Original inputs remain intact and can be compared with generated research outputs.
- Generated artifacts have a separate lifecycle from source material.
- New abstractions and infrastructure require a demonstrated use case and an explicit decision.
