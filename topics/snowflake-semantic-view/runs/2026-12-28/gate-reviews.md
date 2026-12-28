# Gate 审查记录（2026-12-28）

> 独立 Gate Agent 在独立 Agent 上下文中审查；当前宿主无项目子代理，使用内置 general-purpose，底层模型与 Creator 相同，标记 `same-model-independent-context`，独立性有限。
> Gate 0–6 分别决策；Gate 0/1、Gate 2/3 可在同一审查调用中连续执行，但不合并决策条目。

## 各 Gate 最终决策汇总

| Gate | 检查点 | 初审 | 最终决策 | 独立性 |
|---|---|---|---|---|
| Gate 0 | 研究简报 | REVISE | PASS | 独立上下文、同底层模型；独立性有限 |
| Gate 1 | 研究方向与范围 | REVISE | PASS_WITH_ACTIONS | 独立上下文、同底层模型；独立性有限 |
| Gate 2 | 资料搜集 | — | PASS_WITH_ACTIONS | 独立上下文、同底层模型；独立性有限 |
| Gate 3 | 来源索引 | REVISE | PASS_WITH_ACTIONS | 独立上下文、同底层模型；独立性有限 |
| Gate 4 | 证据与分析 | REVISE | PASS_WITH_ACTIONS | 独立上下文、同底层模型；独立性有限 |
| Gate 5 | 报告 | REVISE | PASS_WITH_ACTIONS | 独立上下文、同底层模型；独立性有限 |
| Gate 6 | 收敛与结束 | REVISE | PASS_WITH_ACTIONS | 独立上下文、同底层模型；独立性有限 |

## Gate 0/1（研究计划）

- **Gate 0 初审**：`REVISE`
  - **Major 1**｜`research-plan.md` §1.4/§8、`source-index.md` S04/S07｜发现：两个超长官方页面仅保存前 15,000 字符，与用户「搜索的网页原文也都要保存」的字面要求冲突｜依据：用户明确要求 + ADR-0006｜影响：原文保存完整性不可声称完全达标｜动作：保存重试/代理捕获，标 `partial`，在计划 §8 与索引披露字符数及交叉覆盖方案。
  - **Minor 2**｜`research-plan.md` §1.2｜发现：把「用户需要可操作建立方法」写成既定事实｜依据：Gate 0「用户事实与 Agent 推断区分」｜动作：显式标注为 **Agent 假设**，并登记于 `context.json.project_context.assumptions`。
- **Gate 0 复审**：`PASS`。两项均关闭，部分捕获如实披露。
- **Gate 1 初审**：`REVISE`
  - **Major 1**｜`research-plan.md` §2｜发现：缺 SQL/BI 消费侧方向，而核心问题与范围明确包含 SQL 与 BI 消费｜依据：Gate 1 覆盖检查｜动作：新增 `consumption-sql-bi` 方向并补充来源与预期产出。
  - **Minor 2**｜`research-plan.md` §2 问题-方向映射｜动作：补齐 Q1–Q6 映射。
- **Gate 1 复审**：`PASS_WITH_ACTIONS`；Major 关闭。剩余 Minor：`context.json.research_plan.directions` 未同步新增方向。
- **后续处理**：已在 `context.json` 补入 `consumption-sql-bi`，关闭该 Minor。

## Gate 2（资料搜集）

- **决策**：`PASS_WITH_ACTIONS`
- **问题与处理**：
  - **Minor 1**｜`raw/web/S04.md`、`S07.md` 及重试/代理｜发现：分别仅保存 15,000 字符（15.0% / 21.2%），所有网页捕获为 Markdown 抽取而非 HTML 字节｜处理：保留 `partial` 与表示形式披露；缺失章节由 S01/S03/S13/S14/S15/S20/S21/S33/S34 完整捕获交叉覆盖。
  - **Minor 2**｜`raw/search/WS-04-failed.md`｜HTTP 524 失败响应已保存；GA/线索由 WS-07、WS-10 补足。
- **覆盖**：五方向均已覆盖，一手官方文档为主体；含官方冲突页面、404 记录、第三方评论（HyperFRAME、Aloudata 竞品立场）与中文译文对照。

## Gate 3（来源索引）

- **初审**：`REVISE`
  - **Major 1**｜`context.json:305` vs `source-index.md`｜发现：context 称「S01–S32」，实际索引为 S01–S31、S33–S34（33 条），S32 无解释、无文件｜依据：Gate 3 ID 稳定性与可追溯性｜动作：修正 context 步骤为准确范围，并在索引说明 S32 初筛跳过、ID 保持稳定不重排。
  - **Major 2**｜`source-index.md:9`｜发现：重复入口合并说明指向未单独捕获的 URL｜依据：用户原文保存要求｜动作：改为「检索结果指向与 S26 相同内容，本轮未单独抓取该 URL，未计入已核对来源」。
  - **Minor 3**｜`source-index.md` S04 行｜发现：「两次直连与一次代理重试」与文件不符（代理仅用于 S07）｜动作：改为「两次直连重试仍被截断，r.jina.ai 代理抓取失败」。
  - **Minor 4**｜`source-index.md` S07 行｜重试/代理路径改为完整相对路径。
- **复审**：`PASS_WITH_ACTIONS`。四项全部修正；33 条来源 ID 唯一、路径存在、状态/归档状态准确，`report.md` 脚注与索引一致。

## Gate 4（证据与分析）

- **初审**：`REVISE`
  - **Blocker 1**｜`report.md` §三 DDL 模板｜发现：`COMMENT`、`EXECUTE AS`、`AI_*` 置于 `TABLES` 之前，违反 S01:32–46 与 S01:171「子句顺序重要」｜依据：研究计划成功标准 #1（可直接照做的模板）｜影响：模板可能编译失败｜动作：按 S01 语法把对象级子句移至 `METRICS` 之后、`COPY GRANTS` 之前。
  - **Major 2**｜`report.md` §五、`analysis.md` §Q4｜发现：`COPY GRANTS` future grants 方向写反｜依据：S01:242、246｜动作：改为「指定 `COPY GRANTS` 复制显式授权（除 OWNERSHIP）但不继承 schema future grants；省略则丢显式授权但继承 schema future grants」。
  - **Minor 3**｜模板 VQ SQL｜发现：使用 `AGG()` 且引用 metric 名，与 S14/S18 示例（逻辑列名 + 常规聚合）不一致｜动作：改为 `SELECT order_date, SUM(order_amount_raw) FROM sv_orders GROUP BY order_date`（逻辑 fact 名），并补注 VQ SQL 与标准 SQL `AGG()` 的区别。
  - **Minor 4**｜模板 `customers.active_customer_count`｜发现：`COUNT(DISTINCT CUSTOMER_ID)` 在客户表上并不表示「有订单的客户数」｜动作：改名为 `customers.customer_count` 并改注释「客户数」。
  - **Minor 5**｜`sql_correctness` 版本｜发现：列 v1/v2/v3 未注明 v1 已 EOL｜依据：S19:231、242–246（2026-10-14 EOL，当前默认 v3）｜动作：改为 v2/v3 并注明 EOL 与 pin 要求。
  - **Minor 6**｜Preview 范围｜发现：仅标 `EXECUTE AS CALLER` Preview｜依据：S01:197–200 标整个 `EXECUTE AS` 参数为 Preview Feature — Open｜动作：修正报告与分析中的表述。
- **复审**：`PASS_WITH_ACTIONS`。Blocker 与 Major 全部关闭，Minor 全部处理；H1/H2/H3 检验、C1–C7 冲突、计算结果（15.0%/21.2%、245/328 天、100,000 tokens、10–20 VQ、120 秒）均回到原文核对。

## Gate 5（报告）

- **初审**：`REVISE`。与 Gate 4 同一 Blocker（DDL 子句顺序）与 Major（future grants 口径），及 v1 EOL / Preview 范围 Minor。
- **复审**：`PASS_WITH_ACTIONS`。Q1–Q6 均回答，结构围绕决策而非检索流水账；脚注就近引用且全部可解析；厂商声明与第三方立场区分；冲突、限制与未实测边界已披露。

## Gate 6（收敛与结束）

- **初审**：`REVISE`
  - **Major 1**｜`report.md` §三 DDL 模板｜同 Gate 4 Blocker｜动作：修正模板顺序并复审。
  - **Minor 2**｜`context.json`、`gate-reviews.md`、`execution-log.md`、`run.json`｜发现：初审时交付物与运行登记未同步｜动作：补齐三文件并同步 context 状态、deliverables、gate_reviews、runs 与 handoff。
  - **Minor 3**｜S04/S07 partial｜已披露，不需继续抓取。
- **复审**：`PASS_WITH_ACTIONS` / 结论 `complete`。核心问题已足够回答；剩余缺口（GA/Preview 精确矩阵、C3 Terraform、无实测、无独立准确率基准）均属用户/运维侧核实事项，继续检索边际价值低。

## 确定性检查（人工 / 审查上下文核对）

- `npm run check:citations`、`npm run check:topic`：未执行（当前工具集无 Bash/命令执行）。
- 人工/独立审查上下文核对结果：33 条索引来源 ID 唯一，所有 `原始内容路径` 文件存在；`report.md` 引用脚注均有定义且全部在来源索引中，无重复定义；`context.json` 与 `run.json` JSON 结构、状态枚举、Gate 决策格式、运行 ID 与产物路径一致。


## 2026-12-28 · 报告质量整改记录

- **发现**：既有 Gate 5 检查确认了问题覆盖、引用与限制披露，但没有将跨来源洞察、解释机制、替代方案、取舍和决策含义设为阻断条件。因此报告虽包含大量正确资料，仍容易退化为能力/数据罗列。
- **处理**：新增独立 insight-map.md 与 claim-evidence-matrix.md，扩写分析底稿的跨来源综合部分，重写报告前部的综合分析与洞察章节；保留既有来源 ID、脚注、数据和证据缺口。
- **持久化**：本次整改事件写入 research-journal.md；历史阶段内容明确标记为追溯重建，不追溯声称原先有实时 checkpoint。
- **状态**：本记录不是新一次独立 Gate 决策。新增结构质量脚本和 CI 测试已加入项目；需在 Node.js 26+ 环境运行后，再进行独立语义 Gate 复核。


## Gate 5 复审状态 · 2026-12-28

- **状态：BLOCKED（等待独立语义复审）**。
- 当前 report.md 已经实质修改，新增跨来源洞察、解释机制、替代解释、决策含义和置信边界；原历史 Gate 5 PASS 只审查旧版本，不能沿用到当前版本。
- 新报告已通过 GitHub Actions 中的确定性报告结构测试，但这不能替代独立 Gate Agent 对洞察正确性、证据支持力度和推理质量的语义审核。
- 在新的独立 Gate 5 复审通过前，context.status 保持 reopened、run.json.status 保持 in_progress，不恢复完成/交付状态。
