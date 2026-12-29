#!/usr/bin/env node
// 将 URL 内容直接流式落盘，不经过模型上下文，避免长页面被截断。
const fs = require('node:fs/promises');
const fsSync = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

// Node 在进程启动时读取 NODE_USE_ENV_PROXY / NODE_EXTRA_CA_CERTS / NODE_TLS_REJECT_UNAUTHORIZED；
// 显式参数通过重新执行自身把这些变量注入进程环境，避免依赖外部调用方设置。
function bootstrapNetEnv(argv) {
  const passthrough = [];
  const env = {};
  let needsReexec = false;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--proxy') {
      const proxy = argv[++i];
      if (!proxy || !/^https?:\/\//i.test(proxy)) throw new Error('--proxy 需为 http:// 或 https:// 地址（不支持 SOCKS）。');
      env.NODE_USE_ENV_PROXY = '1';
      env.HTTPS_PROXY = proxy;
      env.HTTP_PROXY = proxy;
      needsReexec = true;
    } else if (arg === '--ca') {
      const ca = path.resolve(argv[++i] || '');
      if (!fsSync.existsSync(ca) || !fsSync.statSync(ca).isFile()) throw new Error('--ca 必须指向存在的 PEM 文件：' + ca);
      env.NODE_EXTRA_CA_CERTS = ca;
      needsReexec = true;
    } else if (arg === '--insecure') {
      env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
      needsReexec = true;
      process.stderr.write('警告：--insecure 会跳过 TLS 证书校验，仅限受控环境。\n');
    } else passthrough.push(arg);
  }
  if (needsReexec) {
    const child = spawnSync(process.execPath, [__filename, ...passthrough], {
      env: { ...process.env, ...env },
      stdio: 'inherit',
    });
    process.exit(child.status === null ? 1 : child.status);
  }
  return passthrough;
}

function parseArgs(argv) {
  const options = { timeout: 30000, maxBytes: 50 * 1024 * 1024, markdown: false, article: false, stopHeading: null, imagesDir: null, sourceHeader: false, force: false };
  const positional = [];
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--markdown' || arg === '-m') options.markdown = true;
    else if (arg === '--article') options.article = true;
    else if (arg === '--stop-heading') options.stopHeading = argv[++i];
    else if (arg === '--images-dir') options.imagesDir = path.resolve(argv[++i]);
    else if (arg === '--source-header') options.sourceHeader = true;
    else if (arg === '--force' || arg === '-f') options.force = true;
    else if (arg === '--timeout') options.timeout = Number(argv[++i]);
    else if (arg === '--max-bytes') options.maxBytes = Number(argv[++i]);
    else if (arg === '--help' || arg === '-h') options.help = true;
    else if (arg.startsWith('-')) throw new Error('不支持的参数：' + arg);
    else positional.push(arg);
  }
  if (options.help) return options;
  if (positional.length !== 2) throw new Error('用法：node .scripts/save-url.js <url> <output-path> [--markdown] [--article] [--stop-heading <text>] [--images-dir <dir>] [--source-header] [--proxy <http(s)://host:port>] [--ca <pem>] [--insecure] [--force] [--timeout 30000]');
  if (!Number.isFinite(options.timeout) || options.timeout < 1000) throw new Error('--timeout 必须不小于 1000。');
  if (!Number.isInteger(options.maxBytes) || options.maxBytes < 1) throw new Error('--max-bytes 必须是正整数。');
  if (options.imagesDir && !options.markdown) throw new Error('--images-dir 需要配合 --markdown 使用。');
  if (options.stopHeading && !options.markdown) throw new Error('--stop-heading 需要配合 --markdown 使用。');
  if (options.stopHeading !== null && !String(options.stopHeading).trim()) throw new Error('--stop-heading 不能为空。');
  options.url = positional[0];
  options.output = path.resolve(positional[1]);
  return options;
}

function assertWritable(target) {
  const relative = path.relative(process.cwd(), target);
  const segments = relative.split(path.sep);
  if (segments[0] === 'original' || (segments[0] === 'topics' && segments[2] === 'raw' && segments[3] === 'original')) {
    throw new Error('原始材料目录只读，不能写入：' + target);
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

function readAttr(attrs, name) {
  const match = attrs.match(new RegExp('\\b' + name + '="([^"]*)"', 'i'));
  return match ? decodeEntities(match[1]) : '';
}

function htmlToMarkdown(html, options, images) {
  let source = html;
  if (options.article) {
    // 侧栏推荐卡片（可能含嵌套 <article>）与显式 CTA 区块属于站点外壳，先剔除再提取正文。
    source = source
      .replace(/<aside\b[^>]*>[\s\S]*?<\/aside>/gi, '')
      .replace(/<section\b[^>]*\bdata-cta-section\b[^>]*>[\s\S]*?<\/section>/gi, '');
    const article = source.match(/<article\b[^>]*>([\s\S]*?)<\/article>/i);
    if (article) source = article[1];
  }
  let text = source
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style|noscript|svg|head)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<img\b([^>]*)>/gi, (_, attrs) => {
      const src = readAttr(attrs, 'src');
      if (!src || /^data:/i.test(src)) return '';
      const url = src.startsWith('//') ? 'https:' + src : src;
      if (!/^https?:\/\//i.test(url)) return '';
      const alt = readAttr(attrs, 'alt').replace(/\s+/g, ' ').trim();
      if (!options.imagesDir) return '\n\n![' + alt + '](' + url + ')\n\n';
      const token = 'DRIMGTOKEN' + images.length + 'END';
      images.push(url);
      return '\n\n![' + alt + '](' + token + ')\n\n';
    })
    .replace(/<figcaption\b[^>]*>([\s\S]*?)<\/figcaption>/gi, (_, inner) => '\n\n*' + htmlToMarkdown(inner, options, images).trim() + '*\n\n')
    .replace(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi, (_, level, inner) => '\n\n' + '#'.repeat(Number(level)) + ' ' + htmlToMarkdown(inner, options, images) + '\n\n')
    .replace(/<pre\b[^>]*>([\s\S]*?)<\/pre>/gi, (_, inner) => '\n\n```\n' + decodeEntities(inner.replace(/<[^>]+>/g, '')) + '\n```\n\n')
    .replace(/<code\b[^>]*>([\s\S]*?)<\/code>/gi, (_, inner) => '`' + decodeEntities(inner.replace(/<[^>]+>/g, '')) + '`')
    .replace(/<(strong|b)\b[^>]*>([\s\S]*?)<\/\1>/gi, '**$2**')
    .replace(/<(em|i)\b[^>]*>([\s\S]*?)<\/\1>/gi, '*$2*')
    .replace(/<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi, (_, href, inner) => '[' + htmlToMarkdown(inner, options, images).replace(/\s+/g, ' ').trim() + '](' + decodeEntities(href) + ')')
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

function cutAtHeading(body, text) {
  const needle = text.trim().toLowerCase();
  const lines = body.split('\n');
  const index = lines.findIndex((line) => /^#{1,6}\s+/.test(line) && line.toLowerCase().includes(needle));
  if (index === -1) {
    process.stderr.write('提示：未找到匹配 --stop-heading 的标题：' + text + '\n');
    return body;
  }
  return lines.slice(0, index).join('\n').trimEnd() + '\n';
}

function extensionFor(url, contentType) {
  const mime = String(contentType || '').toLowerCase();
  const byMime = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/gif': 'gif', 'image/svg+xml': 'svg', 'image/avif': 'avif' };
  if (byMime[mime]) return byMime[mime];
  const fromUrl = String(url).split(/[?#]/)[0].match(/\.([a-z0-9]{2,5})$/i);
  return fromUrl ? fromUrl[1].toLowerCase() : 'png';
}

async function downloadImages(urls, imagesDir, output, timeout, maxBytes) {
  assertWritable(imagesDir);
  await fs.mkdir(imagesDir, { recursive: true });
  const map = new Map();
  const unique = [...new Set(urls)];
  for (let index = 0; index < unique.length; index += 1) {
    const url = unique[index];
    const response = await fetch(url, { signal: AbortSignal.timeout(timeout) });
    if (!response.ok) throw new Error('图片下载失败：HTTP ' + response.status + ' ' + url);
    const data = Buffer.from(await response.arrayBuffer());
    if (data.length > maxBytes) throw new Error('图片超过 --max-bytes 限制：' + url);
    const name = 'image-' + String(index + 1).padStart(2, '0') + '.' + extensionFor(url, response.headers.get('content-type'));
    const target = path.join(imagesDir, name);
    const tempPath = target + '.tmp-' + process.pid;
    await fs.writeFile(tempPath, data);
    await fs.rename(tempPath, target);
    map.set(url, path.relative(path.dirname(output), target).split(path.sep).join('/'));
  }
  return map;
}

async function main() {
  const options = parseArgs(bootstrapNetEnv(process.argv.slice(2)));
  if (options.help) {
    process.stdout.write('用法：node .scripts/save-url.js <url> <output-path> [--markdown] [--article] [--stop-heading <text>] [--images-dir <dir>] [--source-header] [--proxy <http(s)://host:port>] [--ca <pem>] [--insecure] [--force] [--timeout 30000] [--max-bytes 52428800]\n' +
      '直接流式保存 URL 响应到指定文件，不经过模型上下文。HTML 需显式加 --markdown 做轻量转换；纯文本/Markdown 直接保存。\n' +
      '--article 仅提取 <article> 主体，并剔除其中的侧栏推荐与 data-cta-section 区块；--stop-heading 在匹配标题处截断 Markdown。\n' +
      '--images-dir 仅下载保留正文中的图片并改写为相对路径。\n' +
      '代理：--proxy http://127.0.0.1:10809，或启动时设置 NODE_USE_ENV_PROXY=1 与 HTTPS_PROXY/HTTP_PROXY（不支持 SOCKS）。\n' +
      '证书：--ca <pem> 追加自定义 CA（等价 NODE_EXTRA_CA_CERTS）；--insecure 跳过校验（等价 NODE_TLS_REJECT_UNAUTHORIZED=0）。不支持客户端证书。\n' +
      '若目标页面有官方 Markdown 源码，优先保存源码 URL 以获得完整保真内容。\n');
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
  const images = [];
  let body = isHtml ? htmlToMarkdown(raw.toString('utf8'), options, images) : raw.toString('utf8');
  if (options.stopHeading) body = cutAtHeading(body, options.stopHeading);
  const referenced = [...new Set([...body.matchAll(/DRIMGTOKEN(\d+)END/g)].map((m) => images[Number(m[1])]).filter(Boolean))];
  if (options.imagesDir && referenced.length) {
    const map = await downloadImages(referenced, options.imagesDir, options.output, options.timeout, options.maxBytes);
    body = body.replace(/DRIMGTOKEN(\d+)END/g, (_, i) => map.get(images[Number(i)]) || '');
  }
  if (options.sourceHeader) body = 'Source: ' + options.url + '\n\n' + body;
  const tempPath = options.output + '.tmp-' + process.pid;
  await fs.writeFile(tempPath, body, 'utf8');
  await fs.rename(tempPath, options.output);
  process.stdout.write('已保存：' + options.output + '（' + Buffer.byteLength(body, 'utf8') + ' 字节，' + body.split('\n').length + ' 行，图片 ' + (options.imagesDir ? referenced.length : 0) + ' 张）\n');
}

main().catch((error) => {
  process.stderr.write('保存失败：' + error.message + '\n');
  process.exitCode = 1;
});
