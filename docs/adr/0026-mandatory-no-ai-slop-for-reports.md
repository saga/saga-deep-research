# ADR-0026：报告生成和修改必须经过 no-ai-slop，并绑定内容哈希

- 状态：已接受
- 日期：2026-12-30
- 依据：用户明确要求“报告生成或者修改，一定要 go through 去 AI slop 臭味”，并要求参考 [shenxianpeng/no-ai-slop-zh](https://github.com/shenxianpeng/no-ai-slop-zh) 补充中文规则。来源 Skill 为 [petergyang/no-ai-slop](https://github.com/petergyang/no-ai-slop) 提交 `000650b156983f5159695b441477f4e63b25dc85` 与 [shenxianpeng/no-ai-slop-zh](https://github.com/shenxianpeng/no-ai-slop-zh) 提交 `89d6fab9079bb249c25a254924c418885e964d34`（均为 MIT 许可，署名见 `.skills/no-ai-slop/LICENSE` 与 `NOTICE`）。本 ADR 扩展 ADR-0024 的报告 Gate，不替代其洞察与论证要求。

## 背景

仓库此前已在 `AGENTS.md` 的写作规则里要求少写 AI 腔，`synthesis` 和 Gate 5 也检查结构与论证，但没有专门的去 AI 腔编辑步骤，也没有机制阻止“改完报告直接进 Gate”或“Gate 后又顺手改了几句”的情况。只靠提示词要求模型自觉，报告一旦被润色或返工就容易回到套话、空泛大词、伪洞察铺垫和假深刻收尾。

上游 `no-ai-slop` 提供了完整的英文编辑原则和 18 类模式清单，但直接照搬有三个问题：中文报告常见 AI 腔（如“值得注意的是、赋能、综上所述”）覆盖不足；上游要求输出完整改稿加 `What changed` 章节，若写进报告正文会破坏报告结构与脚注约定；上游强调保护个人语气，研究报告还必须保护证据强度、来源归因和洞察 ID。

## 决策

1. 引入 `.skills/no-ai-slop/`，包含 `SKILL.md`、`eval.md`、上游 MIT `LICENSE` 和双来源署名 `NOTICE`。保留上游全部英文禁用词与 18 类模式，并合并 `no-ai-slop-zh` 的中文词表（公文/互联网黑话如“底层逻辑、拉通、颗粒度、组合拳”，绝对化垫话如“毫无疑问、不言而喻、毋庸置疑”，补充伪洞察铺垫、假分析尾巴、重要性吹捧和模糊归因说法）和 20 类句式检查项，以及研究报告硬边界：不编数字/来源、不改证据强度、不丢脚注引用与洞察 ID，What changed 不写入报告正文。
   - 不照搬 `no-ai-slop-zh` 的“一刀切禁用词表”：`护城河、壁垒、闭环、对齐、链路、赛道、沉淀、范式、第一性原理` 等是投研或工程正常术语（如“对齐 `CREATE` 语法”“反馈闭环”“转换成本构成护城河”），只在语义自检 `eval.md` 中检查是否有具体机制支撑，不进确定性阻断正则；`全链路、生态位、飞轮效应、说到底、其实、事实上、坦白讲` 仅作 warning 提示。
2. 本仓库任何报告生成、重写、润色、局部修改和 Gate 返工改稿，交付和 Gate 前都必须完整加载 `no-ai-slop` Skill 做最小有效修改，并完成 `eval.md` 语义自检。普通独立报告再运行 `npm run check:no-ai-slop -- <报告.md>`。
3. 新增 `.scripts/check-no-ai-slop.js`：
   - 确定性扫描只把高置信套话、公文黑话、绝对化垫话、禁用词、夸饰搭配（如“彰显了……承诺/追求”）、emoji 标题等列为阻断项；代码块、行内代码、URL、引用块和参考来源脚注区不扫描，减少误伤。
   - 语义检查无法由正则可靠完成，脚本要求显式传 `--eval-passed` 才允许写审查记录，不在脚本里冒充模型自检。
   - `--record` 写 `runs/<run-id>/no-ai-slop-review.json` 时记录报告的 `sha256`、自检标记、检查结果与 warning；`--verify` 只读核对哈希并重扫当前正文，防止手改记录文件蒙混过关。
4. `research-workdir.js` 的 `report` 和 `delivery` 阶段 Gate 都调用 `verifyNoAiSlopReview`。报告在写记录后只要再改动一个字节，哈希不一致即失败，迫使 Creator 重新执行 `no-ai-slop` 编辑、自检和记录更新。Gate 5 语义审查同样把明显 AI slop 列为 `REVISE` 条件，并保持只读、不代写审查记录。
5. `check-report-quality.js` 的正向推理工整词表移除 `本质上`、`这意味着`、`关键不在于` 等本身带 AI 腔的措辞，避免一边去 AI 腔、一边用报告质量脚本奖励 AI 腔句式。
6. 历史已交付报告不批量回写审查记录；本规则约束此后新报告以及对旧报告的新增修改。对旧运行重跑 `gate report` / `gate delivery` 时，需按当前规则补做 `no-ai-slop` 后再放行。

## 影响

- 报告生成和修改是否过了 `no-ai-slop`，在 Gate 上有可核对的落盘记录和内容哈希，而不只靠 Agent 自述。
- 报告在 Gate 5 之后被改动时，交付 Gate 会拦住过期记录。
- 确定性扫描只覆盖高置信模式，完整 20+ 类句式和语气保留仍依赖 `eval.md` 与独立 Gate 5 的语义判断；脚本能挡住漏跑和大部分残留，不能保证所有表达问题被正则抓尽。
