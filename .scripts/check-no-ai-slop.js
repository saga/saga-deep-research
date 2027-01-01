#!/usr/bin/env node
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const UPSTREAM_COMMIT = "000650b156983f5159695b441477f4e63b25dc85";
const UPSTREAM_ZH_COMMIT = "89d6fab9079bb249c25a254924c418885e964d34";
const RECORD_FILENAME = "no-ai-slop-review.json";
const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;

// 只把高置信、少歧义的 AI 腔放进 error 级；语境依赖词（护城河、闭环、对齐、链路等）不硬禁，交给语义自检（eval.md）或 warning。
const HARD_RULES = [
  { id: "cn-noteworthy", re: /(?:值得注意|值得一提)的是|需要指出的是/g, suggestion: "删掉预告式提醒，直接给事实或判断" },
  { id: "cn-essence-gloss", re: /本质上|换言之|从某种意义上说/g, suggestion: "删掉套话；有具体判断就直接写，后句重复前句就删一句" },
  { id: "cn-recap-cliche", re: /综上所述|总而言之|In conclusion\b/gi, suggestion: "不要用复读式总结收尾，停在具体判断、建议或未解决条件上" },
  { id: "cn-buzzword", re: /赋能|抓手|范式转移|打造闭环|形成闭环|生态闭环|商业闭环|注入新动能|注入强劲动力|厚植[\u4e00-\u9fa5]{0,6}优势|谱写新篇章|开启新篇章|开辟新赛道/g, suggestion: "换成具体机制、动作或结果，不用空泛大词" },
  { id: "cn-corporate-jargon", re: /底层逻辑|顶层设计|拉通|颗粒度|组合拳|降维打击|长期主义|深耕/g, suggestion: "把公文/互联网黑话换成具体的动作、机制或环节" },
  { id: "cn-puffery", re: /具有里程碑意义|里程碑式的时刻|标志着[^。！？\n]{0,20}(?:新时代|新篇章)|彰显着|浓墨重彩的一笔|至关重要的一环|扮演(?:了|着)?至关重要的角色|扮演(?:了|着)?关键角色|具有深远的意义|巩固了其行业地位/g, suggestion: "删掉重要性吹嘘，直接写发生了什么及其后果" },
  { id: "cn-superficial-praise", re: /彰显了[^。！？\n]{0,24}(?:承诺|追求|决心|初心|担当)|体现了[^。！？\n]{0,16}(?:重视|关怀|温度)/g, suggestion: "把夸饰尾巴换成用户或业务能感知的具体结果；写不出结果就删掉尾巴" },
  { id: "cn-weasel", re: /众所周知|业内人士普遍认为|业内人士指出|有专家指出|专家表示|有观点认为|被广泛认为是|众多学者认为/g, suggestion: "写明具体来源名称并引用，或删除无依据的笼统归因" },
  { id: "cn-faux-insight", re: /大多数人(?:都)?不知道|很多人不知道的是|很多人都忽略了|很少有人意识到|真正的关键在于|没人告诉你的真相|内行才知道的|不为人知的关键/g, suggestion: "删掉伪洞察铺垫，让论点本身成立" },
  { id: "cn-throat-clearing", re: /话不多说|让我们直奔主题|接下来我们将深入探讨|让我们来看看|在当今时代|在这个时代|在这个瞬息万变的时代/g, suggestion: "删掉开场套话，直接说正事" },
  { id: "cn-empty-adverb-hard", re: /毫无疑问|不言而喻|毋庸置疑|不得不说|有一说一|不可否认的是/g, suggestion: "删掉绝对化垫话或清嗓子开场；判断若有依据，让事实自己说话" },
  {
    id: "en-banned-word",
    re: /\b(?:delve|foster|fostering|leverage|leveraging|utilize|utilizing|facilitate|facilitating|empower|empowering|streamline|streamlining|robust|cutting-edge|paradigm shift|game changer|this is huge|this changes everything|tapestry|realm|beacon|multifaceted|meticulous|intricate|paramount|transformative|elevate|embark|supercharge|harness|ever-evolving)\b/gi,
    suggestion: "换成普通动词/形容词；若是专有技术标识符，用行内代码包裹"
  },
  { id: "en-throat-clearing", re: /it's worth noting|it is worth noting|it's important to note|it is important to note|let's dive in/gi, suggestion: "删掉开场提示，直接写正文" },
  { id: "emoji-heading", re: null, suggestion: "去掉标题中的 emoji" }
];

const SOFT_RULES = [
  { id: "en-empty-adverb", re: /\b(?:literally|fundamentally|crucially|inherently|inevitably)\b/gi, suggestion: "确认是否有强调或不确定性含义；没有就删" },
  { id: "cn-soft-adverb", re: /其实|事实上|坦白讲/g, suggestion: "确认是否表达真实转折、纠正或口语节奏；没有就删" },
  { id: "cn-context-buzz", re: /全链路|生态位|飞轮效应|说到底/g, suggestion: "确认是否给出具体环节或因果回路（技术链路可写清起止环节）；空泛包装换成具体事实" },
  { id: "cn-then-chain", re: /[^。！？\n]{1,30}。然后[^。！？\n]{1,30}。然后/g, suggestion: "拆掉“X。然后 Y。然后 Z。”碎句链，合并成完整句子" },
  { id: "em-dash-cluster", re: /(?:—[^—\n]{1,60}){3,}|(?:——[^—\n]{1,60}){3,}/g, suggestion: "减少连续破折号，改用句号、逗号或括号断句" }
];

function sha256(text) { return crypto.createHash("sha256").update(text, "utf8").digest("hex"); }

function isReferenceHeading(line) {
  return /^##\s*(参考来源|参考资料|脚注|参考文献|References|Sources)\b/i.test(line.trim());
}

// 把不参与检查的片段替换为空格，保持行号与原文一致。
function maskLineContent(line) {
  return line
    .replace(/`[^`]*`/g, m => " ".repeat(m.length))
    .replace(/\]\([^)]+\)/g, m => "](" + " ".repeat(m.length - 3) + ")");
}

function analyzeBodyLines(markdown) {
  const out = [];
  let inCode = false;
  let fenceMarker = null;
  let inReferences = false;
  const rawLines = markdown.split(/\r?\n/);

  for (let i = 0; i < rawLines.length; i++) {
    const line = rawLines[i];
    const fence = line.trim().match(/^(```+|~~~+)/);
    if (fence) {
      if (!inCode) { inCode = true; fenceMarker = fence[1][0]; }
      else if (line.trim().startsWith(fenceMarker.repeat(3))) { inCode = false; fenceMarker = null; }
      out.push(null);
      continue;
    }
    if (inCode) { out.push(null); continue; }
    if (!inReferences && isReferenceHeading(line)) inReferences = true;
    if (inReferences || /^\s*\[\^[^\]]+\]:/.test(line)) { out.push(null); continue; }
    if (/^\s*>/.test(line)) { out.push(null); continue; }
    out.push(maskLineContent(line));
  }
  return { out, rawLines };
}

function findLastNarrativeLine(lines, rawLines) {
  for (let i = lines.length - 1; i >= 0; i--) {
    const line = lines[i];
    if (!line || !line.trim()) continue;
    if (/^(#{1,6}\s|[-*+]\s|\d+[.)]\s|\|)/.test(line.trim())) continue;
    return { index: i, text: rawLines[i].trim() };
  }
  return null;
}

function inspectNoAiSlop(markdown) {
  const { out, rawLines } = analyzeBodyLines(markdown);
  const findings = [];

  out.forEach((line, index) => {
    if (line === null) return;
    const lineNo = index + 1;
    const push = (rule, level, match, suggestion) => {
      findings.push({
        level, rule, line: lineNo, match,
        excerpt: rawLines[index].trim().slice(0, 160),
        suggestion
      });
    };

    for (const rule of HARD_RULES) {
      if (rule.id === "emoji-heading") {
        if (/^#{1,6}\s+/.test(line) && EMOJI_RE.test(rawLines[index])) push(rule.id, "error", line.trim(), rule.suggestion);
        continue;
      }
      for (const m of line.matchAll(rule.re)) push(rule.id, "error", m[0], rule.suggestion);
    }
    for (const rule of SOFT_RULES) {
      for (const m of line.matchAll(rule.re)) push(rule.id, "warning", m[0], rule.suggestion);
    }
    if (/(?:研究表明|研究显示)/.test(line) && !/\[\^[^\]]+\]|https?:\/\//.test(line)) {
      push("weasel-research-no-cite", "warning", "研究表明/研究显示", "同一行未见脚注或链接；确认上下文有明确来源，否则写明机构或研究名称");
    }
  });

  const last = findLastNarrativeLine(out, rawLines);
  if (last && /^(?:总的来看|归根结底|Ultimately,|Overall,)/i.test(last.text)) {
    findings.push({ level: "error", rule: "summary-recap-ending", line: last.index + 1, match: last.text.slice(0, 30), excerpt: last.text.slice(0, 160), suggestion: "删掉结尾复述句，停在具体判断或下一步行动上" });
  }

  const errors = findings.filter(f => f.level === "error").map(f => `第 ${f.line} 行 [${f.rule}] 命中「${f.match}」：${f.suggestion}（原文：${f.excerpt}）`);
  const warnings = findings.filter(f => f.level === "warning");
  return { passed: errors.length === 0, errors, warnings, findings };
}

const SEMANTIC_REVIEW_CRITERIA = [
  "audience-purpose",
  "facts-and-uncertainty",
  "author-voice",
  "concrete-language",
  "sentence-rhythm",
  "repeated-templates",
  "terms-and-tables",
  "citations-and-structure"
];

function validateSemanticReview(review) {
  const errors = [];
  if (!review || typeof review !== "object") return { passed: false, errors: ["缺少结构化语义自检记录。"] };
  if (typeof review.reviewer !== "string" || !review.reviewer.trim()) errors.push("语义自检记录缺少 reviewer。");
  if (!["independent-model", "same-model-independent-context", "same-model-self-review", "human"].includes(review.independence)) {
    errors.push("语义自检记录 independence 无效。");
  }
  if (typeof review.reviewed_at !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/.test(review.reviewed_at) || !Number.isFinite(Date.parse(review.reviewed_at))) {
    errors.push("语义自检记录 reviewed_at 必须是 UTC ISO 8601 且以 Z 结尾。");
  }
  if (!Array.isArray(review.checklist)) errors.push("语义自检记录 checklist 必须是数组。");
  const items = new Map();
  for (const item of review.checklist || []) {
    if (!item || typeof item.id !== "string") continue;
    if (items.has(item.id)) errors.push("语义自检条目重复：" + item.id);
    items.set(item.id, item);
  }
  for (const id of SEMANTIC_REVIEW_CRITERIA) {
    const item = items.get(id);
    if (!item) { errors.push("语义自检缺少条目：" + id); continue; }
    if (!["pass", "not_applicable"].includes(item.verdict)) errors.push("语义自检条目未通过：" + id);
    if (typeof item.evidence !== "string" || item.evidence.trim().length < 8) errors.push("语义自检条目缺少可复查说明：" + id);
  }
  for (const id of items.keys()) if (!SEMANTIC_REVIEW_CRITERIA.includes(id)) errors.push("语义自检包含未知条目：" + id);
  return { passed: errors.length === 0, errors };
}

function atomicWriteJson(file, value) {
  const tmp = file + ".tmp-" + process.pid;
  fs.writeFileSync(tmp, JSON.stringify(value, null, 2) + "\n", "utf8");
  fs.renameSync(tmp, file);
}

function recordNoAiSlopReview({ reportPath, recordPath, evalPassed, evalEvidence }) {
  if (!fs.existsSync(reportPath)) throw new Error("报告文件不存在：" + reportPath);
  const reportText = fs.readFileSync(reportPath, "utf8");
  const reportHash = sha256(reportText);
  let semanticReview = null;
  if (evalEvidence) {
    const validation = validateSemanticReview(evalEvidence);
    if (!validation.passed) throw new Error("语义自检记录不完整：\\n" + validation.errors.map((item) => "  - " + item).join("\\n"));
    if (evalEvidence.report_sha256 !== reportHash) throw new Error("语义自检记录 report_sha256 与当前报告不一致。");
    semanticReview = { ...evalEvidence, status: "completed" };
  } else if (evalPassed === true) {
    // 兼容旧运行；新 lifecycle contract 会要求有逐项依据的结构化记录。
    semanticReview = { status: "legacy_boolean_only", reviewer: null, independence: null, reviewed_at: null, checklist: [] };
  }

  if (!fs.existsSync(reportPath)) throw new Error("报告文件不存在：" + reportPath);
  const text = fs.readFileSync(reportPath, "utf8");
  const scan = inspectNoAiSlop(text);
  if (!scan.passed) {
    const err = new Error("确定性 AI 腔检查未通过，未写入通过记录：\n" + scan.errors.map(x => "  - " + x).join("\n"));
    err.scan = scan;
    throw err;
  }
  const absRecord = path.resolve(recordPath);
  fs.mkdirSync(path.dirname(absRecord), { recursive: true });
  const record = {
    schema_version: "1.0.0",
    skill: "no-ai-slop",
    upstream_commit: UPSTREAM_COMMIT,
    upstream_zh_commit: UPSTREAM_ZH_COMMIT,
    report_file: path.relative(path.dirname(absRecord), path.resolve(reportPath)).split(path.sep).join("/"),
    report_sha256: sha256(text),
    checked_at: new Date().toISOString(),
    quality_scope: "deterministic-language-pattern-scan-only",
    does_not_assert_semantic_quality: true,
    eval_passed: Boolean(semanticReview),
    semantic_review: semanticReview,
    deterministic_passed: true,
    passed: true,
    warning_count: scan.warnings.length,
    warnings: scan.warnings.slice(0, 50).map(w => ({ rule: w.rule, line: w.line, match: w.match }))
  };
  atomicWriteJson(absRecord, record);
  return { record, scan };
}

function verifyNoAiSlopReview({ reportPath, recordPath, requireSemanticEvidence = false, rescan = true }) {
  const errors = [];
  if (!fs.existsSync(reportPath)) errors.push("缺少报告文件：" + reportPath);
  if (!fs.existsSync(recordPath)) {
    errors.push("缺少 no-ai-slop 确定性检查记录：" + recordPath + "；报告生成或修改后必须执行 no-ai-slop 扫描并写入记录。");
    return { passed: false, errors };
  }
  let record;
  try { record = JSON.parse(fs.readFileSync(recordPath, "utf8")); }
  catch (e) { errors.push("no-ai-slop 审查记录无法解析：" + e.message); return { passed: false, errors }; }

  if (record.skill !== "no-ai-slop") errors.push("no-ai-slop 记录 skill 字段不是 no-ai-slop。");
  if (record.passed !== true || record.deterministic_passed !== true) errors.push("no-ai-slop 记录未标记确定性检查通过。");
  if (requireSemanticEvidence) {
    if (!record.semantic_review || record.semantic_review.status !== "completed") errors.push("新流程要求逐项结构化语义自检记录，旧版 eval_passed 布尔值不足以放行。");
    else {
      errors.push(...validateSemanticReview(record.semantic_review).errors);
      if (record.semantic_review.report_sha256 !== record.report_sha256) errors.push("语义自检报告哈希与审查记录 report_sha256 不一致。");
    }
  }
  if (errors.length || !fs.existsSync(reportPath)) return { passed: false, errors };

  const text = fs.readFileSync(reportPath, "utf8");
  if (record.report_sha256 !== sha256(text)) {
    errors.push("报告在 no-ai-slop 审查后又被修改（report_sha256 不一致）；必须重新执行 no-ai-slop 编辑、eval 自检和检查命令。");
  }
  const scan = rescan ? inspectNoAiSlop(text) : { errors: [], warnings: record.warnings || [] };
  errors.push(...scan.errors.map(x => "确定性 AI 腔检查：" + x));
  return { passed: errors.length === 0, errors, record, warnings: scan.warnings };
}

function main() {
  const args = process.argv.slice(2);
  const reportArg = args.shift();
  let recordPath = null, verifyPath = null, evalPath = null, evalPassed = false, requireSemanticEvidence = false;
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === "--record") { recordPath = args[++i]; if (!recordPath) throw new Error("--record 必须指定记录文件路径。"); }
    else if (a === "--verify") { verifyPath = args[++i]; if (!verifyPath) throw new Error("--verify 必须指定记录文件路径。"); }
    else if (a === "--eval-passed") evalPassed = true;
    else if (a === "--require-semantic-evidence") requireSemanticEvidence = true;
    else if (a === "--eval-evidence") { evalPath = args[++i]; if (!evalPath) throw new Error("--eval-evidence 必须指定 JSON 文件路径。"); }
    else throw new Error("未知参数：" + a);
  }
  if (!reportArg || (recordPath && verifyPath) || (recordPath && evalPassed && evalPath)) {
    process.stderr.write("用法：\n  node .scripts/check-no-ai-slop.js <报告.md>\n  node .scripts/check-no-ai-slop.js <报告.md> --record <记录.json> --eval-evidence <语义自检.json>\n  node .scripts/check-no-ai-slop.js <报告.md> --record <记录.json> --eval-passed（仅兼容旧运行）\n  node .scripts/check-no-ai-slop.js <报告.md> --verify <记录.json> [--require-semantic-evidence]\n");
    process.exitCode = 2;
    return;
  }
  const reportPath = path.resolve(reportArg);
  if (!fs.existsSync(reportPath)) { process.stderr.write("✗ 报告文件不存在：" + reportPath + "\n"); process.exitCode = 1; return; }

  if (verifyPath) {
    const result = verifyNoAiSlopReview({ reportPath, recordPath: path.resolve(verifyPath), requireSemanticEvidence });
    if (!result.passed) { process.stderr.write("✗ no-ai-slop 审查记录校验未通过\n" + result.errors.map(x => "  - " + x).join("\n") + "\n"); process.exitCode = 1; return; }
    process.stdout.write("✓ no-ai-slop 审查记录与当前报告匹配\n");
    return;
  }

  if (recordPath) {
    try {
      const evalEvidence = evalPath ? JSON.parse(fs.readFileSync(path.resolve(evalPath), "utf8")) : null;
      const { record, scan } = recordNoAiSlopReview({ reportPath, recordPath, evalPassed, evalEvidence });
      process.stdout.write("✓ no-ai-slop 确定性语言扫描通过并已写入记录（仅表示语言模式扫描通过，不代表分析质量或整体语义通过，仍需 Final Review）：" + recordPath + "（sha256 " + record.report_sha256.slice(0, 12) + "…，warning " + scan.warnings.length + "）\n");
    } catch (e) {
      process.stderr.write("✗ " + e.message + "\n");
      process.exitCode = 1;
    }
    return;
  }

  const scan = inspectNoAiSlop(fs.readFileSync(reportPath, "utf8"));
  for (const w of scan.warnings) process.stdout.write("提示 第 " + w.line + " 行 [" + w.rule + "]「" + w.match + "」：" + w.suggestion + "\n");
  if (!scan.passed) {
    process.stderr.write("✗ no-ai-slop 确定性检查未通过\n" + scan.errors.map(x => "  - " + x).join("\n") + "\n");
    process.exitCode = 1;
    return;
  }
  process.stdout.write("✓ no-ai-slop 确定性检查通过（warning " + scan.warnings.length + "；语义自检仍需按 eval.md 完成）\n");
}

if (require.main === module) {
  try { main(); } catch (e) { process.stderr.write("✗ " + e.message + "\n"); process.exitCode = 2; }
}

module.exports = { UPSTREAM_COMMIT, UPSTREAM_ZH_COMMIT, RECORD_FILENAME, SEMANTIC_REVIEW_CRITERIA, validateSemanticReview, inspectNoAiSlop, recordNoAiSlopReview, verifyNoAiSlopReview };
