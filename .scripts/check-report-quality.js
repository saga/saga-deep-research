#!/usr/bin/env node
const fs = require("node:fs");
const path = require("node:path");
function cells(line) { return line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map(value => value.trim()); }
function reportBody(markdown) {
  const lines = markdown.split(/\r?\n/);
  const end = lines.findIndex(line => /^##\s*(参考来源|脚注|References|Sources)\b/i.test(line.trim()));
  return (end >= 0 ? lines.slice(0, end) : lines).join("\n");
}
function narrativeBlocks(markdown) {
  const blocks = markdown.split(/\n\s*\n/), paragraphs = [];
  let inCode = false;
  const fence = String.fromCharCode(96).repeat(3);
  for (const raw of blocks) {
    const block = raw.trim();
    if (!block) continue;
    if (block.startsWith(fence)) { inCode = !inCode; continue; }
    if (inCode) continue;
    if (/^(#{1,6}\s|>|[-*+]\s|\d+[.)]\s|\||\[\^S?\w+\]:)/m.test(block)) continue;
    if (block.split(/\r?\n/).some(line => line.trim().startsWith("|"))) continue;
    const cleaned = block.replace(/\[\^[^\]]+\]/g, " ").replace(/\s+/g, " ").trim();
    if (cleaned.length >= 90) paragraphs.push(cleaned);
  }
  return paragraphs;
}
function parseInsightMap(markdown) {
  const lines = markdown.split(/\r?\n/);
  const h = lines.findIndex(line => line.trim().startsWith("|") && line.includes("洞察命题"));
  if (h < 0) return { rows: [], errors: ["insight-map.md 缺少洞察命题表格。"] };
  const headers = cells(lines[h]);
  const compactFields = ["ID", "洞察命题", "核心证据", "详情定位"];
  const legacyFields = ["ID", "洞察命题", "证据来源", "反证/替代解释", "推理连接", "决策含义", "置信边界"];
  const compact = compactFields.every(name => headers.includes(name));
  const required = compact ? compactFields : legacyFields;
  const errors = required.filter(name => !headers.includes(name)).map(name => "洞察图缺少列：" + name);
  const rows = [];
  for (const line of lines.slice(h + 1)) {
    if (!line.trim().startsWith("|")) { if (rows.length) break; continue; }
    if (/^\s*\|?\s*:?-{3,}/.test(line)) continue;
    const values = cells(line);
    if (!/^I\d{2,}$/.test(values[0] || "")) continue;
    rows.push(Object.fromEntries(headers.map((header, i) => [header, values[i] || ""])));
  }
  const ids = new Set();
  for (const row of rows) {
    if (ids.has(row.ID)) errors.push("洞察 ID 重复：" + row.ID);
    ids.add(row.ID);
    for (const field of required.slice(1)) {
      const value = row[field] || "";
      const minimumLength = compact ? (field === "洞察命题" ? 12 : 3) : (field === "洞察命题" ? 25 : 12);
      if (value.length < minimumLength || ["待填写", "TBD", "—", "-"].includes(value)) errors.push(row.ID + " 的 " + field + " 为空或过于简略。");
    }
    const evidence = row[compact ? "核心证据" : "证据来源"] || "";
    if (!/S\d{2,}/.test(evidence)) errors.push(row.ID + " 未关联来源 ID。");
    if (compact && Object.values(row).some(value => value.length > 220)) errors.push(row.ID + " 的洞察表单元格过长；请将论证移到对应详情小节。");
  }
  if (rows.length < 3) errors.push("洞察图至少需要 3 条可追溯的实质洞察；范围很窄时须由人工 Gate 说明例外。");
  if (compact) {
    const sections = new Map();
    let active = null;
    for (const line of lines.slice(h + 1)) {
      const heading = line.match(/^###\s+(I\d{2,})\b/);
      if (heading) { active = heading[1]; sections.set(active, []); continue; }
      if (active) sections.get(active).push(line);
    }
    const detailLabels = ["反证/替代解释", "推理连接", "决策含义", "置信边界"];
    for (const row of rows) {
      const detailLines = sections.get(row.ID) || [];
      if (!detailLines.length) errors.push(row.ID + " 缺少独立详情小节（### " + row.ID + "）。");
      for (const label of detailLabels) {
        const detailLine = detailLines.find(line => {
          const trimmed = line.trim().replace(/^[-*]\s*/, "").replace(/\*\*/g, "");
          return trimmed.startsWith(label + "：") || trimmed.startsWith(label + ":");
        });
        const value = detailLine ? detailLine.trim().replace(/^[-*]\s*/, "").replace(/\*\*/g, "").replace(/^.*?[：:]/, "").trim() : "";
        if (value.length < 8) errors.push(row.ID + " 详情小节缺少实质性的“" + label + "”。");
      }
    }
  }
  return { rows, errors, format: compact ? "compact" : "legacy" };
}
function inspectReportQuality({ topicDir, runId }) {
  const errors = [], runDir = path.join(topicDir, "runs", runId);
  const reportPath = path.join(runDir, "report.md"), mapPath = path.join(runDir, "insight-map.md");
  if (!fs.existsSync(reportPath)) errors.push("缺少 report.md。");
  if (!fs.existsSync(mapPath)) errors.push("缺少 insight-map.md。");
  if (errors.length) return { passed: false, errors };
  const markdown = fs.readFileSync(reportPath, "utf8"), body = reportBody(markdown), lines = body.split(/\r?\n/);
  if (!/##\s*(核心结论|执行摘要|结论摘要|Executive Summary)/i.test(body)) errors.push("报告缺少核心结论/执行摘要。");
  if (!/^##\s*.*(洞察|综合分析|分析主线|关键判断)/m.test(body)) errors.push("报告缺少独立的综合分析/洞察章节。");
  const conclusion = body.match(/##\s*(?:核心结论|执行摘要|结论摘要|Executive Summary)[\s\S]*?(?=\n##\s|$)/i);
  const conclusionItems = conclusion ? (conclusion[0].match(/^\s*(?:\d+[.)]|[-*+])\s+/gm) || []).length : 0;
  if (conclusionItems < 3) errors.push("核心结论至少需要 3 条可区分的判断。");
  const prose = narrativeBlocks(body);
  if (prose.length < 6) errors.push("报告解释性正文不足：至少需要 6 段完整论证段落，不能只靠表格/列表承载内容。");
  const pattern = /(因此|原因在于|机制是|机制在于|由于|取决于|受制于|相较于|反之|取舍|权衡|如果.{0,35}则|because|therefore|this implies|trade-?off)/gi;
  const reasoningHits = (body.match(pattern) || []).length;
  if (reasoningHits < 5) errors.push("解释链不足：正文需要明确说明原因、机制、边界、取舍和决策含义，而非罗列事实。");
  const structured = lines.filter(line => /^\s*(?:\||[-*+]\s|\d+[.)]\s)/.test(line)).length;
  const bodyLines = lines.filter(line => line.trim() && !/^#{1,6}\s/.test(line) && !line.startsWith(String.fromCharCode(96).repeat(3))).length;
  const structuredRatio = bodyLines ? structured / bodyLines : 1;
  if (structuredRatio > 0.72) errors.push("正文过度依赖表格/列表（结构化行占比 " + structuredRatio.toFixed(2) + "）；须把比较结果解释成论证。");
  if (/供报告采用|以下为搜索结果汇总|按来源逐条罗列/.test(body)) errors.push("报告保留了分析草稿/资料汇编措辞，应重写为面向读者的研究判断。");
  const insight = parseInsightMap(fs.readFileSync(mapPath, "utf8"));
  errors.push(...insight.errors);
  for (const id of ["I01", "I02", "I03"]) if (!body.includes(id)) errors.push("报告正文未引用洞察图中的关键洞察：" + id);
  return { passed: errors.length === 0, errors, metrics: { narrativeParagraphs: prose.length, reasoningHits, structuredRatio: Number(structuredRatio.toFixed(3)), insightCount: insight.rows.length, conclusions: conclusionItems } };
}
function main() {
  const args = process.argv.slice(2), workdir = args.shift(), index = args.indexOf("--run"), runId = index >= 0 ? args[index + 1] : null;
  if (!workdir || !runId) { process.stderr.write("用法：node .scripts/check-report-quality.js <研究工作目录> --run <run-id>\n"); process.exitCode = 2; return; }
  const repoRoot = path.resolve(__dirname, ".."), topicDir = path.resolve(repoRoot, workdir);
  const result = inspectReportQuality({ topicDir, runId });
  if (!result.passed) { process.stderr.write("✗ 报告质量 Gate 未通过\n" + result.errors.map(item => "  - " + item).join("\n") + "\n"); process.exitCode = 1; }
  else process.stdout.write("✓ 报告质量 Gate 通过：" + JSON.stringify(result.metrics) + "\n");
}
if (require.main === module) main();
module.exports = { inspectReportQuality, reportBody, narrativeBlocks, parseInsightMap };
