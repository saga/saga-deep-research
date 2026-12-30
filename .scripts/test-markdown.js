const test = require("node:test");
const assert = require("node:assert/strict");
const {
  findMarkdownTable,
  listMarkdownTables,
  extractFootnoteReferences,
  splitBeforeHeading,
  parseMarkdown
} = require("./lib/markdown");

test("GFM 表格正确解析转义竖线和代码样式单元格", () => {
  const source = [
    "# 来源索引",
    "",
    "| ID | 标题 | 状态 |",
    "|---|---|---|",
    "| S01 | A \\| B | 已核对 |",
  ].join("\n");
  const table = findMarkdownTable(source, headers => headers.includes("ID"));
  assert.deepEqual(table.headers, ["ID", "标题", "状态"]);
  assert.equal(table.rows.length, 1);
  assert.equal(table.rows[0].values[1], "A | B");
  assert.equal(listMarkdownTables(source).length, 1);
});

test("代码块和行内代码里的脚注样式文本不会变成引用", () => {
  const source = [
    "正文引用[^S01]，并展示代码 \`[^S99]\`。",
    "",
    "\`\`\`markdown",
    "这不是引用[^S98]。",
    "[^S97]: 也不是脚注定义。",
    "\`\`\`",
    "",
    "[^S01]: 官方原文。"
  ].join("\n");
  const result = extractFootnoteReferences(source);
  assert.deepEqual([...result.references], ["S01"]);
  assert.deepEqual([...result.definitions.keys()], ["S01"]);
  assert.equal(result.duplicates.size, 0);
});

test("发现缺失和重复脚注定义", () => {
  const source = [
    "第一处引用[^S01]，第二处引用[^S02]。",
    "",
    "[^S01]: 第一次定义。",
    "",
    "[^S01]: 重复定义。"
  ].join("\n");
  const result = extractFootnoteReferences(source);
  assert.ok(result.references.has("S01"));
  assert.ok(result.references.has("S02"));
  assert.ok(result.duplicates.has("S01"));
  assert.equal(result.definitions.has("S01"), true);
  assert.equal(result.definitions.has("S02"), false);
});

test("按 Markdown 标题切分正文，不误切相似的三级标题", () => {
  const source = [
    "# 报告",
    "",
    "## 核心结论",
    "",
    "正文。",
    "",
    "### 参考来源的局限",
    "",
    "仍是正文。",
    "",
    "## 参考来源",
    "",
    "[^S01]: 来源。"
  ].join("\n");
  const body = splitBeforeHeading(source, token => token.depth === 2 && token.text === "参考来源");
  assert.match(body, /仍是正文/);
  assert.doesNotMatch(body, /\[\^S01\]:/);
});

test("Markdown token 解析不会把代码围栏中的标题当成章节", () => {
  const tokens = parseMarkdown([
    "# 报告",
    "",
    "\`\`\`markdown",
    "## 核心结论",
    "\`\`\`",
    "",
    "## 真正章节"
  ].join("\n"));
  const headings = tokens.filter(token => token.type === "heading").map(token => token.text);
  assert.deepEqual(headings, ["报告", "真正章节"]);
});
