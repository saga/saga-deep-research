const fs = require('node:fs/promises');
const { CopilotProvider } = require('../src/providers/copilot');

function parseStructuredOutput(text) {
  const cleaned = text.trim()
    .replace(/^\x60\x60\x60(?:json)?\s*/i, '')
    .replace(/\s*\x60\x60\x60$/, '');
  return JSON.parse(cleaned);
}

/**
 * 轻量的 Prompt + 上下文 + 文件调用辅助函数。
 * 可传入 Zod Schema 校验返回对象；结构校验由代码完成，不会额外调用模型。
 */
async function smartFunc({ prompt, context = null, files = [], schema, model } = {}) {
  if (!prompt || !prompt.trim()) throw new TypeError('prompt is required');
  const fileContents = await Promise.all(files.map(async (file) => {
    const path = typeof file === 'string' ? file : file.path;
    if (!path) throw new TypeError('Each file must be a path or { path }');
    const content = await fs.readFile(path, 'utf8');
    return { path, content: content.slice(0, 20000) };
  }));
  const provider = new CopilotProvider({ model });
  try {
    const output = await provider.complete([
      prompt,
      'Return valid JSON only. Do not wrap it in Markdown.',
      'Context: ' + JSON.stringify(context),
      'Files: ' + JSON.stringify(fileContents),
    ].join('\n\n'));
    const value = parseStructuredOutput(output);
    return schema ? schema.parse(value) : value;
  } finally {
    await provider.close();
  }
}

module.exports = { smartFunc, parseStructuredOutput };
