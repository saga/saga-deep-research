# 模型分层与任务路由

本文件定义宿主 Agent 与 Smart Function 的模型档位分工。档位表示任务所需能力，不绑定某个供应商；启动检测确认客户端可用后，再映射到当前配置的模型。

## 选择原则

按任务复杂度、歧义、不确定性、错误影响和可逆性选择模型。优先使用满足验收标准的最低档位。Power 不能替代原始来源核验、人工决定或独立 Gate。

| 档位 | 适用特征 | 典型任务 |
|---|---|---|
| **Fast / Flash** | 目标明确、步骤有限、重复量大、错误容易检测和纠正 | 查询词扩展、来源初筛、元数据抽取、结构化提取、批量短摘要 |
| **Normal** | 需要多步理解和判断，但问题、证据与输出要求明确 | 单来源分析、Claim-Evidence 初筛、覆盖缺口分析、普通资料比较 |
| **Power / Powerful** | 高歧义、高不确定性、多方向综合、创新探索、重大证据冲突或高影响决策 | 研究问题挑战、方向扩展、跨来源综合、复杂证据分析、正式报告 Advisor |

## 各阶段的默认模型分配

| 研究任务 | 默认档位 | Smart Function 的工作 | 主 Agent 的工作 |
|---|---|---|---|
| 搜索词扩展、来源初筛、元数据提取 | Fast | 批量分类、字段提取和候选整理 | 定义口径、抽查原文、判断关键来源 |
| 结构化提取 | Fast | 按 Schema 输出字段 | 校验字段含义和原始位置 |
| 单来源分析、证据关系初筛 | Normal | 提出解释、支持/反驳候选和缺口候选 | 回到原文判断证据是否成立 |
| 研究问题挑战、方向扩展 | Power | 独立提出遗漏、反方观点和替代路径 | 决定是否调整研究范围与计划 |
| 跨来源综合 | Power | 提供独立综合草案和反证候选 | 负责证据裁决、洞察和最终结论 |
| 正式报告 Advisor | Power | 独立审阅报告并输出结构化 findings | 核实问题、决定修订和记录取舍 |
| Gate 0–5（Gate 6 条件启用） | Power 级独立语义审查 | 可提供挑战意见，但不是 Gate 决定 | Gate Agent 必须独立检查原始证据并签发决定 |

Smart Function 是主 Agent 调用的受限子任务执行器，不负责整个研究生命周期。它的输入、输出、模型档位和调用结果均需落盘；不把一份长任务交给子模型后就把结果当成事实。

## 启动检测与 Provider 选择

持续性研究的 `research:run:init` CLI 会在创建本轮 run.json 后自动执行 preflight；正常流程不要再手动重复调用 `smart:preflight`。只有需要刷新过期记录或排障时才单独执行。`local-only` 运行必须在 `run:init` 上追加 `--local-only`。

- 检测只发送固定短提示和固定 JSON 输出要求，不发送主题、研究文件、来源或用户材料。它通过实际模型请求验证 SDK 能否启动、账号登录、模型请求和响应解析，而不只检查 npm 包是否安装。
- 默认先检测 CodeBuddy CLI / WorkBuddy Agent SDK，再检测 Microsoft Copilot SDK；可通过 `SMART_FUNC_PROVIDER_ORDER` 调整顺序，通过 `SMART_FUNC_PROVIDER` 指定首选客户端。
- 首选客户端失败时，在 `SMART_FUNC_PROVIDER_FALLBACK=true` 的情况下尝试另一个客户端。每次尝试及失败原因写入记录；不会假称不可用的客户端可用。
- 成功后，将选择结果写入用户目录 `~/.saga-deep-research/smart-function-profile.json`，并写入本轮 `runs/<run-id>/smart-function-preflight.json`、`run.json.outputs` 和 `execution-events.jsonl`。默认有效期六小时；过期后 `run:init` 会重新检测。
- 当前研究使用 `local-only` 时，执行 `--local-only`。该选项不调用外部模型，也不会覆盖用户目录中的全局检测记录。
- 两个客户端均不可用时，Smart Function 记为 unavailable；主 Agent 继续按原流程执行，不会因为辅助模型不可用而阻断普通研究。只有用户明确要求某子任务必须走 Smart Function（required）时才阻断该子任务。

启动检测验证的是当前客户端在检测时间点可完成一次请求，不保证后续每个模型、额度或请求都可用。真实任务仍需记录其调用成败；WorkBuddy 模型链若发生内部回退，不能将请求模型冒充成实际模型。

## Smart Function 任务档位

任务没有显式指定档位时，按 task_type 使用以下默认分配：

- Fast：`search-query-expansion`、`source-screening`、`metadata-extraction`、`structured-extraction`。
- Normal：`source-analysis`、`claim-evidence-triage`、`coverage-triage`。
- Power：`research-question-challenge`、`research-direction-expansion`、`cross-source-synthesis`、`report-advisor`。

任务可显式覆盖 tier / model，但输出记录必须同时保存所选 provider、请求档位、请求模型、候选模型和路由来源。WorkBuddy 使用其 Provider 支持的档位模型链；Copilot 使用 `COPILOT_FAST_MODEL`、`COPILOT_NORMAL_MODEL`、`COPILOT_POWER_MODEL`，未配置分档模型时才使用 `COPILOT_MODEL`。

Smart Function 调用必须带明确的 `execution_policy`、`data_policy` 和 JSON 输出契约。所有结果先作为模型建议处理，不直接作为已核实事实。数据为 `local-only` 时不探测、不调用、不自动回退到其他远程模型。

## 研究设计 Advisor

Research Design Advisor 是可选的 Power 第二意见；只有在 `plan` checkpoint 显式添加 `--advisor-policy preferred` 时，对已落盘的研究计划和简报执行发散—收敛审查。普通研究默认由主流程和 Gate 0/1 完成设计审查，不为每轮增加额外调用。

- 发散：检查遗漏方向、替代假设、反例、失败案例和适用边界。
- 收敛：区分核心/支持/探索/暂缓方向，识别重叠，明确证据策略、成功标准和停止条件。
- Advisor 不改变用户确认范围、不执行研究、不修改计划、不签发 Gate。Creator 逐项核实 findings 后决定是否修改；计划修改后重新执行 plan checkpoint。
- 默认每轮最多三次 Power 调用（`RESEARCH_ADVISOR_MAX_CALLS_PER_RUN` 可配置为 1–10）；相同计划与设计上下文会复用完成结果。
- Research Design Advisor 优先使用 `RESEARCH_ADVISOR_*` 配置，未设置时兼容复用 `REPORT_ADVISOR_*` 的模型配对与 Power 参数。数据策略缺失或 `local-only` 时不外发。
## 正式报告 Advisor

Report Advisor 是可选的 Power 第二意见；只有在 `report` checkpoint 显式添加 `--advisor-policy preferred` 时才触发。启用时使用启动检测选择的 Smart Function 客户端，并必须指定与 Creator 实际 Worker 不同的模型（同一 Provider 时必须是不同模型）。宿主需提供真实的 `REPORT_ADVISOR_WORKER_PROVIDER` 和 `REPORT_ADVISOR_WORKER_MODEL`；不允许使用 `auto` 或猜测当前模型。启用时还必须配置 `REPORT_ADVISOR_DATA_POLICY`；未配置或为 local-only 时不发送材料。

Advisor 只返回带位置和依据的 findings，不改报告、不调用业务工具、不签发 Gate。Creator 必须将 findings 逐项处置到 `report-advisor-disposition.json`，记录 accepted/rejected、理由和时间；报告修改后重新执行 no-ai-slop、引用和结构检查，再次 report checkpoint，Advisor 自动审阅新 SHA，最后交独立 Gate 5。Gate 会校验调用事件、报告哈希、模型档位和处置记录。

## 动态升级条件

遇到以下情况时，从 Fast 升级 Normal，或从 Normal 升级 Power：

- 任务目标、术语或评价口径有歧义；
- 重要结论只有单一来源，或资料之间存在实质冲突；
- 新证据推翻核心假设，研究方向或范围需要改变；
- 需要跨多个研究方向推理或权衡替代解释；
- 结论将影响重大技术、业务、合规或投资决策；
- Gate 指出 Blocker/Major，或 Creator 与 Gate 对重要结论存在无法通过原文解决的分歧。

低档位结果稳定通过抽查和 Gate 后，可在同类任务中继续使用；模型、版本、数据范围或提示词发生重大变化时重新抽样校准。

## 成本与质量校准

新研究类型首次执行时，可用 Power 建立质量基线，再抽取相同任务与 Normal/Fast 结果比较。档位下放必须由验收结果支持。关注每个通过审核的有效研究产物成本，而不是单次调用价格。

对高影响任务，优先增加独立来源和独立审查，而不是单纯提高生成模型档位。
