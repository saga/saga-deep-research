const MATERIAL_TYPES = new Set([
  'raw_data', 'primary_record', 'normative_document', 'research_publication',
  'official_technical_document', 'vendor_statement', 'independent_analysis',
  'author_opinion', 'unknown',
]);
const EPISTEMIC_STATUSES = new Set([
  'verified_fact', 'attributed_claim', 'derived_result', 'inference',
  'hypothesis', 'contested', 'unknown', 'human_judgment', 'human_decision',
]);
const EVIDENCE_RELATIONS = new Set(['supports', 'contradicts', 'qualifies', 'context_only']);
const INDEPENDENCE = new Set(['independent', 'interested_party', 'unknown']);
const PUBLICATION_STATUSES = new Set(['final', 'draft', 'preprint', 'unknown']);

function validatePlan(plan) {
  const errors = [];
  if (!plan || typeof plan !== 'object' || Array.isArray(plan)) return { valid: false, errors: ['Plan must be an object'] };
  if (typeof plan.stop !== 'boolean') errors.push('stop must be a boolean');
  if (!Array.isArray(plan.questions)) errors.push('questions must be an array');
  const questions = [];
  const seen = new Set();
  for (const [index, item] of (Array.isArray(plan.questions) ? plan.questions : []).entries()) {
    if (!item || typeof item.question !== 'string' || !item.question.trim()) {
      errors.push('questions[' + index + '].question must be a non-empty string');
      continue;
    }
    if (!Array.isArray(item.queries)) {
      errors.push('questions[' + index + '].queries must be an array');
      continue;
    }
    const queries = item.queries.filter((q) => typeof q === 'string' && q.trim())
      .map((q) => q.trim()).filter((q) => {
        const key = q.toLocaleLowerCase();
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
    questions.push({ question: item.question.trim(), queries });
  }
  return { valid: errors.length === 0, errors, value: { stop: plan.stop === true, questions } };
}

function validateEvidence(analysis, sources) {
  const errors = [];
  if (!analysis || typeof analysis !== 'object' || Array.isArray(analysis)) {
    return { valid: false, errors: ['Evidence analysis must be an object'], findings: [], rejected: [], sourceAssessments: [] };
  }
  for (const key of ['findings', 'gaps', 'contradictions']) {
    if (!Array.isArray(analysis[key])) errors.push(key + ' must be an array');
  }
  if (analysis.sourceAssessments !== undefined && !Array.isArray(analysis.sourceAssessments)) errors.push('sourceAssessments must be an array');
  const sourceByUrl = new Map(sources.map((source) => [source.url, source]));
  const sourceAssessments = [];
  const seenAssessments = new Set();
  for (const [index, item] of (Array.isArray(analysis.sourceAssessments) ? analysis.sourceAssessments : []).entries()) {
    const reasons = [];
    if (!item || typeof item.sourceUrl !== 'string' || !sourceByUrl.has(item.sourceUrl)) reasons.push('sourceUrl does not match a supplied source');
    if (!item || !MATERIAL_TYPES.has(item.materialType)) reasons.push('materialType is invalid');
    if (item && item.independence !== undefined && !INDEPENDENCE.has(item.independence)) reasons.push('independence is invalid');
    if (item && item.publicationStatus !== undefined && !PUBLICATION_STATUSES.has(item.publicationStatus)) reasons.push('publicationStatus is invalid');
    if (reasons.length) errors.push('sourceAssessments[' + index + ']: ' + reasons.join(', '));
    else if (!seenAssessments.has(item.sourceUrl)) {
      seenAssessments.add(item.sourceUrl);
      sourceAssessments.push({
        ...item,
        publisher: typeof item.publisher === 'string' ? item.publisher : null,
        authors: Array.isArray(item.authors) ? item.authors.filter((v) => typeof v === 'string') : [],
        limitations: Array.isArray(item.limitations) ? item.limitations.filter((v) => typeof v === 'string') : [],
        independence: item.independence || 'unknown',
        publicationStatus: item.publicationStatus || 'unknown',
      });
    }
  }
  for (const source of sources) {
    if (!seenAssessments.has(source.url)) sourceAssessments.push({
      sourceUrl: source.url, materialType: 'unknown', independence: 'unknown',
      publicationStatus: 'unknown', limitations: ['Source classification was not supplied'],
    });
  }
  const findings = [];
  const rejected = [];
  for (const [index, finding] of (Array.isArray(analysis.findings) ? analysis.findings : []).entries()) {
    const reasons = [];
    if (!finding || typeof finding.claim !== 'string' || !finding.claim.trim()) reasons.push('claim is missing');
    if (!finding || typeof finding.sourceUrl !== 'string' || !sourceByUrl.has(finding.sourceUrl)) reasons.push('sourceUrl does not match a supplied source');
    if (!finding || typeof finding.quote !== 'string' || !finding.quote.trim()) reasons.push('quote is missing');
    if (!finding || !['high', 'medium', 'low'].includes(finding.confidence)) reasons.push('confidence must be high, medium or low');
    if (finding && finding.epistemicStatus !== undefined && !EPISTEMIC_STATUSES.has(finding.epistemicStatus)) reasons.push('epistemicStatus is invalid');
    if (finding && finding.relation !== undefined && !EVIDENCE_RELATIONS.has(finding.relation)) reasons.push('relation is invalid');
    const source = finding && sourceByUrl.get(finding.sourceUrl);
    if (source && typeof finding.quote === 'string' && finding.quote.trim() && !String(source.text || '').includes(finding.quote.trim())) {
      reasons.push('quote is not an exact substring of the supplied source text');
    }
    if (reasons.length) rejected.push({ index, finding, reasons });
    else findings.push({
      ...finding, claim: finding.claim.trim(), quote: finding.quote.trim(),
      epistemicStatus: finding.epistemicStatus || 'attributed_claim',
      relation: finding.relation || 'supports',
    });
  }
  return { valid: errors.length === 0 && rejected.length === 0, errors, findings, rejected, sourceAssessments };
}

function validateEntityGraph(graph, sources) {
  const errors = [];
  const sourceByUrl = new Map(sources.map((source) => [source.url, source]));
  if (graph === undefined || graph === null) return { valid: false, errors: ['entityGraph is required'], entities: [], relations: [] };
  if (!graph || typeof graph !== 'object' || Array.isArray(graph)) {
    return { valid: false, errors: ['entityGraph must be an object'], entities: [], relations: [] };
  }
  if (!Array.isArray(graph.entities)) errors.push('entityGraph.entities must be an array');
  if (!Array.isArray(graph.relations)) errors.push('entityGraph.relations must be an array');
  const validTypes = new Set(['PERSON','ORGANIZATION','LOCATION','EVENT','PRODUCT','TECHNOLOGY','DOCUMENT','CONCEPT','SYSTEM','OTHER']);
  const entities = [];
  const ids = new Set();
  for (const [index, entity] of (Array.isArray(graph.entities) ? graph.entities : []).entries()) {
    const reasons = [];
    if (!entity || typeof entity.id !== 'string' || !entity.id.trim() || ids.has(entity.id)) reasons.push('id is missing or duplicated');
    if (!entity || typeof entity.canonicalName !== 'string' || !entity.canonicalName.trim()) reasons.push('canonicalName is missing');
    if (!entity || !validTypes.has(entity.type)) reasons.push('type is invalid');
    if (!entity || !['resolved','unresolved'].includes(entity.resolutionStatus)) reasons.push('resolutionStatus is invalid');
    if (!entity || !Array.isArray(entity.mentions) || !entity.mentions.length) reasons.push('mentions must be a non-empty array');
    if (reasons.length) errors.push('entityGraph.entities[' + index + ']: ' + reasons.join(', '));
    else {
      ids.add(entity.id);
      for (const [mentionIndex, mention] of entity.mentions.entries()) {
        const source = mention && sourceByUrl.get(mention.sourceUrl);
        if (!source) errors.push('entityGraph.entities[' + index + '].mentions[' + mentionIndex + ']: sourceUrl is unknown');
        else if (typeof mention.quote !== 'string' || !mention.quote.trim() || !String(source.text || '').includes(mention.quote.trim())) {
          errors.push('entityGraph.entities[' + index + '].mentions[' + mentionIndex + ']: quote is not an exact source substring');
        }
        if (!mention || typeof mention.surfaceForm !== 'string' || !mention.surfaceForm.trim()) {
          errors.push('entityGraph.entities[' + index + '].mentions[' + mentionIndex + ']: surfaceForm is missing');
        }
      }
      entities.push({ ...entity, aliases: Array.isArray(entity.aliases) ? entity.aliases.filter((x) => typeof x === 'string') : [] });
    }
  }
  const relations = [];
  for (const [index, relation] of (Array.isArray(graph.relations) ? graph.relations : []).entries()) {
    const reasons = [];
    if (!relation || !ids.has(relation.sourceEntityId)) reasons.push('sourceEntityId is unknown');
    if (!relation || !ids.has(relation.targetEntityId)) reasons.push('targetEntityId is unknown');
    if (!relation || typeof relation.predicate !== 'string' || !relation.predicate.trim()) reasons.push('predicate is missing');
    const source = relation && sourceByUrl.get(relation.sourceUrl);
    if (!source) reasons.push('sourceUrl is unknown');
    else if (typeof relation.quote !== 'string' || !relation.quote.trim() || !String(source.text || '').includes(relation.quote.trim())) {
      reasons.push('quote is not an exact source substring');
    }
    if (reasons.length) errors.push('entityGraph.relations[' + index + ']: ' + reasons.join(', '));
    else relations.push(relation);
  }
  return { valid: errors.length === 0, errors, entities, relations };
}

function validateCitations(report, sourceCount) {
  const references = [...String(report || '').matchAll(/\[S(\d+)\]/g)].map((match) => Number(match[1]));
  const invalid = [...new Set(references.filter((number) => number < 1 || number > sourceCount))];
  return {
    valid: invalid.length === 0 && references.length > 0,
    references: [...new Set(references)],
    invalid,
    warnings: references.length ? [] : ['Report contains no source citations'],
  };
}

module.exports = { validatePlan, validateEvidence, validateEntityGraph, validateCitations, MATERIAL_TYPES, EPISTEMIC_STATUSES, EVIDENCE_RELATIONS };
