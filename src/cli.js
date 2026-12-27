#!/usr/bin/env node
const { ResearchStore } = require('./store');
const { CopilotProvider } = require('./providers/copilot');
const { WebResearchProvider } = require('./providers/web');
const { ResearchEngine } = require('./research');

async function main() {
  const [command, ...args] = process.argv.slice(2);
  const store = new ResearchStore();
  const model = new CopilotProvider();
  const web = new WebResearchProvider();
  const engine = new ResearchEngine({
    store, model, web,
    limits: {
      maxIterations: Number(process.env.MAX_ITERATIONS || 4),
      maxQueries: Number(process.env.MAX_QUERIES || 12),
      maxSources: Number(process.env.MAX_SOURCES || 20),
      maxParallel: Number(process.env.MAX_PARALLEL_SEARCHES || 3),
    },
  });
  const controller = new AbortController();
  process.once('SIGINT', () => controller.abort());
  process.once('SIGTERM', () => controller.abort());
  try {
    let task;
    if (command === 'research') {
      task = await engine.create(args.join(' '));
      task = await engine.run(task, controller.signal);
    } else if (command === 'resume') {
      if (!args[0]) throw new Error('Usage: npm start -- resume <research-id>');
      task = await engine.resume(args[0], controller.signal);
    } else {
      throw new Error('Usage: npm start -- research "<question>" | resume <research-id>');
    }
    process.stdout.write(JSON.stringify({ id: task.id, status: task.status, report: task.report }, null, 2) + '\n');
  } finally {
    await model.close();
  }
}

main().catch((error) => {
  process.stderr.write((error.stack || error.message) + '\n');
  process.exitCode = 1;
});
