const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');

class ResearchStore {
  constructor(root = process.env.RESEARCH_DIR || '.data/research') {
    this.root = path.resolve(root);
    this.repoRoot = path.resolve(process.cwd());
    this.manifestQueue = Promise.resolve();
    if (this.root !== this.repoRoot && !this.root.startsWith(this.repoRoot + path.sep)) {
      throw new Error('RESEARCH_DIR must be inside the repository');
    }
  }
  async init() { await fs.mkdir(this.root, { recursive: true }); }
  directory(id) {
    if (!/^[a-zA-Z0-9_-]+$/.test(id)) throw new Error('Invalid research id');
    return path.join(this.root, id);
  }
  file(id) { return path.join(this.directory(id), 'task.json'); }
  async writeFileAtomic(target, content) {
    await fs.mkdir(path.dirname(target), { recursive: true });
    const temp = target + '.' + process.pid + '.' + crypto.randomBytes(4).toString('hex') + '.tmp';
    try {
      await fs.writeFile(temp, content, { mode: 0o600, flag: 'wx' });
      await fs.rename(temp, target);
    } catch (error) {
      await fs.rm(temp, { force: true }).catch(() => {});
      throw error;
    }
  }
  async save(task) {
    await this.init();
    await fs.mkdir(this.directory(task.id), { recursive: true });
    await this.writeFileAtomic(this.file(task.id), JSON.stringify(task, null, 2) + '\n');
  }
  async artifact(task, category, name, content, metadata = {}) {
    if (!/^[a-z0-9_-]+$/i.test(category) || !/^[a-z0-9_.-]+$/i.test(name)) throw new Error('Invalid artifact path');
    const taskDir = this.directory(task.id);
    const body = Buffer.isBuffer(content) ? content : Buffer.from(String(content));
    const target = path.join(taskDir, category, name);
    await this.writeFileAtomic(target, body);
    const relativePath = path.relative(taskDir, target);
    const manifestPath = path.join(taskDir, 'manifest.json');
    const updateManifest = async () => {
      let manifest = { researchId: task.id, artifacts: [] };
      try { manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8')); }
      catch (error) { if (error.code !== 'ENOENT') throw error; }
      manifest.artifacts = manifest.artifacts.filter((item) => item.path !== relativePath);
      manifest.artifacts.push({
        path: relativePath, bytes: body.length,
        sha256: crypto.createHash('sha256').update(body).digest('hex'),
        savedAt: new Date().toISOString(), ...metadata,
      });
      await this.writeFileAtomic(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
    };
    this.manifestQueue = this.manifestQueue.then(updateManifest, updateManifest);
    await this.manifestQueue;
    return relativePath;
  }
  async load(id) {
    try { return JSON.parse(await fs.readFile(this.file(id), 'utf8')); }
    catch (error) {
      if (error.code !== 'ENOENT') throw error;
      const legacyFile = path.join(this.root, id + '.json');
      const task = JSON.parse(await fs.readFile(legacyFile, 'utf8'));
      await this.save(task);
      return task;
    }
  }
  async list() {
    await this.init();
    return (await fs.readdir(this.root, { withFileTypes: true })).filter((entry) => entry.isDirectory()).map((entry) => entry.name);
  }
}
module.exports = { ResearchStore };
