const fs = require('node:fs/promises');
const path = require('node:path');
const { CopilotProvider } = require('../src/providers/copilot');

const IMAGE_TYPES = new Map([
  ['.png', 'image/png'], ['.jpg', 'image/jpeg'], ['.jpeg', 'image/jpeg'],
  ['.webp', 'image/webp'], ['.gif', 'image/gif'],
]);

function parseStructuredOutput(text) {
  const cleaned = text.trim()
    .replace(/^\x60\x60\x60(?:json)?\s*/i, '')
    .replace(/\s*\x60\x60\x60$/, '');
  return JSON.parse(cleaned);
}

/**
 * Prompt + 文本上下文 + 视觉附件的轻量调用函数。
 * 图片通过 Copilot SDK attachments 发送，不执行 OCR。
 */
async function smartFunc({ prompt, context = null, files = [], schema, model } = {}) {
  if (!prompt || !prompt.trim()) throw new TypeError('prompt is required');
  const attachments = [];
  const fileContents = [];

  for (const file of files) {
    const filePath = path.resolve(typeof file === 'string' ? file : file.path || '');
    if (!filePath) throw new TypeError('Each file must be a path or { path }');
    const extension = path.extname(filePath).toLowerCase();
    if (IMAGE_TYPES.has(extension)) {
      attachments.push({ type: 'file', path: filePath, displayName: path.basename(filePath) });
      continue;
    }
    if (extension === '.pdf') {
      throw new Error('Smart Function 不会对 PDF 执行 OCR。请先使用 scripts/analyze-visual.js 将 PDF 页面渲染为图片，再进行视觉分析。');
    }
    const content = await fs.readFile(filePath, 'utf8');
    fileContents.push({ path: filePath, content: content.slice(0, 20000) });
  }

  if (!attachments.length && !fileContents.length && context == null) {
    throw new TypeError('至少提供一张图片、一个文本文件或 context');
  }

  const provider = new CopilotProvider({ model });
  try {
    const output = await provider.complete([
      prompt,
      '仅返回有效 JSON，不要使用 Markdown 代码围栏。',
      '分析时必须区分图像中直接可见的内容与解释性推断；无法辨认的内容标记为 unknown，不得猜测。',
      'Context: ' + JSON.stringify(context),
      'Text files: ' + JSON.stringify(fileContents),
      'Image attachments: ' + JSON.stringify(attachments.map((item) => item.displayName)),
    ].join('\n\n'), { attachments });
    const value = parseStructuredOutput(output);
    return schema ? schema.parse(value) : value;
  } finally {
    await provider.close();
  }
}

module.exports = { smartFunc, parseStructuredOutput };
