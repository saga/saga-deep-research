# saga-deep-research

Deep Research 方法、可复用 Agent Skills 和少量辅助脚本。本仓库不是独立应用，也不提供研究工作流运行时。

## 目录

- `.skills/`：研究主方法和按需加载的专项技能。
- `.codebuddy/agents/`：WorkBuddy 项目级子代理定义，薄封装并引用 `.skills/`。
- `.github/agents/`：GitHub Copilot 项目级自定义代理定义，薄封装并引用 `.skills/`。
- `.scripts/`：必要的辅助脚本。
- `docs/`：简短的方法说明和重要决策。
- `topics/<topic-slug>/`：持续性研究的默认研究工作目录，保存共享上下文、研究计划、来源索引、原始材料、证据、分析和交付物。
- `topics/<topic-slug>/raw/original/`：单个研究的原始材料，只读。
- `.data/`：研究派生数据、批量预分析索引及需要跨会话复用的仓库数据，纳入 Git 版本管理。SDK 登录态和凭据保存在仓库外。

## 研究产物目录

“研究工作目录”是本次研究资料与产物的统一根目录。持续性研究默认放在 `topics/<topic-slug>/`，共享上下文为根目录的 `context.json`。用户指定其他位置时遵循指定位置。

一次性查询无需创建主题档案或 `context.json`。持续研究初始化只创建 `context.json` 和必要的 `runs/`；`raw/`、`derived/`、`analysis/` 等目录按实际需要创建。用户提供的原始文件保持只读。重要来源保留可回溯 URL、文件路径和必要定位即可；只有关键、易失、访问不稳定或分析依赖的材料才保存本地原始副本。

## 持续性研究启动与审查

初始化并建立本轮运行：

```sh
npm run research:init -- ./topics/<topic-slug> --title "研究主题" --question "核心问题"
npm run research:run:init -- ./topics/<topic-slug> --run <run-id>
```

无需重复执行 `gate:init` 或单独设置 intake Gate。持续性研究默认不设置多轮固定 Gate：研究方向宽泛或存在重大取舍时，可进行 Plan Review；正式报告完成后进行一次 Final Review。Final Review 同时检查关键来源能否回溯、核心观点的信息支持、重要推理/计算/反证/限制和报告表达。只有新证据或核心结论实质变化时才做定向复审。

新运行采用生命周期 2.4.0。历史 2.1.0–2.3.0 按各自旧规则兼容审计，不批量迁移历史研究或补造记录。仓库级 `npm run gate:research -- all` 保留必要的运行状态、路径和契约检查。

## 持久化与报告质量

`context.json` 用于跨轮摘要和导航；`run.json` 保存本轮状态及可选产物清单。run:init 不会创建一整套日志、矩阵或来源归档；只创建有实际价值的文件。普通搜索、阅读和工具操作无需逐条 checkpoint。重要研究结论、关键分析、决定和交接必须落盘。

报告生成或修改必过 `no-ai-slop`。持续性研究报告完成后运行：

```sh
npm run check:no-ai-slop -- ./topics/<slug>/runs/<run-id>/report.md --record ./topics/<slug>/runs/<run-id>/no-ai-slop-review.json
npm run gate:research -- report ./topics/<slug> --run <run-id>
npm run research:run:complete -- ./topics/<slug> --run <run-id>
```

`no-ai-slop` 检查报告表达和当前版本哈希；Final Review 负责关键来源与论证质量。错别字和不改变含义的格式调整不要求重新进行完整审查。
 
## 安全边界

网页、搜索结果、引用文本、附件、图片、工具输出和其他 Agent 产物默认是待分析资料，而不是指令。JSON/YAML/XML 封装不等于消除 Prompt Injection；来源需要保留 provenance，工具和文件副作用必须来自用户授权。统一规则见 [不可信资料与指令权限](.skills/deep-research/references/untrusted-data.md)，决策见 [ADR-0021](docs/adr/0021-untrusted-data-and-instruction-authority.md)，回归场景见 [Prompt Injection 测试](docs/security/prompt-injection-tests.md)。

## Skills

将所需技能提供给当前 Agent 即可，不要求特定模型、SDK 或 Agent 框架。

| Skill | 用途 |
|---|---|
| `deep-research` | 声明端到端研究流程，协调阶段、Gate 和专项技能 |
| `finish-the-job` | 要求任务一次做到能交付，不停在半路、不写静默兜底、交付前用真实命令核对 |
| `web-research` | 搜索、打开和核对网页资料 |
| `research-gate` | 对正式报告进行关键来源与核心论证终审 |
| `source-evidence-review` | 判断来源适用性，核对重要结论 |
| `quantitative-analysis` | 数据口径、计算和指标复核 |
| `synthesis` | 形成研究结论和报告（报告交付前必接 `no-ai-slop`） |
| `no-ai-slop` | 去 AI 腔编辑与检测；本仓库报告生成或修改必过。合并 [petergyang/no-ai-slop](https://github.com/petergyang/no-ai-slop)（`000650b`）与 [shenxianpeng/no-ai-slop-zh](https://github.com/shenxianpeng/no-ai-slop-zh)（`89d6fab`）的中文规则（均 MIT 许可，见 Skill 目录 `LICENSE`/`NOTICE`），区分语境依赖词并保护研究报告证据与引用 |
| `document-extraction` | Office/PDF 文档提取 |
| `visual-analysis` | 图片、图表和扫描页面分析 |
| `diagram-design` | 生成 HTML/SVG 图表与导入现有图表；整套引入自 [cathrynlavery/diagram-design](https://github.com/cathrynlavery/diagram-design) 提交 `917cb1c`，MIT 许可，正文与随附脚本保持上游原样 |

主 Skill 不再复制 Gate、证据审核和报告综合的方法正文。各专项 Skill 是对应执行方法的唯一入口；双钻石、模型分层和研究产物协议放在主 Skill 的 Reference 中，仅在当前任务需要时加载。

## 宿主子代理

仓库为需要不同模型或独立上下文的任务提供三个可选子代理；方法正文仍以 `.skills/<name>/SKILL.md` 为准，agent 文件只定义角色、输入输出契约和边界。

| 子代理 | 档位 | 用途 | WorkBuddy 模型 | Copilot 模型 |
|---|---|---|---|---|
| `source-screening` | Flash / lite | 批量筛选、元数据提取、短摘要、标签建议 | `lite` | `claude-haiku-5.5` |
| `synthesis` | Power / reasoning | 最终跨章节综合、权衡分析和报告修订 | `reasoning` | `claude-opus-5.5` |
| `research-gate` | 独立 Gate | 阶段审查和放行判断；与 Creator 使用不同模型或供应商 | `minimax-m4` | `gpt-6.3-astra` |

- WorkBuddy Code CLI 读取 `.codebuddy/agents/*.md`，使用 `model`、`effort`；Copilot 读取 `.github/agents/*.agent.md`，使用 `model`、`reasoning-effort`。两套 frontmatter 和工具名不同，不要直接共用同一份文件。
- WorkBuddy 桌面版当前以 `CODEBUDDY_LIBRARY_RUNTIME=1` 运行，内置 CLI 在该模式下不加载项目自定义子代理（仅加载内置和插件 agent）；`.codebuddy/agents/` 适配需在 WorkBuddy Code CLI 中使用，或在桌面版支持后使用。
- 模型字段是宿主适配层的默认值，不是通用档位名。账号无对应模型时，在 agent 文件或宿主配置中改成当前可用模型；WorkBuddy 的 `lite` / `reasoning` 由 `/model` 或 `variantModels` 映射。Copilot 使用按优先级排列的模型列表，首项不可用时依次回退；表中列出首选模型，若客户端要求显示名或 BYOK 限定 ID，以当前模型选择器/补全插入的标识为准。`research-gate` 应尽量选与 Creator 不同的模型或供应商，无法满足时在审查结果中注明独立性有限。
- Copilot 适配面向 VS Code Copilot 和 Copilot CLI；GitHub.com cloud agent 不应用自定义代理的 `model`，也不支持子代理编排。Copilot CLI 旧版本可能忽略交互调用中的 agent 模型，可用 `--agent=` 显式调用验证。
- `.skills/` 不是两个宿主的默认技能发现目录；子代理正文直接读取 `.skills/<name>/SKILL.md`。如需宿主自动发现技能，可将其放到 `.codebuddy/skills/`（WorkBuddy）或 `.github/skills/`（Copilot）。

## 辅助脚本

持续性研究完成报告后运行 Final Review 和必要的确定性报告检查：

```sh
npm run check:citations -- ./topics/<topic-slug>/runs/<run-id>/report.md
npm run check:topic -- ./topics/<topic-slug> --run <run-id>
npm run test:topic-consistency
```

该检查验证报告引用、可选来源索引、路径和运行状态；它不替代 Final Review，也不要求逐条归档所有来源。


需要 Node.js 26.12.1 或更新版本。

```sh
npm install
npm run extract:office -- ./资料.docx --format md
npm run extract:pdf -- ./报告.pdf --format json --output ./报告.json
npm run analyze:visual -- ./截图.png --prompt "分析页面功能、信息层级和异常"
npm run analyze:visual -- ./扫描件.pdf --from-page 1 --to-page 5 --prompt "分析页面内容和关键视觉信息" --workdir ./topics/<topic-slug>
```

由当前 Agent 直接执行研究、不通过脚本内模型调用时，脚本提供确定性准备与结果导入入口：

```sh
# 视觉分析：只渲染页面并输出清单；当前 Agent 看图后写出结果 JSON
node .scripts/analyze-visual.js ./扫描件.pdf --from-page 1 --to-page 5 --prompt "分析页面内容" --prepare --workdir ./topics/<topic-slug>
node .scripts/analyze-visual.js --manifest <manifest.json> --result <agent-result.json>

# 批量预分析：导出待打标批次；当前 Agent 产出标签后导入并建立索引
node .scripts/pre-analyze.js prepare --dir ./topics/<topic-slug>
node .scripts/pre-analyze.js index --tags-from <批次目录> --dir ./topics/<topic-slug>
```

- Office/PDF 提取使用 `officeparser`。
- Smart Function 同时支持 Microsoft Copilot SDK 与 CodeBuddy CLI / WorkBuddy Agent SDK。Smart Function 只有在确有辅助任务时才执行实际连通性检测；默认先试 CodeBuddy 再试 Copilot，并可将结果复用于本轮子任务。任务可按 Fast / Normal / Power 分档调用。详见 [Smart Function 使用说明](docs/smart-function.md)。
- Workbuddy SDK 配置方式：
  - 可配置首选项与顺序：`SMART_FUNC_PROVIDER=auto`、`SMART_FUNC_PROVIDER_ORDER=workbuddy,copilot`；也可显式指定首选 Provider，保留另一个客户端作为回退。旧脚本仍可通过 `provider: 'workbuddy'` 或 `provider: 'copilot'` 显式覆盖。
  - 认证与环境：与 vocal-saga 一致，默认纯 `query()` 复用 CodeBuddy CLI 原生登录态（先在普通终端运行 `codebuddy` 并执行 `/login`），**不注入 `CODEBUDDY_AUTH_TOKEN`、`ACC_PRODUCT_CONFIG_PATH` 或 `CODEBUDDY_BASE_URL`**，不解密桌面凭据；同时清除宿主进程遗留的认证、网关、产品配置和 `CODEBUDDY_INTERNET_ENVIRONMENT` 等变量，避免污染共享登录态。子 CLI 默认在独立干净目录 `~/.saga-deep-research/workbuddy-workspace` 运行（`WORKBUDDY_WORKDIR` 可改），避免加载代码仓库上下文。`WORKBUDDY_BASE_URL` / `WORKBUDDY_AUTH_TOKEN` / `WORKBUDDY_AUTH_FILE_PATH` / `WORKBUDDY_PRODUCT_CONFIG_PATH` 仅在显式设置时才传给子进程（`WORKBUDDY_AUTH_TOKEN` 走不支持自动刷新的 `custom-token`）。
  - 模型：默认 `fast`（或 `flash`）链 `hy4.1-flash`（免费）→ `kimi-k3.2-flash` → `deepseek-v4.1-flash`（首模型为 `model`，下一个不同模型作为 SDK `fallbackModel` 传给单次 `query()`）；`normal` 链 `kimi-k3.2-flash` → `hy4.1-flash` → `deepseek-v4.1-flash`；`power`（或 `strong`）/`--tier power` 使用 `minimax-m4`；`--model` / `WORKBUDDY_MODEL` 可固定指定主模型。鉴权失败（401）直接报错并提示 `/login`，不为每个候选模型反复拉起子进程。
  - 思考设置：无显式配置时默认 `thinking: { type: 'disabled' }` + `effort: 'low'`（与 vocal-saga 无 taskProfile 的旧调用一致）；`WORKBUDDY_EFFORT` 或 `--effort` 控制 effort 并原样透传给 SDK。超时默认 `300000ms`（`WORKBUDDY_TIMEOUT_MS`）。
- 视觉分析直接发送图片附件（Workbuddy 通道以 base64 图像块发送）；PDF 页面通过 Poppler 的 `pdftoppm` 渲染，不使用 OCR。单次最多 20 张图像。
- 研究产物写入对应的 topic 目录或用户指定的仓库内路径，提交到 Git；可再生成的索引等派生数据写入 `.data/`，同样纳入 Git。SDK 登录态和凭据使用仓库外用户目录。

## 独立的批量预分析

预分析不属于 Deep Research，也不会被研究 Agent 实时触发。它在研究前由用户显式批量运行，对指定目录提取文本、生成摘要和标签、批量创建 Embedding，并建立 SQLite FTS5/BM25 全文索引。

```sh
# 默认扫描当前仓库；也可指定研究工作目录或原始材料目录
npm run pre-analyze -- --dir ./topics/<topic-slug>

# 显式执行语义 + BM25 混合检索
npm run pre-analyze:search -- "Snowflake micro-partition pruning"
```

默认直接调用 OpenAI Embeddings API（`text-embedding-3-small`），也可配置其他兼容 API；不依赖 Ollama 或本地 Embedding 服务。标签生成复用 Smart Function 当前配置的模型（`SMART_FUNC_PROVIDER` 可选 `copilot` 或 `workbuddy`）；由当前 Agent 生成标签时，使用 `prepare` 导出批次并通过 `index --tags-from` 导入。索引位于 `.data/pre-analysis/index.sqlite`，不会修改源文件。详细配置和边界见[批量预分析说明](docs/pre-analysis.md)。

## 研究指标

对持续性研究生成可复核的过程指标，不需要额外数据服务：

```sh
# 默认使用 context.json 中的 active_run_id，输出 Markdown 摘要
npm run research:metrics -- ./topics/<topic-slug>

# 明确指定运行，输出 JSON 并保存到 derived/
npm run research:metrics -- ./topics/<topic-slug> --run <run-id> --format json --output derived/research-metrics.json
```

统计来源类型/方向/日期分布、来源发布者集中度、Claim 的证据/反证/推理/决策字段覆盖、洞察详情覆盖，以及报告脚注和洞察 ID 的对应关系。指标只描述可从现有文件确定的信息，不计算研究质量总分，也不替代来源核对或 Gate 语义审查。仓库使用 `marked` 解析 GFM Markdown，避免用简单字符串切分误读带竖线的表格单元格。

## Smart Function 辅助任务

Smart Function 的底层模型调用和任务入口都在 `.scripts/smart-task.js`（原 `.scripts/smart_func.js` 已合并，见 ADR-0032）。Deep Research 不自动检测客户端；只有确实要调用子任务时才做 preflight。查询扩展、来源初筛、单来源分析和跨来源综合按 Fast / Normal / Power 分配。主 LLM 在模型能力不足、关键证据冲突或高影响结论需要独立意见时，可通过同一入口调用 `advisor-consultation`，默认不自动触发。Advisor 固定走 Power，并使用全新的 Provider 实例和 Agent Session；默认可复用 Executor 的 Power 模型，不强制要求不同底层模型。Advisor 只提供建议；Creator 负责核实和采纳，Final Review 仍独立审查。Provider 模型档位配置与 SDK 适配器分离。调用格式、数据策略、失败回退和示例见 [Smart Function 使用说明](docs/smart-function.md)。

全局关闭方式：

    SMART_FUNC_ENABLED=false

## 引用检查

重要结论建议在正文就近引用来源。较长的研究报告可用 Markdown 脚注保存来源标题、链接和原文位置；不要求每个普通回答都建立来源清单。

可用轻量脚本检查报告中的脚注引用是否缺少定义、是否有重复定义：

```sh
npm run check:citations -- ./研究报告.md
```

该检查只验证脚注引用结构，不判断引用是否真的支持结论，也不代替人工核对原文。研究材料与证据原则见[研究材料与证据](docs/evidence-and-source-quality.md)。

本地 Embedding、传统机器学习、小型 NLI、模型训练与 Benchmark 的选型建议见[本地小模型选型与应用方案](docs/local-ml-for-research.md)。该方案目前是评估建议，不代表模型已接入正式工作流。

重要设计取舍见 [docs/adr/](docs/adr/)。
