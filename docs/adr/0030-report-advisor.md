# ADR-0030：正式研究报告使用独立 Report Advisor

- 状态：已由 ADR-0035 替代（保留历史决策记录）
- 日期：2026-12-30
- 关联：Deep Research、Smart Function、Research Gate、no-ai-slop

## 背景

正式研究报告需要额外的反方审阅，尤其要检查关键结论、证据支持、定量方法、适用条件和读者表达。Creator 自检和同一会话内反复改写容易受到锚定效应影响；单一 Gate 也不应被迫承担报告作者、编辑和最终审批三种角色。

common-agent-lib 的 advisor-service 提供了合适的隔离模式：Advisor 使用独立会话、显式 Worker/Advisor 模型配对、严格系统提示、关闭业务工具、结构化结果和可追踪记录。

## 决策

1. Report Advisor 是可选的 Power 第二意见；只有 `report` checkpoint 显式传入 `--advisor-policy preferred` 时才调用。普通研究默认由 Gate 5 独立完成语义审查，不强制增加第二次模型调用。
2. Advisor 使用 WorkBuddy power/strong 或显式配置的 Copilot 模型。要求 high effort/reasoning，并显式记录 Worker 与 Advisor 模型配对。调用方必须提供 Worker 的真实供应商与模型；Worker 与 Advisor 必须使用不同模型标识；脚本即使在供应商名称不同的情况下也拒绝完全相同的模型标识。同供应商时还必须选择该供应商的另一模型。
3. Advisor 会话不继承 Creator 的对话历史，不加载业务工具。WorkBuddy 仅允许 StructuredOutput；Copilot 使用 tools.availableTools=[]。
4. 输入只包含已获准的报告和辅助研究文件，记录每个输入文件的 SHA-256。路径限定在研究工作目录内，禁止 raw/original 和静默截断。
5. 输出使用 Zod 严格校验，包含结论、优势、按严重程度排序的 findings、证据定位、影响、建议、替代方案和未解决问题。
6. Advisor 只提供建议，Creator 逐项核实并记录采纳/拒绝原因；独立 Gate 仍须自己审查原始资料和最终报告。Advisor 没有 Gate 放行权限。
7. local-only 永不外发；宿主模型不能由仓库脚本直接读取，必须通过环境变量显式提供实际 Worker 供应商与模型。缺少配对、同一供应商的同一模型、配置不可用或 Smart Function 关闭时，preferred 记录原因后回退。用户明确要求必须调用时才使用 required，失败标记 BLOCKED。
8. 没有可观测数据、可靠评分依据和经验证权重时，报告禁止用主观 1–5 分加权排名制造伪精度；先采用条件式定性决策矩阵。TCO 使用实际工时、费用和任务质量数据。

## 后果

- 显式启用 Advisor 的运行会保留与报告哈希绑定的结构化审阅记录；未启用时不创建空的 skipped 记录。
- Advisor 不可用时不会阻断普通研究流程，但跳过/失败原因必须留档。
- Advisor 发现不能自动成为事实或 Gate 决定；需要 Creator 核验和 Gate 独立复核。
- Advisor 输出和模型任务事件持久化到当前 run；若存在 findings，Creator 必须在 `report-advisor-disposition.json` 中逐条标记 accepted/rejected、理由与时间。Gate 5 校验 Advisor 的报告哈希、实际调用事件和处置顺序。
- WorkBuddy Power 默认模型配置位于 `.scripts/provider-model-catalog.js`；模型 ID 变化时更新目录和对应测试，不修改通用 Advisor 路由。
