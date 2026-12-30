# ADR-0029：Deep Research 中条件式使用 Smart Function

- 状态：已接受（文件合并见 ADR-0032）
- 日期：2026-12-30

## 背景

仓库已有 Smart Function 底层封装及 Copilot / WorkBuddy Provider，原本主要供视觉分析和批量预分析脚本调用。主 Deep Research Skill 由宿主 Agent 执行；ADR-0018 将宿主 Agent 的语义判断与脚本内模型调用分开，因此常规研究分析阶段没有通用、可审计的 Smart Function 调用入口。

批量来源初筛、元数据提取、结构化字段提取和低风险证据关系初筛具有明确输入与可定义输出，可在不改变主研究编排的前提下复用已有 Smart Function。仅在 prompt 中提及“可调用”不足以触发真实调用，也不能稳定控制数据外发和失败回退。

## 决策

1. 新增 .scripts/smart-task.js 和 npm 命令 smart:task，作为通用辅助任务入口；不新增 Provider 注册系统或独立工作流运行时。
2. 支持受限 task_type：source-screening、metadata-extraction、structured-extraction、claim-evidence-triage、coverage-triage。
3. 每次调用必须通过输入 JSON 显式声明 execution_policy、data_policy、prompt、context/files 和 output_contract.required_keys：
   - preferred：允许尝试，失败记录落盘，由宿主 Agent 回退；
   - required：用户明确要求必须调用，失败、不可用或被禁用时阻断子任务；
   - disabled：不调用。
4. data_policy 必须显式声明 public-research-material、user-approved-external-processing 或 local-only。local-only 资料不得发给外部模型。脚本限制输入/输出路径位于研究工作目录内，禁止覆盖 raw/original，并记录输入哈希和模型调用结果。
5. prompt 定义任务目标、字段含义、标签口径、边界案例与输出说明；脚本额外追加不可信数据边界及根 JSON 字段要求。脚本确定性检查根对象和必需顶层键，不声称验证深层语义或事实。
6. Smart Function 输出只作为待复核建议。主 Agent 需检查输出并回到原始材料抽查；不可将相关性当支持关系，不可将模型判断写成已核实事实。
7. Gate Agent 不得依赖 Smart Function 产出放行理由或将其当作独立审核；Synthesis 不将其用于最终跨方向综合与报告定稿。
8. SMART_FUNC_ENABLED=false 提供全局关闭开关。默认启用并不意味着自动运行：只有 Skill 条件满足且显式创建输入任务时才会触发。Provider 可用性由真实调用结果确认，不额外发送隐性健康检查请求，也不在 Copilot / WorkBuddy 之间静默切换。

## 影响

- 本决策对 ADR-0018 作有限补充：宿主 Agent 仍负责主流程和语义判断，但可通过显式脚本入口委派适合的、边界明确的辅助子任务。
- ADR-0017 的 Provider 配置、认证隔离和 WorkBuddy 内部模型回退链保持不变。
- Skills 仍保持平台与模型中立；Smart Function 调用是由宿主 Agent 按条件发起的可选辅助能力。
- preferred 调用失败不阻断整体研究，但必须保留失败记录并回退；required 失败必须如实 BLOCKED。
- 新增 smart-task 单元测试并纳入 CI；不新增运行时依赖。
