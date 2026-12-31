const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),os=require("node:os"),path=require("node:path");
const{REQUIRED_DIRECTORIES,assertSupportedNode,initResearchWorkdir,gateResearchStage,verifyAllTopics,initResearchRun,initializeSmartRuntimeForRun,recordCheckpoint,main}=require("./research-workdir");
const{recordNoAiSlopReview,SEMANTIC_REVIEW_CRITERIA}=require("./check-no-ai-slop");
function fixture(){const repoRoot=fs.mkdtempSync(path.join(os.tmpdir(),"research-workdir-"));fs.mkdirSync(path.join(repoRoot,".scripts","lib"),{recursive:true});for(const name of ["check-topic-consistency.js","check-report-quality.js","check-no-ai-slop.js"])fs.copyFileSync(path.join(__dirname,name),path.join(repoRoot,".scripts",name));fs.cpSync(path.join(__dirname,"lib"),path.join(repoRoot,".scripts","lib"),{recursive:true});return{repoRoot,workdir:"topics/test-topic",topicDir:path.join(repoRoot,"topics","test-topic")};}
function cleanup(root){fs.rmSync(root,{recursive:true,force:true});}
test("研究运行拒绝低于项目要求的 Node.js 版本",()=>{
 assert.doesNotThrow(()=>assertSupportedNode("26.12.1"));
 assert.doesNotThrow(()=>assertSupportedNode("27.0.0"));
 assert.throws(()=>assertSupportedNode("26.12.0"),/要求 Node.js >=26.12.1/);
 assert.throws(()=>assertSupportedNode("22.23.4"),/要求 Node.js >=26.12.1/);
});
test("首次初始化先创建 context.json，再建立全部标准子目录",()=>{const f=fixture(),r=initResearchWorkdir({repoRoot:f.repoRoot,workdir:f.workdir,title:"测试主题",question:"测试问题？"});assert.deepEqual(r.errors,[]);assert.equal(r.passed,true);const c=JSON.parse(fs.readFileSync(path.join(f.topicDir,"context.json"),"utf8"));assert.equal(c.context_id,"test-topic");assert.equal(c.topic.slug,"test-topic");assert.equal(c.topic.title,"测试主题");assert.equal(c.topic.question,"测试问题？");for(const d of REQUIRED_DIRECTORIES){assert.ok(fs.statSync(path.join(f.topicDir,d)).isDirectory());assert.ok(fs.existsSync(path.join(f.topicDir,d,".gitkeep")));}cleanup(f.repoRoot);});
test("初始化可重复执行，但不会覆盖已有 context 内容",()=>{const f=fixture();initResearchWorkdir({repoRoot:f.repoRoot,workdir:f.workdir});const p=path.join(f.topicDir,"context.json"),c=JSON.parse(fs.readFileSync(p,"utf8"));c.topic.title="已填写的主题";fs.writeFileSync(p,JSON.stringify(c));fs.rmSync(path.join(f.topicDir,"evidence"),{recursive:true});initResearchWorkdir({repoRoot:f.repoRoot,workdir:f.workdir});assert.equal(JSON.parse(fs.readFileSync(p,"utf8")).topic.title,"已填写的主题");assert.ok(fs.existsSync(path.join(f.topicDir,"evidence",".gitkeep")));cleanup(f.repoRoot);});
test("已有其他文件但没有 context.json 时拒绝事后补建",()=>{const f=fixture();fs.mkdirSync(f.topicDir,{recursive:true});fs.writeFileSync(path.join(f.topicDir,"report.md"),"先写的报告");assert.throws(()=>initResearchWorkdir({repoRoot:f.repoRoot,workdir:f.workdir}),/缺少 context.json/);assert.ok(!fs.existsSync(path.join(f.topicDir,"context.json")));cleanup(f.repoRoot);});
test("路径越界不能初始化",()=>{const f=fixture();assert.throws(()=>initResearchWorkdir({repoRoot:f.repoRoot,workdir:"../outside"}),/仓库内部/);cleanup(f.repoRoot);});
test("intake Gate 拒绝未填写的模板占位内容",()=>{const f=fixture();initResearchWorkdir({repoRoot:f.repoRoot,workdir:f.workdir});let r=gateResearchStage({repoRoot:f.repoRoot,workdir:f.workdir,stage:"intake"});assert.equal(r.passed,false);assert.ok(r.errors.some(x=>x.includes("topic.question")));const p=path.join(f.topicDir,"context.json"),c=JSON.parse(fs.readFileSync(p,"utf8"));c.topic.title="研究标题";c.topic.question="需要回答的核心问题？";c.topic.decision_or_use="用于实际方案设计。";fs.writeFileSync(p,JSON.stringify(c));r=gateResearchStage({repoRoot:f.repoRoot,workdir:f.workdir,stage:"intake"});assert.equal(r.passed,true);cleanup(f.repoRoot);});
test("plan Gate 要求先保存计划，再由 Gate 0、Gate 1 放行",()=>{const f=fixture();initResearchWorkdir({repoRoot:f.repoRoot,workdir:f.workdir});const p=path.join(f.topicDir,"context.json"),c=JSON.parse(fs.readFileSync(p,"utf8"));c.topic.title="研究标题";c.topic.question="核心问题？";c.topic.decision_or_use="用于决策。";c.research_plan={questions:["Q1"],directions:[{id:"d1"}],success_criteria:["能回答 Q1"],deliverables:[{type:"report",path:"runs/test-run/report.md"}]};fs.writeFileSync(p,JSON.stringify(c));initResearchRun({repoRoot:f.repoRoot,workdir:f.workdir,runId:"test-run"});let r=gateResearchStage({repoRoot:f.repoRoot,workdir:f.workdir,stage:"plan",runId:"test-run"});assert.equal(r.passed,false);const plan=path.join(f.topicDir,"runs","test-run","research-plan.md");fs.writeFileSync(plan,"研究问题、方向和成功标准");recordCheckpoint({repoRoot:f.repoRoot,workdir:f.workdir,runId:"test-run",type:"plan",summary:"研究计划已落盘",paths:["runs/test-run/research-plan.md"],now:new Date("2026-12-28T09:00:00.000Z")});
const planSha=require("node:crypto").createHash("sha256").update(fs.readFileSync(plan)).digest("hex");
const reviewPath="runs/test-run/research-design-advisor-review.json";
fs.writeFileSync(path.join(f.topicDir,reviewPath),JSON.stringify({
 schema_version:"1.0.0",status:"skipped",execution_policy:"preferred",model_call_attempted:false,reason:"测试环境未配置外部 Advisor",
 plan_file:"runs/test-run/research-plan.md",plan_sha256:planSha,
 design_context_sha256:require("./research-design-advisor").designContextSha256(c),
 created_at:"2026-12-28T09:00:10.000Z",started_at:"2026-12-28T09:00:10.000Z",completed_at:"2026-12-28T09:00:30.000Z"
}));
const runFile=path.join(f.topicDir,"runs","test-run","run.json"),run=JSON.parse(fs.readFileSync(runFile,"utf8"));
run.outputs.push({type:"research-design-advisor-review",path:reviewPath});fs.writeFileSync(runFile,JSON.stringify(run));
fs.appendFileSync(path.join(f.topicDir,"runs","test-run","execution-events.jsonl"),JSON.stringify({
 event_type:"model_task",task_type:"research-design-advisor",task_id:"research-design-advisor",
 status:"skipped",model_call_attempted:false,execution_policy:"preferred",input_ref:"runs/test-run/research-plan.md",
 input_sha256:planSha,output_ref:reviewPath,completed_at:"2026-12-28T09:00:30.000Z"
})+"\n");
c.execution.gate_reviews=[{gate:"Gate 0",run_id:"test-run",decision:"PASS",reviewed_at:"2026-12-28T09:01:00.000Z"},{gate:"Gate 1",run_id:"test-run",decision:"PASS_WITH_ACTIONS",reviewed_at:"2026-12-28T09:02:00.000Z"}];fs.writeFileSync(p,JSON.stringify(c));r=gateResearchStage({repoRoot:f.repoRoot,workdir:f.workdir,stage:"plan",runId:"test-run"});assert.equal(r.passed,true,JSON.stringify(r.errors));cleanup(f.repoRoot);});
test("completed run 不能通过 run:init 重新激活",()=>{
 const f=fixture();initResearchWorkdir({repoRoot:f.repoRoot,workdir:f.workdir});
 initResearchRun({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-finished"});
 const file=path.join(f.topicDir,"runs","run-finished","run.json");
 const run=JSON.parse(fs.readFileSync(file,"utf8"));run.status="completed";run.completed_at="2026-12-31T00:00:00.000Z";
 fs.writeFileSync(file,JSON.stringify(run));
 assert.throws(()=>initResearchRun({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-finished"}),/completed 运行不可通过 run:init/);
 cleanup(f.repoRoot);
});
test("run:init 创建运行清单、研究日志和执行事件文件",()=>{const f=fixture();initResearchWorkdir({repoRoot:f.repoRoot,workdir:f.workdir});const r=initResearchRun({repoRoot:f.repoRoot,workdir:f.workdir,runId:"2026-12-28-test"});assert.equal(r.passed,true);const root=path.join(f.topicDir,"runs","2026-12-28-test");assert.deepEqual(fs.readdirSync(root),["claim-evidence-matrix.md","decision-log.md","execution-events.jsonl","insight-map.md","research-journal.md","run.json"]);const run=JSON.parse(fs.readFileSync(path.join(root,"run.json"),"utf8"));assert.equal(run.run_id,"2026-12-28-test");assert.equal(run.status,"planned");const c=JSON.parse(fs.readFileSync(path.join(f.topicDir,"context.json"),"utf8"));assert.equal(c.execution.active_run_id,"2026-12-28-test");assert.equal(c.execution.runs.length,1);assert.equal(c.status,"in_progress");cleanup(f.repoRoot);});
test("research:run:init CLI 自动调用 Smart Function 启动检测",async()=>{
 const f=fixture();initResearchWorkdir({repoRoot:f.repoRoot,workdir:f.workdir});
 const calls=[];
 await main(["run:init",f.workdir,"--run","run-cli-preflight"],{
  repoRoot:f.repoRoot,
  env:{SMART_FUNC_ENABLED:"true",SMART_FUNC_PROVIDER:"auto",SMART_FUNC_PROVIDER_ORDER:"workbuddy,copilot",SMART_FUNC_PROFILE_PATH:path.join(f.repoRoot,"global-profile.json")},
  smartFuncImpl:async request=>{calls.push(request.provider);return{status:"ready",provider:request.provider};}
 });
 assert.deepEqual(calls,["workbuddy"]);
 assert.ok(fs.existsSync(path.join(f.topicDir,"runs","run-cli-preflight","smart-function-preflight.json")));
 const run=JSON.parse(fs.readFileSync(path.join(f.topicDir,"runs","run-cli-preflight","run.json"),"utf8"));
 assert.ok(run.outputs.some(item=>item.type==="smart-function-preflight"));
 cleanup(f.repoRoot);
});

test("run:init 启动检测写入本轮能力记录、输出清单和 execution events，并复用未过期记录",async()=>{
 const f=fixture();initResearchWorkdir({repoRoot:f.repoRoot,workdir:f.workdir});initResearchRun({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-preflight"});
 const globalProfile=path.join(f.repoRoot,"global-profile.json"),calls=[];
 const env={SMART_FUNC_ENABLED:"true",SMART_FUNC_PROVIDER:"auto",SMART_FUNC_PROVIDER_ORDER:"workbuddy,copilot",SMART_FUNC_PROFILE_PATH:globalProfile};
 const smartFuncImpl=async request=>{calls.push(request.provider);return{status:"ready",provider:request.provider};};
 const first=await initializeSmartRuntimeForRun({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-preflight",env,smartFuncImpl});
 assert.equal(first.profile.status,"available");assert.equal(first.profile.selected_provider,"workbuddy");assert.equal(first.reused,false);
 assert.deepEqual(calls,["workbuddy"]);
 const runRoot=path.join(f.topicDir,"runs","run-preflight");
 assert.ok(fs.existsSync(path.join(runRoot,"smart-function-preflight.json")));
 const events=fs.readFileSync(path.join(runRoot,"execution-events.jsonl"),"utf8").trim().split(/\r?\n/).map(JSON.parse);
 assert.equal(events[0].event_type,"client_preflight");assert.equal(events[0].selected_provider,undefined);assert.equal(events[0].provider,"workbuddy");
 const run=JSON.parse(fs.readFileSync(path.join(runRoot,"run.json"),"utf8"));
 assert.ok(run.outputs.some(item=>item.type==="smart-function-preflight"));
 const second=await initializeSmartRuntimeForRun({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-preflight",env,smartFuncImpl});
 assert.equal(second.reused,true);assert.deepEqual(calls,["workbuddy"]);
 cleanup(f.repoRoot);
});

test("local-only 的 run:init 探测跳过外部客户端且不覆盖全局能力记录",async()=>{
 const f=fixture();initResearchWorkdir({repoRoot:f.repoRoot,workdir:f.workdir});initResearchRun({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-local-preflight"});
 const globalProfile=path.join(f.repoRoot,"global-profile.json");
 fs.writeFileSync(globalProfile,JSON.stringify({marker:"keep"}));
 let called=false;
 const result=await initializeSmartRuntimeForRun({
  repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-local-preflight",localOnly:true,
  env:{SMART_FUNC_ENABLED:"true",SMART_FUNC_PROFILE_PATH:globalProfile},
  smartFuncImpl:async()=>{called=true;throw new Error("不应调用");}
 });
 assert.equal(called,false);assert.equal(result.profile.status,"disabled");
 assert.match(result.profile.reason,/local-only/);
 assert.deepEqual(JSON.parse(fs.readFileSync(globalProfile,"utf8")),{marker:"keep"});
 cleanup(f.repoRoot);
});

test("仓库级 Gate 检查所有非模板研究工作目录",()=>{const f=fixture();initResearchWorkdir({repoRoot:f.repoRoot,workdir:f.workdir});assert.equal(verifyAllTopics(f.repoRoot).passed,true);fs.mkdirSync(path.join(f.repoRoot,"topics","broken"),{recursive:true});fs.writeFileSync(path.join(f.repoRoot,"topics","broken","report.md"),"缺上下文");const r=verifyAllTopics(f.repoRoot);assert.equal(r.passed,false);assert.ok(r.errors.some(x=>x.includes("broken")&&x.includes("context.json")));cleanup(f.repoRoot);});


test("run:init 创建研究记录和执行事件文件",()=>{const f=fixture();initResearchWorkdir({repoRoot:f.repoRoot,workdir:f.workdir});initResearchRun({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-persist"});for(const name of ["research-journal.md","decision-log.md","claim-evidence-matrix.md","insight-map.md","execution-events.jsonl"])assert.ok(fs.existsSync(path.join(f.topicDir,"runs","run-persist",name)),name);cleanup(f.repoRoot);});
test("checkpoint 写入日志并同步 run.json 与 context.json",()=>{const f=fixture();initResearchWorkdir({repoRoot:f.repoRoot,workdir:f.workdir});initResearchRun({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-checkpoint"});const raw=path.join(f.topicDir,"raw","search-responses","search-01.md");fs.writeFileSync(raw,"完整搜索响应");const result=recordCheckpoint({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-checkpoint",type:"search",summary:"保存第一组搜索响应",details:"包含完整结果和元数据",sourceIds:["S01"],paths:["raw/search-responses/search-01.md"]});assert.equal(result.passed,true);assert.equal(result.checkpointCount,1);const journal=fs.readFileSync(path.join(f.topicDir,"runs","run-checkpoint","research-journal.md"),"utf8");assert.match(journal,/类型：search/);assert.match(journal,/search-01\.md/);const run=JSON.parse(fs.readFileSync(path.join(f.topicDir,"runs","run-checkpoint","run.json"),"utf8"));assert.equal(run.execution.checkpoint_count,1);assert.equal(run.status,"in_progress");const context=JSON.parse(fs.readFileSync(path.join(f.topicDir,"context.json"),"utf8"));assert.equal(context.execution.latest_checkpoint.type,"search");assert.equal(context.execution.runs[0].status,"in_progress");cleanup(f.repoRoot);});
test("关键阶段 checkpoint 没有已落盘文件路径时拒绝记录",()=>{const f=fixture();initResearchWorkdir({repoRoot:f.repoRoot,workdir:f.workdir});initResearchRun({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-needs-file"});assert.throws(()=>recordCheckpoint({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-needs-file",type:"analysis",summary:"只写在上下文里的分析"}),/必须通过 --path 登记/);cleanup(f.repoRoot);});
test("checkpoint 拒绝越出研究工作目录的路径",()=>{const f=fixture();initResearchWorkdir({repoRoot:f.repoRoot,workdir:f.workdir});initResearchRun({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-safe"});assert.throws(()=>recordCheckpoint({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-safe",type:"source",summary:"越界测试",paths:["../../secrets.txt"]}),/越出研究工作目录/);cleanup(f.repoRoot);});



test("窄范围研究只要求有可追溯洞察，不强制凑满三条",()=>{
 const f=fixture();initResearchWorkdir({repoRoot:f.repoRoot,workdir:f.workdir});initResearchRun({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-narrow-insights"});
 const runDir=path.join(f.topicDir,"runs","run-narrow-insights");
 for(const name of ["analysis.md","claim-evidence-matrix.md","report-brief.md"])fs.writeFileSync(path.join(runDir,name),"分析产物");
 fs.writeFileSync(path.join(runDir,"insight-map.md"),"| ID | 洞察命题 | 核心证据 | 详情定位 |\n|---|---|---|---|\n| I01 | 该窄问题只有一个主要机制需要验证 | S01 | I01 |\n");
 recordCheckpoint({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-narrow-insights",type:"analysis",summary:"窄范围分析完成",paths:["runs/run-narrow-insights/analysis.md","runs/run-narrow-insights/claim-evidence-matrix.md","runs/run-narrow-insights/insight-map.md","runs/run-narrow-insights/report-brief.md"],now:new Date("2026-12-30T10:00:00.000Z")});
 const contextPath=path.join(f.topicDir,"context.json"),ctx=JSON.parse(fs.readFileSync(contextPath,"utf8"));
 ctx.execution.gate_reviews=[
  {gate:"Gate 2",run_id:"run-narrow-insights",decision:"PASS",reviewed_at:"2026-12-30T09:00:00.000Z"},
  {gate:"Gate 3",run_id:"run-narrow-insights",decision:"PASS",reviewed_at:"2026-12-30T09:05:00.000Z"},
  {gate:"Gate 4",run_id:"run-narrow-insights",decision:"PASS",reviewed_at:"2026-12-30T10:05:00.000Z"}
 ];
 fs.writeFileSync(contextPath,JSON.stringify(ctx));
 const result=gateResearchStage({repoRoot:f.repoRoot,workdir:f.workdir,stage:"analysis",runId:"run-narrow-insights"});
 assert.equal(result.passed,true,JSON.stringify(result.errors));
 cleanup(f.repoRoot);
});

test("analysis 阶段要求 Gate 2/3 先放行、Gate 4 在分析 checkpoint 后放行",()=>{
 const f=fixture();initResearchWorkdir({repoRoot:f.repoRoot,workdir:f.workdir});initResearchRun({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-gate-order"});
 const runDir=path.join(f.topicDir,"runs","run-gate-order");
 for(const name of ["analysis.md","claim-evidence-matrix.md","report-brief.md"])fs.writeFileSync(path.join(runDir,name),"分析产物");
 fs.writeFileSync(path.join(runDir,"insight-map.md"),"| ID | 洞察命题 | 核心证据 | 详情定位 |\n|---|---|---|---|\n| I01 | 第一个可追溯判断 | S01 | I01 |\n| I02 | 第二个可追溯判断 | S02 | I02 |\n| I03 | 第三个可追溯判断 | S03 | I03 |\n");
 recordCheckpoint({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-gate-order",type:"analysis",summary:"分析完成",paths:["runs/run-gate-order/analysis.md","runs/run-gate-order/claim-evidence-matrix.md","runs/run-gate-order/insight-map.md","runs/run-gate-order/report-brief.md"],now:new Date("2026-12-30T10:00:00.000Z")});
 let result=gateResearchStage({repoRoot:f.repoRoot,workdir:f.workdir,stage:"analysis",runId:"run-gate-order"});
 assert.equal(result.passed,false);assert.ok(result.errors.some(x=>x.includes("Gate 2")));assert.ok(result.errors.some(x=>x.includes("Gate 3")));assert.ok(result.errors.some(x=>x.includes("Gate 4")));
 const cp=path.join(f.topicDir,"context.json"),ctx=JSON.parse(fs.readFileSync(cp,"utf8"));
 ctx.execution.gate_reviews=[
  {gate:"Gate 2",run_id:"run-gate-order",decision:"PASS",reviewed_at:"2026-12-30T09:00:00.000Z"},
  {gate:"Gate 3",run_id:"run-gate-order",decision:"PASS",reviewed_at:"2026-12-30T09:05:00.000Z"},
  {gate:"Gate 4",run_id:"run-gate-order",decision:"PASS",reviewed_at:"2026-12-30T10:05:00.000Z"}
 ];
 fs.writeFileSync(cp,JSON.stringify(ctx));
 result=gateResearchStage({repoRoot:f.repoRoot,workdir:f.workdir,stage:"analysis",runId:"run-gate-order"});
 assert.equal(result.passed,true,JSON.stringify(result.errors));
 cleanup(f.repoRoot);
});

test("completed 运行不能追加 checkpoint；reopen 必须说明原因",()=>{
 const {reopenResearchRun}=require("./research-workdir");
 const f=fixture();initResearchWorkdir({repoRoot:f.repoRoot,workdir:f.workdir});initResearchRun({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-immutable"});
 const p=path.join(f.topicDir,"runs","run-immutable","run.json"),run=JSON.parse(fs.readFileSync(p,"utf8"));
 run.status="completed";run.completed_at="2026-12-30T11:00:00.000Z";fs.writeFileSync(p,JSON.stringify(run));
 assert.throws(()=>recordCheckpoint({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-immutable",type:"note",summary:"禁止追加"}),/completed/);
 assert.throws(()=>reopenResearchRun({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-immutable",reason:""}),/必须/);
 const result=reopenResearchRun({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-immutable",reason:"修订核心结论",now:new Date("2026-12-30T12:00:00.000Z")});
 assert.equal(result.passed,true);assert.equal(JSON.parse(fs.readFileSync(p,"utf8")).status,"in_progress");
 cleanup(f.repoRoot);
});

test("complete 命令要求全部 Gate、归档审计和完成 checkpoint",()=>{
 const {completeResearchRun}=require("./research-workdir");
 const f=fixture();initResearchWorkdir({repoRoot:f.repoRoot,workdir:f.workdir});initResearchRun({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-complete"});
 const root=path.join(f.topicDir,"runs","run-complete"),runPath=path.join(root,"run.json");
 let run=JSON.parse(fs.readFileSync(runPath,"utf8"));
 run.archive_audit={status:"captured",note:"测试捕获完成"};
 run.execution.actual_execution="单 Agent 执行；测试环境";
 run.execution.model_tiers_note="测试未调用模型，不适用";
 fs.writeFileSync(runPath,JSON.stringify(run));
 const reportContent="# 测试报告\\n\\n当前版本由 Gate 5 审查。";fs.writeFileSync(path.join(root,"report.md"),reportContent);
 const reportHash=require("node:crypto").createHash("sha256").update(reportContent,"utf8").digest("hex");
 const reportPath=path.join(root,"report.md"),reviewPath=path.join(root,"no-ai-slop-review.json");
 const semanticEvidence={
  reviewer:"测试独立审查者",independence:"same-model-independent-context",
  reviewed_at:"2026-12-30T10:05:00.000Z",report_sha256:reportHash,
  checklist:SEMANTIC_REVIEW_CRITERIA.map(id=>({id,verdict:"pass",evidence:id+"：测试用例保存了逐项核验依据。"}))
 };
 recordNoAiSlopReview({reportPath,recordPath:reviewPath,evalEvidence:semanticEvidence});
 const planFile=path.join(root,"research-plan.md");fs.writeFileSync(planFile,"研究计划");
 fs.writeFileSync(path.join(f.topicDir,"raw","search-responses","search.md"),"完整搜索响应");
 fs.writeFileSync(path.join(f.topicDir,"raw","sources","source.html"),"<html>原始来源</html>");
 fs.writeFileSync(path.join(root,"source-index.md"),"| ID | 标题 | 状态 | 原始内容路径 | 捕获元数据 | 归档状态 | 内容表示 | 派生内容路径 |\\n|---|---|---|---|---|---|---|---|\\n| S01 | 来源 | 已获取 | raw/sources/source.html | HTTP 原始响应 | complete | http_raw_bytes | — |");
 for(const name of ["analysis.md","claim-evidence-matrix.md","insight-map.md","report-brief.md"])fs.writeFileSync(path.join(root,name),"分析产物");
 recordCheckpoint({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-complete",type:"plan",summary:"计划完成",paths:["runs/run-complete/research-plan.md"],now:new Date("2026-12-30T06:50:00.000Z")});
 const planSha=require("node:crypto").createHash("sha256").update(fs.readFileSync(planFile)).digest("hex");
 const designReviewPath="runs/run-complete/research-design-advisor-review.json";
 const designContextSha=require("./research-design-advisor").designContextSha256(JSON.parse(fs.readFileSync(path.join(f.topicDir,"context.json"),"utf8")));
 fs.writeFileSync(path.join(f.topicDir,designReviewPath),JSON.stringify({
  schema_version:"1.0.0",status:"skipped",execution_policy:"preferred",model_call_attempted:false,
  reason:"测试环境未配置独立 Research Design Advisor",
  plan_file:"runs/run-complete/research-plan.md",plan_sha256:planSha,
  context_file:"context.json",design_context_sha256:designContextSha,
  created_at:"2026-12-30T06:55:00.000Z",started_at:"2026-12-30T06:55:00.000Z",completed_at:"2026-12-30T06:56:00.000Z"
 }));
 fs.appendFileSync(path.join(root,"execution-events.jsonl"),JSON.stringify({
  event_type:"model_task",task_type:"research-design-advisor",task_id:"research-design-advisor",
  status:"skipped",model_call_attempted:false,execution_policy:"preferred",
  input_ref:"runs/run-complete/research-plan.md",input_sha256:planSha,
  output_ref:designReviewPath,completed_at:"2026-12-30T06:56:00.000Z"
 })+"\n");

 recordCheckpoint({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-complete",type:"search",summary:"搜索响应完成",paths:["raw/search-responses/search.md"],now:new Date("2026-12-30T07:10:00.000Z")});
 recordCheckpoint({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-complete",type:"source",summary:"来源保存完成",paths:["raw/sources/source.html","runs/run-complete/source-index.md"],now:new Date("2026-12-30T07:20:00.000Z")});
 recordCheckpoint({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-complete",type:"analysis",summary:"分析完成",paths:["runs/run-complete/analysis.md","runs/run-complete/claim-evidence-matrix.md","runs/run-complete/insight-map.md","runs/run-complete/report-brief.md"],now:new Date("2026-12-30T09:00:00.000Z")});
 recordCheckpoint({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-complete",type:"report",summary:"报告检查完成",paths:["runs/run-complete/report.md"],now:new Date("2026-12-30T10:00:00.000Z")});
 const ctxPath=path.join(f.topicDir,"context.json"),ctx=JSON.parse(fs.readFileSync(ctxPath,"utf8"));
 const gateTimes=["2026-12-30T07:00:00.000Z","2026-12-30T07:05:00.000Z","2026-12-30T07:30:00.000Z","2026-12-30T07:35:00.000Z","2026-12-30T09:30:00.000Z","2026-12-30T10:10:00.000Z","2026-12-30T10:20:00.000Z"];
 ctx.execution.gate_reviews=["Gate 0","Gate 1","Gate 2","Gate 3","Gate 4","Gate 5","Gate 6"].map((gate,i)=>({gate,run_id:"run-complete",decision:"PASS",reviewed_at:gateTimes[i],...(gate==="Gate 5"?{reviewed_report_sha256:reportHash}:{})}));
 fs.writeFileSync(ctxPath,JSON.stringify(ctx));
 ctx.handoff={current_summary:"本轮研究完成，报告已交付。",current_run_id:"run-complete",current_run_status:"in_progress",next_actions:[],open_questions:[]};fs.writeFileSync(ctxPath,JSON.stringify(ctx));
 ctx.artifacts.final_outputs=[{type:"report",path:"runs/run-complete/report.md"}];
 fs.writeFileSync(ctxPath,JSON.stringify(ctx));
 fs.writeFileSync(path.join(root,"report-advisor-review.json"),JSON.stringify({schema_version:"1.0.0",status:"skipped",execution_policy:"preferred",model_call_attempted:false,report_sha256:reportHash,input_manifest:[
  {path:"runs/run-complete/report.md",bytes:Buffer.byteLength(reportContent),sha256:reportHash,role:"report"},
  ...["analysis.md","insight-map.md","claim-evidence-matrix.md","report-brief.md"].map(name=>{
    const file=path.join(root,name),bytes=fs.readFileSync(file);
    return {path:"runs/run-complete/"+name,bytes:bytes.length,sha256:require("node:crypto").createHash("sha256").update(bytes).digest("hex"),role:"supporting_context"};
  })
 ],created_at:"2026-12-30T10:05:00.000Z",completed_at:"2026-12-30T10:05:00.000Z",reason:"测试环境未配置独立 Advisor，按 preferred 策略跳过"}));
 fs.appendFileSync(path.join(root,"execution-events.jsonl"),JSON.stringify({event_type:"model_call",task_type:"research-question-challenge",status:"completed",requested_tier:"power",provider:"workbuddy",requested_model:"minimax-m4"})+"\n");
 fs.appendFileSync(path.join(root,"execution-events.jsonl"),JSON.stringify({event_type:"model_task",task_type:"report-advisor",status:"skipped",model_call_attempted:false,execution_policy:"preferred",provider:"unknown",requested_model:null,requested_tier:null,report_sha256:reportHash,output_ref:"runs/run-complete/report-advisor-review.json",completed_at:"2026-12-30T10:05:00.000Z"})+"\n");
 fs.appendFileSync(path.join(root,"execution-events.jsonl"),JSON.stringify({event_type:"model_call",task_type:"source-screening",status:"completed",provider:"copilot",requested_model:"copilot-fast-model",requested_tier:"fast"})+"\n");
 recordCheckpoint({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-complete",type:"handoff",summary:"交接完成",paths:["context.json"],now:new Date("2026-12-30T12:00:00.000Z")});
 let latestContext=JSON.parse(fs.readFileSync(ctxPath,"utf8"));
 latestContext.artifacts.final_outputs=[{type:"report",path:"runs/run-complete/report.md"}];
 fs.writeFileSync(ctxPath,JSON.stringify(latestContext));
 assert.throws(()=>completeResearchRun({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-complete",now:new Date("2026-12-30T13:00:00.000Z")}),/run.json outputs 不能为空/);
 run=JSON.parse(fs.readFileSync(runPath,"utf8"));
 run.outputs=[{type:"report",path:"runs/run-complete/report.md"},{type:"research-design-advisor-review",path:"runs/run-complete/research-design-advisor-review.json"},{type:"source-index",path:"runs/run-complete/source-index.md"},{type:"analysis",path:"runs/run-complete/analysis.md"},{type:"no-ai-slop-review",path:"runs/run-complete/no-ai-slop-review.json"},{type:"report-advisor-review",path:"runs/run-complete/report-advisor-review.json"}];
 fs.writeFileSync(runPath,JSON.stringify(run));latestContext=JSON.parse(fs.readFileSync(ctxPath,"utf8"));latestContext.execution.runs[0].outputs=run.outputs;fs.writeFileSync(ctxPath,JSON.stringify(latestContext));
 const result=completeResearchRun({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-complete",now:new Date("2026-12-30T13:00:00.000Z")});
 assert.equal(result.passed,true);
 const completedRun=JSON.parse(fs.readFileSync(runPath,"utf8"));
 assert.equal(completedRun.status,"completed");assert.equal(completedRun.execution.model_tiers.power.call_count,1);
 assert.deepEqual(completedRun.execution.model_tiers.power.providers,["workbuddy"]);
 assert.deepEqual(completedRun.execution.model_tiers.power.requested_models,["minimax-m4"]);
 assert.equal(completedRun.execution.model_tiers.flash.call_count,1);assert.deepEqual(completedRun.execution.model_tiers.flash.providers,["copilot"]);assert.deepEqual(completedRun.execution.model_tiers.flash.requested_models,["copilot-fast-model"]);
 cleanup(f.repoRoot);
});


test("sources Gate 接受没有原始响应、明确标记为 derived model_transcription 的搜索记录",()=>{
 const f=fixture();initResearchWorkdir({repoRoot:f.repoRoot,workdir:f.workdir});initResearchRun({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-model-transcription"});
 const runDir=path.join(f.topicDir,"runs","run-model-transcription");
 fs.mkdirSync(path.join(f.topicDir,"derived"),{recursive:true});
 fs.writeFileSync(path.join(f.topicDir,"derived","search-transcript.md"),"模型转写结果；非逐字节原始返回。");
 fs.writeFileSync(path.join(runDir,"source-index.md"),[
  "| ID | 标题 | 状态 | 原始内容路径 | 捕获元数据 | 归档状态 | 内容表示 | 派生内容路径 |",
  "|---|---|---|---|---|---|---|---|",
  "| S01 | 搜索结果转写 | 已收集 | — | 模型转写；非逐字节原始返回 | not_captured | model_transcription | derived/search-transcript.md |"
 ].join("\n"));
 const cp=path.join(f.topicDir,"context.json"),ctx=JSON.parse(fs.readFileSync(cp,"utf8"));
 ctx.execution.gate_reviews=[
  {gate:"Gate 2",run_id:"run-model-transcription",decision:"PASS",reviewed_at:"2026-12-30T09:00:00.000Z"},
  {gate:"Gate 3",run_id:"run-model-transcription",decision:"PASS",reviewed_at:"2026-12-30T09:01:00.000Z"}
 ];
 fs.writeFileSync(cp,JSON.stringify(ctx));
 recordCheckpoint({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-model-transcription",type:"search",summary:"搜索工具结果模型转写并落盘",paths:["derived/search-transcript.md"],now:new Date("2026-12-30T08:30:00.000Z")});
 recordCheckpoint({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-model-transcription",type:"source",summary:"来源转写记录完成",paths:["derived/search-transcript.md"],now:new Date("2026-12-30T08:31:00.000Z")});
 const result=gateResearchStage({repoRoot:f.repoRoot,workdir:f.workdir,stage:"sources",runId:"run-model-transcription"});
 assert.equal(result.passed,true,JSON.stringify(result.errors));
 cleanup(f.repoRoot);
});


test("报告 Gate 核验 Advisor 的真实调用事件、当前报告哈希和 Creator findings 处置",()=>{
 const crypto=require("node:crypto");
 const {validateReportAdvisorReview}=require("./lib/research-contract");
 const root=fs.mkdtempSync(path.join(os.tmpdir(),"advisor-contract-"));
 const runRoot=path.join(root,"runs","run-advisor");fs.mkdirSync(runRoot,{recursive:true});
 const reportFile=path.join(runRoot,"report.md");fs.writeFileSync(reportFile,"# 报告\n\n最终结论。\n");
 fs.writeFileSync(path.join(runRoot,"research-journal.md"),"## 2026-12-30T09:58:00.000Z\n- 类型：report\n- 摘要：报告检查完成\n");
 const reportHash=crypto.createHash("sha256").update(fs.readFileSync(reportFile)).digest("hex");
 const review={
  schema_version:"1.0.0",status:"completed",execution_policy:"preferred",
  report_sha256:reportHash,model_call_attempted:true,input_manifest:[{path:"runs/run-advisor/report.md",bytes:fs.statSync(reportFile).size,sha256:reportHash,role:"report"}],completed_at:"2026-12-30T10:00:00.000Z",reviewed_at:"2026-12-30T09:59:59.000Z",
  advisor_provider:"workbuddy",advisor_model:"minimax-m4",advisor_tier:"power",
  model_pair:{workerProvider:"openai",workerModel:"gpt-6",advisorProvider:"workbuddy",advisorModel:"minimax-m4"},
  result:{findings:[{severity:"high",location:"结论章节",issue:"证据范围需要说明"}]}
 };
 const reviewFile=path.join(runRoot,"report-advisor-review.json");fs.writeFileSync(reviewFile,JSON.stringify(review,null,2));
 const reviewHash=crypto.createHash("sha256").update(fs.readFileSync(reviewFile)).digest("hex");
 fs.writeFileSync(path.join(runRoot,"execution-events.jsonl"),JSON.stringify({
  event_type:"model_call",task_type:"report-advisor",status:"completed",model_call_attempted:true,provider:"workbuddy",
  requested_model:"minimax-m4",requested_tier:"power",report_sha256:reportHash,
  output_ref:"runs/run-advisor/report-advisor-review.json",completed_at:review.completed_at
 })+"\n");
 const run={run_id:"run-advisor",lifecycle_contract:"2.1.0",outputs:[{type:"report-advisor-review",path:"runs/run-advisor/report-advisor-review.json"},{type:"report-advisor-disposition",path:"runs/run-advisor/report-advisor-disposition.json"}]};
 const context={execution:{gate_reviews:[{gate:"Gate 5",run_id:"run-advisor",decision:"PASS",reviewed_at:"2026-12-30T10:30:00.000Z"}]}};
 let errors=validateReportAdvisorReview({topicDir:root,runRoot,run,context});
 assert.ok(errors.some(item=>item.includes("report-advisor-disposition.json")));
 const disposition={
  schema_version:"1.0.0",reviewer:"Creator",reviewed_at:"2026-12-30T10:15:00.000Z",
  advisor_review_file:"runs/run-advisor/report-advisor-review.json",advisor_review_sha256:reviewHash,
  report_sha256:reportHash,dispositions:[{finding_index:0,decision:"rejected",reason:"该建议已由正文中的适用边界说明覆盖。"}]
 };
 fs.writeFileSync(path.join(runRoot,"report-advisor-disposition.json"),JSON.stringify(disposition,null,2));
 errors=validateReportAdvisorReview({topicDir:root,runRoot,run,context});
 assert.deepEqual(errors,[]);
 context.execution.gate_reviews[0].reviewed_at="2026-12-30T09:50:00.000Z";
 errors=validateReportAdvisorReview({topicDir:root,runRoot,run,context});
 assert.ok(errors.some(item=>item.includes("必须在 Gate 5 审查前完成")));
 fs.writeFileSync(reportFile,"# 修改后的报告\n");
 errors=validateReportAdvisorReview({topicDir:root,runRoot,run,context});
 assert.ok(errors.some(item=>item.includes("哈希不一致")));
 cleanup(root);
});


test("Gate 5 决策绑定报告 SHA-256，报告修改后旧放行失效",()=>{
 const {requireReportReviewHash,isUtcIsoTimestamp}=require("./research-workdir");
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),"gate5-hash-")),report=path.join(dir,"report.md");
 const original="# Report\\n\\nVersion 1.";fs.writeFileSync(report,original);
 const hash=require("node:crypto").createHash("sha256").update(original,"utf8").digest("hex");
 const context={execution:{gate_reviews:[{gate:"Gate 5",run_id:"run-hash",decision:"PASS",reviewed_at:"2026-12-30T10:00:00.000Z",reviewed_report_sha256:hash}]}};
 let errors=[];requireReportReviewHash(context,"run-hash",report,errors);assert.deepEqual(errors,[]);
 fs.writeFileSync(report,"# Report\\n\\nVersion 2.");
 errors=[];requireReportReviewHash(context,"run-hash",report,errors);
 assert.ok(errors.some(x=>x.includes("reviewed_report_sha256")));
 assert.equal(isUtcIsoTimestamp("2026-12-30T10:00:00.000Z"),true);
 assert.equal(isUtcIsoTimestamp("2026-12-30T18:00:00+08:00"),false);
 fs.rmSync(dir,{recursive:true,force:true});
});

