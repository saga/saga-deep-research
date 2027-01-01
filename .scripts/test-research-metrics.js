const test = require("node:test");
const assert = require("node:assert/strict");
const {
  analyzeSources,
  analyzeClaims,
  analyzeInsights,
  analyzeReport,
  parseIsoDate,
  parseSourceDate,
  median
} = require("./research-metrics");

const sources = [
  "| ID | 标题 | 发布者 | 类型 | 日期 / 版本 | URL | 方向 | 状态 | 原始内容路径 | 归档状态 | 内容表示 | 派生内容路径 |",
  "|---|---|---|---|---|---|---|---|---|---|---|---|",
  "| S01 | 官方公告 | OpenAI | 官方文档 | 2026-12-01 | https://openai.com/docs/a | agent | 已核对 | raw/a.md | complete | http_raw_bytes | — |",
  "| S02 | 独立分析 | Example Research | 第三方研究 | 2026-09-01 | https://example.org/report | agent | 已阅读 | raw/b.md | partial | tool_verbatim | — |",
  "| S03 | 后续报道 | OpenAI | 新闻 | — | https://openai.com/news | finance | 已收集 | raw/c.md | complete | official_native_document | — |"
].join("\n");

const claims = [
  "| Claim ID | 主张 | 支持来源与定位 | 反证/替代解释 | 推理连接 | 决策含义 | 置信边界/缺口 |",
  "|---|---|---|---|---|---|---|",
  "| C01 | 支持跨来源判断 | S01、S02 | 存在其他解释 | 来源互相印证 | 影响决策 | 仍有范围限制 |",
  "| C02 | 另一个主张 | — | — | — | — | — |"
].join("\n");

const insights = [
  "| ID | 洞察命题 | 核心证据 | 详情定位 |",
  "|---|---|---|---|",
  "| I01 | 来源覆盖并不等于证据独立 | S01、S02 | 详情 I01 |",
  "",
  "### I01 来源集中度",
  "- 反证/替代解释：两家机构仍可能使用相同数据。",
  "- 推理连接：来源数量不能反映来源独立性。",
  "- 决策含义：核实底层数据来源。",
  "- 置信边界：当前样本有限。"
].join("\n");

test("来源指标统计日期、重复 URL、方向和发布者集中度", () => {
  const result = analyzeSources(sources, "2026-12-30");
  assert.equal(result.available, true);
  assert.equal(result.total, 3);
  assert.equal(result.freshness.datedCount, 2);
  assert.equal(result.freshness.missingDateCount, 1);
  assert.equal(result.directionDistribution.agent, 2);
  assert.equal(result.publisherDiversity.uniqueDomains, 2);
  assert.equal(result.publisherDiversity.topPublisherOrDomainShare, 0.667);
  assert.ok(result.warnings.some(item => item.includes("超过一半")));
});

test("Claim 指标统计证据来源数和分析字段覆盖率", () => {
  const result = analyzeClaims(claims);
  assert.equal(result.available, true);
  assert.equal(result.total, 2);
  assert.equal(result.withoutSupportCount, 1);
  assert.equal(result.averageSupportingSourcesPerClaim, 1);
  assert.equal(result.fieldCoverage.counterEvidence, 0.5);
  assert.equal(result.fieldCoverage.reasoning, 0.5);
  assert.equal(result.fieldCoverage.decisionImplication, 0.5);
  assert.equal(result.fieldCoverage.confidenceBoundary, 0.5);
});

test("洞察指标只统计可见详情字段，不替代语义质量", () => {
  const result = analyzeInsights(insights);
  assert.equal(result.available, true);
  assert.equal(result.total, 1);
  assert.equal(result.withDetailSectionCount, 1);
  assert.equal(result.detailFieldCoverage["反证/替代解释"], 1);
  assert.equal(result.detailFieldCoverage["置信边界"], 1);
});

test("报告指标核对脚注和洞察 ID 与索引的对应", () => {
  const report = [
    "# 报告",
    "",
    "结论引用来源[^S01]，并解释洞察 I01。",
    "",
    "## 参考来源",
    "",
    "[^S01]: OpenAI 官方文档。"
  ].join("\n");
  const result = analyzeReport(report, new Set(["S01", "S02"]), new Set(["I01", "I02"]));
  assert.equal(result.available, true);
  assert.equal(result.uniqueSourceCitations, 1);
  assert.deepEqual(result.missingFootnoteDefinitions, []);
  assert.deepEqual(result.citationsNotInSourceIndex, []);
  assert.equal(result.insightIdUsageCoverage, 0.5);
});

test("日期精度分级：日/月/年分别统计，不把低精度日期伪装成精确天数", () => {
  assert.equal(parseIsoDate("2026-02-29"), null);
  assert.equal(parseIsoDate("2026/12/30"), "2026-12-30");
  assert.deepEqual(parseSourceDate("2026-12-30"), { date: "2026-12-30", ageAnchor: "2026-12-30", precision: "day" });
  assert.deepEqual(parseSourceDate("2026-12"), { date: "2026-12", ageAnchor: "2026-12-01", precision: "month" });
  assert.deepEqual(parseSourceDate("2025"), { date: "2025", ageAnchor: "2025-07-01", precision: "year" });
  assert.equal(parseSourceDate("发布日期未知"), null);
  assert.equal(median([1, 3, 8]), 3);
  assert.equal(median([1, 2, 8, 9]), 5);
});

test("没有明确登记同源关系时，不把不同来源 ID 自动视为独立来源", () => {
  const index = [
    "| ID | 标题 | 发布者 | 日期 | 类型 | 方向 | 状态 | 归档状态 | 内容表示 | 原始内容路径 | URL |",
    "|---|---|---|---|---|---|---|---|---|---|---|",
    "| S01 | 研究甲 | 机构甲 | 2026-12-01 | 论文 | C1 | 已核对 | complete | http_raw_bytes | raw/a.html | https://a.example/a |",
    "| S02 | 研究乙 | 机构乙 | 2026-12-02 | 论文 | C1 | 已核对 | complete | http_raw_bytes | raw/b.html | https://b.example/b |"
  ].join("\n");
  const sources = analyzeSources(index, "2026-12-31");
  assert.equal(sources.independenceGroups.columnPresent, false);
  assert.equal(sources.independenceGroups.unreviewedSourceCount, 2);
  const matrix = [
    "| Claim ID | 主张 | 支持来源 | 反证/替代解释 | 推理连接 | 决策含义 | 置信边界/缺口 |",
    "|---|---|---|---|---|---|---|",
    "| C01 | 多来源主张 | S01、S02 | — | — | — | — |"
  ].join("\n");
  const claimsResult = analyzeClaims(matrix, sources.sourceDepthById);
  assert.equal(claimsResult.evidenceDepth.claimsWithMultipleIndependentSources, 0);
  assert.equal(claimsResult.evidenceDepth.claimsWithUnknownIndependence, 1);
  assert.equal(claimsResult.evidenceDepth.claimDetails[0].independenceKnown, false);
  assert.deepEqual(claimsResult.evidenceDepth.claimDetails[0].unknownIndependenceSourceIds, ["S01", "S02"]);
});

test("来源与 Claim 指标区分原始捕获、摘要/摘录、模型转录和受限页面", () => {
  const index = [
    "| ID | 标题 | 发布者 | 日期 | 类型 | 方向 | 状态 | 归档状态 | 内容表示 | 原始内容路径 | URL | 用途与限制 |",
    "|---|---|---|---|---|---|---|---|---|---|---|---|",
    "| S01 | 正文资料 | 机构甲 | 2026-12-01 | 论文 | C1 | 已核对 | complete | http_raw_bytes | raw/s01.html | https://a.example/paper | 已核对正文 |",
    "| S02 | 摘要页面 | 机构甲 | 2026-12-02 | 论文 | C1 | 已核对 | complete | http_raw_bytes | raw/s02.html | https://a.example/abs | 仅抓到 abs 页，未核验全文 |",
    "| S03 | 搜索转录 | 机构乙 | 2026-12-03 | 论文 | C1 | 摘要已收集 | not_captured | model_transcription | — | https://b.example/paper | 仅搜索转录 |",
    "| S04 | 动态空壳 | 机构丙 | 2026-12-04 | 官方页面 | C1 | 受限 | not_captured | model_transcription | — | https://c.example/faq | 动态页面空壳 |"
  ].join("\n");
  const sourceResult = analyzeSources(index, "2026-12-31");
  assert.equal(sourceResult.sourceDepthById.S01.depth, "original_bytes_captured");
  assert.equal(sourceResult.sourceDepthById.S02.depth, "abstract_or_excerpt_only");
  assert.equal(sourceResult.sourceDepthById.S03.depth, "model_transcription_only");
  assert.equal(sourceResult.sourceDepthById.S04.depth, "restricted_or_empty");
  const matrix = [
    "| Claim ID | 主张 | 支持来源 | 反证/替代解释 | 推理连接 | 决策含义 | 置信边界/缺口 |",
    "|---|---|---|---|---|---|---|",
    "| C01 | 多源主张 | S01、S02、S03 | 有反证 | 有推理 | 有决策含义 | 有缺口 |",
    "| C02 | 单一转录主张 | S03 | — | — | — | 未核验 |"
  ].join("\n");
  const claimResult = analyzeClaims(matrix, sourceResult.sourceDepthById);
  assert.equal(claimResult.evidenceDepth.claimsWithAtLeastOneOriginalCapture, 1);
  assert.equal(claimResult.evidenceDepth.claimsDependingOnlyOnTranscriptions, 1);
  assert.equal(claimResult.evidenceDepth.claimsWithMultiplePublishers, 1);
  assert.equal(claimResult.evidenceDepth.claimDetails.find(item => item.claimId === "C01").distinctPublisherOrDomainCount, 2);
});

test("同源组按组去重计算独立来源数", () => {
  const index = [
    "| ID | 标题 | 发布者 | 日期 | 类型 | 方向 | 状态 | 归档状态 | 内容表示 | 原始内容路径 | URL | 同源组 |",
    "|---|---|---|---|---|---|---|---|---|---|---|---|",
    "| S01 | 论文甲 | 机构甲 | 2026-12-01 | 论文 | C1 | 已核对 | complete | http_raw_bytes | raw/s01.html | https://a.example/paper | G1 |",
    "| S02 | 论文乙 | 机构甲 | 2026-12-02 | 论文 | C1 | 已核对 | complete | http_raw_bytes | raw/s02.html | https://a.example/paper2 | G1 |",
    "| S03 | 独立论文 | 机构乙 | 2026-12-03 | 论文 | C1 | 已核对 | complete | http_raw_bytes | raw/s03.html | https://b.example/paper | — |"
  ].join("\n");
  const sourceResult = analyzeSources(index, "2026-12-31");
  assert.equal(sourceResult.independenceGroups.columnPresent, true);
  assert.equal(sourceResult.independenceGroups.groupCount, 1);
  assert.equal(sourceResult.independenceGroups.groupedSourceCount, 2);
  assert.equal(sourceResult.sourceDepthById.S01.independenceGroup, "G1");
  assert.equal(sourceResult.sourceDepthById.S03.independenceGroup, null);
  const matrix = [
    "| Claim ID | 主张 | 支持来源 | 反证/替代解释 | 推理连接 | 决策含义 | 置信边界/缺口 |",
    "|---|---|---|---|---|---|---|",
    "| C01 | 同组多来源 | S01、S02 | — | — | — | — |",
    "| C02 | 跨组多来源 | S01、S03 | — | — | — | — |"
  ].join("\n");
  const claimResult = analyzeClaims(matrix, sourceResult.sourceDepthById);
  assert.equal(claimResult.evidenceDepth.claimsWithMultipleIndependentSources, 1);
  assert.equal(claimResult.evidenceDepth.claimsWithSingleIndependentGroup, 1);
  const c01 = claimResult.evidenceDepth.claimDetails.find(item => item.claimId === "C01");
  assert.equal(c01.independentSourceCount, 1);
  assert.deepEqual(c01.sameSourceGroupIds, ["G1"]);
  const c02 = claimResult.evidenceDepth.claimDetails.find(item => item.claimId === "C02");
  assert.equal(c02.independentSourceCount, 2);
});
