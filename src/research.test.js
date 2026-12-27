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
          findings: [{ claim: 'A supported fact', sourceUrl: 'https://example.test/a', quote: 'Exact quote', confidence: 'high' }],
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
  assert.match(completed.report, /\[S1\]/);
  assert.equal(saved.get(created.id).stage, 'completed');
  assert.ok(artifacts.some((item) => item.category === 'skills' && item.name === 'deep_research.md'));
  assert.ok(artifacts.some((item) => item.category === 'validation' && item.name === 'evidence-1.json'));
  assert.ok(artifacts.some((item) => item.category === 'validation' && item.name === 'report-citations.json'));
});

test('empty research question is rejected', async () => {
  const engine = new ResearchEngine({ store: {}, model: {}, web: {} });
  await assert.rejects(() => engine.create('  '), /required/);
});


const { validatePlan, validateEvidence, validateCitations } = require('./validation');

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
