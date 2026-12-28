# ADR-0022：研究运行版本、Gate 记录与跨文件一致性检查

- 状态：已接受
- 日期：2026-12-28

## 背景

投研主题的重跑暴露出研究状态、运行目录、Gate 轮次和交付文件之间缺少统一契约。运行时临时创建 `runs/<date>/`，没有标准 manifest；同一日期重复运行可能覆盖；顶层状态 `completed` 与待办并存时语义不清。Gate 0/1、2/3 在流程描述和上下文中合并，导致难以准确追溯每个检查点。现有引用脚本只检查脚注结构，未检查报告、来源索引、context 和文件路径是否一致。

## 决策

1. 顶层研究状态统一为 `draft`、`in_progress`、`completed`、`reopened`、`blocked`、`cancelled`。`completed` 表示当前已确认范围的研究已交付；不等于所有采购、法务或后续行动已完成。
2. 每次完整研究或实质性重跑都创建唯一 `runs/<run-id>/`，并写入 `run.json`。同一天多轮运行必须使用不同 ID。旧运行和原始资料不可覆盖/删除；`context.json.execution.active_run_id` 指向当前交付运行，`execution.runs[]` 保留运行历史。
3. 重跑默认沿用已有已确认范围作为执行假设，记录 `scope_mode: "reuse_existing"`；这不是用户重新确认。实质改变研究问题、边界或交付目标时必须重新确认。
4. Gate 0–6 是独立检查点。可在一次调用中连续执行 Gate 0/1 或 2/3，但必须逐 Gate 决策、记录初审/复审与处理结果；上下文中的 `gate` 字段不得合并多个 Gate。
5. 宿主不支持项目子代理时可降级到独立审查上下文。若底层模型相同，明确标记独立性有限；Creator 自评不等于独立 Gate。
6. 新增无第三方依赖的 `.scripts/check-topic-consistency.js`，检查报告脚注、来源索引 ID/状态、原始内容路径存在性、历史缺档状态、重要来源 ID、JSON 状态、Gate 决策、运行 manifest 和产物路径。语义证据支持仍由 Gate 审查。
7. 历史基线报告保留但必须标记为已被最新运行取代；不得让旧版本的已知错误被当作最新交付。

## 影响

- `research-artifacts.md` 定义状态、运行和重跑协议；`sample_topic/context.json` 提供对应字段。
- 主 Skill 与 Gate Skill 明确逐项 Gate 与范围沿用规则。
- README 提供跨文件检查命令；执行日志记录工具不可用和未执行检查。
- 旧研究材料不被静默改写；历史归档缺口单独标识。
