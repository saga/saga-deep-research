"use strict";
const fs = require("node:fs/promises");
const path = require("node:path");

function findRunRoot(workdir, references = []) {
  const root = path.resolve(workdir);
  for (const reference of references) {
    if (typeof reference !== "string" || !reference) continue;
    const absolute = path.resolve(root, reference);
    const relative = path.relative(root, absolute);
    if (relative === ".." || relative.startsWith(".." + path.sep) || path.isAbsolute(relative)) continue;
    const parts = relative.split(path.sep);
    const index = parts.indexOf("runs");
    if (index >= 0 && parts[index + 1] && parts[index + 1] !== "." && parts[index + 1] !== "..") return path.join(root, "runs", parts[index + 1]);
  }
  return null;
}

async function appendExecutionEvent({ workdir, references = [], event }) {
  const runRoot = findRunRoot(workdir, references);
  if (!runRoot) return false;
  const file = path.join(runRoot, "execution-events.jsonl");
  await fs.appendFile(file, JSON.stringify({ ...event, recorded_at: new Date().toISOString() }) + "\n", "utf8");
  return true;
}

module.exports = { findRunRoot, appendExecutionEvent };
