const test = require('node:test');
const assert = require('node:assert/strict');
const { ResearchEngine } = require('./research');

test('research workflow checkpoints evidence and produces a report', async () => {
  const saved = new Map();
  const artifacts = [];
  const store = {
    async save(task) { saved.set(task.id, structuredClone(task)); },
    async load(id) { return structuredClone(saved.get(id)); },
    async artifact(task, category, name, content) { artifacts.push({ category, name, content }); },
  };
  let plans = 0;
  const model = {
    async complete(prompt) {
      if (prompt.includes('planning a source-grounded')) {
        plans += 1;
        return JSON.stringify(plans === 1
          ? { questions: [{ question: 'What is the answer?', queries: ['primary source'] }], stop: false }
          : { questions: [], stop: true });
      }
      if (prompt.includes('Analyze these retrieved sources')) {
        return JSON.stringify({
          sourceAssessments: [{ sourceUrl: 'https://example.test/a', materialType: 'vendor_statement', publisher: 'Example Vendor', independence: 'interested_party', publicationStatus: 'final', limitations: ['Vendor-produced material'] }],
          findings: [{ claim: 'The vendor states a supported fact', sourceUrl: 'https://example.test/a', quote: 'Exact quote', confidence: 'high', epistemicStatus: 'attributed_claim', relation: 'supports' }],
          gaps: [], contradictions: [],
        });
      }
      return 'Report with [S1].';
    },
  };
  const web = {
    async search() { return [{ title: 'Example', url: 'https://example.test/a', snippet: 'snippet' }]; },
    async read() { return 'Exact quote supports a supported fact.'; },
  };
  const engine = new ResearchEngine({ store, model, web });
  const created = await engine.create('Answer this research question');
  const completed = await engine.run(created);
  assert.equal(completed.status, 'completed');
  assert.equal(completed.findings.length, 1);
  assert.equal(completed.sources[0].materialType, 'vendor_statement');
  assert.equal(completed.findings[0].epistemicStatus, 'attributed_claim');
  assert.match(completed.report, /\[S1\]/);
  assert.equal(saved.get(created.id).stage, 'completed');
  assert.ok(artifacts.some((item) => item.category === 'skills' && item.name === 'deep_research.md'));
  assert.ok(artifacts.some((item) => item.category === 'validation' && item.name === 'evidence-1.json'));
  assert.ok(artifacts.some((item) => item.category === 'validation' && item.name === 'report-citations.json'));
  assert.ok(artifacts.some((item) => item.category === 'skills' && item.name === 'source_classification.md'));
});

test('empty research question is rejected', async () => {
  const engine = new ResearchEngine({ store: {}, model: {}, web: {} });
  await assert.rejects(() => engine.create('  '), /required/);
});


const { validatePlan, validateEvidence, validateEntityGraph, validateCitations } = require('./validation');

test('deterministic validation rejects malformed plans and deduplicates queries', () => {
  const result = validatePlan({ stop: false, questions: [{ question: 'Q1', queries: [' same ', 'same', 'other'] }] });
  assert.equal(result.valid, true);
  assert.deepEqual(result.value.questions[0].queries, ['same', 'other']);
  assert.equal(validatePlan({ questions: [] }).valid, false);
});

test('evidence validation requires exact source quotes and known URLs', () => {
  const sources = [{ url: 'https://example.test/a', text: 'An exact supporting passage.' }];
  const result = validateEvidence({ findings: [
    { claim: 'Supported', sourceUrl: sources[0].url, quote: 'exact supporting passage', confidence: 'high' },
    { claim: 'Unsupported', sourceUrl: sources[0].url, quote: 'not present', confidence: 'high' },
  ], gaps: [], contradictions: [] }, sources);
  assert.equal(result.findings.length, 1);
  assert.equal(result.rejected.length, 1);
});

test('citation validation detects invalid source references', () => {
  assert.equal(validateCitations('Claim [S1].', 1).valid, true);
  assert.deepEqual(validateCitations('Claim [S3].', 1).invalid, [3]);
});


test('evidence validation distinguishes source type, claim status and evidence relation', () => {
  const sources = [{ url: 'https://example.test/vendor', text: 'We claim 50 percent faster.' }];
  const result = validateEvidence({
    sourceAssessments: [{
      sourceUrl: sources[0].url, materialType: 'vendor_statement',
      publisher: 'Vendor', independence: 'interested_party',
      publicationStatus: 'final', limitations: ['No independent benchmark'],
    }],
    findings: [{
      claim: 'The vendor claims 50 percent faster performance',
      sourceUrl: sources[0].url, quote: 'We claim 50 percent faster.',
      confidence: 'high', epistemicStatus: 'attributed_claim', relation: 'supports',
    }],
    gaps: [], contradictions: [],
  }, sources);
  assert.equal(result.valid, true);
  assert.equal(result.sourceAssessments[0].materialType, 'vendor_statement');
  assert.equal(result.findings[0].epistemicStatus, 'attributed_claim');
  assert.equal(result.findings[0].relation, 'supports');
});

test('evidence validation rejects unknown classification and relation enums', () => {
  const sources = [{ url: 'https://example.test/a', text: 'Quote.' }];
  const result = validateEvidence({
    sourceAssessments: [{ sourceUrl: sources[0].url, materialType: 'trustworthy' }],
    findings: [{
      claim: 'Claim', sourceUrl: sources[0].url, quote: 'Quote.',
      confidence: 'high', epistemicStatus: 'fact', relation: 'proves',
    }],
    gaps: [], contradictions: [],
  }, sources);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.includes('materialType is invalid')));
  assert.ok(result.rejected[0].reasons.some((reason) => reason.includes('epistemicStatus')));
});

test('missing source classifications remain explicitly unknown', () => {
  const result = validateEvidence({ findings: [], gaps: [], contradictions: [] }, [
    { url: 'https://example.test/a', text: 'text' },
  ]);
  assert.equal(result.sourceAssessments[0].materialType, 'unknown');
  assert.equal(result.sourceAssessments[0].independence, 'unknown');
});


test('entity graph validation requires source-grounded mentions and relations', () => {
  const sources = [{ url: 'https://example.test/a', text: 'Acme develops Atlas.' }];
  const graph = {
    entities: [
      { id: 'E1', canonicalName: 'Acme', type: 'ORGANIZATION', description: 'Company', aliases: [], resolutionStatus: 'resolved', mentions: [{ sourceUrl: sources[0].url, surfaceForm: 'Acme', quote: 'Acme' }] },
      { id: 'E2', canonicalName: 'Atlas', type: 'PRODUCT', description: 'Product', aliases: [], resolutionStatus: 'resolved', mentions: [{ sourceUrl: sources[0].url, surfaceForm: 'Atlas', quote: 'Atlas' }] },
    ],
    relations: [{ sourceEntityId: 'E1', predicate: 'develops', targetEntityId: 'E2', sourceUrl: sources[0].url, quote: 'Acme develops Atlas.' }],
  };
  const valid = validateEntityGraph(graph, sources);
  assert.equal(valid.valid, true);
  assert.equal(valid.entities.length, 2);
  assert.equal(valid.relations.length, 1);
  graph.relations[0].quote = 'Acme owns Atlas.';
  assert.equal(validateEntityGraph(graph, sources).valid, false);
});


test('entity graph validation requires an explicit extraction result', () => {
  const result = validateEntityGraph(undefined, []);
  assert.equal(result.valid, false);
  assert.ok(result.errors.includes('entityGraph is required'));
});
