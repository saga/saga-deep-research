"use strict";

const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");
const { runReportAdvisor } = require("./report-advisor");

function sha256(buffer) {
  return crypto.createHash("sha256").update(buffer).digest("hex");
}

function readJson(file, label) {
  try {
    return JSON.parse(require("node:fs").readFileSync(file, "utf8"));
  } catch (error) {
    throw new Error(label + " 无法读取或解析：" + error.message);
  }
}

function latestReportCheckpointAt(runRoot) {
  const file = path.join(runRoot, "research-journal.md");
  let content;
  try {
    content = require("node:fs").readFileSync(file, "utf8");
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
  const matches = content.split(/^## /m).slice(1).filter((entry) =>
    entry.split(/\r?\n/).some((line) => line.trim() === "- 类型：report")
  );
  if (!matches.length) return null;
  const timestamp = Date.parse(matches[matches.length - 1].split(/\r?\n/)[0]);
  return Number.isFinite(timestamp) ? timestamp : null;
}

function resolveAdvisorDataPolicy(env, run, context, override = null) {
  return override || env.REPORT_ADVISOR_DATA_POLICY
    || (run.execution && run.execution.data_policy)
    || context.data_policy
    || (context.scope && context.scope.data_policy)
    || (context.security && context.security.data_policy)
    || (context.execution && context.execution.data_policy)
    || (context.constraints && context.constraints.data_policy)
    || null;
}

function writeJsonAtomic(file, value) {
  const temporary = file + ".tmp-" + process.pid;
  require("node:fs").writeFileSync(temporary, JSON.stringify(value, null, 2) + "\n", { flag: "wx" });
  require("node:fs").renameSync(temporary, file);
}

function registerRunOutput(root, runId, type, relativePath) {
  const runFile = path.join(root, "runs", runId, "run.json");
  const run = readJson(runFile, "run.json");
  run.outputs = Array.isArray(run.outputs) ? run.outputs : [];
  const existing = run.outputs.find((item) => item && item.type === type);
  const output = { type, path: relativePath };
  if (existing) Object.assign(existing, output);
  else run.outputs.push(output);
  writeJsonAtomic(runFile, run);

  const contextFile = path.join(root, "context.json");
  const context = readJson(contextFile, "context.json");
  const item = (context.execution && context.execution.runs || []).find((entry) => entry.run_id === runId);
  if (item) item.outputs = run.outputs;
  writeJsonAtomic(contextFile, context);
}

async function ensureDispositionTemplate(root, runId, reviewRelative, record) {
  const findings = Array.isArray(record.result && record.result.findings) ? record.result.findings : [];
  const dispositionRelative = path.join("runs", runId, "report-advisor-disposition.json").split(path.sep).join("/");
  const dispositionFile = path.join(root, dispositionRelative);
  if (!findings.length || record.status !== "completed") {
    try {
      await fs.unlink(dispositionFile);
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
    }
    const runFile = path.join(root, "runs", runId, "run.json");
    const run = readJson(runFile, "run.json");
    run.outputs = (Array.isArray(run.outputs) ? run.outputs : [])
      .filter(item => !(item && item.type === "report-advisor-disposition"));
    writeJsonAtomic(runFile, run);
    const contextFile = path.join(root, "context.json");
    const context = readJson(contextFile, "context.json");
    const summary = (context.execution && context.execution.runs || []).find(item => item.run_id === runId);
    if (summary) summary.outputs = run.outputs;
    writeJsonAtomic(contextFile, context);
    return null;
  }
  const reviewFile = path.join(root, reviewRelative);
  const reviewHash = sha256(require("node:fs").readFileSync(reviewFile));
  let existing = null;
  try {
    existing = readJson(dispositionFile, "report-advisor-disposition.json");
  } catch (error) {
    if (!error.message.includes("ENOENT")) throw error;
  }
  if (existing && existing.advisor_review_sha256 === reviewHash
    && existing.report_sha256 === record.report_sha256) {
    registerRunOutput(root, runId, "report-advisor-disposition", dispositionRelative);
    return dispositionRelative;
  }
  const template = {
    schema_version: "1.0.0",
    reviewer: "",
    reviewed_at: null,
    advisor_review_file: reviewRelative,
    advisor_review_sha256: reviewHash,
    report_sha256: record.report_sha256,
    instructions: "Creator 必须逐条将 decision 改为 accepted 或 rejected，并填写具体 reason；报告修改后重新执行 report checkpoint，Advisor 将针对新 SHA 重新审阅。",
    dispositions: findings.map((finding, findingIndex) => ({
      finding_index: findingIndex,
      severity: finding.severity,
      location: finding.location,
      decision: "pending",
      reason: "",
    })),
  };
  writeJsonAtomic(dispositionFile, template);
  registerRunOutput(root, runId, "report-advisor-disposition", dispositionRelative);
  return dispositionRelative;
}

async function prepareReportAdvisorForRun({
  workdir,
  runId,
  env = process.env,
  smartFuncImpl,
  force = false,
  dataPolicyOverride = null,
  executionPolicyOverride = null,
} = {}) {
  if (!workdir || !runId) throw new Error("Report Advisor 自动调度必须提供 workdir 和 runId。");
  const root = await fs.realpath(path.resolve(workdir));
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/.test(runId)) throw new Error("runId 格式非法。");
  const runRoot = path.join(root, "runs", runId);
  const runFile = path.join(runRoot, "run.json");
  const reportRelative = path.join("runs", runId, "report.md").split(path.sep).join("/");
  const outputRelative = path.join("runs", runId, "report-advisor-review.json").split(path.sep).join("/");
  const reportFile = path.join(root, reportRelative);
  const outputFile = path.join(root, outputRelative);
  const run = readJson(runFile, "run.json");
  if (run.run_id !== runId) throw new Error("run.json.run_id 与请求的 runId 不一致。");
  if (run.status === "completed") throw new Error("completed 运行不能再触发 Report Advisor；请 reopen 或创建新 run。");
  const context = readJson(path.join(root, "context.json"), "context.json");
  const reportBuffer = await fs.readFile(reportFile);
  const reportHash = sha256(reportBuffer);

  const contextNames = [
    "analysis.md",
    "insight-map.md",
    "claim-evidence-matrix.md",
    "report-brief.md",
  ];
  const contextFiles = [];
  const currentInputManifest = [{
    path: reportRelative,
    bytes: reportBuffer.length,
    sha256: reportHash,
    role: "report",
  }];
  for (const name of contextNames) {
    const candidate = path.join("runs", runId, name).split(path.sep).join("/");
    try {
      const bytes = await fs.readFile(path.join(root, candidate));
      contextFiles.push(candidate);
      currentInputManifest.push({
        path: candidate,
        bytes: bytes.length,
        sha256: sha256(bytes),
        role: "supporting_context",
      });
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
    }
  }

  let existing = null;
  try {
    existing = readJson(outputFile, "report-advisor-review.json");
  } catch (error) {
    if (!error.message.includes("ENOENT")) throw error;
  }
  const checkpointAt = latestReportCheckpointAt(runRoot);
  const existingCompletedAt = Date.parse(existing && existing.completed_at || "");
  const reusable = !force
    && existing
    && existing.status === "completed"
    && existing.report_sha256 === reportHash
    && JSON.stringify(existing.input_manifest) === JSON.stringify(currentInputManifest)
    && Number.isFinite(existingCompletedAt)
    && (!Number.isFinite(checkpointAt) || existingCompletedAt > checkpointAt);
  if (reusable) {
    registerRunOutput(root, runId, "report-advisor-review", outputRelative);
    const dispositionOutput = await ensureDispositionTemplate(root, runId, outputRelative, existing);
    return {
      status: existing.status,
      reused: true,
      report_sha256: existing.report_sha256,
      findings_count: Array.isArray(existing.result && existing.result.findings) ? existing.result.findings.length : 0,
      output: outputRelative,
      disposition_output: dispositionOutput,
      record: existing,
    };
  }

  const dataPolicy = resolveAdvisorDataPolicy(env, run, context, dataPolicyOverride);
  const executionPolicy = String(executionPolicyOverride || env.REPORT_ADVISOR_EXECUTION_POLICY || "preferred").trim();
  if (!["preferred", "required"].includes(executionPolicy)) throw new Error("REPORT_ADVISOR_EXECUTION_POLICY 只支持 preferred|required。");

  const record = await runReportAdvisor({
    workdir: root,
    report: reportRelative,
    contextFiles,
    output: outputRelative,
    runtimeProfile: path.join("runs", runId, "smart-function-preflight.json").split(path.sep).join("/"),
    dataPolicy,
    executionPolicy,
    force: Boolean(existing) || force,
  }, smartFuncImpl, env);

  registerRunOutput(root, runId, "report-advisor-review", outputRelative);
  const dispositionOutput = await ensureDispositionTemplate(root, runId, outputRelative, record);
  return {
    status: record.status,
    reused: false,
    report_sha256: record.report_sha256,
    advisor_provider: record.advisor_provider,
    advisor_model: record.advisor_model,
    advisor_tier: record.advisor_tier,
    findings_count: Array.isArray(record.result && record.result.findings) ? record.result.findings.length : 0,
    reason: record.reason || null,
    output: outputRelative,
    disposition_output: dispositionOutput,
    record,
  };
}

module.exports = {
  prepareReportAdvisorForRun,
  latestReportCheckpointAt,
  resolveAdvisorDataPolicy,
  ensureDispositionTemplate,
};
