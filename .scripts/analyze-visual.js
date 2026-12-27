#!/usr/bin/env node
const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const { spawnSync } = require('node:child_process');
const { smartFunc } = require('./smart_func');

function parseArgs(argv) {
  const options = { files: [], prompt: null, output: null, workdir: null, fromPage: 1, toPage: null, dpi: 144 };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--prompt' || arg === '-p') options.prompt = argv[++i];
    else if (arg === '--provider') options.provider = argv[++i];
    else if (arg === '--model') options.model = argv[++i];
    else if (arg === '--tier') options.tier = argv[++i];
    else if (arg === '--effort') options.effort = argv[++i];
    else if (arg === '--output' || arg === '-o') options.output = argv[++i];
    else if (arg === '--workdir') options.workdir = argv[++i];
    else if (arg === '--from-page') options.fromPage = Number(argv[++i]);
    else if (arg === '--to-page') options.toPage = Number(argv[++i]);
    else if (arg === '--dpi') options.dpi = Number(argv[++i]);
    else if (arg === '--help' || arg === '-h') options.help = true;
    else if (arg.startsWith('-')) throw new Error('不支持的参数：' + arg);
    else options.files.push(arg);
  }
  if (options.workdir !== null && (!String(options.workdir).trim() || options.workdir.startsWith('-'))) {
    throw new Error('--workdir 必须提供一个目录路径。');
  }
  if (options.output !== null && (!String(options.output).trim() || options.output.startsWith('-'))) {
    throw new Error('--output 必须提供一个文件路径。');
  }
  if (!options.help && (!options.files.length || !options.prompt)) {
    throw new Error('必须提供输入文件和 --prompt。');
  }
  if (!Number.isInteger(options.fromPage) || options.fromPage < 1 ||
      (options.toPage != null && (!Number.isInteger(options.toPage) || options.toPage < options.fromPage))) {
    throw new Error('页码范围无效。');
  }
  if (!Number.isInteger(options.dpi) || options.dpi < 72 || options.dpi > 300) {
    throw new Error('--dpi 必须在 72 到 300 之间。');
  }
  return options;
}

function isWithinDirectory(parent, candidate) {
  const relative = path.relative(parent, candidate);
  return relative === '' ||
    (!relative.startsWith('..' + path.sep) && relative !== '..' && !path.isAbsolute(relative));
}

async function renderPdf(pdfPath, outputDir, options) {
  const lastPage = options.toPage == null ? options.fromPage + 19 : options.toPage;
  if (lastPage - options.fromPage > 19) throw new Error('单次最多渲染 20 页，请缩小页码范围。');
  const prefix = path.join(outputDir, path.basename(pdfPath, '.pdf') + '-page');
  const args = ['-png', '-r', String(options.dpi), '-f', String(options.fromPage), '-l', String(lastPage)];
  args.push(pdfPath, prefix);
  const result = spawnSync('pdftoppm', args, { encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 });
  if (result.error || result.status !== 0) {
    throw new Error('PDF 页面渲染失败。请安装 Poppler（提供 pdftoppm）；此步骤只渲染图像，不执行 OCR。' +
      (result.stderr ? ' ' + result.stderr.trim() : result.error ? ' ' + result.error.message : ''));
  }
  const names = (await fs.readdir(outputDir))
    .filter((name) => name.startsWith(path.basename(prefix) + '-') && name.endsWith('.png'))
    .sort((a, b) => Number(a.match(/-(\d+)\.png$/)?.[1]) - Number(b.match(/-(\d+)\.png$/)?.[1]));
  if (!names.length) throw new Error('PDF 未渲染出页面图像。');
  if (names.length > 20) throw new Error('单次视觉分析最多处理 20 页，请缩小 --from-page / --to-page 范围。');
  return names.map((name) => ({ path: path.join(outputDir, name), page: Number(name.match(/-(\d+)\.png$/)?.[1]) }));
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    process.stdout.write('用法：node .scripts/analyze-visual.js <图片或PDF...> --prompt "分析要求" [--workdir topics/<topic-slug>] [--from-page 1] [--to-page 10] [--dpi 144] [--output result.json] [--provider copilot|workbuddy] [--model 模型ID]\n' +
      '支持 PNG/JPEG/WebP/GIF 和 PDF。PDF 使用 pdftoppm 渲染页面，不执行 OCR。单次最多 20 页。\n' +
      '--workdir 将渲染页和分析 JSON 保存在指定主题目录下的 visual-analysis/<id>/；不指定时使用 .data/ 临时目录。\n' +
      '默认使用 Copilot SDK；--provider workbuddy（或 SMART_FUNC_PROVIDER=workbuddy）使用 Workbuddy SDK。\n' +
      'Workbuddy 模型：默认 fast/flash 链（hy4.1-flash → kimi-k3.2-flash → deepseek-v4.1-flash），normal 链首选 kimi-k3.2-flash，power/strong 用 minimax-m4；默认关闭思考且 --effort 为 low（可显式传 SDK 支持的思考强度）。\n');
    return;
  }

  const id = new Date().toISOString().replace(/[:.]/g, '-') + '-' + crypto.randomBytes(3).toString('hex');
  const taskDir = options.workdir
    ? path.join(path.resolve(options.workdir), 'visual-analysis', id)
    : path.resolve('.data/research/visual-' + id);
  const pageDir = path.join(taskDir, 'pages');
  const outputPath = options.output ? path.resolve(options.output) : path.join(taskDir, 'analysis.json');
  const originalDir = path.resolve(__dirname, '../original');
  if (isWithinDirectory(originalDir, taskDir) || isWithinDirectory(originalDir, outputPath)) {
    throw new Error('original/ 是只读目录，不能将视觉分析产物写入其中。');
  }
  await fs.mkdir(pageDir, { recursive: true });

  const imageFiles = [];
  const inputs = [];
  for (const input of options.files) {
    const absolute = path.resolve(input);
    const stat = await fs.stat(absolute);
    if (!stat.isFile()) throw new Error('输入路径不是文件：' + input);
    const extension = path.extname(absolute).toLowerCase();
    const hash = crypto.createHash('sha256').update(await fs.readFile(absolute)).digest('hex');
    inputs.push({ path: absolute, bytes: stat.size, sha256: hash });
    if (extension === '.pdf') {
      imageFiles.push(...(await renderPdf(absolute, pageDir, options)).map((item) => item.path));
    } else if (['.png', '.jpg', '.jpeg', '.webp', '.gif'].includes(extension)) {
      imageFiles.push(absolute);
    } else {
      throw new Error('不支持的视觉输入格式：' + extension);
    }
  }
  if (!imageFiles.length || imageFiles.length > 20) throw new Error('单次视觉分析需要 1 到 20 张图片。');
  if (inputs.some((item) => item.path === outputPath)) {
    throw new Error('输出文件不能覆盖任何原始输入文件。');
  }

  const result = await smartFunc({
    prompt: [
      options.prompt,
      '请基于图像直接分析。输出结构化 JSON，至少包含 observedContent（直接观察）、semanticInterpretation（语义解释）、uncertainties（不确定项）和 evidence（关键视觉证据）。',
      '如果输入来自 PDF，文件名中的页码用于标记来源页。不要虚构图像中不可见的文字、数值或关系。',
    ].join('\n\n'),
    context: { inputs, imageCount: imageFiles.length },
    files: imageFiles,
    provider: options.provider,
    model: options.model,
    tier: options.tier,
    effort: options.effort,
  });

  const record = { id, createdAt: new Date().toISOString(), inputs, images: imageFiles, prompt: options.prompt, result };
  await fs.mkdir(path.dirname(outputPath), { recursive: true });
  await fs.writeFile(outputPath, JSON.stringify(record, null, 2) + '\n', 'utf8');
  process.stdout.write(JSON.stringify({ id, output: outputPath, workdir: taskDir, imageCount: imageFiles.length, result }, null, 2) + '\n');
}

main().catch((error) => {
  process.stderr.write('视觉语义分析失败：' + error.message + '\n');
  process.exitCode = 1;
});
