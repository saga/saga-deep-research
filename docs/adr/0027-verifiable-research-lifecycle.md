# ADR-0027：研究生命周期的可验证账本与阶段边界

- 状态：已采纳
- 日期：2026-12-30
- 相关实现：`.scripts/research-workdir.js`、`.scripts/check-topic-consistency.js`、`.scripts/check-no-ai-slop.js`
- 相关规范：`.skills/deep-research/SKILL.md`、`.skills/research-gate/SKILL.md`、`.skills/deep-research/references/research-artifacts.md`

## 背景

此前的仓库级检查主要验证研究目录初始化结构，无法证明运行清单、共享上下文、研究日志、Gate 决策和实际文件之间保持一致。阶段 Gate 也存在几个缺口：

- 关键工作可以只存在于模型上下文中，checkpoint 只记录摘要而没有可验证的文件路径。
- 阶段检查存在顺序盲区，个别阶段会在前置产物尚未落盘时接受 Gate 记录。
- `check:topic` 默认要求报告文件，不能准确表达报告生成前的分析阶段。
- 新运行可以只用 `eval_passed: true` 表示完成语义自检，审查过程和依据无法复核。
- `context.json`、`run.json` 和 handoff 对同一轮运行可能给出不同状态。

这意味着 CI 通过只能说明部分结构有效，不能证明研究过程真实完成。

## 决策

### 1. 新运行采用显式生命周期契约

新建的 `run.json` 写入 `lifecycle_contract: "2.0.0"`。新契约对 checkpoint、阶段文件、Gate 时间、运行状态和最终交付执行严格检查。

第一次 checkpoint 将运行状态从 `planned` 转为 `in_progress`；每次 checkpoint 同步更新 `run.json`、`context.json.execution.runs[]` 和 handoff 中当前运行的 ID/状态。

### 2. 重要 checkpoint 必须指向已落盘文件

`plan`、`search`、`source`、`analysis`、`calculation`、`decision`、`scope`、`gate`、`report` 和 `handoff` checkpoint 必须登记至少一个研究工作目录内已存在的文件。摘要不能替代文件内容；模型上下文也不是研究资料的持久化位置。

### 3. 阶段 Gate 必须符合时间边界

- Gate 0/1 在计划 checkpoint 后完成。
- Gate 2/3 在最后一个来源 checkpoint 后完成，并早于首个分析 checkpoint。
- Gate 4 在最后一个分析 checkpoint 后完成，并早于报告 checkpoint。
- Gate 5 在报告 checkpoint 后完成，并绑定当前报告 SHA-256。
- Gate 6 在 Gate 5 后完成，并早于 handoff checkpoint。

Gate 记录保留每次审查的实际时间，不允许回填或猜测时间戳来满足顺序。

### 4. 分离确定性校验与语义审查

脚本负责检查文件、路径、JSON、状态、哈希、时间顺序及逐项审查记录结构；Gate Agent 负责判断来源是否支持主张、证据是否充分、报告是否适合目标读者。脚本不得将语义审查简化成禁词扫描，也不得代替 Agent 宣称语义合格。

新运行的 no-ai-slop 语义自检必须逐项记录八个维度的判断与依据，并绑定报告哈希。旧运行的布尔记录仅用于迁移兼容，不能作为新运行的语义证据。

### 5. 全项目审计覆盖所有运行

`npm run gate:research -- all` 同时检查目录初始化和所有运行账本。运行尚未完成或处于 blocked 状态并不自动构成错误；状态不一致、文件路径不存在或新契约下错误宣称完成才阻断。

2.3.0 同时将报告简报并入研究计划、取消 Gate Markdown 副本的强制要求，并让 `run.json` 成为单轮 outputs 清单的唯一来源。旧运行不会被伪造迁移。缺少新契约字段、历史 Gate 时间或归档证据时，审计明确给出待复核警告；状态矛盾仍作为错误处理。

### 6. 阶段检查按研究进度选择所需文件

`check:topic --stage analysis` 检查来源索引、分析、主张—证据矩阵和洞察图，不要求正式报告提前存在。`report` 和 `delivery` 阶段再检查报告及其引用和交付记录。

报告读者、决策用途、必答问题、术语说明以及内部分析标识与读者可理解名称的映射并入 research-plan.md 的交付要求。内部变量名不得未经解释直接暴露为报告方案名。

## 影响

- 新运行的初始化和完成条件更明确，过程产物可追溯。
- 旧运行可能出现审计警告；这些警告反映历史数据没有保存足够证据，并不意味着历史工作从未发生。
- Gate 5 必须提交结构化语义记录；同模型独立上下文审查仍须披露独立性有限。
- 未完成研究可以继续执行，不要求为了通过 CI 将其标为 completed。

## 后续版本说明（2027-01-01）

本 ADR 中的 `2.0.0` 是 2026-12-30 首次采纳时的历史版本；`2.1.0` 增加 Advisor 输入哈希、模型调用事件和处置记录核验。当前代码已演进为 `2.3.0`（以 `.scripts/lib/research-contract.js` 中的 `LIFECYCLE_CONTRACT_VERSION` 为准），在保留前述账本与 Gate 时间原则的基础上，补充：

- `2.2.0` 曾将 journal 条目镜像到事件日志；`2.3.0` 移除此重复镜像，事件日志只验证脚本实际执行的机器事件，研究日志保留关键阶段进展。
- `note` 与正式 checkpoint 分开计数；阶段顺序只依据正式 checkpoint。
- Gate 初审、复审和定向复审统一追加到 `context.json.execution.gate_reviews`，通过 `review_id` / `followup_of` 形成链，并核对 Gate 3/4 审查产物哈希。
- 新运行要求来源逐条明确登记同源组或 `—`；未评估的来源不会默认视为独立证据。空壳/未核验原文不得标记为已核对且 `complete`。
- 完成运行后清空 `active_run_id`，用 `latest_run_id` 表示最近完成运行；run 完成前将关键证据、分析和决策摘要同步到主题级 `context.json`。

`2.1.0` 及更早运行保留历史契约，不会伪造缺失的原始事件哈希或审查时文件哈希。兼容审计仍检查报告和交付物清单；新建的 `2.3.0` 运行执行当前完整性与 Gate 产物哈希约束；`2.2.0` 按原契约继续兼容审计。


## 2027-01-01 修订：2.4.0 简化生命周期

ADR-0037 取代本 ADR 中针对每一阶段设置强制 Gate、每类 checkpoint 均需文件路径、必须登记完整归档信息和每份新运行必须建立全部矩阵/日志文件的要求。

新生命周期版本为 `2.4.0`：
- 初始化只创建必要上下文和 `runs/`；其他目录、来源索引、Claim 矩阵、洞察图和运行日志按需创建。
- 不设置固定 Gate 0–6。方向复杂时可做 Plan Review；正式报告完成后做一次 Final Review。
- Final Review 同时审查关键来源可回溯性、核心观点的信息支持、重要推理/计算/反证/限制和报告表达。
- 只有报告实质变化、重要新证据或核心结论改变时，才做定向复审。
- `run.json` 是当前运行状态和 outputs 的唯一来源；`context.json` 只保留主题摘要和运行导航。
- 不要求逐条搜索/来源 checkpoint，也不要求普通背景事实建立完整证据链。

本修订只改变新建的 2.4.0 运行。历史 2.1.0、2.2.0、2.3.0 继续按各自历史规则兼容审计；不批量迁移历史研究，不删除已有原始材料，也不补造缺失的历史记录。当前实现以 `.scripts/lib/research-contract.js` 中的生命周期版本为准。
