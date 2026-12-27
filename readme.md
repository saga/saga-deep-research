# saga-deep-research

Deep Research 方法、可复用 Agent Skills 和少量辅助脚本。本仓库不是独立应用，也不提供研究工作流运行时。

## 目录

- `.skills/`：Markdown Workflow 主入口、按需加载的研究方法参考和专项技能。
- `.codebuddy/agents/`：WorkBuddy 项目级子代理定义，薄封装并引用 Skills。
- `.github/agents/`：GitHub Copilot 项目级自定义代理定义，薄封装并引用 Skills。
- `.scripts/`：必要的辅助脚本。
- `docs/`：方法说明和重要决策。
- `topics/<topic-slug>/`：各研究主题的持久工作目录，保存上下文、研究计划、来源索引、证据、分析和交付物。
- `sample_topic/context.json`：新研究主题的共享上下文模板。
- `original/`：原始材料，只读。
- `.data/`：研究派生数据、批量预分析索引及需要跨会话复用的仓库数据，纳入 Git 版本管理。SDK 登录态和凭据保存在仓库外。

## 研究产物目录

在本仓库开展持续性研究时，默认在 `topics/<topic-slug>/` 中工作。每个主题使用自己的 `context.json`，并按需要保存研究计划、来源索引、来源材料、提取结果、数据、计算过程、分析草稿、图表和报告。用户明确指定其他目录时，遵循用户指定路径。

不要将 `sample_topic/` 模板目录当作实际研究项目。写入仓库的 Deep Research 产物（包括 `topics/` 和 `.data/`）均由 Git 管理；短期临时文件放在仓库外。Copilot/Workbuddy 的认证和本机秘密放在用户目录，不得提交。唯一只读的原始材料目录是 `original/`。

## 研究流程

入口是 `.skills/deep-research/SKILL.md`。主 Skill 使用 Markdown Workflow 声明任务节点、人工决策点和阶段路由；它是供 Agent 阅读和执行的流程定义，不依赖 Workflow Runtime。

**理解问题 → 设计方向 → 用户确认 → 资料搜集与索引 → 证据分析 → 报告迭代 → 判断继续或结束 → 交付。**

简单的一次性问题可直接查询和核实，不必机械执行完整流程。复杂或持续性研究通过 Gate 检查主要阶段；确定性检查交给代码，独立语义和证据审查由 `research-gate` 执行，实质范围变化由用户确认。

主 Skill 只定义流程与职责边界。详细方法按需读取：

| Reference | 内容 |
|---|---|
| `.skills/deep-research/references/research-design.md` | 双钻石、问题重构、创新探索、范围收敛和研究线索管理 |
| `.skills/deep-research/references/model-routing.md` | Flash / Normal / Power、动态升级和成本质量校准 |
| `.skills/deep-research/references/research-artifacts.md` | `context.json`、来源索引、证据和研究报告的产物约定 |

## Skills

将所需技能提供给当前 Agent 即可，不要求特定模型、SDK 或 Agent 框架。

| Skill | 用途 |
|---|---|
| `deep-research` | 声明端到端研究流程，协调阶段、Gate 和专项技能 |
| `web-research` | 搜索、打开和核对网页资料 |
| `research-gate` | 独立审查各阶段产物，决定放行、返工或阻塞 |
| `source-evidence-review` | 判断来源适用性，核对重要结论 |
| `quantitative-analysis` | 数据口径、计算和指标复核 |
| `synthesis` | 形成研究结论和报告 |
| `document-extraction` | Office/PDF 文档提取 |
| `visual-analysis` | 图片、图表和扫描页面分析 |
| `diagram-design` | 需要图示解释结构时使用 |

## 宿主子代理

仓库为需要不同模型或独立上下文的任务提供三个可选子代理。Agent 文件只定义角色、输入输出契约和边界；具体方法以对应 Skill 和 Reference 为准。

| 子代理 | 档位 | 用途 | WorkBuddy 模型 | Copilot 模型 |
|---|---|---|---|---|
| `source-screening` | Flash / lite | 批量筛选、元数据提取、短摘要、标签建议 | `lite` | `claude-haiku-5.5` |
| `synthesis` | Power / reasoning | 最终跨章节综合、权衡分析和报告修订 | `reasoning` | `claude-opus-5.5` |
| `research-gate` | 独立 Gate | 阶段审查和放行判断；尽量使用不同模型或供应商 | `minimax-m4` | `gpt-6.3-astra` |

- WorkBuddy Code CLI 读取 `.codebuddy/agents/*.md`，使用 `model`、`effort`；Copilot 读取 `.github/agents/*.agent.md`，使用 `model`、`reasoning-effort`。两套 frontmatter 和工具名不同，不要直接共用同一份文件。
- WorkBuddy 桌面版当前以 LibraryRuntime 运行，项目自定义子代理的加载能力与 Code CLI 不同；不要将 Code CLI 的支持情况直接推断为桌面版支持。
- 模型字段是宿主适配层的默认值，不是通用档位名。账号无对应模型时，在宿主配置中改成当前可用模型。Gate 应尽量选与 Creator 不同的模型或供应商，无法满足时注明独立性有限。
- Copilot 适配面向 VS Code Copilot 和 Copilot CLI；GitHub.com cloud agent 不应用自定义代理的 `model`，也不支持子代理编排。
- `.skills/` 不是两个宿主默认的技能发现目录；子代理正文直接读取对应 `.skills/<name>/SKILL.md`，必要时再读取指定 Reference。

## 辅助脚本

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
node .scripts/pre-analyze.js prepare --dir ./original
node .scripts/pre-analyze.js index --tags-from <批次目录> --dir ./original
```

- Office/PDF 提取使用 `officeparser`。
- Smart Function 默认使用 Microsoft Copilot SDK（配置 `COPILOT_GITHUB_TOKEN` 或 `GITHUB_TOKEN`，可选 `COPILOT_MODEL`、`COPILOT_HOME`）；也可切换到 Workbuddy SDK（`@tencent-ai/agent-sdk`）。
- Workbuddy SDK 配置方式：
  - 开关：`SMART_FUNC_PROVIDER=workbuddy`，或 `smartFunc({ provider: 'workbuddy', ... })`、`analyze-visual.js --provider workbuddy`。
  - 认证与环境：与 vocal-saga 一致，默认纯 `query()` 复用 CodeBuddy CLI 原生登录态（先在普通终端运行 `codebuddy` 并执行 `/login`），不注入 `CODEBUDDY_AUTH_TOKEN`、`ACC_PRODUCT_CONFIG_PATH` 或 `CODEBUDDY_BASE_URL`，不解密桌面凭据；同时清除宿主进程遗留的认证、网关、产品配置和 `CODEBUDDY_INTERNET_ENVIRONMENT` 等变量，避免污染共享登录态。子 CLI 默认在独立干净目录 `~/.saga-deep-research/workbuddy-workspace` 运行（`WORKBUDDY_WORKDIR` 可改）。
