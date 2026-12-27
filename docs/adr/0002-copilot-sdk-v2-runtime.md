# ADR-0002: Use Microsoft Copilot SDK v2 in an isolated, tool-restricted runtime

- Status: Accepted
- Date: 2026-12-27

## Context

The project needs a supported model integration while keeping web search and source retrieval under workflow control. The previous GitHub-scoped SDK package was superseded by Microsoft's `@microsoft/copilot-sdk` package. Running the SDK in-process also shares the application process failure boundary.

## Decision

Use `@microsoft/copilot-sdk` v2. Create sessions in `empty` mode and provide an empty available-tools list. Run the SDK through `RuntimeConnection.forSpawnedStdio()` so the SDK runtime is a child process rather than sharing the workflow process. Keep model selection and the Copilot home directory configurable through environment variables.

## Consequences

- The agent cannot independently invoke shell, filesystem, browser or other Copilot tools; research I/O remains in the workflow provider.
- The spawned runtime provides process isolation, but does not replace timeouts, error handling or lifecycle cleanup in the host.
- SDK upgrades must be checked against the v2 API and runtime behavior; changing the package name alone is not a valid migration.
- Requires a supported Node.js runtime and the platform-specific SDK runtime dependencies.
