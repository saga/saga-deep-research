const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { runSmartTask } = require('./smart-task');

async function fixture() {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'smart-task-'));
  await fs.mkdir(path.join(root, 'analysis'), { recursive: true });
  await fs.mkdir(path.join(root, 'raw', 'original'), { recursive: true });
  const input = {
    version: 1,
    task_id: 'screen-001',
    task_type: 'source-screening',
    execution_policy: 'preferred',
    data_policy: 'public-research-material',
    prompt: '按研究问题筛选来源相关性。',
    context: { topic: '小模型在研究流程中的应用' },
    output_contract: { required_keys: ['items', 'summary'] }
  };
  await fs.writeFile(path.join(root, 'analysis', 'input.json'), JSON.stringify(input));
  return root;
}

test('执行 Smart Function 并校验必需顶层字段', async () => {
  const root = await fixture();
  let called = false;
  const record = await runSmartTask({
    input: 'analysis/input.json',
    output: 'analysis/output.json',
    workdir: root
  }, async (request) => {
    called = true;
    assert.match(request.prompt, /items, summary/);
    assert.equal(request.context.topic, '小模型在研究流程中的应用');
    return { items: [], summary: '完成初筛' };
  });
  assert.equal(called, true);
  assert.equal(record.status, 'completed');
  const saved = JSON.parse(await fs.readFile(path.join(root, 'analysis/output.json'), 'utf8'));
  assert.equal(saved.result.summary, '完成初筛');
  assert.equal(saved.human_or_host_review_required, true);
});

test('disabled 策略不会调用模型', async () => {
  const root = await fixture();
  const inputPath = path.join(root, 'analysis/input.json');
  const input = JSON.parse(await fs.readFile(inputPath, 'utf8'));
  input.execution_policy = 'disabled';
  await fs.writeFile(inputPath, JSON.stringify(input));
  const record = await runSmartTask({
    input: 'analysis/input.json',
    output: 'analysis/output.json',
    workdir: root
  }, async () => {
    throw new Error('不应调用');
  });
  assert.equal(record.status, 'skipped');
});

test('local-only 数据策略不会外发', async () => {
  const root = await fixture();
  const inputPath = path.join(root, 'analysis/input.json');
  const input = JSON.parse(await fs.readFile(inputPath, 'utf8'));
  input.data_policy = 'local-only';
  await fs.writeFile(inputPath, JSON.stringify(input));
  const record = await runSmartTask({
    input: 'analysis/input.json',
    output: 'analysis/output.json',
    workdir: root
  }, async () => {
    throw new Error('不应调用');
  });
  assert.equal(record.status, 'skipped');
});

test('缺少输出字段时记录失败并报错', async () => {
  const root = await fixture();
  await assert.rejects(runSmartTask({
    input: 'analysis/input.json',
    output: 'analysis/output.json',
    workdir: root
  }, async () => ({ items: [] })), /缺少必需字段/);
  const saved = JSON.parse(await fs.readFile(path.join(root, 'analysis/output.json'), 'utf8'));
  assert.equal(saved.status, 'failed');
});

test('required 策略遇到 local-only 时阻断而不是静默跳过', async () => {
  const root = await fixture();
  const inputPath = path.join(root, 'analysis/input.json');
  const input = JSON.parse(await fs.readFile(inputPath, 'utf8'));
  input.execution_policy = 'required';
  input.data_policy = 'local-only';
  await fs.writeFile(inputPath, JSON.stringify(input));
  await assert.rejects(runSmartTask({
    input: 'analysis/input.json',
    output: 'analysis/output.json',
    workdir: root
  }, async () => {
    throw new Error('不应调用');
  }), /local-only/);
  const saved = JSON.parse(await fs.readFile(path.join(root, 'analysis/output.json'), 'utf8'));
  assert.equal(saved.status, 'blocked');
});

test('拒绝把结果写入 raw/original', async () => {
  const root = await fixture();
  await assert.rejects(runSmartTask({
    input: 'analysis/input.json',
    output: 'raw/original/result.json',
    workdir: root
  }, async () => ({ items: [], summary: 'x' })), /只读目录/);
});

test('拒绝读取研究工作目录外的文件', async () => {
  const root = await fixture();
  const outside = await fs.mkdtemp(path.join(os.tmpdir(), 'smart-task-outside-'));
  await fs.writeFile(path.join(outside, 'secret.txt'), 'secret');
  const inputPath = path.join(root, 'analysis/input.json');
  const input = JSON.parse(await fs.readFile(inputPath, 'utf8'));
  input.files = [path.relative(root, path.join(outside, 'secret.txt'))];
  await fs.writeFile(inputPath, JSON.stringify(input));
  await assert.rejects(runSmartTask({
    input: 'analysis/input.json',
    output: 'analysis/output.json',
    workdir: root
  }, async () => ({ items: [], summary: 'x' })), /超出研究工作目录/);
});
