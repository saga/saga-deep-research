#!/usr/bin/env node
// 将 URL 内容直接流式落盘，不经过模型上下文，避免长页面被截断。
const fs = require('node:fs/promises');
const fsSync = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const crypto = require('node:crypto');
const { appendExecutionEvent } = require('./lib/execution-events');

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
  const options = { timeout: 30000, maxBytes: 50 * 1024 * 1024, markdown: false, imagesDir: null, sourceHeader: false, force: false, probe: false, verify: false, batchFile: null, manifest: null, concurrency: 4, retries: 0, files: [] };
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
    else if (arg === '--batch') { if (!argv[i + 1] || argv[i + 1].startsWith('--')) throw new Error('--batch 必须指定 JSON 清单文件。'); options.batchFile = path.resolve(argv[++i]); }
    else if (arg === '--manifest') { if (!argv[i + 1] || argv[i + 1].startsWith('--')) throw new Error('--manifest 必须指定输出文件。'); options.manifest = path.resolve(argv[++i]); }
    else if (arg === '--concurrency') { if (!argv[i + 1] || argv[i + 1].startsWith('--')) throw new Error('--concurrency 必须指定并发数。'); options.concurrency = Number(argv[++i]); }
    else if (arg === '--retries') { if (!argv[i + 1] || argv[i + 1].startsWith('--')) throw new Error('--retries 必须指定重试次数。'); options.retries = Number(argv[++i]); }
    else if (arg === '--help' || arg === '-h') options.help = true;
    else if (arg.startsWith('-')) throw new Error('不支持的参数：' + arg);
    else positional.push(arg);
  }
  if (options.help) return options;
  if (!Number.isFinite(options.timeout) || options.timeout < 1000) throw new Error('--timeout 必须不小于 1000。');
  if (!Number.isInteger(options.maxBytes) || options.maxBytes < 1) throw new Error('--max-bytes 必须是正整数。');
  if (!Number.isInteger(options.concurrency) || options.concurrency < 1 || options.concurrency > 10) throw new Error('--concurrency 必须为 1–10 的整数。');
  if (!Number.isInteger(options.retries) || options.retries < 0 || options.retries > 3) throw new Error('--retries 必须为 0–3 的整数。');
  if (options.batchFile) { if (positional.length) throw new Error('--batch 模式不能再提供位置参数。'); if (options.imagesDir) throw new Error('--batch 暂不支持共用 --images-dir。'); options.manifest = options.manifest || path.join(path.dirname(options.batchFile), 'capture-manifest.json'); return options; }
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
  const contentType = String(response.headers.get('content-type') || '');
  if (!response.ok) { const error = new Error('请求失败：HTTP ' + response.status + ' ' + response.statusText); error.http_status = response.status; error.final_url = response.url; error.content_type = contentType; throw error; }
  const raw = Buffer.from(await response.arrayBuffer());
  if (raw.length > options.maxBytes) throw new Error('响应超过 --max-bytes 限制：' + raw.length + ' 字节');
  const isHtml = contentType.includes('text/html') || /^\s*(?:<!doctype html|<html\b)/i.test(raw.toString('utf8', 0, 512));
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

async function captureOne(options) {
  assertWritable(options.output);
  await fs.mkdir(path.dirname(options.output), { recursive: true });
  if (!options.force) {
    try { await fs.access(options.output); throw new Error('目标文件已存在，使用 --force 覆盖：' + options.output); }
    catch (error) { if (error.code !== 'ENOENT') throw error; }
  }
  const startedAt = Date.now();
  const capturedAt = new Date(startedAt).toISOString();
  const response = await fetch(options.url, { signal: AbortSignal.timeout(options.timeout) });
  const contentType = String(response.headers.get('content-type') || '').toLowerCase();
  const raw = Buffer.from(await response.arrayBuffer());
  if (!response.ok) { const error = new Error('请求失败：HTTP ' + response.status + ' ' + response.statusText); error.http_status = response.status; error.final_url = response.url; error.content_type = contentType; throw error; }
  if (raw.length > options.maxBytes) throw new Error('响应超过 --max-bytes 限制：' + raw.length + ' 字节');
  const isHtml = contentType.includes('text/html') || /^\s*(?:<!doctype html|<html\b)/i.test(raw.toString('utf8', 0, 512));
  if (options.sourceHeader && isHtml && !options.markdown) throw new Error('--source-header 用于派生文本；保存原始 HTML 时请省略该参数或添加 --markdown。');
  let bytes = raw;
  let representation = 'response_body';
  let imageCount = 0;
  if (isHtml && options.markdown) {
    const images = [];
    let body = htmlToMarkdown(raw.toString('utf8'), options, images);
    const referenced = [...new Set([...body.matchAll(/DRIMGTOKEN(\d+)END/g)].map((m) => images[Number(m[1])]).filter(Boolean))];
    if (options.imagesDir && referenced.length) {
      const map = await downloadImages(referenced, options.imagesDir, options.output, options.timeout, options.maxBytes);
      body = body.replace(/DRIMGTOKEN(\d+)END/g, (_, i) => map.get(images[Number(i)]) || '');
    }
    if (options.sourceHeader) body = 'Source: ' + options.url + '\n\n' + body;
    bytes = Buffer.from(body, 'utf8');
    representation = 'html_to_markdown';
    imageCount = options.imagesDir ? referenced.length : 0;
  } else if (options.sourceHeader) {
    if (!contentType.startsWith('text/')) throw new Error('--source-header 只能用于文本响应；二进制原始响应不能添加文本头。');
    bytes = Buffer.from('Source: ' + options.url + '\n\n' + raw.toString('utf8'), 'utf8');
    representation = 'response_body_with_source_header';
  }
  const tmp = options.output + '.tmp-' + process.pid;
  await fs.writeFile(tmp, bytes);await fs.rename(tmp, options.output);
  const result = {request_url:options.url,final_url:response.url,http_status:response.status,content_type:contentType,captured_at:capturedAt,
    response_bytes:raw.length,response_sha256:crypto.createHash('sha256').update(raw).digest('hex'),output_path:options.output,
    output_bytes:bytes.length,output_sha256:crypto.createHash('sha256').update(bytes).digest('hex'),
    representation,image_count:imageCount,status:'captured',duration_ms:Date.now()-startedAt};
  if (!options.batchFile) await appendExecutionEvent({workdir:process.cwd(),references:[options.output],event:{event_type:'source_capture',status:'captured',request_url:options.url,final_url:response.url,content_type:contentType,response_bytes:raw.length,response_sha256:result.response_sha256,output_ref:path.relative(process.cwd(),options.output).split(path.sep).join('/'),duration_ms:result.duration_ms}});
  return result;
}
function isRetryableCaptureError(error) {
  if (!error) return false;
  if (Number.isInteger(error.http_status)) {
    return [408, 425, 429].includes(error.http_status) || error.http_status >= 500;
  }
  const retryableCodes = new Set(["ECONNRESET", "ECONNREFUSED", "ETIMEDOUT", "EAI_AGAIN", "ENETUNREACH", "EHOSTUNREACH", "UND_ERR_CONNECT_TIMEOUT", "UND_ERR_HEADERS_TIMEOUT", "UND_ERR_SOCKET", "ABORT_ERR"]);
  let current = error;
  while (current) {
    if (retryableCodes.has(current.code) || ["AbortError", "TimeoutError"].includes(current.name)) return true;
    current = current.cause;
  }
  return false;
}

async function runBatch(options) {
  const parsed=JSON.parse(await fs.readFile(options.batchFile,'utf8')),requests=Array.isArray(parsed)?parsed:parsed.requests;
  if(!Array.isArray(requests)||!requests.length)throw new Error('批量清单必须是非空数组，或包含非空 requests 数组。');
  const entries=requests.map((item,index)=>{
    const validUrl=item&&typeof item.url==='string'&&(item.url.startsWith('http://')||item.url.startsWith('https://'));
    if(!validUrl||typeof item.output!=='string'||!item.output.trim())throw new Error('批量清单第 '+(index+1)+' 项必须包含有效的 http(s) url 和 output。');
    const output=path.resolve(path.dirname(options.batchFile),item.output);
    assertWritable(output);
    return {url:item.url,output,markdown:item.markdown===undefined?options.markdown:!!item.markdown,sourceHeader:item.sourceHeader===undefined?options.sourceHeader:!!item.sourceHeader};
  });
  const outputs=new Set();
  for(const item of entries){
    if(outputs.has(item.output))throw new Error('批量清单包含重复输出路径：'+item.output);
    outputs.add(item.output);
  }
  options.manifest=path.resolve(options.manifest);
  assertWritable(options.manifest);
  if(outputs.has(options.manifest))throw new Error('manifest 路径与某个下载输出路径冲突：'+options.manifest);
  if(!options.force){try{await fs.access(options.manifest);throw new Error('manifest 已存在，使用 --force 覆盖：'+options.manifest);}catch(error){if(error.code!=='ENOENT')throw error;}}
  const results=new Array(entries.length);let cursor=0;
  async function worker(){while(cursor<entries.length){const index=cursor++,item=entries[index],captureOptions={...options,...item,imagesDir:null};const taskStartedAt=Date.now();let lastError=null,attempts=0;
    for(let attempt=0;attempt<=options.retries;attempt++){
      attempts++;
      try{results[index]=await captureOne(captureOptions);results[index].index=index+1;results[index].attempts=attempts;lastError=null;break;}
      catch(error){lastError=error;if(attempt>=options.retries||!isRetryableCaptureError(error))break;}
    }
    if(lastError)results[index]={index:index+1,request_url:item.url,final_url:lastError.final_url||null,http_status:lastError.http_status||null,content_type:lastError.content_type||null,output_path:item.output,captured_at:new Date().toISOString(),status:'failed',attempts,error:lastError.message,duration_ms:Date.now()-taskStartedAt};
    else results[index].duration_ms=Date.now()-taskStartedAt;
    await appendExecutionEvent({workdir:process.cwd(),references:[options.batchFile],event:{event_type:'source_capture',status:results[index].status,request_url:item.url,final_url:results[index].final_url||null,http_status:results[index].http_status||null,content_type:results[index].content_type||null,response_bytes:results[index].response_bytes||null,response_sha256:results[index].response_sha256||null,output_ref:path.relative(process.cwd(),item.output).split(path.sep).join('/'),attempts,duration_ms:results[index].duration_ms,error:results[index].error||null}});
  }}
  await Promise.all(Array.from({length:Math.min(options.concurrency,entries.length)},()=>worker()));
  const manifest={schema_version:'1.0.0',batch_file:options.batchFile,captured_at:new Date().toISOString(),request_count:results.length,
    success_count:results.filter(x=>x.status==='captured').length,failure_count:results.filter(x=>x.status==='failed').length,results};
  await fs.mkdir(path.dirname(options.manifest),{recursive:true});const temp=options.manifest+'.tmp-'+process.pid;
  await fs.writeFile(temp,JSON.stringify(manifest,null,2)+'\n','utf8');await fs.rename(temp,options.manifest);
  process.stdout.write('批量抓取完成：'+manifest.success_count+'/'+manifest.request_count+' 成功；manifest：'+options.manifest+'\n');
  if(manifest.failure_count)process.exitCode=1;
}
async function main() {
  const options = parseArgs(bootstrapNetEnv(process.argv.slice(2)));
  if (options.help) {
    process.stdout.write(      '用法：node .scripts/save-url.js <url> <output-path> [--markdown] [--images-dir <dir>] [--source-header] [--force] [--timeout 30000] [--max-bytes 52428800] [--proxy <http(s)://host:port>] [--ca <pem>] [--insecure]\n' +
      '      node .scripts/save-url.js <url> --probe [--proxy ...]       只探查响应类型、大小与图片清单，不写文件\n' +
      '      node .scripts/save-url.js --verify <markdown...>            校验 Source 头、图片引用与占位 token\n' +
      '      node .scripts/save-url.js --batch <list.json> [--manifest <file>] [--concurrency 4] [--retries 1] [--markdown] [--proxy ...]\n' +
      '批量清单支持 JSON 数组或 { requests: [...] }；每项包含 url、output，可单独设置 markdown/sourceHeader。\n' +
      '直接流式保存 URL 响应原始字节，不经过模型上下文；HTML 默认保存原始字节，只有显式添加 --markdown 才转换为派生 Markdown。PDF 等二进制始终按原始字节保存。\n' +
      '--images-dir 下载页面图片到指定目录并改写为相对路径；不传时保留原始图片 URL。\n' +
      '代理：--proxy http://127.0.0.1:10809，或启动时设置 NODE_USE_ENV_PROXY=1 与 HTTPS_PROXY/HTTP_PROXY（不支持 SOCKS）。\n' +
      '证书：--ca <pem> 追加自定义 CA（等价 NODE_EXTRA_CA_CERTS）；--insecure 跳过校验（等价 NODE_TLS_REJECT_UNAUTHORIZED=0）。不支持客户端证书。\n' +
      '若目标页面有官方 Markdown 源码，优先保存源码 URL 以获得完整保真内容。\n');
    return;
  }
  if (options.verify) return verifyFiles(options.files);
  if (options.probe) return probeUrl(options);
  if (options.batchFile) return runBatch(options);
  await captureOne(options);
}

main().catch((error) => {
  process.stderr.write('失败：' + error.message + '\n');
  process.exitCode = 1;
});
