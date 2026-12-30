# 研究决策与假设日志

只记录影响研究方向、关键假设、结论或交付状态的决定；普通搜索、阅读和工具调用写入 research-journal，不必逐条变成决策。表格用于索引，复杂依据在下方以同一日期/主题标题展开。

| 日期 | 决策/假设 | 原因与替代方案 | 证据/来源 | 状态（用户确认/执行假设/待确认） |
|---|---|---|---|---|
| 2026-12-30 | 研究范围定为 D1–D6 六方向，并把问题挑战子任务的 B1–B3、B5、B7–B11、B13–B14 并入对应方向子项 | 用户给出核心四类主题并要求"不仅限这些内容"；替代方案是新增第七方向或按盲点逐项建方向，但会稀释主线并增加重复 | `runs/2026-12-30/analysis/smart-tasks/question-challenge.output.json`；`runs/2026-12-30/research-plan.md` | 执行假设 |
| 2026-12-30 | 默认研究对象为公开的通用 Deep Research 系统，不硬假设私有语料、多模态或交互形态 | 用户未指定这些边界；把结论限定在适用条件内，避免凭空扩大或缩小范围 | 用户原始问题；`context.json.scope` | 执行假设 |
| 2026-12-30 | 用 `save-url.js` 批量捕获官方与论文原文，保存字节级原始响应并计算哈希 | 直接网络探测可用（Anthropic 工程页返回 200）；比模型转写更能支持引用回溯 | `npm run save:url -- --probe https://www.anthropic.com/engineering/building-effective-agents` | 执行假设 |
| 2026-12-30 | 时间边界、全球公开资料与中英文并重、D5/D6 扩展方向均标为执行假设，不作为用户确认的约束 | Gate 0 指出用户原话未指定这些边界；避免把 Agent 自定偏好写成用户要求 | Gate 0 审查；`research-plan.md` §1 | 执行假设 |
| 2026-12-30 | 补齐 B10 的长时运行恢复子项（checkpoint/续跑/幂等/缓存），并逐条记录 A1–A8 替代路径处置；采纳 A1、A8，部分采纳 A3–A5、A7，A2 不采纳，A6 列观察线索 | Gate 1 判定 "采纳记录与方向 scope 不一致" 和 "缺失败案例与替代路径处置" 为 Major | Gate 1 审查；`research-plan.md` §2、§3 | 执行假设 |
| 2026-12-30 | 原始 HTML/PDF 采用直接字节流保存，不让 `save-url.js` 的 UTF-8 文本解码处理二进制 PDF；转换文本另存 `derived/` | `save-url.js` 拒绝保存原始 HTML 字节，且把 PDF 二进制按 UTF-8 解码后重编码导致文件损坏；字节级原始归档是引用回溯前提 | `raw/sources/capture-manifest-raw-html.json`、`capture-manifest-pdfs.json`；S13 等 PDF 重抓前后字节数 | 执行假设 |
| 2026-12-30 | Gate 2/3 整改：补 D4 检索召回一手来源 S31 与 D6 judge 偏置 S32、GAIA S34；补中文检索；把 5 份 arXiv 摘要页升级为全文 PDF；S23 排除出证据集；补登 WS-07–12 checkpoint；修复 `check-topic-consistency.js` 中 `rel` 未定义错误 | Gate 2 判 D4/D6 一手材料不足且 WS-07–12 缺 checkpoint；Gate 3 判清单与索引口径矛盾、摘要页不应标已核对原文、S23 相关性高估 | Gate 2/3 初审；`source-index.md`；`check-topic-consistency.js:481` | 执行假设 |

## 2026-12-30 问题挑战子任务采纳

Power Smart Function `research-question-challenge` 返回 14 项盲点、8 条替代路径与 7 项范围不确定。采纳 B1–B3、B5、B7–B11、B13–B14 并在 `research-plan.md` 与 `context.json.research_plan.directions` 中具体化；B4 并入 D5；B6、B12 列为观察线索，视资料可得性展开。U1–U7 不阻塞研究，相关结论按适用条件表述。所有 Smart Function 输出仅为待核验建议，不作为事实或 Gate 依据。

> 本文件由 run:init 建立。每次检索、来源阅读、计算、判断、Gate 和报告修订后立即写入，不得只留在模型上下文。
