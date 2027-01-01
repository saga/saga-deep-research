#!/usr/bin/env node
const fs = require("node:fs");
const path = require("node:path");
const { verifyNoAiSlopReview } = require("./check-no-ai-slop");
const {
  TOPIC_STATES, RUN_STATES, GATE_DECISIONS, SOURCE_STATES, ARCHIVE_STATES,
  REQUIRED_DIRECTORIES, ACCEPTED_GATE_DECISIONS, REQUIRED_GATES,
  LIFECYCLE_CONTRACT_VERSION, isUtcIsoTimestamp, sha256File, isWithin, validateDeliveryArtifacts
} = require("./lib/research-contract");
const { findMarkdownTable, extractFootnoteReferences, splitBeforeHeading } = require("./lib/markdown");
const fileSha256 = sha256File;
function fileSha256Buffer(value) {
  return require("node:crypto").createHash("sha256").update(value, "utf8").digest("hex");
}
const SAME_SOURCE_GROUP = /^G\d+$/;
const SAME_SOURCE_ACK = /同源|同团队|同一团队|同作者|同一作者|同一数据集|同数据集|同一数据|同一批数据|同底层|同一研究|不独立|非独立|不算独立|不能算独立|不可当独立|同一来源|关联论文/;

function checkpointEntries(runRoot) {
  const journal = path.join(runRoot, "research-journal.md");
  if (!fs.existsSync(journal)) return [];
  const blocks = fs.readFileSync(journal, "utf8").split(/(?=^## )/m).filter(block => block.startsWith("## "));
  const entries = [];
  for (const block of blocks) {
    const lines = block.split(/\r?\n/);
    const typeLine = lines.find((line) => line.startsWith("- 类型："));
    if (!typeLine) continue;
    const pathLine = lines.find((line) => line.startsWith("- 文件："));
    const summaryLine = lines.find((line) => line.startsWith("- 摘要："));
    entries.push({
      at: lines[0].replace(/^## /, "").trim(),
      type: typeLine.slice("- 类型：".length).trim(),
      summary: summaryLine ? summaryLine.slice("- 摘要：".length).trim() : "",
      paths: pathLine ? pathLine.slice("- 文件：".length).split("、").map((v) => v.trim()).filter(Boolean) : [],
      journalEntrySha256: fileSha256Buffer(block)
    });
  }
  return entries;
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
      if(run.lifecycle_contract===LIFECYCLE_CONTRACT_VERSION){
        validateGateReviewHistory(context,id,runRoot,errors);
        if(run.run_id!==id)errors.push("runs/"+id+"/run.json 的 run_id 与目录名不一致。");
        if(!RUN_STATES.has(run.status))errors.push("runs/"+id+"/run.json.status 无效："+run.status);
        const summary=summaryById.get(id);
        if(!summary)errors.push("context.execution.runs 未登记运行："+id);
        else{
          if(summary.status!==run.status)errors.push("runs/"+id+"：context 与 run.json 状态不同步。");
          if((summary.completed_at||null)!==(run.completed_at||null))errors.push("runs/"+id+"：context 与 run.json 完成时间不同步。");
        }
        for(const[index,output]of (run.outputs||[]).entries()){
          if(!output||typeof output.path!=="string"){errors.push("runs/"+id+"：outputs["+index+"] 路径无效。");continue;}
          const absolute=path.resolve(topicDir,output.path);
          if(!isWithin(topicDir,absolute)||!fs.existsSync(absolute)||!fs.statSync(absolute).isFile())errors.push("runs/"+id+"：输出路径无效或不存在："+output.path);
        }
        if(run.status==="completed")errors.push(...validateDeliveryArtifacts({topicDir,runRoot,run,context}).map(message=>"runs/"+id+"："+message));
        continue;
      }
      const strict = run.lifecycle_contract === "2.3.0";
      if (strict) validateGateReviewHistory(context, id, runRoot, errors);
      if (strict && run.status === "completed") errors.push(...validateDeliveryArtifacts({topicDir,runRoot,run,context}).map(message => "runs/" + id + "：" + message));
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
        if (!strict && summary.outputs !== undefined && JSON.stringify(summary.outputs) !== JSON.stringify(run.outputs || [])) legacyIssue("历史运行 outputs 不同步。");
      }

      const entries = checkpointEntries(runRoot);
      const checkpointRecords = entries.filter(entry => entry.type !== "note");
      const lastEntry = checkpointRecords.length ? checkpointRecords[checkpointRecords.length - 1] : null;
      const runExecution = run.execution || {};
      if (strict) {
        // execution-events.jsonl 只记录脚本实际执行的机器事件，不再镜像 research-journal。
        const eventPath = path.join(runRoot, "execution-events.jsonl");
        if (!fs.existsSync(eventPath)) {
          errors.push("runs/" + id + "：缺少 execution-events.jsonl。");
        } else {
          for (const [eventIndex, line] of fs.readFileSync(eventPath, "utf8").split(/\r?\n/).entries()) {
            if (!line.trim()) continue;
            let event;
            try { event = JSON.parse(line); }
            catch (error) { errors.push("runs/" + id + "：execution-events.jsonl 第 " + (eventIndex + 1) + " 行 JSON 无效：" + error.message); continue; }
            if (!event || typeof event !== "object" || typeof event.event_type !== "string" || !event.event_type.trim()) {
              errors.push("runs/" + id + "：execution-events.jsonl 第 " + (eventIndex + 1) + " 行缺少 event_type。");
            }
          }
        }
      }
      if (strict) {
        const requiredCheckpointTypes = ["plan", "search", "source", "analysis", "report"];
        if (run.status === "completed") requiredCheckpointTypes.push("handoff");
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
      if (runExecution.checkpoint_count !== undefined && runExecution.checkpoint_count !== checkpointRecords.length) {
        legacyIssue("checkpoint_count 与 research-journal 中的正式 checkpoint 数不一致（manifest=" + runExecution.checkpoint_count + "，journal=" + checkpointRecords.length + "；note 不计入 checkpoint）。");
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
          if (!isWithin(topicDir, absolute)) {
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
          if (gates.has("Gate 6") && !isUtcIsoTimestamp(gates.get("Gate 6").reviewed_at)) legacyIssue("Gate 6 缺少严格 UTC reviewed_at。");
          if (gates.has("Gate 6") && !ACCEPTED_GATE_DECISIONS.has(gates.get("Gate 6").decision)) legacyIssue("Gate 6 未放行。");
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
        for (const requiredFile of ["source-index.md", "research-plan.md", "analysis.md", "claim-evidence-matrix.md", "insight-map.md", "report.md", "research-journal.md"]) {
          if (!fs.existsSync(path.join(runRoot, requiredFile))) legacyIssue("缺少 " + requiredFile + "。");
        }
        if (strict) {
          const slopReview = verifyNoAiSlopReview({
            reportPath,
            recordPath: path.join(runRoot, "no-ai-slop-review.json"),
            rescan: false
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
        if (!isWithin(topicDir, absolute)) {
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
    const latestId = execution.latest_run_id || null;
    const latest = latestId ? summaryById.get(latestId) : null;
    if (!latest || !diskIds.has(latestId)) {
      errors.push("active_run_id 为空时必须提供有效的 latest_run_id，且该运行目录必须存在。");
    } else {
      let latestManifest = null;
      try { latestManifest = JSON.parse(fs.readFileSync(path.join(runsRoot, latestId, "run.json"), "utf8")); }
      catch { /* run.json 错误已在目录扫描时报告 */ }
      if (!latestManifest || latest.status !== latestManifest.status) {
        errors.push("latest_run_id 的 context 状态与 run.json 不一致。");
      }
      const terminal = ["completed", "cancelled", "failed"].includes(latest.status);
      if (!terminal) errors.push("active_run_id 为空时 latest_run_id 必须指向已结束运行。");
      if (context.status === "completed" && latest.status !== "completed") errors.push("context.status 为 completed，但 latest run 未完成。");
      if (context.status === "cancelled" && latest.status !== "cancelled") errors.push("context.status 为 cancelled，但 latest run 状态不是 cancelled。");
      if (latestManifest && latestManifest.lifecycle_contract === LIFECYCLE_CONTRACT_VERSION && latest.status === "completed") {
        const handoff = context.handoff || {};
        if (handoff.current_run_id !== latestId) errors.push("handoff.current_run_id 与 latest_run_id 不一致。");
        if (handoff.current_run_status !== "completed") errors.push("handoff.current_run_status 与 latest run 状态不一致。");
        if (!String(handoff.current_summary || "").trim()) errors.push("latest completed 运行缺少 handoff.current_summary。");
        if (!Array.isArray(handoff.next_actions)) errors.push("latest completed 运行的 handoff.next_actions 必须是数组。");
        if (!Array.isArray(handoff.open_questions)) errors.push("latest completed 运行的 handoff.open_questions 必须是数组。");
        if (Array.isArray(execution.pending_steps) && execution.pending_steps.length) errors.push("completed 运行仍有 execution.pending_steps。");
        if (Array.isArray(execution.blocked_items) && execution.blocked_items.length) errors.push("completed 运行仍有 execution.blocked_items。");
      }
    }
  }

  return { errors, warnings, runCount: diskIds.size };
}

function sameSourceGroupMap(groups) {
  const map = new Map();
  for (const [group, members] of groups) for (const id of members) map.set(id, group);
  return map;
}

function validateGateReviewHistory(context, runId, runRoot, errors) {
  const execution = context.execution || {};
  const records = (execution.gate_reviews || []).filter(item => item && item.run_id === runId);
  const legacyFollowups = (execution.gate_reviews_followup || []).filter(item => item && item.run_id === runId);
  if (legacyFollowups.length) errors.push("runs/" + runId + "：检测到 gate_reviews_followup；定向复审必须追加到 gate_reviews。");
  const runPath=path.join(runRoot,"run.json");
  let runManifest=null;
  try{runManifest=JSON.parse(fs.readFileSync(runPath,"utf8"));}catch{}
  const simplified=runManifest&&runManifest.lifecycle_contract===LIFECYCLE_CONTRACT_VERSION;
  const completed=runManifest&&runManifest.status==="completed";
  const allowed=simplified?new Set(["Plan Review","Final Review"]):null;
  const ids=new Set(),previousByGate=new Map();
  for(const[index,record]of records.entries()){
    const validName=simplified?allowed.has(record.gate):/^Gate [0-6]$/.test(record.gate||"");
    if(!validName){errors.push("runs/"+runId+"：gate_reviews["+index+"] 审查阶段名称无效。");continue;}
    if(!isUtcIsoTimestamp(record.reviewed_at))errors.push("runs/"+runId+"："+record.gate+" 缺少严格 UTC reviewed_at。");
    if(!GATE_DECISIONS.has(record.decision))errors.push("runs/"+runId+"："+record.gate+" 决策无效："+record.decision);
    if(!record.review_id||typeof record.review_id!=="string")errors.push("runs/"+runId+"："+record.gate+" 审查记录缺少 review_id。");
    else if(ids.has(record.review_id))errors.push("runs/"+runId+"：review_id 重复："+record.review_id);
    else ids.add(record.review_id);
    if((simplified&&record.gate==="Final Review")||(!simplified&&record.gate==="Gate 5")){
      if(!/^[a-f0-9]{64}$/i.test(String(record.reviewed_report_sha256||""))){
        const message=simplified?"Final Review 缺少报告 SHA-256。":"每次 Gate 5 审查都必须记录当时 report.md 的 reviewed_report_sha256。";
        errors.push("runs/"+runId+"："+message);
      }
    }
    const previous=previousByGate.get(record.gate);
    if(previous){
      if(!record.followup_of||record.followup_of!==previous.review_id)errors.push("runs/"+runId+"："+record.gate+" 的复审必须通过 followup_of 关联上一条审查。");
      if(Date.parse(record.reviewed_at||"")<=Date.parse(previous.reviewed_at||""))errors.push("runs/"+runId+"："+record.gate+" 的复审时间必须晚于被复审记录。");
    }else if(record.followup_of)errors.push("runs/"+runId+"："+record.gate+" 的首条审查不能包含 followup_of。");
    previousByGate.set(record.gate,record);
  }
  const reviewName=simplified?"Final Review":"Gate 5";
  const latest=records.filter(record=>record.gate===reviewName&&ACCEPTED_GATE_DECISIONS.has(record.decision)).slice(-1)[0];
  if(simplified&&completed&&!latest)errors.push("runs/"+runId+"：completed run 必须记录 Final Review 放行。");
  if(latest&&simplified){
    const reportPath=path.join(runRoot,"report.md");
    if(!fs.existsSync(reportPath))errors.push("runs/"+runId+"：Final Review 对应的 report.md 不存在。");
    else if(fileSha256(reportPath)!==String(latest.reviewed_report_sha256||"").toLowerCase())errors.push("runs/"+runId+"：report.md 在 Final Review 后发生变化。");
  }
  if(simplified)return;
  const requiredArtifacts={"Gate 3":["source-index.md"],"Gate 4":["source-index.md","analysis.md","claim-evidence-matrix.md","insight-map.md"]};
  for(const[gateName,paths]of Object.entries(requiredArtifacts)){
    const gateRecords=records.filter(record=>record.gate===gateName);
    for(const record of gateRecords){
      const reviewed=record.reviewed_artifact_hashes;
      if(!reviewed||typeof reviewed!=="object"||Array.isArray(reviewed)){errors.push("runs/"+runId+"："+gateName+" 每次审查都必须记录 reviewed_artifact_hashes。");continue;}
      for(const relative of paths)if(!/^[a-f0-9]{64}$/i.test(String(reviewed[relative]||"")))errors.push("runs/"+runId+"："+gateName+" 审查记录 "+(record.review_id||record.reviewed_at)+" 未记录 "+relative+" 的 SHA-256。");
    }
    const latestAccepted=gateRecords.filter(record=>ACCEPTED_GATE_DECISIONS.has(record.decision)).slice(-1)[0];
    if(!latestAccepted)continue;
    const reviewed=latestAccepted.reviewed_artifact_hashes||{};
    for(const relative of paths){
      const expected=reviewed[relative];if(!/^[a-f0-9]{64}$/i.test(String(expected||"")))continue;
      const absolute=path.join(runRoot,relative);
      if(!fs.existsSync(absolute)||!fs.statSync(absolute).isFile())errors.push("runs/"+runId+"："+gateName+" 审查文件不存在："+relative);
      else if(fileSha256(absolute)!==expected.toLowerCase())errors.push("runs/"+runId+"："+gateName+" 审查后文件发生变化："+relative+"；必须对该文件重新审查。");
    }
  }
}

function citedSourceIds(text) {
  return [...new Set(String(text || "").match(/S\d{2,}/g) || [])];
}

/**
 * 同一单元（主张行、洞察小节、报告段落）并列引用同源组多个来源时，必须写明同源关系，
 * 否则读者会把它们当作相互独立的证据。独立来源数只按同源组去重计数。
 */
function checkSameSourceText({ text, label, groupOf, errors, warnings, claimId = null }) {
  const cited = citedSourceIds(text);
  if (cited.length < 2) return;
  const byGroup = new Map();
  for (const id of cited) {
    const group = groupOf.get(id);
    if (!group) continue;
    if (!byGroup.has(group)) byGroup.set(group, []);
    byGroup.get(group).push(id);
  }
  const independentCount = new Set(cited.map(id => groupOf.get(id) || "source:" + id)).size;
  for (const [group, members] of byGroup) {
    if (members.length < 2) continue;
    if (!SAME_SOURCE_ACK.test(text)) {
      errors.push(label + " 并列引用同源组 " + group + " 的来源 " + members.join("、") + "，但未写明同源关系；请注明同源/同团队/同数据集，或不要把它们当作相互独立的来源。");
    }
  }
  if (claimId && independentCount === 1 && cited.length >= 2) {
    warnings.push(label + " 引用的 " + cited.length + " 个来源同属同源组 " + [...byGroup.keys()][0] + "，独立来源数为 1；若用于满足“至少 2 个独立来源”判据，需补充独立来源或标为单来源。");
  }
}

function claimEvidenceUnits(markdown) {
  const table = findMarkdownTable(markdown, headers =>
    headers.some(value => /Claim ID|主张 ID/i.test(value)) && headers.some(value => /主张/.test(value))
  );
  if (!table) return [];
  const idCol = table.headers.findIndex(value => /Claim ID|主张 ID/i.test(value));
  return table.rows.map(row => ({
    id: String(row.values[idCol] || "").trim(),
    line: row.line,
    text: row.values.join(" ")
  })).filter(unit => /^C\d{2,}$/.test(unit.id));
}

function insightUnits(markdown) {
  const table = findMarkdownTable(markdown, headers => headers.includes("ID") && headers.includes("洞察命题"));
  const tableRows = new Map();
  if (table) {
    const idCol = table.headers.indexOf("ID");
    for (const row of table.rows) {
      const id = String(row.values[idCol] || "").trim();
      if (/^I\d{2,}$/.test(id)) tableRows.set(id, row.values.join(" "));
    }
  }
  const sections = new Map();
  let current = null;
  for (const line of String(markdown).split(/\r?\n/)) {
    const heading = line.match(/^(#{1,6})\s+(.*)$/);
    if (heading) {
      const idMatch = heading[2].match(/^(I\d{2,})\b/);
      if (heading[1].length === 3 && idMatch) {
        current = idMatch[1];
        if (!sections.has(current)) sections.set(current, "");
        continue;
      }
      if (heading[1].length <= 3) { current = null; continue; }
    }
    if (current) sections.set(current, sections.get(current) + line + "\n");
  }
  const ids = new Set([...tableRows.keys(), ...sections.keys()]);
  return [...ids].map(id => ({ id, text: [tableRows.get(id) || "", sections.get(id) || ""].join("\n") }));
}

function reportUnits(markdown) {
  const body = splitBeforeHeading(markdown, token =>
    token.depth === 2 && /^(参考来源|参考资料|脚注|参考文献|References|Sources)\b/i.test(token.text || "")
  );
  const units = [];
  let buffer = [];
  let startLine = 1;
  let inFence = false;
  const flush = () => {
    if (!buffer.length) return;
    units.push({ line: startLine, text: buffer.join("\n") });
    buffer = [];
  };
  for (const [index, line] of body.split(/\r?\n/).entries()) {
    const lineNo = index + 1;
    if (/^\s*(```|~~~)/.test(line)) { flush(); inFence = !inFence; continue; }
    if (inFence) continue;
    if (!line.trim()) { flush(); continue; }
    if (/^#{1,6}\s/.test(line)) { flush(); continue; }
    if (/^\s*\|/.test(line)) { flush(); continue; }
    if (/^\s{0,3}\[\^[^\]]+\]:/.test(line)) { flush(); continue; }
    if (/^\s*(?:[-*+]|\d+\.)\s+/.test(line)) { flush(); startLine = lineNo; buffer.push(line); continue; }
    if (!buffer.length) startLine = lineNo;
    buffer.push(line);
  }
  flush();
  return units;
}

function sourceIndex(markdown, errors, warnings, topicDir, { requireSameSourceGroup = false } = {}) {
  const table = findMarkdownTable(markdown, headers => headers.includes("ID") && headers.some(value => /状态/.test(value)));
  if (!table) {
    errors.push("source-index.md 缺少 ID/状态表格");
    return { ids: new Set(), groups: new Map() };
  }
  const head = table.headers;
  const idCol = head.indexOf("ID");
  const stateCol = head.findIndex(value => /状态/.test(value) && !/归档状态/.test(value));
  const rawCol = head.indexOf("原始内容路径");
  const metadataCol = head.indexOf("捕获元数据");
  const archiveCol = head.indexOf("归档状态");
  const representationCol = head.indexOf("内容表示");
  const derivedPathCol = head.indexOf("派生内容路径");
  const groupCol = head.indexOf("同源组");
  const noteCol = head.findIndex(value => /用途与限制|限制/.test(value));
  if (requireSameSourceGroup && groupCol < 0) errors.push("source-index.md 缺少必需列：同源组；每个来源必须明确填写 G 编号或 —。");
  const allowedRepresentations = new Set([
    "http_raw_bytes", "official_native_document", "tool_verbatim", "user_provided_original",
    "local_original_file", "model_transcription", "extracted_or_converted", "model_summary", "ocr_vision"
  ]);
  if (rawCol < 0 || archiveCol < 0) errors.push("source-index.md 必须有 原始内容路径 和 归档状态 列");
  const ids = new Set();
  const groups = new Map();
  for (const row of table.rows) {
    const cells = row.values;
    const lineNo = row.line || "未知";
    const id = cells[idCol] || "";
    if (!/^S\d{2,}$/.test(id)) continue;
    if (ids.has(id)) errors.push("source-index.md 第 " + lineNo + " 行来源 ID 重复：" + id);
    ids.add(id);
    const state = (cells[stateCol] || "").replace(/[（(].*$/, "").trim();
    if (!SOURCE_STATES.has(state)) errors.push("source-index.md 第 " + lineNo + " 行来源状态无效：" + state);
    if (groupCol >= 0) {
      const rawGroup = (cells[groupCol] || "").trim();
      if (requireSameSourceGroup && !rawGroup) {
        errors.push("来源 " + id + " 未评估同源关系；同源组必须明确填写 G 编号或 —，不能留空。");
      } else if (rawGroup && rawGroup !== "—" && rawGroup !== "-") {
        if (!SAME_SOURCE_GROUP.test(rawGroup)) {
          errors.push("来源 " + id + " 的同源组无效：" + rawGroup + "（应为 G 加数字，如 G1；无同源关系填 —）");
        } else {
          if (!groups.has(rawGroup)) groups.set(rawGroup, []);
          groups.get(rawGroup).push(id);
        }
      }
    }
    if (rawCol < 0 || archiveCol < 0) continue;

    const raw = (cells[rawCol] || "").trim();
    const archive = (cells[archiveCol] || "").trim();
    const hasPath = !!raw && raw !== "—" && raw !== "-";
    const sourceNote = noteCol >= 0 ? String(cells[noteCol] || "") : "";
    if (/(空壳|动态页空壳|动态页面外壳|未渲染|未核对原文|未核验原文)/i.test(sourceNote)
      && (state === "已核对" || state === "已核对原文" || state === "已复核" || archive === "complete")) {
      errors.push("来源 " + id + " 的备注表明页面为空壳/未核验原文，但状态或归档仍标记为已核对/complete；应改为受限或未核验并使用 partial/restricted。");
    }
    if (!ARCHIVE_STATES.has(archive)) errors.push("source-index.md 第 " + lineNo + " 行归档状态无效：" + archive);
    if (["complete", "partial", "restricted"].includes(archive) && !hasPath) errors.push("来源 " + id + " 标记为 " + archive + " 但没有原始内容路径");
    if (["missing_legacy", "not_captured"].includes(archive) && hasPath) errors.push("来源 " + id + " 标记为 " + archive + " 但却填写了原始路径");

    if (hasPath && topicDir) {
      const absoluteRawPath = path.resolve(topicDir, raw);
      if (!isWithin(topicDir, absoluteRawPath)) {
        errors.push("来源 " + id + " 的原始内容路径越出研究工作目录：" + raw);
      } else if (!fs.existsSync(absoluteRawPath)) {
        errors.push("来源 " + id + " 的原始内容文件不存在：" + raw);
      } else if (metadataCol >= 0) {
        const metadata = (cells[metadataCol] || "").trim();
        const expectedBytes = metadata.match(/(?:^|[；;]\s*)(\d+)\s*B\b/i);
        const expectedSha256 = metadata.match(/sha256:([a-f0-9]{64})\b/i);
        const actualBytes = fs.statSync(absoluteRawPath).size;
        if (expectedBytes && Number(expectedBytes[1]) !== actualBytes) {
          errors.push("来源 " + id + " 的原始文件字节数与捕获元数据不一致：" + raw);
        }
        if (expectedSha256 && expectedSha256[1].toLowerCase() !== fileSha256(absoluteRawPath)) {
          errors.push("来源 " + id + " 的原始文件 SHA-256 与捕获元数据不一致：" + raw);
        }
      }
    }

    const derivedPathValue = derivedPathCol >= 0 ? (cells[derivedPathCol] || "").trim() : "";
    const hasDerivedPath = !!derivedPathValue && derivedPathValue !== "—" && derivedPathValue !== "-";
    if (representationCol >= 0 && (hasPath || hasDerivedPath)) {
      const representation = (cells[representationCol] || "").trim().toLowerCase();
      if (!allowedRepresentations.has(representation)) errors.push("来源 " + id + " 的内容表示无效或为空：" + representation);
      const derivedRepresentation = ["model_transcription", "extracted_or_converted", "model_summary", "ocr_vision"].includes(representation);
      if (hasPath && raw.startsWith("derived/")) errors.push("来源 " + id + " 的原始内容路径不能指向 derived/：" + raw);
      if (derivedRepresentation && hasPath && raw.startsWith("raw/")) errors.push("来源 " + id + " 的内容表示 " + representation + " 属于派生文本，却登记在 raw/ 路径；请将派生文件登记到 derived/。");
      if (derivedRepresentation && !hasDerivedPath) errors.push("来源 " + id + " 的派生内容路径不能为空或占位值。");
      if (!derivedRepresentation && !hasPath) errors.push("来源 " + id + " 的原始内容路径不能为空；未捕获原文时请标记为 model_transcription 并登记派生路径。");
    }
    if (derivedPathCol >= 0 && hasDerivedPath && topicDir) {
      const absoluteDerivedPath = path.resolve(topicDir, derivedPathValue);
      if (!isWithin(topicDir, absoluteDerivedPath) || !path.relative(topicDir, absoluteDerivedPath).startsWith("derived" + path.sep)) {
        errors.push("来源 " + id + " 的派生内容路径必须位于 derived/：" + derivedPathValue);
      } else if (!fs.existsSync(absoluteDerivedPath)) {
        errors.push("来源 " + id + " 的派生内容文件不存在：" + derivedPathValue);
      }
    }
    if (archive === "missing_legacy") warnings.push("历史原始内容缺失：" + id);
  }
  if (!ids.size) errors.push("source-index.md 没有来源行");
  for (const [group, members] of groups) {
    if (members.length < 2) warnings.push("同源组 " + group + " 只有 1 个来源（" + members[0] + "）；同源组应至少包含 2 个同团队/同数据集/同底层材料的来源。");
  }
  return { ids, groups };
}

function sourceIndexLight(markdown, errors, topicDir) {
  const table=findMarkdownTable(markdown,headers=>headers.includes("ID"));
  if(!table){errors.push("source-index.md 缺少 ID 表格");return{ids:new Set(),groups:new Map()};}
  const ids=new Set(),idCol=table.headers.indexOf("ID");
  const pathCol=table.headers.findIndex(value=>/来源路径|原始内容路径|本地路径/.test(value));
  for(const row of table.rows){
    const id=(row.values[idCol]||"").trim();
    if(!id)continue;
    if(ids.has(id))errors.push("source-index.md 来源 ID 重复："+id);
    ids.add(id);
    if(pathCol>=0){
      const value=(row.values[pathCol]||"").trim();
      if(value&&value!=="—"&&value!=="-"){
        const absolute=path.resolve(topicDir,value);
        if(!isWithin(topicDir,absolute)||!fs.existsSync(absolute))errors.push("来源 "+id+" 的本地路径无效或不存在："+value);
      }
    }
  }
  return{ids,groups:new Map()};
}

function reportRefs(markdown) {
  const result = extractFootnoteReferences(markdown);
  const defs = new Set([...result.definitions.keys()].filter(id => /^S\d{2,}$/.test(id)));
  const refs = new Set([...result.references].filter(id => /^S\d{2,}$/.test(id)));
  const duplicates = new Set([...result.duplicates].filter(id => /^S\d{2,}$/.test(id)));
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
  let strictLifecycle = false;
  if (runId) {
    const manifestPath = path.join(runRoot, "run.json");
    if (fs.existsSync(manifestPath)) {
      try { strictLifecycle = JSON.parse(fs.readFileSync(manifestPath, "utf8")).lifecycle_contract === LIFECYCLE_CONTRACT_VERSION; }
      catch { /* run.json 错误会在下方的运行清单校验中报告 */ }
    }
  }
  const reportPath = path.join(runRoot, "report.md");
  const indexPath = path.join(runRoot, "source-index.md");
  if (strictLifecycle && runId) validateGateReviewHistory(ctx, runId, runRoot, errors);
  const requiredFiles = strictLifecycle
    ? (["report","delivery"].includes(stage) ? ["report.md"] : [])
    : stage === "bootstrap" || stage === "intake" || stage === "plan"
      ? []
      : stage === "sources"
        ? ["source-index.md"]
        : stage === "analysis"
          ? ["source-index.md", "analysis.md", "claim-evidence-matrix.md", "insight-map.md"]
          : ["source-index.md", "report.md"];
  for (const relative of requiredFiles) {
    const absolute = path.join(runRoot, relative);
    if (!fs.existsSync(absolute)) {
      errors.push((relative === "report.md" ? "报告文件不存在：" : relative === "source-index.md" ? "来源索引不存在：" : "阶段产物不存在：") + path.relative(topicDir, absolute));
    }
  }

  let ids = new Set();
  let sameSourceGroups = new Map();
  if (fs.existsSync(indexPath) && stage !== "delivery") {
    const parsedIndex = strictLifecycle
      ? sourceIndexLight(fs.readFileSync(indexPath, "utf8"), errors, topicDir)
      : sourceIndex(fs.readFileSync(indexPath, "utf8"), errors, warnings, topicDir, { requireSameSourceGroup: runId && JSON.parse(fs.readFileSync(path.join(runRoot,"run.json"),"utf8")).lifecycle_contract === "2.3.0" });
    ids = parsedIndex.ids;
    sameSourceGroups = parsedIndex.groups;
  }
  if (fs.existsSync(reportPath) && requiredFiles.includes("report.md") && stage !== "delivery") {
    const r = reportRefs(fs.readFileSync(reportPath, "utf8"));
    for (const id of r.duplicates) errors.push("报告脚注重复定义：" + id);
    for (const id of r.refs) {
      if (!r.defs.has(id)) errors.push("报告引用缺少脚注定义：" + id);
      if (fs.existsSync(indexPath) && !ids.has(id)) errors.push("报告引用在来源索引中不存在：" + id);
    }
    for (const id of r.defs) {
      if (!r.refs.has(id)) warnings.push("报告脚注定义未被正文引用：" + id);
      if (fs.existsSync(indexPath) && !ids.has(id)) errors.push("报告脚注定义在来源索引中不存在：" + id);
    }
  }
  if (!strictLifecycle && requiredFiles.includes("source-index.md") && stage !== "delivery") for (const source of (ctx.evidence && ctx.evidence.important_sources) || []) {
    if (source.id && !ids.has(source.id)) errors.push("重要来源不在 source-index.md：" + source.id);
  }

  if (sameSourceGroups.size && stage !== "delivery" && !strictLifecycle) {
    const groupOf = sameSourceGroupMap(sameSourceGroups);
    const matrixPath = path.join(runRoot, "claim-evidence-matrix.md");
    if (fs.existsSync(matrixPath)) {
      for (const unit of claimEvidenceUnits(fs.readFileSync(matrixPath, "utf8"))) {
        checkSameSourceText({
          text: unit.text,
          label: "主张 " + unit.id + "（claim-evidence-matrix.md 第 " + (unit.line || "?") + " 行）",
          groupOf, errors, warnings, claimId: unit.id
        });
      }
    }
    const insightPath = path.join(runRoot, "insight-map.md");
    if (fs.existsSync(insightPath)) {
      for (const unit of insightUnits(fs.readFileSync(insightPath, "utf8"))) {
        checkSameSourceText({ text: unit.text, label: "洞察 " + unit.id + "（insight-map.md）", groupOf, errors, warnings });
      }
    }
    if (fs.existsSync(reportPath) && requiredFiles.includes("report.md")) {
      for (const unit of reportUnits(fs.readFileSync(reportPath, "utf8"))) {
        checkSameSourceText({ text: unit.text, label: "报告第 " + unit.line + " 行段落", groupOf, errors, warnings });
      }
    }
  }

  function checkPaths(items, label) {
    for (const [i, item] of (items || []).entries()) {
      if (!item || !item.path) continue;
      const abs = path.resolve(topicDir, item.path);
      if (!isWithin(repoRoot, abs)) errors.push(label + "[" + i + "] 路径越出仓库：" + item.path);
      else if (!fs.existsSync(abs)) errors.push(label + "[" + i + "] 文件不存在：" + item.path);
    }
  }
  if (!strictLifecycle && ["report", "delivery"].includes(stage)) checkPaths(ctx.research_plan && ctx.research_plan.deliverables, "research_plan.deliverables");
  checkPaths(ctx.artifacts && ctx.artifacts.working_files, "artifacts.working_files");
  if (stage === "delivery" && !strictLifecycle) checkPaths(ctx.artifacts && ctx.artifacts.final_outputs, "artifacts.final_outputs");

  for (const [i, gate] of ((ctx.execution && ctx.execution.gate_reviews) || []).entries()) {
    if (!GATE_DECISIONS.has(gate.decision)) errors.push("Gate 决策无效：" + gate.decision);
    if (gate.gate && !(strictLifecycle ? ["Plan Review","Final Review"].includes(gate.gate) : /^Gate [0-6]$/.test(gate.gate))) errors.push("审查阶段名称无效：" + gate.gate);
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
        if (stage === "delivery" && run.lifecycle_contract === LIFECYCLE_CONTRACT_VERSION && run.status !== "completed") errors.push(...validateDeliveryArtifacts({topicDir,runRoot,run,context:ctx}));
        const summary = ((ctx.execution && ctx.execution.runs) || []).find((v) => v.run_id === runId);
        if (!summary) errors.push("context.execution.runs 未登记运行：" + runId);
        else {
          if (summary.status !== run.status) errors.push("context 与 run.json 的 status 不一致：" + runId);
          if ((summary.completed_at || null) !== (run.completed_at || null)) errors.push("context 与 run.json 的 completed_at 不一致：" + runId);
          if (!strictLifecycle && (summary.last_checkpoint_at || null) !== ((run.execution || {}).last_checkpoint_at || null)) errors.push("context 与 run.json 的 last_checkpoint_at 不一致：" + runId);
        }
        const expectedRunPointer = stage === "delivery"
          ? (ctx.execution.latest_run_id || ctx.execution.active_run_id)
          : ctx.execution.active_run_id;
        if (requireActiveRun && expectedRunPointer !== runId) {
          errors.push((stage === "delivery" ? "context.execution.latest_run_id/active_run_id" : "context.execution.active_run_id") + " 不匹配：" + runId);
        }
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
  if (!isWithin(root, dir)) {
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
