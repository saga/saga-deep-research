# ADR-0018：宿主 Agent 直接执行时的辅助脚本边界

- 状态：已接受（文件路径由 ADR-0032 更新）
- 日期：2026-12-27

## 背景

在 WorkBuddy 或 VS Code Copilot 中可以直接加载 Skills、查看图像、读取文件并运行 Node.js 脚本。此时语义判断由当前宿主 Agent 完成，不需要辅助脚本再内嵌模型调用；同时仍希望保留 Smart Function 封装（现为 `smart-task.js`，见 ADR-0032）与两个 SDK 适配器，供脚本独立执行时使用。

## 决策

- 辅助脚本增加确定性准备与结果导入入口，不引入新的研究运行时或 Provider 注册系统：
  - `.scripts/analyze-visual.js --prepare` 完成输入校验、SHA256、PDF 页面渲染与 `manifest.json` 输出；`--manifest` + `--result` 将宿主 Agent 产出的 JSON 合成为原记录格式。不带这两个参数时，脚本继续通过 `smartFunc` 调用模型。
  - `.scripts/pre-analyze.js prepare` 导出待打标批次 JSON（含 `prompt`、`context`、`outputFormat`）；`index --tags-from` 用现有 `tagSchema()` 校验并导入宿主 Agent 产出的标签。不带 `--tags-from` 时，继续通过 `tagBatch` 调用模型。
- Smart Function 层（`.scripts/smart-task.js`、`.scripts/providers/copilot.js`、`.scripts/providers/workbuddy.js`）和两个 SDK 依赖保留，职责限于脚本内模型调用。
- 主 Skill 与专项 Skill 继续由当前 Agent 执行；模型档位由宿主 Agent 按可用模型选择，脚本不提供 Flash / Normal / Power 自动路由。
- 研究产物、研究工作目录、共享上下文、`topics/<topic-slug>/raw/original/` 只读和 Embedding API 配置维持现状。

## 影响

- ADR-0010 的视觉分析原则、ADR-0014 的批量预分析与混合索引原则、ADR-0017 的 SDK 适配器配置继续有效；本决策仅补充「语义判断由宿主 Agent 承担时」的脚本入口，不替代上述决策中的证据与索引方法。
- 宿主 Agent 的输出由脚本在导入边界做结构校验（`zod` / JSON 对象检查），不依赖 SDK 的强制结构化输出与自动模型回退。
- `analyze-visual` 在宿主 Agent 模式下分担为两次脚本执行与一次 Agent 看图；`pre-analyze` 的打标由单条命令变为导出批次、Agent 产出、导入建索引三步。需要全自动批处理时，仍可使用脚本内 Smart Function 路径。
