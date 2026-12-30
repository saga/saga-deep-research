# ADR-0023：持续性研究先初始化共享上下文，再允许创建研究产物

- 状态：已接受
- 日期：2026-12-28
- 修订：2026-12-29，模板内置于初始化脚本，标准目录增加 `raw/original/`（见 ADR-0025）。

## 背景

既有工作流允许 intake 在 context.json 不存在时继续执行，也把上下文创建、目录建立和研究产物写入留给 Agent 自行安排。实际运行中可能先生成研究计划、来源索引甚至报告，之后才补建 context.json。这会导致共享上下文缺失、工作目录结构不统一、运行记录没有稳定入口，也无法用结束时的完整性检查证明研究一开始就按协议启动。

## 决策

1. 持续性研究必须先初始化研究工作目录；一次性查询仍可不建立主题档案。
2. context.json 是持续性研究初始化的第一个文件，模板内置于 `.scripts/research-workdir.js`。初始化脚本先写根 context.json，再建立标准目录：raw/search-responses/、raw/sources/、raw/original/、derived/、evidence/、analysis/、runs/。
3. npm run gate:research -- init 是创建其它研究文件的前置条件。若目录已有其它文件却没有 context.json，初始化脚本拒绝自动补建，以免把事后修复伪装成正确初始化。
4. context.json 已存在时初始化具有幂等性：校验 context_id、topic.slug 和 JSON 结构，保留已有内容，并补齐缺失的标准目录。
5. 每一轮正式研究在写入本轮其它文件之前，必须先创建 runs/<run-id>/run.json 并登记到 context.json.execution。运行 ID 唯一；重复初始化不能覆盖既有运行。
6. 确定性检查由 Node.js 脚本执行：intake、plan、sources、analysis、report、delivery 各有阶段 Gate；gate all 对整个 topics/ 执行初始化结构校验。
7. 脚本 Gate 只判断结构、路径、枚举、文件存在性、运行登记和 Gate 决策，不判断研究问题是否有价值、来源是否支持主张、反证是否充分或报告推理是否成立。语义质量仍由 research-gate 及必要的领域专家负责。
8. 持续性研究的标准目录使用 .gitkeep 纳入 Git；原始材料与派生产物分开保存。一次性查询无需为了目录结构而创建主题档案。

## 目录与流程

\`\`\`text
topics/<topic-slug>/
  context.json
  raw/
    search-responses/
    sources/
    original/
  derived/
  evidence/
  analysis/
  runs/
    <run-id>/
      run.json
      research-plan.md
      source-index.md
      analysis.md
      report.md
      no-ai-slop-review.json（报告通过 no-ai-slop 检查后生成，见 ADR-0026）
      gate-reviews.md
\`\`\`

执行顺序：

\`\`\`sh
npm run research:init -- ./topics/<topic-slug> --title "..." --question "..."
npm run gate:research -- init ./topics/<topic-slug>
npm run gate:research -- intake ./topics/<topic-slug>
npm run research:run:init -- ./topics/<topic-slug> --run <run-id>
# 按阶段建立产物并通过 gate:research plan / sources / analysis / report / delivery
\`\`\`

## 影响

- 新研究在最早阶段就拥有唯一、可读、可校验的共享上下文。
- 所有研究 Agent 在相同的目录契约下协作，原始来源不会混入派生文件。
- 运行清单先于本轮产物存在，便于审计和增量恢复。
- 结构性错误尽早失败，而不是到最终报告阶段才被发现。
- 需要宿主 Agent 按流程调用脚本；本 ADR 不引入 Workflow Runtime，也不自动编排模型。
