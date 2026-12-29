#!/usr/bin/env node
// 将 URL 内容直接流式落盘，不经过模型上下文，避免长页面被截断。
const fs = require('node:fs/promises');
const path = require('node:path');

function parseArgs(argv) {
  const options = { timeout: 30000, maxBytes: 50 * 1024 * 1024, markdown: false, force: false };
  const positional = [];
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--markdown' || arg === '-m') options.markdown = true;
    else if (arg === '--force' || arg === '-f') options.force = true;
    else if (arg === '--timeout') options.timeout = Number(argv[++i]);
    else if (arg === '--max-bytes') options.maxBytes = Number(argv[++i]);
    else if (arg === '--help' || arg === '-h') options.help = true;
    else if (arg.startsWith('-')) throw new Error('不支持的参数：' + arg);
    else positional.push(arg);
  }
  if (options.help) return options;
  if (positional.length !== 2) throw new Error('用法：node .scripts/save-url.js <url> <output-path> [--markdown] [--force] [--timeout 30000]');
  if (!Number.isFinite(options.timeout) || options.timeout < 1000) throw new Error('--timeout 必须不小于 1000。');
  if (!Number.isInteger(options.maxBytes) || options.maxBytes < 1) throw new Error('--max-bytes 必须是正整数。');
  options.url = positional[0];
  options.output = path.resolve(positional[1]);
  return options;
}

function assertWritable(output) {
  const relative = path.relative(process.cwd(), output);
  const segments = relative.split(path.sep);
  if (segments[0] === 'original' || (segments[0] === 'topics' && segments[2] === 'raw' && segments[3] === 'original')) {
    throw new Error('原始材料目录只读，不能写入：' + output);
  }
}

function decodeEntities(text) {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, entity) => {
    const named = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
    if (entity[0] === '#') {
      const code = entity[1] === 'x' || entity[1] === 'X'
        ? parseInt(entity.slice(2), 16) : parseInt(entity.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : match;
    }
    return Object.prototype.hasOwnProperty.call(named, entity.toLowerCase()) ? named[entity.toLowerCase()] : match;
  });
}

function htmlToMarkdown(html) {
  let text = html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style|noscript|svg|head)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi, (_, level, inner) => '\n\n' + '#'.repeat(Number(level)) + ' ' + htmlToMarkdown(inner) + '\n\n')
    .replace(/<pre\b[^>]*>([\s\S]*?)<\/pre>/gi, (_, inner) => '\n\n```\n' + decodeEntities(inner.replace(/<[^>]+>/g, '')) + '\n```\n\n')
    .replace(/<code\b[^>]*>([\s\S]*?)<\/code>/gi, (_, inner) => '`' + decodeEntities(inner.replace(/<[^>]+>/g, '')) + '`')
    .replace(/<(strong|b)\b[^>]*>([\s\S]*?)<\/\1>/gi, '**$2**')
    .replace(/<(em|i)\b[^>]*>([\s\S]*?)<\/\1>/gi, '*$2*')
    .replace(/<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi, (_, href, inner) => '[' + htmlToMarkdown(inner) + '](' + decodeEntities(href) + ')')
    .replace(/<li\b[^>]*>/gi, '\n- ')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|section|article|tr|li|table|ul|ol|blockquote)>/gi, '\n\n')
    .replace(/<t[dh]\b[^>]*>/gi, ' | ')
    .replace(/<[^>]+>/g, '');
  return decodeEntities(text)
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim() + '\n';
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    process.stdout.write('用法：node .scripts/save-url.js <url> <output-path> [--markdown] [--force] [--timeout 30000] [--max-bytes 52428800]\n' +
      '直接流式保存 URL 响应到指定文件，不经过模型上下文。HTML 需显式加 --markdown 做轻量转换；纯文本/Markdown 直接保存。\n' +
      '若目标页面有官方 Markdown 源码，优先保存源码 URL 以获得完整保真内容。\n' +
      '代理环境（Node 22）：NODE_USE_ENV_PROXY=1 HTTPS_PROXY=http://127.0.0.1:10809 node .scripts/save-url.js ...\n');
    return;
  }
  assertWritable(options.output);
  await fs.mkdir(path.dirname(options.output), { recursive: true });
  if (!options.force) {
    try {
      await fs.access(options.output);
      throw new Error('目标文件已存在，使用 --force 覆盖：' + options.output);
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }

  const response = await fetch(options.url, { signal: AbortSignal.timeout(options.timeout) });
  if (!response.ok) throw new Error('请求失败：HTTP ' + response.status + ' ' + response.statusText);
  const contentType = String(response.headers.get('content-type') || '').toLowerCase();
  const raw = Buffer.from(await response.arrayBuffer());
  if (raw.length > options.maxBytes) throw new Error('响应超过 --max-bytes 限制：' + raw.length + ' 字节');
  const isHtml = contentType.includes('text/html') || /^\s*<!doctype html|<html\b/i.test(raw.toString('utf8', 0, 512));
  if (isHtml && !options.markdown) {
    throw new Error('响应是 HTML；保存为 Markdown 需加 --markdown，或改用官方 Markdown 源码 URL。');
  }
  const body = isHtml ? htmlToMarkdown(raw.toString('utf8')) : raw.toString('utf8');
  const tempPath = options.output + '.tmp-' + process.pid;
  await fs.writeFile(tempPath, body, 'utf8');
  await fs.rename(tempPath, options.output);
  process.stdout.write('已保存：' + options.output + '（' + Buffer.byteLength(body, 'utf8') + ' 字节，' + body.split('\n').length + ' 行）\n');
}

main().catch((error) => {
  process.stderr.write('保存失败：' + error.message + '\n');
  process.exitCode = 1;
});
