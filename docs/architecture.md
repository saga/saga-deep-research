# 仓库结构

本仓库只维护 Deep Research 方法、Agent Skills、必要的辅助脚本和简短文档，不提供应用运行时。

| 目录 | 用途 |
|---|---|
| \`.skills/\` | 主研究方法和按需使用的专项技能 |
| \`.codebuddy/agents/\` | WorkBuddy 项目级子代理定义，薄封装并引用 \`.skills/\` |
| \`.github/agents/\` | GitHub Copilot 项目级自定义代理定义，薄封装并引用 \`.skills/\` |
| \`.scripts/\` | Smart Function、Office/PDF 提取、视觉分析、批量预分析和引用结构检查脚本 |
| \`docs/\` | 方法说明和 ADR |
| \`topics/<topic-slug>/\` | 持久研究工作目录，保存该主题的共享上下文、研究计划、来源索引、证据、研究材料和交付物 |
| \`sample_topic/context.json\` | 新研究主题的共享上下文模板 |
| \`original/\` | 原始材料，只读 |
| \`.data/\` | 研究派生数据、批量预分析索引和需要跨会话复用的仓库数据，纳入 Git 管理 |

## Skill 组织

主入口为 \`.skills/deep-research/SKILL.md\`。主 Skill 定义完整端到端研究闭环：研究问题与方向设计、用户确认、广泛资料搜集、来源索引、证据分析、报告编写和多轮迭代，并定义双钻石发散/收敛、阶段 Gate 和 Flash / Normal / Power 模型分配策略。专项技能只处理具有独立价值的执行环节。来源分类、主张映射和证据评价合并为来源与证据审查；网页搜索和网页提取合并为网页研究；Office 与 PDF 提取合并为文档提取。

\`.skills/research-gate/\` 提供独立 Gate Agent 的统一审查方法，按阶段检查研究简报、方向、资料覆盖、来源索引、证据、报告和是否继续研究。它是可复用的审查 Skill，不是新的运行时或调度器。

每个技能目录包含 \`SKILL.md\`，使用 YAML frontmatter 声明与目录名一致的 \`name\` 和简洁的 \`description\`。Skills 使用普通 Markdown，不绑定特定模型、SDK 或 Agent 框架。

## 宿主 Agent 适配

为让宿主按任务使用不同模型，仓库提供三个可选子代理的薄封装：\`research-gate\`（独立 Gate）、\`source-screening\`（Flash/lite 批量初筛）和 \`synthesis\`（Power/reasoning 最终综合）。它们只定义角色、输入输出契约和边界，方法正文仍引用 \`.skills/<name>/SKILL.md\`。

- WorkBuddy Code CLI 读取项目级 \`.codebuddy/agents/*.md\`，使用 \`model\`、\`effort\` 等字段；WorkBuddy 桌面版当前以 \`CODEBUDDY_LIBRARY_RUNTIME=1\` 运行，内置 CLI 在该模式下不加载项目自定义子代理，仅加载内置和插件 agent。
- GitHub Copilot 读取 \`.github/agents/*.agent.md\`，使用 \`model\`、\`reasoning-effort\` 等字段。
- 两边 frontmatter 和工具名不同，不能直接共用同一份文件；同名子代理保持相同职责和输出契约。
- 宿主不支持子代理、模型不可用或用户未启用时，由主 Agent 按同等角色执行并记录限制。Copilot cloud agent 不应用自定义代理的 \`model\`，也不支持子代理编排；该适配面向 VS Code Copilot 和 Copilot CLI。
- 子代理只写主 Agent 指定的输出路径，不并发覆盖 \`context.json\`、来源索引或报告；共享上下文由主 Agent 合并。

## 研究工作目录

在本仓库开展的持续性研究默认使用 \`topics/<topic-slug>/\`。主题目录由研究主题而不是会话临时 ID 命名，方便跨会话继续研究和维护。用户明确指定其他位置时，以用户指定为准。持续性或资料较多的研究应保存研究计划、来源索引和报告；详细证据、数据和分析按需组织，不强制创建固定的子目录结构。

根目录 \`sample_topic/context.json\` 只作为新主题模板。不要将研究输出写入模板目录。研究产物写入仓库后由 Git 管理；\`.data/\` 不是忽略目录，短期临时文件和 SDK 私密运行状态放在仓库外。

## 辅助脚本

- \`.scripts/smart_func.js\`：Prompt + 文本/图像上下文的结构化模型调用。
- \`.scripts/providers/copilot.js\`：Smart Function 使用的 Copilot SDK 适配代码。
- \`.scripts/providers/workbuddy.js\`：Smart Function 使用的 Workbuddy（\`@tencent-ai/agent-sdk\`）适配代码，含模型回退链、思考设置与结构化输出处理。
- \`.scripts/extract-office.js\`、\`.scripts/extract-pdf.js\`：文档提取入口，共用文档处理代码。
- \`.scripts/analyze-visual.js\`：图片或 PDF 页面视觉分析；PDF 页面由 Poppler 渲染，不执行 OCR。
- \`.scripts/pre-analyze.js\`：独立的批量材料预分析、标签生成、Embedding、FTS5/BM25 和混合检索。
- \`.scripts/check-citations.js\`：检查 Markdown 脚注引用是否缺少定义、是否重复或未被引用；不判断引用的语义正确性。

调用方 Agent 直接承担语义分析时，\`analyze-visual.js --prepare / --result\` 与 \`pre-analyze.js prepare / index --tags-from\` 把视觉分析与打标拆成「脚本准备输入、Agent 产出结果、脚本校验落盘」；脚本内的 Smart Function 适配器继续保留，用于不带这些参数的直接调用。

## 执行边界

调用方 Agent 负责 Deep Research 的研究执行、模型选择、Gate 调用和报告组织；脚本只执行确定性检查，`research-gate` Skill 提供独立语义审查规则。宿主可通过 `.codebuddy/agents/` 或 `.github/agents/` 的子代理定义按角色选择模型；本仓库不实现第二套研究编排流程，也不提供脚本级 Flash / Normal / Power 自动路由。

批量预分析是独立的离线准备工具，由用户显式运行。它只生成本地材料索引，不参与 Deep Research 调度，不会在研究请求中自动运行。Embedding、标签和全文索引写入 \`.data/pre-analysis/index.sqlite\`。

\`original/\` 是只读输入。辅助脚本只读取原始文件；需跨会话复用的派生数据和索引写入 Git 管理的 \`.data/\`，研究产物写入 \`topics/<topic-slug>/\` 或用户指定的输出位置。临时文件和认证状态不放入仓库。
