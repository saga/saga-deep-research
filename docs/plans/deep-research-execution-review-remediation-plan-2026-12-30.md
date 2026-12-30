# Deep Research 执行复盘整改计划

日期：2026-12-30  
依据：`investment-research-workbench-2027-execution-review.md`，以及当前 `main` 分支上的 Skills、脚本、测试和 R1/R2 研究产物。  
范围：Deep Research 工作流、证据归档、研究脚本与报告产物规范。

**实施状态（2026-12-30）：P0、P1、P2 代码与文档整改已落地；GitHub Actions 的 Research workflow gates 第 104 次运行通过，43 项自动化测试全部通过，仓库级 gate:research -- all 通过。原始 R1/R2 研究记录未改写。唯一未完成的环境专项是复现本机 Node 22.23.4 下的代理故障；仓库要求 Node >=26.12.1，CI 已在 Node 26.12.1 验证，现有 --proxy/--ca 实现保留，不能把未复现写成已修复。详细结果见本文末尾“实施结果”。

## 1. 结论

这份复盘指出的问题总体成立，但不能照搬所有修改建议。核验后，建议按以下优先级处理：

- **P0：避免核心研究方向被错误定义。** R1 把“参考 Claude/豆包的产品形态”偷换成“参照产品必须原生支持 MCP Apps 的 `ui://`”，并且在下否定结论前没有查完产品自身的官方帮助文档。这是导致整轮报告方向错误的直接原因。
- **P0：让脚本真正阻止跳过上游 Gate。** 主 Skill 已写明阶段顺序，但 `research-workdir.js` 当前没有完整验证上游 Gate 依赖，因而文档规则与可执行检查脱节。
- **P1：让研究归档和运行状态可核验。** R1 的运行记录确实有完成时间早于最后 checkpoint、归档审计仍是模板值、模型执行字段为空等问题；当前脚本没有检查这些不一致。原始响应与模型转写也必须明确区分。
- **P1：减少搜索失败后的无效绕路，并复用现有下载工具。** WebSearch 失败后的降级顺序未定义；`save-url.js` 只有单 URL 流程，没有批量 manifest。但“没有代理支持”并不成立，脚本已有 `--proxy`。
- **P1：降低模型上下文和改稿风险。** 本机执行日志反映出大量全文输出、重复读取和绕过宿主编辑工具的操作；应改善仓库方法说明，但不能把 WorkBuddy 专属工具规则写成所有宿主的通用约束。
- **P2：改进报告和决策记录的可读性、可复算性。** R2 的洞察表过宽、报告反复解释上一轮错误，W4 情景又同时调整权重和方案分数，影响横向比较。需要调整模板、解析器和测试。
- **P2：把跨客户端共用经验放回仓库权威文件。** 继续以 `AGENTS.md`、主 Skill 和 Reference 为唯一规范来源，不再依赖某个客户端的私有 memory；不建议再建一份重复的 lessons 文档。

## 2. 对复盘各项主张的核验

| 复盘主张 | 判断 | 仓库核验证据 | 整改判断 |
|---|---|---|---|
| R1 把“参考产品”误解成“必须支持 MCP Apps 协议” | **成立，P0** | R1 报告核心结论第 3 条据此否定两个参照物；R1 的 `execution-log.md` 记录了单模型 Flash 执行，而 R2 的研究计划、洞察图与报告明确区分 Claude MCP Apps 宿主、豆包场景工作台和 Claude Code 开发工具。复盘还给出了本地官方文档已存在但未充分使用的日志证据。 | 把“参考产品的交互/组织形态”与“采用该产品作为运行外壳”作为两个独立问题；产品能力的否定结论必须以产品自身官方资料为依据。 |
| R1 没有检查豆包工作官方帮助中心，错用火山方舟渠道文档代表产品整体 | **成立，P0** | R1 索引主要使用 S24/S25（火山方舟 Agent 发布与托管文档）；R2 的 S32–S44、S54–S57 来自豆包工作帮助中心，覆盖工作台、插件、技能、权限等产品自身资料。 | 增加产品文档发现步骤：官网、帮助中心、开发者文档、`llms.txt`、`.well-known/search` 和官方 GitHub 仓库。渠道接入文档只能证明对应渠道能力。 |
| Gate 过多但没有拦住方向错误，阶段顺序也曾倒置 | **成立，P0** | R1/R2 的 `gate-reviews.md` 保留了多轮返工记录；复盘指出 Gate 结果未返回就创建下游文件。当前主 Skill 已规定 sources → analysis → report 的顺序，但 `research-workdir.js` 的 analysis 仅要求 Gate 4，没有同时要求 Gate 2/3；report 仅要求 Gate 5，没有要求 Gate 2/3/4；delivery 也没有明确验证 Gate 5。 | 不再增加更多审查 Agent。补强阶段状态和前置条件检查，并为每种越级场景增加脚本测试。 |
| Gate 复审和仲裁调用过多 | **部分成立** | 当前 `.skills/research-gate/SKILL.md` 已规定只复查受影响问题、避免从头重复审查、Minor 不应无限润色；主 Skill 也允许完整范围沿用执行假设。复盘中的具体调用次数来自未提交的本机日志，无法仅凭仓库独立重放。 | 保留现有规则，补充“范围已有明确依据时不为程序性分歧反复仲裁”；只有 Blocker/Major、范围或核心结论改变时才扩大复审。宿主支持时复用原审查上下文；不写死某客户端的工具名。 |
| 搜索原始响应的完整性、时间和来源表示记录不可靠 | **成立，P1** | R1 `run.json` 的 `completed_at` 早于最后 checkpoint；`archive_audit.status` 仍为 `not_captured` 且备注是模板文案；`execution-log.md` 写明 Flash 档，但 `actual_execution` 为空且模型档位全为 null。R2 虽更新了归档状态，模型档位仍全部为 null。 | 对归档状态、执行记录和运行生命周期增加一致性校验。将“工具原样返回”“模型转写”“抽取/转换副本”分开记录；只有脚本或宿主拿到实际字节时才声明字节级完整与哈希。 |
| WebFetch 抽取文本不该冒充原始 HTML/原始字节 | **成立，但不能用 partial 状态简单推断目录** | 当前 `research-artifacts.md` 已要求注明工具返回的表示类型；R2 的 S58/S59 已把原始 HTML 放在 `raw/sources/`、抽取文本放在 `derived/`。R1 的 S03/S17/S28/S29 归档记录则显示了抽取内容被作为来源材料保存的情况。 | 以“是否经过转换”决定 raw/derived，而不是以 complete/partial 状态决定。原始 HTTP 响应或工具原样返回可放 raw；提取、清洗、OCR、模型摘要等派生物放 derived，并记录 `derived_from`。 |
| completed 运行后继续修改但不重开 | **成立，P1** | R1 的 `run.json` 标记 completed 时间为 00:24:58Z，最后 checkpoint 却为 00:58:59Z。当前 `recordCheckpoint` 不阻止向 completed run 追加记录。 | 默认把已完成运行视为不可变；实质修订创建新 run。确需修订同一 run 时才提供显式 reopen 流程，记录原因、时间和受影响产物，并重跑相关 Gate。不要只靠文件 mtime 判定。 |
| decision-log 表格行数不足，重要决策写在表格外 | **部分成立** | R2 的 `decision-log.md` 表格只有一行，但随后有“重跑启动”“What changed”等大量决策说明；R1 的日志也有多条正文决策。问题是结构分散，不是没有记录。 | 统一记录格式，允许短表格索引加详细条目；要求重要范围变化、关键假设、结论翻转和排除决定可检索，不以“核心问题数”机械规定行数。 |
| WebSearch 503 后抓 Bing/DDG HTML 是无效绕路 | **成立，P1** | R2 `execution-log.md` 记录 WebSearch 4 次 503、DDG 202 挑战页和 Bing 无关缓存；有效信息来自官方 `llms.txt` 与 `.well-known/search`。 | 建立清晰降级树。相同服务同一查询最多进行一次有理由的重试；仍失败则换可用搜索工具或转官方文档索引、官方源码。不要把搜索引擎 HTML 页面抓取当默认替代，也不要把验证码/污染缓存归档成有效搜索结果。 |
| GitHub MCP 应成为强制检索渠道 | **不成立为全局要求** | 复盘中的 MCP 连接状态和调用统计来自特定客户端会话，不是所有宿主都具备的项目能力。 | 改为条件规则：当前会话已连接 GitHub 工具且目标资料确实位于官方仓库时优先使用；否则使用其他可用方法并记录限制。 |
| `save-url.js` 缺少代理支持 | **不成立；批量能力缺失才成立** | 当前脚本已有 `--proxy`、`--ca`、`--probe`、`--verify` 和 `--help`，但只支持单 URL → 单文件，没有 URL 清单批量抓取及统一 manifest。 | 先在声明支持的 Node 版本下复现 `fetch failed`；再决定修复代理处理。增加批量 URL 清单、逐项状态、最终 URL、Content-Type、字节数、SHA-256 和失败清单。不能把一次运行失败直接推断为缺少代理功能。 |
| CLI 缺少 `--help` | **部分过时** | `research-workdir.js`、`save-url.js` 已有基础 `--help`；帮助输出没有完整说明 checkpoint、阶段前置条件、状态枚举和合法流转。 | 补齐现有帮助，不重复新增命令体系。 |
| 截图扩展名造成多次失败 | **本机日志可见，仓库代码问题尚未证实** | 复盘记录了 `.img`、猜测 `.png` 和最终识别文件类型的过程；当前 `save-url.js` 已有基于 URL/Content-Type 的图片扩展名判断，但没有证据证明失败就发生在该脚本。 | 在下载和交给 Vision 前检查 Content-Type/实际文件 MIME；若找到对应代码路径再补测试，不为此重写下载器。 |
| 使用 Python、cat 改写文件并灌入大量全文 | **本机运行层面成立，不能照搬成跨宿主绝对禁令** | 复盘日志记录大量 shell/Python 改写与全文输出；当前 `AGENTS.md` 未规定编辑方式。具体调用次数来自本机日志，仓库无法单独复核。 | 增加跨宿主的编辑原则：局部修改优先使用宿主 Edit/Patch；新文件使用 Write；批量确定性改写放入正式脚本；修改后检查 diff。宿主没有 Edit 时允许受控脚本/补丁，不做“禁止 Python/Shell”的绝对规定。 |
| 上下文膨胀和后台等待方式不当 | **本机日志可见，部分属于宿主行为** | 复盘统计了来源全文输出、报告全文二次读取和 sleep/非阻塞轮询；当前 Skill 没有明确的分段读取建议。 | 研究流程只将相关摘要和必要段落读入上下文；用行号定位原文，报告完成后做定点复核。等待方式写入各宿主 Agent 适配文件，不在通用 Skill 引入 WorkBuddy 专属工具名。 |
| R2 洞察表过宽、报告重复解释上一轮错误 | **成立，P2** | R2 `insight-map.md` 使用 7 列并在单元格放长段落；R2 `report.md` 多次复述上一轮纠错。当前报告质量脚本和测试也固定要求 7 列。 | 调整洞察图表示：简表只保留 ID、命题、核心证据和详情定位；每条洞察的反证、推理、决策含义、置信边界在表格下用小节记录。修订解析器和 fixture 测试，不能简单删除这些分析要素。 |
| R2 参考来源重复、报告体量较大 | **成立，但不能牺牲可追溯性** | R2 报告将较长的来源描述和路径信息放在脚注中，source-index 又保存了完整元数据。 | 脚注保留作者/机构、标题、日期和 URL 等读者重新定位所需信息；归档路径、哈希、抓取方式、定位细节放 source-index。报告篇幅按任务决定，不设强制字数上限。 |
| R2 W4 分数调整方式破坏情景可比性 | **成立，P2** | R2 `analysis.md` 的 W4 不仅改变权重，也按情景调整了 B1/B2 的基准分；W1–W3 与 W4 不再是只改变同一组权重的比较。文中虽有备注，但结论仍容易被读成权重敏感性。 | 默认固定方案分数向量，只变化权重并计算临界值；若客观前提改变分数，必须把前提→分数的规则预先定义，并对所有情景一致应用、重新计算。主观评分不适合时改用条件与取舍文字表。 |
| 跨客户端私有 memory 不共享 | **部分成立，P2** | R1/R2 的客户端会话目录和私有 memory 不同；但仓库已有 `AGENTS.md`、`context.json`、journal 和 handoff 文件可做共享交接。 | 把可复用经验写回现有权威 Skill/Reference/AGENTS，不新建重复知识文件。客户端 memory 只作临时辅助，不作为研究状态或交接唯一依据。 |
| Node 版本与声明不一致 | **成立，P1** | `package.json` 声明 `node >=26.12.1`，R2 日志记录实际为 Node `v22.23.4`。 | 先按仓库声明版本验证测试与下载脚本；不要仅因本机运行过一次就降低 engines。Node 官方文档说明环境代理在 v22.21.0 起已支持内置 fetch（设置 `NODE_USE_ENV_PROXY=1`），因此 Node 22.23.4 的代理失败不能简单归因于“Node 22 不支持代理”，仍需复现具体错误。 |

## 3. 修改目标与验收原则

整改不以增加 Gate 数量、目录数量、表格数量或固定文档长度为目标。目标是：

1. 用户问题和核心名词在研究计划阶段被正确解释；对产品作否定判断前，已经核对产品本身的一手资料。
2. 脚本能拒绝缺失上游 Gate、运行状态不一致、归档元数据自相矛盾和 completed run 被静默追加记录等情况。
3. 原始响应、工具原样文本、模型转写和派生材料有明确表示类型；系统不再要求模型承诺其无法证明的字节级完整性。
4. 搜索服务故障后有合理且可执行的替代路径；同一下载逻辑可以批量运行并输出可核验 manifest。
5. 报告的表格承载索引而非长文；评分情景可以复算、比较规则一致；来源仍可重新定位。
6. 跨客户端恢复仅依赖 Git 管理的项目文件，不依赖某个客户端的私有 memory。

## 4. 实施计划

### P0 — 修复研究问题理解与官方资料发现

**涉及文件**

- `.skills/deep-research/SKILL.md`
- `.skills/deep-research/references/research-artifacts.md`
- `.skills/web-research/SKILL.md`
- 必要时补充 `.skills/research-gate/SKILL.md` 的 Gate 0/1 检查项。

**修改内容**

1. 在 research design 的研究简报/计划中加入“参照对象的含义”字段或检查项：
   - 参考其产品形态、交互、工作流；
   - 将其作为实际运行外壳/部署平台；
   - 参考其协议、API 或可复用资产。
   允许一个参照对象对应多个层次，但必须写明，不得自动把第一种解释替换成第二种。
2. 对“产品不支持某能力”“产品没有官方说明”等否定主张，要求先检查本地知识库及产品自身官网、帮助中心和开发者文档；可用时优先读取 `llms.txt`、`.well-known/search` 或官方文档搜索接口。
3. 明确渠道/生态伙伴文档的证据边界：它只能证明渠道、集成或发布方式，不能代表产品自身完整能力。
4. 对影响核心方案选择的关键来源，摘要至少同时记录“支持的能力”和“限制/前提”，并标明原文定位；没有查到的另一侧要明确写“未查到”，不能默认“不支持”。
5. 在 Gate 4 增加反向检查：核心结论是否只挑选来源中有利的一侧；是否把搜索结果未出现写成产品不支持。

**验收标准**

- 主 Skill / web-research / artifacts 中有明确规则，且三处规则无矛盾。
- 添加一组研究计划示例或测试用例，包含“参考产品交互形态，但不把它作为运行时”的场景。
- 对产品能力作否定判断时，Gate 记录能够指出查过哪些产品自身官方文档，以及未覆盖的边界。

### P0 — 补强阶段 Gate 前置条件和运行生命周期

**涉及文件**

- `.scripts/research-workdir.js`
- `.scripts/test-research-workdir.js`
- 可能涉及 `.scripts/check-topic-consistency.js` 与对应测试。

**修改内容**

1. 把 Gate 依赖写成代码中的显式前置条件：
   - analysis 阶段必须已有本 run 的 Gate 2、Gate 3 放行记录；
   - report 阶段必须已有 Gate 2、3、4 放行记录；
   - delivery 阶段必须已有 Gate 2、3、4、5、6 放行记录；
   - 保留 Gate 0/1 → plan、Gate 2/3 → sources、Gate 4 → analysis、Gate 5 → report、Gate 6 → delivery 的逐项记录，不合并 Gate ID。
2. 增加清晰的阶段状态/转移记录（例如在 run manifest 或 journal 中记录进入阶段、阶段 Gate 决策和通过时间），让检查能验证先后关系。不要只靠文件修改时间推断，因为复制、批量写入和时钟差异都可能造成误判。
3. 明确 Gate “已启动”不等于“已通过”：后台审查尚未返回或结果尚未落盘时，不能进入下一阶段。若宿主不支持后台等待，使用其同步执行能力；通用 Skill 不写死具体工具名。
4. 为 completed run 增加不可变约束：completed 后 checkpoint/普通写入拒绝继续追加；需要实质修订时优先创建新 run。若确需同一 run 返工，提供显式 reopen，记录原因、时间和受影响产物，相关 Gate 重新放行后才能完成。
5. 增加 archive 和 execution 元数据校验：
   - delivery 前 `archive_audit.status` 不得仍是初始化模板值；允许 `captured/partial/restricted` 等真实状态，并要求说明限制。
   - `actual_execution` 必须写明真实执行方式，或明确记录宿主未提供信息；模型档位未暴露时写明 unknown/not exposed，不虚构档位。
   - 校验 checkpoint、completed_at、run/context 状态和最终输出清单一致。
6. 检查 source-index 的获取方式、实际表示和路径。转换/提取材料放入 `derived/` 并记录 `derived_from`；原样获取的 HTML、文件字节、工具完整响应可以放入 `raw/`。不再简单用 `partial` 状态决定目录。
7. 将上述规则加入自动化测试：缺少 Gate 2/3 时不能进入 analysis；缺少 Gate 4 时不能进入 report；Gate 5 未通过不能 delivery；completed run 不能静默 checkpoint；模板 archive audit 不能交付。

**验收标准**

- 新增的越级和状态异常测试均失败（拒绝），正常的完整阶段序列通过。
- 以 R1 的 `run.json` 作为回归 fixture 时，能检出 completed 时间与后续 checkpoint 冲突、archive audit 占位和执行字段缺失。
- 以 R2 的 `run.json` 作为 fixture 时，能接受已填写的 actual execution / archive audit，同时对未暴露模型档位要求明确说明，而不是强制猜测。
- 历史 R1/R2 文件只作为测试输入，不为让历史数据通过而改写历史记录。

### P1 — 修正原始资料归档与搜索降级规则

**涉及文件**

- `.skills/web-research/SKILL.md`
- `.skills/deep-research/references/research-artifacts.md`
- `.scripts/check-topic-consistency.js`
- `.scripts/test-topic-consistency.js`

**修改内容**

1. 统一 capture 表示类型，例如：HTTP 原始字节、官方 Markdown 原文、工具原样返回文本、模型转写、HTML 提取、OCR/Vision 提取、摘要/分析。记录工具名称、捕获时间、是否可能截断和实际完整性。
2. 只有从宿主/脚本直接取得原始响应字节时，才标注 byte-exact 并记录字节数和 SHA-256。模型依据工具结果重建的搜索记录必须明确标注“模型转写，非逐字节原始返回”；不得编造获取时间或声称完整原始捕获。
3. 对模型转写的搜索响应，校验可确定的结构：查询词存在、解析出的结果数与声明数一致、每条结果 URL 可定位；无法证明的响应级完整性标为 unknown/partial。
4. 增加 WebSearch 失败降级树：同一搜索服务 503 等瞬时错误有理由时重试一次；仍失败则改用其他可用搜索工具，或查官方 `llms.txt`、`.well-known/search`、官方帮助中心、官方 GitHub 仓库。不要将 Bing/DDG HTML 抓取页作为默认替代路径；验证码页、无关缓存和空响应记录为失败，不作为有效检索结果。
5. GitHub 工具只作为条件可选项：已连接且官方资料位于该仓库时优先使用；无连接时不阻塞工作，不假定所有客户端都能访问。
6. 为抓取失败、部分内容和许可受限定义统一记录，确保失败也可追溯而不是伪造成功。

**验收标准**

- topic consistency 测试能区分 raw、derived 和模型转写，不会把有效的原始 partial 响应误判成派生材料。
- 模型转写记录不能通过“完整原始字节”校验；真实 HTTP 捕获的 SHA-256 可核对。
- 503 → 重试 → 官方索引/源码的降级过程有明确可执行规则。

### P1 — 扩展下载脚本并核实 Node 运行环境

**涉及文件**

- `.scripts/save-url.js`
- 新增或扩展 `.scripts/test-save-url.js`
- `package.json`
- `readme.md` 或 `.scripts/save-url.js --help`

**修改内容**

1. 先在 `package.json` 声明的 Node 版本（`>=26.12.1`）下验证当前 `--proxy`、`--ca`、重定向、超时和下载行为。
2. 对 Node 22.23.4 的失败单独复现。Node 官方文档显示 `NODE_USE_ENV_PROXY` 对内置 fetch 的支持已从 Node 22.21.0 引入，因此不能简单把故障归因于 Node 22 不支持代理；必须记录具体错误和复现环境。参考：[Node.js Enterprise Network Configuration](https://nodejs.org/learn/http/enterprise-network-configuration)、[Node.js HTTP proxy support](https://nodejs.org/download/release/latest-lithium/docs/api/http.html#built-in-proxy-support)。
3. 在现有单 URL 功能上增加批量 URL 清单输入，支持每条 URL 独立输出路径、并发上限、失败重试策略和不覆盖已有文件的默认行为。
4. 自动生成 manifest，逐条记录请求 URL、最终 URL、HTTP 状态、Content-Type、文件路径、字节数、SHA-256、捕获时间和错误；成功与失败均保留条目。
5. 补全当前已有的 `--help`，列出单 URL/批量模式、参数、manifest 格式、代理/证书设置和常见失败诊断。不另建重复下载器。

**验收标准**

- 在声明支持的 Node 版本下运行自动化测试；批量任务中单条失败不会丢失其他成功结果。
- manifest 数量、文件字节数与 SHA-256 可由独立校验复核。
- 未复现之前，不降低 `engines.node` 下限，也不以 curl 临时脚本替代正式实现。

### P1 — 减少上下文浪费和不安全改稿

**涉及文件**

- `AGENTS.md`
- `.skills/deep-research/SKILL.md`
- `.skills/web-research/SKILL.md`
- 宿主 Agent 适配文件（仅在需要时）。

**修改内容**

1. 增加通用编辑原则：局部修改优先用宿主提供的 Edit/Patch；新建文件用 Write；批量、确定性的数据变更写成可复用脚本。没有 Edit 能力时可以使用受控补丁或脚本，但必须检查 diff 和目标文件。
2. 禁止把临时 Python/shell 字符串替换当作默认的研究文档编辑方法；不禁止 Python 本身，也不禁止确有必要的脚本化处理。
3. 原始来源完整保存与模型上下文读取分开：先将原文保存到文件，再用关键词定位和行号范围读取与当前判断相关的段落；不要一次向对话打印多个完整来源。
4. 报告初稿已在上下文中生成时，不重复读取整篇报告；优先运行确定性检查并定点复读修改段落、关键引用和结论。
5. 后台子代理等待规则按宿主分别处理：不得用连续 sleep/空轮询制造等待；使用该宿主支持的同步等待或阻塞式结果读取。通用 Skill 不出现 WorkBuddy 专属 API 名。
6. 补一份不超过约 15 行的常用命令速查表，直接放在 deep-research Skill 或帮助输出中；涵盖 init、run:init、checkpoint、各阶段 Gate、all、常用检查命令。

**验收标准**

- 主 Skill 有“原文落盘”和“按需读取”两条互不冲突的要求。
- 脚本帮助包含 checkpoint 与合法参数；Agent 无需阅读全文源码即可知道常见命令用法。
- 不把客户端私有 memory、环境变量中的代理地址或本机日志路径提交到仓库。

### P2 — 简化研究日志与报告结构，确保情景分析可复算

**涉及文件**

- `.scripts/research-workdir.js` 中的 `RUN_SUPPORT_TEMPLATES`
- `.scripts/check-report-quality.js`
- `.scripts/test-report-quality.js`
- `.skills/deep-research/references/research-artifacts.md`
- `.skills/synthesis/SKILL.md`
- 需要时增加一个轻量的情景分数校验脚本和测试。

**修改内容**

1. 统一 decision-log 记录方式：表格只作条目索引，详细原因可用相邻小节；或者采用统一的条目结构。范围/假设/结论发生实质变化时必须记录，普通每次搜索不必机械加决策行。
2. 洞察图改成短索引表（例如 ID、洞察命题、关键证据、详情定位），每条洞察用独立小节保存反证、推理、决策含义和置信边界。更新 parser 和测试，确保不会把“列写反”当作合法数据通过。
3. claim-evidence-matrix 只保留影响核心判断的主张；单元格控制为短句，完整论证写在 analysis/insight 小节，不在宽表里塞段落。
4. 报告正文的纠错说明集中在开头简短修订注记与 decision-log；当前报告的核心结论直接写当前结论，不反复介绍上一轮错在哪里。
5. 脚注保留读者重新定位来源所需的最小信息（机构/作者、标题、日期、URL）；抓取路径、hash、原始表示、长摘要和详细定位保留在 source-index。
6. 情景评分默认固定方案基准分，只改变权重并做连续敏感性扫描，报告临界值；若评分随前提变化，先定义通用、可复用的“前提→分数”规则，再对全部场景一致应用。权重须合计为 1，分值范围和计算公式须可自动复算。若分值只是难以量化的主观判断，改用条件—取舍矩阵，不强行打分。
7. 报告长度、表格列数不设机械全局上限；Gate 关注可读性和论证质量，而不是固定数字。

**验收标准**

- 洞察图新旧格式迁移策略清楚；新格式 parser 和 fixtures 均通过。
- 对固定基准分的 W1–W4 计算可以由脚本重算；改变客观前提时所有情景按同一规则更新。
- 报告正文不重复 source-index 元数据，也不把历史纠错过程当成主要分析内容。

### P2 — 统一跨客户端交接知识

**涉及文件**

- `AGENTS.md`
- `.skills/deep-research/SKILL.md`
- `.skills/deep-research/references/research-artifacts.md`

**修改内容**

1. 将“项目长期有效的教训”写回真正负责该行为的规范文件，而不是再建平行的记忆文档。
2. `context.json` 保存当前研究范围、关键纠正、尚未解决问题和下一步；`run.json` 与 journal 保存本轮执行证据；Skills 保存跨主题通用的执行方法。
3. 客户端私有 memory 只能作为加速缓存；不得作为事实记录、研究进度或交接的唯一来源。
4. 不把用户机器上的本地路径、私有代理地址、账号或凭据写进仓库。

**验收标准**

- 从新客户端、新会话读取仓库文件后，能够恢复当前 run、范围、最近 Gate 决策、关键结论、未解决问题和下一步。
- 不需要读取 `.workbuddy/` 或 `.workbuddy-ai/` 私有目录即可继续项目研究。

## 5. 建议实施顺序与依赖

| 顺序 | 工作项 | 依赖/说明 | 优先级 |
|---|---|---|---|
| 1 | 产品参照物语义与一手文档发现规则 | 先更新 Skill/Reference，再据此修改 Gate 评审提示 | P0 |
| 2 | 阶段 Gate 前置条件、运行状态与回归测试 | 先定义状态流转，再修改 research-workdir 和 tests | P0 |
| 3 | 原始表示/模型转写/derived 归档规则与校验 | 与 topic consistency 测试一起完成 | P1 |
| 4 | 搜索降级树、GitHub 可选读取规则 | 只调整 web-research，不把 MCP 连接器写成硬依赖 | P1 |
| 5 | save-url 批量 manifest 和 Node 版本复现 | 先建立 Node 版本测试矩阵，再决定代理修复 | P1 |
| 6 | 上下文读取与编辑原则、帮助速查 | 更新 AGENTS 与 Skills，保持跨宿主可用 | P1 |
| 7 | decision-log / insight-map / report / scorecard 模板 | 必须同步更新 parser、测试和迁移说明 | P2 |
| 8 | 跨客户端 handoff 规范归并 | 复用现有 context/journal/AGENTS，不建重复记忆系统 | P2 |

## 6. 明确不采纳的做法

- **不增加 Gate 数量来解决 Gate 质量问题。** 重点是让现有 Gate 检查正确对象、按顺序执行，并减少无效复审。
- **不把 GitHub MCP 设为必需依赖。** 它是可用时的优先选项，不是每个宿主都有的能力。
- **不把“禁止 Python / cat / shell”写成全局绝对规则。** 限制的是无审查的一次性字符串替换和绕过 diff 的改稿方式，不是工具本身。
- **不以文件 mtime 作为唯一阶段顺序判据。** 使用明确记录的阶段状态、Gate 决策和 checkpoint 顺序。
- **不把 Node engines 降到本机运行版本来掩盖环境不一致。** 先按项目声明版本测试，再决定是否调整兼容范围。
- **不重复添加 `--help` 或代理功能。** 两者已经有基础实现；补齐帮助和批量 manifest，并复现具体故障。
- **不强制所有报告采用固定字数、固定列数或数字打分。** 只在这些结构损害可读性或可比性时调整。
- **不把所有 partial 来源移入 derived。** 归档目录由实际表示方式决定；原始响应即使不完整，也仍可能属于 raw。
- **不额外创建与 AGENTS/Skills 重复的长期 lessons 文档。** 通用经验应写入现有权威位置。
- **不提交本机代理地址、客户端会话目录、私有 memory 或凭据。**

## 7. 回归验证清单

每个实施阶段至少运行对应测试；全部整改结束后执行：

- `npm run test:research-workdir`
- `npm run test:topic-consistency`
- `npm run test:report-quality`
- `npm run test:no-ai-slop`
- 新增的 `save-url` 批量与 manifest 测试
- 对应研究工作目录的 `npm run check:topic -- <workdir> --run <run-id>`
- 对应运行的 `npm run gate:research -- <stage> <workdir> --run <run-id>`

回归时至少覆盖以下失败场景：缺 Gate 2/3 就进入 analysis；缺 Gate 4 就进入 report；缺 Gate 5 就 delivery；completed run 被追加 checkpoint；archive audit 仍是模板值；模型转写伪装成 byte-exact；raw/derived 路径错配；洞察表格列错位；评分权重不合计为 1 或情景分值不符合统一规则。

测试通过只说明结构和确定性规则有效，不代表语义 Gate 可以省略。未执行的测试不得写成通过。

## 8. 证据边界与参考

- 主要复盘依据：`investment-research-workbench-2027-execution-review.md`。其中具体工具调用次数、客户端 MCP 连接状态、上下文 token 统计和本地 session 路径来自未提交的机器日志；本计划将其作为复盘记录引用，不宣称已经独立重放这些日志。
- 可由仓库交叉核验的产物：`topics/investment-research-workbench-2027/runs/2026-12-30/` 与 `topics/investment-research-workbench-2027/runs/2026-12-30-r2/` 下的 `run.json`、`execution-log.md`、`decision-log.md`、`insight-map.md`、`analysis.md`、`report.md`、`gate-reviews.md` 和 `source-index.md`。
- 实现核验位置：`.skills/deep-research/SKILL.md`、`.skills/web-research/SKILL.md`、`.skills/research-gate/SKILL.md`、`.skills/synthesis/SKILL.md`、`.skills/deep-research/references/research-artifacts.md`、`.scripts/research-workdir.js`、`.scripts/save-url.js`、`.scripts/check-report-quality.js`、`.scripts/check-topic-consistency.js`、相关测试和 `package.json`。
- Node 代理能力参考： [Node.js Enterprise Network Configuration](https://nodejs.org/learn/http/enterprise-network-configuration)；[Node.js HTTP API — Built-in Proxy Support](https://nodejs.org/download/release/latest-lithium/docs/api/http.html#built-in-proxy-support)。


## 9. 实施结果（2026-12-30）

| 整改项 | 状态 | 实施结果 |
|---|---|---|
| P0：参照对象语义与产品一手资料 | 已完成 | 主 Skill 增加产品形态/运行宿主/协议资产三层区分，并给出“参考交互形态但采用自有运行时”的示例；Gate 0/1 检查范围偷换、官方产品文档和渠道文档证据边界；Gate 4 检查来源是否同时覆盖能力与限制。 |
| P0：阶段 Gate 与运行生命周期 | 已完成 | 脚本强制 Gate 2/3 → analysis、Gate 4 → report、Gate 5 → delivery、Gate 6 → handoff；校验严格 UTC reviewed_at、checkpoint 先后和 Gate 5 的 reviewed_report_sha256。completed run 不可直接追加 checkpoint；新增显式 reopen 与原因记录。 |
| P1：raw/derived 与模型转写 | 已完成 | 来源索引新增内容表示和派生路径；校验器区分原始字节、官方原生文档、工具原样返回、模型转写和派生提取。模型转写只登记到 derived、原始捕获标记 not_captured；partial 原始响应仍可留在 raw。 |
| P1：搜索失败降级与批量捕获 | 已完成 | Web Research Skill 增加一次重试后切换搜索服务/官方文档索引的降级规则；save-url.js 新增批量清单、并发、有限重试、逐条 manifest、HTTP 失败元数据、字节数与 SHA-256、重复路径冲突检查；新增 Node 26 环境变量代理的本地 HTTP 集成测试。单 URL、代理、CA、probe、verify 功能保留。 |
| P1：上下文与编辑规范 | 已完成 | AGENTS.md、主 Skill 和 Web Research Skill 统一规定原文先落盘、按需定位读取、局部复核与宿主 Edit/Patch 优先；未将 WorkBuddy 专属工具名写成通用要求。research-workdir 帮助补齐 checkpoint/complete/reopen 命令。 |
| P2：报告结构与可复算性 | 已完成 | decision-log 改为索引加详情；洞察图采用紧凑索引和 Ixx 详情小节，旧格式保持兼容；claim-evidence-matrix 收窄；脚注与 source-index 分工；新增固定基准分的情景比较和临界权重计算脚本。 |
| P2：跨客户端交接 | 已完成 | 长期规则写回现有 AGENTS.md、Skills、Reference；继续使用 context/run/journal 作为持久化状态，没有创建平行 lessons 或客户端私有 memory 依赖。 |

### 自动化验证

GitHub Actions：Research workflow gates，run 52662340067，commit d38b120d3e82c12474f221804cdb6660db5021ec，Node 26.12.1。

| 测试 | 结果 |
|---|---:|
| test:topic-consistency | 9/9 通过 |
| test:research-workdir | 16/16 通过 |
| test:report-quality | 3/3 通过 |
| test:save-url | 4/4 通过（含本地 HTTP 代理转发） |
| test:scenario-sensitivity | 4/4 通过 |
| test:no-ai-slop | 7/7 通过 |
| gate:research -- all | 通过 |

**合计：43 项自动化测试通过，0 失败；仓库级 Gate 通过。**

### 保留的未验证边界

- 尚未在用户的 Node 22.23.4 + 实际代理/证书环境中重放旧故障。由于 package.json 的支持范围为 Node >=26.12.1，不为旧环境失败降低运行时要求；若将来需要支持 Node 22，应单独建立明确的兼容矩阵和代理集成测试。
- 本轮 CI 验证了批量成功、HTTP 503、有限重试、manifest、路径冲突，以及 Node 26.12.1 环境下通过本地 HTTP 代理转发 fetch；没有声称已验证真实企业代理、私有 CA 或外部站点策略。
- 自动化 Gate 验证结构、文件、哈希和阶段顺序，不代替 Gate Agent 对研究语义、证据质量和结论合理性的独立审核。
