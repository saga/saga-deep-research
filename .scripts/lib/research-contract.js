"use strict";
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const LIFECYCLE_CONTRACT_VERSION = "2.4.0";
const TOPIC_STATES = new Set(["draft", "in_progress", "completed", "reopened", "blocked", "cancelled"]);
const RUN_STATES = new Set(["planned", "in_progress", "completed", "blocked", "failed", "cancelled"]);
const GATE_DECISIONS = new Set(["PASS", "PASS_WITH_ACTIONS", "REVISE", "BLOCKED"]);
const ACCEPTED_GATE_DECISIONS = new Set(["PASS", "PASS_WITH_ACTIONS"]);
const SOURCE_STATES = new Set(["候选", "未获取", "已收集", "已获取", "已阅读", "已核对", "已核对原文", "已复核", "摘要已收集", "未复核", "受限", "排除", "已排除"]);
const ARCHIVE_STATES = new Set(["complete", "partial", "restricted", "missing_legacy", "not_captured"]);
const REQUIRED_DIRECTORIES = ["runs"];
const REQUIRED_GATES = ["Gate 0", "Gate 1", "Gate 2", "Gate 3", "Gate 4", "Gate 5"];
const CHECKPOINTS_REQUIRING_FILES = new Set(["report"]);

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

function validateDeliveryArtifacts({ topicDir, runRoot, run, context }) {
  if (!run) return [];
  const errors = [];
  const reportFile = path.join(runRoot, "report.md");
  if (run.lifecycle_contract === LIFECYCLE_CONTRACT_VERSION) {
    if (!fs.existsSync(reportFile) || !fs.statSync(reportFile).isFile()) errors.push("当前运行缺少 report.md，不能交付。");
    for (const [index, item] of (Array.isArray(run.outputs) ? run.outputs : []).entries()) {
      if (!item || typeof item.path !== "string" || !item.path.trim()) {
        errors.push("run.json outputs[" + index + "] 缺少有效 path。");
        continue;
      }
      const absolute = path.resolve(topicDir, item.path);
      if (!isWithin(topicDir, absolute)) errors.push("run.json outputs[" + index + "] 路径越出研究工作目录：" + item.path);
      else if (!fs.existsSync(absolute) || !fs.statSync(absolute).isFile()) errors.push("run.json outputs[" + index + "] 文件不存在：" + item.path);
    }
    return errors;
  }

  // 历史 2.1–2.3 运行继续按原契约检查，不补造历史记录。
  if (!["2.1.0", "2.2.0", "2.3.0"].includes(run.lifecycle_contract)) return errors;
  const reportPath = path.relative(topicDir, reportFile).split(path.sep).join("/");
  if (!fs.existsSync(reportFile) || !fs.statSync(reportFile).isFile()) errors.push("当前运行缺少 report.md，不能交付。");
  const outputs = Array.isArray(run.outputs) ? run.outputs : [];
  if (!outputs.length) errors.push("run.json outputs 不能为空；至少登记正式报告。");
  if (!outputs.some(item => item && item.type === "report" && item.path === reportPath)) errors.push("run.json outputs 必须登记当前运行的 report.md：" + reportPath);
  for (const [index, item] of outputs.entries()) {
    if (!item || typeof item.path !== "string" || !item.path.trim()) { errors.push("run.json outputs[" + index + "] 缺少有效 path。"); continue; }
    const absolute = path.resolve(topicDir, item.path);
    if (!isWithin(topicDir, absolute)) errors.push("run.json outputs[" + index + "] 路径越出研究工作目录：" + item.path);
    else if (!fs.existsSync(absolute) || !fs.statSync(absolute).isFile()) errors.push("run.json outputs[" + index + "] 文件不存在：" + item.path);
  }
  const finalOutputs = context && context.artifacts && Array.isArray(context.artifacts.final_outputs) ? context.artifacts.final_outputs : [];
  if (!finalOutputs.length) errors.push("context.artifacts.final_outputs 不能为空；必须登记最终交付物。");
  if (!finalOutputs.some(item => item && item.type === "report" && item.path === reportPath)) errors.push("context.artifacts.final_outputs 必须登记当前运行的 report.md：" + reportPath);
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
  validateDeliveryArtifacts
};
