# ADR-0010：通过 Smart Function 进行视觉语义分析

- 状态：已接受（文件路径由 ADR-0032 更新）
- 日期：2026-12-27

## 决策

- Smart Function 通过视觉附件将图片直接发送给支持 Vision 的模型。
- 扫描版 PDF 使用 Poppler `pdftoppm` 按页渲染为 PNG，再作为图片附件；不执行 OCR。
- 视觉分析辅助脚本位于 `.scripts/analyze-visual.js`，通用调用函数位于 `.scripts/smart-task.js`（原 `.scripts/smart_func.js`，已合并，见 ADR-0032）。
- 输出区分直接观察、语义解释和不确定项。
- 页面渲染结果和分析 JSON 写入独立输出目录。

## 限制

- Smart Function 所选模型与适配器（Copilot 或 Workbuddy）必须支持 Vision；不支持时应显式报错，不得静默退化为文本分析。
- 单次最多发送 20 张图片，长 PDF 需分批处理。
- PDF 页面渲染依赖系统 Poppler；不增加 OCR 依赖。
- 视觉模型可能误读小字、表格和复杂版面；关键数值应保留页码并人工核对原图。
