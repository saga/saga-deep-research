# ADR-0001: Workflow owns orchestration; agent owns research reasoning

- Status: Accepted
- Date: 2026-12-27

## Context

Deep research requires iterative planning and interpretation, but task execution also has operational requirements: durable state, bounded cost, concurrency control, cancellation and recovery. Delegating those operational responsibilities to a model makes behavior difficult to reproduce and recover.

## Decision

The deterministic workflow owns task lifecycle, stage transitions, persistence, budgets, concurrency, cancellation and resume. The agent is used for research planning, evidence analysis, gap interpretation and report synthesis. The workflow invokes the agent at explicit boundaries and validates its structured outputs before applying them.

## Consequences

- Task state and resource limits remain inspectable and enforceable without model cooperation.
- Research direction can adapt based on evidence without giving the model control of execution state.
- Model output must be treated as untrusted input and validated.
- We avoid a general-purpose agent orchestration framework; the current workflow is sufficient.
