"use strict";
const { marked } = require("marked");

function parseMarkdown(source) {
  return marked.lexer(String(source ?? ""), { gfm: true, breaks: false, pedantic: false });
}

function cellText(cell) {
  return String(cell?.text ?? "").trim();
}

function tableRecord(token, line = null) {
  return {
    headers: (token.header || []).map(cellText),
    rows: (token.rows || []).map((row, index) => ({
      values: row.map(cellText),
      line: Number.isInteger(line) ? line + index + 2 : null
    })),
    line,
    raw: token.raw || ""
  };
}

function findMarkdownTable(source, predicate) {
  const tokens = parseMarkdown(source);
  const visit = (items, lineOffset = 1) => {
    let currentLine = lineOffset;
    for (const token of items || []) {
      const raw = token.raw || "";
      if (token.type === "table") {
        const record = tableRecord(token, currentLine);
        if (predicate(record.headers, record)) return record;
      }
      let nested = null;
      if (token.type === "blockquote" && Array.isArray(token.tokens)) {
        nested = visit(token.tokens, currentLine);
      } else if (token.type === "list" && Array.isArray(token.items)) {
        for (const item of token.items) {
          nested = visit(item.tokens || [], currentLine);
          if (nested) break;
        }
      }
      if (nested) return nested;
      currentLine += (raw.match(/\n/g) || []).length;
    }
    return null;
  };
  return visit(tokens);
}

function listMarkdownTables(source) {
  const tables = [];
  const visit = (items, lineOffset = 1) => {
    let currentLine = lineOffset;
    for (const token of items || []) {
      const raw = token.raw || "";
      if (token.type === "table") tables.push(tableRecord(token, currentLine));
      if (token.type === "blockquote" && Array.isArray(token.tokens)) {
        visit(token.tokens, currentLine);
      } else if (token.type === "list" && Array.isArray(token.items)) {
        for (const item of token.items) visit(item.tokens || [], currentLine);
      }
      currentLine += (raw.match(/\n/g) || []).length;
    }
  };
  visit(parseMarkdown(source));
  return tables;
}

function maskFencedCode(source) {
  let fence = null;
  const lines = String(source || "").match(/[^\n]*\n|[^\n]+$/g) || [];
  return lines.map(line => {
    const trimmed = line.replace(/\r?\n$/, "");
    if (fence) {
      const close = trimmed.match(/^ {0,3}(\x60{3,}|~{3,})[ \t]*$/);
      const masked = " ".repeat(line.length);
      if (close && close[1][0] === fence.char && close[1].length >= fence.length) fence = null;
      return masked;
    }
    const open = trimmed.match(/^ {0,3}(\x60{3,}|~{3,})/);
    if (open) {
      fence = { char: open[1][0], length: open[1].length };
      return " ".repeat(line.length);
    }
    return line;
  }).join("");
}

function maskInlineCode(value) {
  const tick = String.fromCharCode(96);
  return String(value || "").replace(new RegExp("(" + tick + "+)([\\s\\S]*?)\\1", "g"), match => " ".repeat(match.length));
}

function extractFootnoteReferences(source) {
  const definitions = new Map();
  const references = new Set();
  const duplicates = new Set();
  const visible = maskInlineCode(maskFencedCode(source));
  for (const [index, originalLine] of visible.split(/\r?\n/).entries()) {
    let line = originalLine;
    const definition = line.match(/^[ \t]{0,3}\[\^([A-Za-z0-9][A-Za-z0-9._-]*)\]:/);
    if (definition) {
      const id = definition[1];
      if (definitions.has(id)) duplicates.add(id);
      else definitions.set(id, index + 1);
      line = line.replace(definition[0], " ".repeat(definition[0].length));
    }
    for (const match of line.matchAll(/(?<!\\)\[\^([A-Za-z0-9][A-Za-z0-9._-]*)\](?!:)/g)) {
      references.add(match[1]);
    }
  }
  return { definitions, references, duplicates };
}

function splitBeforeHeading(source, predicate) {
  let offset = 0;
  for (const token of parseMarkdown(source)) {
    if (token.type === "heading" && predicate(token)) return String(source).slice(0, offset);
    offset += (token.raw || "").length;
  }
  return String(source);
}

function topLevelMetrics(tokens) {
  const metrics = { paragraphs: 0, lists: 0, listItems: 0, tables: 0, headings: 0, codeBlocks: 0, blockquotes: 0 };
  for (const token of tokens || []) {
    if (token.type === "paragraph") metrics.paragraphs += 1;
    if (token.type === "list") {
      metrics.lists += 1;
      metrics.listItems += (token.items || []).length;
    }
    if (token.type === "table") metrics.tables += 1;
    if (token.type === "heading") metrics.headings += 1;
    if (token.type === "code") metrics.codeBlocks += 1;
    if (token.type === "blockquote") metrics.blockquotes += 1;
  }
  return metrics;
}

module.exports = {
  parseMarkdown,
  findMarkdownTable,
  listMarkdownTables,
  extractFootnoteReferences,
  splitBeforeHeading,
  topLevelMetrics,
  maskInlineCode
};
