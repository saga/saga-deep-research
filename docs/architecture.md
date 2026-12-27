# 系统架构

## Workflow 与 Agent 的职责边界

Workflow 是任务状态和执行过程的唯一事实来源。模型只负责研究判断和语言处理。

| 职责 | 负责模块 |
|---|---|
| 任务生命周期、检查点和恢复 | ResearchEngine + ResearchStore |
| 迭代、查询、来源和时间预算 | ResearchEngine |
| 受限并行搜索 | ResearchEngine |
| 研究规划和证据分析 | 按技能指令工作的模型供应商 |
| 搜索和网页提取 | WebResearchProvider |
| Office / PDF 文件提取 | `officeparser` + `scripts/extract-*.js` |
| 来源/证据溯源 | Task JSON 和持久化产物 |
| 实体及关系抽取/消歧 | entity_extraction 技能 + 现有模型 Provider + 确定性校验 |
| 最终综合写作 | 按技能指令工作的模型供应商 |

## 研究方法与确定性校验

主方法位于 `.skills/deep_research/index.md`。规划、证据分析和综合写作阶段会加载相应子技能；证据分析同时加载实体抽取技能，并将实际使用的技能文本保存到任务产物目录。技能是普通 Markdown，不依赖特定 Agent 框架。默认使用单个 Agent 会话；独立研究分支或专业复核时才考虑单独启动子 Agent。

Node.js 代码负责校验计划结构、去重查询、验证每条证据是否指向已提供的来源、验证引文是否为来源文本的精确子串，以及检查报告引用编号是否超出来源列表。无效发现会作为拒绝记录保存在校验产物中，不会被静默接受。算术、日期、单位、哈希、URL 处理、预算和工作流状态也应由代码计算。只有科学计算或数据处理生态能带来实质收益时才使用 Python。

## 实体抽取

证据分析阶段按 entity_extraction 技能抽取核心实体、实体提及和关系，并在同一分析中进行跨来源名称消歧。每个提及和关系都必须保留来源 URL 与精确引文；JavaScript 校验来源存在性、实体端点和引文匹配。实体图作为任务派生产物保存，不能替代来源证据，也不代表独立事实核验。

## 文档解析

使用单一依赖 `officeparser` 解析 Office / OpenDocument 和 PDF，避免重复引入 PDF 解析引擎：

- `scripts/extract-office.js`：DOCX、PPTX、XLSX、ODT、ODP、ODS、ODG、RTF。
- `scripts/extract-pdf.js`：PDF 文本和结构提取，可显式启用 OCR。
- `scripts/lib/document-extraction.js`：共享参数处理、解析、格式转换和输出逻辑。

脚本支持 Markdown、纯文本和 JSON AST。PDF 的 JSON AST 用于保留页面节点/几何信息；纯文本或 Markdown 不保证保留原始分页布局。扫描件可尝试 OCR，但 OCR 结果必须人工对照页面核验。脚本只读取原始输入，输出文件不得覆盖输入文件。研究流程应先持久化原始文件，再把提取结果写入任务目录。

## 研究循环

1. 制定少量研究问题和搜索查询。
2. 按并发上限分组搜索。
3. 保存原始搜索响应和来源元数据。
4. 下载/读取来源，并在提取或转换之前保存原始响应。
5. 随流程推进，保存提取文本、计划、证据分析、缺口和报告草稿。
6. 根据未解决的缺口和矛盾重新规划。
7. 覆盖充分或达到硬性预算时停止。
8. 使用来源引用综合生成报告。

研究循环有意保持为单 Agent。并行仅用于相互独立的搜索/读取操作。只有真实工作负载证明协调多个 Worker Agent 能改善覆盖率或延迟后，才引入此类机制。

## 持久化与恢复

每个研究任务都有仓库内产物目录，默认位于 `.data/research/<research-id>/`，包含 `task.json`、`manifest.json`，以及分类目录：`search/`、`sources/`、`extracted/`、`planning/`、`analysis/`、`skills/`、`validation/` 和 `reports/`。任务记录和持久化文件保留检索到的原始材料、元数据、提取文本、中间分析、证据和报告版本。解析或转换前先保存原始响应；最终报告不能替代来源证据。产物必须保留供后续重新分析，不能只存在内存中或操作系统临时目录中。

每轮迭代后以及状态转换时保存检查点。失败或取消的任务仍保留已收集的来源和证据；恢复时从已保存的任务数据继续。如果原子替换需要暂存文件，应在同一任务目录内暂存。凭据和 SDK 会话对象不得保存。原始捕获内容必须排除或脱敏凭据、Cookie、授权头和其他秘密。

## 证据与引用规则

每条提取结果都包含主张、来源 URL、精确支持段落和置信标签，并关联到已保存的原始来源及提取文本。报告按来源顺序使用 [S1]、[S2] 等编号引用。只有当引用来源确实支持对应主张时，引用才有意义。缺口和矛盾必须保留在任务记录中。

## 限制

默认值保持保守：最多四轮研究迭代、十二个搜索查询、二十个来源、三个并发搜索。这些是运行保护边界，不代表每个任务都必须用满预算。

## 架构决策记录

- [ADR-0001：Workflow 负责编排，Agent 负责研究推理](adr/0001-workflow-agent-boundary.md)
- [ADR-0002：在隔离且限制工具的运行时中使用 Microsoft Copilot SDK v2](adr/0002-copilot-sdk-v2-runtime.md)
- [ADR-0003：以 JSON 持久化可恢复任务和证据溯源记录](adr/0003-task-checkpoint-and-evidence-records.md)
- [ADR-0004：研究循环默认单 Agent，仅对 I/O 操作并行](adr/0004-single-agent-bounded-parallelism.md)
- [ADR-0005：原始材料不可变，并保持架构简洁](adr/0005-immutable-original-and-minimal-design.md)
- [ADR-0006：在仓库内保留原始研究输入和中间产物](adr/0006-durable-raw-evidence-and-intermediates.md)
- [ADR-0007：与模型供应商无关的深度研究方法及代码优先校验](adr/0007-provider-neutral-code-first-method.md)
- [ADR-0008：分离来源材料、主张和证据评价](adr/0008-source-claim-evidence-separation.md)
- [ADR-0009：使用 officeparser 统一提取 Office 文档和 PDF](adr/0009-office-and-pdf-document-extraction.md)

## 运维校验

合并前运行 `npm run verify`。该命令运行单元测试、检查运行时代码/脚本是否使用操作系统临时目录，并验证每个已保存任务清单中的产物 SHA-256 和字节数。研究运行后可单独执行 `npm run verify:artifacts` 审计磁盘上的产物存储。

## 来源、主张与证据的区别

研究材料不使用统一可信度分数。Source 记录材料类型及发布者/溯源信息；Claim 记录主张的认知状态；Evidence 将来源中的精确段落关联到主张，并标记支持、反驳、限定或仅背景的关系；Assessment 记录针对具体主张的局限和复核状态。工作流在证据分析阶段分类来源，并将评价保存在任务来源记录中。缺失分类标记为 `unknown`。详见[研究材料与证据质量](evidence-and-source-quality.md)及 [ADR-0008](adr/0008-source-claim-evidence-separation.md)。

JavaScript 校验分类/状态/关系枚举、来源 URL 关联和精确引文。这些检查只能保证结构可追溯，不能证明语义蕴含。重要或存在争议的主张仍需独立佐证或人工复核。
