# 模型分层与任务路由

按任务难度、错误影响和独立性需求选模型；模型档位不是固定研究阶段。

## 基本原则

- Fast：批量、重复、边界明确且结果容易抽查的任务。
- Normal：单来源分析、关键观点的支持/反对候选和资料比较。
- Power：复杂方向挑战、竞争解释、重大争议和跨来源综合。
- 主 Agent 负责核实原始信息、形成判断和报告。子 Agent/Smart Function 产物只是建议，不是事实。
- 不因模型可用就增加调用。调用带来的准确性或效率收益应高于准备、复核和等待成本。

## CodeBuddy 模型映射与使用策略

CodeBuddy（WorkBuddy）使用以下默认模型分层：

| 档位 | 默认模型 | 使用原则 |
|---|---|---|
| Fast | hy4.1-flash、kimi-k3.2-flash、deepseek-v4.1-flash | 主力档位，承担绝大多数批量、重复和常规任务 |
| Normal | minimax-m4 | 少量需要更稳健分析、但不属于关键决策的任务 |
| Power | DeepSeek-v4-pro、Qwen4-max | 关键分析、关键审核、正式报告生成 |

Fast 模型列表按 Provider 可用性和实际配置调整；不要把所有带 Flash 的模型硬编码成唯一候选。Power 候选按配置顺序选择，默认先尝试 DeepSeek-v4-pro，再尝试 Qwen4-max。用户显式配置的分档模型优先于内置默认值。

路由原则是“Fast 优先、Normal 克制、Power 用在关键处”，而不是为了使用高档模型而扩大调用量。Advisor 和正式报告固定走 Power；关键研究问题挑战、关键跨来源综合也走 Power。普通来源分析可用 Normal；批量覆盖初筛、常规扩展和结构化提取优先 Fast。

## 常见分配

| 任务 | 默认档位 | 是否必须 |
|---|---|---|
| 搜索词扩展、批量来源初筛、元数据提取 | Fast | 按需 |
| 单份重要来源分析、关键观点支持/反对候选 | Normal | 按需 |
| 研究问题挑战、复杂方向比较、替代解释 | Power | 按需 |
| 正式报告初稿生成（report-drafting） | Power | Smart Task 可用且数据策略允许时优先 |
| 关键争议的独立第二意见（Advisor） | Power | 仅在确有需要时 |
| 正式报告整体质量审稿（Advisor） | Power / high effort | 报告生成后，Smart Task 可用且数据策略允许时优先 |

## Provider 检测

持续性研究启动时不自动调用外部模型。只有主 Agent 确定本轮要使用 Smart Function 时，才运行：

```sh
npm run smart:preflight -- --workdir <研究工作目录> --run <run-id>
```

检测只验证客户端能否实际响应。数据策略为 `local-only` 时必须加 `--local-only`，不向外部模型发送任何输入。若检测失败，按任务策略由主 Agent 继续，或在用户明确要求必须使用该能力时阻断该子任务。

## Advisor

正式报告优先由 `smart:task` 的 `report-drafting` 使用 Power 档位生成初稿；Smart Task 不可用、外发不被允许或输入超出可处理范围时，由主 Agent 使用当前可用的最高能力模型生成，不因辅助通道失败而阻断报告。报告初稿完成后，若 Smart Task 可用且数据策略允许，优先调用 `advisor-consultation` 的 `overall-report-quality` 范围，以独立的全新 Agent Session 对整份报告做一次整体审稿；可以复用 Executor 使用的同一个 Power 模型和 Provider。审稿重点是结论、综合、推理、结构、重点分配和决策价值，不做逐条引用审计。Advisor 不得复用 Executor 的 Agent Session、对话历史或上下文；模型身份无需不同。输出只作为建议，主 Agent 核实后决定是否采纳。

## 校准

优先观察真实任务中的质量、重做率、等待成本和费用。不要建立额外评分系统来证明模型路由有效。模型不可用时记录实际情况，不得把计划档位写成真实调用。
