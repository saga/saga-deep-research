#!/usr/bin/env node
const fs = require('node:fs');

function stripCode(text) {
  return text
    .replace(/(^|\n)[ \t]*(`{3,}|~{3,})[^\n]*\n[\s\S]*?\n[ \t]*\2[ \t]*(?=\n|$)/g, '\n')
    .replace(/`+[^\n`]*`+/g, '');
}

function checkFile(file) {
  const source = stripCode(fs.readFileSync(file, 'utf8'));
  const definitions = new Map();
  const references = new Set();
  const errors = [];

  for (const [index, line] of source.split(/\r?\n/).entries()) {
    const definition = line.match(/^[ \t]{0,3}\[\^([A-Za-z0-9][A-Za-z0-9._-]*)\]:/);
    if (definition) {
      const id = definition[1];
      if (definitions.has(id)) {
        errors.push(`重复定义 [^${id}]（第 ${index + 1} 行；首次定义在第 ${definitions.get(id)} 行）`);
      } else {
        definitions.set(id, index + 1);
      }
      continue;
    }
    for (const match of line.matchAll(/(?<!\\)\[\^([A-Za-z0-9][A-Za-z0-9._-]*)\](?!:)/g)) {
      references.add(match[1]);
    }
  }

  for (const id of references) {
    if (!definitions.has(id)) errors.push(`引用 [^${id}] 没有对应定义`);
  }
  for (const [id, line] of definitions) {
    if (!references.has(id)) errors.push(`定义 [^${id}] 未被引用（第 ${line} 行）`);
  }

  return errors;
}

function main() {
  const files = process.argv.slice(2).filter((arg) => arg !== '--');
  if (!files.length || files.includes('--help') || files.includes('-h')) {
    process.stdout.write('用法：node .scripts/check-citations.js <markdown-file> [more-files...]\n');
    process.exitCode = files.length ? 0 : 2;
    return;
  }

  let failed = false;
  for (const file of files) {
    try {
      const errors = checkFile(file);
      if (errors.length) {
        failed = true;
        process.stderr.write(`✗ ${file}\n${errors.map((error) => `  - ${error}`).join('\n')}\n`);
      } else {
        process.stdout.write(`✓ ${file}\n`);
      }
    } catch (error) {
      failed = true;
      process.stderr.write(`✗ ${file}: ${error.message}\n`);
    }
  }
  if (failed) process.exitCode = 1;
}

main();
