#!/usr/bin/env node
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const {
  parseMarkdown,
  findMarkdownTable,
  splitBeforeHeading,
  topLevelMetrics
} = require("./lib/markdown");

const PLACEHOLDERS = new Set(["待填写", "TBD", "—", "-", "N/A", "待补充"]);

function isPlaceholder(value) {
  const normalized = String(value || "").trim();
  return !normalized || PLACEHOLDERS.has(normalized);
}

function reportBody(markdown) {
  return splitBeforeHeading(markdown, token =>
    token.depth === 2 && /^(参考来源|参考资料|脚注|参考文献|References|Sources)/i.test(token.text || "")
  );
}

function headingSections(markdown) {
  const tokens = parseMarkdown(markdown);
  const sections = [];
  let current = null;
  for (const token of tokens) {
    if (token.type === "heading") {
      if (current) sections.push(current);
      current = { depth: token.depth, title: token.text || "", body: "" };
    } else if (current) {
      current.body += token.raw || "";
    }
  }
  if (current) sections.push(current);
  return sections;
}

function narrativeBlocks(markdown) {
  const body = reportBody(markdown);
  return parseMarkdown(body)
    .filter(token => token.type === "paragraph")
    .map(token => String(token.text || "").replace(/\[\^[^\]]+\]/g, " ").replace(/\s+/g, " ").trim())
    .filter(text => text.length > 0);
}

function inspectAnalysisRisks(markdown) {
  const newline = String.fromCharCode(10);
  const body = reportBody(markdown).replaceAll(String.fromCharCode(13) + newline, newline);
  const paragraphs = body.split(newline + newline)
    .map(value => value.trim())
    .filter(value => value && !value.startsWith("#") && !value.startsWith("|"));
  const warnings = [];
  let sourceDenseParagraphs = 0;
  let numericDenseParagraphs = 0;
  let processLeakParagraphs = 0;
  let internalIdParagraphs = 0;
  let unexplainedMetricParagraphs = 0;

  paragraphs.forEach((raw, index) => {
    const readerText = raw.replace(/\[\^S[0-9]{2,}\]/g, " ").replace(/\[\^[0-9]+\]/g, " ");
    const internalIds = [...new Set(readerText.match(/\b(?:S|I|C)[0-9]{2,}\b/g) || [])];
    if (internalIds.length) {
      internalIdParagraphs += 1;
      warnings.push("正文第 " + (index + 1) + " 段暴露内部编号 " + internalIds.join("、") + "；改用研究名称或作者，并将编号留在研究工作文件中。");
    }
    const sourceIds = new Set((raw.match(/S[0-9]{2,}/g) || []).map(value => value.toUpperCase()));
    const withoutSourceIds = raw.replace(/S[0-9]{2,}/g, " ");
    const numberCount = (withoutSourceIds.match(/[0-9][0-9,]*([.][0-9]+)?(%|毫秒|ms|秒|bps?|笔|家|次|年|月|天)?/g) || []).length;
    const paragraphNo = index + 1;

    if (raw.length >= 450 && sourceIds.size >= 8) {
      sourceDenseParagraphs += 1;
      warnings.push("正文第 " + paragraphNo + " 段较长（" + raw.length + " 字）且出现 " + sourceIds.size +
        " 个不同来源 ID；检查它是否仍在罗列材料，而没有归纳共同发现、差异原因和结论。");
    }

    if (raw.length >= 650 && sourceIds.size >= 5 && numberCount >= 7) {
      numericDenseParagraphs += 1;
      warnings.push("正文第 " + paragraphNo + " 段同时包含较多来源编号和数字（来源 " + sourceIds.size +
        " 个、数字表达 " + numberCount + " 处）；确认这些数据口径可比，并且每个数字都在支持一个明确判断。");
    }

    const hasMetric = /\b(?:F1(?:[- ]?score)?|PR[- ]?AUC|AUPRC|ROC[- ]?AUC|AUC|accuracy|precision|recall|latency)\b|准确率|精确率|召回率|误报|漏报|推理延迟/i.test(readerText);
    const hasMetricValue = /(?:=|为|达(?:到)?|约|低于|高于|从|至|降至|升至)\s*[<>≤≥]?\s*\d/i.test(readerText);
    const explainsMeaning = /(精确率|召回率|误报|漏报|阈值|排序|基线|业务|决策|不能说明|不代表|无法判断|意味着|说明了|说明|代表|衡量|反映|原因在于|由于|因为|数据集|样本|切分|类别不平衡|合成|真实交易)/i.test(readerText);
    if (hasMetric && hasMetricValue && !explainsMeaning) {
      unexplainedMetricParagraphs += 1;
      warnings.push("正文第 " + (index + 1) + " 段列出了模型指标，但没有解释指标含义、比较基线或业务影响；补充解释，或把单纯结果移到脚注/附录。");
    }

    const lower = raw.toLowerCase();
    const processPhrase =
      lower.includes("逐字节核对") ||
      lower.includes("检索转录") ||
      lower.includes("模型转录") ||
      lower.includes("原始检索响应") ||
      lower.includes("checkpoint") ||
      lower.includes("gate 0") || lower.includes("gate 1") ||
      lower.includes("gate 2") || lower.includes("gate 3") ||
      lower.includes("gate 4") || lower.includes("gate 5") ||
      lower.includes("gate 6") ||
      /r[0-9]+.{0,32}(补齐|补抓|新增|核对)/i.test(raw) ||
      (raw.includes("本轮") && (raw.includes("补齐") || raw.includes("补抓") || raw.includes("新增")));
    if (processPhrase) {
      processLeakParagraphs += 1;
      warnings.push("正文第 " + paragraphNo + " 段出现研究执行过程或内部阶段用语；确认它是否属于研究结论，而不是日志或交接内容。");
    }
  });

  return {
    warnings,
    metrics: { sourceDenseParagraphs, numericDenseParagraphs, processLeakParagraphs, internalIdParagraphs, unexplainedMetricParagraphs }
  };
}

function parseInsightMap(markdown) {
  const errors = [];
  const warnings = [];
  const table = findMarkdownTable(markdown, headers =>
    headers.includes("ID") && headers.includes("洞察命题")
  );
  if (!table) return { rows: [], errors: ["insight-map.md 缺少包含 ID 和洞察命题列的 Markdown 表格。"], warnings, format: null };

  const compactFields = ["ID", "洞察命题", "核心证据", "详情定位"];
  const legacyFields = ["ID", "洞察命题", "证据来源", "反证/替代解释", "推理连接", "决策含义", "置信边界"];
  const compact = compactFields.every(name => table.headers.includes(name));
  const required = compact ? compactFields : legacyFields;
  for (const field of required) {
    if (!table.headers.includes(field)) errors.push("洞察图缺少列：" + field);
  }

  const rows = table.rows
    .map(row => Object.fromEntries(table.headers.map((header, index) => [header, row.values[index] || ""])))
    .filter(row => /^I\d{2,}$/.test(row.ID || ""));

  const ids = new Set();
  for (const row of rows) {
    if (ids.has(row.ID)) errors.push("洞察 ID 重复：" + row.ID);
    ids.add(row.ID);
    for (const field of required.slice(1)) {
      if (isPlaceholder(row[field])) errors.push(row.ID + " 的 " + field + " 为空或仍是占位值。");
    }
    const evidence = row[compact ? "核心证据" : "证据来源"] || "";
    if (!/S\d{2,}/.test(evidence)) errors.push(row.ID + " 未关联来源 ID。");
  }
  if (!rows.length) errors.push("洞察图没有可追溯的洞察记录。");
  if (rows.length > 0 && rows.length < 3) warnings.push("洞察图只有 " + rows.length + " 条洞察；窄范围研究可以接受，但 Gate 4 应说明范围依据。");

  if (compact) {
    const sections = headingSections(markdown);
    const detailLabels = ["反证/替代解释", "推理连接", "决策含义", "置信边界"];
    for (const row of rows) {
      const section = sections.find(item => {
        if (item.depth !== 3 || !item.title.startsWith(row.ID)) return false;
        return item.title.length === row.ID.length || /\s/.test(item.title[row.ID.length]);
      });
      if (!section) {
        errors.push(row.ID + " 缺少独立详情小节（### " + row.ID + "）。");
        continue;
      }
      for (const label of detailLabels) {
        const detailLine = section.body.split(/\r?\n/).map(line =>
          line.trim().replace(/^[-*+]\s*/, "").replace(/\*\*/g, "")
        ).find(line => line.startsWith(label + "：") || line.startsWith(label + ":"));
        const value = detailLine ? detailLine.replace(/^.*?[：:]/, "").trim() : "";
        if (isPlaceholder(value) || value.length < 8) {
          errors.push(row.ID + " 详情小节缺少实质性的“" + label + "”。");
        }
      }
    }
  }
  return { rows, errors, warnings, format: compact ? "compact" : "legacy" };
}

function inspectReportQuality({ topicDir, runId }) {
  const errors = [];
  const warnings = [];
  const runDir = path.join(topicDir, "runs", runId);
  const reportPath = path.join(runDir, "report.md");
  const mapPath = path.join(runDir, "insight-map.md");
  if (!fs.existsSync(reportPath)) errors.push("缺少 report.md。");
  if (errors.length) return { passed: false, structural_passed: false, quality_scope: "deterministic-structure-and-risk-signals", semantic_review_required: true, errors, warnings, metrics: null };

  const markdown = fs.readFileSync(reportPath, "utf8");
  const body = reportBody(markdown);
  const tokens = parseMarkdown(body);
  const headings = tokens.filter(token => token.type === "heading");
  const hasConclusion = headings.some(token =>
    token.depth === 2 && /^(核心结论|执行摘要|结论摘要|Executive Summary)/i.test(token.text || "")
  );
  const hasAnalysis = headings.some(token =>
    token.depth === 2 && /(洞察|综合分析|分析主线|关键判断)/.test(token.text || "")
  );
  if (!hasConclusion) warnings.push("报告没有使用固定的核心结论/执行摘要标题；由 Final Review 判断是否影响读者理解。");
  if (!hasAnalysis) warnings.push("报告没有使用固定的分析/洞察章节标题；由 Final Review 判断论证是否清楚。");

  const conclusionIndex = tokens.findIndex(token =>
    token.type === "heading" && token.depth === 2 &&
    /^(核心结论|执行摘要|结论摘要|Executive Summary)/i.test(token.text || "")
  );
  let conclusionItems = 0;
  if (conclusionIndex >= 0) {
    for (let i = conclusionIndex + 1; i < tokens.length; i++) {
      const token = tokens[i];
      if (token.type === "heading" && token.depth <= 2) break;
      if (token.type === "list") conclusionItems += (token.items || []).length;
    }
  }
  if (hasConclusion && conclusionItems < 3) {
    warnings.push("执行摘要中的列表判断少于 3 条；这只是结构提示，不代表结论不足。");
  }

  const paragraphs = narrativeBlocks(body);
  const analysisRisks = inspectAnalysisRisks(markdown);
  warnings.push(...analysisRisks.warnings);
  const metrics = topLevelMetrics(tokens);
  const structuredBlocks = metrics.lists + metrics.tables;
  const contentBlocks = metrics.paragraphs + structuredBlocks;
  const structuredRatio = contentBlocks ? structuredBlocks / contentBlocks : 1;
  const reasoningPattern = /(因此|原因在于|机制是|机制在于|由于|取决于|受制于|相较于|反之|取舍|权衡|如果.{0,35}则|because|therefore|this implies|trade-?off)/gi;
  const reasoningHits = (body.match(reasoningPattern) || []).length;
  const longParagraphs = paragraphs.filter(text => text.length >= 90).length;

  if (paragraphs.length < 6) warnings.push("解释性段落少于 6 段（当前 " + paragraphs.length + " 段）；请由 Gate 判断是否影响论证。");
  if (reasoningHits < 5) warnings.push("因果、机制和取舍表达提示词少于 5 次（当前 " + reasoningHits + " 次）；词语数量不代表推理质量。");
  if (structuredRatio > 0.72) warnings.push("表格和列表占内容块比例较高（" + structuredRatio.toFixed(2) + "）；请由 Gate 判断是否用结构化信息替代了解释。");
  if (/供报告采用|以下为搜索结果汇总|按来源逐条罗列/.test(body)) warnings.push("正文疑似保留分析草稿/资料汇编措辞，请检查是否已转为面向读者的研究判断。");

  let insight = { rows: [], errors: [], warnings: [] };
  if (fs.existsSync(mapPath)) {
    insight = parseInsightMap(fs.readFileSync(mapPath, "utf8"));
    errors.push(...insight.errors);
    warnings.push(...insight.warnings);
  }
  const reportInsightIds = new Set([...body.matchAll(/\bI\d{2,}\b/g)].map(match => match[0]));
  const referencedInsights = insight.rows.filter(row => reportInsightIds.has(row.ID)).length;
  if (insight.rows.length && referencedInsights === 0) warnings.push("报告正文没有直接引用洞察图中的 ID；由 Final Review 判断是否需要映射。");
  if (referencedInsights > 0 && referencedInsights < insight.rows.length) warnings.push("报告正文引用了 " + referencedInsights + "/" + insight.rows.length + " 条洞察。");

  return {
    passed: errors.length === 0,
    structural_passed: errors.length === 0,
    quality_scope: "deterministic-structure-and-risk-signals",
    semantic_review_required: true,
    errors,
    warnings,
    metrics: {
      narrativeParagraphs: paragraphs.length,
      longNarrativeParagraphs: longParagraphs,
      reasoningHits,
      structuredRatio: Number(structuredRatio.toFixed(3)),
      insightCount: insight.rows.length,
      referencedInsights,
      conclusionItems,
      contentBlocks,
      ...analysisRisks.metrics
    }
  };
}

function main() {
  const args = process.argv.slice(2);
  const workdir = args.shift();
  const index = args.indexOf("--run");
  const runId = index >= 0 ? args[index + 1] : null;
  if (!workdir || !runId) {
    process.stderr.write("用法：node .scripts/check-report-quality.js <研究工作目录> --run <run-id>\n");
    process.exitCode = 2;
    return;
  }
  const repoRoot = path.resolve(__dirname, "..");
  const topicDir = path.resolve(repoRoot, workdir);
  const result = inspectReportQuality({ topicDir, runId });
  for (const warning of result.warnings || []) process.stdout.write("! " + warning + "\n");
  if (!result.passed) {
    process.stderr.write("✗ 报告结构检查未通过\n" + result.errors.map(item => "  - " + item).join("\n") + "\n");
    process.exitCode = 1;
  } else {
    process.stdout.write("✓ 报告结构与风险信号检查通过（仅为确定性检查，不代表语义质量通过；交付前仍需 Final Review）：" + JSON.stringify(result.metrics) + "\n");
  }
}

if (require.main === module) main();
module.exports = { inspectReportQuality, inspectAnalysisRisks, reportBody, narrativeBlocks, parseInsightMap, headingSections };
