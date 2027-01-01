#!/usr/bin/env node
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const {
  findMarkdownTable,
  extractFootnoteReferences,
  parseMarkdown,
  topLevelMetrics,
  splitBeforeHeading
} = require("./lib/markdown");
const { isWithin } = require("./lib/research-contract");

const SOURCE_ID = /^S\d{2,}$/;
const CLAIM_ID = /^C\d{2,}$/;
const INSIGHT_ID = /^I\d{2,}$/;
const SAME_SOURCE_GROUP = /^G\d+$/;

function readOptional(file) {
  return fs.existsSync(file) && fs.statSync(file).isFile()
    ? fs.readFileSync(file, "utf8")
    : null;
}

function columnIndex(headers, pattern) {
  return headers.findIndex(header => pattern.test(header));
}

function tableRows(table, idPattern, idColumn = "ID") {
  if (!table) return [];
  const idIndex = table.headers.indexOf(idColumn);
  if (idIndex < 0) return [];
  return table.rows
    .map(row => Object.fromEntries(table.headers.map((header, index) => [header, row.values[index] || ""])))
    .filter(row => idPattern.test(String(row[idColumn] || "").trim()));
}

function countValues(values) {
  const counts = {};
  for (const value of values) {
    const key = String(value || "").trim() || "（未填写）";
    counts[key] = (counts[key] || 0) + 1;
  }
  return Object.fromEntries(Object.entries(counts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "zh-CN")));
}

function hasContent(value) {
  const normalized = String(value || "").trim();
  return !!normalized && !["—", "-", "N/A", "TBD", "待填写", "待补充"].includes(normalized);
}

function extractUrl(value) {
  const match = String(value || "").match(/https?:\/\/[^\s)]+/i);
  if (!match) return null;
  try { return new URL(match[0].replace(/[.,;，。；]+$/, "")).toString(); }
  catch { return null; }
}

function extractDomain(value) {
  const url = extractUrl(value);
  if (!url) return null;
  try { return new URL(url).hostname.toLowerCase().replace(/^www\./, ""); }
  catch { return null; }
}

function parseIsoDate(value) {
  const match = String(value || "").match(/\b(20\d{2})[-/](\d{1,2})[-/](\d{1,2})\b/);
  if (!match) return null;
  const year = Number(match[1]), month = Number(match[2]), day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
  return date.toISOString().slice(0, 10);
}

function parseSourceDate(value) {
  const raw = String(value || "").trim();
  const exact = parseIsoDate(raw);
  if (exact) return { date: exact, ageAnchor: exact, precision: "day" };
  const monthMatch = raw.match(/\b(20\d{2})[-/](\d{1,2})\b/);
  if (monthMatch) {
    const year = Number(monthMatch[1]), month = Number(monthMatch[2]);
    if (month >= 1 && month <= 12) {
      const normalized = year + "-" + String(month).padStart(2, "0");
      return { date: normalized, ageAnchor: normalized + "-01", precision: "month" };
    }
  }
  const yearMatch = raw.match(/\b(20\d{2})\b/);
  if (yearMatch) return { date: yearMatch[1], ageAnchor: yearMatch[1] + "-07-01", precision: "year" };
  return null;
}

function median(values) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : Number(((sorted[mid - 1] + sorted[mid]) / 2).toFixed(1));
}

function classifySourceDepth(row) {
  const status = String(row["状态"] || row["来源状态"] || "");
  const archive = String(row["归档状态"] || "");
  const representation = String(row["内容表示"] || "");
  const note = String(row["用途与限制"] || row["限制"] || "");
  const rawPath = String(row["原始内容路径"] || "");
  if (/受限|空壳|动态页面外壳|restricted|shell/i.test(status + " " + archive + " " + note)) {
    return "restricted_or_empty";
  }
  if (/model_transcription|model_summary|search_transcription/i.test(representation)) {
    return "model_transcription_only";
  }
  if (/仅抓到.{0,12}(abs|摘要)|仅核对.{0,12}(摘要|abstract)|仅摘要|摘要页|未核验原文|未核对原文/i.test(note)) {
    return "abstract_or_excerpt_only";
  }
  if (rawPath && !["—", "-"].includes(rawPath.trim())
    && ["complete", "partial"].includes(archive)) {
    return "original_bytes_captured";
  }
  return "unknown";
}

function analyzeSources(markdown, asOf) {
  if (!markdown) return { available: false, reason: "缺少 source-index.md。" };
  const table = findMarkdownTable(markdown, headers => headers.includes("ID") && headers.some(value => /状态/.test(value)));
  if (!table) return { available: false, reason: "未找到 ID/状态来源表格。" };

  const rows = tableRows(table, SOURCE_ID);
  const statusColumn = columnIndex(table.headers, /^(状态|来源状态)$/);
  const archiveColumn = columnIndex(table.headers, /归档状态/);
  const typeColumn = columnIndex(table.headers, /类型|来源类型/);
  const dateColumn = columnIndex(table.headers, /日期/);
  const directionColumn = columnIndex(table.headers, /方向/);
  const urlColumn = columnIndex(table.headers, /^URL$/i);
  const publisherColumn = columnIndex(table.headers, /发布者|发布机构|机构|publisher|organization/i);
  const titleColumn = columnIndex(table.headers, /标题|名称/);
  const representationColumn = columnIndex(table.headers, /内容表示/);
  const sourceDepthById = {};
  const rawPathColumn = columnIndex(table.headers, /原始内容路径/);
  const derivedPathColumn = columnIndex(table.headers, /派生内容路径/);
  const groupColumn = columnIndex(table.headers, /同源组/);
  const independenceGroupMembers = new Map();

  const statuses = statusColumn >= 0 ? countValues(rows.map(row => row[table.headers[statusColumn]])) : {};
  const archives = archiveColumn >= 0 ? countValues(rows.map(row => row[table.headers[archiveColumn]])) : {};
  const types = typeColumn >= 0 ? countValues(rows.map(row => row[table.headers[typeColumn]])) : {};
  const directions = {};
  const domains = [];
  const dated = [];
  let missingDate = 0;
  let missingUrl = 0;
  let missingTitle = 0;
  let archivedOriginals = 0;
  let derivedPaths = 0;
  let duplicateUrls = 0;
  const seenUrls = new Set();

  for (const row of rows) {
    const url = urlColumn >= 0 ? extractUrl(row[table.headers[urlColumn]]) : null;
    if (!url) missingUrl += 1;
    else {
      if (seenUrls.has(url)) duplicateUrls += 1;
      seenUrls.add(url);
      const domain = extractDomain(url);
      if (domain) domains.push(domain);
    }
    const title = titleColumn >= 0 ? row[table.headers[titleColumn]] : "";
    if (!String(title || "").trim()) missingTitle += 1;
    const sourceId = String(row.ID || "").trim();
    if (SOURCE_ID.test(sourceId)) {
      const rawGroup = groupColumn >= 0 ? String(row[table.headers[groupColumn]] || "").trim() : "";
      const independenceGroup = SAME_SOURCE_GROUP.test(rawGroup) ? rawGroup : null;
      const independenceReviewed = groupColumn >= 0 && (!!independenceGroup || rawGroup === "—" || rawGroup === "-");
      if (independenceGroup) {
        if (!independenceGroupMembers.has(independenceGroup)) independenceGroupMembers.set(independenceGroup, []);
        independenceGroupMembers.get(independenceGroup).push(sourceId);
      }
      sourceDepthById[sourceId] = {
        depth: classifySourceDepth(row),
        publisher: publisherColumn >= 0 ? String(row[table.headers[publisherColumn]] || "").trim() : "",
        domain: url ? extractDomain(url) : null,
        independenceGroup,
        independenceReviewed
      };
    }
    if (dateColumn >= 0) {
      const parsedDate = parseSourceDate(row[table.headers[dateColumn]]);
      if (parsedDate) dated.push({
        date: parsedDate.date,
        precision: parsedDate.precision,
        ageDays: Math.floor((Date.parse(asOf + "T00:00:00Z") - Date.parse(parsedDate.ageAnchor + "T00:00:00Z")) / 86400000)
      });
      else missingDate += 1;
    } else missingDate += 1;
    if (directionColumn >= 0) {
      for (const direction of String(row[table.headers[directionColumn]] || "").split(/[、,，;；]/).map(value => value.trim()).filter(Boolean)) {
        directions[direction] = (directions[direction] || 0) + 1;
      }
    }
    if (archiveColumn >= 0 && ["complete", "partial", "restricted"].includes(row[table.headers[archiveColumn]])) {
      if (rawPathColumn >= 0 && String(row[table.headers[rawPathColumn]] || "").trim() && !["—", "-"].includes(String(row[table.headers[rawPathColumn]]).trim())) archivedOriginals += 1;
    }
    if (derivedPathColumn >= 0 && String(row[table.headers[derivedPathColumn]] || "").trim() && !["—", "-"].includes(String(row[table.headers[derivedPathColumn]]).trim())) derivedPaths += 1;
  }

  const domainCounts = countValues(domains);
  const domainTotal = domains.length;
  const domainShares = Object.values(domainCounts).map(count => count / domainTotal);
  const domainHhi = domainTotal ? Number(domainShares.reduce((sum, share) => sum + share * share, 0).toFixed(4)) : null;
  const publisherKeys = rows.map(row => {
    const publisher = publisherColumn >= 0 ? String(row[table.headers[publisherColumn]] || "").trim() : "";
    const url = urlColumn >= 0 ? extractUrl(row[table.headers[urlColumn]]) : null;
    return publisher || (url ? extractDomain(url) : null);
  }).filter(Boolean);
  const publisherCounts = countValues(publisherKeys);
  const publisherTotal = publisherKeys.length;
  const publisherShares = Object.values(publisherCounts).map(count => count / publisherTotal);
  const publisherHhi = publisherTotal ? Number(publisherShares.reduce((sum, share) => sum + share * share, 0).toFixed(4)) : null;
  const exactAges = dated.filter(item => item.precision === "day").map(item => item.ageDays).filter(age => age >= 0);
  const precisionDistribution = countValues(dated.map(item => item.precision));
  const latest = dated.slice().sort((a, b) => a.date.localeCompare(b.date)).slice(-1)[0] || null;
  const freshness = {
    datedCount: dated.length,
    missingDateCount: missingDate,
    datedShare: rows.length ? Number((dated.length / rows.length).toFixed(3)) : 0,
    precisionDistribution,
    exactDateCount: precisionDistribution.day || 0,
    monthPrecisionCount: precisionDistribution.month || 0,
    yearPrecisionCount: precisionDistribution.year || 0,
    exactDateShare: rows.length ? Number(((precisionDistribution.day || 0) / rows.length).toFixed(3)) : 0,
    latestDate: latest ? latest.date : null,
    latestDatePrecision: latest ? latest.precision : null,
    medianAgeDays: median(exactAges),
    within180Days: exactAges.filter(age => age <= 180).length,
    within365Days: exactAges.filter(age => age <= 365).length,
    futureDatedCount: dated.filter(item => item.ageDays < 0).length
  };

  const independenceReviewedCount = Object.values(sourceDepthById).filter(item => item.independenceReviewed).length;
  const warnings = [];
  if (freshness.datedShare < 0.6) warnings.push("来源日期可识别率偏低；部分来源未提供可识别的发布日期/版本日期。");
  if (freshness.exactDateShare < 0.3) warnings.push("精确到日的来源日期占比偏低；月/年粒度日期不参与天数新鲜度计算。");
  if (groupColumn < 0 || independenceReviewedCount < rows.length) warnings.push("同源关系尚未完整评估；未明确填写同源组或 — 的来源不得默认视为独立来源。");
  if (publisherTotal && publisherCounts[Object.keys(publisherCounts)[0]] / publisherTotal > 0.5) warnings.push("超过一半的来源来自同一发布者/域名；这描述集中度，不代表来源是否独立。");
  if (duplicateUrls) warnings.push("来源索引存在 " + duplicateUrls + " 条重复 URL。");

  return {
    available: true,
    total: rows.length,
    statusDistribution: statuses,
    archiveDistribution: archives,
    typeDistribution: types,
    directionDistribution: Object.fromEntries(Object.entries(directions).sort((a, b) => b[1] - a[1])),
    metadata: {
      missingTitleCount: missingTitle,
      missingUrlCount: missingUrl,
      duplicateUrlCount: duplicateUrls,
      originalArchivePathCount: archivedOriginals,
      derivedPathCount: derivedPaths
    },
    sourceDepthDistribution: countValues(Object.values(sourceDepthById).map(item => item.depth)),
    sourceDepthById,
    independenceGroups: {
      columnPresent: groupColumn >= 0,
      groupCount: independenceGroupMembers.size,
      groupedSourceCount: [...independenceGroupMembers.values()].reduce((sum, members) => sum + members.length, 0),
      reviewedSourceCount: independenceReviewedCount,
      unreviewedSourceCount: Math.max(0, rows.length - independenceReviewedCount)
    },
    publisherDiversity: {
      uniqueDomains: Object.keys(domainCounts).length,
      publisherOrDomainDistribution: publisherCounts,
      topPublisherOrDomainShare: publisherTotal ? Number(Math.max(...publisherShares).toFixed(3)) : null,
      domainHhi,
      publisherHhi
    },
    freshness,
    warnings
  };
}

function analyzeClaims(markdown, sourceDepthById = {}) {
  if (!markdown) return { available: false, reason: "缺少 claim-evidence-matrix.md。" };
  const table = findMarkdownTable(markdown, headers =>
    headers.some(value => /Claim ID|主张 ID/i.test(value)) && headers.some(value => /主张/.test(value))
  );
  if (!table) return { available: false, reason: "未找到 Claim ID/主张矩阵表格。" };
  const idHeader = table.headers.find(value => /Claim ID|主张 ID/i.test(value)) || "ID";
  const rows = tableRows(table, CLAIM_ID, idHeader);
  const evidenceHeader = table.headers.find(value => /支持.*来源|证据来源|来源与定位/i.test(value));
  const counterHeader = table.headers.find(value => /反证|替代解释/i.test(value));
  const reasoningHeader = table.headers.find(value => /推理连接|推理/i.test(value));
  const decisionHeader = table.headers.find(value => /决策含义|决策影响/i.test(value));
  const confidenceHeader = table.headers.find(value => /置信边界|置信|缺口/i.test(value));
  let withoutSupport = 0, withCounterEvidence = 0, withReasoning = 0, withDecision = 0, withConfidenceBoundary = 0;
  let claimsWithAtLeastOneOriginalCapture = 0;
  let claimsDependingOnlyOnTranscriptions = 0;
  let claimsWithOnlyAbstractOrExcerptEvidence = 0;
  let claimsWithMultiplePublishers = 0;
  let claimsWithMultipleIndependentSources = 0;
  let claimsWithSingleIndependentGroup = 0;
  let claimsWithUnknownIndependence = 0;
  const sourceCounts = [];
  const claimEvidenceDetails = [];
  for (const row of rows) {
    const evidence = evidenceHeader ? row[evidenceHeader] : Object.values(row).join(" ");
    const sourceIds = [...new Set(evidence.match(/S\d{2,}/g) || [])];
    sourceCounts.push(sourceIds.length);
    const sourceDetails = sourceIds.map(id => ({ id, ...(sourceDepthById[id] || { depth: "unknown", publisher: "", domain: null }) }));
    const depthCounts = countValues(sourceDetails.map(item => item.depth));
    const publishers = new Set(sourceDetails.map(item => item.publisher || item.domain).filter(Boolean));
    const independentKeys = new Set();
    for (const item of sourceDetails) {
      if (item.independenceGroup) independentKeys.add("group:" + item.independenceGroup);
      else if (item.independenceReviewed) independentKeys.add("source:" + item.id);
    }
    const independentSourceCount = independentKeys.size;
    const sameSourceGroupIds = [...new Set(sourceDetails.map(item => item.independenceGroup).filter(Boolean))];
    const unknownIndependenceSourceIds = sourceDetails.filter(item => !item.independenceReviewed).map(item => item.id);
    const independenceKnown = unknownIndependenceSourceIds.length === 0;
    if (sourceDetails.some(item => item.depth === "original_bytes_captured")) claimsWithAtLeastOneOriginalCapture += 1;
    if (sourceDetails.length && sourceDetails.every(item => item.depth === "model_transcription_only")) claimsDependingOnlyOnTranscriptions += 1;
    if (sourceDetails.length && sourceDetails.every(item => item.depth === "abstract_or_excerpt_only")) claimsWithOnlyAbstractOrExcerptEvidence += 1;
    if (publishers.size >= 2) claimsWithMultiplePublishers += 1;
    if (!independenceKnown) claimsWithUnknownIndependence += 1;
    if (independenceKnown && independentSourceCount >= 2) claimsWithMultipleIndependentSources += 1;
    if (independenceKnown && sourceIds.length >= 2 && independentSourceCount === 1) claimsWithSingleIndependentGroup += 1;
    claimEvidenceDetails.push({
      claimId: row[idHeader],
      sourceIds,
      independentSourceCount,
      independenceKnown,
      unknownIndependenceSourceIds,
      sameSourceGroupIds,
      distinctPublisherOrDomainCount: publishers.size,
      depthDistribution: depthCounts
    });
    if (!sourceIds.length) withoutSupport += 1;
    if (counterHeader && hasContent(row[counterHeader])) withCounterEvidence += 1;
    if (reasoningHeader && hasContent(row[reasoningHeader])) withReasoning += 1;
    if (decisionHeader && hasContent(row[decisionHeader])) withDecision += 1;
    if (confidenceHeader && hasContent(row[confidenceHeader])) withConfidenceBoundary += 1;
  }
  return {
    available: true,
    total: rows.length,
    withoutSupportCount: withoutSupport,
    averageSupportingSourcesPerClaim: sourceCounts.length ? Number((sourceCounts.reduce((a, b) => a + b, 0) / sourceCounts.length).toFixed(2)) : null,
    claimsWithCounterEvidence: withCounterEvidence,
    claimsWithReasoning: withReasoning,
    claimsWithDecisionImplication: withDecision,
    claimsWithConfidenceBoundary: withConfidenceBoundary,
    fieldCoverage: {
      counterEvidence: rows.length ? Number((withCounterEvidence / rows.length).toFixed(3)) : null,
      reasoning: rows.length ? Number((withReasoning / rows.length).toFixed(3)) : null,
      decisionImplication: rows.length ? Number((withDecision / rows.length).toFixed(3)) : null,
      confidenceBoundary: rows.length ? Number((withConfidenceBoundary / rows.length).toFixed(3)) : null
    },
    evidenceDepth: {
      claimsWithAtLeastOneOriginalCapture,
      claimsDependingOnlyOnTranscriptions,
      claimsWithOnlyAbstractOrExcerptEvidence,
      claimsWithMultiplePublishers,
      claimsWithMultipleIndependentSources,
      claimsWithSingleIndependentGroup,
      claimsWithUnknownIndependence,
      claimDetails: claimEvidenceDetails
    }
  };
}

function analyzeInsights(markdown) {
  if (!markdown) return { available: false, reason: "缺少 insight-map.md。" };
  const table = findMarkdownTable(markdown, headers => headers.includes("ID") && headers.includes("洞察命题"));
  if (!table) return { available: false, reason: "未找到洞察 ID/命题表格。" };
  const rows = tableRows(table, INSIGHT_ID);
  const sections = new Map();
  let current = null;
  for (const token of parseMarkdown(markdown)) {
    if (token.type === "heading" && token.depth === 3) {
      const match = String(token.text || "").match(/^(I\d{2,})\b/);
      current = match ? match[1] : null;
      if (current) sections.set(current, "");
    } else if (token.type === "heading" && token.depth <= 2) {
      current = null;
    } else if (current) {
      sections.set(current, sections.get(current) + (token.raw || ""));
    }
  }
  const labels = ["反证/替代解释", "推理连接", "决策含义", "置信边界"];
  const coverage = Object.fromEntries(labels.map(label => [label, 0]));
  for (const row of rows) {
    const body = sections.get(row.ID) || "";
    for (const label of labels) {
      const pattern = new RegExp("(?:^|\\n)\\s*(?:[-*+]\\s*)?(?:\\*\\*)?" + label + "(?:\\*\\*)?\\s*[：:]\\s*\\S", "m");
      if (pattern.test(body)) coverage[label] += 1;
    }
  }
  return {
    available: true,
    total: rows.length,
    withDetailSectionCount: rows.filter(row => sections.has(row.ID)).length,
    detailFieldCoverage: Object.fromEntries(labels.map(label => [label, rows.length ? Number((coverage[label] / rows.length).toFixed(3)) : null]))
  };
}

function analyzeReport(markdown, sourceIds, insightIds) {
  if (!markdown) return { available: false, reason: "缺少 report.md。" };
  const body = splitBeforeHeading(markdown, token =>
    token.depth === 2 && /^(参考来源|参考资料|脚注|参考文献|References|Sources)\b/i.test(token.text || "")
  );
  const footnotes = extractFootnoteReferences(markdown);
  const sourceReferences = new Set([...footnotes.references].filter(id => SOURCE_ID.test(id)));
  const missingDefinitions = [...sourceReferences].filter(id => !footnotes.definitions.has(id));
  const definitionsWithoutReferences = [...footnotes.definitions.keys()].filter(id => SOURCE_ID.test(id) && !sourceReferences.has(id));
  const unknownSources = [...sourceReferences].filter(id => !sourceIds.has(id));
  const usedInsights = new Set([...body.matchAll(/\bI\d{2,}\b/g)].map(match => match[0]));
  const knownInsightUses = [...usedInsights].filter(id => insightIds.has(id));
  const tokens = parseMarkdown(body);
  const blockMetrics = topLevelMetrics(tokens);
  const structuredBlocks = blockMetrics.lists + blockMetrics.tables;
  const contentBlocks = blockMetrics.paragraphs + structuredBlocks;
  return {
    available: true,
    uniqueSourceCitations: sourceReferences.size,
    sourceCitationCoverage: sourceIds.size ? Number((new Set([...sourceReferences].filter(id => sourceIds.has(id))).size / sourceIds.size).toFixed(3)) : null,
    missingFootnoteDefinitions: missingDefinitions,
    unreferencedFootnoteDefinitions: definitionsWithoutReferences,
    citationsNotInSourceIndex: unknownSources,
    insightIdsUsed: knownInsightUses.length,
    insightIdUsageCoverage: insightIds.size ? Number((knownInsightUses.length / insightIds.size).toFixed(3)) : null,
    structure: {
      paragraphs: blockMetrics.paragraphs,
      lists: blockMetrics.lists,
      listItems: blockMetrics.listItems,
      tables: blockMetrics.tables,
      structuredBlockShare: contentBlocks ? Number((structuredBlocks / contentBlocks).toFixed(3)) : null
    }
  };
}

function buildMetrics({ workdir, runId, asOf }) {
  const runDir = path.join(workdir, "runs", runId);
  const sourceMarkdown = readOptional(path.join(runDir, "source-index.md")) || readOptional(path.join(workdir, "source-index.md"));
  const claimMarkdown = readOptional(path.join(runDir, "claim-evidence-matrix.md"));
  const insightMarkdown = readOptional(path.join(runDir, "insight-map.md"));
  const reportMarkdown = readOptional(path.join(runDir, "report.md"));
  const contextPath = path.join(workdir, "context.json");
  let context = null;
  if (fs.existsSync(contextPath)) {
    try { context = JSON.parse(fs.readFileSync(contextPath, "utf8")); }
    catch (error) { throw new Error("context.json JSON 无法解析：" + error.message); }
  }
  const plan = context?.research_plan || {};
  const sources = analyzeSources(sourceMarkdown, asOf);
  const claims = analyzeClaims(claimMarkdown, sources.sourceDepthById || {});
  const insights = analyzeInsights(insightMarkdown);
  const sourceTable = sources.available ? findMarkdownTable(sourceMarkdown, headers => headers.includes("ID") && headers.some(value => /状态/.test(value))) : null;
  const insightTable = insights.available ? findMarkdownTable(insightMarkdown, headers => headers.includes("ID") && headers.includes("洞察命题")) : null;
  const sourceIds = new Set(sourceTable ? sourceTable.rows.map(row => row.values[sourceTable.headers.indexOf("ID")]).filter(value => SOURCE_ID.test(value || "")) : []);
  const insightIds = new Set(insightTable ? insightTable.rows.map(row => row.values[insightTable.headers.indexOf("ID")]).filter(value => INSIGHT_ID.test(value || "")) : []);
  return {
    schema_version: "1.0.0",
    generated_at: new Date().toISOString(),
    as_of: asOf,
    workdir: path.resolve(workdir),
    run_id: runId,
    plan: {
      questionCount: Array.isArray(plan.questions) ? plan.questions.length : null,
      directionCount: Array.isArray(plan.directions) ? plan.directions.length : null,
      successCriterionCount: Array.isArray(plan.success_criteria) ? plan.success_criteria.length : null
    },
    sources,
    claims,
    insights,
    report: analyzeReport(reportMarkdown, sourceIds, insightIds),
    interpretation_limits: [
      "这些指标只描述当前文件中能够被脚本识别的记录，不代表研究质量总分。",
      "来源域名集中度不等于来源不独立；同一域名可能发布不同类型的独立材料。",
      "同源组去重只依据来源索引的「同源组」列；未标记的来源仍按各自独立计算，因此独立来源数是下限估计，不是独立性证明。",
      "日期统计只识别 YYYY-MM-DD 或 YYYY/MM/DD 格式；版本号或模糊日期不会被猜测。",
      "字段完整率不代表证据真正支持主张；证据相关性、反证分量和洞察价值仍由 Gate 语义审查。",
      "原始字节已捕获不等于全文已阅读或已核验；摘要/转录分类只依据来源索引中的明确状态和限制文字。"
    ]
  };
}

function renderMarkdown(metrics) {
  const lines = [
    "# Deep Research 指标摘要",
    "",
    "- 研究工作目录：" + metrics.workdir,
    "- 运行：" + metrics.run_id,
    "- 统计基准日：" + metrics.as_of,
    "",
    "## 研究计划",
    "",
    "- 研究问题：" + (metrics.plan.questionCount ?? "未记录"),
    "- 研究方向：" + (metrics.plan.directionCount ?? "未记录"),
    "- 成功标准：" + (metrics.plan.successCriterionCount ?? "未记录"),
    "",
    "## 来源",
    ""
  ];
  if (!metrics.sources.available) lines.push("- " + metrics.sources.reason);
  else {
    lines.push(
      "- 来源总数：" + metrics.sources.total,
      "- 状态分布：" + JSON.stringify(metrics.sources.statusDistribution),
      "- 归档分布：" + JSON.stringify(metrics.sources.archiveDistribution),
      "- 类型分布：" + JSON.stringify(metrics.sources.typeDistribution),
      "- 方向分布：" + JSON.stringify(metrics.sources.directionDistribution),
      "- 日期可识别率：" + metrics.sources.freshness.datedShare,
      "- 日期中位年龄（天）：" + (metrics.sources.freshness.medianAgeDays ?? "未知"),
      "- 最近日期：" + (metrics.sources.freshness.latestDate || "未知"),
      "- 不同域名数：" + metrics.sources.publisherDiversity.uniqueDomains,
      "- 最大单一发布者/域名占比：" + (metrics.sources.publisherDiversity.topPublisherOrDomainShare ?? "未知"),
      "- 同源组：" + (metrics.sources.independenceGroups.columnPresent
        ? metrics.sources.independenceGroups.groupCount + " 组 / " + metrics.sources.independenceGroups.groupedSourceCount + " 个来源"
        : "来源索引未设置同源组列，按每条来源独立计算"),
      "- 域名集中度 HHI：" + (metrics.sources.publisherDiversity.domainHhi ?? "未知"),
      "- 重复 URL：" + metrics.sources.metadata.duplicateUrlCount,
      "- 内容深度分布：" + JSON.stringify(metrics.sources.sourceDepthDistribution)
    );
    for (const warning of metrics.sources.warnings) lines.push("- 提示：" + warning);
  }
  lines.push("", "## 主张—证据矩阵", "");
  if (!metrics.claims.available) lines.push("- " + metrics.claims.reason);
  else {
    lines.push(
      "- 主张数：" + metrics.claims.total,
      "- 没有识别到支持来源的主张：" + metrics.claims.withoutSupportCount,
      "- 每条主张平均来源数：" + (metrics.claims.averageSupportingSourcesPerClaim ?? "未知"),
      "- 至少有一份原始字节捕获来源的主张：" + metrics.claims.evidenceDepth.claimsWithAtLeastOneOriginalCapture,
      "- 仅依赖模型转录来源的主张：" + metrics.claims.evidenceDepth.claimsDependingOnlyOnTranscriptions,
      "- 至少涉及两个发布者/域名的主张：" + metrics.claims.evidenceDepth.claimsWithMultiplePublishers,
      "- 至少涉及两个独立来源（按同源组去重）的主张：" + metrics.claims.evidenceDepth.claimsWithMultipleIndependentSources,
      "- 多来源但同属一个同源组的主张：" + metrics.claims.evidenceDepth.claimsWithSingleIndependentGroup,
      "- 反证字段覆盖率：" + (metrics.claims.fieldCoverage.counterEvidence ?? "未知"),
      "- 推理连接字段覆盖率：" + (metrics.claims.fieldCoverage.reasoning ?? "未知"),
      "- 决策含义字段覆盖率：" + (metrics.claims.fieldCoverage.decisionImplication ?? "未知"),
      "- 置信边界字段覆盖率：" + (metrics.claims.fieldCoverage.confidenceBoundary ?? "未知")
    );
  }
  lines.push("", "## 洞察图", "");
  if (!metrics.insights.available) lines.push("- " + metrics.insights.reason);
  else {
    lines.push("- 洞察数：" + metrics.insights.total);
    lines.push("- 详情小节覆盖：" + metrics.insights.withDetailSectionCount + "/" + metrics.insights.total);
    for (const [label, coverage] of Object.entries(metrics.insights.detailFieldCoverage)) lines.push("- " + label + "覆盖率：" + coverage);
  }
  lines.push("", "## 报告", "");
  if (!metrics.report.available) lines.push("- " + metrics.report.reason);
  else {
    lines.push(
      "- 唯一来源脚注引用数：" + metrics.report.uniqueSourceCitations,
      "- 来源索引引用覆盖率：" + (metrics.report.sourceCitationCoverage ?? "未知"),
      "- 缺少定义的脚注：" + metrics.report.missingFootnoteDefinitions.length,
      "- 未引用的脚注定义：" + metrics.report.unreferencedFootnoteDefinitions.length,
      "- 不在来源索引中的引用：" + metrics.report.citationsNotInSourceIndex.length,
      "- 已使用洞察 ID：" + metrics.report.insightIdsUsed,
      "- 洞察 ID 使用覆盖率：" + (metrics.report.insightIdUsageCoverage ?? "未知"),
      "- 段落/列表/表格：" + [metrics.report.structure.paragraphs, metrics.report.structure.lists, metrics.report.structure.tables].join(" / ")
    );
  }
  lines.push("", "## 解释限制", "");
  for (const note of metrics.interpretation_limits) lines.push("- " + note);
  return lines.join("\n") + "\n";
}

function parseArgs(argv) {
  const options = { workdir: null, runId: null, asOf: null, format: "markdown", output: null };
  const positional = [];
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (["--run", "--as-of", "--format", "--output"].includes(arg)) {
      if (!argv[i + 1]) throw new Error(arg + " 必须提供值。");
      const key = { "--run": "runId", "--as-of": "asOf", "--format": "format", "--output": "output" }[arg];
      options[key] = argv[++i];
    } else if (arg === "--help" || arg === "-h") options.help = true;
    else if (arg.startsWith("-")) throw new Error("未知参数：" + arg);
    else positional.push(arg);
  }
  if (positional.length > 1) throw new Error("只能指定一个研究工作目录。");
  options.workdir = positional[0] || null;
  if (!["markdown", "json"].includes(options.format)) throw new Error("--format 只能是 markdown 或 json。");
  return options;
}

function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help || !options.workdir) {
    process.stdout.write("用法：node .scripts/research-metrics.js <研究工作目录> [--run <run-id>] [--as-of YYYY-MM-DD] [--format markdown|json] [--output <文件>]\n");
    if (!options.help) process.exitCode = 2;
    return;
  }
  const workdir = path.resolve(path.isAbsolute(options.workdir) ? options.workdir : path.resolve(__dirname, "..", options.workdir));
  const contextPath = path.join(workdir, "context.json");
  let runId = options.runId || null;
  if (!runId && fs.existsSync(contextPath)) {
    try {
      const execution = JSON.parse(fs.readFileSync(contextPath, "utf8")).execution || {};
      runId = execution.active_run_id || execution.latest_run_id || null;
    }
    catch (error) { throw new Error("context.json JSON 无法解析：" + error.message); }
  }
  if (!runId || !/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(runId)) throw new Error("无法确定有效 run-id；请传入 --run 或在 context.json 中登记 active_run_id。");
  const asOf = options.asOf || new Date().toISOString().slice(0, 10);
  if (!parseIsoDate(asOf) || parseIsoDate(asOf) !== asOf) throw new Error("--as-of 必须是有效的 YYYY-MM-DD 日期。");

  const metrics = buildMetrics({ workdir, runId, asOf });
  const output = options.format === "json" ? JSON.stringify(metrics, null, 2) + "\n" : renderMarkdown(metrics);
  if (options.output) {
    const destination = path.resolve(workdir, options.output);
    const rawOriginal = path.join(workdir, "raw", "original");
    if (!isWithin(workdir, destination) || isWithin(rawOriginal, destination)) {
      throw new Error("--output 必须位于研究工作目录内，且不能写入 raw/original。");
    }
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.writeFileSync(destination, output, "utf8");
    process.stdout.write("✓ 研究指标已写入：" + destination + "\n");
  } else {
    process.stdout.write(output);
  }
}

if (require.main === module) {
  try { main(); }
  catch (error) {
    process.stderr.write("✗ 研究指标计算失败：" + error.message + "\n");
    process.exitCode = 2;
  }
}

module.exports = {
  analyzeSources,
  analyzeClaims,
  analyzeInsights,
  analyzeReport,
  buildMetrics,
  renderMarkdown,
  parseIsoDate,
  parseSourceDate,
  median
};
