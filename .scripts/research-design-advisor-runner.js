"use strict";

const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");
const { runResearchDesignAdvisor, resolveDataPolicy, designContextSha256 } = require("./research-design-advisor");

function sha256(value) {
  return crypto.createHash("sha256").update(value).digest("hex");
}
function readJson(file, label) {
  try { return JSON.parse(require("node:fs").readFileSync(file, "utf8")); }
  catch (error) { throw new Error(label + " 无法读取或解析：" + error.message); }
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
  const existing = run.outputs.find(item => item && item.type === type);
  if (existing) Object.assign(existing, { type, path: relativePath });
  else run.outputs.push({ type, path: relativePath });
  writeJsonAtomic(runFile, run);
  const contextFile = path.join(root, "context.json");
  const context = readJson(contextFile, "context.json");
  const summary = (context.execution && context.execution.runs || []).find(item => item.run_id === runId);
  if (summary) summary.outputs = run.outputs;
  writeJsonAtomic(contextFile, context);
}

function registerHistoryOutput(root, runId, relativePath) {
  const runFile = path.join(root, "runs", runId, "run.json");
  const run = readJson(runFile, "run.json");
  run.outputs = Array.isArray(run.outputs) ? run.outputs : [];
  if (!run.outputs.some(item => item && item.type === "advisor-history" && item.path === relativePath)) {
    run.outputs.push({ type: "advisor-history", path: relativePath });
  }
  writeJsonAtomic(runFile, run);
  const contextFile = path.join(root, "context.json");
  const context = readJson(contextFile, "context.json");
  const summary = (context.execution && context.execution.runs || []).find(item => item.run_id === runId);
  if (summary) summary.outputs = run.outputs;
  writeJsonAtomic(contextFile, context);
}

async function archiveArtifact(root, runId, relativePath, label) {
  const source = path.join(root, relativePath);
  let bytes;
  try { bytes = await fs.readFile(source); }
  catch (error) { if (error.code === "ENOENT") return null; throw error; }
  let record = {};
  try { record = JSON.parse(bytes.toString("utf8")); } catch {}
  const digest = record.plan_sha256 || record.design_context_sha256 || sha256(bytes);
  const status = String(record.status || "record").replace(/[^a-z0-9_-]/gi, "-");
  const historyDir = path.join(root, "runs", runId, "advisor-history");
  await fs.mkdir(historyDir, { recursive: true });
  const target = path.join(historyDir, label + "-" + String(digest).slice(0, 12)
    + "-" + status + "-" + Date.now() + ".json");
  await fs.copyFile(source, target);
  await fs.unlink(source);
  const historyRelative = path.relative(root, target).split(path.sep).join("/");
  registerHistoryOutput(root, runId, historyRelative);
  return historyRelative;
}
async function clearDisposition(root, runId) {
  // 只移除当前输出清单中的活动引用；处置文件留在磁盘，必要时由新版本归档。
  const runFile = path.join(root, "runs", runId, "run.json");
  const run = readJson(runFile, "run.json");
  run.outputs = (run.outputs || []).filter(item => item && item.type !== "research-design-advisor-disposition");
  writeJsonAtomic(runFile, run);
  const contextFile = path.join(root, "context.json");
  const context = readJson(contextFile, "context.json");
  const summary = (context.execution && context.execution.runs || []).find(item => item.run_id === runId);
  if (summary) summary.outputs = run.outputs;
  writeJsonAtomic(contextFile, context);
  return null;
}
async function ensureDisposition(root, runId, reviewRelative, record) {
  const findings = Array.isArray(record.result && record.result.findings) ? record.result.findings : [];
  if (record.status !== "completed" || findings.length === 0) {
    await clearDisposition(root, runId);
    return null;
  }
  const relative = "runs/" + runId + "/research-design-advisor-disposition.json";
  const file = path.join(root, relative);
  const reviewSha = sha256(require("node:fs").readFileSync(path.join(root, reviewRelative)));
  let existing = null;
  try { existing = readJson(file, "research-design-advisor-disposition.json"); }
  catch (error) { if (!error.message.includes("ENOENT")) throw error; }
  if (existing && existing.advisor_review_sha256 === reviewSha
    && existing.plan_sha256 === record.plan_sha256) {
    registerRunOutput(root, runId, "research-design-advisor-disposition", relative);
    return relative;
  }
  if (existing) await archiveArtifact(root, runId, relative, "research-design-advisor-disposition");
  const template = {
    schema_version: "1.0.0",
    reviewer: "",
    reviewed_at: null,
    advisor_review_file: reviewRelative,
    advisor_review_sha256: reviewSha,
    plan_sha256: record.plan_sha256,
    instructions: "Creator 必须逐条核对 finding，填写 reviewer、UTC reviewed_at，并将 decision 改为 accepted 或 rejected，给出具体理由。计划修改后重新执行 plan checkpoint，让 Advisor 按新 SHA 复核。",
    dispositions: findings.map((finding, findingIndex) => ({
      finding_index: findingIndex,
      severity: finding.severity,
      location: finding.location,
      decision: "pending",
      reason: "",
    })),
  };
  writeJsonAtomic(file, template);
  registerRunOutput(root, runId, "research-design-advisor-disposition", relative);
  return relative;
}

async function prepareResearchDesignAdvisorForRun({
  workdir, runId, env = process.env, smartFuncImpl,
  dataPolicyOverride = null, executionPolicyOverride = null, force = false,
} = {}) {
  if (!workdir || !runId) throw new Error("Research Design Advisor 调度必须提供 workdir 和 runId。");
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/.test(runId)) throw new Error("runId 格式非法。");
  const root = await fs.realpath(path.resolve(workdir));
  const runRoot = path.join(root, "runs", runId);
  const run = readJson(path.join(runRoot, "run.json"), "run.json");
  if (run.run_id !== runId) throw new Error("run.json.run_id 与请求的 runId 不一致。");
  if (run.status === "completed") throw new Error("completed 运行不能再触发 Research Advisor；请 reopen 或创建新 run。");
  const context = readJson(path.join(root, "context.json"), "context.json");
  const currentDesignContextHash = designContextSha256(context);
  const planRelative = "runs/" + runId + "/research-plan.md";
  const planFile = path.join(root, planRelative);
  const outputRelative = "runs/" + runId + "/research-design-advisor-review.json";
  const outputFile = path.join(root, outputRelative);
  const planBytes = await fs.readFile(planFile);
  const planHash = sha256(planBytes);
  let existing = null;
  try { existing = readJson(outputFile, "research-design-advisor-review.json"); }
  catch (error) { if (!error.message.includes("ENOENT")) throw error; }
  const sameInput = existing && existing.plan_sha256 === planHash
    && existing.design_context_sha256 === currentDesignContextHash;
  const cacheableStatuses = new Set(["completed", "failed", "skipped", "blocked"]);
  if (!force && sameInput && cacheableStatuses.has(existing.status)) {
    registerRunOutput(root, runId, "research-design-advisor-review", outputRelative);
    const disposition = await ensureDisposition(root, runId, outputRelative, existing);
    return {
      status: existing.status, reused: true, plan_sha256: planHash,
      advisor_provider: existing.advisor_provider, advisor_model: existing.advisor_model,
      findings_count: Array.isArray(existing.result && existing.result.findings) ? existing.result.findings.length : 0,
      output: outputRelative, disposition_output: disposition,
      reason: existing.reason || null, record: existing,
    };
  }

  if (existing) {
    await archiveArtifact(root, runId, outputRelative, "research-design-advisor-review");
    await archiveArtifact(root, runId,
      "runs/" + runId + "/research-design-advisor-disposition.json",
      "research-design-advisor-disposition");
  }

  const dataPolicy = resolveDataPolicy(env, run, context, dataPolicyOverride);
  const executionPolicy = String(executionPolicyOverride || env.RESEARCH_ADVISOR_EXECUTION_POLICY
    || env.REPORT_ADVISOR_EXECUTION_POLICY || "preferred").trim();
  if (!["preferred", "required"].includes(executionPolicy)) throw new Error("RESEARCH_ADVISOR_EXECUTION_POLICY 只支持 preferred|required。");
  const maxCalls = Number(env.RESEARCH_ADVISOR_MAX_CALLS_PER_RUN || 3);
  if (!Number.isInteger(maxCalls) || maxCalls < 1 || maxCalls > 10) {
    throw new Error("RESEARCH_ADVISOR_MAX_CALLS_PER_RUN 必须是 1 到 10 之间的整数。");
  }
  const eventFile = path.join(runRoot, "execution-events.jsonl");
  let events = [];
  try {
    events = (await fs.readFile(eventFile, "utf8")).split(/\r?\n/).filter(Boolean).map(JSON.parse);
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  const callsUsed = events.filter(item => item && item.task_type === "research-design-advisor"
    && item.event_type === "model_call").length;
  const skipReason = callsUsed >= maxCalls
    ? "本轮 Research Design Advisor 已达到调用上限（" + maxCalls + " 次）；为控制 Power 成本，不再重复咨询。Creator 继续处理当前计划，或创建新 run 后重新规划。"
    : null;
  const record = await runResearchDesignAdvisor({
    workdir: root,
    planFile: planRelative,
    contextFile: "context.json",
    outputFile: outputRelative,
    runtimeProfile: path.join("runs", runId, "smart-function-preflight.json").split(path.sep).join("/"),
    dataPolicy,
    executionPolicy,
    smartFuncImpl,
    env,
    skipReason,
    callBudget: { maximum: maxCalls, usedBeforeCall: callsUsed },
  });
  registerRunOutput(root, runId, "research-design-advisor-review", outputRelative);
  const disposition = await ensureDisposition(root, runId, outputRelative, record);
  return {
    status: record.status,
    reused: false,
    plan_sha256: record.plan_sha256,
    advisor_provider: record.advisor_provider || null,
    advisor_model: record.advisor_model || null,
    findings_count: Array.isArray(record.result && record.result.findings) ? record.result.findings.length : 0,
    output: outputRelative,
    disposition_output: disposition,
    reason: record.reason || null,
    record,
  };
}

function isUtcIsoTimestamp(value) {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/.test(value)
    && Number.isFinite(Date.parse(value));
}
function validateResearchDesignAdvisorReview({ topicDir, runRoot, run, context } = {}) {
  const errors = [];
  if (!topicDir || !runRoot || !run) return ["Research Design Advisor 校验缺少运行上下文。"];
  const runId = run.run_id;
  const planFile = path.join(runRoot, "research-plan.md");
  const reviewRelative = "runs/" + runId + "/research-design-advisor-review.json";
  const reviewFile = path.join(topicDir, reviewRelative);
  if (!require("node:fs").existsSync(planFile)) return ["研究计划文件 research-plan.md 不存在，无法核验 Advisor。"];
  if (!require("node:fs").existsSync(reviewFile)) return ["缺少 research-design-advisor-review.json；plan checkpoint 应自动触发 Advisor 并记录结果。"];
  let review;
  try { review = readJson(reviewFile, "research-design-advisor-review.json"); }
  catch (error) { return [error.message]; }
  const planHash = sha256(require("node:fs").readFileSync(planFile));
  if (review.design_context_sha256 !== designContextSha256(context || {})) errors.push("Research Advisor 审阅的研究简报/约束 SHA 与当前 context.json 不一致；必须重新执行 plan checkpoint。");
  if (review.plan_sha256 !== planHash) errors.push("Research Advisor 审阅的 plan SHA 与当前 research-plan.md 不一致；必须重新执行 plan checkpoint。");
  if (!(run.outputs || []).some(item => item && item.type === "research-design-advisor-review" && item.path === reviewRelative)) {
    errors.push("run.json.outputs 未登记 Research Design Advisor 审阅记录。");
  }
  const eventFile = path.join(runRoot, "execution-events.jsonl");
  let events = [];
  try { events = require("node:fs").readFileSync(eventFile, "utf8").split(/\r?\n/).filter(Boolean).map(JSON.parse); }
  catch (error) { if (error.code !== "ENOENT") errors.push("execution-events.jsonl 无法解析：" + error.message); }
  const expectedEventType = review.model_call_attempted ? "model_call" : "model_task";
  const event = events.find(item => item.task_type === "research-design-advisor"
    && item.event_type === expectedEventType
    && item.output_ref === reviewRelative && item.input_sha256 === planHash
    && item.status === review.status);
  if (!event) errors.push("缺少与当前研究计划 SHA、输出路径、状态和调用类型匹配的 Advisor execution event。");
  if (event && Boolean(event.model_call_attempted) !== Boolean(review.model_call_attempted)) errors.push("Advisor execution event 的模型调用尝试标记与审阅记录不一致。");
  if (review.status === "completed" && review.model_call_attempted !== true) {
    errors.push("Research Advisor completed 必须记录 model_call_attempted=true。");
  }
  if (["skipped", "failed"].includes(review.status)) {
    if (review.execution_policy !== "preferred") errors.push("Research Advisor required 策略不能跳过或失败。");
    if (!review.reason) errors.push("Research Advisor skipped/failed 必须记录原因。");
  } else if (review.status === "blocked") {
    errors.push("Research Advisor 状态为 blocked，计划阶段不能放行。");
  } else if (review.status === "completed") {
    if (!review.result || !Array.isArray(review.result.directions) || !review.model_pair) errors.push("Research Advisor completed 记录缺少结构化方向或 Worker/Advisor 模型配对。");
    if (review.advisor_tier !== "power" || !review.advisor_model || !review.worker_model) errors.push("Research Advisor 必须记录实际 Power Advisor 与 Worker 模型。");
    if (!isUtcIsoTimestamp(review.completed_at)) errors.push("Research Advisor 缺少有效 UTC completed_at。");
    if (!event || event.provider !== review.advisor_provider
      || event.requested_model !== review.advisor_model || event.requested_tier !== "power"
      || event.model_call_attempted !== true) {
      errors.push("Research Advisor model_call 事件与记录中的 Provider/模型/Power 档位不一致。");
    }
    const findings = Array.isArray(review.result && review.result.findings) ? review.result.findings : [];
    if (findings.length) {
      const dispositionRelative = "runs/" + runId + "/research-design-advisor-disposition.json";
      const dispositionFile = path.join(topicDir, dispositionRelative);
      if (!require("node:fs").existsSync(dispositionFile)) errors.push("Advisor 有 findings，但缺少 research-design-advisor-disposition.json。");
      else {
        let disposition;
        try { disposition = readJson(dispositionFile, "research-design-advisor-disposition.json"); }
        catch (error) { errors.push(error.message); disposition = null; }
        if (disposition) {
          if (!(run.outputs || []).some(item => item && item.type === "research-design-advisor-disposition" && item.path === dispositionRelative)) {
            errors.push("run.json.outputs 未登记 Research Advisor findings 处置文件。");
          }
          if (disposition.plan_sha256 !== planHash) errors.push("Research Advisor disposition plan SHA 与当前计划不一致。");
          if (!isUtcIsoTimestamp(disposition.reviewed_at) || !disposition.reviewer) errors.push("Research Advisor disposition 缺少 reviewer 或 UTC reviewed_at。");
          const reviewHash = sha256(require("node:fs").readFileSync(reviewFile));
          if (disposition.advisor_review_sha256 !== reviewHash) errors.push("Research Advisor disposition 未绑定当前审阅记录 SHA。");
          const items = Array.isArray(disposition.dispositions) ? disposition.dispositions : [];
          if (items.length !== findings.length || new Set(items.map(item => item.finding_index)).size !== findings.length) {
            errors.push("Research Advisor disposition 必须逐条覆盖且不能重复 finding。");
          }
          for (const [index, item] of items.entries()) {
            if (item.finding_index !== index || !["accepted", "rejected"].includes(item.decision)
              || typeof item.reason !== "string" || item.reason.trim().length < 10) {
              errors.push("Research Advisor disposition 第 " + (index + 1) + " 项必须填写 accepted/rejected 和至少 10 个字符的理由。");
            }
          }
          if (Date.parse(disposition.reviewed_at) <= Date.parse(review.completed_at)) errors.push("Research Advisor findings 处置时间必须晚于 Advisor 完成时间。");
        }
      }
    }
  } else {
    errors.push("Research Advisor 状态无效：" + review.status);
  }

  const gateReviews = context && context.execution && context.execution.gate_reviews || [];
  const findings = review.status === "completed" && review.result && Array.isArray(review.result.findings)
    ? review.result.findings : [];
  let disposition = null;
  if (findings.length) {
    const dispositionFile = path.join(topicDir, "runs", runId, "research-design-advisor-disposition.json");
    if (require("node:fs").existsSync(dispositionFile)) {
      try { disposition = readJson(dispositionFile, "research-design-advisor-disposition.json"); }
      catch (error) { errors.push(error.message); }
    }
  }
  for (const gateName of ["Gate 0", "Gate 1"]) {
    const gate = gateReviews.filter(item => item && item.gate === gateName && item.run_id === runId).slice(-1)[0];
    if (!gate) {
      errors.push("缺少 " + gateName + " 对应本轮研究计划的独立 Gate 决策。");
      continue;
    }
    if (!isUtcIsoTimestamp(gate.reviewed_at)) {
      errors.push(gateName + " 缺少有效 UTC reviewed_at。");
      continue;
    }
    if (isUtcIsoTimestamp(review.completed_at) && Date.parse(gate.reviewed_at) <= Date.parse(review.completed_at)) {
      errors.push(gateName + " 必须晚于 Research Advisor 完成时间。");
    }
    if (disposition) {
      if (!isUtcIsoTimestamp(disposition.reviewed_at)) errors.push(gateName + " 对应的 Advisor disposition 缺少有效 UTC reviewed_at。");
      else if (Date.parse(gate.reviewed_at) <= Date.parse(disposition.reviewed_at)) {
        errors.push(gateName + " 必须晚于 Research Advisor findings 处置时间。");
      }
    }
  }
  return errors;
}

module.exports = {
  prepareResearchDesignAdvisorForRun,
  validateResearchDesignAdvisorReview,
  registerRunOutput,
  ensureDisposition,
};
