"use strict";
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const LIFECYCLE_CONTRACT_VERSION = "2.0.0";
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
  readJson
};
