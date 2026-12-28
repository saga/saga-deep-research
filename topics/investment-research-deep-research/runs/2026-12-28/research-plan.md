# 研究计划（重跑）：投研 Deep Research 系统设计

- 运行 ID：`2026-12-28`
- 研究基准日：2026-12-28
- 主题：金融服务投资研究场景下的 Deep Research 系统设计（以 AlphaSense 为参照）
- 状态：research_design 完成，待 Gate 0/1

## 1. 研究简报

### 核心问题

面向买方/卖方投资研究，如何设计一套可落地的 Deep Research 系统？AlphaSense 的产品与数据机制提供了哪些可借鉴设计，哪些不能照搬？

### 研究用途

用于设计金融投研场景的 Deep Research 产品/能力方案：确定核心模块、数据层与证据层设计、人机协作边界、评估口径与合规约束。

### 范围

- 纳入：AlphaSense 官方公开的产品、数据、AI/Deep Research 功能与合规说明；买方/卖方投研工作流与信息需求；投研 Deep Research 的检索、证据、推理与输出架构；美国/欧盟金融 AI 监管（中国仅作对比注记）；金融领域检索/问答评估基准与竞品参照。
- 排除：具体投资标的估值结论或投资建议；专有数据采购报价与内部系统实现细节；通用网页搜索型 Deep Research 产品评测全景。
- 时间：2023-01-01 至 2026-12-28（as_of 2026-12-28）。
- 地域：美国、欧盟、中国（仅对比注记）。
- 定义：
  - Deep Research：以多步检索、阅读、交叉核对与综合为特征，产出带来源依据的研究结论的 Agent 能力，不等同于单次 RAG 问答。
  - 投资研究：为投资决策提供事实、分析与判断依据的研究活动，包括公司/行业研究、事件跟踪、尽职调查与投委会材料准备。

### 用户约束

- 本次为完整重跑；执行中发现的问题写入仓库根目录分析文件。
- 以下约束继承自既有 `context.json`，并非本轮用户重新陈述：重要结论正文就近引用来源，保留标题、URL 与日期；区分厂商陈述与独立验证；不把搜索摘要当原文引用；不提供具体证券投资建议；不写版本演进式阶段规划；模型按任务复杂度分配。
- 宿主不支持多模型脚本调用时如实记录限制。

### 待检验假设与反面视角

- H1（主假设）：投研 Deep Research 的差异化主要来自授权内容、证据层与合规工作流，而非通用模型能力。
- H2（替代解释）：对中小机构，采购 AlphaSense 类一体化平台可能比自建证据层更经济；自建未必是最优解。
- H3（反面假设）：通用 Deep Research + 权限过滤/引文后处理可能已足够满足部分投研场景；若成立，专用系统设计的必要性下降。
- 反面证据/失败案例：通用网页型 Deep Research 的引文与权限失败；厂商自报准确率缺乏独立复测；监管对 AI washing 与第三方嵌入工具的约束。

## 2. 研究问题与方向

### 核心问题

1. AlphaSense 当前实际提供哪些数据、检索与 AI 能力？官方陈述与独立证据如何区分？
2. 投资研究工作流对 Deep Research 提出了哪些硬约束（可追溯、时效、权限、合规、人机边界）？
3. 面向投研的 Deep Research 系统在数据层、检索层、证据层、推理层、输出层应如何设计？
4. 如何评估系统质量与合规风险，落地时有哪些关键取舍？

### 问题与方向映射

- 问题 1（AlphaSense 能力与证据边界）→ `alphasense`。
- 问题 2（投研工作流与硬约束）→ `workflow-regulation`。
- 问题 3（系统架构设计）→ `architecture-evaluation`。
- 问题 4（评估、合规风险与落地取舍）→ `architecture-evaluation`（评估/取舍）+ `workflow-regulation`（合规）+ `alphasense`（采购与自建对比）。

### 方向

| ID | 方向 | 调查问题 | 来源策略 | 预期产出 |
|---|---|---|---|---|
| alphasense | AlphaSense 产品与数据机制 | 产品架构、数据源、Deep Research/SuperAnalyst、权限与合规机制 | 官方产品/帮助/安全/新闻稿；独立评测 | 能力清单、授权与权限机制、厂商陈述与独立证据边界 |
| workflow-regulation | 投研工作流与监管约束 | 买方/卖方流程、痛点；SEC/FINRA/美联储、MiFID II、EU AI Act | 监管原文、行业调查、机构公开实践 | 监管条款定位与设计约束映射 |
| architecture-evaluation | 系统架构、评估与竞品参照 | 文档解析、授权前置检索、引文锚定、Deep Research 架构、评估基准；BloombergGPT/Kensho/Hebbia/Perplexity 等相邻方案的定位差异；成本、时延与数据授权取舍 | 论文/ACL/arXiv、官方工程博客、独立基准、竞品官方材料 | 分层架构依据、指标清单、失败模式与缓解、竞品差异与落地取舍 |

### 探索线索

- SR 26-2 对非银行投顾/券商的直接适用性（暂存；需正式法律判断时重开）。
- AlphaSense 98% 引文准确率的独立复测与审计日志留存期限（暂存；采购尽调时重开）。
- 中文投研语料公开基准与专门监管要求（暂存；目标市场切换时重开）。
- 跨领域类比：医疗、法律等高合规文档行业的授权前置检索与审计留痕机制（暂存；主线出现“通用 RAG 是否足够”的争议时重开）。

## 3. 成功标准

- AlphaSense 关键能力有官方一手来源；厂商自述不作独立验证。
- 监管结论有官方文本或明确条款定位。
- 设计方案逐项对应投研需求与证据约束，含可检查指标。
- 明确区分已核实事实、来源陈述、计算结果、推断、争议与未知。
- 重跑产物与既有产物差异可追溯；执行问题在根目录分析文件中登记。

## 4. 交付物

- `topics/investment-research-deep-research/runs/2026-12-28/research-plan.md`（本文件）
- `topics/investment-research-deep-research/runs/2026-12-28/source-index.md`
- `topics/investment-research-deep-research/runs/2026-12-28/analysis.md`
- `topics/investment-research-deep-research/runs/2026-12-28/report.md`
- `topics/investment-research-deep-research/runs/2026-12-28/gate-reviews.md`
- `topics/investment-research-deep-research/runs/2026-12-28/execution-log.md`
- 根目录 `investment-research-deep-research-rerun-analysis.md`
- 增量更新 `topics/investment-research-deep-research/context.json`

## 5. 执行与路由记录

- `scope_confirmation`：按既有范围执行默认沿用规则，不将其记作用户重新确认。执行记录 `scope_mode: reuse_existing`；理由是用户要求对已完成主题完整重跑，且本轮未改变核心问题、时间/地域范围、纳入排除条件或交付目标。若任何一项需要改变，必须先重新确认。
- 既有产物处理：不覆盖 `topics/investment-research-deep-research/` 根下的上一轮报告/索引；本轮写入 `runs/2026-12-28/`，并更新 `context.json` 指向最新运行。理由：保留上一轮基线，便于对比与审计；本轮重跑建立独立运行目录并由 context.json.execution.active_run_id 指向；后续遵循 ADR-0022。
- 模型档位：按 `references/model-routing.md` 以任务复杂度分配 Flash/Normal/Power；当前宿主无法实际调用不同模型，所有任务由当前会话模型执行，Gate 使用独立 Agent 上下文但底层模型相同，独立性有限。
- Gate 计划：Gate 0（研究简报）与 Gate 1（研究方向/范围）可以同次调用，但分别决策；Gate 2（资料搜集）与 Gate 3（来源索引）可以同次调用，但分别决策；之后依次执行 Gate 4、Gate 5、Gate 6。所有决策分别写入 context.json.execution.gate_reviews。
