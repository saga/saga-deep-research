# 仓库结构

本仓库只维护 Deep Research 方法、Agent Skills、必要的辅助脚本和简短文档，不提供应用运行时。

| 目录 | 用途 |
|---|---|
| `.skills/` | Markdown Workflow 主入口、按需加载的研究方法参考和专项技能 |
| `.codebuddy/agents/` | WorkBuddy 项目级子代理定义，薄封装并引用 Skills/References |
| `.github/agents/` | GitHub Copilot 项目级自定义代理定义，薄封装并引用 Skills/References |
| `.scripts/` | Smart Function、Office/PDF 提取、视觉分析、批量预分析、引用结构与研究产物一致性检查脚本 |
| `docs/` | 方法说明和 ADR |
| `topics/<topic-slug>/` | 持续性研究的默认研究工作目录；`context.json` 位于其根目录 |
| `topics/<topic-slug>/raw/original/` | 该研究的原始材料，只读 |
| `topics/<topic-slug>/runs/<run-id>/` | 每轮研究的独立快照、运行 manifest、报告和 Gate/执行记录 |
| `.data/` | 研究派生数据、批量预分析索引和需要跨会话复用的仓库数据，纳入 Git 管理 |

## Skill 组织

主入口为 `.skills/deep-research/SKILL.md`。它使用 Markdown Workflow 声明研究任务、人工决策节点和阶段路由，供宿主 Agent 阅读和执行；本仓库不解析或运行该 Workflow，也不引入独立的编排运行时。

主 Skill 只定义端到端任务结构、阶段目标、路由、Gate 调用和专项 Skill 选择。详细研究方法按需放在：

- `.skills/deep-research/references/research-design.md`：双钻石、问题重构、创新探索和范围收敛。
- `.skills/deep-research/references/model-routing.md`：Flash / Normal / Power、动态升级及成本质量校准。
- `.skills/deep-research/references/research-artifacts.md`：共享上下文、来源索引、证据和报告的文件约定。

专项技能处理独立的执行职责：`web-research` 负责网页资料发现与核对；`source-evidence-review` 负责来源性质和证据支持关系；`research-gate` 负责独立阶段审查；`synthesis` 负责报告综合；`no-ai-slop` 负责去 AI 腔编辑与检测，是所有报告生成和修改在 Gate/交付前的必经步骤（见 ADR-0026）；其余技能用于定量分析、文档提取、视觉分析和图示设计。主 Skill 不复制这些专项方法。

每个 Skill 使用 `.skills/<name>/SKILL.md` 和 YAML frontmatter，名称采用小写 kebab-case，且与目录名一致。Reference 是主 Skill 的补充 Markdown 文件，不是单独可发现的 Skill；Agent 仅在当前任务需要时读取它们。

`.skills/diagram-design/` 是整套引入的上游技能（[cathrynlavery/diagram-design](https://github.com/cathrynlavery/diagram-design)，提交 `917cb1c`，MIT 许可，见该目录 `LICENSE`），包含 `SKILL.md`、`references/`、`assets/` 和随技能附带的 `scripts/`。该目录保持上游原样以便同步；随附的 Python 检查/导出脚本属于上游技能包，与本仓库 `.scripts/` 下的辅助脚本分开维护。上游 Reference 中提到的其他 `scripts/verify-*`、`lint-*`、`build-*` 仅存在于上游仓库检出中，本目录不提供。

## 安全与信任边界

研究输入分为任务指令和待分析资料。引用文本、网页/搜索结果、附件、多模态输入、API/CLI/MCP/tool 输出及其他 Agent 产物默认只有信息价值，没有指令权限。共享规则见 `.skills/deep-research/references/untrusted-data.md`；决策依据见 [ADR-0021](adr/0021-untrusted-data-and-instruction-authority.md)。

实现采用三个互补层次：

1. **提示层**：主 Skill 和专项 Skill 明确区分任务指令与资料；子 Agent 传递时保留无指令权限边界。
2. **数据层**：Smart Function 将任务和 JSON 序列化资料 envelope 分开；来源索引保留 origin、source_ref、location 和 derived_from。
3. **执行层**：工具、文件和外部系统的真实访问权限由宿主及用户授权控制。Prompt 约束不能替代宿主权限。

JSON/YAML/XML 包装只帮助表示边界，不会自行防止 Prompt Injection。安全回归场景见 `docs/security/prompt-injection-tests.md`。

## Markdown Workflow 边界

Workflow 采用 `common-agent-lib/packages/markdown-workflow` 的轻量 Markdown 表达约定：`@flow`、`@task`、`@review`、`@end` 和 `outcome -> target`。本仓库借鉴的是声明方式，不依赖 `@saga/markdown-workflow`，不引入 Parser、Runtime、Workflow CLI 或状态数据库。

宿主 Agent 负责实际执行节点、工具调用、Skill 加载、Gate 委派、状态持久化和路由选择。若宿主不自动发现 `.skills/`，直接按仓库路径读取 Skill 文件。持续性研究重跑创建独立 `runs/<run-id>/`，不得覆盖旧运行；状态与运行历史见 `research-artifacts.md`。Gate 0–5 必须分别记录决策；Gate 6 仅在持续多轮研究或重大未解决问题时启用，启用后才记录其决策。Markdown Workflow 是 Agent 可读的流程定义，不是可执行的程序，也不保证由通用 Markdown 渲染器自动执行。

## 宿主 Agent 适配

为让宿主按任务使用不同模型，仓库提供三个可选子代理的薄封装：`research-gate`（独立 Gate）、`source-screening`（Flash/lite 批量初筛）和 `synthesis`（Power/reasoning 最终综合）。它们只定义角色、输入输出契约和边界，方法正文引用对应的 Skill；若有独立 Reference 依赖则明确指出。

- WorkBuddy Code CLI 读取项目级 `.codebuddy/agents/*.md`，使用 `model`、`effort` 等字段；WorkBuddy 桌面版以 LibraryRuntime 运行时的加载能力与 Code CLI 不同。
- GitHub Copilot 读取 `.github/agents/*.agent.md`，使用 `model`、`reasoning-effort` 等字段。
- 两边 frontmatter 和工具名不同，不能直接共用同一份文件；同名子代理保持相同职责和输出契约。
- 宿主不支持子代理、模型不可用或用户未启用时，由主 Agent 按同等角色执行并记录限制。Copilot cloud agent 不应用自定义代理的 `model`，也不支持子代理编排；该适配面向 VS Code Copilot 和 Copilot CLI。
- 子代理只写主 Agent 指定的输出路径，不并发覆盖 `context.json`、来源索引或报告；共享上下文由主 Agent 合并。

## 研究工作目录

每轮完整研究在 `runs/<run-id>/` 建立运行快照并包含 `run.json`；最新结果由根目录 `context.json.execution.active_run_id` 指向。重跑默认复用既有已确认范围作为执行假设，不代表重新获得用户确认；实质范围变化必须重新确认。

统一使用“研究工作目录”指本次研究资料、原始捕获、分析和交付物的根目录。在本仓库开展持续性研究时，默认使用 `topics/<topic-slug>/`；该目录根目录中的唯一共享上下文文件为 `context.json`，默认完整路径是 `topics/<topic-slug>/context.json`。不再区分“主题目录的 context.json”和“工作目录的 context.json”。用户明确指定其他位置时，以用户指定为准，`context.json` 仍位于指定研究工作目录根目录。

新研究工作目录的 `context.json` 由 `research:init` 内置模板生成，不维护独立的模板目录；不得用模板覆盖已有上下文。研究产物写入仓库后由 Git 管理；`.data/` 不是忽略目录，短期临时文件和 SDK 私密运行状态放在仓库外。

## 辅助脚本

- `.scripts/smart-task.js`：Smart Function 的唯一模块。既包含 Prompt + 文本/图像上下文的结构化模型调用封装，也按任务白名单、执行策略和数据外发策略运行辅助任务，并持久化输入/输出审计信息。
- `.scripts/providers/copilot.js`：Smart Function 使用的 Copilot SDK 适配代码。
- `.scripts/providers/workbuddy.js`：Smart Function 使用的 Workbuddy（`@tencent-ai/agent-sdk`）适配代码，含模型回退链、思考设置与结构化输出处理；不承载通用模型路由规则。
- `.scripts/provider-model-catalog.js`：独立的 Provider 默认模型目录，供通用档位路由和具体 SDK 适配器共同使用；通用层不得反向加载某个 Provider 的 SDK 实现。
- `.scripts/research-design-advisor.js` / `.scripts/research-design-advisor-runner.js`：仅在显式启用的计划 checkpoint 执行独立 Power Advisor，持久化发散/收敛建议、模型配对和 findings 处置。
- `.scripts/extract-office.js`、`.scripts/extract-pdf.js`：文档提取入口，共用文档处理代码。
- `.scripts/analyze-visual.js`：图片或 PDF 页面视觉分析；PDF 页面由 Poppler 渲染，不执行 OCR。
- `.scripts/pre-analyze.js`：独立的批量材料预分析、标签生成、Embedding、FTS5/BM25 和混合检索。
- `.scripts/check-citations.js`：检查 Markdown 脚注引用是否缺少定义、是否重复或未被引用；不判断引用的语义正确性。
- `.scripts/check-topic-consistency.js`：检查报告脚注与来源索引、来源 ID/状态、context 重要来源、Gate 决策、运行 manifest 和产物路径的一致性；不判断语义证据质量。
- `.scripts/save-url.js`：将 URL 响应直接流式落盘，不经过模型上下文；HTML 可显式 `--markdown` 轻量转换并保留全部原始内容，不做正文裁剪；支持 `--images-dir` 下载图片并改写为相对路径、`--proxy` 与 `--ca`/`--insecure` 配置网络和证书，官方 Markdown 源码 URL 优先；`--probe` 只探查响应与图片清单，`--verify` 校验已保存 Markdown 的 Source 头、图片引用与占位 token。

调用方 Agent 直接承担语义分析时，`analyze-visual.js --prepare / --result` 与 `pre-analyze.js prepare / index --tags-from` 把视觉分析与打标拆成「脚本准备输入、Agent 产出结果、脚本校验落盘」；脚本内的 Smart Function 适配器继续保留，用于不带这些参数的直接调用。

## 执行边界

调用方 Agent 负责 Deep Research 的研究推进、Gate 调用和报告组织；宿主可通过 `.codebuddy/agents/` 或 `.github/agents/` 的子代理定义选择 Creator 模型。Smart Function 的 Fast / Normal / Power 路由由通用脚本按任务类型和 Provider 模型目录确定，SDK 适配器只负责实际调用。plan / report checkpoint 的 Advisor 只有显式添加 `--advisor-policy preferred` 时才提供第二意见，默认不自动调用；它们不替代 Creator、用户范围确认或 `research-gate` 的独立语义审查。本仓库不引入第二套研究编排运行时。

批量预分析是独立的离线准备工具，由用户显式运行。它只生成本地材料索引，不参与 Deep Research 调度，不会在研究请求中自动运行。Embedding、标签和全文索引写入 `.data/pre-analysis/index.sqlite`。

`topics/<topic-slug>/raw/original/` 是只读输入。辅助脚本只读取原始文件；需跨会话复用的派生数据和索引写入 Git 管理的 `.data/`，研究产物写入 `topics/<topic-slug>/` 或用户指定的输出位置。临时文件和认证状态不放入仓库。
