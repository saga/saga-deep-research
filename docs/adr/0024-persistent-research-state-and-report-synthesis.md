# ADR-0024：研究状态必须文件持久化，报告必须通过洞察与论证 Gate

- 状态：已接受
- 日期：2026-12-28
- 修订：2026-12-30 增加报告 `no-ai-slop` 哈希校验；2027-01-01 收敛为按检索批次和阶段节点 checkpoint，取消逐条操作记录要求。

## 背景

最近两份完整研究报告资料和引用不少，但正文偏向把来源内容改写成能力清单、数字表格、功能目录或技术步骤，缺少跨来源综合、原因解释、风险排序、替代方案比较和决策含义。原有 synthesis Skill 仅规定按问题组织、引用靠近结论和区分事实/推断；Gate 4/5 虽检查覆盖和引用，却没有把洞察质量和解释链设为阻断条件。

原有持久化规则强调原始网页和 context 更新，但没有要求每次研究操作后立即 checkpoint。模型可能在长上下文中保留工具结果、计算和决策，直到交付前才凭记忆写文件；上下文压缩或 Agent 切换时，这些材料可能丢失。

## 决策

1. 文件是研究事实来源；模型内存只是缓存。任何对后续研究、报告、复核、协作或恢复有价值的信息，必须写入研究工作目录。
2. 每轮自动创建 research-journal.md、decision-log.md、claim-evidence-matrix.md、insight-map.md。context.json 只做索引和轻量状态快照。
3. 新增 research:checkpoint：在检索批次、阶段完成、重大计算/判断、Gate、报告定稿和交接时追加日志；不要求每次搜索、单条来源阅读或普通工具操作单独 checkpoint。checkpoint 同步必要的 run 状态和 context 摘要。
4. Gate 阶段核对必要的持久化记录：计划有 plan checkpoint；搜集按检索批次保存 search/source checkpoint；分析有主张—证据矩阵、洞察图和 analysis checkpoint；报告有 report checkpoint；交付有 handoff checkpoint。
5. 不能写文件或 checkpoint 失败时停止累积研究工作，标记 BLOCKED，不得将只存在模型上下文的内容宣称为已保存或完成。
6. 每条重要洞察必须体现跨来源综合，并记录支持证据、反证/替代解释、推理连接、决策含义和置信边界。一般事实不需机械建立 Claim 模型。
7. 报告 Gate 5 检查执行摘要、综合分析章节、解释性论证段落、洞察图与报告引用一致性、建议取舍和边界；表格/列表只能支撑论证，不能替代论证。
8. 新增 check-report-quality.js 作为结构性质量检查，独立 Gate 继续审查洞察质量、证据推理和决策价值。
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
