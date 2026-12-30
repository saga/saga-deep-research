const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const http = require("node:http");
const { spawn } = require("node:child_process");
const crypto = require("node:crypto");

function run(command, args, env = process.env) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: ["ignore", "pipe", "pipe"], env });
    let stdout = "", stderr = "";
    child.stdout.setEncoding("utf8").on("data", (chunk) => { stdout += chunk; });
    child.stderr.setEncoding("utf8").on("data", (chunk) => { stderr += chunk; });
    child.on("error", reject);
    child.on("close", (code) => resolve({ code, stdout, stderr }));
  });
}

test("批量捕获写入逐项状态、最终 URL 和 SHA-256 manifest", async (t) => {
  let retryCount = 0;
  const server = http.createServer((req, res) => {
    if (req.url === "/ok" || (req.url === "/retry" && ++retryCount > 1)) {
      res.writeHead(200, { "content-type": "text/plain; charset=utf-8" });
      res.end(req.url === "/ok" ? "batch capture works" : "retry succeeded");
      return;
    }
    res.writeHead(503, { "content-type": "text/plain" });
    res.end("temporarily unavailable");
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  t.after(() => server.close());
  const address = server.address();
  const base = "http://127.0.0.1:" + address.port;
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "save-url-batch-"));
  t.after(() => fs.rm(dir, { recursive: true, force: true }));
  const batch = path.join(dir, "requests.json");
  const manifest = path.join(dir, "manifest.json");
  const output = path.join(dir, "ok.txt");
  await fs.writeFile(batch, JSON.stringify([
    { url: base + "/ok", output: "ok.txt" },
    { url: base + "/unavailable", output: "unavailable.txt" },
    { url: base + "/retry", output: "retry.txt" }
  ]));
  const script = path.join(__dirname, "save-url.js");
  const result = await run(process.execPath, [script, "--batch", batch, "--manifest", manifest, "--concurrency", "2", "--retries", "1"]);
  assert.equal(result.code, 1, result.stdout + result.stderr);
  const saved = await fs.readFile(output);
  assert.equal(saved.toString("utf8"), "batch capture works");
  const record = JSON.parse(await fs.readFile(manifest, "utf8"));
  assert.equal(record.request_count, 3);
  assert.equal(record.success_count, 2);
  assert.equal(record.failure_count, 1);
  assert.equal(record.results[0].status, "captured");
  assert.equal(record.results[0].final_url, base + "/ok");
  assert.equal(record.results[0].response_sha256, crypto.createHash("sha256").update(saved).digest("hex"));
  assert.equal(record.results[0].output_sha256, crypto.createHash("sha256").update(saved).digest("hex"));
  assert.equal(record.results[1].status, "failed");
  assert.equal(record.results[1].http_status, 503);
  assert.equal(record.results[1].final_url, base + "/unavailable");
  assert.equal(record.results[1].attempts, 2);
  assert.match(record.results[1].error, /HTTP 503/);
  assert.equal(record.results[2].status, "captured");
  assert.equal(record.results[2].attempts, 2);
  assert.equal(await fs.readFile(path.join(dir, "retry.txt"), "utf8"), "retry succeeded");
  const probe = await run(process.execPath, [script, base + "/unavailable", "--probe"]);
  assert.notEqual(probe.code, 0);
  assert.match(probe.stderr, /HTTP 503/);
  assert.doesNotMatch(probe.stderr, /contentType is not defined|Cannot access/);
});

test("HTML 默认保留原始字节；PDF 不经 UTF-8 转码；--markdown 才转换 HTML", async (t) => {
  const html = Buffer.from("<!doctype html><html><body><h1>原始标题</h1></body></html>", "utf8");
  const pdf = Buffer.from([0x25,0x50,0x44,0x46,0x2d,0x31,0x2e,0x37,0x00,0xff,0x80,0x01,0x02]);
  const image = Buffer.from([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a,0x00,0xff]);
  const server = http.createServer((req, res) => {
    if (req.url === "/html") { res.writeHead(200, {"content-type":"text/html; charset=utf-8"}); res.end(html); return; }
    if (req.url === "/html-no-type") { res.writeHead(200, {"content-type":"text/plain; charset=utf-8"}); res.end(" \n" + html.toString("utf8")); return; }
    if (req.url === "/pdf") { res.writeHead(200, {"content-type":"application/pdf"}); res.end(pdf); return; }
    if (req.url === "/html-image") { res.writeHead(200, {"content-type":"text/html; charset=utf-8"}); res.end('<html><body><img src="/pixel.png" alt="logo"></body></html>'); return; }
    if (req.url === "/pixel.png") { res.writeHead(200, {"content-type":"image/png"}); res.end(image); return; }
    res.writeHead(404); res.end("not found");
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  t.after(() => server.close());
  const base = "http://127.0.0.1:" + server.address().port;
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "save-url-bytes-"));
  t.after(() => fs.rm(dir, {recursive:true,force:true}));
  const script = path.join(__dirname, "save-url.js");

  const rawHtmlPath = path.join(dir, "page.html");
  let result = await run(process.execPath, [script, base + "/html", rawHtmlPath]);
  assert.equal(result.code, 0, result.stdout + result.stderr);
  assert.deepEqual(await fs.readFile(rawHtmlPath), html);

  const markdownPath = path.join(dir, "page.md");
  result = await run(process.execPath, [script, base + "/html", markdownPath, "--markdown"]);
  assert.equal(result.code, 0, result.stdout + result.stderr);
  assert.match(await fs.readFile(markdownPath, "utf8"), /# 原始标题/);
  assert.doesNotMatch(await fs.readFile(markdownPath, "utf8"), /<html>/);

  const fallbackMarkdownPath = path.join(dir, "page-no-content-type.md");
  result = await run(process.execPath, [script, base + "/html-no-type", fallbackMarkdownPath, "--markdown"]);
  assert.equal(result.code, 0, result.stdout + result.stderr);
  assert.match(await fs.readFile(fallbackMarkdownPath, "utf8"), /# 原始标题/);

  const pdfPath = path.join(dir, "paper.pdf");
  result = await run(process.execPath, [script, base + "/pdf", pdfPath]);
  assert.equal(result.code, 0, result.stdout + result.stderr);
  assert.deepEqual(await fs.readFile(pdfPath), pdf);

  const imageDir = path.join(dir, "images");
  const imageMarkdown = path.join(dir, "image.md");
  result = await run(process.execPath, [script, base + "/html-image", imageMarkdown, "--markdown", "--images-dir", imageDir]);
  assert.equal(result.code, 0, result.stdout + result.stderr);
  const converted = await fs.readFile(imageMarkdown, "utf8");
  assert.match(converted, /!\[logo\]\(images\/image-01\.png\)/);
  assert.doesNotMatch(converted, /DRIMGTOKEN\d+END/);
  assert.deepEqual(await fs.readFile(path.join(imageDir, "image-01.png")), image);
});

test("批量清单拒绝无效 URL 或缺少输出路径", async (t) => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "save-url-invalid-"));
  t.after(() => fs.rm(dir, { recursive: true, force: true }));
  const batch = path.join(dir, "requests.json");
  await fs.writeFile(batch, JSON.stringify([{ url: "file:///etc/passwd", output: "unsafe.txt" }]));
  const script = path.join(__dirname, "save-url.js");
  const result = await run(process.execPath, [script, "--batch", batch]);
  assert.notEqual(result.code, 0);
  assert.match(result.stderr, /有效的 http\(s\) url/);
});


test("批量清单拒绝重复输出路径和 manifest 路径冲突", async (t) => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "save-url-conflicts-"));
  t.after(() => fs.rm(dir, { recursive: true, force: true }));
  const script = path.join(__dirname, "save-url.js");
  const batch = path.join(dir, "requests.json");
  await fs.writeFile(batch, JSON.stringify([
    { url: "https://example.com/a", output: "same.txt" },
    { url: "https://example.com/b", output: "same.txt" }
  ]));
  let result = await run(process.execPath, [script, "--batch", batch]);
  assert.notEqual(result.code, 0);
  assert.match(result.stderr, /重复输出路径/);
  await fs.writeFile(batch, JSON.stringify([{ url: "https://example.com/a", output: "manifest.json" }]));
  result = await run(process.execPath, [script, "--batch", batch, "--manifest", path.join(dir, "manifest.json")]);
  assert.notEqual(result.code, 0);
  assert.match(result.stderr, /路径与某个下载输出路径冲突/);
});


test("显式 --proxy 通过 Node 环境代理转发内置 fetch", async (t) => {
  const requests = [];
  const proxy = http.createServer((req, res) => {
    requests.push({ url: req.url, host: req.headers.host });
    res.writeHead(200, { "content-type": "text/plain; charset=utf-8" });
    res.end("served by local proxy");
  });
  await new Promise((resolve) => proxy.listen(0, "127.0.0.1", resolve));
  t.after(() => proxy.close());
  const address = proxy.address();
  const proxyUrl = "http://127.0.0.1:" + address.port;
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "save-url-proxy-"));
  t.after(() => fs.rm(dir, { recursive: true, force: true }));
  const output = path.join(dir, "proxied.txt");
  const script = path.join(__dirname, "save-url.js");
  const env = { ...process.env, NO_PROXY: "", no_proxy: "" };
  const result = await run(process.execPath, [
    script, "--proxy", proxyUrl, "http://example.test/proxy-check", output
  ], env);
  assert.equal(result.code, 0, result.stdout + result.stderr);
  assert.equal(await fs.readFile(output, "utf8"), "served by local proxy");
  assert.equal(requests.length, 1);
  assert.ok(String(requests[0].url).includes("example.test/proxy-check"));
});
