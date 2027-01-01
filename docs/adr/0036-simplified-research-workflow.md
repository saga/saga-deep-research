# ADR-0036：精简 Deep Research 审查交互与运行记录

- 状态：部分由 ADR-0037 取代
- 日期：2027-01-01
- 关联：ADR-0024、ADR-0027、ADR-0026、ADR-0037

## 背景

最近的持续性研究显示，审查等待、重复日志、双份 Gate 记录、报告简报和重复 outputs 都增加了运行成本。

## 原决策（适用于 2.3.0 及更早历史运行）

1. 默认将 Gate 0+1、Gate 2+3 各自合并为一次审查调用，但仍分别记录 Gate 决策。
2. 返工后只检查受影响的问题和上下游。
3. `context.json.execution.gate_reviews` 是 Gate 决策唯一权威记录。
4. `research-journal.md` 记录关键进展；`execution-events.jsonl` 只记录实际发生的机器事件。
5. 报告简报并入 `research-plan.md`。
6. 历史运行 outputs 兼容规则按原生命周期读取。

## 当前决策

新运行采用 ADR-0037 的比例原则和生命周期 2.4.0：
- 不再固定执行四次审查交互或逐项登记 Gate 0–6；
- 研究方向复杂时才进行 Plan Review；
- 正式报告完成后进行一次 Final Review；
- 只对关键来源和核心论证进行与风险相称的核验；
- 只创建有实际价值的日志、矩阵、索引和指标；
- 运行状态和 outputs 不在 context/run 重复维护。

历史 2.1.0、2.2.0、2.3.0 继续按旧规则兼容，不重写历史运行。详见 [ADR-0037](0037-research-rigor-proportionality.md)。
