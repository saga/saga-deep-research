# saga-deep-research

A small, resumable deep-research workflow. The workflow owns state, budgets, checkpoints and concurrency; the model plans research, analyzes evidence and writes the report.

## Current scope

- One agent by default; bounded parallel search for independent queries.
- Iterative plan → search/read → evidence analysis → gap check → report.
- Persistent JSON checkpoints; interrupted runs can be resumed.
- Durable raw source captures, extracted content, intermediate analyses and source-linked evidence for later re-analysis.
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
npm run verify
```

Research records, original retrievals and intermediate artifacts are stored under the repository-local `.data/research/<research-id>/` directory by default. Each task directory contains `task.json`, a hash/size `manifest.json`, and categorized raw search/source captures, extracted text, planning/evidence model outputs and report drafts. Use `npm run verify` to run tests plus storage-integrity and no-OS-temp checks. They are retained for future re-analysis, not only held in memory or written to OS temp directories. The `original/` directory is immutable raw material.

## Research method

The provider-neutral parent method and focused sub-skills live in `.skills/`. The workflow loads them as role instructions and preserves the exact skill text used for each task. Deterministic validation is implemented in JavaScript; Python is used only when its data/scientific ecosystem is genuinely useful. See [the Deep Research method](.skills/deep_research/index.md).

## Architecture decisions

Key decisions and their rationale are recorded in [docs/adr/](docs/adr/). The current system boundary is described in [docs/architecture.md](docs/architecture.md).


## Evidence quality and provenance

Sources are classified by material type and publisher context; claims are separately labeled as verified facts, attributed statements, calculations, inferences, contested claims or decisions. Evidence links exact source passages to claims and records whether it supports, contradicts or qualifies them. No universal source trust score is used. See [the evidence and source quality method](docs/evidence-and-source-quality.md).
