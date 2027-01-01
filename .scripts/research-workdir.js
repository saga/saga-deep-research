#!/usr/bin/env node
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const{sourceIndex,validateTopic,auditTopicRuns}=require("./check-topic-consistency");
const{inspectReportQuality}=require("./check-report-quality");
const{verifyNoAiSlopReview}=require("./check-no-ai-slop");
const{
  REQUIRED_DIRECTORIES, RUN_STATES, ACCEPTED_GATE_DECISIONS, LIFECYCLE_CONTRACT_VERSION,
  CHECKPOINTS_REQUIRING_FILES, isWithin, isUtcIsoTimestamp, validateDeliveryArtifacts
}=require("./lib/research-contract");
const{findMarkdownTable}=require("./lib/markdown");
function assertSupportedNode(version=process.version){
  const parts=String(version).replace(/^v/,"").split(".").slice(0,3).map(Number);
  if(parts.length!==3||parts.some(value=>!Number.isInteger(value)))throw new Error("无法识别 Node.js 版本："+version);
  const current=parts[0]*1000000+parts[1]*1000+parts[2],minimum=26*1000000+12*1000+1;
  if(current<minimum)throw new Error("项目要求 Node.js >=26.12.1，当前为 "+version+"；请切换到项目指定版本后再启动或完成研究运行。");
}
const CONTEXT_TEMPLATE={
  "schema_version": "1.0.0",
  "context_id": "sample-topic",
  "status": "draft",
  "updated_at": null,
  "language": "zh-CN",
  "topic": {
    "title": "在此填写研究主题",
    "slug": "sample-topic",
    "question": "用一到三句话描述本次研究必须回答的核心问题。",
    "background": "说明问题产生的背景，以及已有认知。",
    "decision_or_use": "说明研究结果将用于什么决策、设计或行动。"
  },
  "scope": {
    "include": [],
    "exclude": [],
    "time_range": {
      "from": null,
      "to": null,
      "as_of": null
    },
    "geography": [],
    "domains": [],
    "definitions": []
  },
  "research_plan": {
    "questions": [],
    "directions": [],
    "exploration_leads": [],
    "success_criteria": [],
    "deliverables": [
      {
        "type": "report",
        "path": "report.md",
        "status": "pending"
      }
    ]
  },
  "constraints": {
    "must": [],
    "must_not": [],
    "preferred_sources": [],
    "source_exclusions": [],
    "budget": {
      "max_search_calls": null,
      "max_parallel_agents": null,
      "notes": null
    }
  },
  "project_context": {
    "facts": [],
    "existing_systems": [],
    "architecture_decisions": [],
    "assumptions": []
  },
  "evidence": {
    "important_sources": [],
    "verified_findings": [],
    "disputed_findings": [],
    "evidence_gaps": []
  },
  "analysis": {
    "quantitative_inputs": [],
    "definitions_and_units": [],
    "calculations": [],
    "limitations": []
  },
  "decisions": [],
  "artifacts": {
    "working_files": [],
    "final_outputs": [],
    "external_references": []
  },
  "execution": {
    "active_skill": "deep-research",
    "loaded_skills": [],
    "completed_steps": [],
    "pending_steps": [],
    "blocked_items": [],
    "gate_reviews": [],
    "model_routing": null,
    "active_run_id": null,
    "runs": []
  },
  "handoff": {
    "current_summary": null,
    "current_run_id": null,
    "current_run_status": null,
    "next_actions": [],
    "open_questions": []
  }
};
const ARCHIVE_AUDIT_STATES=new Set(["captured","partial","restricted"]);
const ACQUIRED_SOURCE_STATES=new Set(["已收集","已获取","已阅读","已核对","已核对原文","已复核","摘要已收集","受限"]);
const STAGES=new Set(["init","intake","plan","sources","analysis","report","delivery"]);
const inside=isWithin;
function resolveWorkdir(repoRoot,input){const root=path.resolve(repoRoot),dir=path.resolve(root,input);if(!inside(root,dir)||dir===root)throw new Error("研究工作目录必须位于仓库内部，且不能是仓库根目录。");return dir;}
function readJson(file,label){try{return JSON.parse(fs.readFileSync(file,"utf8"));}catch(e){throw new Error(label+" JSON 无法读取或解析："+e.message);}}
function writeNewJson(file,value){const fd=fs.openSync(file,"wx");try{fs.writeFileSync(fd,JSON.stringify(value,null,2)+"\n","utf8");}finally{fs.closeSync(fd);}}
function writeJsonAtomic(file,value){const tmp=file+".tmp-"+process.pid;fs.writeFileSync(tmp,JSON.stringify(value,null,2)+"\n",{flag:"wx"});fs.renameSync(tmp,file);}
function verifyBootstrap({topicDir}){const errors=[],file=path.join(topicDir,"context.json");if(!fs.existsSync(file))errors.push("研究工作目录根目录缺少 context.json");let context=null;if(fs.existsSync(file)){try{context=readJson(file,"context.json");}catch(e){errors.push(e.message);}}if(context){const slug=path.basename(topicDir);if(!context.context_id)errors.push("context.json 缺少 context_id");if(!context.topic||context.topic.slug!==slug)errors.push("context.json 的 topic.slug 必须与研究工作目录名一致："+slug);if(!context.execution||typeof context.execution!=="object")errors.push("context.json 缺少 execution 对象");}for(const rel of REQUIRED_DIRECTORIES){const d=path.join(topicDir,rel);if(!fs.existsSync(d)||!fs.statSync(d).isDirectory())errors.push("缺少必需子目录："+rel);}return{errors,context};}
function initResearchWorkdir({repoRoot,workdir,title,question,now=new Date()}){const root=path.resolve(repoRoot),dir=resolveWorkdir(root,workdir),file=path.join(dir,"context.json");fs.mkdirSync(dir,{recursive:true});if(!fs.existsSync(file)){if(fs.readdirSync(dir).length>0)throw new Error("研究工作目录已有其他文件或子目录，但缺少 context.json。为避免事后补建并伪造初始化顺序，已停止；请显式修复历史目录。");const c=JSON.parse(JSON.stringify(CONTEXT_TEMPLATE)),slug=path.basename(dir);c.context_id=slug;c.topic=c.topic||{};c.topic.slug=slug;if(title)c.topic.title=title;if(question)c.topic.question=question;c.status="draft";c.updated_at=now.toISOString().slice(0,10);writeNewJson(file,c);}else{const c=readJson(file,"context.json"),slug=path.basename(dir);if(!c.topic||c.topic.slug!==slug)throw new Error("context.json 的 topic.slug 必须与研究工作目录名一致；拒绝自动改写已有研究身份。");if(!c.context_id)throw new Error("context.json 缺少 context_id。");}for(const rel of REQUIRED_DIRECTORIES){const d=path.join(dir,rel);fs.mkdirSync(d,{recursive:true});if(fs.readdirSync(d).length===0){const keep=path.join(d,".gitkeep");if(!fs.existsSync(keep))fs.writeFileSync(keep,"",{flag:"wx"});}}const verification=verifyBootstrap({repoRoot:root,topicDir:dir});return{...verification,passed:verification.errors.length===0};}

const RUN_SUPPORT_TEMPLATES = {
  "research-journal.md": "# 研究关键进展\n\n只记录重要决策、阶段结果和交接；普通搜索、阅读和工具操作不记流水账。\n\n"
};
function ensureRunSupportFiles(topicDir,runId,{reconstructed=false}={}) {
  const root=path.join(topicDir,"runs",runId),created=[];
  for(const [name,template] of Object.entries(RUN_SUPPORT_TEMPLATES)) {
    const file=path.join(root,name);
    if(!fs.existsSync(file)) {
      const note=reconstructed ? "\n> 持久化机制迁移时补建；这里只记录能够从已有文件重建的信息，不表示历史阶段曾实时 checkpoint。\n\n" : "\n> 本文件由 run:init 建立。按检索批次、阶段完成和重大判断记录进展，不做逐项操作流水账。\n\n";
      fs.writeFileSync(file,template+note,{flag:"wx"});created.push(name);
    }
  }
  // 机器事件日志仅在实际调用 Smart Function 等能力时按需创建。
  return created;
}
function journalHasType(runRoot,type) {
  const file=path.join(runRoot,"research-journal.md");
  return fs.existsSync(file)&&fs.readFileSync(file,"utf8").split(/\r?\n/).includes("- 类型："+type);
}
function insightRowCount(file) {
  if(!fs.existsSync(file))return 0;
  const table=findMarkdownTable(fs.readFileSync(file,"utf8"),headers=>headers.includes("ID")&&headers.includes("洞察命题"));
  return table?table.rows.filter(row=>/^I\d{2,}$/.test(row.values[table.headers.indexOf("ID")]||"")).length:0;
}
function recordCheckpoint({repoRoot,workdir,runId,type,summary,details="",sourceIds=[],paths=[],now=new Date()}) {
  const topicDir=resolveWorkdir(repoRoot,workdir),bootstrap=verifyBootstrap({repoRoot,topicDir});
  if(bootstrap.errors.length)throw new Error("研究工作目录未通过初始化校验："+bootstrap.errors.join("；"));
  const runCheck=verifyRunBootstrap({topicDir,runId});
  if(!runCheck.passed)throw new Error(runCheck.errors.join("；"));
  if(runCheck.run&&runCheck.run.status==="completed")throw new Error("completed 运行不可继续写入 checkpoint；请创建新 run，或显式执行 reopen 并记录原因。");
  const allowed=new Set(["plan","search","source","analysis","calculation","decision","scope","gate","report","handoff","tool-error","note"]);
  if(!allowed.has(type))throw new Error("checkpoint type 无效："+type);
  if(!summary||!summary.trim())throw new Error("--summary 不能为空。");
  if(CHECKPOINTS_REQUIRING_FILES.has(type)&&(!Array.isArray(paths)||paths.length===0))throw new Error(type+" checkpoint 必须通过 --path 登记至少一个已落盘文件。");
  ensureRunSupportFiles(topicDir,runId,{reconstructed:true});
  const safePaths=[];
  for(const item of paths) {
    const absolute=path.resolve(topicDir,item),relative=path.relative(topicDir,absolute);
    if(relative===".."||relative.startsWith(".."+path.sep)||path.isAbsolute(relative))throw new Error("checkpoint 文件路径越出研究工作目录："+item);
    if(!fs.existsSync(absolute)||!fs.statSync(absolute).isFile())throw new Error("checkpoint 必须指向已落盘的普通文件："+item);
    safePaths.push(path.relative(topicDir,absolute).split(path.sep).join("/"));
  }
  const timestamp=now.toISOString(),journal=path.join(topicDir,"runs",runId,"research-journal.md");
  const block=["## "+timestamp,"- 类型："+type,"- 摘要："+summary.trim(),details.trim()?"- 详情："+details.trim():null,sourceIds.length?"- 来源 ID："+sourceIds.join("、"):null,safePaths.length?"- 文件："+safePaths.join("、"):null,"- 记录方式：research:checkpoint",""].filter(Boolean).join("\n")+"\n";
  fs.appendFileSync(journal,block,"utf8");
  const runRoot=path.join(topicDir,"runs",runId);
  const runFile=path.join(runRoot,"run.json"),run=readJson(runFile,"run.json");
  run.execution=run.execution||{};
  run.execution.persistence=run.execution.persistence||{status:"active",journal_path:"runs/"+runId+"/research-journal.md"};
  if(run.status==="planned")run.status="in_progress";
  if(type!=="note"){
    run.execution.checkpoint_count=(run.execution.checkpoint_count||0)+1;
    run.execution.last_checkpoint_at=timestamp;
    run.execution.last_checkpoint_type=type;
    run.execution.last_checkpoint_summary=summary.trim();
  }
  run.execution.last_journal_entry_at=timestamp;
  writeJsonAtomic(runFile,run);
  const contextFile=path.join(topicDir,"context.json"),context=readJson(contextFile,"context.json");
  context.execution=context.execution||{};
  context.execution.latest_journal_entry={run_id:runId,at:timestamp,type,summary:summary.trim(),journal_path:"runs/"+runId+"/research-journal.md"};
  if(type!=="note")context.execution.latest_checkpoint={run_id:runId,at:timestamp,type,summary:summary.trim(),journal_path:"runs/"+runId+"/research-journal.md"};
  const runSummary=(context.execution.runs||[]).find(item=>item.run_id===runId);
  if(runSummary){
    if(runSummary.status==="planned")runSummary.status="in_progress";
    if(type!=="note")runSummary.last_checkpoint_at=timestamp;
    runSummary.last_journal_entry_at=timestamp;
    runSummary.checkpoint_count=run.execution.checkpoint_count||0;
  }
  if(context.status==="draft")context.status="in_progress";
  context.handoff=context.handoff||{};context.handoff.current_run_id=runId;context.handoff.current_run_status=run.status;
  writeJsonAtomic(contextFile,context);
  return{passed:true,runId,at:timestamp,checkpointCount:run.execution.checkpoint_count||0,journalPath:"runs/"+runId+"/research-journal.md",recordType:type};
}
function requireCheckpoint(runRoot,types,errors,stage) {
  for(const type of types)if(!journalHasType(runRoot,type))errors.push(stage+" 阶段缺少持久化 checkpoint："+type+"；不得只把过程留在模型上下文。");
}

function verifyRunBootstrap({topicDir,runId}){const root=path.join(topicDir,"runs",runId),file=path.join(root,"run.json"),errors=[];if(!fs.existsSync(root)||!fs.statSync(root).isDirectory())errors.push("缺少运行目录：runs/"+runId);if(!fs.existsSync(file))errors.push("运行目录必须先创建 run.json：runs/"+runId+"/run.json");let run=null;if(fs.existsSync(file)){try{run=readJson(file,"run.json");if(run.run_id!==runId)errors.push("run.json.run_id 与目录名不一致。");}catch(e){errors.push(e.message);}}return{passed:errors.length===0,errors,runId,run};}
function initResearchRun({repoRoot,workdir,runId,kind,scopeMode,now=new Date()}){assertSupportedNode();const dir=resolveWorkdir(repoRoot,workdir),init=verifyBootstrap({repoRoot,topicDir:dir});if(init.errors.length)throw new Error("研究工作目录尚未通过初始化 Gate：\n"+init.errors.join("\n"));if(!runId||!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(runId))throw new Error("必须提供合法的 --run <run-id>。");const cfile=path.join(dir,"context.json"),c=readJson(cfile,"context.json");c.execution=c.execution||{};c.execution.runs=Array.isArray(c.execution.runs)?c.execution.runs:[];const root=path.join(dir,"runs",runId),file=path.join(root,"run.json"),prev=c.execution.active_run_id||c.execution.latest_run_id||(c.execution.runs.slice().reverse().find(x=>x&&["completed","in_progress","planned"].includes(x.status))||{}).run_id||null,previous=c.execution.runs.find(x=>x.run_id===prev)||null;if(fs.existsSync(file)){const existing=readJson(file,"run.json");if(existing.run_id!==runId)throw new Error("已有 run.json 与目录名不一致。");if(existing.status==="completed")throw new Error("completed 运行不可通过 run:init 重新激活；请创建新 run，或使用 reopen --reason 明确恢复。");if(!c.execution.runs.some(x=>x.run_id===runId))c.execution.runs.push({run_id:runId,path:"runs/"+runId+"/",manifest:"runs/"+runId+"/run.json",kind:existing.kind,status:existing.status,started_at:existing.started_at});c.execution.active_run_id=runId;c.handoff=c.handoff||{};c.handoff.current_run_id=runId;c.handoff.current_run_status=existing.status;writeJsonAtomic(cfile,c);if(existing.lifecycle_contract!==LIFECYCLE_CONTRACT_VERSION)ensureRunSupportFiles(dir,runId,{reconstructed:true});return verifyRunBootstrap({topicDir:dir,runId});}if(fs.existsSync(root)&&fs.readdirSync(root).length>0)throw new Error("运行目录已有文件但缺少 run.json；拒绝事后补建运行清单。");const runKind=kind||(previous?"rerun":"research"),mode=scopeMode||(previous?"reuse_existing":"new");if(!["research","rerun"].includes(runKind))throw new Error("--kind 只允许 research 或 rerun。");if(!["new","reuse_existing"].includes(mode))throw new Error("--scope-mode 只允许 new 或 reuse_existing。");if(mode==="reuse_existing"&&!previous)throw new Error("没有历史运行时不能使用 reuse_existing。");fs.mkdirSync(root,{recursive:true});const timestamp=now.toISOString(),date=timestamp.slice(0,10);writeNewJson(file,{schema_version:"1.0.0",lifecycle_contract:LIFECYCLE_CONTRACT_VERSION,run_id:runId,kind:runKind,status:"planned",started_at:timestamp,completed_at:null,previous_run:previous?{run_id:prev,path:previous.path||("runs/"+prev+"/"),preserved_as:"前序运行；不覆盖原始资料和交付物"}:null,scope:{mode,confirmed_by_user:false,rationale:mode==="reuse_existing"?"沿用既有已确认范围作为执行假设；不是本轮重新确认。实质范围变化必须重新确认。":"新建研究运行；用户给出的范围写入 context.json，不将脚本推断视为用户确认。"},execution:{model_tiers:{flash:null,normal:null,power:null},model_tiers_note:null,actual_execution:null,limits:[],runtime_environment:{node:process.version,platform:process.platform,arch:process.arch}},outputs:[],archive_audit:{status:"not_captured",note:"研究资料获取后，按来源索引与原始材料保存规则更新。"}});c.status="in_progress";c.updated_at=date;c.execution.active_run_id=runId;c.execution.runs.push({run_id:runId,path:"runs/"+runId+"/",manifest:"runs/"+runId+"/run.json",kind:runKind,status:"planned",started_at:timestamp,previous_run:previous?{run_id:prev,path:previous.path||("runs/"+prev+"/")}:null,scope:{mode,confirmed_by_user:false}});c.handoff=c.handoff||{};c.handoff.current_run_id=runId;c.handoff.current_run_status="planned";writeJsonAtomic(cfile,c);return verifyRunBootstrap({topicDir:dir,runId});}
function registerRunOutput(topicDir, runId, type, relativePath) {
  const runFile = path.join(topicDir, "runs", runId, "run.json");
  const run = readJson(runFile, "run.json");
  run.outputs = Array.isArray(run.outputs) ? run.outputs : [];
  const existing = run.outputs.find(item => item && item.type === type);
  const output = { type, path: relativePath };
  if (existing) Object.assign(existing, output);
  else run.outputs.push(output);
  writeJsonAtomic(runFile, run);
}

async function initializeSmartRuntimeForRun({
  repoRoot,
  workdir,
  runId,
  localOnly = false,
  env = process.env,
  smartFuncImpl,
  now = new Date(),
} = {}) {
  const topicDir = resolveWorkdir(repoRoot, workdir);
  const runRoot = path.join(topicDir, "runs", runId);
  const runFile = path.join(runRoot, "run.json");
  if (!fs.existsSync(runFile)) throw new Error("启动检测前必须先创建 run.json。");
  const run = readJson(runFile, "run.json");
  const context = readJson(path.join(topicDir, "context.json"), "context.json");
  if (context.execution && context.execution.active_run_id && context.execution.active_run_id !== runId) {
    throw new Error("Smart Function 启动检测只能绑定当前 active_run_id。");
  }
  const policy = (run.execution && run.execution.data_policy)
    || context.data_policy
    || (context.scope && context.scope.data_policy)
    || (context.security && context.security.data_policy)
    || (context.execution && context.execution.data_policy)
    || (context.constraints && context.constraints.data_policy);
  const shouldStayLocal = localOnly || policy === "local-only";
  const relativePath = "runs/" + runId + "/smart-function-preflight.json";
  const outputPath = path.join(topicDir, relativePath);

  const { getGlobalProfilePath, loadRuntimeProfile } = require("./smart-runtime");
  if (!shouldStayLocal) {
    const existing = await loadRuntimeProfile(outputPath, now.getTime());
    if (existing.available) {
      registerRunOutput(topicDir, runId, "smart-function-preflight", relativePath);
      return { profile: existing.profile, reused: true, output: relativePath };
    }
  }

  const { runSmartPreflight } = require("./smart-preflight");
  const profile = await runSmartPreflight({
    env,
    smartFuncImpl,
    outputPath,
    localOnly: shouldStayLocal,
    globalProfilePath: getGlobalProfilePath(env),
    eventWorkdir: topicDir,
    eventReference: relativePath,
    now,
  });
  registerRunOutput(topicDir, runId, "smart-function-preflight", relativePath);
  return { profile, reused: false, output: relativePath };
}

function gateRecords(c,name,runId){
  const records=c.execution&&c.execution.gate_reviews||[];
  const acceptedNames=name==="Final Review"?new Set(["Final Review","Gate 5"]):new Set([name]);
  return records.filter(x=>x&&acceptedNames.has(x.gate)&&(!runId||x.run_id===runId))
    .sort((a,b)=>Date.parse(a.reviewed_at||"")-Date.parse(b.reviewed_at||""));
}
function gateRecord(c,name,runId){const found=gateRecords(c,name,runId);return found[found.length-1]||null;}
function requireGateDecisions(c,names,runId,errors){
  for(const name of names){
    const last=gateRecord(c,name,runId);
    if(!last){errors.push("尚未记录 "+name+" 的独立 Gate 决策。");continue;}
    if(!ACCEPTED_GATE_DECISIONS.has(last.decision))errors.push(name+" 未放行，当前决策为："+last.decision);
    if(!isUtcIsoTimestamp(last.reviewed_at))errors.push(name+" 缺少有效的 reviewed_at（必须是 UTC ISO 8601、以 Z 结尾）。");
  }
}
function requireReportReviewHash(c,runId,reportPath,errors){
  const gate=gateRecord(c,"Final Review",runId);
  if(!gate){errors.push("尚未记录 Final Review。");return;}
  if(!ACCEPTED_GATE_DECISIONS.has(gate.decision))errors.push("Final Review 未放行，当前决策为："+gate.decision);
  if(!isUtcIsoTimestamp(gate.reviewed_at))errors.push("Final Review 缺少有效 UTC reviewed_at。");
  if(!fs.existsSync(reportPath)){errors.push("Final Review 审查对象 report.md 不存在。");return;}
  const actual=crypto.createHash("sha256").update(fs.readFileSync(reportPath)).digest("hex");
  if(!gate.reviewed_report_sha256)errors.push("Final Review 缺少 reviewed_report_sha256。");
  else if(gate.reviewed_report_sha256!==actual)errors.push("report.md 在 Final Review 后发生实质变化；必须对受影响内容定向复审。");
}
function journalCheckpointTimes(runRoot,type){
  const file=path.join(runRoot,"research-journal.md");if(!fs.existsSync(file))return[];
  const entries=fs.readFileSync(file,"utf8").split(/^## /m).slice(1),times=[];
  for(const entry of entries){
    const lines=entry.split(/\r?\n/);
    if(lines.some(line=>line.trim()==="- 类型："+type)){const at=Date.parse(lines[0]);if(Number.isFinite(at))times.push(at);}
  }
  return times.sort((a,b)=>a-b);
}
function checkGateCheckpointOrder(c,names,runId,runRoot,type,mode,errors){
  const times=journalCheckpointTimes(runRoot,type);
  if(!times.length){errors.push("缺少 "+type+" checkpoint，无法核验阶段顺序。");return;}
  for(const name of names){
    const records=gateRecords(c,name,runId);
    const gate=records[records.length-1]||null;
    const at=Date.parse(gate&&gate.reviewed_at||"");
    if(!Number.isFinite(at))continue;
    if(mode==="before"&&name==="Gate 4"&&type==="report"){
      const accepted=records.filter(item=>ACCEPTED_GATE_DECISIONS.has(item.decision));
      const initial=accepted.find(item=>!item.followup_of)||accepted[0];
      const latest=accepted[accepted.length-1];
      const initialAt=Date.parse(initial&&initial.reviewed_at||"");
      const latestAt=Date.parse(latest&&latest.reviewed_at||"");
      if(Number.isFinite(initialAt)&&initialAt>=times[0])errors.push("Gate 4 首次放行必须早于首个 report checkpoint。");
      if(Number.isFinite(latestAt)&&latestAt>=times[times.length-1])errors.push("Gate 4 最近一次放行（含定向复审）必须早于最后一个 report checkpoint；复审后必须重新登记 report checkpoint。");
    }else{
      if(mode==="before"&&at>=times[0])errors.push(name+" 必须早于首个 "+type+" checkpoint。");
      if(mode==="after"&&at<=times[times.length-1])errors.push(name+" 必须晚于最后一个 "+type+" checkpoint。");
    }
  }
}
function requireGateAfterGate(c,laterName,earlierName,runId,errors){
  const later=Date.parse((gateRecord(c,laterName,runId)||{}).reviewed_at||"");
  const earlier=Date.parse((gateRecord(c,earlierName,runId)||{}).reviewed_at||"");
  if(Number.isFinite(later)&&Number.isFinite(earlier)&&later<=earlier)errors.push(laterName+" 必须晚于 "+earlierName+" 放行。");
}
function meaningful(v){return typeof v==="string"&&!!v.trim()&&!["在此填写","用一到三句话","说明问题产生","说明研究结果将用于"].some(x=>v.includes(x));}
function resolveRun(dir,id,errors){if(!id){errors.push("此阶段必须通过 --run 指定 run-id。");return null;}if(!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(id)){errors.push("run-id 格式非法："+id);return null;}const root=path.join(dir,"runs",id),file=path.join(root,"run.json");if(!fs.existsSync(file)){errors.push("运行目录缺少 run.json："+path.relative(dir,file));return null;}let run;try{run=readJson(file,"run.json");}catch(e){errors.push(e.message);return null;}if(run.run_id!==id)errors.push("run.json.run_id 与目录名不一致。");if(!RUN_STATES.has(run.status))errors.push("run.json.status 无效："+run.status);return{id,root,run};}
function gateResearchStage({repoRoot,workdir,stage,runId=null}){
  const dir=resolveWorkdir(repoRoot,workdir),boot=verifyBootstrap({repoRoot,topicDir:dir}),errors=[...boot.errors],warnings=[],c=boot.context;
  if(!c||errors.length)return{passed:false,errors};
  if(!STAGES.has(stage))return{passed:false,errors:["未知 Gate 阶段："+stage]};
  if(stage==="init")return{passed:true,errors:[]};
  if(stage==="intake"){
    for(const field of ["title","question","decision_or_use"])if(!meaningful((c.topic||{})[field]))errors.push("intake 未完成：topic."+field+" 仍为空或模板占位内容。");
    return{passed:errors.length===0,errors,warnings};
  }
  const run=["plan","sources","analysis","report","delivery"].includes(stage)
    ?resolveRun(dir,runId||c.execution.active_run_id||c.execution.latest_run_id,errors):null;
  if(errors.length)return{passed:false,errors};
  if(run&&run.run.lifecycle_contract===LIFECYCLE_CONTRACT_VERSION){
    // 2.4.0 不再设置逐项来源/分析 Gate；它们合并进最终语义审查。
    if(["plan","sources","analysis"].includes(stage))return{passed:true,errors:[],warnings,runId:run.id};
    if(stage==="report"){
      const reportPath=path.join(run.root,"report.md");
      if(!fs.existsSync(reportPath))errors.push("当前运行缺少 report.md。");
      requireReportReviewHash(c,run.id,reportPath,errors);
      const quality=inspectReportQuality({topicDir:dir,runId:run.id});
      errors.push(...quality.errors.map(item=>"报告质量检查："+item));
      warnings.push(...(quality.warnings||[]).map(item=>"报告质量提示："+item));
      const slop=verifyNoAiSlopReview({reportPath,recordPath:path.join(run.root,"no-ai-slop-review.json"),rescan:false});
      errors.push(...slop.errors.map(item=>"no-ai-slop 检查："+item));
      const check=validateTopic({repoRoot:path.resolve(repoRoot),topicDir:dir,runId:run.id,stage:"report"});
      errors.push(...check.errors.map(item=>"报告引用/路径检查："+item));
      return{passed:errors.length===0,errors,warnings,runId:run.id};
    }
    if(stage==="delivery"){
      if(run.run.status!=="completed")errors.push("run.json.status 必须为 completed。");
      if(c.status!=="completed")errors.push("context.json.status 必须为 completed。");
      if(c.execution.latest_run_id!==run.id)errors.push("context.execution.latest_run_id 必须指向本轮已完成运行。");
      if(c.execution.active_run_id!==null&&c.execution.active_run_id!==undefined)errors.push("completed 运行不应继续占用 active_run_id。");
      requireReportReviewHash(c,run.id,path.join(run.root,"report.md"),errors);
      const slop=verifyNoAiSlopReview({reportPath:path.join(run.root,"report.md"),recordPath:path.join(run.root,"no-ai-slop-review.json"),rescan:false});
      errors.push(...slop.errors.map(item=>"no-ai-slop Gate："+item));
      errors.push(...validateDeliveryArtifacts({topicDir:dir,runRoot:run.root,run:run.run,context:c}));
      const check=validateTopic({repoRoot:path.resolve(repoRoot),topicDir:dir,runId:run.id,stage:"delivery",requireActiveRun:false});
      errors.push(...check.errors.map(item=>"交付检查："+item));
      return{passed:errors.length===0,errors,warnings,runId:run.id};
    }
  }
  // 2.1–2.3 运行按历史 Gate 与阶段契约继续校验。
  if(stage==="plan"){
    const p=c.research_plan||{};
    for(const field of ["questions","directions","success_criteria","deliverables"])if(!Array.isArray(p[field])||!p[field].length)errors.push("研究计划缺少非空字段：research_plan."+field);
    if(Array.isArray(p.deliverables))for(const[i,x]of p.deliverables.entries())if(!x||!x.type||!x.path)errors.push("research_plan.deliverables["+i+"] 必须包含 type 和 path。");
    requireGateDecisions(c,["Gate 0","Gate 1"],run&&run.id,errors);
    if(run){for(const name of ["research-journal.md","decision-log.md"])if(!fs.existsSync(path.join(run.root,name)))errors.push("运行缺少持久化文件："+name);requireCheckpoint(run.root,["plan"],errors,"plan");checkGateCheckpointOrder(c,["Gate 0","Gate 1"],run.id,run.root,"plan","after",errors);}
  }
  if(run&&stage==="sources"){
    const index=path.join(run.root,"source-index.md");
    if(!fs.existsSync(index))errors.push("运行目录缺少 source-index.md。");
    else{
      const md=fs.readFileSync(index,"utf8"),indexWarnings=[];
      sourceIndex(md,errors,indexWarnings,dir,{requireSameSourceGroup:run.run.lifecycle_contract==="2.3.0"});
      warnings.push(...indexWarnings);
    }
    requireGateDecisions(c,["Gate 2","Gate 3"],run.id,errors);
    requireCheckpoint(run.root,["search","source"],errors,"sources");
    checkGateCheckpointOrder(c,["Gate 2","Gate 3"],run.id,run.root,"source","after",errors);
  }
  if(run&&stage==="analysis"){
    for(const name of ["analysis.md","claim-evidence-matrix.md","insight-map.md"])if(!fs.existsSync(path.join(run.root,name)))errors.push("运行缺少分析产物："+name);
    if(insightRowCount(path.join(run.root,"insight-map.md"))===0)errors.push("洞察图至少需要一条可追溯洞察。");
    requireCheckpoint(run.root,["analysis"],errors,"analysis");
    requireGateDecisions(c,["Gate 2","Gate 3","Gate 4"],run.id,errors);
    checkGateCheckpointOrder(c,["Gate 2","Gate 3"],run.id,run.root,"analysis","before",errors);
    checkGateCheckpointOrder(c,["Gate 4"],run.id,run.root,"analysis","after",errors);
  }
  if(run&&stage==="report"){
    for(const name of ["analysis.md","source-index.md","report.md"])if(!fs.existsSync(path.join(run.root,name)))errors.push("运行目录缺少交付前文件："+name);
    requireGateDecisions(c,["Gate 2","Gate 3","Gate 4","Gate 5"],run.id,errors);
    requireReportReviewHash(c,run.id,path.join(run.root,"report.md"),errors);
    requireCheckpoint(run.root,["report"],errors,"report");
    checkGateCheckpointOrder(c,["Gate 0","Gate 1"],run.id,run.root,"plan","after",errors);
    checkGateCheckpointOrder(c,["Gate 2","Gate 3"],run.id,run.root,"source","after",errors);
    checkGateCheckpointOrder(c,["Gate 2","Gate 3"],run.id,run.root,"analysis","before",errors);
    checkGateCheckpointOrder(c,["Gate 4"],run.id,run.root,"report","before",errors);
    checkGateCheckpointOrder(c,["Gate 5"],run.id,run.root,"report","after",errors);
    const quality=inspectReportQuality({topicDir:dir,runId:run.id});errors.push(...quality.errors.map(item=>"报告质量 Gate："+item));warnings.push(...(quality.warnings||[]).map(item=>"报告质量提示："+item));
    const slop=verifyNoAiSlopReview({reportPath:path.join(run.root,"report.md"),recordPath:path.join(run.root,"no-ai-slop-review.json"),rescan:false});errors.push(...slop.errors.map(item=>"no-ai-slop Gate："+item));
    const check=validateTopic({repoRoot:path.resolve(repoRoot),topicDir:dir,runId:run.id,stage:"report"});errors.push(...check.errors.map(x=>"跨文件一致性检查失败："+x));
  }
  if(run&&stage==="delivery"){
    if(run.run.status!=="completed")errors.push("run.json.status 必须为 completed，当前为："+run.run.status);
    if(c.status!=="completed")errors.push("context.json.status 必须为 completed，当前为："+c.status);
    if(c.execution.latest_run_id!==run.id&&c.execution.active_run_id!==run.id)errors.push("context.json 当前运行指针不匹配。");
    requireGateDecisions(c,["Gate 0","Gate 1","Gate 2","Gate 3","Gate 4","Gate 5"],run.id,errors);
    if(gateRecord(c,"Gate 6",run.id)){requireGateDecisions(c,["Gate 6"],run.id,errors);requireGateAfterGate(c,"Gate 6","Gate 5",run.id,errors);checkGateCheckpointOrder(c,["Gate 6"],run.id,run.root,"handoff","before",errors);}
    requireReportReviewHash(c,run.id,path.join(run.root,"report.md"),errors);
    requireCheckpoint(run.root,["handoff"],errors,"delivery");
    checkGateCheckpointOrder(c,["Gate 2","Gate 3"],run.id,run.root,"analysis","before",errors);
    checkGateCheckpointOrder(c,["Gate 4"],run.id,run.root,"report","before",errors);
    checkGateCheckpointOrder(c,["Gate 5"],run.id,run.root,"report","after",errors);
    if(!run.run.archive_audit||!ARCHIVE_AUDIT_STATES.has(run.run.archive_audit.status)||!run.run.archive_audit.note||!run.run.archive_audit.note.trim())errors.push("archive_audit 必须使用 captured/partial/restricted 状态并填写说明。");
    if(!run.run.execution||!run.run.execution.actual_execution||!run.run.execution.actual_execution.trim())errors.push("actual_execution 缺失。");
    if(!run.run.execution||!run.run.execution.model_tiers_note||!run.run.execution.model_tiers_note.trim())errors.push("model_tiers_note 缺失。");
    const slop=verifyNoAiSlopReview({reportPath:path.join(run.root,"report.md"),recordPath:path.join(run.root,"no-ai-slop-review.json"),rescan:false});errors.push(...slop.errors.map(item=>"no-ai-slop Gate："+item));
    const check=validateTopic({repoRoot:path.resolve(repoRoot),topicDir:dir,runId:run.id,stage:"delivery",requireActiveRun:false});errors.push(...check.errors.map(x=>"跨文件一致性检查失败："+x));
  }
  return{passed:errors.length===0,errors,warnings,runId:run&&run.id};
}
function summarizeModelTiers(runRoot){
  const summary={flash:null,normal:null,power:null},file=path.join(runRoot,"execution-events.jsonl");
  if(!fs.existsSync(file))return summary;
  for(const [index,line] of fs.readFileSync(file,"utf8").split(/\r?\n/).entries()){
    if(!line.trim())continue;
    let event;
    try{event=JSON.parse(line);}catch(error){throw new Error("execution-events.jsonl 第 "+(index+1)+" 行 JSON 无效："+error.message);}
    if(event.event_type!=="model_call"||!["flash","fast","normal","power"].includes(event.requested_tier))continue;
    const tier=event.requested_tier==="fast"?"flash":event.requested_tier;
    const item=summary[tier]||(summary[tier]={call_count:0,providers:[],requested_models:[],actual_models:[]});
    item.call_count+=1;
    if(event.provider&&!item.providers.includes(event.provider))item.providers.push(event.provider);
    if(event.requested_model&&!item.requested_models.includes(event.requested_model))item.requested_models.push(event.requested_model);
    if(event.actual_model&&!item.actual_models.includes(event.actual_model))item.actual_models.push(event.actual_model);
  }
  return summary;
}
function completeResearchRunV24({repoRoot,workdir,runId,now=new Date()}){
  assertSupportedNode();
  const dir=resolveWorkdir(repoRoot,workdir),root=path.join(dir,"runs",runId),file=path.join(root,"run.json");
  if(!fs.existsSync(file))throw new Error("找不到运行清单："+file);
  const run=readJson(file,"run.json"),context=readJson(path.join(dir,"context.json"),"context.json"),errors=[];
  if(run.lifecycle_contract!==LIFECYCLE_CONTRACT_VERSION)throw new Error("当前简化完成逻辑仅适用于 "+LIFECYCLE_CONTRACT_VERSION+"。");
  if(!["planned","in_progress"].includes(run.status))throw new Error("只有 planned/in_progress 运行可以 complete，当前为："+run.status);
  requireReportReviewHash(context,runId,path.join(root,"report.md"),errors);
  errors.push(...validateDeliveryArtifacts({topicDir:dir,runRoot:root,run,context}));
  const slop=verifyNoAiSlopReview({reportPath:path.join(root,"report.md"),recordPath:path.join(root,"no-ai-slop-review.json"),rescan:false});
  errors.push(...slop.errors.map(message=>"no-ai-slop 检查失败："+message));
  const summary=(context.execution.runs||[]).find(item=>item.run_id===runId);
  if(!summary)errors.push("context.execution.runs 未登记当前 run。");
  else if(summary.status!==run.status)errors.push("context 与 run.json 的运行状态不一致。");
  if(context.execution.active_run_id!==runId)errors.push("context.execution.active_run_id 必须指向当前 run。");
  if(errors.length)throw new Error("运行不能 complete：\n"+errors.join("\n"));

  const at=now.toISOString();
  run.status="completed";run.completed_at=at;
  run.execution=run.execution||{};run.execution.completed_at=at;
  writeJsonAtomic(file,run);
  context.status="completed";context.updated_at=at.slice(0,10);
  context.execution=context.execution||{};
  context.execution.active_run_id=null;context.execution.latest_run_id=runId;
  context.handoff=context.handoff||{};
  context.handoff.current_run_id=runId;context.handoff.current_run_status="completed";
  if(summary){summary.status="completed";summary.completed_at=at;}
  writeJsonAtomic(path.join(dir,"context.json"),context);
  return{passed:true,runId,completedAt:at};
}
function completeResearchRun({repoRoot,workdir,runId,now=new Date()}){
  const initialFile=path.join(resolveWorkdir(repoRoot,workdir),"runs",runId,"run.json");
  if(fs.existsSync(initialFile)&&readJson(initialFile,"run.json").lifecycle_contract===LIFECYCLE_CONTRACT_VERSION)
    return completeResearchRunV24({repoRoot,workdir,runId,now});
  assertSupportedNode();
  const dir=resolveWorkdir(repoRoot,workdir),root=path.join(dir,"runs",runId),file=path.join(root,"run.json");
  if(!fs.existsSync(file))throw new Error("找不到运行清单："+file);
  const run=readJson(file,"run.json"),context=readJson(path.join(dir,"context.json"),"context.json"),errors=[];
  if(!["planned","in_progress"].includes(run.status))throw new Error("只有 planned/in_progress 运行可以 complete，当前为："+run.status);
  requireGateDecisions(context,["Gate 0","Gate 1","Gate 2","Gate 3","Gate 4","Gate 5"],runId,errors);
  if(gateRecord(context,"Gate 6",runId)){requireGateDecisions(context,["Gate 6"],runId,errors);requireGateAfterGate(context,"Gate 6","Gate 5",runId,errors);checkGateCheckpointOrder(context,["Gate 6"],runId,root,"handoff","before",errors);}
  requireReportReviewHash(context,runId,path.join(root,"report.md"),errors);
  errors.push(...validateDeliveryArtifacts({topicDir:dir,runRoot:root,run,context}));
  checkGateCheckpointOrder(context,["Gate 0","Gate 1"],runId,root,"plan","after",errors);
  checkGateCheckpointOrder(context,["Gate 2","Gate 3"],runId,root,"source","after",errors);
  checkGateCheckpointOrder(context,["Gate 2","Gate 3"],runId,root,"analysis","before",errors);
  checkGateCheckpointOrder(context,["Gate 4"],runId,root,"analysis","after",errors);
  checkGateCheckpointOrder(context,["Gate 4"],runId,root,"report","before",errors);
  checkGateCheckpointOrder(context,["Gate 5"],runId,root,"report","after",errors);
  if(run.lifecycle_contract===LIFECYCLE_CONTRACT_VERSION){
    if(context.execution.active_run_id!==runId)errors.push("context.execution.active_run_id 必须在 complete 前指向当前 run。");
    const evidence=context.evidence||{};
    if(!Array.isArray(evidence.important_sources)||evidence.important_sources.length===0)errors.push("complete 前必须将重要来源摘要写入 context.json.evidence.important_sources。");
    if(!(["verified_findings","disputed_findings","evidence_gaps"].some(key=>Array.isArray(evidence[key])&&evidence[key].length)))errors.push("complete 前必须在 context.json.evidence 中登记已核实发现、争议发现或证据缺口。");
    if(!Array.isArray(context.decisions)||context.decisions.length===0)errors.push("complete 前必须将实质研究决定同步到 context.json.decisions。");
  }else if(context.execution.active_run_id!==runId)errors.push("context.execution.active_run_id 必须指向当前 run。");
  const runSummary=(context.execution.runs||[]).find(item=>item.run_id===runId);
  if(!runSummary)errors.push("context.execution.runs 未登记当前 run。");
  else {
    if(runSummary.status!==run.status)errors.push("context 与 run.json 的运行状态不一致。");
    if((runSummary.last_checkpoint_at||null)!==((run.execution||{}).last_checkpoint_at||null))errors.push("context 与 run.json 的 last_checkpoint_at 不一致。");
    if((runSummary.checkpoint_count||0)!==((run.execution||{}).checkpoint_count||0))errors.push("context 与 run.json 的 checkpoint_count 不一致。");
  }
  for(const [index,output] of (run.outputs||[]).entries()){
    if(!output||!output.path)continue;
    const absolute=path.resolve(dir,output.path),relative=path.relative(dir,absolute);
    if(relative===".."||relative.startsWith(".."+path.sep)||path.isAbsolute(relative)||!fs.existsSync(absolute))errors.push("run.outputs["+index+"] 路径无效或文件不存在："+output.path);
  }
  if(!journalCheckpointTimes(root,"handoff").length)errors.push("complete 前必须先完成 handoff checkpoint。");
  if(!String((context.handoff||{}).current_summary||"").trim())errors.push("handoff.current_summary 必须写入当前研究结论和交付状态。");
  if(!Array.isArray((context.handoff||{}).next_actions))errors.push("handoff.next_actions 必须是数组；没有下一步时使用空数组。");
  if(!Array.isArray((context.handoff||{}).open_questions))errors.push("handoff.open_questions 必须是数组；没有待回答问题时使用空数组。");
  if(Array.isArray(context.execution.pending_steps)&&context.execution.pending_steps.length)errors.push("execution.pending_steps 仍有未完成阶段，不能将研究标记为 completed。");
  if(Array.isArray(context.execution.blocked_items)&&context.execution.blocked_items.length)errors.push("execution.blocked_items 仍有阻塞项，不能将研究标记为 completed。");
  if(!run.archive_audit||!ARCHIVE_AUDIT_STATES.has(run.archive_audit.status)||!run.archive_audit.note||!run.archive_audit.note.trim())errors.push("archive_audit 必须使用 captured/partial/restricted 状态并填写说明。");
  if(!run.execution||!run.execution.actual_execution||!run.execution.actual_execution.trim())errors.push("actual_execution 必须填写。");
  if(!run.execution||!run.execution.model_tiers_note||!run.execution.model_tiers_note.trim())errors.push("model_tiers_note 必须填写；未暴露模型档位时说明原因。");
  for(const name of ["research-plan.md","source-index.md","analysis.md","claim-evidence-matrix.md","insight-map.md","report.md","research-journal.md"])if(!fs.existsSync(path.join(root,name)))errors.push("完成运行缺少持久化产物："+name);
  for(const type of ["plan","search","source","analysis","report","handoff"])if(!journalHasType(root,type))errors.push("完成运行缺少 "+type+" checkpoint。");
  if(run.lifecycle_contract===LIFECYCLE_CONTRACT_VERSION){
    const slop=verifyNoAiSlopReview({reportPath:path.join(root,"report.md"),recordPath:path.join(root,"no-ai-slop-review.json"),rescan:false});
    errors.push(...slop.errors.map(message=>"no-ai-slop 检查失败："+message));
  }
  const lastCheckpointAt=Date.parse((run.execution||{}).last_checkpoint_at||"");
  if(Number.isFinite(lastCheckpointAt)&&now.getTime()<lastCheckpointAt)errors.push("complete 时间早于最后一个 checkpoint。");
  const historyAudit=auditTopicRuns({repoRoot:path.resolve(repoRoot),topicDir:dir});
  errors.push(...historyAudit.errors);
  if(errors.length)throw new Error("运行不能 complete：\\n"+errors.join("\\n"));
  run.execution.model_tiers=summarizeModelTiers(root);
  const at=now.toISOString();run.status="completed";run.completed_at=at;run.execution.completed_at=at;run.execution.persistence=run.execution.persistence||{};run.execution.persistence.status="completed";run.execution.persistence.completed_at=at;writeJsonAtomic(file,run);
  context.status="completed";context.updated_at=at.slice(0,10);
  context.handoff=context.handoff||{};context.handoff.current_run_id=runId;context.handoff.current_run_status="completed";
  const journalEntries=fs.existsSync(path.join(root,"research-journal.md"))
    ? fs.readFileSync(path.join(root,"research-journal.md"),"utf8").split(/(?=^## )/m).filter(value=>value.startsWith("## "))
    : [];
  const completedSteps=[];
  for(const entry of journalEntries){
    const type=(entry.match(/^- 类型：(.+)$/m)||[])[1];
    const timestamp=(entry.match(/^## (.+)$/m)||[])[1];
    if(type&&type!=="note"&&["plan","search","source","analysis","report","handoff"].includes(type)){
      const previous=completedSteps.find(item=>item.step===type);
      if(previous)previous.completed_at=timestamp;
      else completedSteps.push({run_id:runId,step:type,completed_at:timestamp});
    }
  }
  context.execution=context.execution||{};
  context.execution.completed_steps=completedSteps;
  context.execution.active_run_id=null;
  context.execution.latest_run_id=runId;
  const item=(context.execution.runs||[]).find(x=>x.run_id===runId);if(item){item.status="completed";item.completed_at=at;item.last_checkpoint_at=(run.execution||{}).last_checkpoint_at||null;item.checkpoint_count=(run.execution||{}).checkpoint_count||0;}
  writeJsonAtomic(path.join(dir,"context.json"),context);return{passed:true,runId,completedAt:at};
}
function reopenResearchRun({repoRoot,workdir,runId,reason,now=new Date()}){
  if(!reason||!reason.trim())throw new Error("reopen 必须通过 --reason 说明原因。");
  const dir=resolveWorkdir(repoRoot,workdir),file=path.join(dir,"runs",runId,"run.json");
  if(!fs.existsSync(file))throw new Error("找不到运行清单："+file);
  const run=readJson(file,"run.json");if(run.status!=="completed")throw new Error("只有 completed 运行可以 reopen。");
  const at=now.toISOString();run.status="in_progress";run.completed_at=null;run.execution=run.execution||{};run.execution.persistence=run.execution.persistence||{};run.execution.persistence.status="active";delete run.execution.persistence.completed_at;
  run.execution.reopen_history=run.execution.reopen_history||[];run.execution.reopen_history.push({at,reason:reason.trim(),invalidates:["report","delivery"]});writeJsonAtomic(file,run);
  const context=readJson(path.join(dir,"context.json"),"context.json");context.status="reopened";context.updated_at=at.slice(0,10);context.execution=context.execution||{};context.execution.active_run_id=runId;context.execution.latest_run_id=runId;context.handoff=context.handoff||{};context.handoff.current_run_id=runId;context.handoff.current_run_status="in_progress";
  const item=(context.execution.runs||[]).find(x=>x.run_id===runId);if(item){item.status="in_progress";item.completed_at=null;item.reopened_at=at;}
  writeJsonAtomic(path.join(dir,"context.json"),context);return{passed:true,runId,reopenedAt:at};
}
function verifyAllTopics(repoRoot){
  const root=path.join(repoRoot,"topics");
  if(!fs.existsSync(root))return{passed:true,errors:[],warnings:[]};
  const errors=[],warnings=[];
  for(const entry of fs.readdirSync(root,{withFileTypes:true})){
    if(!entry.isDirectory())continue;
    const topicDir=path.join(root,entry.name);
    if(fs.readdirSync(topicDir).length===0)continue;
    for(const error of verifyBootstrap({repoRoot,topicDir}).errors)errors.push(entry.name+"："+error);
    const audit=auditTopicRuns({repoRoot,topicDir});
    for(const error of audit.errors)errors.push(entry.name+"："+error);
    for(const warning of audit.warnings)warnings.push(entry.name+"："+warning);
  }
  return{passed:errors.length===0,errors,warnings};
}
function parseArgs(args){const positional=[],options={};for(let i=0;i<args.length;i++){const v=args[i];if(["--title","--question","--run","--kind","--scope-mode","--type","--summary","--details","--source-id","--path","--reason","--data-policy"].includes(v)){if(!args[i+1])throw new Error(v+" 必须有值。");const key=v.slice(2),value=args[++i];if(["source-id","path"].includes(key)){options[key]=options[key]||[];options[key].push(value);}else options[key]=value;}else if(v==="--local-only")options["local-only"]=true;else if(v==="--help"||v==="-h")options.help=true;else positional.push(v);}return{positional,options};}
async function main(argv = process.argv.slice(2), runtime = {}) {
  const args = argv;
  const env = runtime.env || process.env;
  const smartFuncImpl = runtime.smartFuncImpl;
  const repoRoot = runtime.repoRoot || path.resolve(__dirname, "..");
  const command = args.shift();
  const { positional, options } = parseArgs(args);
  if (options.help || !command) {
    process.stdout.write([
      "用法：",
      "  node .scripts/research-workdir.js init <研究工作目录> [--title 标题] [--question 核心问题]",
      "  node .scripts/research-workdir.js run:init <研究工作目录> --run <run-id> [--kind research|rerun] [--scope-mode new|reuse_existing] [--local-only]",
      "  node .scripts/research-workdir.js checkpoint <研究工作目录> --run <run-id> --type <类型> --summary 摘要 [--data-policy 策略]",
      "  node .scripts/research-workdir.js complete <研究工作目录> --run <run-id>",
      "  node .scripts/research-workdir.js reopen <研究工作目录> --run <run-id> --reason 原因",
      "  node .scripts/research-workdir.js gate <init|intake|plan|sources|analysis|report|delivery> <研究工作目录> [--run <run-id>]",
      "  node .scripts/research-workdir.js gate all",
      "Smart Function 仅在确有子任务需要时显式检测和调用；Advisor 由主 Agent 按需调用。"
    ].join("\n") + "\n");
    return;
  }

  let result;
  if (command === "init") {
    if (positional.length !== 1) throw new Error("init 必须且只能指定一个研究工作目录。");
    result = initResearchWorkdir({ repoRoot, workdir: positional[0], title: options.title, question: options.question });
  } else if (command === "run:init") {
    if (positional.length !== 1) throw new Error("run:init 必须且只能指定一个研究工作目录。");
    result = initResearchRun({ repoRoot, workdir: positional[0], runId: options.run, kind: options.kind, scopeMode: options["scope-mode"] });
    // Smart Function 仅在实际需要子任务时按需检测，不在每轮研究启动时自动请求外部模型。
  } else if (command === "checkpoint") {
    if (positional.length !== 1) throw new Error("checkpoint 必须且只能指定一个研究工作目录。");
    result = recordCheckpoint({
      repoRoot, workdir: positional[0], runId: options.run,
      type: options.type, summary: options.summary, details: options.details,
      sourceIds: options["source-id"] || [], paths: options.path || []
    });
    // Advisor 由主 Agent 通过 smart:task 按需调用；checkpoint 只记录研究产物。
  } else if (command === "complete") {
    if (positional.length !== 1) throw new Error("complete 必须且只能指定一个研究工作目录。");
    result = completeResearchRun({ repoRoot, workdir: positional[0], runId: options.run });
  } else if (command === "reopen") {
    if (positional.length !== 1) throw new Error("reopen 必须且只能指定一个研究工作目录。");
    result = reopenResearchRun({ repoRoot, workdir: positional[0], runId: options.run, reason: options.reason });
  } else if (command === "gate") {
    if (positional[0] === "all" && positional.length === 1) result = verifyAllTopics(repoRoot);
    else {
      if (positional.length !== 2) throw new Error("gate 必须指定阶段和研究工作目录。");
      result = gateResearchStage({ repoRoot, stage: positional[0], workdir: positional[1], runId: options.run });
    }
  } else {
    throw new Error("未知命令：" + command);
  }

  if (result.warnings && result.warnings.length) process.stdout.write(result.warnings.map(item => "! " + item).join("\n") + "\n");
  if (result.smart_preflight) {
    const item = result.smart_preflight;
    process.stdout.write("Smart Function Preflight: " + item.status
      + (item.selected_provider ? "（" + item.selected_provider + "）" : "")
      + (item.reused ? "，复用有效检测记录" : "")
      + (item.reason ? "；" + item.reason : "") + "\n");
  }
  if (!result.passed && result.errors) {
    process.stderr.write("✗ Gate 未通过\n" + result.errors.map(item => "  - " + item).join("\n") + "\n");
    process.exitCode = 1;
  } else {
    process.stdout.write("✓ " + command + " 通过" + (result.runId ? "（run " + result.runId + "）" : "")
      + (result.warnings && result.warnings.length ? "；有 " + result.warnings.length + " 项旧运行待复核" : "") + "\n");
  }
}

if(require.main===module){main().catch(e=>{process.stderr.write("✗ "+e.message+"\n");process.exitCode=2;});}
module.exports={REQUIRED_DIRECTORIES,assertSupportedNode,initResearchWorkdir,verifyBootstrap,gateResearchStage,verifyAllTopics,resolveWorkdir,initResearchRun,initializeSmartRuntimeForRun,verifyRunBootstrap,recordCheckpoint,ensureRunSupportFiles,insightRowCount,journalHasType,completeResearchRun,reopenResearchRun,journalCheckpointTimes,requireGateDecisions,requireReportReviewHash,isUtcIsoTimestamp,parseArgs,main};
