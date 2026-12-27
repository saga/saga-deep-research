# saga-deep-research

A small, resumable deep-research workflow. The workflow owns state, budgets, checkpoints and concurrency; the model plans research, analyzes evidence and writes the report.

## Current scope

- One agent by default; bounded parallel search for independent queries.
- Iterative plan → search/read → evidence analysis → gap check → report.
- Persistent JSON checkpoints; interrupted runs can be resumed.
- Source-linked evidence and report citations.
- Tavily search + Jina Reader extraction; Microsoft Copilot SDK (`@microsoft/copilot-sdk`) v2 for model calls.
- The Copilot SDK runs in `empty` mode with no tools enabled; the research workflow owns search and source retrieval.
- No orchestration framework, database, worker fleet, or speculative plugin system.

## Requirements

Node.js 26 LTS or newer.

## Setup

```sh
npm install
cp .env.sample .env
```

Set `COPILOT_GITHUB_TOKEN` (or `GITHUB_TOKEN`), `TAVILY_API_KEY`, and optionally `COPILOT_MODEL` / `COPILOT_HOME`. Do not commit `.env`.

## Run

```sh
npm start -- research "Compare current approaches to X"
npm start -- resume <research-id>
npm test
```

Research state and outputs are written under `.data/research/`. The `original/` directory is immutable raw material.

## Architecture decisions

Key decisions and their rationale are recorded in [docs/adr/](docs/adr/). The current system boundary is described in [docs/architecture.md](docs/architecture.md).
