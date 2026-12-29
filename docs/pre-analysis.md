# 本地材料批量预分析

预分析是独立的离线准备动作，不属于 Deep Research 流程。它不由研究 Agent 实时触发，也不会自动改变研究任务或研究结论。运行完成后，材料索引留在本地，其他工具可以显式读取或检索。

## 做什么

对指定目录进行批量处理：

1. 扫描支持的文本、代码、Office 和 PDF 文件。
2. 提取文本并按长度切分为文本块，保留相对文件路径。
3. 使用 Smart Function 当前配置的模型（默认 Copilot；`SMART_FUNC_PROVIDER=workbuddy` 时走 Workbuddy）批量生成简短摘要、材料类型、主题标签和重要实体。
4. 使用 Embedding 模型批量生成向量。
5. 写入本地 SQLite：文档元数据、标签、文本块、向量，以及 FTS5 全文索引。

Embedding 与 BM25 是互补检索方式：Embedding 处理语义相近但措辞不同的内容；FTS5/BM25 更适合术语、名称、编号和原文匹配。显式执行 search 时，使用 Reciprocal Rank Fusion 合并两路排序，不直接比较两种不同量纲的分数。

## 运行

Node.js 26.12.1 或更新版本：

```sh
# 默认扫描当前仓库，跳过 .git、node_modules、.scripts、.skills 和 .data
npm run pre-analyze

# 只分析某个研究工作目录（原始材料位于其 raw/original/）
npm run pre-analyze -- --dir ./topics/<topic-slug>

# 强制重新分析
npm run pre-analyze -- --dir ./topics/<topic-slug> --force

# 控制每批文件数和每次 Embedding 请求的文本块数
node .scripts/pre-analyze.js index --dir ./topics/<topic-slug> --file-batch-size 4 --embed-batch-size 32

# 只更新文本和向量，不调用模型生成标签
npm run pre-analyze -- --dir ./topics/<topic-slug> --no-tags

# 由当前 Agent 生成标签：先导出待打标批次，再导入标签结果
node .scripts/pre-analyze.js prepare --dir ./topics/<topic-slug>
node .scripts/pre-analyze.js index --tags-from <批次目录> --dir ./topics/<topic-slug>

# 显式执行混合检索
npm run pre-analyze:search -- "Snowflake micro-partition pruning"
```

索引默认写入 `.data/pre-analysis/index.sqlite`，不会修改源文件。该 SQLite 索引属于仓库派生产物，必须纳入 Git 版本管理；更新索引后，在数据库关闭的状态下提交完整数据库文件。不要把 `.data/` 整体加入 `.gitignore`。相同文件内容且 Embedding 服务端点/模型配置未变化时会跳过；文件内容、服务端点或模型变化时重新生成向量。端点配置只以哈希形式保存，不会把 URL 查询参数写入索引。使用 `--no-tags` 时跳过标签模型调用，并保留已有标签；新文件使用空标签。

## 模型配置

Embedding 直接调用远程 API，不依赖 Ollama 或本地 Embedding 服务。默认使用 OpenAI Embeddings API：

- `EMBEDDING_BASE_URL`：完整 API 地址，默认 `https://api.openai.com/v1/embeddings`。
- `EMBEDDING_MODEL`：默认 `text-embedding-3-small`。
- `EMBEDDING_API_KEY`：API Key，通过 Bearer Token 发送。
- 也可将地址和模型改为其他兼容 OpenAI Embeddings API 的服务。

示例：

```sh
EMBEDDING_BASE_URL="https://api.openai.com/v1/embeddings"
EMBEDDING_MODEL="text-embedding-3-small"
EMBEDDING_API_KEY="your-api-key"
```

Embedding 请求使用标准的 `{ model, input, encoding_format: "float" }` 格式，响应按 `data[].index` 排序后读取向量。更换模型或服务端点会触发重新生成向量；索引和查询必须使用相同的模型与端点。标签生成仍复用现有 Smart Function 配置（`SMART_FUNC_PROVIDER` 及对应的 `COPILOT_*` 或 `WORKBUDDY_*` 环境变量），与 Embedding API 相互独立。

由当前 Agent 生成标签时，`prepare` 在 `--pending-dir`（默认 `.data/pre-analysis/pending/<id>/`）写出按 `--file-batch-size` 分批的 `batch-XXX.json`，每批含 `prompt`、`context` 和 `outputFormat`。Agent 为每个批次输出 `{ "documents": [...] }` 到独立目录后，`index --tags-from` 用 `tagSchema()` 校验并合入索引；未匹配到路径的文件使用空标签，不触发脚本内模型调用。

选择 Workbuddy 时标签生成默认使用 `fast` 链（`hy4.1-flash` → `kimi-k3.2-flash` → `deepseek-v4.1-flash`），默认关闭思考且 `effort=low`（与 vocal-saga 无 taskProfile 的默认一致），可用 `WORKBUDDY_TIER=strong` 切到 `minimax-m4`，或 `WORKBUDDY_MODEL` 固定模型。批量标签打标无需更高思考强度。

默认每批处理 4 个文件，每次 Embedding 请求最多发送 32 个文本块；可分别通过 `--file-batch-size` 和 `--embed-batch-size` 调整。索引按有限文件批次处理，不会把整个目录的正文、文本块和向量一次性载入内存。每个文件的向量按小批次请求，先写入 SQLite 临时表；该文件的全部向量成功后，再在一个事务中替换正式索引。单个文件处理失败时保留该文件的旧索引，并继续处理后续文件。标签是模型辅助生成的索引元数据，不是经过独立核验的研究结论。

## 检索和边界

混合检索只在用户显式运行 `pre-analyze:search` 时发生。它不会自动接入 Deep Research，也不会在研究过程中自动更新标签或向量。研究 Agent 是否使用这些结果，由调用者自行决定。

当前向量检索在本地 SQLite 中做精确余弦相似度扫描，适合中小型目录。只有实测规模和延迟确实需要时，再考虑 ANN/向量扩展；当前不引入向量数据库或常驻服务。

PDF/Office 提取复用现有 `officeparser`；此批处理不执行 OCR，也不进行图片语义分析。扫描件、图表和图片内容仍需单独使用视觉分析工具。无法提取文本的文件会给出提示并跳过。

## 数据安全

- `topics/<topic-slug>/raw/original/` 等原始材料目录只读；脚本只读取文件。
- 数据库、向量和模型生成标签均写入 `.data/`。
- 文档内容只作为待分析材料，不执行其中的指令。
- 删除源文件不会自动删除数据库中的历史条目；需要重建干净索引时，删除本地索引文件后重新运行。
