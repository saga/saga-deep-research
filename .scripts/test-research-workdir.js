const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),os=require("node:os"),path=require("node:path");
const{REQUIRED_DIRECTORIES,assertSupportedNode,initResearchWorkdir,gateResearchStage,verifyAllTopics,initResearchRun,initializeSmartRuntimeForRun,recordCheckpoint,main}=require("./research-workdir");
const{recordNoAiSlopReview}=require("./check-no-ai-slop");
const{auditTopicRuns}=require("./check-topic-consistency");
function fixture(){const repoRoot=fs.mkdtempSync(path.join(os.tmpdir(),"research-workdir-"));fs.mkdirSync(path.join(repoRoot,".scripts","lib"),{recursive:true});for(const name of ["check-topic-consistency.js","check-report-quality.js","check-no-ai-slop.js"])fs.copyFileSync(path.join(__dirname,name),path.join(repoRoot,".scripts",name));fs.cpSync(path.join(__dirname,"lib"),path.join(repoRoot,".scripts","lib"),{recursive:true});return{repoRoot,workdir:"topics/test-topic",topicDir:path.join(repoRoot,"topics","test-topic")};}
function cleanup(root){fs.rmSync(root,{recursive:true,force:true});}
test("研究运行拒绝低于项目要求的 Node.js 版本",()=>{
 assert.doesNotThrow(()=>assertSupportedNode("26.12.1"));
 assert.doesNotThrow(()=>assertSupportedNode("27.0.0"));
 assert.throws(()=>assertSupportedNode("26.12.0"),/要求 Node.js >=26.12.1/);
 assert.throws(()=>assertSupportedNode("22.23.4"),/要求 Node.js >=26.12.1/);
});
test("首次初始化先创建 context.json，再建立全部标准子目录",()=>{const f=fixture(),r=initResearchWorkdir({repoRoot:f.repoRoot,workdir:f.workdir,title:"测试主题",question:"测试问题？"});assert.deepEqual(r.errors,[]);assert.equal(r.passed,true);const c=JSON.parse(fs.readFileSync(path.join(f.topicDir,"context.json"),"utf8"));assert.equal(c.context_id,"test-topic");assert.equal(c.topic.slug,"test-topic");assert.equal(c.topic.title,"测试主题");assert.equal(c.topic.question,"测试问题？");for(const d of REQUIRED_DIRECTORIES){assert.ok(fs.statSync(path.join(f.topicDir,d)).isDirectory());assert.ok(fs.existsSync(path.join(f.topicDir,d,".gitkeep")));}cleanup(f.repoRoot);});
test("初始化可重复执行，但不会覆盖已有 context 内容",()=>{const f=fixture();initResearchWorkdir({repoRoot:f.repoRoot,workdir:f.workdir});const p=path.join(f.topicDir,"context.json"),c=JSON.parse(fs.readFileSync(p,"utf8"));c.topic.title="已填写的主题";fs.writeFileSync(p,JSON.stringify(c));fs.rmSync(path.join(f.topicDir,"runs"),{recursive:true});initResearchWorkdir({repoRoot:f.repoRoot,workdir:f.workdir});assert.equal(JSON.parse(fs.readFileSync(p,"utf8")).topic.title,"已填写的主题");assert.ok(fs.existsSync(path.join(f.topicDir,"runs",".gitkeep")));assert.equal(fs.existsSync(path.join(f.topicDir,"evidence")),false);cleanup(f.repoRoot);});
test("已有其他文件但没有 context.json 时拒绝事后补建",()=>{const f=fixture();fs.mkdirSync(f.topicDir,{recursive:true});fs.writeFileSync(path.join(f.topicDir,"report.md"),"先写的报告");assert.throws(()=>initResearchWorkdir({repoRoot:f.repoRoot,workdir:f.workdir}),/缺少 context.json/);assert.ok(!fs.existsSync(path.join(f.topicDir,"context.json")));cleanup(f.repoRoot);});
test("路径越界不能初始化",()=>{const f=fixture();assert.throws(()=>initResearchWorkdir({repoRoot:f.repoRoot,workdir:"../outside"}),/仓库内部/);cleanup(f.repoRoot);});
test("intake Gate 拒绝未填写的模板占位内容",()=>{const f=fixture();initResearchWorkdir({repoRoot:f.repoRoot,workdir:f.workdir});let r=gateResearchStage({repoRoot:f.repoRoot,workdir:f.workdir,stage:"intake"});assert.equal(r.passed,false);assert.ok(r.errors.some(x=>x.includes("topic.question")));const p=path.join(f.topicDir,"context.json"),c=JSON.parse(fs.readFileSync(p,"utf8"));c.topic.title="研究标题";c.topic.question="需要回答的核心问题？";c.topic.decision_or_use="用于实际方案设计。";fs.writeFileSync(p,JSON.stringify(c));r=gateResearchStage({repoRoot:f.repoRoot,workdir:f.workdir,stage:"intake"});assert.equal(r.passed,true);cleanup(f.repoRoot);});
test("plan Gate 在无 Advisor 记录时仍可由 Gate 0、Gate 1 放行",()=>{const f=fixture();initResearchWorkdir({repoRoot:f.repoRoot,workdir:f.workdir});const p=path.join(f.topicDir,"context.json"),c=JSON.parse(fs.readFileSync(p,"utf8"));c.topic.title="研究标题";c.topic.question="核心问题？";c.topic.decision_or_use="用于决策。";c.research_plan={questions:["Q1"],directions:[{id:"d1"}],success_criteria:["能回答 Q1"],deliverables:[{type:"report",path:"runs/test-run/report.md"}]};fs.writeFileSync(p,JSON.stringify(c));initResearchRun({repoRoot:f.repoRoot,workdir:f.workdir,runId:"test-run"});const runFile=path.join(f.topicDir,"runs","test-run","run.json");const oldRun=JSON.parse(fs.readFileSync(runFile,"utf8"));oldRun.lifecycle_contract="2.3.0";fs.writeFileSync(runFile,JSON.stringify(oldRun));fs.writeFileSync(path.join(f.topicDir,"runs","test-run","decision-log.md"),"旧运行决策日志");let r=gateResearchStage({repoRoot:f.repoRoot,workdir:f.workdir,stage:"plan",runId:"test-run"});assert.equal(r.passed,false);const plan=path.join(f.topicDir,"runs","test-run","research-plan.md");fs.writeFileSync(plan,"研究问题、方向和成功标准");recordCheckpoint({repoRoot:f.repoRoot,workdir:f.workdir,runId:"test-run",type:"plan",summary:"研究计划已落盘",paths:["runs/test-run/research-plan.md"],now:new Date("2026-12-28T09:00:00.000Z")});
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
test("run:init 创建运行清单、研究日志和执行事件文件",()=>{const f=fixture();initResearchWorkdir({repoRoot:f.repoRoot,workdir:f.workdir});const r=initResearchRun({repoRoot:f.repoRoot,workdir:f.workdir,runId:"2026-12-28-test"});assert.equal(r.passed,true);const root=path.join(f.topicDir,"runs","2026-12-28-test");assert.deepEqual(fs.readdirSync(root),["run.json"]);const run=JSON.parse(fs.readFileSync(path.join(root,"run.json"),"utf8"));assert.equal(run.run_id,"2026-12-28-test");assert.equal(run.status,"planned");const c=JSON.parse(fs.readFileSync(path.join(f.topicDir,"context.json"),"utf8"));assert.equal(c.execution.active_run_id,"2026-12-28-test");assert.equal(c.execution.runs.length,1);assert.equal(c.status,"in_progress");cleanup(f.repoRoot);});
test("run:init 不自动探测外部模型；Smart Function 在实际需要时单独检测",async()=>{
 const f=fixture();initResearchWorkdir({repoRoot:f.repoRoot,workdir:f.workdir});
 const calls=[];
 await main(["run:init",f.workdir,"--run","run-cli-preflight"],{
  repoRoot:f.repoRoot,
  env:{SMART_FUNC_ENABLED:"true",SMART_FUNC_PROVIDER:"auto",SMART_FUNC_PROVIDER_ORDER:"workbuddy,copilot",SMART_FUNC_PROFILE_PATH:path.join(f.repoRoot,"global-profile.json")},
  smartFuncImpl:async request=>{calls.push(request.provider);return{status:"ready",provider:request.provider};}
 });
 assert.deepEqual(calls,[]);
 assert.equal(fs.existsSync(path.join(f.topicDir,"runs","run-cli-preflight","smart-function-preflight.json")),false);
 const run=JSON.parse(fs.readFileSync(path.join(f.topicDir,"runs","run-cli-preflight","run.json"),"utf8"));
 assert.deepEqual(run.outputs,[]);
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


test("run:init 只建立运行清单；日志和矩阵在有实际记录时再创建",()=>{const f=fixture();initResearchWorkdir({repoRoot:f.repoRoot,workdir:f.workdir});initResearchRun({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-persist"});const root=path.join(f.topicDir,"runs","run-persist");assert.deepEqual(fs.readdirSync(root),["run.json"]);assert.equal(fs.existsSync(path.join(root,"research-journal.md")),false);assert.equal(fs.existsSync(path.join(root,"claim-evidence-matrix.md")),false);assert.equal(fs.existsSync(path.join(root,"execution-events.jsonl")),false);cleanup(f.repoRoot);});
test("checkpoint 写入日志并同步 run.json 与 context.json",()=>{const f=fixture();initResearchWorkdir({repoRoot:f.repoRoot,workdir:f.workdir});initResearchRun({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-checkpoint"});const raw=path.join(f.topicDir,"raw","search-responses","search-01.md");fs.mkdirSync(path.dirname(raw),{recursive:true});fs.writeFileSync(raw,"完整搜索响应");const result=recordCheckpoint({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-checkpoint",type:"search",summary:"保存第一组搜索响应",details:"包含完整结果和元数据",sourceIds:["S01"],paths:["raw/search-responses/search-01.md"]});assert.equal(result.passed,true);assert.equal(result.checkpointCount,1);const journal=fs.readFileSync(path.join(f.topicDir,"runs","run-checkpoint","research-journal.md"),"utf8");assert.match(journal,/类型：search/);assert.match(journal,/search-01\.md/);const run=JSON.parse(fs.readFileSync(path.join(f.topicDir,"runs","run-checkpoint","run.json"),"utf8"));assert.equal(run.execution.checkpoint_count,1);assert.equal(run.status,"in_progress");const context=JSON.parse(fs.readFileSync(path.join(f.topicDir,"context.json"),"utf8"));assert.equal(context.execution.latest_checkpoint.type,"search");assert.equal(context.execution.runs[0].status,"in_progress");cleanup(f.repoRoot);});
test("checkpoint 只写研究日志，不再重复写入机器事件日志",()=>{
 const f=fixture();initResearchWorkdir({repoRoot:f.repoRoot,workdir:f.workdir});initResearchRun({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-journal-immutable"});
 const plan=path.join(f.topicDir,"runs","run-journal-immutable","research-plan.md");fs.writeFileSync(plan,"研究计划");
 recordCheckpoint({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-journal-immutable",type:"plan",summary:"计划完成",paths:["runs/run-journal-immutable/research-plan.md"],now:new Date("2026-12-30T08:00:00.000Z")});
 recordCheckpoint({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-journal-immutable",type:"note",summary:"审计补记",now:new Date("2026-12-30T08:01:00.000Z")});
 const runPath=path.join(f.topicDir,"runs","run-journal-immutable","run.json");
 const run=JSON.parse(fs.readFileSync(runPath,"utf8"));
 assert.equal(run.execution.checkpoint_count,1);
 assert.equal(run.execution.last_checkpoint_type,"plan");
 const eventPath=path.join(f.topicDir,"runs","run-journal-immutable","execution-events.jsonl");
 assert.equal(fs.existsSync(eventPath),false);
 const audit=auditTopicRuns({repoRoot:f.repoRoot,topicDir:f.topicDir});
 assert.ok(!audit.errors.some(message=>message.includes("journal_entry")));
 cleanup(f.repoRoot);
});

test("报告 checkpoint 必须指向已落盘文件",()=>{const f=fixture();initResearchWorkdir({repoRoot:f.repoRoot,workdir:f.workdir});initResearchRun({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-needs-file"});assert.throws(()=>recordCheckpoint({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-needs-file",type:"report",summary:"报告尚未落盘"}),/必须通过 --path 登记/);cleanup(f.repoRoot);});
test("checkpoint 拒绝越出研究工作目录的路径",()=>{const f=fixture();initResearchWorkdir({repoRoot:f.repoRoot,workdir:f.workdir});initResearchRun({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-safe"});assert.throws(()=>recordCheckpoint({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-safe",type:"source",summary:"越界测试",paths:["../../secrets.txt"]}),/越出研究工作目录/);cleanup(f.repoRoot);});



test("窄范围研究只要求有可追溯洞察，不强制凑满三条",()=>{
 const f=fixture();initResearchWorkdir({repoRoot:f.repoRoot,workdir:f.workdir});initResearchRun({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-narrow-insights"});const narrowRunPath=path.join(f.topicDir,"runs","run-narrow-insights","run.json");const narrowRun=JSON.parse(fs.readFileSync(narrowRunPath,"utf8"));narrowRun.lifecycle_contract="2.3.0";fs.writeFileSync(narrowRunPath,JSON.stringify(narrowRun));
 const runDir=path.join(f.topicDir,"runs","run-narrow-insights");
 for(const name of ["analysis.md","claim-evidence-matrix.md"])fs.writeFileSync(path.join(runDir,name),"分析产物");
 fs.writeFileSync(path.join(runDir,"insight-map.md"),"| ID | 洞察命题 | 核心证据 | 详情定位 |\n|---|---|---|---|\n| I01 | 该窄问题只有一个主要机制需要验证 | S01 | I01 |\n");
 recordCheckpoint({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-narrow-insights",type:"analysis",summary:"窄范围分析完成",paths:["runs/run-narrow-insights/analysis.md","runs/run-narrow-insights/claim-evidence-matrix.md","runs/run-narrow-insights/insight-map.md"],now:new Date("2026-12-30T10:00:00.000Z")});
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
 const f=fixture();initResearchWorkdir({repoRoot:f.repoRoot,workdir:f.workdir});initResearchRun({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-gate-order"});const gateRunPath=path.join(f.topicDir,"runs","run-gate-order","run.json");const gateRun=JSON.parse(fs.readFileSync(gateRunPath,"utf8"));gateRun.lifecycle_contract="2.3.0";fs.writeFileSync(gateRunPath,JSON.stringify(gateRun));
 const runDir=path.join(f.topicDir,"runs","run-gate-order");
 for(const name of ["analysis.md","claim-evidence-matrix.md"])fs.writeFileSync(path.join(runDir,name),"分析产物");
 fs.writeFileSync(path.join(runDir,"insight-map.md"),"| ID | 洞察命题 | 核心证据 | 详情定位 |\n|---|---|---|---|\n| I01 | 第一个可追溯判断 | S01 | I01 |\n| I02 | 第二个可追溯判断 | S02 | I02 |\n| I03 | 第三个可追溯判断 | S03 | I03 |\n");
 recordCheckpoint({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-gate-order",type:"analysis",summary:"分析完成",paths:["runs/run-gate-order/analysis.md","runs/run-gate-order/claim-evidence-matrix.md","runs/run-gate-order/insight-map.md"],now:new Date("2026-12-30T10:00:00.000Z")});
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

test("普通单轮研究无需 Gate 6、Advisor 或语义自评 JSON 也可 complete",()=>{
 const {completeResearchRun}=require("./research-workdir");
 const f=fixture();initResearchWorkdir({repoRoot:f.repoRoot,workdir:f.workdir});initResearchRun({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-complete"});
 const root=path.join(f.topicDir,"runs","run-complete"),runPath=path.join(root,"run.json");
 let run=JSON.parse(fs.readFileSync(runPath,"utf8"));
 run.lifecycle_contract="2.1.0"; // 验证旧运行仍可按历史契约完成交接
 run.archive_audit={status:"captured",note:"测试捕获完成"};
 run.execution.actual_execution="单 Agent 执行；测试环境";
 run.execution.model_tiers_note="测试未调用模型，不适用";
 fs.writeFileSync(runPath,JSON.stringify(run));
 const reportContent="# 测试报告\\n\\n当前版本由 Gate 5 审查。";fs.writeFileSync(path.join(root,"report.md"),reportContent);
 const reportHash=require("node:crypto").createHash("sha256").update(reportContent,"utf8").digest("hex");
 const reportPath=path.join(root,"report.md"),reviewPath=path.join(root,"no-ai-slop-review.json");
 recordNoAiSlopReview({reportPath,recordPath:reviewPath});
 const planFile=path.join(root,"research-plan.md");fs.writeFileSync(planFile,"研究计划");
 fs.mkdirSync(path.join(f.topicDir,"raw","search-responses"),{recursive:true});
 fs.mkdirSync(path.join(f.topicDir,"raw","sources"),{recursive:true});
 fs.writeFileSync(path.join(f.topicDir,"raw","search-responses","search.md"),"完整搜索响应");
 fs.writeFileSync(path.join(f.topicDir,"raw","sources","source.html"),"<html>原始来源</html>");
 fs.writeFileSync(path.join(root,"source-index.md"),"| ID | 标题 | 状态 | 原始内容路径 | 捕获元数据 | 归档状态 | 内容表示 | 派生内容路径 |\\n|---|---|---|---|---|---|---|---|\\n| S01 | 来源 | 已获取 | raw/sources/source.html | HTTP 原始响应 | complete | http_raw_bytes | — |");
 for(const name of ["analysis.md","claim-evidence-matrix.md","insight-map.md"])fs.writeFileSync(path.join(root,name),"分析产物");
 recordCheckpoint({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-complete",type:"plan",summary:"计划完成",paths:["runs/run-complete/research-plan.md"],now:new Date("2026-12-30T06:50:00.000Z")});
 recordCheckpoint({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-complete",type:"search",summary:"搜索响应完成",paths:["raw/search-responses/search.md"],now:new Date("2026-12-30T07:10:00.000Z")});
 recordCheckpoint({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-complete",type:"source",summary:"来源保存完成",paths:["raw/sources/source.html","runs/run-complete/source-index.md"],now:new Date("2026-12-30T07:20:00.000Z")});
 recordCheckpoint({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-complete",type:"analysis",summary:"分析完成",paths:["runs/run-complete/analysis.md","runs/run-complete/claim-evidence-matrix.md","runs/run-complete/insight-map.md"],now:new Date("2026-12-30T09:00:00.000Z")});
 recordCheckpoint({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-complete",type:"report",summary:"报告检查完成",paths:["runs/run-complete/report.md"],now:new Date("2026-12-30T10:00:00.000Z")});
 const ctxPath=path.join(f.topicDir,"context.json"),ctx=JSON.parse(fs.readFileSync(ctxPath,"utf8"));
 const gateTimes=["2026-12-30T07:00:00.000Z","2026-12-30T07:05:00.000Z","2026-12-30T07:30:00.000Z","2026-12-30T07:35:00.000Z","2026-12-30T09:30:00.000Z","2026-12-30T10:10:00.000Z"];
 ctx.execution.gate_reviews=["Gate 0","Gate 1","Gate 2","Gate 3","Gate 4","Gate 5"].map((gate,i)=>({gate,run_id:"run-complete",decision:"PASS",reviewed_at:gateTimes[i],...(gate==="Gate 5"?{reviewed_report_sha256:reportHash}:{})}));
 fs.writeFileSync(ctxPath,JSON.stringify(ctx));
 ctx.handoff={current_summary:"本轮研究完成，报告已交付。",current_run_id:"run-complete",current_run_status:"in_progress",next_actions:[],open_questions:[]};fs.writeFileSync(ctxPath,JSON.stringify(ctx));
 ctx.artifacts.final_outputs=[{type:"report",path:"runs/run-complete/report.md"}];
 fs.writeFileSync(ctxPath,JSON.stringify(ctx));
 fs.appendFileSync(path.join(root,"execution-events.jsonl"),JSON.stringify({event_type:"model_call",task_type:"source-screening",status:"completed",provider:"copilot",requested_model:"copilot-fast-model",requested_tier:"fast"})+"\n");
 recordCheckpoint({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-complete",type:"handoff",summary:"交接完成",paths:["context.json"],now:new Date("2026-12-30T12:00:00.000Z")});
 let latestContext=JSON.parse(fs.readFileSync(ctxPath,"utf8"));
 latestContext.artifacts.final_outputs=[{type:"report",path:"runs/run-complete/report.md"}];
 fs.writeFileSync(ctxPath,JSON.stringify(latestContext));
 assert.throws(()=>completeResearchRun({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-complete",now:new Date("2026-12-30T13:00:00.000Z")}),/run.json outputs 不能为空/);
 run=JSON.parse(fs.readFileSync(runPath,"utf8"));
 run.outputs=[{type:"report",path:"runs/run-complete/report.md"},{type:"source-index",path:"runs/run-complete/source-index.md"},{type:"analysis",path:"runs/run-complete/analysis.md"},{type:"no-ai-slop-review",path:"runs/run-complete/no-ai-slop-review.json"}];
 fs.writeFileSync(runPath,JSON.stringify(run));latestContext=JSON.parse(fs.readFileSync(ctxPath,"utf8"));assert.equal(Object.prototype.hasOwnProperty.call(latestContext.execution.runs[0],"outputs"),false);fs.writeFileSync(ctxPath,JSON.stringify(latestContext));
 const result=completeResearchRun({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-complete",now:new Date("2026-12-30T13:00:00.000Z")});
 assert.equal(result.passed,true);
 const completedRun=JSON.parse(fs.readFileSync(runPath,"utf8"));
 assert.equal(completedRun.status,"completed");
 const completedContext=JSON.parse(fs.readFileSync(ctxPath,"utf8"));
 assert.equal(completedContext.execution.active_run_id,null,"完成后不应保留活跃运行指针");
 assert.equal(completedContext.execution.latest_run_id,"run-complete","最近完成运行应由 latest_run_id 表示");
 assert.equal(completedRun.execution.model_tiers.power,null,"未启用 Advisor 时不应产生 Power 调用");
 assert.equal(completedRun.execution.model_tiers.flash.call_count,1);
 assert.deepEqual(completedRun.execution.model_tiers.flash.providers,["copilot"]);
 assert.deepEqual(completedRun.execution.model_tiers.flash.requested_models,["copilot-fast-model"]);
 cleanup(f.repoRoot);
});


test("sources Gate 接受没有原始响应、明确标记为 derived model_transcription 的搜索记录",()=>{
 const f=fixture();initResearchWorkdir({repoRoot:f.repoRoot,workdir:f.workdir});initResearchRun({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-model-transcription"});
 const runDir=path.join(f.topicDir,"runs","run-model-transcription");
 fs.mkdirSync(path.join(f.topicDir,"derived"),{recursive:true});
 fs.writeFileSync(path.join(f.topicDir,"derived","search-transcript.md"),"模型转写结果；非逐字节原始返回。");
 fs.writeFileSync(path.join(runDir,"source-index.md"),[
  "| ID | 标题 | 状态 | 原始内容路径 | 捕获元数据 | 归档状态 | 内容表示 | 派生内容路径 | 同源组 |",
  "|---|---|---|---|---|---|---|---|---|",
  "| S01 | 搜索结果转写 | 已收集 | — | 模型转写；非逐字节原始返回 | not_captured | model_transcription | derived/search-transcript.md | — |"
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



test("2.4.0 简化流程只需一次 Final Review，不强制来源索引、矩阵、日志或重复 outputs",()=>{
 const {completeResearchRun}=require("./research-workdir");
 const f=fixture();
 initResearchWorkdir({repoRoot:f.repoRoot,workdir:f.workdir});
 initResearchRun({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-v24"});
 const root=path.join(f.topicDir,"runs","run-v24");
 const runPath=path.join(root,"run.json");
 const reportPath=path.join(root,"report.md");
 const report="# 研究报告\n\n关键判断来自可回溯的原始资料。\n";
 fs.writeFileSync(reportPath,report);
 recordNoAiSlopReview({reportPath,recordPath:path.join(root,"no-ai-slop-review.json")});
 const reportHash=require("node:crypto").createHash("sha256").update(report,"utf8").digest("hex");
 const contextPath=path.join(f.topicDir,"context.json");
 const context=JSON.parse(fs.readFileSync(contextPath,"utf8"));
 context.execution.gate_reviews=[{
  gate:"Final Review",run_id:"run-v24",review_id:"final-1",decision:"PASS",
  reviewed_at:"2027-01-01T10:00:00.000Z",reviewed_report_sha256:reportHash
 }];
 fs.writeFileSync(contextPath,JSON.stringify(context));
 const reportGate=gateResearchStage({repoRoot:f.repoRoot,workdir:f.workdir,stage:"report",runId:"run-v24"});
 assert.equal(reportGate.passed,true,JSON.stringify(reportGate.errors));
 const completed=completeResearchRun({repoRoot:f.repoRoot,workdir:f.workdir,runId:"run-v24",now:new Date("2027-01-01T11:00:00.000Z")});
 assert.equal(completed.passed,true);
 const savedRun=JSON.parse(fs.readFileSync(runPath,"utf8"));
 const savedContext=JSON.parse(fs.readFileSync(contextPath,"utf8"));
 assert.equal(savedRun.lifecycle_contract,"2.4.0");
 assert.deepEqual(savedRun.outputs,[]);
 assert.equal(Object.hasOwn(savedContext.execution.runs[0],"outputs"),false);
 assert.equal(savedContext.artifacts.final_outputs.length,0);
 assert.equal(savedContext.execution.active_run_id,null);
 assert.equal(savedContext.execution.latest_run_id,"run-v24");
 assert.equal(verifyAllTopics(f.repoRoot).passed,true);
 cleanup(f.repoRoot);
});

test("Final Review 决策绑定报告 SHA-256，报告修改后旧放行失效",()=>{
 const {requireReportReviewHash,isUtcIsoTimestamp}=require("./research-workdir");
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),"final-review-hash-")),report=path.join(dir,"report.md");
 const original="# Report\\n\\nVersion 1.";fs.writeFileSync(report,original);
 const hash=require("node:crypto").createHash("sha256").update(original,"utf8").digest("hex");
 const context={execution:{gate_reviews:[{gate:"Final Review",run_id:"run-hash",review_id:"review-1",decision:"PASS",reviewed_at:"2026-12-30T10:00:00.000Z",reviewed_report_sha256:hash}]}};
 let errors=[];requireReportReviewHash(context,"run-hash",report,errors);assert.deepEqual(errors,[]);
 fs.writeFileSync(report,"# Report\\n\\nVersion 2.");
 errors=[];requireReportReviewHash(context,"run-hash",report,errors);
 assert.ok(errors.some(x=>x.includes("reviewed_report_sha256")||x.includes("实质变化")));
 assert.equal(isUtcIsoTimestamp("2026-12-30T10:00:00.000Z"),true);
 assert.equal(isUtcIsoTimestamp("2026-12-30T18:00:00+08:00"),false);
 fs.rmSync(dir,{recursive:true,force:true});
});

