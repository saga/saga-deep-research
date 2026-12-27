# saga-deep-research

一个轻量、可恢复的深度研究工作流。Workflow 负责状态、预算、检查点和并发；模型负责规划研究、分析证据和撰写报告。

## 当前范围

- 默认使用单个 Agent；独立查询允许受限并行搜索。
- 迭代流程：规划 → 搜索/阅读 → 证据分析 → 缺口检查 → 报告生成。
- 使用 JSON 检查点持久化任务，中断后可以恢复。
- 持久化原始来源材料、提取内容、中间分析和关联来源的证据，供后续重新分析。
- 使用 Tavily 搜索和 Jina Reader 提取；使用 Microsoft Copilot SDK（`@microsoft/copilot-sdk`）v2 调用模型。
- 使用 `officeparser` 解析 Office / OpenDocument 和 PDF，提供独立的文档提取脚本及中文 Skills。
- Copilot SDK 在 `empty` 模式下运行，不启用工具；搜索和来源读取由研究工作流控制。
- 不引入编排框架、数据库、工作者集群或推测性的插件系统。

## 环境要求

Node.js 26.12.1 或更新版本。

## 安装

```sh
npm install
cp .env.sample .env
```

配置 `COPILOT_GITHUB_TOKEN`（或 `GITHUB_TOKEN`）、`TAVILY_API_KEY`，以及可选的 `COPILOT_MODEL` / `COPILOT_HOME`。不要提交 `.env`。

## 运行

```sh
npm start -- research "研究问题"
npm start -- resume <research-id>
npm run extract:office -- ./资料.docx --format md
npm run extract:pdf -- ./报告.pdf --format json --output .data/research/<research-id>/extracted/report.json
npm run extract:pdf -- ./扫描件.pdf --format md --ocr
npm test
npm run verify
```

文档提取脚本默认输出 Markdown，也支持纯文本和完整 JSON AST。PDF 的 JSON AST 用于保留页面节点和几何信息；扫描件可显式启用 OCR。OCR 结果必须回看原页核验，不能直接作为准确证据。

研究记录、原始检索结果和中间产物默认保存在仓库内的 `.data/research/<research-id>/`。每个任务目录包含 `task.json`、记录哈希和大小的 `manifest.json`，以及分类保存的原始搜索/来源内容、提取文本、规划/证据分析模型输出和报告草稿。使用 `npm run verify` 运行测试、存储完整性检查和操作系统临时目录检查。材料会保留供后续重新分析，不只存在内存中，也不会写入操作系统临时目录。`original/` 是不可变的原始材料目录。

## 研究方法

与模型供应商无关的主方法和各项子技能位于 `.skills/`。工作流按研究角色加载技能指令，并保存每个任务实际使用的技能文本。确定性校验使用 JavaScript；只有确有必要时才使用 Python。详见 [Deep Research 研究方法](.skills/deep_research/index.md)。

文档解析指引见：
- [Office 文档提取](.skills/office_document_extraction/index.md)
- [PDF 文档提取](.skills/pdf_extraction/index.md)

## 架构决策

重要设计决策及其原因记录在 [docs/adr/](docs/adr/)；当前系统边界见 [架构说明](docs/architecture.md)。

## 证据质量与溯源

来源按材料类型和发布者背景分类；主张单独标记为已核实事实、来源陈述、计算结果、推断、争议或决策。Evidence 将来源中的精确段落关联到主张，并记录支持、反驳或限定关系。不使用统一的来源可信度分数。详见[研究材料与证据质量方法](docs/evidence-and-source-quality.md)。
