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
  const options = { timeout: 30000, maxBytes: 50 * 1024 * 1024, markdown: false, imagesDir: null, sourceHeader: false, force: false, probe: false, verify: false, files: [] };
  const positional = [];
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--markdown' || arg === '-m') options.markdown = true;
    else if (arg === '--images-dir') options.imagesDir = path.resolve(argv[++i]);
    else if (arg === '--source-header') options.sourceHeader = true;
    else if (arg === '--force' || arg === '-f') options.force = true;
    else if (arg === '--probe') options.probe = true;
    else if (arg === '--verify') options.verify = true;
    else if (arg === '--timeout') options.timeout = Number(argv[++i]);
    else if (arg === '--max-bytes') options.maxBytes = Number(argv[++i]);
    else if (arg === '--help' || arg === '-h') options.help = true;
    else if (arg.startsWith('-')) throw new Error('不支持的参数：' + arg);
    else positional.push(arg);
  }
  if (options.help) return options;
  if (!Number.isFinite(options.timeout) || options.timeout < 1000) throw new Error('--timeout 必须不小于 1000。');
  if (!Number.isInteger(options.maxBytes) || options.maxBytes < 1) throw new Error('--max-bytes 必须是正整数。');
  if (options.verify) {
    if (!positional.length) throw new Error('--verify 需要提供至少一个 Markdown 文件路径。');
    options.files = positional.map((file) => path.resolve(file));
    return options;
  }
  if (options.probe) {
    if (positional.length !== 1) throw new Error('--probe 需要且只需要一个 URL。');
    options.url = positional[0];
    return options;
  }
  if (positional.length !== 2) throw new Error('用法：node .scripts/save-url.js <url> <output-path> [--markdown] [--images-dir <dir>] [--source-header] [--proxy <http(s)://host:port>] [--ca <pem>] [--insecure] [--force] [--timeout 30000]');
  if (options.imagesDir && !options.markdown) throw new Error('--images-dir 需要配合 --markdown 使用。');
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
  let text = html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style|noscript|svg|head|template)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<img\b([^>]*)>/gi, (_, attrs) => {
      const src = readAttr(attrs, 'src');
      if (!src || /^data:/i.test(src)) return '';
      let url;
      try { url = new URL(src, options.url).href; } catch (error) { return ''; }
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

async function probeUrl(options) {
  const response = await fetch(options.url, { signal: AbortSignal.timeout(options.timeout) });
  if (!response.ok) throw new Error('请求失败：HTTP ' + response.status + ' ' + response.statusText);
  const contentType = String(response.headers.get('content-type') || '');
  const raw = Buffer.from(await response.arrayBuffer());
  if (raw.length > options.maxBytes) throw new Error('响应超过 --max-bytes 限制：' + raw.length + ' 字节');
  const isHtml = contentType.includes('text/html') || /^\s*<!doctype html|<html\b/i.test(raw.toString('utf8', 0, 512));
  const images = [];
  const body = isHtml ? htmlToMarkdown(raw.toString('utf8'), { ...options, imagesDir: '$probe' }, images) : raw.toString('utf8');
  const uniqueImages = [...new Set(images)];
  process.stdout.write(JSON.stringify({
    url: options.url,
    status: response.status,
    contentType,
    bytes: raw.length,
    html: isHtml,
    markdown: { bytes: Buffer.byteLength(body, 'utf8'), lines: body.split('\n').length },
    images: uniqueImages,
  }, null, 2) + '\n');
}

async function verifyFiles(files) {
  let failed = false;
  for (const file of files) {
    const text = await fs.readFile(file, 'utf8');
    const refs = [...text.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)].map((match) => match[1]);
    const remote = refs.filter((ref) => /^https?:\/\//i.test(ref));
    const missing = refs.filter((ref) => !/^https?:\/\//i.test(ref) && !fsSync.existsSync(path.resolve(path.dirname(file), ref)));
    const tokens = (text.match(/DRIMGTOKEN\d+END/g) || []).length;
    const hasSource = /^Source: https?:\/\//m.test((text.split('\n')[0] || ''));
    const ok = !missing.length && !tokens && !remote.length && hasSource;
    if (!ok) failed = true;
    process.stdout.write(JSON.stringify({
      file: path.relative(process.cwd(), file),
      ok,
      bytes: Buffer.byteLength(text, 'utf8'),
      lines: text.split('\n').length,
      imageRefs: refs.length,
      missing,
      remote,
      tokens,
      hasSource,
    }) + '\n');
  }
  if (failed) process.exitCode = 1;
}

async function main() {
  const options = parseArgs(bootstrapNetEnv(process.argv.slice(2)));
  if (options.help) {
    process.stdout.write(      '用法：node .scripts/save-url.js <url> <output-path> [--markdown] [--images-dir <dir>] [--source-header] [--force] [--timeout 30000] [--max-bytes 52428800] [--proxy <http(s)://host:port>] [--ca <pem>] [--insecure]\n' +
      '      node .scripts/save-url.js <url> --probe [--proxy ...]       只探查响应类型、大小与图片清单，不写文件\n' +
      '      node .scripts/save-url.js --verify <markdown...>            校验 Source 头、图片引用与占位 token\n' +
      '直接流式保存 URL 响应到指定文件，不经过模型上下文。HTML 需显式加 --markdown 做轻量转换，保留全部原始内容、不做正文裁剪；纯文本/Markdown 直接保存。\n' +
      '--images-dir 下载页面图片到指定目录并改写为相对路径；不传时保留原始图片 URL。\n' +
      '代理：--proxy http://127.0.0.1:10809，或启动时设置 NODE_USE_ENV_PROXY=1 与 HTTPS_PROXY/HTTP_PROXY（不支持 SOCKS）。\n' +
      '证书：--ca <pem> 追加自定义 CA（等价 NODE_EXTRA_CA_CERTS）；--insecure 跳过校验（等价 NODE_TLS_REJECT_UNAUTHORIZED=0）。不支持客户端证书。\n' +
      '若目标页面有官方 Markdown 源码，优先保存源码 URL 以获得完整保真内容。\n');
    return;
  }
  if (options.verify) return verifyFiles(options.files);
  if (options.probe) return probeUrl(options);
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
  process.stderr.write('失败：' + error.message + '\n');
  process.exitCode = 1;
});
