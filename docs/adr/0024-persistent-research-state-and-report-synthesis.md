# ADR-0024：研究状态必须文件持久化，报告必须通过洞察与论证 Gate

- 状态：持久化关键成果原则保留；强制文件与阶段 Gate 已由 ADR-0037 / 生命周期 2.4.0 部分取代
- 日期：2026-12-28
- 修订：2026-12-30 增加报告 `no-ai-slop` 哈希校验；2027-01-01 收敛为按检索批次和阶段节点 checkpoint，取消逐条操作记录要求。

## 背景

最近两份完整研究报告资料和引用不少，但正文偏向把来源内容改写成能力清单、数字表格、功能目录或技术步骤，缺少跨来源综合、原因解释、风险排序、替代方案比较和决策含义。原有 synthesis Skill 仅规定按问题组织、引用靠近结论和区分事实/推断；Gate 4/5 虽检查覆盖和引用，却没有把洞察质量和解释链设为阻断条件。

原有持久化规则强调原始网页和 context 更新，但没有要求每次研究操作后立即 checkpoint。模型可能在长上下文中保留工具结果、计算和决策，直到交付前才凭记忆写文件；上下文压缩或 Agent 切换时，这些材料可能丢失。

## 决策

1. 文件是研究事实来源；模型内存只是缓存。任何对后续研究、报告、复核、协作或恢复有价值的信息，必须写入研究工作目录。
2. 新生命周期只在主题根目录维护 context.json、在每轮维护 run.json。research-journal.md、decision-log.md、claim-evidence-matrix.md、insight-map.md、source-index.md 和 execution-events.jsonl 均按需创建；context.json 只做跨轮导航和关键摘要。
3. 新增 research:checkpoint：在检索批次、阶段完成、重大计算/判断、Gate、报告定稿和交接时追加日志；不要求每次搜索、单条来源阅读或普通工具操作单独 checkpoint。checkpoint 同步必要的 run 状态和 context 摘要。
4. 重要阶段、关键决定和 Agent 交接可记录简短 checkpoint。新生命周期不要求固定 plan/search/source/analysis/handoff checkpoint；正式报告 checkpoint 需指向已落盘报告。
5. 不能写文件或 checkpoint 失败时停止累积研究工作，标记 BLOCKED，不得将只存在模型上下文的内容宣称为已保存或完成。
6. 每条重要洞察必须体现跨来源综合，并记录支持证据、反证/替代解释、推理连接、决策含义和置信边界。一般事实不需机械建立 Claim 模型。
7. 正式报告由 Final Review 一次性审查关键来源、核心观点的信息支持、推理/计算/主要反证/边界和表达。固定章节、洞察图及矩阵缺失本身不构成失败。
8. check-report-quality.js 只提供有价值的结构提示；独立 Final Review 判断关键论证是否成立，不将段落数量、标题或洞察数量当作质量替代指标。
9. 历史运行补建日志时标记为重建，不伪装成实时 checkpoint；历史报告重写时保留来源事实、脚注与不确定性。

## 影响

- 研究可在上下文压缩、会话恢复和 Agent 切换后从文件恢复。
- 搜索结果、计算、证据和决策不会只存在于模型内存。
- 分析阶段必须产出综合判断，报告阶段再组织成读者可用的研究结论。
- 脚本校验持久化状态和报告结构，Gate 审查证据推理、洞察价值和决策质量。


## 修订记录（2027-01-01）

本 ADR 的持久化原则仍然有效，但 checkpoint 不应成为逐项操作流水账。新的 2.3.0 生命周期契约采用以下简化：

- `research-journal.md` 记录关键研究进展和阶段 checkpoint；`execution-events.jsonl` 只记录脚本真实发生的机器事件，不再镜像 journal 条目。
- Gate 决策的唯一权威记录为 `context.json.execution.gate_reviews`；`gate-reviews.md` 不再是强制交付文件。
- 报告读者、用途、必答问题、术语与内部 ID 映射并入 `research-plan.md`，不再强制创建 `report-brief.md`。
- `run.json.outputs` 是单轮完整产物清单；主题级 `context.json.execution.runs[]` 不再复制整份 outputs。
- 保留原始来源立即落盘、关键结论证据可追溯、报告洞察与论证质量要求。


## 2027-01-01 修订：生命周期 2.4.0

ADR-0037 进一步收敛本 ADR 的实现要求：

- 文件持久化仍然重要，但只强制保存跨会话需要的核心问题、关键来源定位、关键分析、决定和报告；不要求每条来源、搜索响应或工具操作均落盘。
- `run:init` 只创建 `run.json`，不自动创建日志、矩阵或事件文件。重要 checkpoint 首次发生时才创建研究日志；真实机器事件发生时才创建事件文件。
- 不再要求固定阶段 Gate 和每类 checkpoint。新运行默认只做一次 Final Review；Plan Review 按需。
- 报告可以直接用原始 URL、文件路径或稳定出处回溯来源；来源索引和 Claim 矩阵不是必需文件。
- 关键结论的原始来源仍需可回溯，关键分析仍需扎实支持；不将这种要求扩展为逐项法律式举证。

历史运行按其原契约兼容。详见 [ADR-0037](0037-research-rigor-proportionality.md)。
