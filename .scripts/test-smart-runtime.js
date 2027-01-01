const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const {
  normalizeProvider,
  normalizeTier,
  resolveProviderOrder,
  resolveModelRoute,
  resolveAdvisorConfiguration,
  loadRuntimeProfile,
} = require('./smart-runtime');
const { runSmartPreflight } = require('./smart-preflight');

test('将 CodeBuddy 和 powerful 规范化到现有 Provider 与档位', () => {
  assert.equal(normalizeProvider('CodeBuddy'), 'workbuddy');
  assert.equal(normalizeProvider('auto'), 'auto');
  assert.equal(normalizeTier('powerful'), 'power');
  assert.equal(normalizeTier('flash'), 'fast');
});

test('启动检测按首选客户端排序，并允许显式配置关闭跨客户端回退', () => {
  assert.deepEqual(resolveProviderOrder({
    SMART_FUNC_PROVIDER: 'copilot',
    SMART_FUNC_PROVIDER_ORDER: 'workbuddy,copilot',
  }), ['copilot', 'workbuddy']);
  assert.deepEqual(resolveProviderOrder({
    SMART_FUNC_PROVIDER: 'workbuddy',
    SMART_FUNC_PROVIDER_ORDER: 'copilot,workbuddy',
    SMART_FUNC_PROVIDER_FALLBACK: 'false',
  }), ['workbuddy']);
});

test('WorkBuddy 使用内置 fast/normal/power 模型链，Copilot 使用显式分档映射', () => {
  const fast = resolveModelRoute('workbuddy', 'fast', {});
  const normal = resolveModelRoute('workbuddy', 'normal', {});
  const power = resolveModelRoute('workbuddy', 'powerful', {});
  assert.equal(fast.requestedModel, 'hy4.1-flash');
  assert.equal(normal.requestedModel, 'minimax-m4');
  assert.deepEqual(power.modelCandidates, ['DeepSeek-v4-pro', 'Qwen4-max']);
  assert.equal(power.requestedModel, 'DeepSeek-v4-pro');
  assert.deepEqual(power.thinking, { type: 'enabled' });

  const copilot = resolveModelRoute('copilot', 'powerful', {
    COPILOT_FAST_MODEL: 'fast-model',
    COPILOT_NORMAL_MODEL: 'normal-model',
    COPILOT_POWER_MODEL: 'power-model',
  });
  assert.equal(copilot.model, 'power-model');
  assert.equal(copilot.reasoningEffort, 'high');
});


test('Advisor 与 Executor 可以使用相同模型，但必须路由为独立会话', () => {
  const profile = { selected_provider: 'workbuddy' };
  const sameModel = resolveAdvisorConfiguration({
    SMART_FUNC_PROVIDER: 'auto',
    WORKBUDDY_POWER_MODEL: 'minimax-m4',
  }, profile, { provider: 'workbuddy', model: 'minimax-m4' });
  assert.equal(sameModel.available, true);
  assert.equal(sameModel.provider, 'workbuddy');
  assert.equal(sameModel.advisorModel, 'minimax-m4');
  assert.equal(sameModel.independence, 'fresh-session');
  assert.equal(sameModel.sessionIsolation, 'fresh-provider-instance-fresh-session');
  assert.equal(sameModel.modelPair.sameModel, true);

  const strongerAdvisor = resolveAdvisorConfiguration({
    SMART_FUNC_PROVIDER: 'auto',
    WORKBUDDY_POWER_MODEL: 'minimax-m4',
  }, profile, { provider: 'workbuddy', model: 'kimi-k3.2-flash' });
  assert.equal(strongerAdvisor.available, true);
  assert.equal(strongerAdvisor.modelPair.sameModel, false);
  assert.equal(strongerAdvisor.independence, 'fresh-session');
});
test('Executor 已使用 Power 默认模型时允许显式选择另一个 Provider 的 Advisor', () => {
  const config = resolveAdvisorConfiguration({
    ADVISOR_PROVIDER: 'copilot',
    COPILOT_POWER_MODEL: 'gpt-6.1-power',
  }, { selected_provider: 'workbuddy' }, {
    provider: 'workbuddy',
    model: 'minimax-m4',
  });
  assert.equal(config.available, true);
  assert.equal(config.provider, 'copilot');
  assert.equal(config.advisorModel, 'gpt-6.1-power');
  assert.equal(config.independence, 'fresh-session');
  assert.equal(config.sessionIsolation, 'fresh-provider-instance-fresh-session');
});

test('启动检测先试 CodeBuddy，失败后检测 Copilot 并持久化所选客户端', async () => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'smart-preflight-'));
  const outputPath = path.join(root, 'run', 'smart-function-preflight.json');
  const globalProfilePath = path.join(root, 'home', 'smart-function-profile.json');
  const calls = [];
  const profile = await runSmartPreflight({
    env: { SMART_FUNC_ENABLED: 'true', SMART_FUNC_PROVIDER: 'auto', SMART_FUNC_PROVIDER_ORDER: 'workbuddy,copilot' },
    outputPath,
    globalProfilePath,
    now: new Date('2026-12-30T00:00:00.000Z'),
    smartFuncImpl: async (request) => {
      calls.push(request.provider);
      if (request.provider === 'workbuddy') throw new Error('CodeBuddy 未登录');
      return { status: 'ready', provider: 'copilot' };
    },
  });
  assert.deepEqual(calls, ['workbuddy', 'copilot']);
  assert.equal(profile.status, 'available');
  assert.equal(profile.selected_provider, 'copilot');
  assert.equal(profile.attempts[0].status, 'unavailable');
  assert.equal(profile.attempts[1].status, 'available');
  const savedRun = JSON.parse(await fs.readFile(outputPath, 'utf8'));
  const savedGlobal = JSON.parse(await fs.readFile(globalProfilePath, 'utf8'));
  assert.equal(savedRun.selected_provider, 'copilot');
  assert.equal(savedGlobal.selected_provider, 'copilot');
});

test('local 关闭开关时不触发连接探测', async () => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'smart-preflight-disabled-'));
  let called = false;
  const profile = await runSmartPreflight({
    env: { SMART_FUNC_ENABLED: 'false' },
    globalProfilePath: path.join(root, 'profile.json'),
    smartFuncImpl: async () => { called = true; throw new Error('不应调用'); },
  });
  assert.equal(called, false);
  assert.equal(profile.status, 'disabled');
});

test('local-only 本轮跳过探测且不覆盖全局能力记录', async () => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'smart-preflight-local-'));
  const globalProfilePath = path.join(root, 'home', 'profile.json');
  await fs.mkdir(path.dirname(globalProfilePath), { recursive: true });
  await fs.writeFile(globalProfilePath, JSON.stringify({ marker: 'existing-global-profile' }));
  let called = false;
  const profile = await runSmartPreflight({
    env: { SMART_FUNC_ENABLED: 'true' },
    globalProfilePath,
    outputPath: path.join(root, 'run', 'preflight.json'),
    localOnly: true,
    smartFuncImpl: async () => { called = true; throw new Error('不应调用'); },
  });
  assert.equal(called, false);
  assert.equal(profile.status, 'disabled');
  assert.match(profile.reason, /local-only/);
  assert.deepEqual(JSON.parse(await fs.readFile(globalProfilePath, 'utf8')), { marker: 'existing-global-profile' });
});

test('损坏的启动检测 JSON 被安全视为不可用，而不是误判为可用', async () => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'smart-profile-corrupt-'));
  const file = path.join(root, 'profile.json');
  await fs.writeFile(file, '{not-json');
  const loaded = await loadRuntimeProfile(file);
  assert.equal(loaded.available, false);
  assert.match(loaded.reason, /JSON 已损坏/);
});

test('active run context JSON 损坏时拒绝回退到其他 run 的全局检测记录', async () => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'smart-profile-context-corrupt-'));
  await fs.writeFile(path.join(root, 'context.json'), '{not-json');
  await assert.rejects(
    require('./smart-runtime').resolveRuntimeProfilePath(root, null, { SMART_FUNC_PROFILE_PATH: path.join(root, 'global.json') }),
    SyntaxError
  );
});

test('启动检测配置过期后不会继续作为可用客户端使用', async () => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'smart-profile-expired-'));
  const file = path.join(root, 'profile.json');
  await fs.writeFile(file, JSON.stringify({
    schema_version: 1,
    status: 'available',
    selected_provider: 'workbuddy',
    expires_at: '2026-12-29T00:00:00.000Z',
    attempts: [{ provider: 'workbuddy', status: 'available' }],
  }));
  const loaded = await loadRuntimeProfile(file, Date.parse('2026-12-30T00:00:00.000Z'));
  assert.equal(loaded.available, false);
  assert.match(loaded.reason, /已过期/);
});