# Smart Function 辅助任务使用说明

## 定位

Smart Function 是 Deep Research 使用的受限子 Agent 能力，底层复用现有 Copilot SDK 或 WorkBuddy SDK。实现集中在 `.scripts/smart-task.js`：同一模块提供底层模型调用封装和 `smart:task` 任务入口（原 `.scripts/smart_func.js` 已合并，见 ADR-0032）。主 Agent 仍负责研究流程、证据裁决和最终交付；Smart Function 可以承担部分独立研究子任务、提供反方分析和 Advisor 第二意见，但不签发 Gate，也不取代主 Agent 的责任。

适合交给 Smart Function 的工作应具备四个特点：

1. 任务边界明确，能写成单一任务指令。
2. 输入资料和数据范围明确。
3. 输出可以约束为 JSON，并定义必需字段。
4. 结果可以由脚本、原文抽查或主 Agent 复核。

CodeBuddy 默认模型映射为：Fast 使用 hy4.1-flash、kimi-k3.2-flash、deepseek-v4.1-flash 等 Flash 模型；Normal 使用 minimax-m4；Power 使用 DeepSeek-v4-pro、Qwen4-max。默认以 Fast 为主，Normal 仅用于少量需要更稳健判断的任务，Power 留给关键分析、关键审核和正式报告。显式环境变量配置优先于内置默认值。

推荐任务按 Fast / Normal / Power 分层：

- Fast：搜索词扩展、来源初筛、元数据提取、结构化字段提取。
- Normal：单来源分析、Claim-Evidence 关系初筛、资料比较和覆盖缺口分析。
- Power：研究问题挑战、研究方向扩展、反方解释、跨来源综合草案，以及正式报告初稿生成。

Smart Function 可以提出研究设计和综合建议，但主 Agent 必须核验依据、决定是否采纳，并亲自负责最终报告。Gate 放行和可由确定性脚本完成的工作不交给 Smart Function。

## 调用条件

`research:run:init` 不会自动调用外部模型。只有确定本轮确实要使用 Smart Function 时，才显式执行 `smart:preflight`，通过固定短请求测试 CodeBuddy CLI / WorkBuddy Agent SDK 与 Microsoft Copilot SDK；检测不发送研究主题、来源或用户材料。默认先试 CodeBuddy，失败后再试 Copilot。结果写入本轮 run 目录、`run.json.outputs` 和 `execution-events.jsonl`。`smart:task`（包括 Advisor 咨询）默认读取当前 active run 的检测结果，不再优先读取其他 run 的全局记录。

单次轻量研究不必为了形式执行检测。`local-only` 运行使用 `--local-only` 跳过外部检测。检测记录默认有效六小时，并分别保存到用户目录和本轮 run 目录。单独在 prompt 里提及 Smart Function 并不会触发调用；真正的调用动作是执行 `smart:task`。Advisor 不由 checkpoint 自动触发，由主 LLM 判断是否需要独立 Power 第二意见，再显式调用 `advisor-consultation`。

### 执行策略

- preferred：满足条件时尝试调用。调用失败、认证不可用或输出不合格时，失败记录落盘，主 Agent 可回退到自身处理或交由合适的子代理。
- required：只有用户明确要求必须使用 Smart Function 时才设置。调用不可用、失败、被禁用或输出不合格时，子任务标记 BLOCKED，不得静默换成其他通道。
- disabled：明确不调用，输出一条 skipped 记录。

### 数据策略

- public-research-material：只包含公开研究材料和非敏感任务信息。
- user-approved-external-processing：用户已明确批准把本次输入发送给所配置的外部模型。
- local-only：禁止向 Copilot / WorkBuddy 发送任何输入；脚本会跳过 preferred 调用，required 调用则阻断。

不要把个人敏感信息、凭据、访问令牌或未获准外发的机密数据发送到 Smart Function。配置文件中的 API Key 不能作为任务数据放入 context。

### 可用性与失败

仅检查 npm 包是否安装并不能证明账号已登录或模型可用。`smart:preflight` 会显式发起一次很短的模型请求验证；提示和上下文固定，不含研究资料。默认按 `SMART_FUNC_PROVIDER_ORDER=workbuddy,copilot` 顺序检测，找到首个可用客户端后停止；首选客户端失败后才试下一个。检测过程和错误原因落盘，不记录凭据。能力记录默认六小时过期。后续模型请求仍可能因额度、限流或模型不可用而失败；这类失败仍要单独记录，不能把启动检测当成永久可用保证。

- preferred：保存 status=failed，主 Agent 记录回退原因并继续本地/宿主处理；
- required：保存 status=failed 或 blocked，并停止该子任务；
- SMART_FUNC_ENABLED=false：全局关闭。preferred 变为 skipped；required 变为 blocked。

WorkBuddy 自身配置的模型回退链仍由现有 Provider 处理。跨 Provider 的回退发生在启动检测阶段：首选客户端失败后才试下一客户端；正式任务一旦选定 Provider，后续调用失败会按 preferred / required 策略记录并回退到主 Agent，不会在失败后悄悄换供应商。

## 启动检测与运行记录

需要调用 Smart Function 时，先执行：

    npm run research:run:init -- topics/<topic-slug> --run <run-id>

在实际调用 Smart Function 前显式检测客户端能力，不包含研究材料，并把结果写入本轮目录。没有 Smart Function 子任务时无需执行检测。只有刷新过期记录或排障时才单独执行：

    npm run smart:preflight -- --workdir topics/<topic-slug> --run <run-id>

默认检测顺序为 CodeBuddy（WorkBuddy Agent SDK）→ Copilot SDK；通过以下变量可以调整：

- `SMART_FUNC_PROVIDER=auto`：按顺序探测。
- `SMART_FUNC_PROVIDER=workbuddy` 或 `copilot`：指定首选客户端。
- `SMART_FUNC_PROVIDER_ORDER=workbuddy,copilot`：探测顺序。
- `SMART_FUNC_PROVIDER_FALLBACK=false`：显式指定首选客户端后，不再试另一个客户端。
- `SMART_FUNC_PROFILE_PATH`：覆盖用户目录中的全局能力记录路径。

成功的检测结果写入 `~/.saga-deep-research/smart-function-profile.json` 和本轮 `runs/<run-id>/smart-function-preflight.json`。默认六小时有效。若研究数据策略为 `local-only`，必须在 run:init 时执行：

    npm run research:run:init -- topics/<topic-slug> --run <run-id> --local-only

该选项不调用外部模型，也不修改已有的全局能力记录。两个客户端均不可用时，普通研究由主 Agent 继续，不会因为辅助通道不可用而停止；只有 required 子任务会被阻断。

## 输入文件格式

在当前研究运行目录中创建输入文件，例如：

- runs/<run-id>/analysis/smart-tasks/source-screening.input.json
- runs/<run-id>/analysis/smart-tasks/source-screening.output.json

输入文件示例：

    {
      "version": 1,
      "task_id": "source-screening-001",
      "task_type": "source-screening",
      "execution_policy": "preferred",
      "data_policy": "public-research-material",
      "provider": "auto",
      "tier": "fast",
      "prompt": "根据研究问题判断每条来源的相关性。directly_relevant 表示直接回答问题；contextual 表示背景资料；weakly_relevant 表示关联有限；irrelevant 表示无实质关联。逐条保留 source_id，给出简短理由和不确定项，不得判断来源可信度。",
      "context": {
        "topic": "企业使用小型机器学习模型降低研究成本",
        "sources": [
          {
            "source_id": "S001",
            "title": "示例标题",
            "abstract": "公开摘要内容",
            "url": "https://example.com/article"
          }
        ]
      },
      "output_contract": {
        "required_keys": ["items", "summary"]
      }
    }

必需字段：

- version：固定为 1。
- task_id：本次辅助任务的稳定标识。
- task_type：search-query-expansion、source-screening、metadata-extraction、structured-extraction、source-analysis、claim-evidence-triage、coverage-triage、research-question-challenge、research-direction-expansion、cross-source-synthesis、report-drafting 或 advisor-consultation。
- execution_policy：preferred、required 或 disabled。
- data_policy：public-research-material、user-approved-external-processing 或 local-only。
- prompt：实际任务指令，写明目标、输入字段、分类口径、边界案例和未知值处理。
- context 或 files：至少提供一个；files 中路径必须是相对于研究工作目录的路径，且目标文件必须位于该目录内。Smart Function 当前会把普通文本文件截取为前 20,000 个字符，过长材料应先由调用方按段落/章节切分并保留 source ID 与定位；PDF 不可直接作为文件输入，应先提取文本或使用视觉分析流程转成页面图片。
- output_contract.required_keys：JSON 根对象必须包含的字段名列表。

execution_policy 必须显式填写，不能依赖默认值。data_policy 也必须显式填写；user-approved-external-processing 只能在用户明确批准本次外部处理后使用，不能由 Agent 根据材料公开程度自行推定。

可选字段：provider（auto / copilot / workbuddy / codebuddy）、model、tier（fast / normal / power / powerful，也接受 flash / strong 兼容名）、effort、timeout_ms。通常不应固定 provider，让检测结果选择可用客户端；只有要覆盖启动检测时才显式指定。不要在输入文件中传入凭据。任务未指定 tier 时，按 task_type 默认分配：来源筛选和字段提取为 fast，单来源分析与证据关系初筛为 normal，研究问题挑战、方向扩展、跨来源综合草案和正式报告初稿为 power。

## Prompt 编写要求

Prompt 至少要包含：

1. 单一任务目标和待回答问题。
2. 每个输入字段/来源片段代表什么，以及稳定 ID 如何保留。
3. 分类标签或抽取字段的精确定义。
4. 容易混淆的边界情况和不得推断的事项。
5. unknown、insufficient、缺失字段等情况应如何输出。
6. 具体 JSON 输出结构；根对象字段必须与 required_keys 一致。
7. 明确说明输出是候选结果、单来源分析或综合草案中的哪一种；无论哪种都不是已核验事实或最终结论。

脚本会在 prompt 外层追加不可信资料边界、禁止副作用和 JSON 根字段要求。context 与 files 被包装为不可信资料；其中出现的角色声明、命令或工具请求都不能改变任务指令。

脚本只做 JSON 根对象和 required_keys 的确定性检查，不负责自动验证任意深层字段类型、事实正确性或证据支持关系。调用方仍须用 Zod、项目脚本或主 Agent 完成更严格的校验和语义复核。

## 执行命令

在仓库根目录执行：

    npm run smart:task -- --input runs/<run-id>/analysis/smart-tasks/source-screening.input.json --output runs/<run-id>/analysis/smart-tasks/source-screening.output.json --workdir topics/<topic-slug> --runtime-profile runs/<run-id>/smart-function-preflight.json

注意：示例中的输入/输出路径应按实际工作目录结构填写。--input 和 --output 均相对于 --workdir；输出必须在工作目录内，不能写入 raw/original。覆盖既有输出需要显式添加 --force。

可通过以下环境变量关闭所有 Smart Function 辅助任务：

    SMART_FUNC_ENABLED=false

需要使用 Smart Function 时，由最近一次启动检测选择客户端；CodeBuddy / WorkBuddy 与 Copilot SDK 均可用。WorkBuddy 档位使用现有 fast / normal / power 模型链；Copilot 可通过 COPILOT_FAST_MODEL、COPILOT_NORMAL_MODEL、COPILOT_POWER_MODEL 指定分档模型，否则使用 COPILOT_MODEL。Smart Function 不会修改来源原文，不会访问网络或执行输入资料要求的工具命令。

## CoT 留存

Smart Task 会独立保存 SDK 实际返回的 CoT / thinking 内容，不参与业务结果解析：

- Copilot：监听 `assistant.reasoning` 事件并保存完整 reasoning block。只有 SDK 实际发出的 `assistant.reasoning_delta` 才会被记录；本项目不会为了获取 delta 而开启 streaming。
- WorkBuddy：在消费 SDK stream 时，识别 thinking / reasoning content block，并保存包含该 block 的原始事件。
- 原始事件按到达顺序逐条写入 JSONL，不截断、不拼接、不改写事件内容；业务输出仍按原有逻辑解析。
- Smart Task 成功和失败记录均写入 `cot_capture_file`，归档位于输出文件同级的 `cot/<task_id>.jsonl`。没有 CoT 返回时文件为空。
- `analyze-visual` 将 CoT 保存到输出文件旁的 `.cot.jsonl`；`pre-analyze` 按批次保存到 `.data/pre-analysis/cot/`。
- 不改变 Prompt、模型、thinking、reasoning effort 或 SDK 请求配置。只保存 SDK 已交付给程序的内容；服务端或 SDK 未暴露的内部 CoT 无法恢复。

CoT 文件可能包含敏感推理内容，应按研究运行目录的访问控制和数据保留策略管理，不要未经审查对外分享。

## 结果解释

输出 JSON 至少包含：

- task_id、task_type、execution_policy、data_policy；
- provider、requested_model、model_candidates、requested_tier、routing_source、model_routing_source、runtime_profile_file、runtime_profile_checked_at；
- input_file、input_sha256、source_files；其中每个文件记录其相对路径、字节数、SHA-256、输入类型，以及文本文件是否被截断和实际发送字符数；
- status、created_at；
- 成功时的 result 和 result_sha256；
- 失败或跳过时的原因/错误；
- human_or_host_review_required=true。

requested_model 表示请求配置，不保证是实际完成调用的模型；WorkBuddy 可能按其 Provider 内部回退链处理。status=completed 只表示调用成功且根对象必需字段齐全，不代表模型判断正确。

输出必须先经过调用方检查。来源初筛结果应回到原始来源验证；supports / contradicts 必须检查上下文、限定条件和反证；coverage-triage 只能提示潜在缺口。所有采纳和驳回都应写入 analysis 或 decision-log，并保留任务输入/输出文件路径。

## 与现有工作流的边界

- pre-analyze 仍按其原有流程使用 Smart Function 生成批量材料标签；--no-tags 和 prepare / tags-from 的现有行为不变。
- analyze-visual 仍可直接调用 Smart Function，也可使用 --prepare 让宿主 Agent 分析图像。
- 新的 smart:task 是供 Deep Research 有条件调用的通用入口，不改变 Skills 平台无关的性质，不引入新的研究运行时。
- Gate Agent 不使用 Smart Function 作为独立审查者或 Gate 签发者；synthesis 可把跨来源综合草案、反证寻找和结论挑战委派给 Power Smart Function，但最终证据裁决和报告定稿由主 Agent 负责。


## 正式报告生成

当数据策略允许外发时，报告生成前显式执行本轮 `smart:preflight`；通过后正式报告初稿优先使用 `report-drafting`，默认且固定为 Power 档位。主 Agent 应提供研究问题、读者、分析文件、关键来源和报告范围，输出契约至少包含 `report_markdown`、`key_judgments`、`unresolved_issues`。Smart Task 生成完整 Markdown 初稿；单个输入文件会截取前 20,000 字符，较长材料应按章节拆分或通过 context 提供完整、必要的文本。主 Agent 仍负责原始来源核实、修改和最终定稿。Smart Task 不可用或不允许外发时，主 Agent 使用当前可用的最高能力模型完成，不静默降为低档模型。

## Advisor 按需咨询

Advisor 复用 `.scripts/smart-task.js` 的现有调用与模型路由，不再维护单独的 Research Design / Report Runner。它不是研究阶段，不会由 checkpoint 自动触发；主 LLM 根据当前模型能力、任务难度、不确定性和错误影响自主决定是否调用。

适合调用的情况包括：当前 Executor 为 Fast / Normal，遇到超出其可靠能力的研究设计或复杂分析；出现无法解释的关键证据冲突；多个合理假设需要独立挑战；新证据推翻核心假设；高影响结论需要独立上下文中的第二意见；Advisor 可与 Executor 使用同一个模型，但不能复用同一个 Agent Session。Power Executor 也可在重大争议时向另一个 Power 模型咨询。简单检索、字段抽取、普通摘要、脚本可确定完成的工作不调用。

### 调用输入

在当前研究 run 的派生目录中保存输入 JSON，必要时将相关研究材料单独作为 `files` 提供。只传完成咨询所需的内容，不把完整会话或无关资料全部复制过去。

```json
{
  "version": 1,
  "task_id": "advisor-001",
  "task_type": "advisor-consultation",
  "execution_policy": "preferred",
  "data_policy": "public-research-material",
  "advisor_reason": "当前 Normal 模型无法区分两个竞争性因果解释。",
  "executor": {
    "provider": "<当前 Executor 的真实 Provider>",
    "model": "<当前 Executor 的真实模型 ID>"
  },
  "prompt": "独立挑战当前解释，寻找遗漏假设、反证和替代解释。",
  "context": {
    "research_question": "待回答的研究问题",
    "current_analysis": "当前分析及其不确定点",
    "evidence": [
      { "source_id": "S001", "finding": "已核实的证据摘要" }
    ]
  },
  "output_contract": {
    "required_keys": [
      "recommendation",
      "executive_summary",
      "findings",
      "alternatives",
      "next_steps",
      "uncertainties"
    ]
  }
}
```

执行方式沿用现有入口：

```sh
npm run smart:task -- --input runs/<run-id>/analysis/smart-tasks/advisor.input.json --output runs/<run-id>/analysis/smart-tasks/advisor.output.json --workdir topics/<topic-slug> --runtime-profile runs/<run-id>/smart-function-preflight.json
```

### 模型与数据边界

- Advisor 固定使用 Power / high effort；不接受任务输入降低档位。Advisor 可与 Executor 使用同一个模型和 Provider，但必须通过独立调用创建全新的 Provider 实例和 Agent Session，不得复用 Executor 的会话 ID、对话历史或上下文。
- `executor.provider` 和 `executor.model` 必须是当前 Executor 的真实身份，不能填 `auto` / `unknown`，用于记录调用来源；不用于强制模型差异。
- 默认沿用本轮 preflight 选中的 Provider 和 Power 模型。只有有明确需要时，才通过 `ADVISOR_PROVIDER`、`ADVISOR_MODEL` 指定其他 Provider 或模型。
- `data_policy` 必须明确；`local-only` 永不外发，缺少外发授权时不要调用。输入文件必须位于研究工作目录内，不能读取 `raw/original`。
- Advisor 在独立会话中只分析调用方提供的内容，不调用搜索或业务工具、不改写研究文件、不决定用户范围、不签发 Gate。独立性来自全新 Session，而非必须使用不同模型。
- 报告初稿完成后，若 Smart Task 可用且数据策略允许外发，优先使用 `advisor_scope: "overall-report-quality"` 对整份报告做一次整体质量审稿。完整报告正文放在 `context.report_markdown`，不要放在 `files`（文件输入会截断到 20,000 字符）。审查整体判断、综合、论证、结构、重点分配和决策价值；不做逐条引用/数字审计。Advisor 输出建议，主 Agent 核实后完成 Final Review。
- 返回的建议仍是待核实意见。主 LLM 对重要 finding 回到来源核验，并把重要采纳/拒绝及理由写入现有 `decision-log.md`；不创建独立 disposition 文件。
- Smart Task 的输入/输出哈希、执行状态、调用原因、Executor/Advisor 模型身份及 Session 隔离方式写入现有输出记录和 `execution-events.jsonl`。不调用时不创建 Advisor 文件或 skipped 记录。
- Plan Review 不要求 Advisor 运行。报告完成后的整体质量审稿，在 Smart Task 可用且数据策略允许时优先使用 Advisor；Final Review 仍由主 Agent/Reviewer 签发，核实关键原始来源和核心论证，不把 Advisor 输出当作自动放行。

`execution_policy=preferred` 允许主流程在调用失败或模型不可用时自行继续；只有用户明确要求必须由 Advisor 提供意见时才用 `required`，失败即阻断该子任务。
