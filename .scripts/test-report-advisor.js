"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs/promises");
const os=require("node:os");
const path=require("node:path");
const {REVIEW_SCHEMA,resolveConfiguration,runReportAdvisor}=require("./report-advisor");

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
  unresolvedQuestions:["目标租户的连接器权限尚未实测。"],confidence:0.82};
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
 const events=(await fs.readFile(path.join(root,"runs","test","execution-events.jsonl"),"utf8")).trim().split(/\\r?\\n/).map(line=>JSON.parse(line));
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
 assert.match(sameModel.reason,/不能使用同一供应商的同一模型/);
});

test("Report Advisor 从本轮启动检测读取 Provider，并记录 Power 路由",async()=>{
 const root=await fixture();
 const profilePath="runs/test/smart-function-preflight.json";
 await fs.writeFile(path.join(root,profilePath),JSON.stringify({
  schema_version:1,status:"available",selected_provider:"copilot",
  checked_at:"2026-12-30T00:00:00.000Z",expires_at:"2026-12-31T00:00:00.000Z",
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
