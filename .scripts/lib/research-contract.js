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
  const eventFile = path.join(runRoot, "execution-events.jsonl");
  if (!fs.existsSync(reportFile) || !fs.statSync(reportFile).isFile()) return errors;
  if (!fs.existsSync(advisorFile) || !fs.statSync(advisorFile).isFile()) {
    errors.push("缺少 report-advisor-review.json；report checkpoint 必须自动触发 Advisor 并留下 completed/skipped/failed/blocked 记录。");
    return errors;
  }
  const advisorRelativePath = path.relative(topicDir, advisorFile).split(path.sep).join("/");
  if (!(Array.isArray(run.outputs) ? run.outputs : []).some(item =>
    item && item.type === "report-advisor-review" && item.path === advisorRelativePath
  )) errors.push("run.json.outputs 必须登记当前 Report Advisor 审阅记录：" + advisorRelativePath);

  try {
    const advisor = readJson(advisorFile, "report-advisor-review.json");
    const currentReportHash = sha256File(reportFile);
    const advisorHash = sha256File(advisorFile);
    if (!Array.isArray(advisor.input_manifest) || advisor.input_manifest.length === 0) {
      errors.push("Report Advisor 缺少完整输入 manifest。");
    } else {
      const manifestPaths = new Set();
      for (const [index, item] of advisor.input_manifest.entries()) {
        if (!item || typeof item.path !== "string" || !item.path.trim()) {
          errors.push("Report Advisor input_manifest[" + index + "] 缺少路径。");
          continue;
        }
        if (manifestPaths.has(item.path)) errors.push("Report Advisor input_manifest 存在重复路径：" + item.path);
        manifestPaths.add(item.path);
        const inputPath = path.resolve(topicDir, item.path);
        const inputRelativeParts = path.relative(topicDir, inputPath).split(path.sep);
        if (!isWithin(topicDir, inputPath) || inputRelativeParts.some((part, partIndex, parts) => part === "raw" && parts[partIndex + 1] === "original")) {
          errors.push("Report Advisor input_manifest 路径越界或指向 raw/original：" + item.path);
          continue;
        }
        if (!fs.existsSync(inputPath) || !fs.statSync(inputPath).isFile()) {
          errors.push("Report Advisor 输入文件不存在：" + item.path);
          continue;
        }
        const realInputPath = fs.realpathSync(inputPath);
        const realInputParts = path.relative(topicDir, realInputPath).split(path.sep);
        if (!isWithin(topicDir, realInputPath) || realInputParts.some((part, partIndex, parts) => part === "raw" && parts[partIndex + 1] === "original")) {
          errors.push("Report Advisor 输入符号链接越界或指向 raw/original：" + item.path);
          continue;
        }
        const stat = fs.statSync(realInputPath);
        if (stat.size !== item.bytes) errors.push("Report Advisor 输入文件字节数与 manifest 不一致：" + item.path);
        if (sha256File(realInputPath) !== item.sha256) errors.push("Report Advisor 输入文件 SHA 已变化，必须重新执行 report checkpoint：" + item.path);
      }
      const reportRelativePath = path.relative(topicDir, reportFile).split(path.sep).join("/");
      const reportManifest = advisor.input_manifest.find(item => item && item.role === "report" && item.path === reportRelativePath);
      if (!reportManifest || reportManifest.sha256 !== currentReportHash) errors.push("Report Advisor input_manifest 未绑定当前 report.md SHA。");
      const expectedContextPaths = ["analysis.md", "insight-map.md", "claim-evidence-matrix.md", "report-brief.md"]
        .map(name => path.join(runRoot, name))
        .filter(file => fs.existsSync(file) && fs.statSync(file).isFile())
        .map(file => path.relative(topicDir, file).split(path.sep).join("/"));
      for (const expectedPath of expectedContextPaths) {
        const item = advisor.input_manifest.find(entry => entry && entry.path === expectedPath && entry.role === "supporting_context");
        if (!item) errors.push("Report Advisor input_manifest 漏掉当前可用的辅助研究材料：" + expectedPath);
      }
    }
    if (advisor.report_sha256 !== currentReportHash) {
      errors.push("Report Advisor 记录与当前 report.md 哈希不一致；报告修改后必须重新执行 report checkpoint，让 Advisor 审阅新版本。");
    }
    if (!isUtcIsoTimestamp(advisor.completed_at)) {
      errors.push("Report Advisor 记录缺少有效的 completed_at（UTC ISO 8601）。");
    }

    if (advisor.status === "completed" && advisor.model_call_attempted !== true) errors.push("Report Advisor completed 必须记录 model_call_attempted=true。");
    if (advisor.status === "completed") {
      if (!isUtcIsoTimestamp(advisor.reviewed_at)) errors.push("Report Advisor completed 记录缺少有效的 reviewed_at。");
      if (!["copilot", "workbuddy"].includes(advisor.advisor_provider)) errors.push("Advisor completed 记录缺少实际 Provider。");
      if (!advisor.advisor_model || typeof advisor.advisor_model !== "string") errors.push("Advisor completed 记录缺少实际模型名称。");
      if (advisor.advisor_tier !== "power") errors.push("Report Advisor 必须使用 power 档位。");
      if (!advisor.model_pair || !advisor.model_pair.workerProvider || !advisor.model_pair.workerModel) {
        errors.push("Advisor completed 记录缺少 Creator Worker 与 Advisor 的模型配对信息。");
      }
      if (!advisor.result || !Array.isArray(advisor.result.findings)) {
        errors.push("Advisor completed 记录缺少结构化 findings。");
      }
    } else if (advisor.status === "skipped" || advisor.status === "failed") {
      if (advisor.execution_policy !== "preferred") errors.push("Advisor skipped/failed 只有在 preferred 策略下才允许继续。");
      if (!advisor.reason || !String(advisor.reason).trim()) errors.push("Advisor skipped/failed 必须填写原因。");
    } else {
      errors.push("Report Advisor 状态不能交付：" + String(advisor.status || "missing"));
    }

    if (!fs.existsSync(eventFile)) {
      errors.push("缺少 execution-events.jsonl，无法证明 Report Advisor 调用已被记录。");
    } else {
      const events = fs.readFileSync(eventFile, "utf8").split(/\r?\n/).filter(Boolean).map((line, index) => {
        try { return JSON.parse(line); }
        catch (error) { throw new Error("execution-events.jsonl 第 " + (index + 1) + " 行无效：" + error.message); }
      });
      const event = events.slice().reverse().find(item =>
        item.event_type === (advisor.model_call_attempted ? "model_call" : "model_task")
        && item.task_type === "report-advisor"
        && item.status === advisor.status
        && item.report_sha256 === advisor.report_sha256
        && item.output_ref === "runs/" + run.run_id + "/report-advisor-review.json"
      );
      if (!event) errors.push("execution-events.jsonl 中找不到与当前 Advisor 记录、报告 SHA 和状态匹配的执行事件。");
      else if (Boolean(event.model_call_attempted) !== Boolean(advisor.model_call_attempted)) errors.push("Advisor execution event 的调用尝试标记与审阅记录不一致。");
      else {
        if (advisor.status === "completed") {
          if (event.provider !== advisor.advisor_provider) errors.push("Advisor 事件 Provider 与审阅记录不一致。");
          if (event.requested_model !== advisor.advisor_model) errors.push("Advisor 事件模型与审阅记录不一致。");
          if (event.requested_tier !== "power") errors.push("Advisor 事件未记录 power 档位。");
        }
        if (event.completed_at && advisor.completed_at && event.completed_at !== advisor.completed_at) {
          errors.push("Advisor execution event 的完成时间与审阅记录不一致。");
        }
      }
    }

    const findings = advisor.status === "completed" && advisor.result && Array.isArray(advisor.result.findings)
      ? advisor.result.findings : [];
    const dispositionFile = path.join(runRoot, "report-advisor-disposition.json");
    if (findings.length > 0) {
      if (!fs.existsSync(dispositionFile) || !fs.statSync(dispositionFile).isFile()) {
        errors.push("Advisor 有 findings，缺少 report-advisor-disposition.json；Creator 必须逐条记录 accepted/rejected 和理由后才能执行 Gate 5。");
      } else {
        const disposition = readJson(dispositionFile, "report-advisor-disposition.json");
        const dispositionRelativePath = path.relative(topicDir, dispositionFile).split(path.sep).join("/");
        if (!(Array.isArray(run.outputs) ? run.outputs : []).some(item =>
          item && item.type === "report-advisor-disposition" && item.path === dispositionRelativePath
        )) errors.push("run.json.outputs 必须登记 Advisor findings 处置记录：" + dispositionRelativePath);
        if (disposition.schema_version !== "1.0.0") errors.push("Advisor disposition schema_version 必须为 1.0.0。");
        if (!disposition.reviewer || !String(disposition.reviewer).trim()) errors.push("Advisor disposition 必须填写 reviewer。");
        if (!isUtcIsoTimestamp(disposition.reviewed_at)) errors.push("Advisor disposition 必须填写有效 UTC reviewed_at。");
        if (disposition.advisor_review_sha256 !== advisorHash) errors.push("Advisor disposition 绑定的审阅记录 SHA 不匹配；Advisor 更新后必须重新处理 findings。");
        if (disposition.report_sha256 !== currentReportHash) errors.push("Advisor disposition 绑定的报告 SHA 不匹配。");
        const items = Array.isArray(disposition.dispositions) ? disposition.dispositions : [];
        if (items.length !== findings.length) errors.push("Advisor disposition 必须逐项处理全部 findings。");
        const seen = new Set();
        for (const item of items) {
          if (!Number.isInteger(item.finding_index) || item.finding_index < 0 || item.finding_index >= findings.length) {
            errors.push("Advisor disposition 含无效 finding_index。");
            continue;
          }
          if (seen.has(item.finding_index)) errors.push("Advisor disposition 存在重复 finding_index：" + item.finding_index);
          seen.add(item.finding_index);
          if (!["accepted", "rejected"].includes(item.decision)) errors.push("Finding " + item.finding_index + " 必须标记 accepted 或 rejected。");
          if (typeof item.reason !== "string" || item.reason.trim().length < 10) errors.push("Finding " + item.finding_index + " 必须填写至少 10 个字符的处理理由。");
        }
        if (seen.size !== findings.length) errors.push("Advisor disposition 未覆盖全部 findings。");
        const gate5 = ((context && context.execution && context.execution.gate_reviews) || [])
          .filter(item => item && item.gate === "Gate 5" && item.run_id === run.run_id).slice(-1)[0];
        if (gate5) {
          const gate5At = Date.parse(gate5.reviewed_at || "");
          const dispositionAt = Date.parse(disposition.reviewed_at || "");
          if (!Number.isFinite(gate5At) || !Number.isFinite(dispositionAt)) errors.push("Advisor disposition 与 Gate 5 缺少可核验时间。");
          else if (dispositionAt >= gate5At) errors.push("Creator 处理 Advisor findings 必须早于 Gate 5。");
        }
      }
    }

    const gate5 = ((context && context.execution && context.execution.gate_reviews) || [])
      .filter(item => item && item.gate === "Gate 5" && item.run_id === run.run_id).slice(-1)[0];
    if (gate5) {
      const advisorAt = Date.parse(advisor.completed_at || "");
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
  if (run.lifecycle_contract === LIFECYCLE_CONTRACT_VERSION) {
    const { validateResearchDesignAdvisorReview } = require("../research-design-advisor-runner");
    errors.push(...validateResearchDesignAdvisorReview({ topicDir, runRoot, run, context }));
  }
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
