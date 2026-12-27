# ADR-0006: Preserve raw research inputs and intermediate artifacts in the repository

- Status: Accepted
- Date: 2026-12-27

## Context

A final report and a compact evidence summary are not sufficient for future research. Sources may change or disappear, extraction methods may improve, and later work may ask new questions of material already retrieved. Keeping only in-memory content or a final normalized representation loses the ability to reproduce and re-mine earlier research.

## Decision

Store all downloaded/retrieved research content and meaningful intermediate artifacts in a repository-local directory organized by research ID, defaulting to `.data/research/<research-id>/`. Preserve the original response/body before extraction or transformation, together with source URL, retrieval timestamp, available response metadata, content type and content hash. Also persist search results, extracted text, converted documents, plans, queries, model-generated intermediate analyses, evidence, gaps/contradictions, checkpoints and report drafts.

Do not use operating-system temporary directories for downloads, extracted content, checkpoints or intermediate research files. Any staging file required for atomic replacement must be created within the same repository-local task directory. Keep this data directory Git-ignored by default; individual artifacts may be deliberately versioned when there is a concrete reason.

Never persist credentials, cookies, authorization headers, API keys or other secrets. Redact them without discarding the underlying non-sensitive source evidence and provenance.

## Consequences

- Existing research can be re-parsed, re-indexed, compared or mined without relying on the source remaining online.
- Disk usage grows with research activity; retention or cleanup must be an explicit user-controlled operation, not silent deletion during a run.
- Storage layout and artifact names should remain simple and discoverable; this decision does not require a database or a new artifact framework.
- The implementation must write durable artifacts before discarding in-memory representations or moving to the next stage.
