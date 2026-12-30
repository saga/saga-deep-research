# 最新一次 Deep Research 运行复盘（2026-12-30）

- 审查对象：`topics/deep-research-practices` 的 run `2026-12-30`（唯一一次运行）
- 审查时间：2026-12-30
- 依据文件：`runs/2026-12-30/` 下的 `run.json`、`research-journal.md`、`decision-log.md`、`gate-reviews.md`、`source-index.md`、`no-ai-slop-review.json`，以及 `.scripts/save-url.js`、`.scripts/check-topic-consistency.js`、`.scripts/research-workdir.js`、`docs/smart-function.md`、`docs/adr/0031-smart-function-preflight-and-routing.md`
- 范围说明：只看过程、工具与记录问题，不评价报告结论本身。

## 一、结论摘要

这次运行按时交付，Gate 0–6 全部通过，`check:citations`、`check:report-quality`、`check:no-ai-slop`、`check:topic` 都过，产物已提交（`d418577`）。过程里有三类问题：

1. **工具缺陷**：`save-url.js` 不能保存原始 HTML 字节，会把 PDF 二进制按 UTF-8 解码后重新编码导致损坏，还有两处正则被双重转义。本次靠临时清单和直接字节流抓取绕过，脚本本身没修。
2. **流程约束有缺口**：报告顾问没有运行也没有跳过记录；`run.json.outputs` 和 `context.json.artifacts` 都是空数组，delivery Gate 仍然放行；`model_tiers` 三项为 `null`。
3. **返工集中在四处**：研究范围和假设没落到 `context.json`；检索缺一手来源和中文查询；来源索引与捕获清单靠手写，状态和计数出错；报告漏掉计划里的三个子项。

修复优先级：先修 `save-url.js` 并补测试，再把 delivery 的非空校验和顾问留痕加上，最后把 Gate 2/3/5 反复出现的问题做成脚本检查。

## 二、运行概况

| 项目 | 结果 |
|---|---|
| 起止时间 | 2026-12-30T09:25:37Z 至 10:08:46Z（约 43 分钟） |
| checkpoint | 16 次，类型覆盖 plan、search、source、decision、note、analysis、gate、report、handoff |
| 检索与来源 | 21 组 WebSearch 响应；35 份原始来源（23 HTML + 12 PDF）；35 份派生文本；来源索引 30 行 |
| Smart Function | 启动检测选中 workbuddy / CodeBuddy CLI，模型 `hy4.1-flash`；运行 1 次 Power 档 `research-question-challenge` |
| 报告 | 26 个脚注、6 条洞察；no-ai-slop 语义自检为主 Agent 自评，1 条 warning（cn-soft-adverb 跨词子串误报） |
| 归档审计 | `partial`：S14 HTTP 403；S22、S24 fetch failed；S21、S25、S26 仅拿到 PMC 浏览器校验页；S23 核对后排除 |

Gate 结果：

| Gate | 初审 | 最终 | 主要问题数 |
|---|---|---|---|
| 0 研究简报 | PASS_WITH_ACTIONS | PASS_WITH_ACTIONS | 3 Minor |
| 1 方向与范围 | REVISE | PASS_WITH_ACTIONS | 2 Major + 3 Minor |
| 2 来源覆盖 | REVISE | PASS_WITH_ACTIONS | 3 Major + 2 Minor |
| 3 索引与归档 | REVISE | PASS_WITH_ACTIONS | 4 Major + 2 Minor |
| 4 证据分析 | PASS_WITH_ACTIONS | PASS_WITH_ACTIONS | 4 Minor |
| 5 报告质量 | REVISE | PASS_WITH_ACTIONS | 1 Major + 2 Minor |
| 6 收尾交付 | PASS_WITH_ACTIONS | PASS_WITH_ACTIONS | 4 Minor |

7 个 Gate 里 4 个初审要返工（Gate 1/2/3/5），按 Gate 记录逐条计共 31 条问题。多数属于"记录没跟上、状态靠手写、范围没对齐"，不是研究结论本身出错。

## 三、问题清单

### A. 工具与脚本缺陷

**A1. `save-url.js` 无法保存原始 HTML 字节**

- 证据：`.scripts/save-url.js:239`，`if (isHtml && !options.markdown) throw new Error('响应是 HTML；保存为 Markdown 需加 --markdown...')`。
- 影响：项目要求原始来源保存字节级原文，但这个脚本遇到 HTML 只能输出 Markdown。本次改为自写 `runs/2026-12-30/analysis/capture-urls-raw-html.json` 和直接字节流抓取，`capture-manifest-raw-html.json` 也是另建的。
- 根因：脚本设计把"抓取"和"转 Markdown"绑在一个输出路径上，没有区分原始字节和派生文本。

**A2. `save-url.js` 会损坏 PDF 等二进制响应**

- 证据：`.scripts/save-url.js:241` 对非 HTML 响应执行 `raw.toString('utf8')`，`:248` 再用 `Buffer.from(body, 'utf8')` 写回。
- 影响：PDF 被当成 UTF-8 文本解码再编码，字节改变。`decision-log.md` 已记录 S13 等 PDF 重抓前后字节数变化，最终改为直接保存字节流。
- 根因：写入路径只有字符串分支，没有 `Buffer` 分支。

**A3. `save-url.js` 两处正则被双重转义**

- 证据：`.scripts/save-url.js:237` 为 `/^\\s*<!doctype html|<html\\b/i`，`:242` 为 `/DRIMGTOKEN(\\d+)END/g`。同文件 `:186` 的 probe 分支写的是 `/^\s*...<html\b/i`，是对的。
- 影响：响应头没有 `text/html` 时识别不出 HTML；`--images-dir` 的占位 token 匹配不到，图片下载和替换不生效。
- 根因：正则字面量里多写了一层反斜杠；现有测试没有覆盖这两个分支。

**A4. `check-topic-consistency.js` 曾因 `rel` 未定义崩溃**

- 证据：提交 `d418577` 只在 `.scripts/check-topic-consistency.js:481` 增加 `const rel = path.relative(root, dir);`。
- 影响：一致性检查在部分路径下直接抛错，运行中靠人工修脚本才继续。
- 遗留：这次修复没有补回归测试，CLI 路径仍可能再坏。

### B. 流程约束缺口

**B1. 报告顾问没有运行，也没有跳过记录**

- 证据：`docs/smart-function.md` 和 ADR-0031 要求正式报告进入 Gate 5 前默认尝试一次 `report:advisor`；run 目录没有 `report-advisor-review.json`，`research-journal.md`、`decision-log.md`、`gate-reviews.md` 里也搜不到 advisor 或"顾问"。
- 影响：少了一道独立模型审阅；因为没有记录，无法判断是忘了、不可用还是主动跳过。
- 根因：`research:checkpoint` 和 `check-topic-consistency.js` 都不检查顾问是否运行或跳过。

**B2. 交付清单为空仍通过 delivery Gate**

- 证据：`runs/2026-12-30/run.json` 的 `outputs` 为 `[]`；`context.json` 的 `artifacts.working_files`、`final_outputs`、`external_references` 全是 `[]`；`check-topic-consistency.js:422-423` 只在有路径时校验，空数组不报错。
- 影响：下游只看 manifest 或 context 找不到交付物，只能靠人工翻目录。
- 根因：校验逻辑把"清单为空"当成合法状态。

**B3. 模型档位字段没填**

- 证据：`run.json.execution.model_tiers` 的 `flash`、`normal`、`power` 都是 `null`，实际模型只写在 `model_tiers_note` 文本里。
- 影响：无法从结构化字段统计各档位用了什么模型；`preflight` 明明记录了 `hy4.1-flash`。

### C. Gate 返工暴露的内容问题

**C1. 范围与假设没有落到文件（Gate 0/1）**

- 现象：`context.json` 的 `scope.definitions`、`geography`、`domains` 为空；时间边界、全球公开资料、中英文并重是 Agent 自定偏好，却没标"执行假设"。
- 现象：采纳了问题挑战子任务的 B10（checkpoint/续跑/幂等/缓存），但 D2 的方向 scope 没写这些子项；A1–A8 替代路径没有逐条处置。
- 根因：研究计划的"采纳项"和 `context.json`、方向 scope 是两处手写，没有对照检查。

**C2. 检索与来源覆盖不足（Gate 2）**

- 现象：D4（检索召回）、D6（评测与失败）缺一手来源，S22/S24 抓取失败后没补替代；18 组检索词全英文；WS-07–12 整批 6 组搜索没有 checkpoint（09:36 抓完，09:48 才补登）；GAIA 未获取也未说明。
- 根因：检索计划没有要求"每个方向至少一条一手来源目标"和"查询语言多样化"；搜索响应和 checkpoint 是分开手工做的，没有脚本对账。

**C3. 来源索引与捕获清单靠手写，状态和计数出错（Gate 3）**

- 现象：`capture-manifest-raw-html.json` 把已存在的 S23 记成 `failed`，但文件哈希与索引一致；checkpoint 写 24 份 HTML，实际唯一 22 份（清单含 S06/S07 重复请求）；5 份 arXiv 摘要页被标成"已核对原文 + complete"；S23 相关性高估，后来排除。
- 根因：清单和索引状态由 Agent 手写，没有用脚本按实际文件校验存在性、字节数、SHA-256 和内容类型。

**C4. 数字和口径被写成全称判断（Gate 4）**

- 现象：">95%" 只对 GPT-5.4 成立，Opus 4.6 最低 92.3%；S32 的"只有 Contextual Calibration 有效"强于原文；MAST 的 14 种模式（基于 150 条轨迹）和 1600+ 轨迹（MAST-Data 规模）混写；幂等提交、预算硬上限、超时降级被写成原文事实，实际是推断。
- 根因：从原文摘数字时丢了适用范围；分析和报告写作时没有把"原文没写"的推断单列。

**C5. 计划里的子项在报告里漏掉且未披露（Gate 5）**

- 现象：已确认范围里的 D2 问题澄清与拒答、D4 时间新鲜度与跨语言、D6 失败归因与可观测性三项，报告既没写也没在局限里说明；正文成本和抓取失败段用了裸来源 ID；一条 cn-soft-adverb 告警（跨词子串误报）；`no-ai-slop-eval.json` 的 `reviewed_at` 一度填成未来时间 10:12Z，后改为 10:05:40Z。
- 根因：从 `research-plan.md` 到 `report.md` 没有逐子项对照表；自检 JSON 的时间戳是手填的。

### D. 外部限制与测试健康

**D1. 外部来源受限**

- 证据：S14 返回 HTTP 403；S22、S24 `fetch failed`；S21、S25、S26 是 PMC 反爬校验页，派生文本只有 5 行，但 raw 存的是 160–190 KB 的挑战页。已在索引标"受限"并排除出证据。
- 影响：D4/D6 的证据面变窄，报告已在局限中披露。
- 建议：为派生文本设"有效正文长度"阈值，过短直接标 `restricted`；计划阶段为每个方向准备替代来源。

**D2. 两个既有测试失败**

- 证据：`node --test .scripts/test-workbuddy-endpoint.js` 失败，期望 `WORKBUDDY_DEV_ENDPOINT_OVERRIDE` 为 `https://www.codebuddy.cn`，实际 `undefined`；`node --test .scripts/test-save-url.js` 的"显式 --proxy"用例因环境 `fetch failed` 失败（4 项中 3 项通过）。
- 说明：不是这次研究引入的，但会让 CI 变红，需要修或在无网络环境标记跳过。

## 四、修过但没沉淀为检查的问题

| 运行中修了什么 | 为什么还会再犯 |
|---|---|
| 补登 WS-07–12 的 search checkpoint | 没有脚本检查 `raw/search-responses/` 下每个文件都有对应 checkpoint |
| 修正 S23 清单状态、HTML 计数、补建 `capture-manifest-supplement.json` | 清单仍由人工维护，没有按实际文件自动核对 |
| 5 份 arXiv 摘要页改为全文 PDF 并重标状态 | 来源状态仍靠 Agent 判断"是否全文" |
| 修正 no-ai-slop 自检时间戳 | 时间戳由 Agent 手写，没有从运行时钟取值 |
| 修正 `check-topic-consistency.js` 的 `rel` 崩溃 | 没有补 CLI 回归测试 |

## 五、修复方案与优先级

| 优先级 | 动作 | 涉及文件 | 验收方式 |
|---|---|---|---|
| P0 | 修 `save-url.js`：默认保存原始字节；`--markdown` 单独输出派生 Markdown；修正 `:237`、`:242` 两处正则；二进制写 `Buffer` | `.scripts/save-url.js` | 新增测试：PDF 保存后字节与 SHA-256 不变；HTML 无 `--markdown` 也能存原始字节；`--markdown` 输出转换文本；图片 token 能替换 |
| P0 | delivery Gate 要求交付清单非空 | `.scripts/check-topic-consistency.js`、`.scripts/research-workdir.js` | `final_outputs` 或 `run.outputs` 为空时 delivery 失败；补对应测试 |
| P0 | 报告顾问运行或跳过必须留痕 | `.scripts/check-topic-consistency.js`、`docs/smart-function.md` | 缺 `report-advisor-review.json` 时，`decision-log.md` 必须有跳过理由，否则检查失败 |
| P1 | 搜索响应与 checkpoint 对账 | `.scripts/check-topic-consistency.js` | `raw/search-responses/` 每个文件在 `research-journal.md` 有对应 `search` 记录，缺失即报错 |
| P1 | 研究计划子项与报告章节对照 | `research-brief` 模板、`.scripts/check-report-quality.js` 或 Gate 5 清单 | 计划里每个 scope 子项在报告有对应小节，或在局限里写明未覆盖 |
| P1 | 来源索引与捕获清单自动校验 | `.scripts/check-topic-consistency.js` 或新增校验 | 按实际文件核对存在性、字节数、SHA-256、状态；标 `complete` 的来源派生文本长度需过阈值 |
| P1 | 数字断言带口径 | `analysis.md` 模板、Gate 4 检查项 | 关键数字注明来源表格/章节和适用范围；"原文没写"的推断单列 |
| P2 | 补 `check-topic-consistency` CLI 回归测试 | `.scripts/test-topic-consistency.js` | 覆盖 `rel` 崩溃场景 |
| P2 | 修两个既有失败测试 | `.scripts/test-workbuddy-endpoint.js`、`.scripts/test-save-url.js` | CI 全绿，或对无网络用例显式跳过并说明 |
| P2 | 给本次 run 补录清单 | `topics/deep-research-practices/runs/2026-12-30/run.json`、`context.json` | `outputs`、`working_files`、`final_outputs` 填上实际路径并通过一致性检查 |
| P2 | `model_tiers` 填实际档位 | `.scripts/research-workdir.js` 或运行流程 | 三个档位字段不再是 `null` |

## 六、建议的确定性检查清单

以下检查都能用脚本做，不依赖模型判断：

1. 每个 `raw/search-responses/WS-*.md` 在 `research-journal.md` 有 `search` 类型 checkpoint。
2. 每个 `raw/sources/*` 在 `source-index.md` 有登记，路径、字节数、SHA-256 一致。
3. 状态为 `complete` 且标"已核对原文"的来源，派生文本长度超过阈值（例如 500 字）；否则必须标 `restricted`。
4. 捕获清单的请求数、唯一 URL 数、成功数、失败数与实际文件一致。
5. `research-plan.md` 的 scope 子项在 `report.md` 或局限段有对应。
6. delivery 时 `run.json.outputs` 和 `context.json.artifacts.final_outputs` 非空且路径存在。
7. 有 `report-advisor-review.json`，或 `decision-log.md` 有跳过理由。
8. `no-ai-slop-eval.json` 的 `reviewed_at` 不晚于当前时间，且与报告哈希匹配。

## 附：证据位置

- 运行清单：`topics/deep-research-practices/runs/2026-12-30/run.json`
- 日志与决策：同目录 `research-journal.md`、`decision-log.md`
- Gate 记录：同目录 `gate-reviews.md`
- 来源索引：同目录 `source-index.md`
- 捕获清单：`topics/deep-research-practices/raw/sources/capture-manifest-raw-html.json`、`capture-manifest-pdfs.json`、`capture-manifest-supplement.json`
- 自检记录：同目录 `no-ai-slop-eval.json`、`no-ai-slop-review.json`
- 脚本：`.scripts/save-url.js`（第 237、239、241、242、248 行）、`.scripts/check-topic-consistency.js`（第 422–423、481 行）、`.scripts/research-workdir.js`（第 299–302 行）
- 相关文档：`docs/smart-function.md`、`docs/adr/0031-smart-function-preflight-and-routing.md`
