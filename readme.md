# saga-deep-research

Deep Research 方法、可复用 Agent Skills 和少量辅助脚本。本仓库不是独立应用，也不提供研究工作流运行时。

## 目录

- `.skills/`：研究主方法和按需加载的专项技能。
- `.scripts/`：必要的辅助脚本。
- `docs/`：简短的方法说明和重要决策。
- `original/`：原始材料，只读。
- `.data/`：本地运行产物，默认不纳入 Git。

## Skills

入口是 `.skills/deep-research/SKILL.md`。将所需技能提供给当前 Agent 即可，不要求特定模型、SDK 或 Agent 框架。

当前技能：

| Skill | 用途 |
|---|---|
| `deep-research` | 端到端研究方法 |
| `web-research` | 搜索、打开和核对网页资料 |
| `source-evidence-review` | 判断来源适用性，核对重要结论 |
| `quantitative-analysis` | 数据口径、计算和指标复核 |
| `synthesis` | 形成研究结论和报告 |
| `document-extraction` | Office/PDF 文档提取 |
| `visual-analysis` | 图片、图表和扫描页面分析 |
| `diagram-design` | 需要图表解释结构时使用 |

不要求每项研究都加载所有技能。主 Skill 已包含基本流程；专项技能仅在任务需要时使用。

## 辅助脚本

需要 Node.js 26.12.1 或更新版本。

```sh
npm install
npm run extract:office -- ./资料.docx --format md
npm run extract:pdf -- ./报告.pdf --format json --output ./报告.json
npm run analyze:visual -- ./截图.png --prompt "分析页面功能、信息层级和异常"
npm run analyze:visual -- ./扫描件.pdf --from-page 1 --to-page 5 --prompt "分析页面内容和关键视觉信息"
```

- Office/PDF 提取使用 `officeparser`。
- Smart Function 使用 Microsoft Copilot SDK；配置 `COPILOT_GITHUB_TOKEN` 或 `GITHUB_TOKEN`，可选配置 `COPILOT_MODEL` 和 `COPILOT_HOME`。
- 视觉分析直接发送图片附件；PDF 页面通过 Poppler 的 `pdftoppm` 渲染，不使用 OCR。单次最多 20 张图像。
- 脚本产生的本地材料写入独立目录或 `.data/`，不要修改 `original/`。

## 独立的批量预分析

预分析不属于 Deep Research，也不会被研究 Agent 实时触发。它在研究前由用户显式批量运行，对指定目录提取文本、生成摘要和标签、批量创建 Embedding，并建立 SQLite FTS5/BM25 全文索引。

```sh
# 默认扫描当前仓库；也可指定原始材料目录
npm run pre-analyze -- --dir ./original

# 显式执行语义 + BM25 混合检索
npm run pre-analyze:search -- "Snowflake micro-partition pruning"
```

默认直接调用 OpenAI Embeddings API（`text-embedding-3-small`），也可配置其他兼容 API；不依赖 Ollama 或本地 Embedding 服务。标签生成复用 Smart Function/Copilot。索引位于 `.data/pre-analysis/index.sqlite`，不会修改源文件。详细配置和边界见[批量预分析说明](docs/pre-analysis.md)。

## 基本研究要求

优先阅读原始材料和一手来源。区分材料本身是什么、发布者说了什么，以及研究者据此得出的结论。重要或有争议的结论要核对原文和反面证据；普通信息不需要建立复杂证据模型。详见[研究材料与证据](docs/evidence-and-source-quality.md)。

重要设计取舍见 [docs/adr/](docs/adr/)。
