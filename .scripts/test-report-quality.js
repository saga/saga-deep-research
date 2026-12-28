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
 "| I01 | 授权边界决定检索架构，不能在生成后补做权限过滤 | S01、S02 | 低风险公开材料可使用简化路径 | 权限必须在检索前执行，才能防止未授权片段进入模型上下文 | 高风险账户必须把 ACL 纳入检索入口 | 高，受租户策略正确性约束 |",
 "| I02 | 证据层应成为研究系统的主对象，而不是报告生成后的引用插件 | S03、S04 | 简单事实查询未必需要独立证据图 | 生成条件于证据并维护定位，可把声明与来源绑定 | 关键判断可以复核、更新和撤回 | 中高，取决于来源捕获完整性 |",
 "| I03 | 对外发布需要把人工签核与可重放审计作为工作流状态 | S05、S06 | 纯内部草稿可降低审批成本 | 风险随使用场景和分发范围变化，审计要求不能只在导出时补齐 | 以场景风险分级分配审核强度 | 中，法规适用性需专业确认 |"
 ];
 fs.writeFileSync(path.join(runDir,"insight-map.md"),["| ID | 洞察命题 | 证据来源 | 反证/替代解释 | 推理连接 | 决策含义 | 置信边界 |","|---|---|---|---|---|---|---|",...rows].join("\n"));
 const paras=Array.from({length:7},(_,i)=>"第"+(i+1)+"段的分析解释原因在于证据之间存在结构关系，因此这意味着设计必须把约束前移，并结合反面案例说明适用边界。若条件改变，则应采用不同取舍，而不是把所有来源数字直接堆叠在表格中。");
 const report=["# 研究报告","## 核心结论","1. 判断一。","2. 判断二。","3. 判断三。","","## 核心分析与洞察","### I01 授权先于检索",...paras.slice(0,3),"### I02 证据层承载推理",...paras.slice(3,5),"### I03 人工责任进入流程状态",...paras.slice(5),"","## 参考来源","[^S01]: 来源一。"].join("\n\n");
 fs.writeFileSync(path.join(runDir,"report.md"),report);
 return{topicDir,runId,runDir};
}
test("有洞察图和解释性论证的报告通过",()=>{const f=fixture(),r=inspectReportQuality(f);assert.equal(r.passed,true,JSON.stringify(r.errors));assert.equal(r.metrics.insightCount,3);fs.rmSync(f.topicDir,{recursive:true,force:true});});
test("只有表格/列表、没有洞察图的资料清单失败",()=>{const f=fixture();fs.writeFileSync(path.join(f.runDir,"insight-map.md"),"| ID | 事实 |\n|---|---|\n");fs.writeFileSync(path.join(f.runDir,"report.md"),"# 报告\n\n## 核心结论\n1. 条目一\n2. 条目二\n3. 条目三\n\n## 数据\n| 来源 | 数值 |\n|---|---|\n| S01 | 1 |\n");const r=inspectReportQuality(f);assert.equal(r.passed,false);assert.ok(r.errors.some(x=>x.includes("洞察图"))||r.errors.some(x=>x.includes("论证段落")));fs.rmSync(f.topicDir,{recursive:true,force:true});});
