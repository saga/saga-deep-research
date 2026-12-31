# Smart Function 辅助任务使用说明

## 定位

Smart Function 是 Deep Research 使用的受限子 Agent 能力，底层复用现有 Copilot SDK 或 WorkBuddy SDK。实现集中在 `.scripts/smart-task.js`：同一模块提供底层模型调用封装和 `smart:task` 任务入口（原 `.scripts/smart_func.js` 已合并，见 ADR-0032）。主 Agent 仍负责研究流程、证据裁决和最终交付；Smart Function 可以承担部分独立研究子任务、提供反方分析和报告 Advisor 意见，但不签发 Gate，也不取代主 Agent 的责任。

适合交给 Smart Function 的工作应具备四个特点：

1. 任务边界明确，能写成单一任务指令。
2. 输入资料和数据范围明确。
3. 输出可以约束为 JSON，并定义必需字段。
4. 结果可以由脚本、原文抽查或主 Agent 复核。

推荐任务按 Fast / Normal / Power 分层：

- Fast：搜索词扩展、来源初筛、元数据提取、结构化字段提取。
- Normal：单来源分析、Claim-Evidence 关系初筛、资料比较和覆盖缺口分析。
- Power：研究问题挑战、研究方向扩展、反方解释、跨来源综合草案和正式报告 Advisor。

Smart Function 可以提出研究设计和综合建议，但主 Agent 必须核验依据、决定是否采纳，并亲自负责最终报告。Gate 放行和可由确定性脚本完成的工作不交给 Smart Function。

## 调用条件

`research:run:init` 会在创建 run.json 后自动执行一次 `smart:preflight`，通过固定短请求实际测试 CodeBuddy CLI / WorkBuddy Agent SDK 与 Microsoft Copilot SDK；不发送研究主题、来源或用户材料。默认先试 CodeBuddy，失败后再试 Copilot。结果写入本轮 run 目录、`run.json.outputs` 和 `execution-events.jsonl`。`smart:task`、Research Design Advisor 和 Report Advisor 默认读取当前 active run 的检测结果，不再优先读取其他 run 的全局记录。

单次轻量研究不必为了形式执行检测。`local-only` 运行使用 `--local-only` 跳过外部检测。检测记录默认有效六小时，并分别保存到用户目录和本轮 run 目录。单独在 prompt 里提及 Smart Function 并不会触发调用；真正的调用动作是执行 `smart:task`，Advisor 只有在 `plan` / `report` checkpoint 显式添加 `--advisor-policy preferred` 时才会执行。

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

首次开始持续性研究时，执行：

    npm run research:run:init -- topics/<topic-slug> --run <run-id>

该入口创建 `run.json` 后自动检测客户端实际请求能力，不包含任何研究材料，并把结果写入本轮目录、`run.json.outputs` 和 `execution-events.jsonl`。正常研究无需再单独运行 `smart:preflight`。只有刷新过期记录或排障时才单独执行：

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
- task_type：search-query-expansion、source-screening、metadata-extraction、structured-extraction、source-analysis、claim-evidence-triage、coverage-triage、research-question-challenge、research-direction-expansion 或 cross-source-synthesis。
- execution_policy：preferred、required 或 disabled。
- data_policy：public-research-material、user-approved-external-processing 或 local-only。
- prompt：实际任务指令，写明目标、输入字段、分类口径、边界案例和未知值处理。
- context 或 files：至少提供一个；files 中路径必须是相对于研究工作目录的路径，且目标文件必须位于该目录内。Smart Function 当前会把普通文本文件截取为前 20,000 个字符，过长材料应先由调用方按段落/章节切分并保留 source ID 与定位；PDF 不可直接作为文件输入，应先提取文本或使用视觉分析流程转成页面图片。
- output_contract.required_keys：JSON 根对象必须包含的字段名列表。

execution_policy 必须显式填写，不能依赖默认值。data_policy 也必须显式填写；user-approved-external-processing 只能在用户明确批准本次外部处理后使用，不能由 Agent 根据材料公开程度自行推定。

可选字段：provider（auto / copilot / workbuddy / codebuddy）、model、tier（fast / normal / power / powerful，也接受 flash / strong 兼容名）、effort、timeout_ms。通常不应固定 provider，让检测结果选择可用客户端；只有要覆盖启动检测时才显式指定。不要在输入文件中传入凭据。任务未指定 tier 时，按 task_type 默认分配：来源筛选和字段提取为 fast，单来源分析与证据关系初筛为 normal，研究问题挑战、方向扩展和跨来源综合草案为 power。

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

默认由启动检测选择客户端，CodeBuddy / WorkBuddy 与 Copilot SDK 均可用。WorkBuddy 档位使用现有 fast / normal / power 模型链；Copilot 可通过 COPILOT_FAST_MODEL、COPILOT_NORMAL_MODEL、COPILOT_POWER_MODEL 指定分档模型，否则使用 COPILOT_MODEL。Smart Function 不会修改来源原文，不会访问网络或执行输入资料要求的工具命令。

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


## 可选 Advisor 第二意见

Research Design Advisor 和 Report Advisor 都是可选的 Power 第二意见，默认不进入每轮研究流程。只有在战略方向存在实质争议、研究范围复杂，或用户明确要求另一模型复核时才启用。它们不替代 Creator，也不签发 Gate。

启用方式是在对应的 plan/report checkpoint 显式添加 `--advisor-policy preferred`。未传该参数时，不创建 Advisor 调用、skipped 记录或 disposition 文件。

### Research Design Advisor

针对已落盘的 research-plan.md 和 context.json 提供发散—收敛建议：

1. 发散：挑战核心问题、替代假设、参与者/系统层次、时间维度、失败案例、反面视角和遗漏方向。
2. 收敛：区分 core / supporting / exploratory / defer，识别重叠，并提出证据策略、可行性、成功标准和停止条件。

显式启用示例：

```sh
npm run research:checkpoint -- topics/<topic-slug> --run <run-id> --type plan --summary 需要独立研究设计意见 --path runs/<run-id>/research-plan.md --advisor-policy preferred
```

Advisor 输出写入 `research-design-advisor-review.json`；若存在 findings，再生成 `research-design-advisor-disposition.json`。Creator 必须回到研究材料逐项核实，并记录 reviewer、UTC reviewed_at、accepted/rejected 和理由。建议实质改变用户已确认的核心问题、范围或交付目标时，必须回到用户范围确认。

### Report Advisor

Report Advisor 对最终报告提供独立 findings，不写报告、不改报告、不调用业务工具，也不签发 Gate。

显式启用示例：

```sh
npm run research:checkpoint -- topics/<topic-slug> --run <run-id> --type report --summary 需要独立报告意见 --path runs/<run-id>/report.md --advisor-policy preferred
```

输入可包含 report.md、report-brief.md 和 claim-evidence-matrix.md；按争议需要附加最小研究上下文。输入必须位于研究工作目录内，禁止使用 raw/original，不允许静默截断，并记录每个输入文件的 SHA-256。

启用时的模型和数据约束：

- Advisor 使用本轮启动检测选中的 Smart Function 客户端与 power 档位。
- 必须显式提供真实的 `REPORT_ADVISOR_WORKER_MODEL` 和 `REPORT_ADVISOR_WORKER_PROVIDER`；不允许猜测宿主当前模型或使用 auto。
- Worker 与 Advisor 必须使用不同模型标识；同一 Provider 时必须选择另一模型。
- WorkBuddy 仅允许 StructuredOutput；Copilot 会话设置空工具列表。两者均使用独立会话，不继承 Creator 的对话上下文。
- 启用时必须提供明确的数据策略；缺失或为 local-only 时不发送报告材料。
- preferred 调用失败或配置不可用时保留 skipped/failed 原因，由 Creator 和 Gate 正常推进；required 仅在用户明确要求必须调用时使用，失败即 BLOCKED。

如返回 findings，runner 会生成 `report-advisor-disposition.json`。Creator 必须逐项核实并记录 reviewer、UTC reviewed_at、accepted/rejected 和理由。只有本轮确实启用了 Advisor，Gate 5 才额外校验 Advisor 记录、输入 SHA 和处置时间；未启用时 Gate 5 直接独立审查报告。报告修改后，仍须重新运行 no-ai-slop 确定性扫描、更新 SHA 记录和 report checkpoint，并重新取得 Gate 5 放行。

