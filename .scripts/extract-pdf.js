#!/usr/bin/env node
const { extractDocument } = require('./lib/document-extraction');

extractDocument({
  argv: process.argv.slice(2),
  label: 'pdf',
  expectedExtensions: ['.pdf'],
}).catch((error) => {
  process.stderr.write(`PDF 文档提取失败：${error.message}\n`);
  process.exitCode = 1;
});
