# 仓库结构与职责

## 定位

本仓库是 Deep Research 方法论、Agent Skills 和辅助脚本的集合，不是独立应用。它不提供 ResearchEngine、任务调度器、Agent 生命周期管理、搜索 Provider、任务数据库或 CLI 工作流。

## 目录

| 目录 | 职责 |
|---|---|
| `.skills/` | 符合 Agent Skills 规范、可被不同 Agent 平台加载的研究方法与子技能 |
| `.scripts/` | 必要的辅助代码：Smart Function、Office/PDF 提取、视觉分析及其小型适配代码 |
| `docs/` | 方法规范、来源与证据质量说明、ADR |
| `original/` | 原始材料，只读 |
| `.data/` | 辅助脚本运行时产生的本地材料，默认 Git 忽略 |

仓库中的可执行代码统一放在 `.scripts/`，不设置 `src/` 或第二个脚本目录。

## Skills 的格式与执行边界

每个技能使用独立目录，入口文件固定为 `SKILL.md`，并在 YAML frontmatter 中声明与目录名一致的 `name` 和简洁的 `description`。目录名使用小写 kebab-case。不要使用 `index.md` 作为技能入口，也不要保留空技能目录。

主方法位于 `.skills/deep-research/SKILL.md`。各子技能按研究任务加载，例如研究规划、网页搜索、来源分类、来源批判、主张与证据映射、实体抽取、证据评价、定量分析和综合写作。

Skills 只描述研究方法、判断规则和输出要求，不绑定某个模型、Agent SDK 或工作流框架。调用方 Agent 负责执行研究、调用其可用工具、保存研究材料并组织报告。本仓库不在代码中重复实现一套研究编排流程。

## 辅助脚本

- `.scripts/smart_func.js`：Prompt + 文本/图像上下文的结构化模型调用；当前使用 Copilot SDK 适配器。
- `.scripts/extract-office.js`、`.scripts/extract-pdf.js`：文档提取入口，共用 `.scripts/lib/document-extraction.js`。
- `.scripts/analyze-visual.js`：图片或 PDF 页面视觉语义分析；PDF 页面通过 Poppler 渲染，不执行 OCR。
- `.scripts/providers/copilot.js`：Smart Function 使用的 Copilot SDK 适配代码，不承担研究任务编排。

这些脚本是可选工具，不是加载或使用 Skills 的前置条件。

## 证据质量

来源材料类型、发布者/作者、独立性、发布状态和局限应分别记录；主张的认知状态与证据关系也应单独记录。保留精确引文和来源定位。结构化检查可以验证 URL、引文和引用编号等形式约束，但不能单独证明语义蕴含。详见 [研究材料与证据质量](evidence-and-source-quality.md)。

## 原始材料

`original/` 是只读输入，不得修改、移动、重命名或删除。辅助脚本只能读取原始输入；输出写入独立目标或 `.data/`。
