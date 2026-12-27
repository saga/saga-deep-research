#!/usr/bin/env node
const fs = require('node:fs/promises');
const path = require('node:path');

const roots = ['src', 'scripts'];
const patterns = [
  { label: 'os.tmpdir()', regex: /os\.tmpdir\s*\(/ },
  { label: 'tmpdir()', regex: /\btmpdir\s*\(/ },
  { label: 'OS temporary path', regex: /(?:['"`])\/(?:tmp|var\/tmp)\// },
  { label: 'temporary directory environment', regex: /(?:TMPDIR|TEMP|TMP)\s*\)/ },
];
const allowed = new Set(['scripts/check-no-os-temp.js']);

async function walk(dir) {
  let items;
  try { items = await fs.readdir(dir, { withFileTypes: true }); } catch { return []; }
  const files = [];
  for (const item of items) {
    const target = path.join(dir, item.name);
    if (item.isDirectory()) files.push(...await walk(target));
    else if (item.isFile() && /\.(?:js|cjs|mjs)$/.test(item.name)) files.push(target);
  }
  return files;
}

(async () => {
  const violations = [];
  for (const root of roots) {
    for (const file of await walk(path.resolve(root))) {
      const relative = path.relative(process.cwd(), file).split(path.sep).join('/');
      if (allowed.has(relative)) continue;
      const lines = (await fs.readFile(file, 'utf8')).split(/\r?\n/);
      lines.forEach((line, index) => {
        for (const pattern of patterns) if (pattern.regex.test(line)) {
          violations.push(relative + ':' + (index + 1) + ': ' + pattern.label);
        }
      });
    }
  }
  if (violations.length) {
    process.stderr.write('Forbidden OS-temp usage detected:\n' + violations.join('\n') + '\n');
    process.exitCode = 1;
  } else console.log('No OS temporary-directory usage found in runtime/scripts.');
})().catch((error) => { process.stderr.write((error.stack || error.message) + '\n'); process.exitCode = 1; });
