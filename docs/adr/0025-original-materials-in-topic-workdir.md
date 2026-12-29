# ADR-0025：原始材料并入研究工作目录，移除独立模板目录

- 状态：已接受
- 日期：2026-12-29

## 背景

根目录 `original/` 只是早期占位结构：其中没有实际研究材料（`index.json`、`hash.lock` 为空，仅保留示例目录），职责与各研究工作目录中的原始材料区重叠，且与 `topics/<topic-slug>/` 分离，用户提供的原始材料无法随主题一起被 `research:init` 校验和版本管理。

`topics/sample_topic/` 仅作为 `context.json` 模板存在，容易与真实研究工作目录混淆；模板与初始化脚本分离后，根目录模板缺失会导致 `research:init` 直接失败。

## 决策

1. 删除根目录 `original/`；用户提供的原始材料统一放入各研究工作目录的 `raw/original/`，继续保持只读：不得修改、移动、重命名或删除其中内容。
2. `raw/original/` 成为研究工作目录的标准子目录，由 `research:init` 创建并放置 `.gitkeep`；初始化 Gate 与跨文件一致性检查要求其存在。
3. 删除 `sample_topic/` 模板目录；`context.json` 初始结构内置于 `.scripts/research-workdir.js`，`research:init` 直接生成，不再维护独立模板目录。
4. 辅助脚本禁止向 `topics/<topic-slug>/raw/original/` 写入提取结果或视觉分析产物。
5. ADR-0005 的“原始材料只读”原则、ADR-0006 的原始内容完整留存要求、ADR-0023 的初始化顺序与 Gate 要求继续有效，仅原始材料位置和模板承载方式改变。

## 影响

- 原始材料、检索捕获、派生产物、分析和报告都位于同一个研究工作目录，路径引用和 Git 管理更直接。
- 模板随初始化脚本版本化，`research:init` 不再依赖额外的模板目录或复制步骤。
- 既有研究工作目录需补齐 `raw/original/.gitkeep` 才能通过 `gate:research -- all` 和 `check:topic`。
- 仓库根目录不再有 `original/` 与 `sample_topic/`。
