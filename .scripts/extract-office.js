#!/usr/bin/env node
const { extractDocument } = require('./lib/document-extraction');

extractDocument({
  argv: process.argv.slice(2),
  label: 'office',
  expectedExtensions: ['.docx', '.pptx', '.xlsx', '.odt', '.odp', '.ods', '.odg', '.rtf'],
}).catch((error) => {
  process.stderr.write(`Office 文档提取失败：${error.message}\n`);
  process.exitCode = 1;
});
