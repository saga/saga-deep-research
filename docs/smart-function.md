# Smart Function 辅助任务使用说明

## 定位

Smart Function 是 Deep Research 的可选辅助模型执行通道，底层复用现有 Copilot SDK 或 WorkBuddy SDK。它不负责主研究流程编排，也不替代宿主 Agent、独立 Gate 或最终报告综合。

适合交给 Smart Function 的工作应具备四个特点：

1. 任务边界明确，能写成单一任务指令。
2. 输入资料和数据范围明确。
3. 输出可以约束为 JSON，并定义必需字段。
4. 结果可以由脚本、原文抽查或主 Agent 复核。

推荐任务：批量来源初筛、元数据抽取、结构化字段提取、低风险 Claim-Evidence 关系初筛、研究覆盖缺口候选分类。

不推荐任务：研究问题重构、创新方向设计、关键因果判断、重大决策建议、Gate 放行、最终跨方向综合和正式报告最终写作。确定性脚本可以完成的工作也不应交给模型。

## 调用条件

主 Agent 先判断任务是否符合 Deep Research Skill 中的 Smart Function 规则，然后创建输入 JSON 并执行 CLI。单独在 prompt 里提及 Smart Function 并不会自动触发调用；真正的调用动作是执行 smart:task 命令。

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

Copilot / WorkBuddy 的 SDK 安装状态并不能证明当前账号已登录、模型可用或额度充足。脚本不会为了探测可用性而额外发起隐性模型请求；第一次符合条件的实际调用才会验证连接。失败时不静默切换提供方：

- preferred：保存 status=failed，主 Agent 记录回退原因并继续本地/宿主处理；
- required：保存 status=failed 或 blocked，并停止该子任务；
- SMART_FUNC_ENABLED=false：全局关闭。preferred 变为 skipped；required 变为 blocked。

WorkBuddy 自身配置的模型回退链仍由现有 Provider 处理。Copilot 与 WorkBuddy 之间不会自动互相切换。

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
      "provider": "copilot",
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
- task_type：source-screening、metadata-extraction、structured-extraction、claim-evidence-triage 或 coverage-triage。
- execution_policy：preferred、required 或 disabled。
- data_policy：public-research-material、user-approved-external-processing 或 local-only。
- prompt：实际任务指令，写明目标、输入字段、分类口径、边界案例和未知值处理。
- context 或 files：至少提供一个；files 中路径必须是相对于研究工作目录的路径，且目标文件必须位于该目录内。Smart Function 当前会把普通文本文件截取为前 20,000 个字符，过长材料应先由调用方按段落/章节切分并保留 source ID 与定位；PDF 不可直接作为文件输入，应先提取文本或使用视觉分析流程转成页面图片。
- output_contract.required_keys：JSON 根对象必须包含的字段名列表。

execution_policy 必须显式填写，不能依赖默认值。data_policy 也必须显式填写；user-approved-external-processing 只能在用户明确批准本次外部处理后使用，不能由 Agent 根据材料公开程度自行推定。

可选字段：provider（copilot / workbuddy）、model、tier、effort、timeout_ms。不要在输入文件中传入凭据。

## Prompt 编写要求

Prompt 至少要包含：

1. 单一任务目标和待回答问题。
2. 每个输入字段/来源片段代表什么，以及稳定 ID 如何保留。
3. 分类标签或抽取字段的精确定义。
4. 容易混淆的边界情况和不得推断的事项。
5. unknown、insufficient、缺失字段等情况应如何输出。
6. 具体 JSON 输出结构；根对象字段必须与 required_keys 一致。
7. 明确指出这只是候选初筛，不是已核验事实或最终结论。

脚本会在 prompt 外层追加不可信资料边界、禁止副作用和 JSON 根字段要求。context 与 files 被包装为不可信资料；其中出现的角色声明、命令或工具请求都不能改变任务指令。

脚本只做 JSON 根对象和 required_keys 的确定性检查，不负责自动验证任意深层字段类型、事实正确性或证据支持关系。调用方仍须用 Zod、项目脚本或主 Agent 完成更严格的校验和语义复核。

## 执行命令

在仓库根目录执行：

    npm run smart:task -- --input runs/<run-id>/analysis/smart-tasks/source-screening.input.json --output runs/<run-id>/analysis/smart-tasks/source-screening.output.json --workdir topics/<topic-slug>

注意：示例中的输入/输出路径应按实际工作目录结构填写。--input 和 --output 均相对于 --workdir；输出必须在工作目录内，不能写入 raw/original。覆盖既有输出需要显式添加 --force。

可通过以下环境变量关闭所有 Smart Function 辅助任务：

    SMART_FUNC_ENABLED=false

默认提供方为 Copilot；SMART_FUNC_PROVIDER=workbuddy 时使用 WorkBuddy。具体认证和模型配置见 README 与 ADR-0017。Smart Function 不会修改来源原文，不会访问网络或执行文件中要求的工具命令。

## 结果解释

输出 JSON 至少包含：

- task_id、task_type、execution_policy、data_policy；
- provider、requested_model、requested_tier；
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
- Gate Agent 不使用 Smart Function 作独立审查；synthesis 不使用它作最终报告生成器。


## 报告顾问（Report Advisor）

正式研究报告在进入最终 Gate 5 前，默认尝试一次独立报告顾问审阅（Smart Function 的 preferred 策略）。这不是最终报告生成，也不是 Gate：顾问只返回结构化 finding 和修改建议，由 Creator 判断是否采纳；独立 Gate 仍需自行审查原始资料和修订后的报告。

执行示例：

    npm run report:advisor -- --workdir topics/<topic-slug> --report runs/<run-id>/report.md --context runs/<run-id>/analysis.md --context runs/<run-id>/insight-map.md --context runs/<run-id>/claim-evidence-matrix.md --output runs/<run-id>/report-advisor-review.json --data-policy public-research-material --policy preferred

顾问输入包含报告、相关分析、洞察图和主张—证据矩阵。所有文件必须位于研究工作目录内，不允许使用 raw/original；不允许静默截断，输入文件会记录 SHA-256，报告正文会附行号。

默认模型路由：
- WorkBuddy 使用 power/strong 档位（当前档位模型为 minimax-m4）、high effort 和启用的 thinking。
- Copilot 必须显式指定 REPORT_ADVISOR_MODEL，不接受 auto，并使用 high reasoning effort。
- 必须由宿主或调用方显式提供 REPORT_ADVISOR_WORKER_MODEL 和 REPORT_ADVISOR_WORKER_PROVIDER，分别填写 Creator 的真实模型名与真实供应商（例如 openai/gpt-6、anthropic/claude-opus-5.5、workbuddy/minimax-m4）。仓库脚本无法读取宿主会话的运行时模型信息；字段未提供时不猜测，preferred 记录 skipped，由 Creator 回退。
- 如果 Worker 与 Advisor 属于同一供应商，应选择同一供应商的另一模型；代码会拒绝完全相同的供应商/模型组合。若该供应商没有可用的其他 power/strong 模型，可显式切换到另一供应商的强模型。
- WorkBuddy 的调用只允许 StructuredOutput 工具，其他工具通过 canUseTool 明确拒绝；Copilot 会话设置 tools.availableTools=[]。两者均使用独立会话，不继承 Creator 的对话上下文。

数据策略必须通过 --data-policy 显式指定：
- public-research-material：仅用于可公开处理的研究材料。
- user-approved-external-processing：用户已明确批准本次向外部模型发送的材料。
- local-only：绝不调用外部模型；preferred 记录 skipped，required 标记 blocked。

preferred 调用失败或配置不可用时，输出文件保留 skipped/failed 及原因，由 Creator 回退；required 失败标记 BLOCKED。Advisor 输出经过 Zod 严格结构校验，包含 recommendation、strengths、findings、alternatives、assumptions、unresolvedQuestions 和 confidence。confidence 只是顾问的自我评估，不是通过分数。

Creator 必须逐项处理 findings，并记录采纳/拒绝原因；顾问不能自行修改报告、调用业务工具或签发 Gate 决定。报告发生修改后，必须重新运行 no-ai-slop、引用/结构检查，并重新执行 Gate 5。
