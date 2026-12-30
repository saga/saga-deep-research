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

function walkBlocks(tokens, visitor, ancestors = []) {
  for (const token of tokens || []) {
    visitor(token, ancestors);
    const nextAncestors = [...ancestors, token.type];
    if (token.type === "blockquote" && Array.isArray(token.tokens)) {
      walkBlocks(token.tokens, visitor, nextAncestors);
    } else if (token.type === "list" && Array.isArray(token.items)) {
      for (const item of token.items) walkBlocks(item.tokens || [], visitor, [...nextAncestors, "list_item"]);
    }
  }
}

function maskInlineCode(value) {
  const tick = String.fromCharCode(96);
  return String(value || "").replace(new RegExp("(" + tick + "+)([\\s\\S]*?)\\1", "g"), match => " ".repeat(match.length));
}

function extractFootnoteReferences(source) {
  const definitions = new Map();
  const references = new Set();
  const duplicates = new Set();

  walkBlocks(parseMarkdown(source), (token, ancestors) => {
    if (token.type !== "paragraph" && token.type !== "heading") return;
    const lines = String(token.raw || "").split(/\r?\n/);
    const definition = lines[0]?.match(/^[ \t]{0,3}\[\^([A-Za-z0-9][A-Za-z0-9._-]*)\]:/);
    if (definition) {
      const id = definition[1];
      if (definitions.has(id)) duplicates.add(id);
      else definitions.set(id, token.position?.start?.line || null);
      lines[0] = lines[0].replace(/^[ \t]{0,3}\[\^[A-Za-z0-9][A-Za-z0-9._-]*\]:/, " ");
    }
    const visible = maskInlineCode(lines.join("\n"));
    for (const match of visible.matchAll(/(?<!\\)\[\^([A-Za-z0-9][A-Za-z0-9._-]*)\](?!:)/g)) {
      references.add(match[1]);
    }
  });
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
