# saga-deep-research

Deep Research 方法论、可复用 Agent Skills 和少量辅助脚本。**本仓库不是独立应用，也不提供研究工作流运行时。**

## 内容

- `.skills/`：符合 Agent Skills 规范的 Deep Research 主方法及子技能。
- `.scripts/`：供 Agent 或使用者按需调用的辅助代码，例如 Smart Function、Office/PDF 文档提取和视觉分析。
- `docs/`：方法说明、来源与证据质量规范，以及架构决策记录。
- `original/`：原始材料，只读，不得修改、移动或删除。

## 使用方式

将所需的技能目录提供给当前 Agent，入口文件为 `SKILL.md`。主方法见 [Deep Research](.skills/deep-research/SKILL.md)，再按任务加载相关子技能。

技能目录遵循 Agent Skills 标准：每个技能目录包含 `SKILL.md`，文件开头使用 YAML frontmatter 声明 `name` 和 `description`；技能名称与目录名一致，采用小写 kebab-case。技能正文使用普通 Markdown，不绑定 Copilot、Claude 或其他 Agent 框架。

研究规划、搜索、证据分析和报告综合由调用方当前的 Agent 完成；本仓库不负责创建任务、调度 Agent、管理 Provider、检查点或恢复执行。

## 辅助脚本

需要 Node.js 26.12.1 或更新版本。

```sh
npm install
npm run extract:office -- ./资料.docx --format md
npm run extract:pdf -- ./报告.pdf --format json --output ./报告.ast.json
npm run analyze:visual -- ./截图.png --prompt "分析页面功能、信息层级和异常"
npm run analyze:visual -- ./扫描件.pdf --from-page 1 --to-page 5 --prompt "分析文档内容和关键视觉证据"
```

- Office/PDF 提取使用 `officeparser`。
- Smart Function 使用 Microsoft Copilot SDK；配置 `COPILOT_GITHUB_TOKEN`（或 `GITHUB_TOKEN`），可选配置 `COPILOT_MODEL` 和 `COPILOT_HOME`。
- 视觉分析直接发送图片附件；PDF 页面通过 Poppler 的 `pdftoppm` 渲染，不执行 OCR。单次最多 20 张图像。
- `.data/` 用于保存脚本产生的本地材料，默认不纳入 Git。

## 研究质量

研究报告应区分原始数据/记录、标准规范、官方技术文档、厂商陈述、独立研究、作者观点，以及事实、归因陈述、计算结果、推断、假设和人工决策。来源类型不能代替主张核验，也不应压缩成一个通用可信度分数。详见[研究材料与证据质量](docs/evidence-and-source-quality.md)。

## 决策记录

重要设计取舍见 [docs/adr/](docs/adr/)。早期 ADR 中关于 Research Workflow、任务存储和 Provider 的决定属于已撤销的应用实现方案，不再代表当前仓库结构；当前定位见 ADR-0012。
