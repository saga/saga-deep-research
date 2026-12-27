# ADR-0007: Provider-neutral deep research method with code-first validation

- Status: Accepted
- Date: 2026-12-27

## Context

A research workflow needs repeatable research methodology, but the method should survive changes to model providers, search services and agent frameworks. Many operations in research are deterministic and should not consume model calls.

## Decision

Maintain a parent Deep Research skill and focused sub-skills as plain Markdown. Use the skills as role instructions in one agent session by default; separate sub-agents are optional for independent branches or specialist review. Keep provider integrations behind small adapters.

Implement deterministic operations in JavaScript/Node.js: parsing and schema checks, URL normalization/deduplication, calculations, date/unit handling, exact quote matching, citation-reference validation, hashes, budgets and workflow state. Use Python only when its scientific or data-processing ecosystem is materially advantageous.

Reserve model calls for semantic tasks such as research planning, source criticism, evidence interpretation, gap assessment and synthesis. The model does not own deterministic validation or workflow control.

## Consequences

- The research method is portable across providers and agent frameworks.
- Routine validation is reproducible and does not require model tokens.
- Skills remain easy to inspect, edit and reuse.
- The project avoids a general-purpose multi-agent framework and unnecessary Python runtime dependencies.
