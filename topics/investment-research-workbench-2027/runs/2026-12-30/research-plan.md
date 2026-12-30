# 研究计划：金融投资研究 Workbench 的 2027 形态选型

- 研究工作目录：`topics/investment-research-workbench-2027/`
- 运行：`2026-12-30`（`kind: research`，`scope_mode: new`）
- 研究基准日：2026-12-30
- 状态：计划完成，待 Gate 0/1 审查

## 1. 研究简报

### 核心问题

面向 2027 年的金融投资研究工作台，应以常规 Web 应用（React dashboard + Snowflake 大数据分析 + BFF + AI Agent 组件）为主形态（方案 A），还是以 AI Agent 为主形态（MCP Apps + mini apps，参考 Claude Code / 豆包工作，方案 B）？哪一种作为设计方案更合理，边界条件是什么？

### 决策用途

确定该 workbench 的 2027 目标架构与交互形态：主形态选择、Snowflake/BFF/AI Agent 组件职责边界、MCP Apps/mini app 的适用位置、分阶段演进路线与风险控制。

### 用户事实与 Agent 推断的区分

| 类别 | 内容 |
|---|---|
| 用户明确给出 | 两个备选方案的技术构成（React dashboard / Snowflake / BFF / Agent 组件；MCP Apps + mini app，参考 Claude Code、豆包工作）；要判断的是"2027 年作为设计方案哪个更合理" |
| Agent 推断（假设） | 目标用户为专业投研人员；需处理授权数据、财务数据与合规留痕；"2027 年"指系统上线服务生产的时间点 |
| 情景变量（未确认，可能改变结论适用性） | 机构类型（买方/卖方/资管）、所在法域、现有 Snowflake 使用深度与组织成熟度、团队前端/数据工程规模。这些不作为"非阻塞"处理：报告将逐项给出其如何改变 A/B 适用性的边界条件，并在交付时列为待确认问题 |

以上假设与情景变量不改变核心问题，但会作为结论的适用边界显式写出。

### 范围

- 纳入：方案 A/B 相关技术栈与生态（MCP Apps、OpenAI Apps SDK、A2UI、Snowflake Intelligence/Cortex、agentic BI）、投研工作流与合规约束、企业采用/失败/安全证据、2026–2027 趋势。
- 排除：具体标的估值建议、供应商合同报价、单个前端框架选型、通用聊天机器人评测。
- 时间边界：证据以 2025-01 至 2026-12-30 为主，2027 仅作为外推目标年。
- 地域：全球（美国、欧盟、中国）。

## 2. 研究问题与方向

| 问题 | 对应方向 |
|---|---|
| Q1 MCP Apps 与 Agent 原生形态 2026 年底的真实成熟度（规范、宿主、安全、限制）？ | `agent-native-maturity` |
| Q1b 用户提到的 Claude Code 与豆包工作，是否真的是 MCP Apps + mini app 形态的合格参照？需区分 MCP host、MCP Apps host、Agent workspace 三类角色，核实其实际支持 | `agent-native-maturity` |
| Q2 投研工作流哪些环节适合 Agent 会话，哪些必须确定性界面？ | `workflow-fit` |
| Q3 方案 A 的 React + Snowflake + BFF + Agent 组件实际能力与边界？ | `web-data-agent-stack` |
| Q4 企业采用/失败/安全/成本证据与 2027 趋势证据等级？ | `adoption-evidence` |
| Q5 2027 合理设计结论、边界条件与演进路线？ | 综合以上四方向 |

### 方向定义

| ID | 调查问题 | 资料策略 | 预期产出 |
|---|---|---|---|
| `agent-native-maturity` | MCP Apps 规范、宿主支持矩阵、iframe/UI 资源模型与安全边界；OpenAI Apps SDK 与 A2UI 的关系；Claude Code、豆包工作的实际角色（MCP host / MCP Apps host / Agent workspace）与支持程度 | 本地 `knowledgebase/` 已归档的 MCP Apps 文档、OpenAI plugins 文档、A2UI 规范；官方规范与发布；独立评测 | 能力/限制清单、宿主覆盖、安全模型、未解决问题 |
| `workflow-fit` | 投研流程（发现→阅读核对→比对→建模→写作→合规留痕）对交互形态的硬约束；现有投研平台（AlphaSense、Bloomberg、FactSet、LSEG、Hebbia、Rogo 等）的形态选择 | 已有研究 `topics/investment-research-deep-research`、监管文本、厂商公开材料、行业调查 | 工作流环节—形态匹配矩阵与硬约束 |
| `web-data-agent-stack` | Snowflake Intelligence/Cortex Agents、语义层、BFF 与嵌入式 Agent 组件的能力与限制 | Snowflake 官方文档/发布、独立案例 | 方案 A 能力清单、边界、成本与依赖 |
| `adoption-evidence` | Agent-first / agentic BI / 生成式 UI 的采用率、失败案例、安全事件、成本延迟；2027 预测的证据等级 | 行业调查、安全研究、权威媒体、失败复盘 | 采用与失败证据、风险清单、预测证据等级 |

### 假设与反面视角（Gate 1 要求）

- **H1（方案 A 更稳）**：投研 workbench 的核心资产是数据、权限、审计与可重复的确定性计算；Agent 只是入口之一。2027 年主流仍是 Web 应用 + 嵌入式 Agent。反面证据：若 Agent 宿主成为主要工作入口，A 的 dashboard 会退化为低频后台。
- **H2（方案 B 更合理）**：MCP Apps 让 Agent 宿主成为通用 UI 容器，mini app 可按需出现，减少自建前端与工作流编排；2027 年标准化与宿主覆盖足够。反面证据：宿主碎片化、iframe 安全与合规限制、复杂表格/建模交互不足。
- **H3（混合）**：A 作为 system of record 与确定性界面，B 作为交互/分发层（Agent 调用 Snowflake 与内部服务，以 MCP Apps 输出可交互卡片），两者共享同一数据与权限平面。需要检验：这是否只是折中话术，是否有具体边界条件与代价。
- **失败案例视角**：Agent-first 项目失败/回退（如生成式 UI 不可靠、审计不可复现、成本失控）；MCP 安全事件；监管对 AI 输出可解释与人工责任的要求。

## 3. 成功标准

1. 对 MCP Apps 的规范能力、宿主支持与限制有一手来源依据，厂商声明与独立证据区分。
2. 对方案 A/B 在投研场景的关键维度（交互效率、可追溯/审计、权限、开发与运维成本、生态成熟度、2027 可依赖度）有可追溯的比较。
3. 给出明确的 2027 设计建议、边界条件、分阶段路线与反证/失败情形。
4. 关键结论回到已保存原文核对，区分事实、来源陈述、计算与推断。

## 4. 交付物

- `runs/2026-12-30/report.md`
- `runs/2026-12-30/source-index.md`
- `runs/2026-12-30/analysis.md`
- `runs/2026-12-30/claim-evidence-matrix.md`
- `runs/2026-12-30/insight-map.md`
- `runs/2026-12-30/gate-reviews.md`
- `runs/2026-12-30/execution-log.md`

## 5. 范围确认

用户已明确提出核心问题与两个备选方案，并要求以 deep-research 方式分析；但用户未逐项确认本计划的方向拆分与边界。本轮按**执行假设**推进（不写成用户已确认或已授权），范围、方向与关键假设在交付时一并列出，供用户复核；若用户调整方向，按新证据重开受影响方向。该处理记入 decision-log。
