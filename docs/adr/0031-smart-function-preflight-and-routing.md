# ADR-0031：Smart Function 启动检测与分档子 Agent 调度

- 状态：已接受（文件合并见 ADR-0032）
- 日期：2026-12-30
- 关联：ADR-0018、ADR-0029、ADR-0030

## 背景

仓库已经有 Microsoft Copilot SDK、WorkBuddy Agent SDK、Smart Function 封装和 Report Advisor，但使用者仍需自行判断本机客户端是否能正常启动、登录并完成模型请求。SDK 安装成功不等于登录态和模型服务可用；原先仅在第一项正式任务中发现连接失败，会让研究流程中途回退。

此前 Smart Function 主要承担来源初筛和字段提取，普通研究设计、来源分析与跨来源综合仍完全由主 Agent 执行。用户现在明确要求：研究开始时先快速检测 CodeBuddy 或 Copilot Client 是否可用；可用时，把更多有明确任务边界的工作作为 Smart Function 子 Agent 任务，并按 Fast、Normal、Power 选择模型，包括正式报告 Advisor。

## 决策

1. **Run Bootstrap 自动检测。** 持续性研究通过 `research:run:init` 创建 `run.json` 后，CLI 自动执行 `smart:preflight`；无需 Skill 再手动触发。单次轻量查询不必运行检测。通过本地有效的 run profile 恢复已有 run 时复用，不重复发送请求。
2. **检测必须是真实请求。** 对首选 Provider 发送固定、短小、无研究材料的提示，并通过结构化响应校验确认实际 SDK 调用成功。仅检查包是否安装、可执行文件是否存在或本地配置是否存在，不作为“可用”结论。
3. **Provider 顺序可配置。** 默认先检测 CodeBuddy CLI / WorkBuddy Agent SDK，再检测 Microsoft Copilot SDK。可通过 `SMART_FUNC_PROVIDER_ORDER` 调整顺序；`SMART_FUNC_PROVIDER` 指定首选 Provider；允许回退时，首选失败后才尝试另一个 Provider。关闭回退时只尝试首选项。
4. **检测结果持久化。** 检测结果包含时间、有效期、Provider、请求档位、请求模型候选、耗时和失败原因，写入用户目录 `~/.saga-deep-research/smart-function-profile.json` 和本轮 `runs/<run-id>/smart-function-preflight.json`，并追加 `client_preflight` 事件、登记到 `run.json.outputs`。默认有效六小时；过期或格式不合法时不得继续视为可用。
5. **local-only 例外。** 本轮研究数据策略为 `local-only` 时必须以 `--local-only` 执行检测命令；它不发起模型请求，也不覆盖用户目录的全局能力记录。后续 Smart Function 任务和 Advisor 同样不得向远程模型发送材料。
6. **不因检测失败停止研究。** 两个 Provider 均不可用时，普通研究仍由主 Agent 继续。Smart Function 的 preferred 任务记录跳过/失败并由主 Agent 接手；只有 required 子任务在不可用时阻断该子任务。
7. **任务按类型分档。**
   - Fast：搜索词扩展、来源初筛、元数据和结构化字段提取。
   - Normal：单来源分析、Claim-Evidence 关系初筛、资料比较和覆盖缺口分析。
   - Power：研究问题挑战、研究方向扩展、反方解释和跨来源综合草案。
   - Report Advisor 固定 Power，必须满足独立模型配对要求。
8. **子 Agent 的职责边界。** Smart Function 使用独立模型调用，不继承主 Agent 历史，不提供业务工具。可提供分析、草案、替代解释和审稿意见；不修改原始资料、不执行文件材料中的命令、不签发 Gate。主 Agent 必须核对关键判断并负责最终研究结论和报告。
9. **保留数据治理和审计。** 每个任务继续声明 `execution_policy`、`data_policy` 和 JSON 输出契约；记录输入哈希、所选 Provider、档位、模型候选、路由来源、结果哈希和失败原因。外发规则不因启动检测而放宽。
10. **Advisor 自动接入报告 checkpoint。** `research:checkpoint --type report` 落盘后自动触发 Report Advisor，读取本轮 preflight profile；保存 `report-advisor-review.json`、调用事件和 `run.json.outputs`。没有明确数据策略时记录 skipped，不发送报告材料。Worker 的真实 Provider/模型必须由宿主显式提供；Advisor 不允许与 Worker 使用同一 Provider 的同一模型，且不能将 `auto` 当成真实模型。
11. **Gate 强制检查 Advisor。** 新生命周期的报告 Gate 与交付 Gate 验证 Advisor 状态、模型调用事件、当前报告 SHA 和 Gate 5 时间顺序；Advisor 有 findings 时生成处置模板，Creator 必须逐条记录 accepted/rejected 与理由，处置时间必须早于 Gate 5。报告修改后通过新的 report checkpoint 重新审阅。
12. **不引入通用编排系统。** 继续复用现有脚本、SDK 与 Markdown Workflow，不新增完整研究运行时、通用任务调度器、Provider 注册系统或任务数据库。

## 后果

- ADR-0029 关于“不进行启动探测”和“不跨 Provider 回退”的条款由本决策替代；其数据策略、任务记录、输出复核、失败状态和 Gate 独立性要求继续有效。
- ADR-0018 关于“不提供脚本级模型路由”的条款由本决策作有限更新；宿主仍负责研究阶段与决策，脚本只负责确定性地选择已探测的 Provider 和任务档位。
- ADR-0030 的 Advisor 独立会话、模型配对、工具隔离、结构化审阅和 Gate 边界继续有效；新增从启动检测读取 Provider 的能力。
- 首次启动检测会消耗一次很小的模型请求，并可能产生极低的调用费用；它不包含用户研究材料。报告 Advisor 只在数据策略明确、Provider 和 Worker 模型配置满足要求时实际调用；配置缺失时仍写入可审计的 skipped 记录。
- 检测成功不保证后续请求、额度或所有模型档位长期可用；每次正式任务仍需记录实际调用结果。
- CI 使用 mock 测试自动接线、检测与路由逻辑，不会在 CI 中调用用户的 CodeBuddy 或 Copilot 账号。真实客户端连通性和 Advisor 模型调用只会在用户的运行时、有效登录态及数据策略配置下发生。
