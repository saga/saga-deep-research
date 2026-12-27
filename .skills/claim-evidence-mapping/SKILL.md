---
name: claim-evidence-mapping
description: 将材料拆分为原子主张，并建立主张、精确引文和支持或反驳关系。
---

# 主张与证据映射

将材料中的陈述拆分为原子化、可核验的主张，并指定认知状态：`verified_fact`、`attributed_claim`、`derived_result`、`inference`、`hypothesis`、`contested`、`unknown`、`human_judgment` 或 `human_decision`。

使用精确引文和来源 URL 将每条主张关联到来源证据。将证据关系标记为 `supports`、`contradicts`、`qualifies` 或 `context_only`。仅有引用并不能证明来源支持该主张。保留削弱或反驳主张的证据。Agent 推断必须指出其依赖的证据；人工决策必须明确归属于决策者。

## 质量检查

- 主张应可独立核验，避免把多个结论塞进一个主张。
- 引文必须来自对应来源，且足以支持标注的关系。
- 区分来源原话、分析者转述、计算结果和推断。
- 反面证据、限定条件和不确定性不得省略。
- 无法定位原文时标记为未知，不得补造引用。
