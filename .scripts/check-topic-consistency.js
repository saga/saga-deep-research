#!/usr/bin/env node
const fs = require("node:fs");
const path = require("node:path");

const TOPIC_STATES = new Set(["draft", "in_progress", "completed", "reopened", "blocked", "cancelled"]);
const RUN_STATES = new Set(["planned", "in_progress", "completed", "blocked", "failed", "cancelled"]);
const GATE_DECISIONS = new Set(["PASS", "PASS_WITH_ACTIONS", "REVISE", "BLOCKED"]);
const SOURCE_STATES = new Set(["候选", "未获取", "已收集", "已获取", "已阅读", "已核对", "已核对原文", "已复核", "摘要已收集", "未复核", "受限", "排除", "已排除"]);
const ARCHIVE_STATES = new Set(["complete", "partial", "restricted", "missing_legacy", "not_captured"]);
const REQUIRED_DIRECTORIES = ["raw/search-responses", "raw/sources", "raw/original", "derived", "evidence", "analysis", "runs"];

function cells(line) {
  return line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((v) => v.trim());
}

function stripCode(text) {
  return text.replace(/(^|\n)[ \t]*\x60{3,}[^\n]*\n[\s\S]*?\n[ \t]*\x60{3,}[ \t]*(?=\n|$)/g, "\n")
    .replace(/\x60+[^\n\x60]*\x60+/g, "");
}

function sourceIndex(markdown, errors, warnings, topicDir) {
  const lines = markdown.split(/\r?\n/);
  const h = lines.findIndex((line) => {
    if (!line.trim().startsWith("|")) return false;
    const c = cells(line);
    return c.includes("ID") && c.some((v) => /状态/.test(v));
  });
  if (h < 0) {
    errors.push("source-index.md 缺少 ID/状态表头");
    return new Set();
  }
  const head = cells(lines[h]);
  const idCol = head.indexOf("ID");
  const stateCol = head.findIndex((v) => /状态/.test(v) && !/归档状态/.test(v));
  const rawCol = head.findIndex((v) => v === "原始内容路径");
  const archiveCol = head.findIndex((v) => v === "归档状态");
  const representationCol = head.indexOf("内容表示");
  const derivedPathCol = head.indexOf("派生内容路径");
  const allowedRepresentations = new Set(["http_raw_bytes","official_native_document","tool_verbatim","user_provided_original","local_original_file","model_transcription","extracted_or_converted","model_summary","ocr_vision"]);
  if (rawCol < 0 || archiveCol < 0) errors.push("source-index.md 必须有 原始内容路径 和 归档状态 列");
  const ids = new Set();
  let count = 0;
  for (let i = h + 1; i < lines.length; i += 1) {
    const line = lines[i];
    if (!line.trim().startsWith("|")) {
      if (count) break;
      continue;
    }
    if (/^\s*\|?\s*:?-{3,}/.test(line)) continue;
    const c = cells(line);
    const id = c[idCol] || "";
    if (!/^S\d{2,}$/.test(id)) continue;
    count += 1;
    if (ids.has(id)) errors.push("source-index.md 第 " + (i + 1) + " 行来源 ID 重复：" + id);
    ids.add(id);
    const state = (c[stateCol] || "").replace(/[（(].*$/, "").trim();
    if (!SOURCE_STATES.has(state)) errors.push("source-index.md 第 " + (i + 1) + " 行来源状态无效：" + state);
    if (rawCol >= 0 && archiveCol >= 0) {
      const raw = (c[rawCol] || "").trim();
      const archive = (c[archiveCol] || "").trim();
      const hasPath = raw && raw !== "—" && raw !== "-";
      if (!ARCHIVE_STATES.has(archive)) errors.push("source-index.md 第 " + (i + 1) + " 行归档状态无效：" + archive);
      if (["complete", "partial", "restricted"].includes(archive) && !hasPath) errors.push("来源 " + id + " 标记为 " + archive + " 但没有原始内容路径");
      if (["missing_legacy", "not_captured"].includes(archive) && hasPath) errors.push("来源 " + id + " 标记为 " + archive + " 但却填写了原始路径");
      if (hasPath && topicDir) {
        const absoluteRawPath = path.resolve(topicDir, raw);
        const relativeRawPath = path.relative(topicDir, absoluteRawPath);
        if (relativeRawPath === ".." || relativeRawPath.startsWith(".." + path.sep) || path.isAbsolute(relativeRawPath)) {
          errors.push("来源 " + id + " 的原始内容路径越出研究工作目录：" + raw);
        } else if (!fs.existsSync(absoluteRawPath)) {
          errors.push("来源 " + id + " 的原始内容文件不存在：" + raw);
        }
      }
      const derivedPathValue = derivedPathCol >= 0 ? (c[derivedPathCol] || "").trim() : "";
      const hasDerivedPath = !!derivedPathValue && derivedPathValue !== "—" && derivedPathValue !== "-";
      if (representationCol >= 0 && (hasPath || hasDerivedPath)) {
        const representation = (c[representationCol] || "").trim().toLowerCase();
        if (!allowedRepresentations.has(representation)) errors.push("来源 " + id + " 的内容表示无效或为空：" + representation);
        const derivedRepresentation = ["model_transcription","extracted_or_converted","model_summary","ocr_vision"].includes(representation);
        if (hasPath && raw.startsWith("derived/")) errors.push("来源 " + id + " 的原始内容路径不能指向 derived/：" + raw);
        if (derivedRepresentation && hasPath && raw.startsWith("raw/")) errors.push("来源 " + id + " 的内容表示 " + representation + " 属于派生文本，却登记在 raw/ 路径；请将派生文件登记到 derived/。");
        if (derivedRepresentation && !hasDerivedPath) errors.push("来源 " + id + " 的派生内容路径不能为空或占位值。");
        if (!derivedRepresentation && !hasPath) errors.push("来源 " + id + " 的原始内容路径不能为空；未捕获原文时请标记为 model_transcription 并登记派生路径。");
      }
      if (derivedPathCol >= 0) {
        const derivedPath = (c[derivedPathCol] || "").trim();
        if (derivedPath && derivedPath !== "—" && derivedPath !== "-") {
          const absoluteDerivedPath = path.resolve(topicDir, derivedPath);
          const relativeDerivedPath = path.relative(topicDir, absoluteDerivedPath);
          if (relativeDerivedPath === ".." || relativeDerivedPath.startsWith(".." + path.sep) || path.isAbsolute(relativeDerivedPath) || !relativeDerivedPath.startsWith("derived" + path.sep)) {
            errors.push("来源 " + id + " 的派生内容路径必须位于 derived/：" + derivedPath);
          } else if (!fs.existsSync(absoluteDerivedPath)) {
            errors.push("来源 " + id + " 的派生内容文件不存在：" + derivedPath);
          }
        }
      }
      if (archive === "missing_legacy") warnings.push("历史原始内容缺失：" + id);
    }
  }
  if (!count) errors.push("source-index.md 没有来源行");
  return ids;
}

function reportRefs(markdown) {
  const defs = new Set();
  const refs = new Set();
  const duplicates = new Set();
  for (const line of stripCode(markdown).split(/\r?\n/)) {
    const d = line.match(/^\s{0,3}\[\^(S\d{2,})\]:/);
    if (d) {
      if (defs.has(d[1])) duplicates.add(d[1]);
      defs.add(d[1]);
    } else {
      for (const m of line.matchAll(/(?<!\\)\[\^(S\d{2,})\](?!:)/g)) refs.add(m[1]);
    }
  }
  return { defs, refs, duplicates };
}

function validateTopic({ repoRoot, topicDir, runId = null }) {
  const errors = [];
  const warnings = [];
  const contextPath = path.join(topicDir, "context.json");
  if (!fs.existsSync(contextPath)) return { errors: ["研究工作目录根目录缺少 context.json"], warnings };
  for (const relativeDir of REQUIRED_DIRECTORIES) {
    const absoluteDir = path.join(topicDir, relativeDir);
    if (!fs.existsSync(absoluteDir) || !fs.statSync(absoluteDir).isDirectory()) errors.push("研究工作目录缺少必需子目录：" + relativeDir);
  }
  let ctx;
  try { ctx = JSON.parse(fs.readFileSync(contextPath, "utf8")); }
  catch (e) { return { errors: ["context.json JSON 解析失败：" + e.message], warnings }; }

  if (!TOPIC_STATES.has(ctx.status)) errors.push("context.json status 无效：" + ctx.status);
  if (!ctx.execution || typeof ctx.execution !== "object") errors.push("context.json 缺少 execution 对象");
  if (ctx.constraints && ctx.constraints.model_routing) errors.push("模型路由不得放入 constraints，应放入 execution.model_routing");

  const runRoot = runId ? path.join(topicDir, "runs", runId) : topicDir;
  const reportPath = path.join(runRoot, "report.md");
  const indexPath = path.join(runRoot, "source-index.md");
  if (!fs.existsSync(reportPath)) errors.push("报告文件不存在：" + path.relative(topicDir, reportPath));
  if (!fs.existsSync(indexPath)) errors.push("来源索引不存在：" + path.relative(topicDir, indexPath));

  let ids = new Set();
  if (fs.existsSync(indexPath)) ids = sourceIndex(fs.readFileSync(indexPath, "utf8"), errors, warnings, topicDir);
  if (fs.existsSync(reportPath)) {
    const r = reportRefs(fs.readFileSync(reportPath, "utf8"));
    for (const id of r.duplicates) errors.push("报告脚注重复定义：" + id);
    for (const id of r.refs) {
      if (!r.defs.has(id)) errors.push("报告引用缺少脚注定义：" + id);
      if (!ids.has(id)) errors.push("报告引用在来源索引中不存在：" + id);
    }
    for (const id of r.defs) {
      if (!r.refs.has(id)) warnings.push("报告脚注定义未被正文引用：" + id);
      if (!ids.has(id)) errors.push("报告脚注定义在来源索引中不存在：" + id);
    }
  }
  for (const source of (ctx.evidence && ctx.evidence.important_sources) || []) {
    if (source.id && !ids.has(source.id)) errors.push("重要来源不在 source-index.md：" + source.id);
  }

  function checkPaths(items, label) {
    for (const [i, item] of (items || []).entries()) {
      if (!item || !item.path) continue;
      const abs = path.resolve(topicDir, item.path);
      const rel = path.relative(repoRoot, abs);
      if (rel === ".." || rel.startsWith(".." + path.sep) || path.isAbsolute(rel)) errors.push(label + "[" + i + "] 路径越出仓库：" + item.path);
      else if (!fs.existsSync(abs)) errors.push(label + "[" + i + "] 文件不存在：" + item.path);
    }
  }
  checkPaths(ctx.research_plan && ctx.research_plan.deliverables, "research_plan.deliverables");
  checkPaths(ctx.artifacts && ctx.artifacts.working_files, "artifacts.working_files");
  checkPaths(ctx.artifacts && ctx.artifacts.final_outputs, "artifacts.final_outputs");

  for (const [i, gate] of ((ctx.execution && ctx.execution.gate_reviews) || []).entries()) {
    if (!GATE_DECISIONS.has(gate.decision)) errors.push("Gate 决策无效：" + gate.decision);
    if (gate.gate && !/^Gate [0-6]$/.test(gate.gate)) errors.push("Gate 必须分别记录，不得合并：" + gate.gate);
  }

  let missingLegacyCount = warnings.filter((w) => w.startsWith("历史原始内容缺失：")).length;
  if (runId) {
    const runPath = path.join(runRoot, "run.json");
    if (!fs.existsSync(runPath)) errors.push("运行目录缺少 run.json");
    else {
      try {
        const run = JSON.parse(fs.readFileSync(runPath, "utf8"));
        if (run.run_id !== runId) errors.push("run.json run_id 与目录名不一致");
        if (!RUN_STATES.has(run.status)) errors.push("run.json status 无效：" + run.status);
        for (const [i, output] of (run.outputs || []).entries()) checkPaths([output], "run.outputs");
        if (!((ctx.execution && ctx.execution.runs) || []).some((v) => v.run_id === runId)) errors.push("context.execution.runs 未登记运行：" + runId);
        if (ctx.execution.active_run_id !== runId) errors.push("context.execution.active_run_id 不匹配：" + runId);
      } catch (e) { errors.push("run.json JSON 解析失败：" + e.message); }
    }
  }
  return { errors, warnings, sourceCount: ids.size, missingLegacyCount };
}

function main() {
  const args = process.argv.slice(2);
  let topic = null;
  let run = null;
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === "--run") run = args[++i];
    else if (args[i] === "--help" || args[i] === "-h") {
      process.stdout.write("用法：node .scripts/check-topic-consistency.js <研究工作目录> [--run <run-id>]\n");
      return;
    } else if (!topic) topic = args[i];
    else throw new Error("未知参数：" + args[i]);
  }
  if (!topic) {
    process.stderr.write("必须提供研究工作目录。\n");
    process.exitCode = 2;
    return;
  }
  const root = path.resolve(__dirname, "..");
  const dir = path.resolve(topic);
  const rel = path.relative(root, dir);
  if (rel === ".." || rel.startsWith(".." + path.sep) || path.isAbsolute(rel)) {
    process.stderr.write("研究工作目录必须位于当前仓库内。\n");
    process.exitCode = 2;
    return;
  }
  const result = validateTopic({ repoRoot: root, topicDir: dir, runId: run });
  for (const warning of result.warnings) process.stdout.write("! " + warning + "\n");
  if (result.errors.length) {
    process.stderr.write("✗ " + rel + "\n" + result.errors.map((v) => "  - " + v).join("\n") + "\n");
    process.exitCode = 1;
    return;
  }
  process.stdout.write("✓ " + rel + "：" + result.sourceCount + " 个来源 ID；缺少历史原始归档 " + result.missingLegacyCount + " 项；路径、引用、状态和运行记录检查通过。\n");
}
if (require.main === module) main();
module.exports = { validateTopic, sourceIndex, reportRefs };
