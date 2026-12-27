# ADR-0010：通过 Smart Function 进行视觉语义分析

- 状态：已接受
- 日期：2026-12-27

## 背景

研究输入包括扫描版 PDF、图片和截图。OCR 会引入识别错误，也会丢失部分布局和视觉关系；对于语义分析，应优先让视觉模型直接观察原始图像。

## 决策

- 扩展 Smart Function，使其通过 Microsoft Copilot SDK 的 `attachments` 发送图片文件。
- 扫描版 PDF 使用 Poppler `pdftoppm` 按页渲染为 PNG，再作为图片附件；不执行 OCR。
- 视觉分析由现有模型 Provider 完成，保持 Provider 与 Smart Function 解耦。
- 对输出要求区分直接观察、语义解释和不确定项。
- 页面渲染结果和结构化分析记录保存在 `.data/research/visual-<id>/`。

## 限制

- 当前 Provider 使用的模型必须支持 Vision；不支持时由模型服务返回错误，不静默退化为文本分析。
- 单次最多发送 20 张图片，长 PDF 需分批处理。
- PDF 页面渲染依赖系统 Poppler；不增加 OCR 依赖。
- 视觉模型可能误读小字、表格和复杂版面；关键数值应保留页码并人工核对原图。
