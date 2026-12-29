const fs = require('node:fs/promises');
const path = require('node:path');

function parseArgs(argv) {
  const options = { format: 'md', ocr: false, output: null };
  const positional = [];
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--ocr') options.ocr = true;
    else if (arg === '--format' || arg === '-f') options.format = argv[++i];
    else if (arg.startsWith('--format=')) options.format = arg.slice('--format='.length);
    else if (arg === '--output' || arg === '-o') options.output = argv[++i];
    else if (arg.startsWith('--output=')) options.output = arg.slice('--output='.length);
    else if (arg === '--help' || arg === '-h') options.help = true;
    else if (arg.startsWith('-')) throw new Error('不支持的参数：' + arg);
    else positional.push(arg);
  }
  if (positional.length !== 1 && !options.help) throw new Error('必须提供一个输入文件路径。');
  options.input = positional[0];
  if (!['md', 'text', 'json'].includes(options.format)) {
    throw new Error('--format 只支持 md、text 或 json。');
  }
  return options;
}

function loadOfficeParser() {
  const library = require('officeparser');
  const parser = library.OfficeParser || library;
  if (typeof parser.parseOffice !== 'function') {
    throw new Error('当前 officeparser 版本未提供 parseOffice()。');
  }
  return { parser, parseOffice: parser.parseOffice.bind(parser) };
}

async function extractDocument({ argv, expectedExtensions, label }) {
  const options = parseArgs(argv);
  if (options.help) {
    process.stdout.write(
      `用法：node .scripts/extract-${label}.js <文件路径> [--format md|text|json] [--output 输出路径] [--ocr]\n` +
      '默认输出 Markdown；json 输出完整 AST 和文档元数据。PDF 的 json 输出保留页面几何信息，便于定位页码。\n'
    );
    return;
  }

  const inputPath = path.resolve(options.input);
  const extension = path.extname(inputPath).toLowerCase();
  if (!expectedExtensions.includes(extension)) {
    throw new Error(`不支持的文件扩展名：${extension || '（无扩展名）'}；支持：${expectedExtensions.join(', ')}`);
  }
  const stat = await fs.stat(inputPath);
  if (!stat.isFile()) throw new Error('输入路径不是普通文件。');
  if (options.output && path.resolve(options.output) === inputPath) {
    throw new Error('输出文件不能覆盖原始输入文件。');
  }

  const { parser, parseOffice } = loadOfficeParser();
  let ocrStarted = false;
  try {
    const ast = await parseOffice(inputPath, {
      extractAttachments: options.ocr,
      ocr: options.ocr,
      onWarning: (issue) => {
        process.stderr.write(`解析警告 [${issue.code || 'UNKNOWN'}]：${issue.message || String(issue)}\n`);
      },
    });
    if (options.ocr) ocrStarted = true;

    let output;
    if (options.format === 'json') {
      output = JSON.stringify({
        source: {
          fileName: path.basename(inputPath),
          extension,
          bytes: stat.size,
          modifiedAt: stat.mtime.toISOString(),
        },
        type: ast.type,
        metadata: ast.metadata || {},
        warnings: ast.warnings || [],
        attachments: ast.attachments || [],
        content: ast.content || [],
        auxiliary: ast.auxiliary || {},
      }, null, 2);
    } else {
      const converted = await ast.to(options.format);
      output = String(converted.value ?? '');
      for (const issue of converted.messages || []) {
        process.stderr.write(`转换提示 [${issue.code || 'UNKNOWN'}]：${issue.message || String(issue)}\n`);
      }
      if (label === 'pdf' && output.trim().length < 40) {
        process.stderr.write('提示：提取到的文本很少。该 PDF 可能是扫描件、图片型页面或受字体编码影响；请尝试 --ocr，并检查输出警告。\n');
      }
    }

    if (options.output) {
      const outputPath = path.resolve(options.output);
      const repoRoot = path.resolve(__dirname, '../..');
      const relativeToRepo = path.relative(repoRoot, outputPath);
      const parts = relativeToRepo.split(path.sep);
      if (parts.length >= 4 && parts[0] === 'topics' && parts[2] === 'raw' && parts[3] === 'original') {
        throw new Error('topics/<topic-slug>/raw/original/ 是只读原始材料目录，不能将提取结果写入其中。');
      }
      await fs.mkdir(path.dirname(outputPath), { recursive: true });
      await fs.writeFile(outputPath, output, 'utf8');
      process.stdout.write(`已写入：${outputPath}\n`);
    } else {
      process.stdout.write(output + (output.endsWith('\n') ? '' : '\n'));
    }
  } finally {
    if (ocrStarted && typeof parser.terminateOcr === 'function') {
      await parser.terminateOcr();
    }
  }
}

module.exports = { extractDocument };
