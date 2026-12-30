const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { inspectNoAiSlop, recordNoAiSlopReview, verifyNoAiSlopReview, SEMANTIC_REVIEW_CRITERIA } = require("./check-no-ai-slop");
const { initResearchWorkdir, initResearchRun, gateResearchStage } = require("./research-workdir");

function tempDir(prefix) { return fs.mkdtempSync(path.join(os.tmpdir(), prefix)); }

function semanticEvidence(reportPath) {
  const crypto = require("node:crypto");
  const report = fs.readFileSync(reportPath);
  return {
    reviewer: "独立语义审查测试",
    independence: "same-model-independent-context",
    reviewed_at: "2026-12-30T12:00:00.000Z",
    report_sha256: crypto.createHash("sha256").update(report).digest("hex"),
    checklist: SEMANTIC_REVIEW_CRITERIA.map((id) => ({
      id,
      verdict: "pass",
      evidence: id + "：已按 eval.md 检查并记录可复查依据。"
    }))
  };
}

test("正常中文研究论证通过确定性检查，代码/引用/来源脚注不误报", () => {
  const text = [
    "## 核心结论",
    "",
    "1. 权限过滤必须放在检索入口。",
    "2. 证据链比引用数量更关键。",
    "3. 高风险操作需要人工确认。",
    "",
    "## 核心分析与洞察",
    "",
    "权限过滤必须在检索前完成，原因在于生成后的过滤无法撤回已经进入模型上下文的片段。因此高风险租户要在检索入口校验 ACL。",
    "",
    "> 原文引用：值得注意的是，系统本质上可以赋能业务。",
    "",
    "```text",
    "leverage delve robust",
    "```",
    "",
    "Kerberos 的 `realm` 字段决定认证域，因此客户端需要配置正确的 `realm` 名称。[^S01]",
    "",
    "## 参考来源",
    "",
    "[^S01]: Paper on leveraging robust frameworks, 2026."
  ].join("\n");
  const r = inspectNoAiSlop(text);
  assert.equal(r.passed, true, JSON.stringify(r.errors));
});

test("典型中英文 AI 腔、emoji 标题和假深刻结尾会被定位到具体行", () => {
  const text = [
    "## 核心结论",
    "",
    "值得注意的是，该平台本质上通过赋能业务打造闭环。",
    "",
    "### 🚀 全新范式",
    "",
    "该方案 leverages cutting-edge technology to delve into data.",
    "",
    "总而言之，这才是真正的关键。",
    ""
  ].join("\n");
  const r = inspectNoAiSlop(text);
  assert.equal(r.passed, false);
  assert.ok(r.errors.some(e => e.includes("第 3 行") && e.includes("值得注意")));
  assert.ok(r.errors.some(e => e.includes("emoji-heading")));
  assert.ok(r.errors.some(e => e.includes("en-banned-word")));
  assert.ok(r.errors.some(e => e.includes("总而言之")));
});

test("warning 不阻断通过，但会记录到审查记录里", () => {
  const dir = tempDir("no-slop-warn-");
  const report = path.join(dir, "report.md"), record = path.join(dir, "no-ai-slop-review.json");
  fs.writeFileSync(report, "## 核心结论\n\n研究表明该路径更稳，但样本有限。\n");
  const { record: saved } = recordNoAiSlopReview({ reportPath: report, recordPath: record, evalPassed: true });
  assert.equal(saved.warning_count, 1);
  assert.equal(verifyNoAiSlopReview({ reportPath: report, recordPath: record }).passed, true);
  fs.rmSync(dir, { recursive: true, force: true });
});

test("审查记录绑定报告哈希：缺 --eval-passed 拒写，报告再改即失效", () => {
  const dir = tempDir("no-slop-hash-");
  const report = path.join(dir, "report.md"), record = path.join(dir, "no-ai-slop-review.json");
  fs.writeFileSync(report, "## 核心结论\n\n原因来自授权边界。因此检索前必须做权限过滤。\n");
  assert.throws(() => recordNoAiSlopReview({ reportPath: report, recordPath: record, evalPassed: false }), /--eval-passed/);
  assert.equal(fs.existsSync(record), false);

  recordNoAiSlopReview({ reportPath: report, recordPath: record, evalPassed: true });
  assert.equal(verifyNoAiSlopReview({ reportPath: report, recordPath: record }).passed, true);

  fs.appendFileSync(report, "\n补一句修改。\n");
  const stale = verifyNoAiSlopReview({ reportPath: report, recordPath: record });
  assert.equal(stale.passed, false);
  assert.ok(stale.errors.some(e => e.includes("又被修改")));

  recordNoAiSlopReview({ reportPath: report, recordPath: record, evalPassed: true });
  assert.equal(verifyNoAiSlopReview({ reportPath: report, recordPath: record }).passed, true);
  fs.rmSync(dir, { recursive: true, force: true });
});

test("no-ai-slop-zh 补充的中文公文黑话、绝对化垫话和伪洞察阻断，语境依赖词不误伤", () => {
  const bad = [
    "## 核心结论",
    "",
    "这套打法的底层逻辑是顶层设计加颗粒度管理，能打出一套组合拳。",
    "",
    "毫无疑问，这是毋庸置疑的长期主义深耕。",
    "",
    "很多人不知道的是，真正的关键在于拉通全链路。",
    "",
    "本次发布扮演了至关重要的角色，彰显了团队对效率的承诺。",
    "",
    "业内人士表示，该应用有观点认为具备壁垒，业内人士指出需求明确。"
  ].join("\n");
  const r = inspectNoAiSlop(bad);
  assert.equal(r.passed, false);
  for (const id of ["cn-corporate-jargon", "cn-empty-adverb-hard", "cn-faux-insight", "cn-puffery", "cn-superficial-praise", "cn-weasel"]) {
    assert.ok(r.findings.some(f => f.rule === id && f.level === "error"), "应命中阻断规则 " + id);
  }

  // 投研与工程正常术语：不一刀切阻断
  const good = [
    "## 核心结论",
    "",
    "报表严格对齐 `CREATE SEMANTIC VIEW` 语法，时间戳对齐误差小于 10ms。[^S01]",
    "",
    "公司的护城河来自转换成本与数据网络效应，壁垒可通过留存率验证。",
    "",
    "反馈闭环包含评估、标注和再训练三个环节；数据调用链路覆盖采集到入库。",
    "",
    "后者其实属于方案 A 的加强版（真实口语转折），这一点事实上成立。[^S01]",
    "",
    "## 参考来源",
    "",
    "[^S01]: 官方语法文档。"
  ].join("\n");
  const g = inspectNoAiSlop(good);
  assert.equal(g.passed, true, JSON.stringify(g.errors));

  // 语境黑话与软转折只给 warning，不阻断
  const warn = inspectNoAiSlop("授权信息随内容进入全链路，后者其实属于方案 A 的加强版。\n");
  assert.equal(warn.passed, true);
  assert.ok(warn.warnings.some(w => w.rule === "cn-context-buzz"));
  assert.ok(warn.warnings.some(w => w.rule === "cn-soft-adverb"));
});

test("脏文本即使手改记录为通过也无法过 verify（verify 会重扫正文）", () => {
  const dir = tempDir("no-slop-forge-");
  const report = path.join(dir, "report.md"), record = path.join(dir, "no-ai-slop-review.json");
  fs.writeFileSync(report, "## 核心结论\n\n原因来自授权边界。因此检索前必须做权限过滤。\n");
  const { record: saved } = recordNoAiSlopReview({ reportPath: report, recordPath: record, evalPassed: true });
  fs.writeFileSync(report, "值得注意的是，这套方案能赋能业务。\n");
  const crypto = require("node:crypto");
  saved.report_sha256 = crypto.createHash("sha256").update(fs.readFileSync(report, "utf8"), "utf8").digest("hex");
  fs.writeFileSync(record, JSON.stringify(saved));
  const v = verifyNoAiSlopReview({ reportPath: report, recordPath: record });
  assert.equal(v.passed, false);
  assert.ok(v.errors.some(e => e.includes("确定性 AI 腔检查")));
  fs.rmSync(dir, { recursive: true, force: true });
});

test("结构化语义自检必须覆盖全部条目并绑定当前报告", () => {
  const dir = tempDir("no-slop-semantic-");
  const report = path.join(dir, "report.md"), record = path.join(dir, "no-ai-slop-review.json");
  fs.writeFileSync(report, "## 核心结论\\n\\n权限校验必须发生在检索前。\\n");
  const evidence = semanticEvidence(report);
  recordNoAiSlopReview({ reportPath: report, recordPath: record, evalEvidence: evidence });
  assert.equal(verifyNoAiSlopReview({ reportPath: report, recordPath: record, requireSemanticEvidence: true }).passed, true);
  evidence.checklist.pop();
  assert.throws(() => recordNoAiSlopReview({ reportPath: report, recordPath: record, evalEvidence: evidence }), /语义自检记录不完整/);
  const wrongHash = semanticEvidence(report);
  wrongHash.report_sha256 = "0".repeat(64);
  assert.throws(() => recordNoAiSlopReview({ reportPath: report, recordPath: record, evalEvidence: wrongHash }), /report_sha256/);
  fs.rmSync(dir, { recursive: true, force: true });
});

test("report 与 delivery 阶段 Gate 强制检查 no-ai-slop 记录，报告修改后 Gate 重新拦截", () => {
  const repoRoot = tempDir("no-slop-gate-");
  const workdir = "topics/test-topic", topicDir = path.join(repoRoot, workdir), runId = "run-slop";
  initResearchWorkdir({ repoRoot, workdir });
  initResearchRun({ repoRoot, workdir, runId });
  const runDir = path.join(topicDir, "runs", runId), report = path.join(runDir, "report.md"), record = path.join(runDir, "no-ai-slop-review.json");
  fs.writeFileSync(report, "## 核心结论\n\n原因在于权限边界，因此检索前要过滤。\n");

  const hasSlopError = r => r.errors.some(e => e.includes("no-ai-slop Gate："));
  assert.equal(hasSlopError(gateResearchStage({ repoRoot, workdir, stage: "report", runId })), true);
  assert.equal(hasSlopError(gateResearchStage({ repoRoot, workdir, stage: "delivery", runId })), true);

  recordNoAiSlopReview({ reportPath: report, recordPath: record, evalEvidence: semanticEvidence(report) });
  assert.equal(verifyNoAiSlopReview({ reportPath: report, recordPath: record, requireSemanticEvidence: true }).passed, true);
  assert.equal(hasSlopError(gateResearchStage({ repoRoot, workdir, stage: "report", runId })), false);
  assert.equal(hasSlopError(gateResearchStage({ repoRoot, workdir, stage: "delivery", runId })), false);

  fs.appendFileSync(report, "值得注意的是，这句话是后加的。\n");
  assert.equal(hasSlopError(gateResearchStage({ repoRoot, workdir, stage: "report", runId })), true);
  assert.equal(hasSlopError(gateResearchStage({ repoRoot, workdir, stage: "delivery", runId })), true);
  fs.rmSync(repoRoot, { recursive: true, force: true });
});
