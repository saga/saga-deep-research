# ADR-0008: Separate source material, claims and evidence assessment

- Status: Accepted
- Date: 2026-12-27

## Context

Research inputs have different natures and relevance to different questions. Raw data, legal standards, official technical documentation, vendor statements, independent analysis, author opinions, model inferences and human decisions must not be collapsed into one source-confidence score. A source can be authoritative for one claim and weak for another.

## Decision

Use a small, explicit distinction:
- Source records material type and publisher/provenance metadata.
- Claim records the epistemic status of a statement.
- Evidence links a claim to a source passage and labels the relationship (supports, contradicts, qualifies or context-only).
- Assessment records claim-specific limitations and review status.
- Human decisions remain distinct from research findings.

Classifications are contextual. Unknown is allowed; the system must not invent missing metadata. Keep raw captures immutable and store classifications/analysis as derived artifacts. Use deterministic JavaScript for schema, enum, source-link and exact-quote validation. Use the model for semantic classification and assessment.

Do not add a global trust score, weighted ranking engine, knowledge graph, RDF store or agent framework. Semantic support still requires model review or human judgment; deterministic checks cannot prove entailment.

## Consequences

Reports can distinguish verified facts, attributed statements, calculations, inferences, disputes and decisions. Source quality is evaluated against the specific claim rather than assigned as a permanent source property.
