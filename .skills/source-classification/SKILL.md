---
name: source-classification
description: 识别来源材料类型、发布者、独立性、版本和已知局限。
---

# 来源材料分类

对每个输入来源判断其实际材料性质，并选择一个 `materialType`：`raw_data`、`primary_record`、`normative_document`、`research_publication`、`official_technical_document`、`vendor_statement`、`independent_analysis`、`author_opinion` 或 `unknown`。

尽可能记录发布机构、作者、发布日期/更新日期、版本、发布状态、司法管辖区域/权威范围、独立性（`independent`、`interested_party`、`unknown`）和具体局限。不得推测缺失的元数据。区分厂商技术文档与营销性主张。标准对其规范文本具有权威性，但不能证明现实中的合规情况。原始数据集仍需检查研究方法和覆盖范围。

分类必须结合研究问题。不得计算统一可信度分数，也不得按域名给来源排名。无法确定时使用 `unknown` 并说明原因。
