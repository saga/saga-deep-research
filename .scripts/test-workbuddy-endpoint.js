const assert = require('node:assert/strict');
const os = require('node:os');
const path = require('node:path');
const { WorkbuddyProvider } = require('./providers/workbuddy');

function envFor(endpoint) {
  const provider = new WorkbuddyProvider({
    cwd: path.join(os.tmpdir(), 'saga-deep-research-endpoint-check'),
    ...(endpoint ? { endpoint } : {}),
  });
  return provider.buildOptions('ping', null, {}, provider.resolveAuthEnv({})).env;
}

const defaults = envFor('');
assert.equal(defaults.CODEBUDDY_DISABLE_PROMPT_CACHING_1H, '0');
for (const key of [
  'WORKBUDDY_DEV_ENDPOINT_OVERRIDE',
  'CODEBUDDY_BASE_URL',
  'CODEBUDDY_INTERNET_ENVIRONMENT',
  'CODEBUDDY_API_KEY',
  'CODEBUDDY_AUTH_TOKEN',
]) {
  assert.equal(defaults[key], undefined, `默认不应注入 ${key}`);
}

const pinned = envFor('https://www.codebuddy.cn/');
assert.equal(pinned.WORKBUDDY_DEV_ENDPOINT_OVERRIDE, 'https://www.codebuddy.cn');
assert.equal(pinned.CODEBUDDY_BASE_URL, 'https://www.codebuddy.cn/v2');

console.log('OK: 默认零注入 + 固定端点双变量一致');
