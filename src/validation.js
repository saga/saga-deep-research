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
    return { valid: false, errors: ['Evidence analysis must be an object'], findings: [], rejected: [] };
  }
  for (const key of ['findings', 'gaps', 'contradictions']) {
    if (!Array.isArray(analysis[key])) errors.push(key + ' must be an array');
  }
  const sourceByUrl = new Map(sources.map((source) => [source.url, source]));
  const findings = [];
  const rejected = [];
  for (const [index, finding] of (Array.isArray(analysis.findings) ? analysis.findings : []).entries()) {
    const reasons = [];
    if (!finding || typeof finding.claim !== 'string' || !finding.claim.trim()) reasons.push('claim is missing');
    if (!finding || typeof finding.sourceUrl !== 'string' || !sourceByUrl.has(finding.sourceUrl)) reasons.push('sourceUrl does not match a supplied source');
    if (!finding || typeof finding.quote !== 'string' || !finding.quote.trim()) reasons.push('quote is missing');
    if (!finding || !['high', 'medium', 'low'].includes(finding.confidence)) reasons.push('confidence must be high, medium or low');
    const source = finding && sourceByUrl.get(finding.sourceUrl);
    if (source && typeof finding.quote === 'string' && finding.quote.trim() && !String(source.text || '').includes(finding.quote.trim())) {
      reasons.push('quote is not an exact substring of the supplied source text');
    }
    if (reasons.length) rejected.push({ index, finding, reasons });
    else findings.push({ ...finding, claim: finding.claim.trim(), quote: finding.quote.trim() });
  }
  if (errors.length) return { valid: false, errors, findings, rejected };
  return { valid: rejected.length === 0, errors, findings, rejected };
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

module.exports = { validatePlan, validateEvidence, validateCitations };
