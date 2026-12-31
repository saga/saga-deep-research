const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const crypto = require("node:crypto");
const { validateTopic, auditTopicRuns } = require("./check-topic-consistency");
const { validateReportAdvisorReview } = require("./lib/research-contract");
const { recordNoAiSlopReview } = require("./check-no-ai-slop");

function fixture() {
  const repoRoot = fs.mkdtempSync(path.join(os.tmpdir(), "topic-check-"));
  const topicDir = path.join(repoRoot, "topic");
  fs.mkdirSync(topicDir, { recursive: true });
  for (const relativeDir of ["raw/search-responses", "raw/sources", "raw/original", "derived", "evidence", "analysis", "runs"]) fs.mkdirSync(path.join(topicDir, relativeDir), { recursive: true });
  const rawContent = "<html>source</html>";
  fs.writeFileSync(path.join(topicDir, "raw.html"), rawContent);
  const rawBytes = Buffer.byteLength(rawContent, "utf8");
  const rawSha256 = crypto.createHash("sha256").update(rawContent, "utf8").digest("hex");
  fs.writeFileSync(path.join(topicDir, "source-index.md"), [
    "| ID | 标题 | 状态 | 原始内容路径 | 捕获元数据 | 归档状态 |",
    "|---|---|---|---|---|---|",
    "| S01 | 官方资料 | 已复核（页面） | raw.html | 2026-12-28；" + rawBytes + " B；sha256:" + rawSha256 + " | complete |"
  ].join("\n"));
  fs.writeFileSync(path.join(topicDir, "report.md"), "结论[^S01]。\n\n[^S01]: 官方资料 https://example.com\n");
  fs.writeFileSync(path.join(topicDir, "context.json"), JSON.stringify({
    schema_version: "1.0.0",
    status: "in_progress",
    constraints: {},
    research_plan: { deliverables: [{ path: "report.md" }, { path: "source-index.md" }] },
    evidence: { important_sources: [{ id: "S01" }] },
    artifacts: { working_files: [], final_outputs: [] },
    execution: { gate_reviews: [], runs: [], active_run_id: null }
  }));
  return { repoRoot, topicDir };
}

test("Report Advisor 必须在 Gate 5 前完成，按完成时间而非创建时间判断",()=>{
  const repoRoot=fs.mkdtempSync(path.join(os.tmpdir(),"advisor-order-"));
  const topicDir=path.join(repoRoot,"topic"),runRoot=path.join(topicDir,"runs","run-a");
  fs.mkdirSync(runRoot,{recursive:true});
  const reportFile=path.join(runRoot,"report.md");
  fs.writeFileSync(reportFile,"# 报告\n");
  const reportHash=require("node:crypto").createHash("sha256").update(fs.readFileSync(reportFile)).digest("hex");
  const advisorFile=path.join(runRoot,"report-advisor-review.json");
  const run={run_id:"run-a",lifecycle_contract:"2.1.0",outputs:[{type:"report-advisor-review",path:"runs/run-a/report-advisor-review.json"}]};
  const context={execution:{gate_reviews:[{gate:"Gate 5",run_id:"run-a",reviewed_at:"2026-12-30T10:01:00.000Z"}]}};
  const advisor={status:"skipped",execution_policy:"preferred",model_call_attempted:false,reason:"测试环境没有配置独立 Advisor",report_sha256:reportHash,input_manifest:[{path:"runs/run-a/report.md",bytes:fs.statSync(reportFile).size,sha256:reportHash,role:"report"}],created_at:"2026-12-30T10:00:00.000Z",completed_at:"2026-12-30T10:02:00.000Z"};
  fs.writeFileSync(advisorFile,JSON.stringify(advisor));
  fs.writeFileSync(path.join(runRoot,"research-journal.md"),"## 2026-12-30T09:59:00.000Z\n- 类型：report\n- 摘要：报告检查完成\n");
  fs.writeFileSync(path.join(runRoot,"execution-events.jsonl"),JSON.stringify({event_type:"model_task",task_type:"report-advisor",status:"skipped",model_call_attempted:false,report_sha256:reportHash,output_ref:"runs/run-a/report-advisor-review.json",completed_at:advisor.completed_at})+"\n");
  let errors=validateReportAdvisorReview({topicDir,runRoot,run,context});
  assert.ok(errors.some(message=>message.includes("必须在 Gate 5 审查前")));
  advisor.completed_at="2026-12-30T10:00:30.000Z";
  fs.writeFileSync(advisorFile,JSON.stringify(advisor));
  fs.writeFileSync(path.join(runRoot,"execution-events.jsonl"),JSON.stringify({
    event_type:"model_task",task_type:"report-advisor",status:"skipped",model_call_attempted:false,
    report_sha256:reportHash,output_ref:"runs/run-a/report-advisor-review.json",
    completed_at:advisor.completed_at
  })+"\n");
  errors=validateReportAdvisorReview({topicDir,runRoot,run,context});
  assert.deepEqual(errors,[]);
  fs.rmSync(repoRoot,{recursive:true,force:true});
});

test("来源原始文件字节数和 SHA-256 与捕获元数据不一致时失败", () => {
  const d = fixture();
  const rawPath = path.join(d.topicDir, "raw.html");
  fs.writeFileSync(rawPath, "<html>tampered!!</html>");
  const result = validateTopic(d);
  assert.ok(result.errors.some(message => message.includes("SHA-256 与捕获元数据不一致")));
  fs.rmSync(d.repoRoot, { recursive: true, force: true });
});

test("有效主题通过交叉文件检查", () => {
  const d = fixture();
  assert.deepEqual(validateTopic(d).errors, []);
  fs.rmSync(d.repoRoot, { recursive: true, force: true });
});

test("进行中的严格运行尚未交接时不要求 handoff checkpoint", () => {
  const d = fixture();
  const runId = "run-active";
  const runRoot = path.join(d.topicDir, "runs", runId);
  fs.mkdirSync(runRoot, { recursive: true });
  const checkpointTypes = ["plan", "search", "source", "analysis", "report"];
  const checkpointTimes = [
    "2026-12-31T05:00:00.000Z",
    "2026-12-31T05:10:00.000Z",
    "2026-12-31T05:20:00.000Z",
    "2026-12-31T06:00:00.000Z",
    "2026-12-31T07:00:00.000Z"
  ];
  const checkpointFiles = [
    "research-plan.md", "search.md", "source-index.md", "analysis.md", "report.md"
  ];
  for (const file of checkpointFiles) fs.writeFileSync(path.join(runRoot, file), "已落盘的阶段产物");
  const journal = checkpointTypes.map((type, index) => [
    "## " + checkpointTimes[index],
    "- 类型：" + type,
    "- 摘要：" + type + " 阶段完成",
    "- 文件：runs/" + runId + "/" + checkpointFiles[index]
  ].join("\n")).join("\n\n") + "\n";
  fs.writeFileSync(path.join(runRoot, "research-journal.md"), journal);

  const lastCheckpointAt = checkpointTimes[checkpointTimes.length - 1];
  const run = {
    schema_version: "1.0.0",
    lifecycle_contract: "2.1.0",
    run_id: runId,
    status: "in_progress",
    started_at: checkpointTimes[0],
    completed_at: null,
    outputs: [],
    execution: {
      checkpoint_count: checkpointTypes.length,
      last_checkpoint_at: lastCheckpointAt,
      last_checkpoint_type: "report",
      last_checkpoint_summary: "report 阶段完成",
      persistence: { status: "active" }
    }
  };
  fs.writeFileSync(path.join(runRoot, "run.json"), JSON.stringify(run, null, 2));
  const contextPath = path.join(d.topicDir, "context.json");
  const context = JSON.parse(fs.readFileSync(contextPath, "utf8"));
  context.status = "in_progress";
  context.execution.active_run_id = runId;
  context.execution.runs = [{
    run_id: runId,
    status: run.status,
    started_at: run.started_at,
    completed_at: null,
    last_checkpoint_at: lastCheckpointAt,
    checkpoint_count: checkpointTypes.length
  }];
  context.handoff = {
    current_run_id: runId,
    current_run_status: "in_progress",
    current_summary: null,
    next_actions: [],
    open_questions: []
  };
  fs.writeFileSync(contextPath, JSON.stringify(context, null, 2));

  const result = auditTopicRuns(d);
  assert.equal(result.errors.some(error => error.includes("缺少 handoff checkpoint")), false, JSON.stringify(result.errors));
  assert.deepEqual(result.errors, []);
  fs.rmSync(d.repoRoot, { recursive: true, force: true });
});


test("分析阶段检查不要求报告提前存在", () => {
  const d = fixture();
  fs.rmSync(path.join(d.topicDir, "report.md"));
  for (const name of ["analysis.md", "claim-evidence-matrix.md", "insight-map.md", "report-brief.md"]) {
    fs.writeFileSync(path.join(d.topicDir, name), "已落盘的阶段分析");
  }
  const result = validateTopic({ ...d, stage: "analysis" });
  assert.deepEqual(result.errors, []);
  fs.rmSync(d.repoRoot, { recursive: true, force: true });
});

test("运行清单与 context 中的状态不一致时审计失败", () => {
  const d = fixture();
  const runRoot = path.join(d.topicDir, "runs", "run-a");
  fs.mkdirSync(runRoot, { recursive: true });
  fs.writeFileSync(path.join(runRoot, "run.json"), JSON.stringify({
    lifecycle_contract: "2.1.0",
    run_id: "run-a", status: "completed", started_at: "2026-12-30T09:00:00.000Z",
    completed_at: "2026-12-30T11:00:00.000Z", execution: {}
  }));
  const contextPath = path.join(d.topicDir, "context.json");
  const context = JSON.parse(fs.readFileSync(contextPath, "utf8"));
  context.execution.active_run_id = "run-a";
  context.execution.runs = [{ run_id: "run-a", status: "planned", started_at: "2026-12-30T09:00:00.000Z" }];
  fs.writeFileSync(contextPath, JSON.stringify(context));
  const result = auditTopicRuns(d);
  assert.ok(result.errors.some((message) => message.includes("运行状态不同步")));
  fs.rmSync(d.repoRoot, { recursive: true, force: true });
});

test("旧运行的历史产物缺失与清单字段不一致降级为 warning", () => {
  const d = fixture();
  const runId = "legacy-run";
  const runRoot = path.join(d.topicDir, "runs", runId);
  fs.mkdirSync(runRoot, { recursive: true });
  fs.writeFileSync(path.join(runRoot, "run.json"), JSON.stringify({
    run_id: runId,
    status: "completed",
    started_at: "2026-12-29T08:00:00.000Z",
    completed_at: "2026-12-29T09:00:00.000Z",
    execution: {
      checkpoint_count: 3,
      last_checkpoint_at: "2026-12-29T10:00:00.000Z"
    },
    outputs: [{ type: "analysis", path: "runs/legacy-run/analysis.md" }]
  }));
  fs.writeFileSync(path.join(runRoot, "research-journal.md"), [
    "## 2026-12-29T08:30:00.000Z",
    "- 类型：analysis",
    "- 摘要：历史分析记录",
    "- 文件：runs/legacy-run/analysis.md",
    ""
  ].join("\n"));
  const contextPath = path.join(d.topicDir, "context.json");
  const context = JSON.parse(fs.readFileSync(contextPath, "utf8"));
  context.status = "completed";
  context.execution.active_run_id = runId;
  context.execution.runs = [{
    run_id: runId,
    status: "completed",
    completed_at: "2026-12-29T09:30:00.000Z",
    last_checkpoint_at: "2026-12-29T08:30:00.000Z",
    checkpoint_count: 1,
    outputs: []
  }];
  fs.writeFileSync(contextPath, JSON.stringify(context));

  const result = auditTopicRuns(d);
  assert.deepEqual(result.errors, []);
  assert.ok(result.warnings.some((message) => message.includes("outputs 不同步")));
  assert.ok(result.warnings.some((message) => message.includes("checkpoint_count")));
  assert.ok(result.warnings.some((message) => message.includes("checkpoint 登记的文件不存在")));
  assert.ok(result.warnings.some((message) => message.includes("completed_at 早于最后一个 checkpoint")));
  fs.rmSync(d.repoRoot, { recursive: true, force: true });
});

test("新完成契约检查 Gate、归档、checkpoint 和完成时间", () => {
  const d = fixture();
  const runId = "run-strict";
  const runRoot = path.join(d.topicDir, "runs", runId);
  fs.mkdirSync(runRoot, { recursive: true });
  const write = (relative, content) => {
    const file = path.join(d.topicDir, relative);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, content);
  };
  write("runs/run-strict/research-plan.md", "研究计划");
  write("raw/search-responses/search.md", "完整搜索响应");
  write("raw/sources/source.html", "<html>原始来源</html>");
  write("runs/run-strict/source-index.md", [
    "| ID | 标题 | 状态 | 原始内容路径 | 捕获元数据 | 归档状态 | 内容表示 | 派生内容路径 |",
    "|---|---|---|---|---|---|---|---|",
    "| S01 | 来源 | 已获取 | raw/sources/source.html | HTTP 原始响应 | complete | http_raw_bytes | — |"
  ].join("\n"));
  write("runs/run-strict/analysis.md", "分析");
  write("runs/run-strict/claim-evidence-matrix.md", "证据矩阵");
  write("runs/run-strict/insight-map.md", "| ID | 洞察 |\n|---|---|\n| I01 | 洞察一 |\n| I02 | 洞察二 |\n| I03 | 洞察三 |");
  write("runs/run-strict/report-brief.md", "读者：研究负责人；用途：决策支持。");
  write("runs/run-strict/report.md", "# 最终报告\n\n结论来自已归档证据。");
  const reportPath = path.join(runRoot, "report.md");
  const report = fs.readFileSync(reportPath);
  const reportHash = require("node:crypto").createHash("sha256").update(report).digest("hex");
  const reviewPath = path.join(runRoot, "no-ai-slop-review.json");
  recordNoAiSlopReview({ reportPath, recordPath: reviewPath });

  const journalEntries = [
    ["2026-12-30T08:30:00.000Z", "plan", "runs/run-strict/research-plan.md"],
    ["2026-12-30T08:45:00.000Z", "search", "raw/search-responses/search.md"],
    ["2026-12-30T09:00:00.000Z", "source", "runs/run-strict/source-index.md"],
    ["2026-12-30T09:30:00.000Z", "analysis", "runs/run-strict/analysis.md、runs/run-strict/claim-evidence-matrix.md、runs/run-strict/insight-map.md、runs/run-strict/report-brief.md"],
    ["2026-12-30T10:00:00.000Z", "report", "runs/run-strict/report.md、runs/run-strict/no-ai-slop-review.json"],
    ["2026-12-30T10:20:00.000Z", "handoff", "context.json"]
  ];
  const journal = journalEntries.map(([at, type, file]) => [
    "## " + at, "- 类型：" + type, "- 摘要：" + type + " 已落盘", "- 文件：" + file, ""
  ].join("\n")).join("\n");
  fs.writeFileSync(path.join(runRoot, "research-journal.md"), journal);
  const completedAt = "2026-12-30T10:30:00.000Z";
  const lastCheckpointAt = journalEntries[journalEntries.length - 1][0];
  const outputs = [
    { type: "report", path: "runs/run-strict/report.md" },
    { type: "source-index", path: "runs/run-strict/source-index.md" },
    { type: "analysis", path: "runs/run-strict/analysis.md" },
    { type: "claim-evidence-matrix", path: "runs/run-strict/claim-evidence-matrix.md" },
    { type: "insight-map", path: "runs/run-strict/insight-map.md" },
    { type: "report-brief", path: "runs/run-strict/report-brief.md" },
    { type: "no-ai-slop-review", path: "runs/run-strict/no-ai-slop-review.json" },
    { type: "report-advisor-review", path: "runs/run-strict/report-advisor-review.json" },
    { type: "research-design-advisor-review", path: "runs/run-strict/research-design-advisor-review.json" }
  ];
  const run = {
    lifecycle_contract: "2.1.0",
    run_id: runId,
    status: "completed",
    started_at: "2026-12-30T08:00:00.000Z",
    completed_at: completedAt,
    execution: {
      checkpoint_count: journalEntries.length,
      last_checkpoint_at: lastCheckpointAt,
      actual_execution: "单 Agent 执行",
      model_tiers_note: "测试未调用模型",
      persistence: { status: "completed" }
    },
    archive_audit: { status: "captured", note: "来源捕获状态已逐项核对" },
    outputs
  };
  fs.writeFileSync(path.join(runRoot, "run.json"), JSON.stringify(run));
  const advisorCompletedAt = "2026-12-30T10:00:30.000Z";
  fs.writeFileSync(path.join(runRoot, "report-advisor-review.json"), JSON.stringify({status:"skipped",execution_policy:"preferred",model_call_attempted:false,report_sha256:reportHash,input_manifest:[
  {path:"runs/run-strict/report.md",bytes:fs.statSync(reportPath).size,sha256:reportHash,role:"report"},
  ...["analysis.md","insight-map.md","claim-evidence-matrix.md","report-brief.md"].map(name=>{
    const file=path.join(runRoot,name),bytes=fs.readFileSync(file);
    return {path:"runs/run-strict/"+name,bytes:bytes.length,sha256:require("node:crypto").createHash("sha256").update(bytes).digest("hex"),role:"supporting_context"};
  })
 ],created_at:"2026-12-30T10:00:00.000Z",completed_at:advisorCompletedAt,reason:"测试记录：preferred 策略下明确跳过"}));
  fs.writeFileSync(path.join(runRoot, "execution-events.jsonl"), JSON.stringify({event_type:"model_task",task_type:"report-advisor",status:"skipped",model_call_attempted:false,report_sha256:reportHash,output_ref:"runs/run-strict/report-advisor-review.json",completed_at:advisorCompletedAt}) + "\n");
  const contextPath = path.join(d.topicDir, "context.json");
  const context = JSON.parse(fs.readFileSync(contextPath, "utf8"));
  context.status = "completed";
  context.artifacts.final_outputs = [{ type: "report", path: "runs/run-strict/report.md" }];
  context.handoff = {
    current_summary: "研究和报告已完成。",
    current_run_id: runId,
    current_run_status: "completed",
    next_actions: [],
    open_questions: []
  };
  context.execution.active_run_id = runId;
  context.execution.runs = [{
    run_id: runId, status: "completed", started_at: run.started_at,
    completed_at: completedAt, last_checkpoint_at: lastCheckpointAt,
    checkpoint_count: journalEntries.length, outputs
  }];
  const gateTimes = [
    "2026-12-30T08:31:00.000Z",
    "2026-12-30T08:32:00.000Z",
    "2026-12-30T09:01:00.000Z",
    "2026-12-30T09:02:00.000Z",
    "2026-12-30T09:31:00.000Z",
    "2026-12-30T10:01:00.000Z",
    "2026-12-30T10:10:00.000Z"
  ];
  context.execution.gate_reviews = ["Gate 0", "Gate 1", "Gate 2", "Gate 3", "Gate 4", "Gate 5", "Gate 6"].map((gate, i) => ({
    gate,
    run_id: runId,
    decision: "PASS",
    reviewed_at: gateTimes[i],
    ...(gate === "Gate 5" ? { reviewed_report_sha256: reportHash } : {})
  }));
  fs.writeFileSync(contextPath, JSON.stringify(context));

  const designReviewPath = "runs/run-strict/research-design-advisor-review.json";
  const planFile = path.join(runRoot, "research-plan.md");
  const planHash = require("node:crypto").createHash("sha256").update(fs.readFileSync(planFile)).digest("hex");
  const designCompletedAt = "2026-12-30T08:25:00.000Z";
  const { designContextSha256 } = require("./research-design-advisor");
  const designContextHash = designContextSha256(JSON.parse(fs.readFileSync(contextPath, "utf8")));
  fs.writeFileSync(path.join(d.topicDir, designReviewPath), JSON.stringify({
    schema_version: "1.0.0",
    status: "skipped",
    execution_policy: "preferred",
    model_call_attempted: false,
    reason: "测试环境没有配置 Research Design Advisor",
    plan_file: "runs/run-strict/research-plan.md",
    plan_sha256: planHash,
    context_file: "context.json",
    design_context_sha256: designContextHash,
    created_at: "2026-12-30T08:24:00.000Z",
    started_at: "2026-12-30T08:24:00.000Z",
    completed_at: designCompletedAt
  }));
  fs.appendFileSync(path.join(runRoot, "execution-events.jsonl"), JSON.stringify({
    event_type: "model_task",
    task_type: "research-design-advisor",
    task_id: "research-design-advisor",
    status: "skipped",
    model_call_attempted: false,
    execution_policy: "preferred",
    input_ref: "runs/run-strict/research-plan.md",
    input_sha256: planHash,
    output_ref: designReviewPath,
    completed_at: designCompletedAt
  }) + "\n");

  let result = auditTopicRuns(d);
  assert.deepEqual(result.errors, []);
  assert.deepEqual(result.warnings, []);

  const advisorReviewFile = path.join(runRoot, "report-advisor-review.json");
  const advisorReview = JSON.parse(fs.readFileSync(advisorReviewFile, "utf8"));
  const completeManifest = advisorReview.input_manifest;
  advisorReview.input_manifest = completeManifest.filter(item => item.path !== "runs/run-strict/analysis.md");
  fs.writeFileSync(advisorReviewFile, JSON.stringify(advisorReview));
  const missingInputResult = auditTopicRuns(d);
  const directRun = JSON.parse(fs.readFileSync(path.join(runRoot, "run.json"), "utf8"));
  const directContext = JSON.parse(fs.readFileSync(contextPath, "utf8"));
  const directReviewErrors = require("./lib/research-contract").validateReportAdvisorReview({
    topicDir: d.topicDir, runRoot, run: directRun, context: directContext
  });
  assert.ok(directReviewErrors.some(message => message.includes("漏掉当前可用的辅助研究材料")),
    "直接 Advisor 审阅校验未发现遗漏：" + JSON.stringify(directReviewErrors));
  assert.ok(missingInputResult.errors.some(message => message.includes("漏掉当前可用的辅助研究材料")),
    "topic audit 未保留 Advisor 审阅校验错误：" + JSON.stringify(missingInputResult.errors));
  advisorReview.input_manifest = completeManifest;
  fs.writeFileSync(advisorReviewFile, JSON.stringify(advisorReview));
  result = auditTopicRuns(d);
  assert.deepEqual(result.errors, []);

  run.completed_at = "2026-12-30T09:00:00.000Z";
  fs.writeFileSync(path.join(runRoot, "run.json"), JSON.stringify(run));
  context.execution.runs[0].completed_at = run.completed_at;
  fs.writeFileSync(contextPath, JSON.stringify(context));
  result = auditTopicRuns(d);
  assert.ok(result.errors.some((message) => message.includes("completed_at 早于最后一个 checkpoint")));
  fs.rmSync(d.repoRoot, { recursive: true, force: true });
});

test("报告引用不存在的来源时失败", () => {
  const d = fixture();
  fs.writeFileSync(path.join(d.topicDir, "report.md"), "结论[^S99]。\n");
  assert.ok(validateTopic(d).errors.some((v) => v.includes("S99")));
  fs.rmSync(d.repoRoot, { recursive: true, force: true });
});

test("重复来源 ID 和非法状态时失败", () => {
  const d = fixture();
  fs.writeFileSync(path.join(d.topicDir, "source-index.md"), [
    "| ID | 标题 | 状态 | 原始内容路径 | 捕获元数据 | 归档状态 |",
    "|---|---|---|---|---|---|",
    "| S01 | A | 错误状态 | — | 旧归档 | missing_legacy |",
    "| S01 | B | 已复核 | — | 旧归档 | missing_legacy |"
  ].join("\n"));
  const r = validateTopic(d);
  assert.ok(r.errors.some((v) => v.includes("重复")));
  assert.ok(r.errors.some((v) => v.includes("来源状态无效")));
  fs.rmSync(d.repoRoot, { recursive: true, force: true });
});

test("历史缺档作为警告，不伪造完整归档", () => {
  const d = fixture();
  fs.writeFileSync(path.join(d.topicDir, "source-index.md"), [
    "| ID | 标题 | 状态 | 原始内容路径 | 捕获元数据 | 归档状态 |",
    "|---|---|---|---|---|---|",
    "| S01 | 官方资料 | 已复核（页面） | — | 历史捕获未入库 | missing_legacy |"
  ].join("\n"));
  const r = validateTopic(d);
  assert.deepEqual(r.errors, []);
  assert.equal(r.missingLegacyCount, 1);
  assert.ok(r.warnings.some((v) => v.includes("S01")));
  fs.rmSync(d.repoRoot, { recursive: true, force: true });
});

test("归档为 complete 但原始内容文件不存在时失败", () => {
  const d = fixture();
  fs.writeFileSync(path.join(d.topicDir, "source-index.md"), [
    "| ID | 标题 | 状态 | 原始内容路径 | 捕获元数据 | 归档状态 |",
    "|---|---|---|---|---|---|",
    "| S01 | 官方资料 | 已复核 | absent.html | capture | complete |"
  ].join("\n"));
  const r = validateTopic(d);
  assert.ok(r.errors.some((v) => v.includes("原始内容文件不存在")));
  fs.rmSync(d.repoRoot, { recursive: true, force: true });
});


test("必需研究子目录缺失时一致性 Gate 失败", () => {
  const d = fixture();
  fs.rmSync(path.join(d.topicDir, "raw", "sources"), { recursive: true, force: true });
  const r = validateTopic(d);
  assert.ok(r.errors.some((v) => v.includes("必需子目录：raw/sources")));
  fs.rmSync(d.repoRoot, { recursive: true, force: true });
});


test("来源表示标明为模型转写时不得登记到 raw/，partial 原始响应仍可位于 raw/",()=>{
 const d=fixture();
 fs.writeFileSync(path.join(d.topicDir,"raw","search-responses","transcript.md"),"模型转写");
 fs.writeFileSync(path.join(d.topicDir,"raw","sources","partial.html"),"<html>partial</html>");
 fs.writeFileSync(path.join(d.topicDir,"derived","transcript.md"),"模型转写");
 fs.writeFileSync(path.join(d.topicDir,"source-index.md"),[
  "| ID | 标题 | 状态 | 原始内容路径 | 捕获元数据 | 归档状态 | 内容表示 | 派生内容路径 |",
  "|---|---|---|---|---|---|---|---|",
  "| S01 | 转写记录 | 已收集 | raw/search-responses/transcript.md | 模型转写 | partial | model_transcription | derived/transcript.md |",
  "| S02 | 部分原始响应 | 已获取 | raw/sources/partial.html | HTTP 原始响应字节 | partial | http_raw_bytes | — |"
 ].join("\n"));
 const result=validateTopic(d);
 assert.ok(result.errors.some(x=>x.includes("S01")&&x.includes("raw/")));
 assert.ok(!result.errors.some(x=>x.includes("S02")&&x.includes("raw/")));
 fs.rmSync(d.topicDir,{recursive:true,force:true});
});


test("尚未获取的候选来源不要求填写内容表示或派生路径",()=>{
 const d=fixture();
 fs.writeFileSync(path.join(d.topicDir,"source-index.md"),[
  "| ID | 标题 | 状态 | 原始内容路径 | 捕获元数据 | 归档状态 | 内容表示 | 派生内容路径 |",
  "|---|---|---|---|---|---|---|---|",
  "| S01 | 官方资料 | 已复核 | raw.html | 原始 HTML | complete | http_raw_bytes | — |",
  "| S02 | 候选页面 | 候选 | — | 尚未访问 | not_captured | — | — |"
 ].join("\n"));
 const result=validateTopic(d);
 assert.deepEqual(result.errors,[]);
 fs.rmSync(d.repoRoot,{recursive:true,force:true});
});


test("宿主未提供原始搜索响应时允许 model_transcription 仅登记到 derived/",()=>{
 const d=fixture();
 fs.writeFileSync(path.join(d.topicDir,"derived","search-transcript.md"),"模型转写的查询结果");
 fs.writeFileSync(path.join(d.topicDir,"source-index.md"),[
  "| ID | 标题 | 状态 | 原始内容路径 | 捕获元数据 | 归档状态 | 内容表示 | 派生内容路径 |",
  "|---|---|---|---|---|---|---|---|",
  "| S01 | 搜索转写记录 | 已收集 | — | 模型转写；非逐字节原始返回 | not_captured | model_transcription | derived/search-transcript.md |"
 ].join("\n"));
 const result=validateTopic(d);
 assert.deepEqual(result.errors,[]);
 fs.rmSync(d.repoRoot,{recursive:true,force:true});
});
