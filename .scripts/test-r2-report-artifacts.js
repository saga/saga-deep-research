"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { inspectNoAiSlop, validateSemanticReview, verifyNoAiSlopReview } = require("./check-no-ai-slop");
const { checkFile } = require("./check-citations");
const { inspectReportQuality } = require("./check-report-quality");

const repoRoot = path.resolve(__dirname, "..");
const topicDir = path.join(repoRoot, "topics", "investment-research-workbench-2027");
const runId = "2026-12-30-r2";
const runDir = path.join(topicDir, "runs", runId);
const reportPath = path.join(runDir, "report.md");
const evalPath = path.join(runDir, "no-ai-slop-eval.json");
const reviewPath = path.join(runDir, "no-ai-slop-review.json");
const report = fs.readFileSync(reportPath, "utf8");
const reportHash = crypto.createHash("sha256").update(report).digest("hex");

test("r2 报告没有恢复主观加权评分和伪精确排名", () => {
  assert.doesNotMatch(report, /\bA_plus\b|\bB1_pure\b|\bB2_pure\b|\bA_base\b/);
  assert.doesNotMatch(report, /\bW[1-4]\b.{0,100}(?:4\.\d{2}|3\.\d{2})/);
  assert.doesNotMatch(report, /加权得分|加权排名|敏感性临界值|四舍五入到两位小数/);
});

test("r2 报告的脚注定义与引用完整", () => {
  assert.deepEqual(checkFile(reportPath), []);
});

test("r2 历史报告结构检查通过，但能提示正文资料堆砌和过程泄漏风险", () => {
  const result = inspectReportQuality({ topicDir, runId });
  assert.equal(result.passed, true, JSON.stringify(result.errors));
  assert.ok(result.metrics.sourceDenseParagraphs > 0, JSON.stringify(result.metrics));
  assert.ok(result.metrics.numericDenseParagraphs > 0, JSON.stringify(result.metrics));
  assert.ok(result.metrics.processLeakParagraphs > 0, JSON.stringify(result.metrics));
  assert.ok(result.warnings.some(item => item.includes("罗列材料")));
  assert.ok(result.warnings.some(item => item.includes("研究执行过程")));
});

test("r2 报告通过确定性的 no-ai-slop 扫描", () => {
  const result = inspectNoAiSlop(report);
  assert.equal(result.passed, true, JSON.stringify(result.errors));
  assert.equal(result.warnings.length, 0, JSON.stringify(result.warnings));
});

test("r2 八项语义自检记录完整，并绑定当前报告 SHA-256", () => {
  const evidence = JSON.parse(fs.readFileSync(evalPath, "utf8"));
  assert.equal(evidence.report_sha256, reportHash);
  const result = validateSemanticReview(evidence);
  assert.equal(result.passed, true, JSON.stringify(result.errors));
  assert.equal(evidence.independence, "same-model-self-review");
});

test("当前 no-ai-slop 记录与报告哈希一致，但明确只代表 Creator 自检", () => {
  const result = verifyNoAiSlopReview({ reportPath, recordPath: reviewPath, requireSemanticEvidence: true });
  assert.equal(result.passed, true, JSON.stringify(result.errors));
  assert.equal(result.record.review_status, "creator_self_review_only");
  assert.equal(result.record.semantic_review.independence, "same-model-self-review");
});
