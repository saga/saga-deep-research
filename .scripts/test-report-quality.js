const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const os=require("node:os");
const path=require("node:path");
const{inspectReportQuality}=require("./check-report-quality");
function fixture(){
 const topicDir=fs.mkdtempSync(path.join(os.tmpdir(),"report-quality-")),runId="run-test",runDir=path.join(topicDir,"runs",runId);
 fs.mkdirSync(runDir,{recursive:true});
 const rows=[
 "| I01 | 授权边界决定检索架构，不能在生成后补做权限过滤，否则未授权片段已经进入模型上下文 | S01（身份模型）、S02（授权）、S05（权限）、S30（实验） | 低风险公开材料可使用简化路径，但不能据此取消租户级权限边界 | 权限必须在检索、缓存读取和 Agent 转交前执行，事后过滤无法撤回已暴露的信息 | 高风险账户把 ACL 纳入检索入口；授权信息缺失时缩小范围或拒答 | 架构风险机制可信；实验比例不能外推为事故率 |",
 "| I02 | 证据层应成为研究系统的主对象，而不是报告生成后的引用插件，以支持复核和版本变化 | S03（引文评估）、S04（证据定位）、S07（审计日志） | 简单事实查询不一定需要完整 Claim 图，但核心结论需要可追溯证据 | 生成条件于证据并保存精确定位，可把声明、反证和来源版本绑定 | 先持久化来源和主张，再生成分析与报告 | 中高置信架构建议；特定实现优劣尚未对比 |",
 "| I03 | 对外发布需要把人工签核与可重放审计作为工作流状态，而不是导出前的一次性按钮 | S05（发布治理）、S06（风险管理）、S08（责任）、S09（审计） | 纯内部草稿可降低审批成本，审核强度应按场景分级 | 风险随分发范围、影响与机构类型变化，责任必须绑定具体版本和证据快照 | 按输出场景分级审批，并保留责任人、批准版本和依据 | 中等置信；法规适用性需专业确认 |"
 ];
 fs.writeFileSync(path.join(runDir,"insight-map.md"),["| ID | 洞察命题 | 证据来源 | 反证/替代解释 | 推理连接 | 决策含义 | 置信边界 |","|---|---|---|---|---|---|---|",...rows].join("\n"));
 const paras=Array.from({length:7},(_,i)=>"第"+(i+1)+"段的分析解释原因在于不同证据共同指向一个可以验证的机制，因此这意味着系统设计必须把权限和证据约束前移，而不能等到生成报告时才补充。进一步比较反面案例与替代解释，可以看出该判断只在明确的业务边界内成立；若条件改变，则应采用另一种取舍，并把对成本、责任和执行路径的影响写清楚。");
 const report=["# 研究报告","## 核心结论","1. 判断一。","2. 判断二。","3. 判断三。","","## 核心分析与洞察","### I01 授权先于检索",...paras.slice(0,3),"### I02 证据层承载推理",...paras.slice(3,5),"### I03 人工责任进入流程状态",...paras.slice(5),"","## 参考来源","[^S01]: 来源一。"].join("\n\n");
 fs.writeFileSync(path.join(runDir,"report.md"),report);
 return{topicDir,runId,runDir};
}
test("有洞察图和解释性论证的报告通过",()=>{const f=fixture(),r=inspectReportQuality(f);assert.equal(r.passed,true,JSON.stringify(r.errors));assert.equal(r.metrics.insightCount,3);fs.rmSync(f.topicDir,{recursive:true,force:true});});
test("只有表格/列表、没有洞察图的资料清单失败",()=>{const f=fixture();fs.writeFileSync(path.join(f.runDir,"insight-map.md"),"| ID | 事实 |\n|---|---|\n");fs.writeFileSync(path.join(f.runDir,"report.md"),"# 报告\n\n## 核心结论\n1. 条目一\n2. 条目二\n3. 条目三\n\n## 数据\n| 来源 | 数值 |\n|---|---|\n| S01 | 1 |\n");const r=inspectReportQuality(f);assert.equal(r.passed,false);assert.ok(r.errors.some(x=>x.includes("洞察图"))||r.errors.some(x=>x.includes("论证段落")));fs.rmSync(f.topicDir,{recursive:true,force:true});});
