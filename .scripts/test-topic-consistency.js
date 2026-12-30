const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { validateTopic } = require("./check-topic-consistency");

function fixture() {
  const repoRoot = fs.mkdtempSync(path.join(os.tmpdir(), "topic-check-"));
  const topicDir = path.join(repoRoot, "topic");
  fs.mkdirSync(topicDir, { recursive: true });
  for (const relativeDir of ["raw/search-responses", "raw/sources", "raw/original", "derived", "evidence", "analysis", "runs"]) fs.mkdirSync(path.join(topicDir, relativeDir), { recursive: true });
  fs.writeFileSync(path.join(topicDir, "raw.html"), "<html>source</html>");
  fs.writeFileSync(path.join(topicDir, "source-index.md"), [
    "| ID | 标题 | 状态 | 原始内容路径 | 捕获元数据 | 归档状态 |",
    "|---|---|---|---|---|---|",
    "| S01 | 官方资料 | 已复核（页面） | raw.html | 2026-12-28；web；sha256:test | complete |"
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

test("有效主题通过交叉文件检查", () => {
  const d = fixture();
  assert.deepEqual(validateTopic(d).errors, []);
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
