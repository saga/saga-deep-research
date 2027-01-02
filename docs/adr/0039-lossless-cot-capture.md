# ADR-0039：Smart Function 的 CoT 无损留存

- 状态：已采纳
- 日期：2027-01-02
- 关联：ADR-0017、ADR-0032

## 背景

Copilot SDK 和 WorkBuddy SDK 可能向调用方交付模型 reasoning / thinking 内容。现有适配器主要提取最终文本或结构化结果，可能在业务解析前丢弃这些内容。后续研究、审计或分析可能需要重新检查已经返回的 CoT。

## 决策

- 只留存 SDK/API 实际交付给程序的 CoT，不要求模型额外生成推理，不修改 Prompt、模型、thinking、reasoning effort 或 SDK 请求配置。
- Copilot 监听 assistant.reasoning 与实际到达的 assistant.reasoning_delta 事件；不为获取增量事件而启用 streaming。
- WorkBuddy 在消费 SDK stream 时识别 thinking / reasoning block，并保存包含该 block 的原始事件。
- 按收到顺序逐条写入独立 JSONL 归档；不将 CoT 合并进业务结果，也不参与现有结构化输出解析。
- Smart Task、视觉分析和预分析批次分别保存 CoT 归档；每次调用开始时重置对应归档，避免重复执行时混入旧内容。
- 只承诺保存 SDK 实际暴露的内容。服务端或 SDK 未返回的隐藏推理无法恢复。

## 后果

- CoT 可在后续独立分析，不影响现有业务输出契约。
- CoT 归档可能包含敏感内容，应沿用研究目录的访问控制和数据保留策略。
- 不同 Provider 暴露 CoT 的粒度可能不同；无 CoT 返回时归档为空。
