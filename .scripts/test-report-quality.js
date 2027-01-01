const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const os=require("node:os");
const path=require("node:path");
const{inspectReportQuality,inspectAnalysisRisks,parseInsightMap}=require("./check-report-quality");
function fixture(){
 const topicDir=fs.mkdtempSync(path.join(os.tmpdir(),"report-quality-")),runId="run-test",runDir=path.join(topicDir,"runs",runId);
 fs.mkdirSync(runDir,{recursive:true});
 const rows=[
 "| I01 | 授权边界必须在检索前生效，不能等生成后再过滤 | S01、S02、S05、S30 | 第 2 节：检索授权边界 |",
 "| I02 | 证据记录应承载研究推理，而不是报告生成后的引用补丁 | S03、S04、S07 | 第 3 节：证据与版本追踪 |",
 "| I03 | 对外发布需要把人工签核和可重放审计写入工作流状态 | S05、S06、S08、S09 | 第 4 节：发布治理 |"
 ];
 const details=[
 "### I01 授权前置\n- 反证/替代解释：低风险公开材料可采用简化授权流程，但不能据此取消租户隔离。\n- 推理连接：检索结果一旦进入模型上下文，事后过滤无法撤回已经暴露的数据。\n- 决策含义：将 ACL 校验放在检索入口，权限信息缺失时缩小范围或拒绝。\n- 置信边界：架构风险机制可信，具体事故概率仍需机构数据验证。",
 "### I02 证据记录\n- 反证/替代解释：简单事实查询不一定需要完整 Claim 图，但核心判断仍需保留可追溯来源。\n- 推理连接：精确定位和版本绑定使主张、反证与原始资料可以共同复核。\n- 决策含义：先持久化来源和关键主张，再生成分析与报告。\n- 置信边界：属于架构建议，具体实现成本尚未横向测试。",
 "### I03 人工签核\n- 反证/替代解释：纯内部草稿可降低审批强度，但外部发布需要保留责任主体。\n- 推理连接：发布影响随受众和业务范围变化，审批应绑定具体版本和证据快照。\n- 决策含义：按发布场景分级签核，并记录批准人、版本和依据。\n- 置信边界：适用于治理设计，法规适用性需要专业确认。"
 ];
 fs.writeFileSync(path.join(runDir,"insight-map.md"),["| ID | 洞察命题 | 核心证据 | 详情定位 |","|---|---|---|---|",...rows,"",...details].join("\n"));
 const paras=Array.from({length:7},(_,i)=>"第"+(i+1)+"段的分析解释原因在于不同证据共同指向一个可以验证的机制，因此这意味着系统设计必须把权限和证据约束前移，而不能等到生成报告时才补充。进一步比较反面案例与替代解释，可以看出该判断只在明确的业务边界内成立；若条件改变，则应采用另一种取舍，并把对成本、责任和执行路径的影响写清楚。");
 const report=["# 研究报告","## 核心结论","1. 判断一。","2. 判断二。","3. 判断三。","","## 核心分析与洞察","### I01 授权先于检索",...paras.slice(0,3),"### I02 证据层承载推理",...paras.slice(3,5),"### I03 人工责任进入流程状态",...paras.slice(5),"","## 参考来源","[^S01]: 来源一。"].join("\n\n");
 fs.writeFileSync(path.join(runDir,"report.md"),report);
 return{topicDir,runId,runDir};
}
test("有洞察图和解释性论证的报告通过",()=>{const f=fixture(),r=inspectReportQuality(f);assert.equal(r.passed,true,JSON.stringify(r.errors));assert.equal(r.metrics.insightCount,3);fs.rmSync(f.topicDir,{recursive:true,force:true});});
test("只有表格/列表、没有洞察图的资料清单失败",()=>{const f=fixture();fs.writeFileSync(path.join(f.runDir,"insight-map.md"),"| ID | 事实 |\n|---|---|\n");fs.writeFileSync(path.join(f.runDir,"report.md"),"# 报告\n\n## 核心结论\n1. 条目一\n2. 条目二\n3. 条目三\n\n## 数据\n| 来源 | 数值 |\n|---|---|\n| S01 | 1 |\n");const r=inspectReportQuality(f);assert.equal(r.passed,false);assert.ok(r.errors.some(x=>x.includes("洞察命题"))||r.errors.some(x=>x.includes("洞察图")));fs.rmSync(f.topicDir,{recursive:true,force:true});});


test("紧凑洞察索引要求每条洞察保留完整详情字段",()=>{
 const valid=[
  "| ID | 洞察命题 | 核心证据 | 详情定位 |","|---|---|---|---|",
  "| I01 | 关键发现必须可追溯并能解释决策变化 | S01、S02 | 详情 I01 |",
  "| I02 | 多个来源的共同变化可以揭示业务机制 | S03、S04 | 详情 I02 |",
  "| I03 | 采用边界决定方案是否适合生产 | S05、S06 | 详情 I03 |",
  "",
  "### I01","- 反证/替代解释：仍有其他可能机制。","- 推理连接：来源之间的时间变化具有一致性。","- 决策含义：先核对关键数据来源。","- 置信边界：样本范围尚有限。",
  "### I02","- 反证/替代解释：单一行业不一定适用。","- 推理连接：共同模式可以支持机制解释。","- 决策含义：保留可复核的分析记录。","- 置信边界：需要更多独立样本。",
  "### I03","- 反证/替代解释：采购条件可能改变结论。","- 推理连接：约束和任务结构共同影响取舍。","- 决策含义：按机构条件选择方案。","- 置信边界：需在目标环境实测。"
 ].join("\n");
 assert.deepEqual(parseInsightMap(valid).errors,[]);
 const invalid=valid.replace("- 反证/替代解释：仍有其他可能机制。","");
 assert.ok(parseInsightMap(invalid).errors.some(x=>x.includes("反证/替代解释")));
});


test("少于原有段落/因果阈值或较高列表占比只产生提示，不阻断报告",()=>{
 const f=fixture();
 const report=[
  "# 短报告",
  "## 核心结论",
  "1. 判断一。",
  "2. 判断二。",
  "## 综合分析与洞察",
  "I01 的解释。",
  "| 项目 | 取舍 |",
  "|---|---|",
  "| A | B |",
  "",
  "| 项目 | 风险 |",
  "|---|---|",
  "| C | D |",
  "",
  "| 项目 | 影响 |",
  "|---|---|",
  "| E | F |",
  "",
  "| 项目 | 结论 |",
  "|---|---|",
  "| G | H |",
  "## 参考来源",
  "[^S01]: 来源。"
 ].join("\n");
 fs.writeFileSync(path.join(f.runDir,"report.md"),report);
 const result=inspectReportQuality(f);
 assert.equal(result.passed,true,JSON.stringify(result.errors));
 assert.ok(result.warnings.some(item=>item.includes("少于 6 段")),JSON.stringify({warnings:result.warnings,metrics:result.metrics}));
 assert.ok(result.warnings.some(item=>item.includes("少于 5 次")));
 assert.ok(result.warnings.some(item=>item.includes("比例较高")));
 fs.rmSync(f.topicDir,{recursive:true,force:true});
});

test("窄范围研究的一到两条洞察不被报告质量脚本硬性拒绝",()=>{
 const f=fixture();
 const map=[
  "| ID | 洞察命题 | 核心证据 | 详情定位 |",
  "|---|---|---|---|",
  "| I01 | 关键问题只有一个主要机制需要解释 | S01 | 详情 I01 |",
  "",
  "### I01 核心机制",
  "- 反证/替代解释：仍可能存在其他局部原因。",
  "- 推理连接：当前证据指向同一个主要机制。",
  "- 决策含义：先针对该机制进行核验。",
  "- 置信边界：结论只适用于本次窄范围问题。"
 ].join("\n");
 fs.writeFileSync(path.join(f.runDir,"insight-map.md"),map);
 const report=[
  "# 报告",
  "## 核心结论",
  "1. 当前范围内存在一个主要机制。",
  "## 综合分析",
  "I01 说明该机制得到来源支持，但仍有边界。",
  "## 参考来源",
  "[^S01]: 来源。"
 ].join("\n\n");
 fs.writeFileSync(path.join(f.runDir,"report.md"),report);
 const result=inspectReportQuality(f);
 assert.equal(result.passed,true,JSON.stringify(result.errors));
 assert.equal(result.metrics.insightCount,1);
 assert.ok(result.warnings.some(item=>item.includes("只有 1 条洞察")));
 fs.rmSync(f.topicDir,{recursive:true,force:true});
});


test("长段落中的来源编号和数字清单会提示分析堆砌风险，但不自动判失败",()=>{
 const f=fixture();
 const ids=Array.from({length:10},(_,i)=>"S"+String(i+1).padStart(2,"0")).join("、");
 const inventory=("r2 已补齐本轮检索。来源 "+ids+" 分别报告 96.6%、99.83%、0.86、0.93 ms、118 ms、500 万笔、27%、15% 等结果；"+
   "这些数字分属不同数据集和任务，另有逐字节核对、检索转录与 Gate 复审记录。").repeat(5);
 const report=[
  "# 报告",
  "## 核心结论",
  "1. 当前证据不足以作出统一判断。",
  "## 综合分析",
  inventory,
  "## 参考来源",
  "[^S01]: 来源一。"
 ].join("\n\n");
 fs.writeFileSync(path.join(f.runDir,"report.md"),report);
 const result=inspectReportQuality(f);
 assert.equal(result.passed,true,JSON.stringify(result.errors));
 assert.equal(result.structural_passed,true);
 assert.equal(result.semantic_review_required,true);
 assert.equal(result.quality_scope,"deterministic-structure-and-risk-signals");
 assert.ok(result.metrics.sourceDenseParagraphs>=1,JSON.stringify(result.metrics));
 assert.ok(result.metrics.numericDenseParagraphs>=1,JSON.stringify(result.metrics));
 assert.ok(result.metrics.processLeakParagraphs>=1,JSON.stringify(result.metrics));
 assert.ok(result.warnings.some(item=>item.includes("罗列材料")));
 assert.ok(result.warnings.some(item=>item.includes("研究执行过程")));
 fs.rmSync(f.topicDir,{recursive:true,force:true});
});

test("正文中的内部来源编号和没有解释的指标会提示，但不误报脚注编号",()=>{
 const report=[
  "# 报告",
  "",
  "## 主要发现",
  "",
  "企业破产研究 S02 报告 CatBoost F1=0.39。[^S02]",
  "",
  "另一项研究的 F1 为 0.39，ROC-AUC 为 0.96；F1 是特定阈值下精确率与召回率的调和平均，这个低值说明阈值下的综合分类表现较差，但没有分项指标不能判断误报还是漏报更多。[^1]",
  "",
  "## 参考来源",
  "",
  "[^S02]: 来源一。",
  "[^1]: 来源二。"
 ].join("\n");
 const result=inspectAnalysisRisks(report);
 assert.equal(result.metrics.internalIdParagraphs,1,JSON.stringify(result));
 assert.equal(result.metrics.unexplainedMetricParagraphs,1,JSON.stringify(result));
 assert.ok(result.warnings.some(x=>x.includes("S02")&&x.includes("内部编号")));
 assert.ok(result.warnings.some(x=>x.includes("指标")&&x.includes("业务影响")));
});
