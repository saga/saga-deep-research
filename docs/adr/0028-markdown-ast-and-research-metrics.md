# ADR-0028：使用 Markdown AST 做确定性检查并增加研究指标

- 状态：已采纳
- 日期：2026-12-30
- 相关实现：\`.scripts/lib/markdown.js\`、\`.scripts/lib/research-contract.js\`、\`.scripts/check-citations.js\`、\`.scripts/check-topic-consistency.js\`、\`.scripts/check-report-quality.js\`、\`.scripts/research-metrics.js\`、\`.scripts/research-workdir.js\`
- 相关规范：\`.skills/research-gate/SKILL.md\`、\`.skills/quantitative-analysis/SKILL.md\`、\`.skills/deep-research/references/research-artifacts.md\`

## 背景

旧的来源索引和洞察图检查用字符串 \`split("|")\` 解析 Markdown 表格，无法可靠处理转义竖线或代码片段。脚注、标题和正文结构也由多个脚本各自用正则识别，重复实现容易产生不同结果。

报告质量检查曾把正文段落数量、因果提示词数量、列表/表格比例和洞察数量作为硬门槛。这些数字只能描述文本结构，不能证明论证质量，容易诱导作者为满足阈值而扩写。

研究过程已经保存来源索引、Claim 矩阵、洞察图和报告，但尚未有统一命令统计这些文件里的覆盖和缺口。

## 决策

1. 增加 \`marked\` 作为 Markdown 解析依赖，统一启用 GFM。它用于读取 Markdown token 和表格，不用于生成或改写用户资料。
2. \`.scripts/lib/markdown.js\` 集中处理表格、标题、段落和脚注 token；引用脚本、主题一致性检查、报告质量检查和研究指标共用该模块。
3. \`.scripts/lib/research-contract.js\` 集中定义生命周期状态、Gate 状态、来源状态、目录要求、UTC 时间、路径边界和文件 SHA-256 校验函数，供阶段 Gate 与跨文件检查共用。
4. 新增 \`npm run research:metrics\`，统计来源分布/日期/发布者集中度、Claim 字段覆盖、洞察详情覆盖、脚注和洞察 ID 对应关系。输出 Markdown 或 JSON。指标仅描述可确定的结构化记录，不生成综合质量分数，不判断来源可信度、相互独立性或证据支持关系。
5. 报告质量脚本继续阻断缺少执行摘要、缺少分析章节、洞察结构不完整、没有可追溯洞察或报告完全没有引用洞察 ID 等明确结构缺陷。正文段落数、因果提示词数、列表/表格比例和结论列表数量改为 warning/metrics，不再阻断 Gate。
6. 新运行通常形成至少三条洞察。若研究范围很窄，只有一到两条洞察，Gate 4 必须在对应的 \`context.execution.gate_reviews[]\` 记录中填写 \`insight_exception.reason\` 与 \`insight_exception.scope_basis\`，各至少 20 个字符。脚本检查记录存在，Gate 仍需判断理由是否充分。
7. \`gate:research\` 转发报告质量 warning，不把它们当作失败。
8. GitHub Actions 增加 Markdown 解析与研究指标测试，原有阶段命令和 Gate 顺序保持不变。

## 不采纳的方案

- 不引入完整 \`unified\` 插件链；当前只需要稳定解析和 token 读取，\`marked\` 更轻。
- 不引入 pandas、NumPy、SciPy 或新的 Python 运行时依赖；当前计数、日期和分布统计由 Node 内置能力完成。
- 不构建来源可信度总分或研究质量总分；没有可验证依据的统一评分会制造虚假的精确性。
- 不让脚本判断来源是否支持结论、反证是否有分量或洞察是否有价值；这些仍由 Gate 语义审查负责。

## 影响

- Markdown 表格和脚注检查有统一解析方式，减少文本切分造成的误判。
- 报告质量 Gate 更关注结构缺失，而非字数和词语数量；报告可以更短，只要论证完整。
- 窄范围研究可以合理保持少量洞察，但必须由 Gate 记录范围理由。
- \`research:metrics\` 提供可复算的结构统计，方便在 Gate 4/5 前发现来源覆盖和证据记录缺口。
- 旧研究报告和历史运行不作批量改写。

## 2026-12-31 修订：取消洞察数量门槛

原决策第 6 项要求“通常至少三条洞察”，并为一到两条洞察设置 `insight_exception` 结构化例外。实施后发现，该规则让数量而非论证充分性成为约束，容易诱发拆分洞察和填写程序性理由，也与本 ADR 已取消段落/因果词等计数硬门槛的原则不一致。

现取消固定最低洞察数量及 `insight_exception` 字段要求：

- 脚本只检查洞察图中至少存在一条带稳定 ID 的可追溯洞察，保证报告引用有落点。
- Gate 4 根据研究问题的范围、独立判断的数量、证据和解释是否充分来判断分析质量；不得要求为了达到数量而拆分或补写洞察。
- 研究范围窄并不自动降低证据标准；洞察多也不自动代表质量更高。

这是对第 6 项的替代，不改变洞察图、Claim-Evidence 矩阵和 Gate 4 的语义职责。