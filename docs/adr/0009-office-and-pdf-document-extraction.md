# ADR-0009：使用 officeparser 统一提取 Office 文档和 PDF

- 状态：已接受
- 日期：2026-12-27

## 决策

使用 `officeparser` 作为 Office / OpenDocument 和 PDF 的统一解析依赖。辅助脚本统一放在 `.scripts/`：
- `.scripts/extract-office.js`：DOCX、PPTX、XLSX、ODT、ODP、ODS、ODG 和 RTF。
- `.scripts/extract-pdf.js`：PDF 文本和结构提取。
- `.scripts/lib/document-extraction.js`：共享解析和输出逻辑。

脚本支持 Markdown、纯文本和 JSON AST。默认不启用 OCR；如显式启用，识别结果必须回看原页核验。视觉语义分析另走图片附件流程，不执行 OCR。

## 影响

- Office 和 PDF 共用同一个解析依赖。
- Markdown 适合阅读，JSON AST 适合保留结构和检查页面几何信息。
- 原始文件只读，输出不得覆盖输入文件。
- 解析器无法保证完整恢复图片、复杂图表、公式或扫描页内容；研究结论必须回看原始文件核验。
