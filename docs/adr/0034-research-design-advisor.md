# ADR-0034：在研究计划阶段引入独立 Research Design Advisor

- 状态：已由 ADR-0035 替代（保留历史决策记录）
- 日期：2026-12-31
- 关联：ADR-0030、ADR-0031、ADR-0033

## 背景

先前 Advisor 只在正式报告 `report` checkpoint 触发。研究方向发散、替代假设、范围收敛和证据可行性判断完全由 Creator 自行完成，容易在最重要的计划阶段发生锚定、遗漏或过早收敛。仅增加普通 `research-question-challenge` 子任务也不足以形成与 Creator 清晰隔离的战略顾问机制。

Anthropic Advisor Tool 的关键模式是：较快的执行器在长周期工作中向更强的顾问咨询计划或纠偏建议，顾问读取执行记录但不执行工具动作，执行器获得建议后继续推进；这种机制适合多步骤研究等大部分轮次偏机械、但关键规划质量重要的任务，不适合每个普通回合都调用。

## 决策

1. Research Design Advisor 是可选的 Power 第二意见；只有 plan checkpoint 显式传入 `--advisor-policy preferred` 时调用。Report Advisor 同样只有在 report checkpoint 显式传入该参数时调用；普通研究默认由 Creator 与 Gate 0/1 完成设计审查。
2. Research Design Advisor 在同一次调用中完成先发散、后收敛：
   - 发散：核心问题、替代假设、参与者与系统层次、时间维度、失败案例、反面视角和遗漏方向。
   - 收敛：核心/支持/探索/暂缓方向、重叠清理、证据策略、可行性、成功标准和停止条件。
3. Creator 必须先把简报和粗略计划写入文件。Advisor 只读取 `context.json` 与 `research-plan.md`，以独立 Power 模型给出结构化建议；不继承 Creator 会话、不加载业务工具、不检索来源、不修改文件、不替用户确认范围、不签发 Gate。
4. Advisor 输出写入 `research-design-advisor-review.json` 并记录输入 SHA、模型配对、实际调用事件和输出清单。存在 findings 时创建 `research-design-advisor-disposition.json`；Creator 逐条核实并记录 accepted/rejected、理由与 UTC 时间。
5. 计划或研究设计相关上下文（主题、范围、约束、项目背景）修改后重新执行 `plan` checkpoint；计划 SHA 或设计上下文 SHA 任一变化都会触发新一轮审阅，两者不变时复用已完成结果。每轮默认最多三次 Power 调用，可通过 `RESEARCH_ADVISOR_MAX_CALLS_PER_RUN` 配置为 1–10；达到上限后记录 skipped，不继续消耗 Power 预算。Gate 0/1 必须晚于 Advisor 完成和 findings 处置，并由脚本校验哈希、事件、输出清单和时间顺序。
6. Advisor 建议若实质改变用户已确认的核心问题、范围或交付目标，必须回到用户范围确认；Advisor 不拥有自主扩张授权。
7. Research Advisor 优先读取 `RESEARCH_ADVISOR_*`，未设置时兼容复用 `REPORT_ADVISOR_*` 配置。Worker 的实际 Provider/模型必须显式提供，Advisor 必须走 Power，并使用与 Worker 不同的模型标识；不能仅靠填写不同供应商名称制造独立性。
8. 沿用 preferred / required 策略和数据外发策略。缺少明确 data policy、local-only 或 Advisor 不可用时，preferred 记录 skipped/failed 并由 Creator 继续；required 阻断计划阶段。
9. 不对每个搜索、字段抽取、普通来源阅读或确定性检查调用 Advisor。普通任务使用 Fast / Normal 子任务或脚本；只有计划、实质转向和正式报告等战略关口使用 Power Advisor。

## 后果

- 需要时可在研究设计阶段增加独立第二意见；默认流程不增加额外 Power 调用。
- Advisor 建议与 Creator 执行、用户范围确认和 Gate 放行保持独立。
- 每轮计划 SHA 首次审阅会增加一次 Power 调用；无计划变化时复用，不重复调用；计划反复修订受每轮 Power 调用上限约束。
- Advisor 输出只是待核验建议，不会自动成为事实、用户确认或 Gate 结论。
