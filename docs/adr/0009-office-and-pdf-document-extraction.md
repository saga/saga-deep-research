# ADR-0009：使用 officeparser 统一提取 Office 文档和 PDF

- 状态：已接受
- 日期：2026-12-27

## 背景

深度研究输入不只有网页，还包括 Word、Excel、PowerPoint、OpenDocument 和 PDF。为每种格式单独引入解析库会增加依赖和维护成本；PDF 也需要独立的提取入口和扫描件处理说明。

## 决策

使用 `officeparser` 作为统一解析依赖，提供两个薄脚本：
- `scripts/extract-office.js`：处理 DOCX、PPTX、XLSX、ODT、ODP、ODS、ODG 和 RTF。
- `scripts/extract-pdf.js`：处理 PDF，并支持显式启用 OCR。
- 共享实现放在 `scripts/lib/document-extraction.js`。

脚本支持 Markdown、纯文本和 JSON AST。PDF 需要页级定位或版面核对时使用 JSON AST；不能假设 Markdown/纯文本保留原始分页。默认不启用 OCR，扫描件由用户显式指定 `--ocr`。OCR 结果必须回看原页核验。

原始文件只读，解析输出写入独立目标；输出路径不得覆盖输入文件。研究任务应先持久化原始文件，再保存提取结果。

## 影响

- Office 和 PDF 共用同一个解析依赖，不增加第二套 PDF 引擎。
- Markdown 适合阅读，JSON AST 适合保留结构和检查页面几何信息。
- OCR 会增加运行时间和资源消耗，故不默认开启。
- 解析器无法保证完整恢复图片、复杂图表、公式或扫描页内容；研究结论必须回看原始文件核验。
