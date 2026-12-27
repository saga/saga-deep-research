# saga-deep-research

A small, resumable deep-research workflow. The workflow owns state, budgets, checkpoints and concurrency; the model plans research, analyzes evidence and writes the report.

## Current scope

- One agent by default; bounded parallel search for independent queries.
- Iterative plan → search/read → evidence analysis → gap check → report.
- Persistent JSON checkpoints; interrupted runs can be resumed.
- Source-linked evidence and report citations.
- Tavily search + Jina Reader extraction; GitHub Copilot SDK for model calls.
- No orchestration framework, database, worker fleet, or speculative plugin system.

## Requirements

Node.js 22.12+.

## Setup

```sh
npm install
cp .env.sample .env
```

Set `GITHUB_TOKEN`, `TAVILY_API_KEY`, and optionally `COPILOT_MODEL`. Do not commit `.env`.

## Run

```sh
npm start -- research "Compare current approaches to X"
npm start -- resume <research-id>
npm test
```

Research state and outputs are written under `.data/research/`. The `original/` directory is immutable raw material.

## Design

See [docs/architecture.md](docs/architecture.md) and the focused skills under `.skills/`.
