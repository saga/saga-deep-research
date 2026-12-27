const fs = require('node:fs/promises');
const path = require('node:path');

class ResearchStore {
  constructor(root = process.env.RESEARCH_DIR || '.data/research') {
    this.root = path.resolve(root);
  }

  async init() {
    await fs.mkdir(this.root, { recursive: true });
  }

  file(id) {
    if (!/^[a-zA-Z0-9_-]+$/.test(id)) throw new Error('Invalid research id');
    return path.join(this.root, id + '.json');
  }

  async save(task) {
    await this.init();
    const target = this.file(task.id);
    const temp = target + '.' + process.pid + '.tmp';
    await fs.writeFile(temp, JSON.stringify(task, null, 2) + '\n', { mode: 0o600 });
    await fs.rename(temp, target);
  }

  async load(id) {
    return JSON.parse(await fs.readFile(this.file(id), 'utf8'));
  }

  async list() {
    await this.init();
    return (await fs.readdir(this.root)).filter((name) => name.endsWith('.json'));
  }
}

module.exports = { ResearchStore };
