#!/usr/bin/env node
"use strict";

const fs = require("node:fs");
const { extractFootnoteReferences } = require("./lib/markdown");

function checkFile(file) {
  const source = fs.readFileSync(file, "utf8");
  const { definitions, references, duplicates } = extractFootnoteReferences(source);
  const errors = [];
  for (const id of duplicates) errors.push("重复定义 [^" + id + "]。");
  for (const id of references) {
    if (!definitions.has(id)) errors.push("引用 [^" + id + "] 没有对应定义");
  }
  for (const [id, line] of definitions) {
    if (!references.has(id)) errors.push("定义 [^" + id + "] 未被引用" + (line ? "（第 " + line + " 行）" : "") + "。");
  }
  return errors;
}

function main() {
  const files = process.argv.slice(2).filter(arg => arg !== "--");
  if (!files.length || files.includes("--help") || files.includes("-h")) {
    process.stdout.write("用法：node .scripts/check-citations.js <markdown-file> [more-files...]\n");
    process.exitCode = files.length ? 0 : 2;
    return;
  }
  let failed = false;
  for (const file of files) {
    try {
      const errors = checkFile(file);
      if (errors.length) {
        failed = true;
        process.stderr.write("✗ " + file + "\n" + errors.map(error => "  - " + error).join("\n") + "\n");
      } else {
        process.stdout.write("✓ " + file + "\n");
      }
    } catch (error) {
      failed = true;
      process.stderr.write("✗ " + file + ": " + error.message + "\n");
    }
  }
  if (failed) process.exitCode = 1;
}

if (require.main === module) main();
module.exports = { checkFile };
