"use strict";
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const LIFECYCLE_CONTRACT_VERSION = "2.1.0";
const TOPIC_STATES = new Set(["draft", "in_progress", "completed", "reopened", "blocked", "cancelled"]);
const RUN_STATES = new Set(["planned", "in_progress", "completed", "blocked", "failed", "cancelled"]);
const GATE_DECISIONS = new Set(["PASS", "PASS_WITH_ACTIONS", "REVISE", "BLOCKED"]);
const ACCEPTED_GATE_DECISIONS = new Set(["PASS", "PASS_WITH_ACTIONS"]);
const SOURCE_STATES = new Set(["候选", "未获取", "已收集", "已获取", "已阅读", "已核对", "已核对原文", "已复核", "摘要已收集", "未复核", "受限", "排除", "已排除"]);
const ARCHIVE_STATES = new Set(["complete", "partial", "restricted", "missing_legacy", "not_captured"]);
const REQUIRED_DIRECTORIES = ["raw/search-responses", "raw/sources", "raw/original", "derived", "evidence", "analysis", "runs"];
const REQUIRED_GATES = ["Gate 0", "Gate 1", "Gate 2", "Gate 3", "Gate 4", "Gate 5", "Gate 6"];
const CHECKPOINTS_REQUIRING_FILES = new Set(["plan", "search", "source", "analysis", "calculation", "decision", "scope", "gate", "report", "handoff"]);

function isWithin(root, candidate) {
  const relative = path.relative(path.resolve(root), path.resolve(candidate));
  return relative === "" || (relative !== ".." && !relative.startsWith(".." + path.sep) && !path.isAbsolute(relative));
}

function isUtcIsoTimestamp(value) {
  return typeof value === "string"
    && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/.test(value)
    && Number.isFinite(Date.parse(value));
}

function sha256File(file) {
  return crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
}

function readJson(file, label = path.basename(file)) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (error) {
    throw new Error(label + " JSON 无法读取或解析：" + error.message);
  }
}

function validateReportAdvisorReview({ topicDir, runRoot, run, context }) {
  if (!run || run.lifecycle_contract !== LIFECYCLE_CONTRACT_VERSION) return [];
  const errors = [];
  const reportFile = path.join(runRoot, "report.md");
  const advisorFile = path.join(runRoot, "report-advisor-review.json");
  if (!fs.existsSync(reportFile) || !fs.statSync(reportFile).isFile()) return errors;
  if (!fs.existsSync(advisorFile) || !fs.statSync(advisorFile).isFile()) {
    errors.push("缺少 report-advisor-review.json；必须实际审阅或留下明确的跳过/失败记录。");
    return errors;
  }

  try {
    const advisor = readJson(advisorFile, "report-advisor-review.json");
    if (advisor.report_sha256 !== sha256File(reportFile)) errors.push("Report Advisor 记录与当前 report.md 哈希不一致，必须重新审阅或重新记录跳过原因。");
    if (advisor.status === "completed") {
      if (!advisor.reviewed_at) errors.push("Report Advisor completed 记录缺少 reviewed_at。");
    } else if (advisor.status === "skipped" || advisor.status === "failed") {
      if (advisor.execution_policy !== "preferred") errors.push("Advisor skipped/failed 只有在 preferred 策略下才允许继续交付。");
      if (!advisor.reason || !String(advisor.reason).trim()) errors.push("Advisor skipped/failed 必须填写原因。");
    } else {
      errors.push("Report Advisor 状态不能交付：" + String(advisor.status || "missing"));
    }

    const gate5 = ((context && context.execution && context.execution.gate_reviews) || [])
      .filter(item => item && item.gate === "Gate 5" && item.run_id === run.run_id).slice(-1)[0];
    if (gate5) {
      const advisorAt = Date.parse(advisor.completed_at || advisor.reviewed_at || advisor.created_at || "");
      const gate5At = Date.parse(gate5.reviewed_at || "");
      if (!Number.isFinite(advisorAt) || !Number.isFinite(gate5At)) errors.push("Report Advisor 与 Gate 5 缺少可核验时间，无法证明审阅顺序。");
      else if (advisorAt >= gate5At) errors.push("Report Advisor 必须在 Gate 5 审查前完成或明确跳过。");
    }
  } catch (error) {
    errors.push("report-advisor-review.json 无法校验：" + error.message);
  }
  return errors;
}

function validateDeliveryArtifacts({ topicDir, runRoot, run, context }) {
  if (!run || run.lifecycle_contract !== LIFECYCLE_CONTRACT_VERSION) return [];
  const errors = [];
  const reportFile = path.join(runRoot, "report.md");
  const reportPath = path.relative(topicDir, reportFile).split(path.sep).join("/");
  if (!fs.existsSync(reportFile) || !fs.statSync(reportFile).isFile()) errors.push("当前运行缺少 report.md，不能交付。");

  const outputs = Array.isArray(run.outputs) ? run.outputs : [];
  if (!outputs.length) errors.push("run.json outputs 不能为空；至少登记正式报告。");
  if (!outputs.some(item => item && item.type === "report" && item.path === reportPath)) errors.push("run.json outputs 必须登记当前运行的 report.md：" + reportPath);
  const advisorPath = path.relative(topicDir, path.join(runRoot, "report-advisor-review.json")).split(path.sep).join("/");
  if (!outputs.some(item => item && item.type === "report-advisor-review" && item.path === advisorPath)) errors.push("run.json outputs 必须登记 report-advisor-review.json：" + advisorPath);
  for (const [index, item] of outputs.entries()) {
    if (!item || typeof item.path !== "string" || !item.path.trim()) { errors.push("run.json outputs[" + index + "] 缺少有效 path。"); continue; }
    const absolute = path.resolve(topicDir, item.path);
    if (!isWithin(topicDir, absolute)) errors.push("run.json outputs[" + index + "] 路径越出研究工作目录：" + item.path);
    else if (!fs.existsSync(absolute) || !fs.statSync(absolute).isFile()) errors.push("run.json outputs[" + index + "] 文件不存在：" + item.path);
  }

  const finalOutputs = context && context.artifacts && Array.isArray(context.artifacts.final_outputs) ? context.artifacts.final_outputs : [];
  if (!finalOutputs.length) errors.push("context.artifacts.final_outputs 不能为空；必须登记最终交付物。");
  if (!finalOutputs.some(item => item && item.type === "report" && item.path === reportPath)) errors.push("context.artifacts.final_outputs 必须登记当前运行的 report.md：" + reportPath);

  errors.push(...validateReportAdvisorReview({ topicDir, runRoot, run, context }));
  return errors;
}

module.exports = {
  LIFECYCLE_CONTRACT_VERSION,
  TOPIC_STATES,
  RUN_STATES,
  GATE_DECISIONS,
  ACCEPTED_GATE_DECISIONS,
  SOURCE_STATES,
  ARCHIVE_STATES,
  REQUIRED_DIRECTORIES,
  REQUIRED_GATES,
  CHECKPOINTS_REQUIRING_FILES,
  isWithin,
  isUtcIsoTimestamp,
  sha256File,
  readJson,
  validateReportAdvisorReview,
  validateDeliveryArtifacts
};
