# ADR-0036：精简 Deep Research 审查交互与运行记录

- 状态：已接受
- 日期：2027-01-01
- 关联：ADR-0024、ADR-0027、ADR-0026

## 背景

最近两轮持续性研究的运行复盘显示，审查等待和返工占用了大量时间；同时，journal 与 machine events 存在重复记录，Gate 决策需要维护 JSON 和 Markdown 两份记录，报告简报作为独立文件增加了额外同步工作，主题级 context 也复制了整份 run outputs。上述设计有审计或导航初衷，但重复维护带来的收益有限。

## 决策

1. **四次主要审查交互。** 默认执行 Design Review（Gate 0+1）、Source Review（Gate 2+3）、Evidence Review（Gate 4）、Report Review（Gate 5）。Gate 0/1 与 Gate 2/3 在同一次调用中分别形成独立决策记录，不合并为单一 Gate。Gate 6 只在持续多轮研究、重大未解决问题或继续研究价值存在争议时启用。
2. **聚焦复审。** 一次正常返工后，Gate 只检查被修改的问题及其上下游。Minor 可作为后续动作，不为措辞或格式微调重跑全量审查。只有新证据或修订引入新的实质风险时，才增加后续审查。
3. **单一 Gate 事实来源。** `context.json.execution.gate_reviews` 是 Gate 决策唯一权威记录；`gate-reviews.md` 不再是必需文件，也不要求 Agent 双重维护。
4. **分离研究日志和机器事件。** `research-journal.md` 记录关键进展、决策和阶段 checkpoint；`execution-events.jsonl` 只记录实际发生的脚本/模型事件，不再镜像 journal 条目。
5. **移除报告简报文件。** 报告读者、用途、必答问题、证据边界、术语和内部 ID 映射并入 `research-plan.md` 的交付要求；新运行不再强制创建 `report-brief.md`。
6. **单轮 outputs 唯一来源。** `run.json.outputs` 保存当前运行的完整产物清单；主题级 `context.json.execution.runs[]` 只保留运行 ID、路径、状态和必要摘要，不复制 outputs 数组。
7. **指标按需运行。** research-metrics 用于较多来源、定量比较或来源独立性/覆盖风险较高的研究；小规模、结构简单的任务无需为了形式生成指标。
8. **升级生命周期契约。** 新运行采用 `2.3.0`。历史 `2.1.0` / `2.2.0` 按原契约兼容审计，不补造事件或 Gate 哈希。

## 保留的质量要求

本 ADR 不改变下列要求：搜索响应与实际获取来源必须及时保存；来源索引必须可追溯；同源关系必须披露；关键结论需要支持/反证和推理边界；Gate 语义审查仍然独立；报告仍须通过引用、report-quality、no-ai-slop 与 Gate 5 审查。

## 预期影响

- 减少重复文件、重复同步和不必要的审查调用。
- 让每份记录拥有明确的唯一事实来源。
- 保留阶段质量把关，但将审查资源集中在可能改变结论的实质问题。
- 不引入新的工作流运行时、编排框架或数据存储。
