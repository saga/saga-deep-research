const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { runSmartTask, resolveTaskRoute, TASK_DEFAULT_TIERS, validateInput, ADVISOR_SCHEMA, REPORT_DRAFT_SCHEMA, buildTaskPrompt } = require('./smart-task');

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
    provider: 'copilot',
    tier: 'fast',
    prompt: '按研究问题筛选来源相关性。',
    context: { topic: '小模型在研究流程中的应用' },
    output_contract: { required_keys: ['items', 'summary'] }
  };
  await fs.writeFile(path.join(root, 'analysis', 'input.json'), JSON.stringify(input));
  return root;
}

test('CoT 识别覆盖 Copilot reasoning 事件与 WorkBuddy thinking block', () => {
  const { isCotEvent } = require('./lib/cot-capture');
  assert.equal(isCotEvent({ type: 'assistant.reasoning', data: { content: 'reasoning' } }), true);
  assert.equal(isCotEvent({ type: 'assistant.reasoning_delta', data: { deltaContent: 'reasoning' } }), true);
  assert.equal(isCotEvent({
    type: 'assistant',
    message: { content: [{ type: 'thinking', thinking: 'reasoning' }, { type: 'text', text: 'answer' }] },
  }), true);
  assert.equal(isCotEvent({
    type: 'assistant',
    message: { content: [{ type: 'text', text: 'answer' }] },
  }), false);
});

test('执行 Smart Function 并校验必需顶层字段', async () => {
  const root = await fixture();
  let called = false;
  const record = await runSmartTask({
    input: 'analysis/input.json',
    output: 'analysis/output.json',
    workdir: root
  }, async (request) => {
    called = true;
    assert.equal(request.provider, 'copilot');
    assert.equal(request.tier, 'fast');
    assert.equal(request.reasoningEffort, 'low');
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


test('Smart Task 为模型调用提供独立 CoT 归档路径并记录路径', async () => {
  const root = await fixture();
  let capturePath;
  const record = await runSmartTask({
    input: 'analysis/input.json',
    output: 'analysis/output.json',
    workdir: root,
  }, async (request) => {
    capturePath = request.cotCapturePath;
    assert.equal(path.relative(root, capturePath).split(path.sep).join('/'), 'analysis/cot/screen-001.jsonl');
    await fs.mkdir(path.dirname(capturePath), { recursive: true });
    await fs.writeFile(capturePath, JSON.stringify({
      provider: request.provider,
      event: { type: 'assistant.reasoning', data: { content: 'reasoning text' } },
    }));
    return { items: [], summary: '完成初筛' };
  });
  assert.equal(record.cot_capture_file, 'analysis/cot/screen-001.jsonl');
  const saved = JSON.parse(await fs.readFile(path.join(root, 'analysis/output.json'), 'utf8'));
  assert.equal(saved.cot_capture_file, record.cot_capture_file);
  const captured = JSON.parse((await fs.readFile(capturePath, 'utf8')).trim());
  assert.equal(captured.event.data.content, 'reasoning text');
});

test('脚本执行的 Smart Function 调用追加到本轮 execution-events.jsonl', async () => {
  const root = await fixture();
  const runDir = path.join(root, 'runs', 'run-events');
  await fs.mkdir(path.join(runDir, 'analysis'), { recursive: true });
  const input = JSON.parse(await fs.readFile(path.join(root, 'analysis/input.json'), 'utf8'));
  await fs.writeFile(path.join(runDir, 'analysis/input.json'), JSON.stringify(input));
  const record = await runSmartTask({
    input: 'runs/run-events/analysis/input.json',
    output: 'runs/run-events/analysis/output.json',
    workdir: root
  }, async () => ({ items: [], summary: '完成初筛' }));
  assert.equal(record.status, 'completed');
  const lines = (await fs.readFile(path.join(runDir, 'execution-events.jsonl'), 'utf8')).trim().split(/\\r?\\n/);
  const event = JSON.parse(lines[0]);
  assert.equal(event.event_type, 'model_call');
  assert.equal(event.task_id, 'screen-001');
  assert.equal(event.requested_tier, 'fast');
  assert.equal(event.status, 'completed');
  assert.equal(event.input_sha256, record.input_sha256);
  assert.equal(event.output_ref, 'runs/run-events/analysis/output.json');
});


test('Advisor consultation 在需要时使用独立 Power 模型并记录原因与模型配对', async () => {
  const root = await fixture();
  const runRoot = path.join(root, 'runs', 'run-advisor');
  await fs.mkdir(path.join(runRoot, 'analysis'), { recursive: true });
  const input = {
    version: 1,
    task_id: 'advisor-001',
    task_type: 'advisor-consultation',
    execution_policy: 'preferred',
    data_policy: 'public-research-material',
    advisor_reason: '当前 Executor 为 Normal 模型，遇到多个相互矛盾的因果解释。',
    executor: { provider: 'anthropic', model: 'claude-sonnet-5.6' },
    prompt: '独立挑战当前分析，寻找替代解释和关键反证。',
    context: { hypothesis: '方案 A 导致指标改善', alternatives: ['样本选择偏差'], sources: [{ source_id: 'S01', finding: '相关性上升' }] },
    output_contract: { required_keys: ['recommendation', 'executive_summary', 'findings', 'alternatives', 'next_steps', 'uncertainties'] }
  };
  await fs.writeFile(path.join(runRoot, 'analysis/advisor.input.json'), JSON.stringify(input));
  let called = false;
  const record = await runSmartTask({
    input: 'runs/run-advisor/analysis/advisor.input.json',
    output: 'runs/run-advisor/analysis/advisor.output.json',
    workdir: root
  }, async (request) => {
    called = true;
    assert.equal(request.provider, 'workbuddy');
    assert.equal(request.model, 'DeepSeek-v4-pro');
    assert.equal(request.tier, 'power');
    assert.equal(request.effort, 'high');
    assert.equal(request.schema, ADVISOR_SCHEMA);
    return {
      recommendation: 'revise',
      executive_summary: '当前解释尚不能排除样本选择偏差。',
      findings: [{
        severity: 'major',
        issue: '没有区分相关性与因果关系。',
        rationale: '提供的证据只说明两者同时变化。',
        evidence_refs: ['S01'],
        recommendation: '补充时间顺序和反事实证据。'
      }],
      alternatives: ['样本结构变化导致表观改善'],
      next_steps: ['检查分组样本构成'],
      uncertainties: ['缺少干预前后的可比样本']
    };
  }, { SMART_FUNC_ENABLED: 'true', SMART_FUNC_PROVIDER: 'workbuddy' });
  assert.equal(called, true);
  assert.equal(record.status, 'completed');
  assert.equal(record.requested_tier, 'power');
  assert.equal(record.advisor_reason, input.advisor_reason);
  assert.equal(record.executor_model, 'claude-sonnet-5.6');
  assert.equal(record.model_pair.advisorModel, 'DeepSeek-v4-pro');
  assert.equal(record.advisor_scope, 'general');
  assert.equal(record.independence, 'fresh-session');
  assert.equal(record.session_isolation, 'fresh-provider-instance-fresh-session');
  const events = (await fs.readFile(path.join(runRoot, 'execution-events.jsonl'), 'utf8')).trim().split(/\r?\n/).map(JSON.parse);
  assert.equal(events[0].task_type, 'advisor-consultation');
  assert.equal(events[0].consultation_reason, input.advisor_reason);
  assert.equal(events[0].advisor_scope, 'general');
  assert.equal(events[0].independence, 'fresh-session');
  assert.equal(events[0].session_isolation, 'fresh-provider-instance-fresh-session');
  assert.equal(events[0].executor_model, 'claude-sonnet-5.6');
  assert.equal(events[0].model_pair.advisorModel, 'DeepSeek-v4-pro');
});

test('Advisor consultation 不允许缺少 Executor 身份或降低 Power 档位', async () => {
  const root = await fixture();
  const inputPath = path.join(root, 'analysis/input.json');
  const input = JSON.parse(await fs.readFile(inputPath, 'utf8'));
  input.task_type = 'advisor-consultation';
  delete input.provider;
  input.advisor_reason = '复杂分析需要第二意见。';
  input.executor = { provider: 'workbuddy', model: 'claude-sonnet-5.6' };
  input.tier = 'normal';
  input.output_contract.required_keys = ['recommendation', 'executive_summary', 'findings', 'alternatives', 'next_steps', 'uncertainties'];
  await fs.writeFile(inputPath, JSON.stringify(input));
  assert.throws(() => validateInput(input), /固定使用 Power/);
  delete input.tier;
  delete input.executor.model;
  assert.throws(() => validateInput(input), /真实模型标识/);
});

test('Advisor 与 Executor 使用相同模型时仍启动独立会话', async () => {
  const root = await fixture();
  const inputPath = path.join(root, 'analysis/input.json');
  const input = JSON.parse(await fs.readFile(inputPath, 'utf8'));
  input.task_type = 'advisor-consultation';
  delete input.provider;
  delete input.tier;
  input.advisor_reason = '需要独立上下文中的整体质量审稿。';
  input.advisor_scope = 'overall-report-quality';
  input.executor = { provider: 'workbuddy', model: 'minimax-m4' };
  input.context = { report_markdown: '# 完整报告\\n\\n报告正文。', research_question: '研究问题' };
  input.output_contract.required_keys = ['recommendation', 'executive_summary', 'findings', 'alternatives', 'next_steps', 'uncertainties'];
  await fs.writeFile(inputPath, JSON.stringify(input));
  let called = false;
  const record = await runSmartTask({
    input: 'analysis/input.json',
    output: 'analysis/advisor-same-model.json',
    workdir: root,
  }, async request => {
    called = true;
    assert.equal(request.model, 'minimax-m4');
    assert.equal(request.tier, 'power');
    assert.match(request.prompt, /整份正式研究报告的整体质量审稿/);
    return {
      recommendation: 'revise',
      executive_summary: '报告需要强化关键论证。',
      findings: [],
      alternatives: [],
      next_steps: [],
      uncertainties: []
    };
  }, {
    SMART_FUNC_ENABLED: 'true',
    SMART_FUNC_PROVIDER: 'workbuddy',
    WORKBUDDY_POWER_MODEL: 'minimax-m4',
    SMART_FUNC_PROFILE_PATH: path.join(root, 'missing-profile.json')
  });
  assert.equal(called, true);
  assert.equal(record.status, 'completed');
  assert.equal(record.requested_model, 'minimax-m4');
  assert.equal(record.independence, 'fresh-session');
  assert.equal(record.session_isolation, 'fresh-provider-instance-fresh-session');
});

test('研究子任务按类型分配 fast、normal 和 power', () => {
  assert.equal(TASK_DEFAULT_TIERS['source-screening'], 'fast');
  assert.equal(TASK_DEFAULT_TIERS['source-analysis'], 'normal');
  assert.equal(TASK_DEFAULT_TIERS['coverage-triage'], 'fast');
  assert.equal(TASK_DEFAULT_TIERS['research-direction-expansion'], 'normal');
  assert.equal(TASK_DEFAULT_TIERS['cross-source-synthesis'], 'power');
  assert.equal(TASK_DEFAULT_TIERS['research-question-challenge'], 'power');
  assert.equal(TASK_DEFAULT_TIERS['advisor-consultation'], 'power');
});

test('任务读取本轮预检记录并路由到可用 Provider 与分档模型', async () => {
  const root = await fixture();
  const profile = {
    schema_version: 1,
    status: 'available',
    selected_provider: 'workbuddy',
    checked_at: new Date(Date.now() - 60_000).toISOString(),
    expires_at: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
    attempts: [{ provider: 'workbuddy', status: 'available' }],
  };
  await fs.writeFile(path.join(root, 'analysis/preflight.json'), JSON.stringify(profile));
  const route = await resolveTaskRoute(root, { runtimeProfile: 'analysis/preflight.json' }, {
    task_type: 'cross-source-synthesis',
  }, {});
  assert.equal(route.available, true);
  assert.equal(route.provider, 'workbuddy');
  assert.equal(route.tier, 'power');
  assert.equal(route.requestedModel, 'DeepSeek-v4-pro');
  assert.equal(route.routeSource, 'startup-preflight');
});

test('没有预检结果且 Provider 为 auto 时，preferred 不允许假装已调用', async () => {
  const root = await fixture();
  const inputPath = path.join(root, 'analysis/input.json');
  const input = JSON.parse(await fs.readFile(inputPath, 'utf8'));
  input.provider = 'auto';
  delete input.tier;
  await fs.writeFile(inputPath, JSON.stringify(input));
  let called = false;
  const record = await runSmartTask({
    input: 'analysis/input.json',
    output: 'analysis/no-runtime.json',
    workdir: root,
  }, async () => { called = true; throw new Error('不应调用'); }, {
    SMART_FUNC_PROVIDER: 'workbuddy',
    SMART_FUNC_ENABLED: 'true',
    SMART_FUNC_PROFILE_PATH: path.join(root, 'missing-profile.json'),
  });
  assert.equal(called, false);
  assert.equal(record.status, 'skipped');
  assert.match(record.reason, /smart:preflight/);
});

test('必须显式声明 execution_policy', async () => {
  const root = await fixture();
  const inputPath = path.join(root, 'analysis/input.json');
  const input = JSON.parse(await fs.readFile(inputPath, 'utf8'));
  delete input.execution_policy;
  await fs.writeFile(inputPath, JSON.stringify(input));
  await assert.rejects(runSmartTask({
    input: 'analysis/input.json',
    output: 'analysis/output.json',
    workdir: root
  }, async () => {
    throw new Error('不应调用');
  }), /必须显式设置/);
});

test('记录输入文件哈希和 20000 字符截断信息', async () => {
  const root = await fixture();
  const source = 'a'.repeat(20005);
  await fs.writeFile(path.join(root, 'analysis/source.txt'), source);
  const inputPath = path.join(root, 'analysis/input.json');
  const input = JSON.parse(await fs.readFile(inputPath, 'utf8'));
  input.files = ['analysis/source.txt'];
  await fs.writeFile(inputPath, JSON.stringify(input));
  const record = await runSmartTask({
    input: 'analysis/input.json',
    output: 'analysis/output.json',
    workdir: root
  }, async ({ files }) => {
    assert.equal(files.length, 1);
    return { items: [], summary: '完成初筛' };
  });
  assert.equal(record.source_files.length, 1);
  assert.equal(record.source_files[0].bytes, 20005);
  assert.equal(record.source_files[0].sha256, require('node:crypto').createHash('sha256').update(source).digest('hex'));
  assert.equal(record.source_files[0].truncated, true);
  assert.equal(record.source_files[0].sent_text_characters, 20000);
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

test('拒绝向 Smart Function 发送 raw/original 原始材料', async () => {
  const root = await fixture();
  const rawFile = path.join(root, 'raw/original/source.txt');
  await fs.writeFile(rawFile, '不可外发的原始材料');
  const inputPath = path.join(root, 'analysis/input.json');
  const input = JSON.parse(await fs.readFile(inputPath, 'utf8'));
  input.files = ['raw/original/source.txt'];
  await fs.writeFile(inputPath, JSON.stringify(input));
  await assert.rejects(runSmartTask({
    input: 'analysis/input.json',
    output: 'analysis/output.json',
    workdir: root
  }, async () => {
    throw new Error('不应调用');
  }), /不直接读取 raw\/original/);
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

test("smartFunc 支持仅对指定调用延后本地 Zod 校验，默认仍保持严格校验", () => {
  const { validateSmartOutput } = require("./smart-task");
  const z = require("zod").z;
  const schema = z.object({ value: z.string() }).strict();
  const wrapped = [{ value: "valid" }];
  assert.throws(() => validateSmartOutput(schema, wrapped));
  assert.equal(validateSmartOutput(schema, wrapped, false), wrapped);
  assert.deepEqual(validateSmartOutput(schema, { value: "valid" }), { value: "valid" });
  assert.throws(() => validateSmartOutput(schema, { value: 1 }));
});


test('正式报告初稿使用 Power 档位并要求输出完整报告', async () => {
  const root = await fixture();
  const input = {
    version: 1,
    task_id: 'report-draft-001',
    task_type: 'report-drafting',
    execution_policy: 'preferred',
    data_policy: 'public-research-material',
    provider: 'copilot',
    prompt: '根据分析材料撰写正式报告。',
    context: { research_question: '模型如何用于金融风控？', analysis: '树模型适合结构化数据，图模型用于关系线索。' },
    output_contract: { required_keys: ['report_markdown', 'key_judgments', 'unresolved_issues'] }
  };
  await fs.writeFile(path.join(root, 'analysis/report.input.json'), JSON.stringify(input));
  let called = false;
  const record = await runSmartTask({
    input: 'analysis/report.input.json',
    output: 'analysis/report.output.json',
    workdir: root
  }, async request => {
    called = true;
    assert.equal(request.tier, 'power');
    assert.equal(request.schema, REPORT_DRAFT_SCHEMA);
    assert.match(request.prompt, /完整的正式报告初稿/);
    assert.match(request.prompt, /不要把来源清单、数字、论文摘要/);
    assert.match(request.prompt, /不得虚构用户的观点/);
    assert.match(request.prompt, /不预设结论、洞察、章节或表格的固定数量/);
    assert.match(request.prompt, /单篇研究、单个数据集、单家公司或一个案例不能自动写成行业规律/);
    assert.match(request.prompt, /工程建议不得伪装成行业事实或强制要求/);
    assert.match(request.prompt, /不得在叙述中出现 Sxx、Ixx、Cxx 编号/);
    assert.match(request.prompt, /正文脚注使用连续数字编号/);
    assert.match(request.prompt, /F1 是特定阈值下精确率与召回率的调和平均/);
    assert.match(request.prompt, /ROC-AUC 衡量排序能力/);
    assert.match(request.prompt, /不能只复述“论文报告了某数值”/);
    assert.match(request.prompt, /说明每组数据是真实、合成还是模拟/);
    return {
      report_markdown: '# 报告\\n\\n这是基于分析材料形成的完整报告正文。'.repeat(8),
      key_judgments: ['图模型适合补充关系线索，不应未经验证替代树模型。'],
      unresolved_issues: ['缺少同口径独立评测。']
    };
  }, { SMART_FUNC_ENABLED: 'true' });
  assert.equal(called, true);
  assert.equal(record.status, 'completed');
  assert.equal(record.requested_tier, 'power');
  assert.equal(TASK_DEFAULT_TIERS['report-drafting'], 'power');
  assert.throws(() => validateInput({ ...input, tier: 'normal' }), /固定使用 Power 档位/);
});

test('Advisor 整体报告审稿聚焦综合质量，不做逐条引用审计', () => {
  const input = {
    version: 1,
    task_id: 'advisor-report-review-001',
    task_type: 'advisor-consultation',
    execution_policy: 'preferred',
    data_policy: 'public-research-material',
    advisor_scope: 'overall-report-quality',
    advisor_reason: '报告初稿完成，需要独立 Power 模型审查整体分析质量。',
    executor: { provider: 'copilot', model: 'executor-model' },
    prompt: '审查整份报告的整体质量。',
    context: { report_markdown: '# 报告\\n\\n完整报告正文。', research_question: '研究问题' },
    output_contract: { required_keys: ['recommendation', 'executive_summary', 'findings', 'alternatives', 'next_steps', 'uncertainties'] }
  };
  assert.doesNotThrow(() => validateInput(input));
  const prompt = buildTaskPrompt(input);
  assert.match(prompt, /整份正式研究报告的整体质量审稿/);
  assert.match(prompt, /不是逐条引用、逐个来源或逐个数字的琐碎核查/);
  assert.match(prompt, /只报告会实质影响结论/);
  assert.match(prompt, /读者能否据此做决定/);
  assert.throws(() => validateInput({ ...input, context: { report_markdown: '' } }), /完整报告/);
});
