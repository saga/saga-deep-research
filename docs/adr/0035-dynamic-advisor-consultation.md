# ADR-0035：动态 Advisor 咨询能力

- 状态：已采纳；模型配对规则的后续修订见 ADR-0038
- 日期：2026-12-31
- 关联：ADR-0030、ADR-0031、ADR-0033、ADR-0034

## 背景

把 Research Design Advisor 与 Report Advisor 绑定到 plan/report checkpoint，会让 Advisor 退化成固定阶段审稿步骤；两套 Runner、审阅文件和 disposition 记录也增加了重复实现。更合适的模式是由当前 Executor 在任务确实超出自身可靠能力时，主动向独立的强模型咨询，再由 Executor 继续执行。

## 决策

1. Advisor 作为现有 `.scripts/smart-task.js` 的 `advisor-consultation` task_type 提供，不创建新的运行时、调度器、Tool Registry 或独立 Runner。
2. 主 Agent 根据当前模型能力、任务复杂度、歧义、不确定性和错误影响自主判断是否调用。Fast / Normal 模型遇到复杂研究设计、关键证据冲突、替代假设、因果推理盲点或高影响判断时可以请求 Power 第二意见；Power 模型也可在重大争议时咨询另一个 Power 模型。普通、可确定完成的任务不调用。没有额外评分系统、阶段触发器或固定调用配额。
3. Advisor 固定使用 Power。调用输入必须携带 Executor 当前真实的 `executor.provider` 与 `executor.model`，禁止 `auto` / `unknown`，用于审计实际调用配对。Advisor 必须使用全新的 Provider 实例和 Agent Session，不继承 Executor 的对话历史；默认可以复用 Executor 的 Power 模型，不强制要求不同模型标识。只有有明确收益且配置可用时才通过 `ADVISOR_PROVIDER` / `ADVISOR_MODEL` 选择另一个 Power 模型；WorkBuddy 使用其 Power 模型配置或 Power 默认目录，Copilot 需要明确可用的 Power 模型。
4. Advisor 使用独立 Agent Session，只读取调用方明确提供的任务问题和必要上下文；不继承完整宿主历史、不调用业务工具、不搜索、不执行命令、不修改研究文件、不确认用户范围、不签发 Gate。输出是结构化建议，由 Executor 自行核实与采纳。
5. 沿用现有 `execution_policy`、`data_policy`、研究工作目录路径限制、`raw/original` 禁止读取、Smart Task 输出与 `execution-events.jsonl` 审计。记录调用原因、输入/输出哈希和 Executor/Advisor 模型配对。重要建议的采纳/拒绝写入现有 `decision-log.md`，不创建 Advisor 专属 disposition 生命周期。
6. Gate 0–5 不依赖 Advisor 是否调用，也不额外校验 Advisor 状态或处置记录。Gate Agent 必须独立回到阶段产物和原始证据作出决定。
7. 原 Research Design Advisor / Report Advisor Runner 与 checkpoint 自动触发已移除。ADR-0030 与 ADR-0034 的固定阶段调用决策由本 ADR 替代；历史运行产物不迁移、不篡改。

## 后果

- 主 LLM 可以在研究生命周期的任何适当时刻请求更强的第二意见，而不必把咨询限定在计划或报告阶段。
- 普通研究不会因固定流程增加额外 Power 调用；没有调用时不产生 Advisor 专属空文件或 skipped 事件。
- Advisor 不可用、数据策略不允许外发或无法建立独立 Session 时，按现有 Smart Task 策略记录失败/跳过；Executor 可以继续自身工作，除非用户明确要求该调用必须成功。
- 最终事实裁决、用户范围确认、报告交付和 Gate 决定仍由 Executor、用户和独立 Gate 各自负责。
