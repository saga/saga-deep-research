# 执行日志（重跑 2026-12-28）

- 运行 ID：`2026-12-28`
- 研究基准日：2026-12-28
- 主研究者：当前会话 Agent
- 产物目录：`topics/investment-research-deep-research/runs/2026-12-28/`
- 上一轮基线：`topics/investment-research-deep-research/` 根目录的 `report.md`、`source-index.md`、`gate-reviews.md`、`context.json`（保留并在开头加注重跑指针，未覆盖正文）

## 1. 阶段与路由

| 阶段 | 节点 | 结果 | 说明 |
|---|---|---|---|
| intake | 判断研究规模 | full | 多方向、持续报告、重要决策；进入完整研究 |
| design | 研究问题与方向 | ready | 沿用既有范围；补 H1–H3、竞品与取舍映射 |
| gate 0/1 | 研究计划审查 | PASS_WITH_ACTIONS（复审） | 首轮 Gate 1 REVISE；修订后关闭 5 项 |
| scope_confirmation | 范围确认 | skipped | 用户明确要求完整重跑；按“沿用既有范围”执行假设处理，已在计划与 Gate 记录 |
| discovery | 资料搜集与索引 | analysis_ready | 复核 S01–S48；更新来源索引；记录冲突/受限 |
| gate 2/3 | 搜集与索引审查 | PASS_WITH_ACTIONS | 3 项 Major（S18、S34–S44、分析文件）已处理 |
| analysis | 证据分析 | synthesis_ready | 新增 `analysis.md`；含失败模式与 H3 检验 |
| gate 4 | 证据分析审查 | PASS_WITH_ACTIONS（复审） | 首轮 REVISE；2 项 Major + 4 项 Minor 已处理 |
| synthesis | 报告综合 | review | 生成 `report.md`（48 个来源、Mermaid 架构图） |
| gate 5 | 报告审查 | PASS_WITH_ACTIONS | 4 项 Minor 已处理 |
| closure | 收敛/结束 | revise_report → complete | Gate 6 首轮因缺 `gate-reviews.md`/`execution-log.md` 判 REVISE；补齐后复审 PASS_WITH_ACTIONS |
| final_delivery | 交付 | complete | 更新 `context.json`；根目录分析文件已生成 |

## 2. 工具与能力限制

- 可用：Read、Glob、Grep、Write、Edit、WebSearch、WebFetch、Agent（general-purpose）、present_files。
- 不可用：Bash/命令执行、项目 Skill 自动发现（`Skill("deep-research")` 报 not found）、项目子代理（`research-gate`/`source-screening`/`synthesis`）。
- 模型：单模型执行；未实际调用 `hy4.1-flash`/`kimi-k3.2-flash`/`minimax-m4`；Gate 用内置 general-purpose，独立上下文但同底层模型。
- PDF：WebFetch 不解析 PDF；S18 用 r.jina.ai 解析成功；S30–S33 用 ACL 摘要页；S36 用 arXiv HTML；S40 受限。
- 文本代理：S09、S13 的折叠 FAQ 用 r.jina.ai 核对。

## 3. 关键访问记录

| 来源 | 访问结果 | 备注 |
|---|---|---|
| S01 what-is-alphasense | 成功 | 页面标注 Last updated 2026-11-25；数量与冲突已记录 |
| S02 AMR Consumption | 成功 | 旧 URL 解析到新帮助中心文章 |
| S03 Broker Research | 成功 | 1,500+ providers；API 下载不支持 |
| S04/S05/S06/S07/S08 | 成功 | S05 专家数写 nearly 185,000（与 S01 冲突） |
| S09 deep-research-for-users | 直接抓取仅 FAQ 标题；r.jina.ai 成功 | 1,000+ firms；句级引文；权限镜像 |
| S10 SuperAnalyst | 成功 | 未提 7 个预置 agent/Intralinks（已改引 S45/S46） |
| S11 Month Our Users Stopped Searching | 成功 | Scheduled Agents 2026-02；19%；95% 引述 |
| S12/S13 Security | 成功（S13 经 r.jina.ai） | 98% citation accuracy；每客户独立 S3 bucket；留存说明 |
| S14 $700M facility | 成功 | ARR 等数字确认 |
| S15 Forrester 转载 | 成功 | 29 项中 14 项；原报告受控 |
| S16 shouldiuse | 成功（页面+文本代理） | 无 $18,375/$125,124；G2 4.6/398；五位数；2/5；数据滞后 |
| S17 Dynamic Context | 成功 | 查询前丰富、条件化过滤、多模型路由 |
| S18 CFA PDF | r.jina.ai 解析成功 | 49%/42%；GenAI 场景 22%/20%；隐私 50%/不可解释 46% |
| S19 BlackRock | 成功 | 400k+ 电话会/17k+ 公司；2024Q1 500 场 |
| S20 Morgan Stanley | 成功 | 70k+ 研报/年；引文链接；邮件草稿 |
| S21 SEC 2024-36 | 新闻稿成功；命令 PDF 未解析 | 罚款 $225k/$175k；Marketing Rule |
| S22 FINRA 24-09 | 成功 | 技术中立；第三方嵌入；Rule 3110/2210 |
| S23 SR 26-2 | 成功 | 取代 SR 11-7/21-8；>$30B；风险为本 |
| S24/S25 MiFID II Art 36/37 | 成功（S25 首次 202 后重试） | 投资研究定义/营销传播；冲突措施/信息屏障 |
| S26 EU AI Act timeline | 成功 | 2026-08-02/2027-12-02/2028-08-02 |
| S27 中国办法 | 成功 | 第 2 条范围；第 4/7/11/19 条 |
| S28/S29 arXiv HTML | 成功 | DocFinQA v3；Yepes 切分 |
| S30–S33 ACL 摘要页 | 成功 | AFR/SSC/TrustRAG/Cost-aware 数字确认 |
| S34/S35 arXiv 摘要 | 成功 | 四阶段；Planner-Coordinator-Executors |
| S36 ALCE | arXiv HTML 成功 | 26.7 vs 73.6；κ 0.698/0.525 |
| S37 Kensho | 成功 | 时间冻结；五类评估面 |
| S38 FinanceBench | 成功 | 10,231 题；150 例；81% |
| S39 DeepResearch Bench | 成功 | 100 题/22 领域；48.88/46.98/42.25；PAR 71.33/68.44 |
| S40 SourceCheckup | 受限（HHS 页） | 不引用具体百分比 |
| S41/S42 arXiv 摘要 | 成功 | BloombergGPT；间接提示注入 |
| S43 OpenAI Hebbia | 成功 | 厂商测试 99.5%/97.9% |
| S44 Perplexity Finance Search | 成功 | 授权数据+实时行情+引文；FinSearchComp T1 |
| S45 Due Diligence Workspace | 成功 | seven pre-built agents |
| S46 Intralinks | 成功 | VDRPro 连接器；权限保留 |
| S47 Pricing | 成功 | 套餐结构；无公开单价；1,500+ firms |
| S48 Trust Center | 成功 | SOC 2/ISO 列表；详细报告受控 |
| Vendr AlphaSense | 重定向到 Vertice 通用页 | 不用于价格数字 |
| SEC 命令 IA-6573/6574 | 未直接抓取 | 细节标未复核 |

## 4. 确定性检查

- `npm run check:citations`：未执行（无 Bash）。人工 Grep 结果：48 个定义、48 个 ID、正文均引用；无重复/缺失。
- JSON 校验：未执行脚本；人工检查 `context.json` 结构。
- 跨文件检查：人工核对 report/source-index/context 的 ID、状态、路径与关键数字。
- 未执行项已登记在根目录分析文件第 5 节。

## 5. 关键决策

1. 不覆盖上一轮根目录产物；本轮写入 `runs/2026-12-28/`，保留基线，`context.json` 增量登记。
2. 删除无来源支持的合同金额与 S16 用户评论细节；SourceCheckup 具体百分比移出核心结论。
3. 补引 S45/S46 修正“7 个预置 agent / Intralinks”来源错配；修正 S01 日期、S18 场景/日期、AFR/SSC/Smart Summaries 表述。
4. 保留并披露来源冲突（broker/专家/Canalyst/客户数/ARR）。
5. Gate 0–6 全部执行；Gate 4/6 首轮 REVISE 后修订复审。

## 6. 未解决/后续

- 采购尽调：AlphaSense 98% 引文准确率独立复测、逐条合规映射、审计日志留存期。
- 法务确认：SR 26-2 对非银行投顾/券商适用性；MiFID II 留痕；EU AI Act Art 50 具体条文。
- 技术：SourceCheckup 全文、SEC 命令 PDF、S30–S33/S36 PDF 全文逐表核对。
- 工具：Bash、项目 Skill 自动发现、项目子代理、PDF 解析、WebFetch 折叠 FAQ 渲染。


## 7. 复盘问题修复状态（2026-12-28）

- **已修复**：研究运行规范、run manifest、运行历史和 active run 指针；顶层状态生命周期；Gate 0–6 独立决策；无项目子代理时的 Gate 独立性声明；范围沿用规则；跨文件一致性脚本与测试；当前报告中 AFR 分母不确定性和 Forrester 受控副本的准确表述。
- **已修复**：根目录 2026-12-27 报告增加显著的历史基线/已取代标识，明确不得作为当前结论使用。
- **未能追溯修复**：2026-12-27/28 已访问网页/API 的历史完整响应和原始来源内容不在当前 Git 仓库中，继续标记为 missing_legacy。不能用今天重新访问的网页冒充历史快照；若重做研究，必须重新捕获并保存。
- **工具限制仍存在**：当前宿主不自动发现项目 Skills、不提供项目子代理，也不能从原始研究会话获取 PDF 二进制/历史 HTTP 响应。文档已明确手动加载与降级审查方法；这不是本轮仓库代码可以改变的宿主能力。
- **确定性验证**：新增 `.scripts/check-topic-consistency.js`，覆盖脚注/来源 ID 对应、ID 唯一性、来源状态、原始内容路径存在性、`missing_legacy` 警告、context 重要来源、Gate 决策、运行 manifest 和产物路径；新增 5 个 Node 内置测试。提交版脚本和测试文件已完成语法检查，并对其核心验证逻辑使用隔离文件系统夹具实际执行（完整归档、缺失路径、历史缺档和错误引用场景均符合预期）。由于当前执行环境不是仓库要求的 Node.js 26.12.1 环境，本轮没有声称 `npm run test:topic-consistency` 已在目标运行时执行；该命令需在目标 Node 环境复验。完整研究主题的历史原始资料归档仍有缺口，必须单独披露。


## 2026-12-28 来源重新获取补记

- 重新获取任务：Firecrawl batch scrape，任务 ID：`job_bdc9bc565f56ac2f592d6200`。
- 时间窗口：`2026-12-28T01:27:33.743Z` 至 `2026-12-28T01:27:54.438Z`。
- 结果：48/48 个来源 URL 抓取成功，0 失败；每条来源均导出 Firecrawl Markdown 表示。导出 ID：`exp_ec27a5020ae17c97e58409ab`；ZIP 导出记录 48 条、1,443,561 bytes。
- 捕获清单：`recapture-manifest.json`，记录逐来源 ID、标题、URL、SHA-256、UTF-8 字节数、工具表示和归档状态。
- **归档边界**：本仓库为 public 仓库。本次只提交元数据与完整性清单，不将第三方网页/论文整篇正文提交到公开 Git 历史。故本轮正文状态为 `retrieved_not_archived`，不能标成 `complete`；两份来源索引所记录的历史原始档案仍保持 `missing_legacy`。
- 本轮工具返回的是 Firecrawl Markdown 导出，不是网页原始 HTML 或 PDF 原始字节。S18 等 PDF 来源不应据此记为 PDF 原件已保存。
