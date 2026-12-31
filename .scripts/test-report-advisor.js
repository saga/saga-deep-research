"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs/promises");
const os=require("node:os");
const path=require("node:path");
const {REVIEW_SCHEMA,resolveConfiguration,runReportAdvisor}=require("./report-advisor");
const {prepareReportAdvisorForRun}=require("./report-advisor-runner");
const {main:researchWorkdirMain,initResearchWorkdir,initResearchRun}=require("./research-workdir");

async function fixture(){
 const root=await fs.mkdtemp(path.join(os.tmpdir(),"report-advisor-"));
 await fs.mkdir(path.join(root,"runs","test","analysis"),{recursive:true});
 await fs.writeFile(path.join(root,"runs","test","report.md"),"# 报告\n\n结论段落。\n");
 await fs.writeFile(path.join(root,"runs","test","analysis","evidence.md"),"# 证据\n\n来源 S01。\n");
 return root;
}
function env(extra={}){
 return {SMART_FUNC_ENABLED:"true",REPORT_ADVISOR_ENABLED:"true",REPORT_ADVISOR_PROVIDER:"workbuddy",
  REPORT_ADVISOR_WORKER_PROVIDER:"anthropic",REPORT_ADVISOR_WORKER_MODEL:"claude-opus-5.5",
  REPORT_ADVISOR_TIER:"power",REPORT_ADVISOR_EFFORT:"high",...extra};
}
function response(){
 return {recommendation:"revise",executiveSummary:"报告需要修正一项分析方法问题。",strengths:["问题清楚。"],
  findings:[{severity:"high",category:"quantitative-method",location:"L0010，方案比较章节",
   issue:"将主观评分与自行设定权重相乘，制造了看似客观的排名。",
   evidence:["report.md L0010","analysis.md §5.3"],impact:"数字缺少观测基础，可能误导读者。",
   recommendation:"删除加权排名，改为条件式定性比较。"}],
  alternatives:["等获得真实成本数据后再进行 TCO 比较。"],assumptions:["尚无机构级工时数据。"],
  unresolvedQuestions:["目标租户的连接器权限尚未实测。"]};
}
const options=(root,extra={})=>({workdir:root,report:"runs/test/report.md",contextFiles:["runs/test/analysis/evidence.md"],
 output:"runs/test/report-advisor-review.json",dataPolicy:"public-research-material",executionPolicy:"preferred",...extra});

test("独立 power 会话返回严格结构化的报告审阅建议",async()=>{
 const root=await fixture();let called=false;
 const result=await runReportAdvisor(options(root),async req=>{
  called=true;assert.equal(req.provider,"workbuddy");assert.equal(req.model,"minimax-m4");
  assert.equal(req.tier,"power");assert.equal(req.effort,"high");
  assert.deepEqual(req.thinking,{type:"enabled"});
  assert.match(req.systemPrompt,/独立的资深研究报告审稿顾问/);
  assert.match(req.context.sources[0].content,/L0001 \| # 报告/);
  assert.equal(req.schema,REVIEW_SCHEMA);return response();
 },env());
 assert.equal(called,true);assert.equal(result.status,"completed");
 assert.equal(result.independence,"different-provider-different-model");assert.equal(result.gate_decision,null);
 assert.equal(result.human_or_host_review_required,true);
 assert.match(result.report_sha256,/^[a-f0-9]{64}$/);
 const events=(await fs.readFile(path.join(root,"runs","test","execution-events.jsonl"),"utf8")).trim().split(/\r?\n/).map(line=>JSON.parse(line));
 assert.equal(events[0].event_type,"model_call");assert.equal(events[0].task_type,"report-advisor");assert.equal(events[0].status,"completed");
});

test("local-only 不调用外部模型；required 将其标记为 blocked",async()=>{
 const root=await fixture();let called=false;
 const skipped=await runReportAdvisor(options(root,{dataPolicy:"local-only"}),async()=>{called=true;return response();},env());
 assert.equal(called,false);assert.equal(skipped.status,"skipped");
 const blocked=await runReportAdvisor(options(root,{output:"runs/test/required.json",dataPolicy:"local-only",executionPolicy:"required"}),async()=>response(),env());
 assert.equal(blocked.status,"blocked");
});

test("缺少 Worker 供应商或模型时不猜测并记录 skipped",async()=>{
 const root=await fixture();
 const noProvider=await runReportAdvisor(options(root),async()=>response(),env({REPORT_ADVISOR_WORKER_PROVIDER:""}));
 assert.equal(noProvider.status,"skipped");assert.match(noProvider.reason,/REPORT_ADVISOR_WORKER_PROVIDER/);
 const noModel=await runReportAdvisor(options(root,{output:"runs/test/no-model.json"}),async()=>response(),env({REPORT_ADVISOR_WORKER_MODEL:""}));
 assert.equal(noModel.status,"skipped");assert.match(noModel.reason,/REPORT_ADVISOR_WORKER_MODEL/);
});

test("同一供应商可以选择不同模型，但绝不允许同一模型重复审阅",()=>{
 const sameProvider=resolveConfiguration(env({REPORT_ADVISOR_WORKER_PROVIDER:"workbuddy",REPORT_ADVISOR_WORKER_MODEL:"kimi-k3.2-flash"}));
 assert.equal(sameProvider.available,true);
 assert.equal(sameProvider.independence,"same-provider-different-model");
 const sameModel=resolveConfiguration(env({REPORT_ADVISOR_WORKER_PROVIDER:"workbuddy",REPORT_ADVISOR_WORKER_MODEL:"minimax-m4"}));
 assert.equal(sameModel.available,false);
 assert.match(sameModel.reason,/不能使用同一模型标识/);
});

test("Report Advisor 从本轮启动检测读取 Provider，并记录 Power 路由",async()=>{
 const root=await fixture();
 const profilePath="runs/test/smart-function-preflight.json";
 await fs.writeFile(path.join(root,profilePath),JSON.stringify({
  schema_version:1,status:"available",selected_provider:"copilot",
  checked_at:new Date(Date.now()-60000).toISOString(),expires_at:new Date(Date.now()+60*60*1000).toISOString(),
  attempts:[{provider:"copilot",status:"available"}]
 }));
 let called=false;
 const result=await runReportAdvisor(options(root,{
  runtimeProfile:profilePath,output:"runs/test/copilot-review.json"
 }),async req=>{
  called=true;
  assert.equal(req.provider,"copilot");
  assert.equal(req.model,"copilot-power-model");
  assert.equal(req.tier,"power");
  assert.equal(req.reasoningEffort,"high");
  return response();
 },env({REPORT_ADVISOR_PROVIDER:"",REPORT_ADVISOR_MODEL:"",COPILOT_POWER_MODEL:"copilot-power-model"}));
 assert.equal(called,true);
 assert.equal(result.status,"completed");
 assert.equal(result.advisor_provider,"copilot");
 assert.equal(result.advisor_tier,"power");
 assert.equal(result.routing_source,"startup-preflight");
 assert.equal(result.runtime_profile_file,profilePath);
});

test("research:checkpoint 显式启用 Advisor 后登记审阅结果与 run 输出",async()=>{
 const repoRoot=await fs.mkdtemp(path.join(os.tmpdir(),"report-checkpoint-auto-"));
 const workdir="topics/auto-advisor";
 initResearchWorkdir({repoRoot,workdir,title:"测试",question:"检查 Advisor 自动调度？"});
 initResearchRun({repoRoot,workdir,runId:"auto-advisor"});
 const root=path.join(repoRoot,workdir),runRoot=path.join(root,"runs","auto-advisor");
 await fs.writeFile(path.join(runRoot,"report.md"),"# 自动审阅测试\n\n报告正文。\n");
 await fs.writeFile(path.join(runRoot,"smart-function-preflight.json"),JSON.stringify({
  schema_version:1,status:"available",selected_provider:"workbuddy",
  checked_at:new Date(Date.now()-60000).toISOString(),expires_at:new Date(Date.now()+6*60*60*1000).toISOString(),
  attempts:[{provider:"workbuddy",status:"available"}]
 }));
 let defaultCalled=false;
 await researchWorkdirMain([
  "checkpoint",workdir,"--run","auto-advisor","--type","report",
  "--summary","普通报告检查","--path","runs/auto-advisor/report.md",
  "--data-policy","public-research-material"
 ],{
  repoRoot,
  env:env({REPORT_ADVISOR_PROVIDER:"",REPORT_ADVISOR_DATA_POLICY:"public-research-material"}),
  smartFuncImpl:async()=>{defaultCalled=true;return response();}
 });
 assert.equal(defaultCalled,false);
 assert.equal(await fs.access(path.join(runRoot,"report-advisor-review.json")).then(()=>true,()=>false),false);

 let called=false;
 await researchWorkdirMain([
  "checkpoint",workdir,"--run","auto-advisor","--type","report",
  "--summary","报告检查完成","--path","runs/auto-advisor/report.md",
  "--data-policy","public-research-material","--advisor-policy","preferred"
 ],{
  repoRoot,
  env:env({REPORT_ADVISOR_PROVIDER:"",REPORT_ADVISOR_DATA_POLICY:"public-research-material"}),
  smartFuncImpl:async req=>{
   called=true;assert.equal(req.provider,"workbuddy");assert.equal(req.tier,"power");
   return response();
  }
 });
 assert.equal(called,true);
 const review=JSON.parse(await fs.readFile(path.join(runRoot,"report-advisor-review.json"),"utf8"));
 assert.equal(review.status,"completed");
 const run=JSON.parse(await fs.readFile(path.join(runRoot,"run.json"),"utf8"));
 assert.ok(run.outputs.some(item=>item.type==="report-advisor-review"));
 assert.ok(run.outputs.some(item=>item.type==="report-advisor-disposition"));
 await fs.rm(repoRoot,{recursive:true,force:true});
});

test("report checkpoint 调度器真实调用 Advisor、登记运行产物和事件，并生成 findings 处置模板",async()=>{
 const root=await fixture();
 const runRoot=path.join(root,"runs","test");
 await fs.writeFile(path.join(runRoot,"run.json"),JSON.stringify({
  run_id:"test",status:"in_progress",execution:{data_policy:"public-research-material"},outputs:[]
 }));
 await fs.writeFile(path.join(root,"context.json"),JSON.stringify({
  execution:{active_run_id:"test",runs:[{run_id:"test",outputs:[]}]}
 }));
 await fs.writeFile(path.join(runRoot,"smart-function-preflight.json"),JSON.stringify({
  schema_version:1,status:"available",selected_provider:"workbuddy",
  checked_at:new Date(Date.now()-60000).toISOString(),expires_at:new Date(Date.now()+6*60*60*1000).toISOString(),
  attempts:[{provider:"workbuddy",status:"available"}]
 }));
 for(const name of ["analysis.md","insight-map.md","claim-evidence-matrix.md","report-brief.md"])
  await fs.writeFile(path.join(runRoot,name),"辅助研究材料");
 await fs.writeFile(path.join(runRoot,"research-journal.md"),
  "## "+new Date(Date.now()-30000).toISOString()+"\n- 类型：report\n- 摘要：报告 checkpoint\n");
 await fs.writeFile(path.join(runRoot,"execution-events.jsonl"),"");
 let called=0;
 const result=await prepareReportAdvisorForRun({
  workdir:root,runId:"test",
  env:env({REPORT_ADVISOR_DATA_POLICY:"public-research-material",REPORT_ADVISOR_PROVIDER:"",
   REPORT_ADVISOR_MODEL:"",REPORT_ADVISOR_WORKER_PROVIDER:"anthropic",
   REPORT_ADVISOR_WORKER_MODEL:"claude-opus-5.5",WORKBUDDY_POWER_MODEL:""}),
  smartFuncImpl:async req=>{
   called++;
   assert.equal(req.provider,"workbuddy");assert.equal(req.tier,"power");
   assert.equal(req.model,"minimax-m4");
   return response();
  }
 });
 assert.equal(called,1);assert.equal(result.status,"completed");assert.equal(result.findings_count,1);
 assert.equal(result.disposition_output,"runs/test/report-advisor-disposition.json");
 const review=JSON.parse(await fs.readFile(path.join(runRoot,"report-advisor-review.json"),"utf8"));
 assert.equal(review.status,"completed");assert.equal(review.advisor_tier,"power");
 const disposition=JSON.parse(await fs.readFile(path.join(runRoot,"report-advisor-disposition.json"),"utf8"));
 assert.equal(disposition.dispositions.length,1);assert.equal(disposition.dispositions[0].decision,"pending");
 const events=(await fs.readFile(path.join(runRoot,"execution-events.jsonl"),"utf8")).trim().split(/\r?\n/).map(JSON.parse);
 assert.ok(events.some(item=>item.event_type==="model_call"&&item.task_type==="report-advisor"&&item.status==="completed"));
 const run=JSON.parse(await fs.readFile(path.join(runRoot,"run.json"),"utf8"));
 assert.ok(run.outputs.some(item=>item.type==="report-advisor-review"));
 assert.ok(run.outputs.some(item=>item.type==="report-advisor-disposition"));
});

test("Report Advisor 辅助分析输入变化时不能复用旧审阅",async()=>{
  const root=await fixture(),runRoot=path.join(root,"runs","test");
  await fs.writeFile(path.join(runRoot,"run.json"),JSON.stringify({
    run_id:"test",status:"in_progress",execution:{data_policy:"public-research-material"},outputs:[]
  }));
  await fs.writeFile(path.join(root,"context.json"),JSON.stringify({
    execution:{active_run_id:"test",runs:[{run_id:"test",outputs:[]}]}
  }));
  await fs.writeFile(path.join(runRoot,"smart-function-preflight.json"),JSON.stringify({
    schema_version:1,status:"available",selected_provider:"workbuddy",
    checked_at:new Date(Date.now()-60000).toISOString(),expires_at:new Date(Date.now()+3600000).toISOString(),
    attempts:[{provider:"workbuddy",status:"available"}]
  }));
  for(const name of ["analysis.md","insight-map.md","claim-evidence-matrix.md","report-brief.md"])
    await fs.writeFile(path.join(runRoot,name),"辅助材料初稿");
  await fs.writeFile(path.join(runRoot,"research-journal.md"),
    "## "+new Date(Date.now()-30000).toISOString()+"\n- 类型：report\n- 摘要：报告 checkpoint\n");
  await fs.writeFile(path.join(runRoot,"execution-events.jsonl"),"");
  let calls=0;
  const args={
    workdir:root,runId:"test",
    env:env({REPORT_ADVISOR_DATA_POLICY:"public-research-material",REPORT_ADVISOR_PROVIDER:"",
      REPORT_ADVISOR_MODEL:"",REPORT_ADVISOR_WORKER_PROVIDER:"anthropic",
      REPORT_ADVISOR_WORKER_MODEL:"claude-opus-5.5",WORKBUDDY_POWER_MODEL:""}),
    smartFuncImpl:async()=>{calls+=1;return response();}
  };
  const first=await prepareReportAdvisorForRun(args);
  assert.equal(first.status,"completed");
  const second=await prepareReportAdvisorForRun(args);
  assert.equal(second.reused,true);
  assert.equal(calls,1);
  await fs.writeFile(path.join(runRoot,"claim-evidence-matrix.md"),"辅助材料已更新，出现新的反例。");
  const third=await prepareReportAdvisorForRun(args);
  assert.equal(third.status,"completed");
  assert.equal(third.reused,false);
  assert.equal(calls,2);
});

test("必需的 Report Advisor 请求失败时仍记录为真实 model_call",async()=>{
  const root=await fixture();
  const record=await runReportAdvisor(options(root,{executionPolicy:"required"}),async()=>{
    throw new Error("模型服务不可用");
  },env());
  assert.equal(record.status,"blocked");
  assert.equal(record.model_call_attempted,true);
  const events=(await fs.readFile(path.join(root,"runs","test","execution-events.jsonl"),"utf8"))
    .trim().split(/\r?\n/).map(JSON.parse);
  assert.ok(events.some(item=>item.event_type==="model_call"&&item.status==="blocked"&&item.model_call_attempted===true));
});

test("report checkpoint 在未配置数据策略时生成 skipped 记录且不会调用模型",async()=>{
 const root=await fixture(),runRoot=path.join(root,"runs","test");
 await fs.writeFile(path.join(runRoot,"run.json"),JSON.stringify({run_id:"test",status:"in_progress",execution:{},outputs:[]}));
 await fs.writeFile(path.join(root,"context.json"),JSON.stringify({execution:{active_run_id:"test",runs:[{run_id:"test",outputs:[]}]}}));
 await fs.writeFile(path.join(runRoot,"smart-function-preflight.json"),JSON.stringify({
  schema_version:1,status:"available",selected_provider:"workbuddy",
  checked_at:new Date(Date.now()-60000).toISOString(),expires_at:new Date(Date.now()+3600000).toISOString(),
  attempts:[{provider:"workbuddy",status:"available"}]
 }));
 let called=false;
 const result=await prepareReportAdvisorForRun({
  workdir:root,runId:"test",
  env:env({REPORT_ADVISOR_DATA_POLICY:"",REPORT_ADVISOR_PROVIDER:""}),
  smartFuncImpl:async()=>{called=true;return response();}
 });
 assert.equal(called,false);assert.equal(result.status,"skipped");
 assert.match(result.reason,/未明确指定 Advisor 数据策略/);
 await fs.access(path.join(runRoot,"report-advisor-review.json"));
 const events=(await fs.readFile(path.join(runRoot,"execution-events.jsonl"),"utf8")).trim().split(/\r?\n/).map(JSON.parse);
 assert.ok(events.some(item=>item.event_type==="model_task"&&item.task_type==="report-advisor"&&item.status==="skipped"));
 assert.ok(!events.some(item=>item.event_type==="model_call"&&item.task_type==="report-advisor"));
});

test("Copilot Advisor 不允许 auto",()=>{
 const result=resolveConfiguration({REPORT_ADVISOR_PROVIDER:"copilot",REPORT_ADVISOR_WORKER_PROVIDER:"anthropic",REPORT_ADVISOR_WORKER_MODEL:"claude-opus-5.5",REPORT_ADVISOR_MODEL:"auto"});
 assert.equal(result.available,false);assert.match(result.reason,/不能使用 auto/);
});

test("WorkBuddy Advisor 拒绝非 Power 模型",()=>{
 const result=resolveConfiguration(env({REPORT_ADVISOR_MODEL:"kimi-k3.2-flash"}));
 assert.equal(result.available,false);
 assert.match(result.reason,/Power 模型配置/);
});

test("拒绝上下文路径越界",async()=>{
 const root=await fixture(),outside=await fs.mkdtemp(path.join(os.tmpdir(),"advisor-outside-"));
 await fs.writeFile(path.join(outside,"private.md"),"private");
 await assert.rejects(runReportAdvisor(options(root,{contextFiles:[path.relative(root,path.join(outside,"private.md"))]}),async()=>response(),env()),/越界/);
});

test("Advisor 输出必须符合严格 Schema",()=>{
 assert.throws(()=>REVIEW_SCHEMA.parse({recommendation:"accept"}));
});

test("Report Advisor 归一化单元素数组，且默认超时为 120 秒", async () => {
 const root=await fixture();
 const {parseAdvisorResult}=require("./report-advisor");
 assert.deepEqual(parseAdvisorResult(REVIEW_SCHEMA,[response()]),response());
 assert.throws(()=>parseAdvisorResult(REVIEW_SCHEMA,[response().findings[0]]));
 const resultRecord=await runReportAdvisor(options(root,{output:"runs/test/timeout-review.json"}),async req=>{
  assert.equal(req.timeoutMs,120000);
  return response();
 },env());
 assert.equal(resultRecord.status,"completed");
});

test("Report Advisor 只复用报告简报和 Claim 矩阵；失败 SHA 不重复调用并保留旧版本", async () => {
 const root=await fixture(),runRoot=path.join(root,"runs","test");
 await fs.writeFile(path.join(runRoot,"run.json"),JSON.stringify({
  run_id:"test",status:"in_progress",execution:{data_policy:"public-research-material"},outputs:[]
 }));
 await fs.writeFile(path.join(root,"context.json"),JSON.stringify({
  execution:{active_run_id:"test",runs:[{run_id:"test",outputs:[]}]}
 }));
 await fs.writeFile(path.join(runRoot,"smart-function-preflight.json"),JSON.stringify({
  schema_version:1,status:"available",selected_provider:"workbuddy",
  checked_at:new Date(Date.now()-60000).toISOString(),expires_at:new Date(Date.now()+3600000).toISOString(),
  attempts:[{provider:"workbuddy",status:"available"}]
 }));
 for(const name of ["analysis.md","insight-map.md","claim-evidence-matrix.md","report-brief.md"])
  await fs.writeFile(path.join(runRoot,name),"辅助材料");
 await fs.writeFile(path.join(runRoot,"research-journal.md"),
  "## "+new Date(Date.now()-30000).toISOString()+"\n- 类型：report\n- 摘要：报告 checkpoint\n");
 await fs.writeFile(path.join(runRoot,"execution-events.jsonl"),"");
 let calls=0;
 const args={
  workdir:root,runId:"test",
  env:env({REPORT_ADVISOR_DATA_POLICY:"public-research-material",REPORT_ADVISOR_PROVIDER:"",
   REPORT_ADVISOR_MODEL:"",REPORT_ADVISOR_WORKER_PROVIDER:"anthropic",
   REPORT_ADVISOR_WORKER_MODEL:"claude-opus-5.5",WORKBUDDY_POWER_MODEL:""}),
  smartFuncImpl:async req=>{
   calls+=1;
   const paths=req.context.sources.map(item=>item.path);
   assert.deepEqual(paths,[
    "runs/test/report.md",
    "runs/test/report-brief.md",
    "runs/test/claim-evidence-matrix.md"
   ]);
   if(calls===1)return response();
   throw new Error("模拟报告顾问超时");
  }
 };
 const first=await prepareReportAdvisorForRun(args);
 assert.equal(first.status,"completed");
 await fs.appendFile(path.join(runRoot,"report.md"),"\n新增修订。\n");
 const second=await prepareReportAdvisorForRun(args);
 assert.equal(second.status,"failed");
 const third=await prepareReportAdvisorForRun(args);
 assert.equal(third.status,"failed");
 assert.equal(third.reused,true);
 assert.equal(calls,2);
 const historyDir=path.join(runRoot,"advisor-history");
 const history=await fs.readdir(historyDir);
 const reviewName=history.find(name=>name.startsWith("report-advisor-review-"));
 assert.ok(reviewName);
 assert.ok(history.some(name=>name.startsWith("report-advisor-disposition-")));
 const preserved=JSON.parse(await fs.readFile(path.join(historyDir,reviewName),"utf8"));
 assert.equal(preserved.status,"completed");
});
