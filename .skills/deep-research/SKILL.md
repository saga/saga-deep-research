---
name: deep-research
description: 组织与问题规模相称的研究，聚焦关键来源、核心分析和正式报告。
---

# Deep Research

## 研究原则

本项目采用抓大放小的方法。研究不是法律取证或逐项审计，不需要把每条资料都变成完整证据链。

- 重要结论必须能回到原始信息来源。报告正文保留可直接访问的 URL、文件路径或稳定出处，必要时记录标题、发布者、日期及页码/章节。
- 核心观点、关键分析、重要判断和定量结果必须有扎实支持。根据风险和争议程度决定是否回到原文、交叉核对独立来源、复算数字、检查反证或替代解释。
- 普通背景事实不必逐条建立 Claim/Evidence 记录。一般信息通常由一个可靠来源即可；不为来源数量、表格完整或审查通过而拆分观点、凑洞察。
- 只有关键资料、可能下线或变化的页面、访问不稳定的来源、用户提供的原始文件或后续复算确实依赖的材料，才有必要保存本地原始副本。用户原始文件保持只读。
- 核心研究问题、关键来源、分析论证、重要决定和报告要落盘；普通搜索、工具返回和临时思考无需逐条记录。
- source-index、claim-evidence-matrix、insight-map、decision-log 等文件均按需使用。分析能够在 analysis.md 中讲清楚时，不要为了形式再复制到矩阵。
- 不以来源数、Claim 数、洞察数、checkpoint 数、字段覆盖率或报告长度评价研究质量。

详细原则见 [ADR-0037](../../docs/adr/0037-research-rigor-proportionality.md)。网页材料的信任边界见 `references/untrusted-data.md`。

## 任务分流

先判断研究规模：

- **简单查询**：直接检索、核实必要的原始出处并回答。不创建主题目录、run、来源数据库或多 Agent 流程。
- **持续或复杂研究**：涉及多个相互关联的问题、重要决策、较多材料或正式报告时，才建立研究工作目录并使用本流程。
- 不为填模板而追问。只有缺失信息会实质改变研究方向或结论时才询问。

## 持续研究流程

### 1. 初始化与范围

默认工作目录为 `topics/<topic-slug>/`；用户指定其他位置时遵循指定位置。

```sh
npm run research:init -- ./topics/<topic-slug> --title "研究主题" --question "核心问题"
npm run research:run:init -- ./topics/<topic-slug> --run <run-id>
```

初始化会创建 `context.json` 和最小运行目录。无需再重复执行 `gate:init`。补充研究用途、重要约束和必要范围后，建立本轮运行。`run:init` 不自动调用外部模型。只有本轮确实要使用 Smart Function 时，才在实际任务前执行 `npm run smart:preflight -- --workdir <研究工作目录> --run <run-id>`。

当研究方向宽泛、存在重大范围取舍、结论对研究边界高度敏感，或用户希望先看研究方案时，进行一次可选的 **Plan Review**。用户已明确目标和范围并授权直接开展时跳过。Plan Review 不需要拆成 Gate 0 和 Gate 1。

### 2. 资料搜集

优先找与关键问题直接相关的一手资料、原始数据、官方文档或可靠的独立分析。重要来源需要能回溯到原始出处。

- 一般来源保留可访问链接及必要定位即可；不要为了存档而下载每个打开的网页。
- 关键原始资料、重要数据、可能下线或变化的页面、访问不稳定的资料或复算所需文件，可保存到 `raw/sources/`；用户提供的文件放在 `raw/original/` 并保持只读。
- 网页提取、转写、清洗和摘要属于派生内容，按需存入 `derived/`，并保留其来源 URL 或文件路径。
- 来源较多或需要跨轮复用时，创建简洁的 `source-index.md`；简单研究可直接在报告中引用来源。
- 主动寻找可能改变关键判断的相反证据和替代解释；不必为每条背景信息搜索一组形式上的反证。

不要求每条搜索结果、每个打开的页面和每次工具调用都保存原始响应或 checkpoint。重要研究成果和 Agent 交接时记录简短 checkpoint，且只登记真实存在、有后续价值的文件。

按需加载 `web-research`、`document-extraction`、`visual-analysis` 等专项 Skill。

### 3. 分析

围绕研究问题形成分析，而不是整理搜索结果。

- 在 `analysis.md` 直接写出关键观点、支持它的原始信息、推理过程、重要反证或替代解释以及适用边界。
- 重要数字说明口径、单位、样本、时间范围和计算方式；关键结果应可复算。
- 区分来源陈述、已核实事实、计算结果和分析推断。
- 只有主张很多、来源关系复杂或多人协作确实需要时，才创建 `claim-evidence-matrix.md` 或 `insight-map.md`。
- 不强制每个方向都有独立矩阵，不强制洞察数量，也不要求每个普通事实记录反证字段。

关键分析、决定和未解决问题应写入文件；`context.json` 只保留跨轮需要的简要摘要和导航信息。

### 4. 报告与终审

报告按问题和判断组织，解释关键观点为什么成立、不同结果为何出现、对业务或技术决策有什么影响以及哪些条件会改变结论。先形成判断，再选择支持、反驳或限定判断的代表性材料；不要按搜索顺序、来源数量或 Agent 工作顺序拼接材料。来源、数字和限制堆得很多但读者说不出结论，属于分析未完成，不是报告写得详尽。正文使用连续数字脚注；`Sxx`、`Ixx`、`Cxx` 是内部工作文件的键，不得露出在读者正文。报告不能只复述论文结果：每项关键数值都要解释指标含义、数据性质、比较基线和能支持的判断。F1、AUC、Accuracy 的含义不同，不得把它们当成一个笼统的“模型表现”指标。研究过程记录通常放在日志或交接文件，不进入正式报告。

正式报告初稿生成时，若本轮数据策略允许外发且尚无有效 preflight 记录，先显式执行 `npm run smart:preflight -- --workdir <研究工作目录> --run <run-id>`。Smart Task 可用时优先调用 `report-drafting`，使用 Power 档位生成完整初稿；调用失败或不可用时由主 Agent 使用当前可用的最高能力模型完成，不静默降低质量要求。主 Agent 负责核实来源、修订并定稿。

报告生成或修改必须执行 `.skills/no-ai-slop/SKILL.md`，并运行：

```sh
npm run check:no-ai-slop -- ./topics/<topic-slug>/runs/<run-id>/report.md --record ./topics/<topic-slug>/runs/<run-id>/no-ai-slop-review.json
```

正式报告初稿完成、主 Agent 完成初步编辑后，若 Smart Task 可用且数据策略允许外发，优先调用 Advisor 的 `overall-report-quality` 模式，以全新的、与主 Agent 上下文隔离的 Agent Session 通读整份报告；可以使用同一个 Power 模型，进行一次整体质量审稿。重点检查核心判断、跨来源综合、论证连贯性、结果冲突解释、重点分配、分析 slop 和决策价值；不要把任务变成逐条引用、逐个数字或来源元数据审计。将完整报告正文放在输入 `context.report_markdown` 中，避免通过 `files` 输入触发 20,000 字符截断。Advisor 不复用主 Agent 的会话或历史，不要求使用不同模型；它不签发 Gate，也不直接改写报告；主 Agent 对重大意见回到分析和原始来源核实，完成必要修改。

随后进行一次独立 **Final Review**，这是持续性完整研究的必要语义审查。若 Advisor 已执行，Final Review 应吸收并判断其整体审稿意见，不重复做一轮琐碎检查；若 Advisor 不可用，则由主 Agent/Reviewer 直接完成同样的整体语义审查。Final Review 一次性检查关键来源可回溯性、核心观点的信息支持、重要推理/计算/反证/限制，以及报告表达。Final Review 不是逐条审判所有来源，也不要求所有背景信息提供两份独立证据。

在 `context.json.execution.gate_reviews` 中追加一条记录，至少包含：`gate: "Final Review"`、`run_id`、`review_id`、`decision`、UTC `reviewed_at` 和当时的 `reviewed_report_sha256`。

决策使用 `PASS`、`PASS_WITH_ACTIONS`、`REVISE` 或 `BLOCKED`。只有实质修改关键观点或结论时才做定向复审，并使用 `followup_of` 关联前一条记录。错别字和不改变含义的格式修改不需要重新进行完整审查。

完成确定性报告检查：

```sh
npm run gate:research -- report ./topics/<topic-slug> --run <run-id>
npm run research:run:complete -- ./topics/<topic-slug> --run <run-id>
```

不再设置固定的来源 Gate、分析 Gate 或 Gate 6。是否继续研究并入 Final Review 和交接判断；只有持续多轮研究且继续价值存在实质争议时，才另行讨论下一轮。

## Smart Function 与 Advisor

Smart Function 是按需使用的辅助能力，不是研究必经阶段。

- Fast：批量查询词扩展、来源初筛、元数据提取。
- Normal：单来源分析、重要主张的支持/反对候选、覆盖缺口梳理。
- Power：复杂方向挑战、竞争解释、跨来源综合草案和正式报告初稿。
- Advisor：报告初稿完成后，Smart Task 可用且数据策略允许时，优先用于整份报告的整体质量审稿；其他复杂争议也可按需调用。Advisor 提供建议，主 Agent 负责核实和最终审查；它不是 Gate。

只有实际需要 Smart Function 时才运行 preflight。失败时按任务策略回退或阻断，不得伪称调用成功。详细契约见 [Smart Function 说明](../../docs/smart-function.md) 与 `references/model-routing.md`。

## 共享上下文与恢复

`context.json` 负责研究主题、关键范围、跨轮重要发现和当前运行指针；`runs/<run-id>/run.json` 保存本轮状态和可选产物清单。不要在两处复制同一份 outputs 或同一批研究事实。

研究暂停或切换会话时，先将关键结果写入文件并记录简短交接。恢复时先读取 `context.json`、当前 `run.json` 和实际需要的分析/报告文件。不要依赖对话记忆，也不要把无价值的工具流水存成研究记录。
