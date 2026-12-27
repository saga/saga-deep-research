#!/usr/bin/env node
const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');

const root = path.resolve(process.env.RESEARCH_DIR || '.data/research');
const repo = path.resolve(process.cwd());
if (root !== repo && !root.startsWith(repo + path.sep)) {
  process.stderr.write('FAIL: RESEARCH_DIR is outside the repository.\n');
  process.exit(1);
}

async function main() {
  let entries;
  try { entries = await fs.readdir(root, { withFileTypes: true }); }
  catch (error) {
    if (error.code === 'ENOENT') {
      console.log('No research artifacts yet; storage root is valid.');
      return;
    }
    throw error;
  }
  const tasks = entries.filter((entry) => entry.isDirectory());
  const errors = [];
  let checked = 0;
  for (const entry of tasks) {
    const dir = path.join(root, entry.name);
    const taskPath = path.join(dir, 'task.json');
    const manifestPath = path.join(dir, 'manifest.json');
    let task;
    let manifest;
    try { task = JSON.parse(await fs.readFile(taskPath, 'utf8')); }
    catch { errors.push(entry.name + ': missing or invalid task.json'); continue; }
    try { manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8')); }
    catch { errors.push(entry.name + ': missing or invalid manifest.json'); continue; }
    if (task.id !== entry.name) errors.push(entry.name + ': task ID does not match directory');
    if (!Array.isArray(manifest.artifacts)) errors.push(entry.name + ': manifest.artifacts must be an array');
    for (const item of manifest.artifacts || []) {
      const target = path.resolve(dir, item.path);
      if (!target.startsWith(dir + path.sep)) { errors.push(entry.name + ': artifact path escapes task directory: ' + item.path); continue; }
      try {
        const body = await fs.readFile(target);
        const hash = crypto.createHash('sha256').update(body).digest('hex');
        if (hash !== item.sha256) errors.push(entry.name + ': hash mismatch: ' + item.path);
        if (body.length !== item.bytes) errors.push(entry.name + ': byte length mismatch: ' + item.path);
        checked++;
      } catch { errors.push(entry.name + ': missing artifact: ' + item.path); }
    }
    if ((task.sources || []).length && !(manifest.artifacts || []).some((item) => item.path.startsWith('sources/'))) {
      errors.push(entry.name + ': sources exist in task state but no durable source captures are registered');
    }
  }
  if (errors.length) {
    process.stderr.write(errors.map((item) => 'FAIL: ' + item).join('\n') + '\n');
    process.exitCode = 1;
  } else {
    console.log('Durable artifact check passed: ' + tasks.length + ' task(s), ' + checked + ' artifact(s).');
  }
}
main().catch((error) => { process.stderr.write((error.stack || error.message) + '\n'); process.exitCode = 1; });
