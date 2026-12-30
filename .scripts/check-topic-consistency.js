#!/usr/bin/env node
const fs = require("node:fs");
const path = require("node:path");
const { verifyNoAiSlopReview } = require("./check-no-ai-slop");

const TOPIC_STATES = new Set(["draft", "in_progress", "completed", "reopened", "blocked", "cancelled"]);
const RUN_STATES = new Set(["planned", "in_progress", "completed", "blocked", "failed", "cancelled"]);
const GATE_DECISIONS = new Set(["PASS", "PASS_WITH_ACTIONS", "REVISE", "BLOCKED"]);
const SOURCE_STATES = new Set(["候选", "未获取", "已收集", "已获取", "已阅读", "已核对", "已核对原文", "已复核", "摘要已收集", "未复核", "受限", "排除", "已排除"]);
const ARCHIVE_STATES = new Set(["complete", "partial", "restricted", "missing_legacy", "not_captured"]);
const REQUIRED_DIRECTORIES = ["raw/search-responses", "raw/sources", "raw/original", "derived", "evidence", "analysis", "runs"];
const ACCEPTED_GATE_DECISIONS = new Set(["PASS", "PASS_WITH_ACTIONS"]);
const REQUIRED_GATES = ["Gate 0", "Gate 1", "Gate 2", "Gate 3", "Gate 4", "Gate 5", "Gate 6"];
const LIFECYCLE_CONTRACT_VERSION = "2.0.0";

function isUtcIsoTimestamp(value) {
  return typeof value === "string"
    && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/.test(value)
    && Number.isFinite(Date.parse(value));
}

function checkpointEntries(runRoot) {
  const journal = path.join(runRoot, "research-journal.md");
  if (!fs.existsSync(journal)) return [];
  const blocks = fs.readFileSync(journal, "utf8").split(/^## /m).slice(1);
  const entries = [];
  for (const block of blocks) {
    const lines = block.split(/\r?\n/);
    const typeLine = lines.find((line) => line.startsWith("- 类型："));
    if (!typeLine) continue;
    const pathLine = lines.find((line) => line.startsWith("- 文件："));
    entries.push({
      at: lines[0].trim(),
      type: typeLine.slice("- 类型：".length).trim(),
      paths: pathLine ? pathLine.slice("- 文件：".length).split("、").map((v) => v.trim()).filter(Boolean) : []
    });
  }
  return entries;
}

function fileSha256(file) {
  return require("node:crypto").createHash("sha256").update(fs.readFileSync(file)).digest("hex");
}

/**
 * 审计主题下所有运行。未完成运行是正常状态；只有状态互相矛盾或新契约运行违反完成条件才报错。
 * 旧运行缺少新字段时保留为警告，不补造时间、Gate 决策或归档记录。
 */
function auditTopicRuns({ repoRoot, topicDir }) {
  const errors = [];
  const warnings = [];
  const contextPath = path.join(topicDir, "context.json");
  if (!fs.existsSync(contextPath)) return { errors: ["研究工作目录根目录缺少 context.json"], warnings };
  let context;
  try { context = JSON.parse(fs.readFileSync(contextPath, "utf8")); }
  catch (e) { return { errors: ["context.json JSON 解析失败：" + e.message], warnings }; }

  const execution = context.execution || {};
  const summaries = Array.isArray(execution.runs) ? execution.runs : [];
  const summaryById = new Map();
  for (const [i, summary] of summaries.entries()) {
    if (!summary || typeof summary.run_id !== "string" || !summary.run_id) {
      errors.push("context.execution.runs[" + i + "] 缺少 run_id。");
      continue;
    }
    if (summaryById.has(summary.run_id)) errors.push("context.execution.runs 中 run_id 重复：" + summary.run_id);
    summaryById.set(summary.run_id, summary);
  }

  const runsRoot = path.join(topicDir, "runs");
  const diskIds = new Set();
  if (fs.existsSync(runsRoot)) {
    for (const entry of fs.readdirSync(runsRoot, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const runRoot = path.join(runsRoot, entry.name);
      const runFile = path.join(runRoot, "run.json");
      if (!fs.existsSync(runFile)) {
        if (fs.readdirSync(runRoot).some((name) => name !== ".gitkeep")) errors.push("运行目录缺少 run.json：runs/" + entry.name);
        continue;
      }
      diskIds.add(entry.name);
      let run;
      try { run = JSON.parse(fs.readFileSync(runFile, "utf8")); }
      catch (e) { errors.push("runs/" + entry.name + "/run.json JSON 解析失败：" + e.message); continue; }

      const id = entry.name;
      const strict = run.lifecycle_contract === LIFECYCLE_CONTRACT_VERSION;
      const legacyIssue = (message) => {
        const value = "runs/" + id + "：" + message;
        if (strict) errors.push(value);
        else warnings.push("旧运行尚未按当前完成契约核验：" + value);
      };
      const summary = summaryById.get(id);
      if (!summary) errors.push("context.execution.runs 未登记运行：" + id);
      if (run.run_id !== id) errors.push("runs/" + id + "/run.json 的 run_id 与目录名不一致。");
      if (!RUN_STATES.has(run.status)) errors.push("runs/" + id + "/run.json.status 无效：" + run.status);
      if (summary) {
        if (summary.status !== run.status) legacyIssue("运行状态不同步（context=" + summary.status + "，run.json=" + run.status + "）。");
        if (summary.started_at && run.started_at && summary.started_at !== run.started_at) legacyIssue("运行 started_at 不同步。");
        if ((summary.completed_at || null) !== (run.completed_at || null)) legacyIssue("运行 completed_at 不同步。");
        const manifestExecution = run.execution || {};
        if ((summary.last_checkpoint_at || null) !== (manifestExecution.last_checkpoint_at || null)) legacyIssue("运行 last_checkpoint_at 不同步。");
        if (summary.checkpoint_count !== undefined && summary.checkpoint_count !== (manifestExecution.checkpoint_count || 0)) legacyIssue("运行 checkpoint_count 不同步。");
        if (summary.outputs !== undefined && JSON.stringify(summary.outputs) !== JSON.stringify(run.outputs || [])) legacyIssue("运行 outputs 不同步。");
      }

      const entries = checkpointEntries(runRoot);
      const lastEntry = entries.length ? entries[entries.length - 1] : null;
      const runExecution = run.execution || {};
      if (strict) {
        const requiredCheckpointTypes = ["plan", "search", "source", "analysis", "report", "handoff"];
        for (const type of requiredCheckpointTypes) {
          if (!entries.some((entry) => entry.type === type)) errors.push("runs/" + id + "：缺少 " + type + " checkpoint。");
        }
        let previousAt = -Infinity;
        for (const entry of entries) {
          const currentAt = Date.parse(entry.at);
          if (!Number.isFinite(currentAt)) continue;
          if (currentAt < previousAt) errors.push("runs/" + id + "：research-journal checkpoint 时间顺序倒退。");
          previousAt = currentAt;
        }
      }
      if (runExecution.checkpoint_count !== undefined && runExecution.checkpoint_count !== entries.length) {
        legacyIssue("checkpoint_count 与 research-journal 中的记录数不一致（manifest=" + runExecution.checkpoint_count + "，journal=" + entries.length + "）。");
      }
      if (lastEntry && runExecution.last_checkpoint_at) {
        const journalAt = Date.parse(lastEntry.at);
        const manifestAt = Date.parse(runExecution.last_checkpoint_at);
        if (!Number.isFinite(journalAt) || !Number.isFinite(manifestAt) || journalAt !== manifestAt) {
          legacyIssue("last_checkpoint_at 与研究日志最后一条 checkpoint 时间不一致。");
        }
      } else if (strict && (!!lastEntry !== !!runExecution.last_checkpoint_at)) {
        errors.push("runs/" + id + "：研究日志与运行清单的最后 checkpoint 信息不完整。");
      }
      for (const checkpoint of entries) {
        if (!isUtcIsoTimestamp(checkpoint.at)) legacyIssue("checkpoint 时间不是严格 UTC ISO 8601：" + checkpoint.at);
        for (const recordedPath of checkpoint.paths) {
          const absolute = path.resolve(topicDir, recordedPath);
          const relative = path.relative(topicDir, absolute);
          if (relative === ".." || relative.startsWith(".." + path.sep) || path.isAbsolute(relative)) {
            errors.push("runs/" + id + "：checkpoint 文件路径越出研究工作目录：" + recordedPath);
          } else if (!fs.existsSync(absolute) || !fs.statSync(absolute).isFile()) {
            legacyIssue("checkpoint 登记的文件不存在或不是普通文件：" + recordedPath);
          }
        }
        if (strict && ["plan", "search", "source", "analysis", "calculation", "decision", "scope", "gate", "report", "handoff"].includes(checkpoint.type) && checkpoint.paths.length === 0) {
          errors.push("runs/" + id + "：checkpoint " + checkpoint.type + " 没有登记已落盘文件路径。");
        }
      }

      if (run.status === "completed") {
        const completedAt = Date.parse(run.completed_at || "");
        const lastCheckpointAt = Date.parse(runExecution.last_checkpoint_at || "");
        if (!Number.isFinite(completedAt)) legacyIssue("completed 运行缺少有效 completed_at。");
        if (Number.isFinite(lastCheckpointAt) && Number.isFinite(completedAt) && completedAt < lastCheckpointAt) {
          legacyIssue("completed_at 早于最后一个 checkpoint。");
        }
        if (!run.archive_audit || !["captured", "partial", "restricted"].includes(run.archive_audit.status) || !String(run.archive_audit.note || "").trim()) {
          legacyIssue("archive_audit 未明确记录归档状态和说明。");
        }
        if (!String(runExecution.actual_execution || "").trim()) legacyIssue("execution.actual_execution 缺失。");
        if (!String(runExecution.model_tiers_note || "").trim()) legacyIssue("execution.model_tiers_note 缺失。");
        if (!runExecution.persistence || runExecution.persistence.status !== "completed") legacyIssue("execution.persistence.status 未标记为 completed。");

        const gates = new Map();
        for (const gate of execution.gate_reviews || []) {
          if (gate && gate.run_id === id && /^Gate [0-6]$/.test(gate.gate || "")) {
            const previous = gates.get(gate.gate);
            if (!previous || Date.parse(gate.reviewed_at || "") >= Date.parse(previous.reviewed_at || "")) gates.set(gate.gate, gate);
          }
        }
        const checkpointTime = (type, edge = "last") => {
          const times = entries.filter((entry) => entry.type === type).map((entry) => Date.parse(entry.at)).filter(Number.isFinite);
          if (!times.length) return NaN;
          return edge === "first" ? Math.min(...times) : Math.max(...times);
        };
        const gateTime = (name) => Date.parse((gates.get(name) || {}).reviewed_at || "");
        if (strict) {
          for (const name of REQUIRED_GATES) {
            const at = gateTime(name);
            if (Number.isFinite(at) && !isUtcIsoTimestamp(gates.get(name).reviewed_at)) errors.push("runs/" + id + "：" + name + " reviewed_at 必须使用严格 UTC ISO 8601。");
          }
          const orderChecks = [
            ["Gate 0", checkpointTime("plan"), "必须晚于 plan checkpoint"],
            ["Gate 1", checkpointTime("plan"), "必须晚于 plan checkpoint"],
            ["Gate 2", checkpointTime("source"), "必须晚于 source checkpoint"],
            ["Gate 3", checkpointTime("source"), "必须晚于 source checkpoint"]
          ];
          for (const [name, prior, message] of orderChecks) {
            const at = gateTime(name);
            if (Number.isFinite(at) && Number.isFinite(prior) && at <= prior) errors.push("runs/" + id + "：" + name + " " + message + "。");
          }
          const gate2 = gateTime("Gate 2"), gate3 = gateTime("Gate 3");
          const firstAnalysis = checkpointTime("analysis", "first");
          if (Number.isFinite(firstAnalysis)) {
            if (Number.isFinite(gate2) && gate2 >= firstAnalysis) errors.push("runs/" + id + "：Gate 2 必须早于首个 analysis checkpoint。");
            if (Number.isFinite(gate3) && gate3 >= firstAnalysis) errors.push("runs/" + id + "：Gate 3 必须早于首个 analysis checkpoint。");
          }
          const gate4 = gateTime("Gate 4");
          const lastAnalysis = checkpointTime("analysis");
          const firstReport = checkpointTime("report", "first");
          if (Number.isFinite(gate4) && Number.isFinite(lastAnalysis) && gate4 <= lastAnalysis) errors.push("runs/" + id + "：Gate 4 必须晚于最后 analysis checkpoint。");
          if (Number.isFinite(gate4) && Number.isFinite(firstReport) && gate4 >= firstReport) errors.push("runs/" + id + "：Gate 4 必须早于首个 report checkpoint。");
          const gate5 = gateTime("Gate 5"), lastReport = checkpointTime("report");
          if (Number.isFinite(gate5) && Number.isFinite(lastReport) && gate5 <= lastReport) errors.push("runs/" + id + "：Gate 5 必须晚于最后 report checkpoint。");
          const gate6 = gateTime("Gate 6"), firstHandoff = checkpointTime("handoff", "first");
          if (Number.isFinite(gate6) && Number.isFinite(gate5) && gate6 <= gate5) errors.push("runs/" + id + "：Gate 6 必须晚于 Gate 5。");
          if (Number.isFinite(gate6) && Number.isFinite(firstHandoff) && gate6 >= firstHandoff) errors.push("runs/" + id + "：Gate 6 必须早于 handoff checkpoint。");
        }
        for (const gateName of REQUIRED_GATES) {
          const gate = gates.get(gateName);
          if (!gate) { legacyIssue("缺少 " + gateName + " 的本轮 Gate 记录。"); continue; }
          if (!ACCEPTED_GATE_DECISIONS.has(gate.decision)) legacyIssue(gateName + " 未放行，当前决策为 " + gate.decision + "。");
          if (!isUtcIsoTimestamp(gate.reviewed_at)) legacyIssue(gateName + " 缺少严格 UTC reviewed_at。");
        }
        const gate5 = gates.get("Gate 5");
        const reportPath = path.join(runRoot, "report.md");
        if (!fs.existsSync(reportPath)) legacyIssue("缺少 report.md。");
        else if (!gate5 || !gate5.reviewed_report_sha256) legacyIssue("Gate 5 缺少 reviewed_report_sha256。");
        else if (gate5.reviewed_report_sha256 !== fileSha256(reportPath)) legacyIssue("Gate 5 审查哈希与当前 report.md 不匹配。");
        for (const requiredFile of ["source-index.md", "research-plan.md", "analysis.md", "claim-evidence-matrix.md", "insight-map.md", "report-brief.md", "report.md", "research-journal.md"]) {
          if (!fs.existsSync(path.join(runRoot, requiredFile))) legacyIssue("缺少 " + requiredFile + "。");
        }
        if (strict) {
          const slopReview = verifyNoAiSlopReview({
            reportPath,
            recordPath: path.join(runRoot, "no-ai-slop-review.json"),
            requireSemanticEvidence: true
          });
          errors.push(...slopReview.errors.map((message) => "runs/" + id + "：no-ai-slop 检查失败：" + message));
        }
        if (strict && id === execution.active_run_id && !String((context.handoff || {}).current_summary || "").trim()) {
          errors.push("当前 completed 运行缺少 handoff.current_summary。");
        }
      } else if (run.completed_at) {
        legacyIssue("运行状态为 " + run.status + "，但 completed_at 仍有值。");
      }

      for (const [i, output] of (run.outputs || []).entries()) {
        if (!output || !output.path) continue;
        const absolute = path.resolve(topicDir, output.path);
        const relative = path.relative(topicDir, absolute);
        if (relative === ".." || relative.startsWith(".." + path.sep) || path.isAbsolute(relative)) {
          errors.push("runs/" + id + "/run.json outputs[" + i + "] 路径越出研究工作目录：" + output.path);
        } else if (!fs.existsSync(absolute) || !fs.statSync(absolute).isFile()) {
          legacyIssue("run.json outputs[" + i + "] 文件不存在或不是普通文件：" + output.path);
        }
      }
    }
  }

  for (const id of summaryById.keys()) {
    if (!diskIds.has(id)) errors.push("context.execution.runs 登记了不存在的运行目录：" + id);
  }

  if (execution.active_run_id) {
    const active = summaryById.get(execution.active_run_id);
    if (!active) errors.push("active_run_id 未登记：" + execution.active_run_id);
    else {
      const strictActive = diskIds.has(execution.active_run_id)
        ? (() => {
            try { return JSON.parse(fs.readFileSync(path.join(runsRoot, execution.active_run_id, "run.json"), "utf8")); }
            catch { return null; }
          })()
        : null;
      const activeStateIssue = (message) => {
        if (strictActive && strictActive.lifecycle_contract === LIFECYCLE_CONTRACT_VERSION) errors.push(message);
        else warnings.push("旧运行状态待复核：" + message);
      };
      if (context.status === "completed" && active.status !== "completed") activeStateIssue("context.status 为 completed，但 active run 未完成。");
      if (context.status !== "completed" && active.status === "completed") activeStateIssue("active run 已 completed，但 context.status 仍为 " + context.status + "。");
      if (context.status === "reopened" && !["in_progress", "blocked"].includes(active.status)) activeStateIssue("context.status 为 reopened，但 active run 状态不是 in_progress/blocked。");
      if (context.status === "blocked" && active.status !== "blocked") activeStateIssue("context.status 为 blocked，但 active run 状态不是 blocked。");
      if (context.status === "cancelled" && active.status !== "cancelled") activeStateIssue("context.status 为 cancelled，但 active run 状态不是 cancelled。");
      if (strictActive && strictActive.lifecycle_contract === LIFECYCLE_CONTRACT_VERSION) {
        const handoff = context.handoff || {};
        if (handoff.current_run_id !== execution.active_run_id) errors.push("handoff.current_run_id 与 active_run_id 不一致。");
        if (handoff.current_run_status !== strictActive.status) errors.push("handoff.current_run_status 与当前 run.json 状态不一致。");
        if (strictActive.status === "completed") {
          if (!String(handoff.current_summary || "").trim()) errors.push("completed 运行缺少 handoff.current_summary。");
          if (!Array.isArray(handoff.next_actions)) errors.push("completed 运行的 handoff.next_actions 必须是数组。");
          if (!Array.isArray(handoff.open_questions)) errors.push("completed 运行的 handoff.open_questions 必须是数组。");
          if (Array.isArray(execution.pending_steps) && execution.pending_steps.length) errors.push("completed 运行仍有 execution.pending_steps。");
          if (Array.isArray(execution.blocked_items) && execution.blocked_items.length) errors.push("completed 运行仍有 execution.blocked_items。");
        }
      }
    }
  } else if (summaries.length) {
    errors.push("context.execution.runs 非空，但 active_run_id 缺失。");
  }

  return { errors, warnings, runCount: diskIds.size };
}

function cells(line) {
  return line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((v) => v.trim());
}

function stripCode(text) {
  return text.replace(/(^|\n)[ \t]*\x60{3,}[^\n]*\n[\s\S]*?\n[ \t]*\x60{3,}[ \t]*(?=\n|$)/g, "\n")
    .replace(/\x60+[^\n\x60]*\x60+/g, "");
}

function sourceIndex(markdown, errors, warnings, topicDir) {
  const lines = markdown.split(/\r?\n/);
  const h = lines.findIndex((line) => {
    if (!line.trim().startsWith("|")) return false;
    const c = cells(line);
    return c.includes("ID") && c.some((v) => /状态/.test(v));
  });
  if (h < 0) {
    errors.push("source-index.md 缺少 ID/状态表头");
    return new Set();
  }
  const head = cells(lines[h]);
  const idCol = head.indexOf("ID");
  const stateCol = head.findIndex((v) => /状态/.test(v) && !/归档状态/.test(v));
  const rawCol = head.findIndex((v) => v === "原始内容路径");
  const archiveCol = head.findIndex((v) => v === "归档状态");
  const representationCol = head.indexOf("内容表示");
  const derivedPathCol = head.indexOf("派生内容路径");
  const allowedRepresentations = new Set(["http_raw_bytes","official_native_document","tool_verbatim","user_provided_original","local_original_file","model_transcription","extracted_or_converted","model_summary","ocr_vision"]);
  if (rawCol < 0 || archiveCol < 0) errors.push("source-index.md 必须有 原始内容路径 和 归档状态 列");
  const ids = new Set();
  let count = 0;
  for (let i = h + 1; i < lines.length; i += 1) {
    const line = lines[i];
    if (!line.trim().startsWith("|")) {
      if (count) break;
      continue;
    }
    if (/^\s*\|?\s*:?-{3,}/.test(line)) continue;
    const c = cells(line);
    const id = c[idCol] || "";
    if (!/^S\d{2,}$/.test(id)) continue;
    count += 1;
    if (ids.has(id)) errors.push("source-index.md 第 " + (i + 1) + " 行来源 ID 重复：" + id);
    ids.add(id);
    const state = (c[stateCol] || "").replace(/[（(].*$/, "").trim();
    if (!SOURCE_STATES.has(state)) errors.push("source-index.md 第 " + (i + 1) + " 行来源状态无效：" + state);
    if (rawCol >= 0 && archiveCol >= 0) {
      const raw = (c[rawCol] || "").trim();
      const archive = (c[archiveCol] || "").trim();
      const hasPath = raw && raw !== "—" && raw !== "-";
      if (!ARCHIVE_STATES.has(archive)) errors.push("source-index.md 第 " + (i + 1) + " 行归档状态无效：" + archive);
      if (["complete", "partial", "restricted"].includes(archive) && !hasPath) errors.push("来源 " + id + " 标记为 " + archive + " 但没有原始内容路径");
      if (["missing_legacy", "not_captured"].includes(archive) && hasPath) errors.push("来源 " + id + " 标记为 " + archive + " 但却填写了原始路径");
      if (hasPath && topicDir) {
        const absoluteRawPath = path.resolve(topicDir, raw);
        const relativeRawPath = path.relative(topicDir, absoluteRawPath);
        if (relativeRawPath === ".." || relativeRawPath.startsWith(".." + path.sep) || path.isAbsolute(relativeRawPath)) {
          errors.push("来源 " + id + " 的原始内容路径越出研究工作目录：" + raw);
        } else if (!fs.existsSync(absoluteRawPath)) {
          errors.push("来源 " + id + " 的原始内容文件不存在：" + raw);
        }
      }
      const derivedPathValue = derivedPathCol >= 0 ? (c[derivedPathCol] || "").trim() : "";
      const hasDerivedPath = !!derivedPathValue && derivedPathValue !== "—" && derivedPathValue !== "-";
      if (representationCol >= 0 && (hasPath || hasDerivedPath)) {
        const representation = (c[representationCol] || "").trim().toLowerCase();
        if (!allowedRepresentations.has(representation)) errors.push("来源 " + id + " 的内容表示无效或为空：" + representation);
        const derivedRepresentation = ["model_transcription","extracted_or_converted","model_summary","ocr_vision"].includes(representation);
        if (hasPath && raw.startsWith("derived/")) errors.push("来源 " + id + " 的原始内容路径不能指向 derived/：" + raw);
        if (derivedRepresentation && hasPath && raw.startsWith("raw/")) errors.push("来源 " + id + " 的内容表示 " + representation + " 属于派生文本，却登记在 raw/ 路径；请将派生文件登记到 derived/。");
        if (derivedRepresentation && !hasDerivedPath) errors.push("来源 " + id + " 的派生内容路径不能为空或占位值。");
        if (!derivedRepresentation && !hasPath) errors.push("来源 " + id + " 的原始内容路径不能为空；未捕获原文时请标记为 model_transcription 并登记派生路径。");
      }
      if (derivedPathCol >= 0) {
        const derivedPath = (c[derivedPathCol] || "").trim();
        if (derivedPath && derivedPath !== "—" && derivedPath !== "-") {
          const absoluteDerivedPath = path.resolve(topicDir, derivedPath);
          const relativeDerivedPath = path.relative(topicDir, absoluteDerivedPath);
          if (relativeDerivedPath === ".." || relativeDerivedPath.startsWith(".." + path.sep) || path.isAbsolute(relativeDerivedPath) || !relativeDerivedPath.startsWith("derived" + path.sep)) {
            errors.push("来源 " + id + " 的派生内容路径必须位于 derived/：" + derivedPath);
          } else if (!fs.existsSync(absoluteDerivedPath)) {
            errors.push("来源 " + id + " 的派生内容文件不存在：" + derivedPath);
          }
        }
      }
      if (archive === "missing_legacy") warnings.push("历史原始内容缺失：" + id);
    }
  }
  if (!count) errors.push("source-index.md 没有来源行");
  return ids;
}

function reportRefs(markdown) {
  const defs = new Set();
  const refs = new Set();
  const duplicates = new Set();
  for (const line of stripCode(markdown).split(/\r?\n/)) {
    const d = line.match(/^\s{0,3}\[\^(S\d{2,})\]:/);
    if (d) {
      if (defs.has(d[1])) duplicates.add(d[1]);
      defs.add(d[1]);
    } else {
      for (const m of line.matchAll(/(?<!\\)\[\^(S\d{2,})\](?!:)/g)) refs.add(m[1]);
    }
  }
  return { defs, refs, duplicates };
}

function validateTopic({ repoRoot, topicDir, runId = null, stage = "report", requireActiveRun = true }) {
  const errors = [];
  const warnings = [];
  const contextPath = path.join(topicDir, "context.json");
  if (!fs.existsSync(contextPath)) return { errors: ["研究工作目录根目录缺少 context.json"], warnings };
  for (const relativeDir of REQUIRED_DIRECTORIES) {
    const absoluteDir = path.join(topicDir, relativeDir);
    if (!fs.existsSync(absoluteDir) || !fs.statSync(absoluteDir).isDirectory()) errors.push("研究工作目录缺少必需子目录：" + relativeDir);
  }
  let ctx;
  try { ctx = JSON.parse(fs.readFileSync(contextPath, "utf8")); }
  catch (e) { return { errors: ["context.json JSON 解析失败：" + e.message], warnings }; }

  if (!TOPIC_STATES.has(ctx.status)) errors.push("context.json status 无效：" + ctx.status);
  if (!ctx.execution || typeof ctx.execution !== "object") errors.push("context.json 缺少 execution 对象");
  if (ctx.constraints && ctx.constraints.model_routing) errors.push("模型路由不得放入 constraints，应放入 execution.model_routing");

  const runRoot = runId ? path.join(topicDir, "runs", runId) : topicDir;
  const reportPath = path.join(runRoot, "report.md");
  const indexPath = path.join(runRoot, "source-index.md");
  const requiredFiles = stage === "bootstrap" || stage === "intake" || stage === "plan"
    ? []
    : stage === "sources"
      ? ["source-index.md"]
      : stage === "analysis"
        ? ["source-index.md", "analysis.md", "claim-evidence-matrix.md", "insight-map.md", "report-brief.md"]
        : ["source-index.md", "report.md"];
  for (const relative of requiredFiles) {
    const absolute = path.join(runRoot, relative);
    if (!fs.existsSync(absolute)) {
      errors.push((relative === "report.md" ? "报告文件不存在：" : relative === "source-index.md" ? "来源索引不存在：" : "阶段产物不存在：") + path.relative(topicDir, absolute));
    }
  }

  let ids = new Set();
  if (fs.existsSync(indexPath) && requiredFiles.includes("source-index.md")) {
    ids = sourceIndex(fs.readFileSync(indexPath, "utf8"), errors, warnings, topicDir);
  }
  if (fs.existsSync(reportPath) && requiredFiles.includes("report.md")) {
    const r = reportRefs(fs.readFileSync(reportPath, "utf8"));
    for (const id of r.duplicates) errors.push("报告脚注重复定义：" + id);
    for (const id of r.refs) {
      if (!r.defs.has(id)) errors.push("报告引用缺少脚注定义：" + id);
      if (!ids.has(id)) errors.push("报告引用在来源索引中不存在：" + id);
    }
    for (const id of r.defs) {
      if (!r.refs.has(id)) warnings.push("报告脚注定义未被正文引用：" + id);
      if (!ids.has(id)) errors.push("报告脚注定义在来源索引中不存在：" + id);
    }
  }
  if (requiredFiles.includes("source-index.md")) for (const source of (ctx.evidence && ctx.evidence.important_sources) || []) {
    if (source.id && !ids.has(source.id)) errors.push("重要来源不在 source-index.md：" + source.id);
  }

  function checkPaths(items, label) {
    for (const [i, item] of (items || []).entries()) {
      if (!item || !item.path) continue;
      const abs = path.resolve(topicDir, item.path);
      const rel = path.relative(repoRoot, abs);
      if (rel === ".." || rel.startsWith(".." + path.sep) || path.isAbsolute(rel)) errors.push(label + "[" + i + "] 路径越出仓库：" + item.path);
      else if (!fs.existsSync(abs)) errors.push(label + "[" + i + "] 文件不存在：" + item.path);
    }
  }
  if (["report", "delivery"].includes(stage)) checkPaths(ctx.research_plan && ctx.research_plan.deliverables, "research_plan.deliverables");
  checkPaths(ctx.artifacts && ctx.artifacts.working_files, "artifacts.working_files");
  if (stage === "delivery") checkPaths(ctx.artifacts && ctx.artifacts.final_outputs, "artifacts.final_outputs");

  for (const [i, gate] of ((ctx.execution && ctx.execution.gate_reviews) || []).entries()) {
    if (!GATE_DECISIONS.has(gate.decision)) errors.push("Gate 决策无效：" + gate.decision);
    if (gate.gate && !/^Gate [0-6]$/.test(gate.gate)) errors.push("Gate 必须分别记录，不得合并：" + gate.gate);
  }

  let missingLegacyCount = warnings.filter((w) => w.startsWith("历史原始内容缺失：")).length;
  if (runId) {
    const runPath = path.join(runRoot, "run.json");
    if (!fs.existsSync(runPath)) errors.push("运行目录缺少 run.json");
    else {
      try {
        const run = JSON.parse(fs.readFileSync(runPath, "utf8"));
        if (run.run_id !== runId) errors.push("run.json run_id 与目录名不一致");
        if (!RUN_STATES.has(run.status)) errors.push("run.json status 无效：" + run.status);
        for (const [i, output] of (run.outputs || []).entries()) checkPaths([output], "run.outputs");
        const summary = ((ctx.execution && ctx.execution.runs) || []).find((v) => v.run_id === runId);
        if (!summary) errors.push("context.execution.runs 未登记运行：" + runId);
        else {
          if (summary.status !== run.status) errors.push("context 与 run.json 的 status 不一致：" + runId);
          if ((summary.completed_at || null) !== (run.completed_at || null)) errors.push("context 与 run.json 的 completed_at 不一致：" + runId);
          if ((summary.last_checkpoint_at || null) !== ((run.execution || {}).last_checkpoint_at || null)) errors.push("context 与 run.json 的 last_checkpoint_at 不一致：" + runId);
        }
        if (requireActiveRun && ctx.execution.active_run_id !== runId) errors.push("context.execution.active_run_id 不匹配：" + runId);
        if (stage === "delivery" && run.status === "completed") {
          const ledger = auditTopicRuns({ repoRoot, topicDir });
          errors.push(...ledger.errors);
          warnings.push(...ledger.warnings);
        }
      } catch (e) { errors.push("run.json JSON 解析失败：" + e.message); }
    }
  }
  return { errors, warnings, sourceCount: ids.size, missingLegacyCount };
}

function main() {
  const args = process.argv.slice(2);
  let topic = null;
  let run = null;
  let stage = "report";
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === "--run") run = args[++i];
    else if (args[i] === "--stage") stage = args[++i];
    else if (args[i] === "--help" || args[i] === "-h") {
      process.stdout.write("用法：node .scripts/check-topic-consistency.js <研究工作目录> [--run <run-id>] [--stage sources|analysis|report|delivery]\n");
      return;
    } else if (!topic) topic = args[i];
    else throw new Error("未知参数：" + args[i]);
  }
  if (!["bootstrap", "intake", "plan", "sources", "analysis", "report", "delivery"].includes(stage)) throw new Error("--stage 无效：" + stage);
  if (!topic) {
    process.stderr.write("必须提供研究工作目录。\n");
    process.exitCode = 2;
    return;
  }
  const root = path.resolve(__dirname, "..");
  const dir = path.resolve(topic);
  const rel = path.relative(root, dir);
  if (rel === ".." || rel.startsWith(".." + path.sep) || path.isAbsolute(rel)) {
    process.stderr.write("研究工作目录必须位于当前仓库内。\n");
    process.exitCode = 2;
    return;
  }
  const result = validateTopic({ repoRoot: root, topicDir: dir, runId: run, stage });
  for (const warning of result.warnings) process.stdout.write("! " + warning + "\n");
  if (result.errors.length) {
    process.stderr.write("✗ " + rel + "\n" + result.errors.map((v) => "  - " + v).join("\n") + "\n");
    process.exitCode = 1;
    return;
  }
  process.stdout.write("✓ " + rel + "：" + result.sourceCount + " 个来源 ID；缺少历史原始归档 " + result.missingLegacyCount + " 项；路径、引用、状态和运行记录检查通过。\n");
}
if (require.main === module) main();
module.exports = { validateTopic, sourceIndex, reportRefs, auditTopicRuns, checkpointEntries, isUtcIsoTimestamp };
