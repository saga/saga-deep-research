const fs = require('node:fs/promises');
const path = require('node:path');

/** 仅保存 SDK 实际交付的 CoT 事件，不改变模型请求或业务输出。 */
async function prepareCotCapture(filePath) {
  if (!filePath) return;
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, '', { encoding: 'utf8', mode: 0o600 });
}

async function appendCotEvent(filePath, provider, event) {
  if (!filePath) return;
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  const line = JSON.stringify({
    captured_at: new Date().toISOString(),
    provider,
    event,
  });
  if (typeof line !== 'string') {
    throw new TypeError('CoT event cannot be serialized as JSON');
  }
  await fs.appendFile(filePath, line + '\n', { encoding: 'utf8', mode: 0o600 });
}

function isCotEvent(event) {
  if (!event || typeof event !== 'object') return false;
  const type = String(event.type || '').toLowerCase();
  if (type.includes('reasoning') || type.includes('thinking')) return true;
  const blocks = event.message?.content;
  return Array.isArray(blocks) && blocks.some((block) => {
    const blockType = String(block?.type || '').toLowerCase();
    return blockType.includes('reasoning') || blockType.includes('thinking');
  });
}

module.exports = { prepareCotCapture, appendCotEvent, isCotEvent };
