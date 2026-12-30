# ADR-0017：Smart Function 支持 Workbuddy SDK 与模型回退链

- 状态：已接受（文件路径由 ADR-0032 更新）
- 日期：2026-12-27

## 背景

Smart Function（结构化文本/视觉分析、批量预分析标签）此前只接入了 Microsoft Copilot SDK。用户希望在本机也可使用 Workbuddy（`@tencent-ai/agent-sdk`）执行这些辅助调用，参考 vocal-saga literature-service 的做法，并复用指定的免费优先模型组合与思考强度档位。

## 决策

- 保留 Copilot 为默认提供方；通过 `SMART_FUNC_PROVIDER=workbuddy` 或 `smartFunc({ provider: 'workbuddy' })` / `analyze-visual.js --provider workbuddy` 选择 Workbuddy。适配代码位于 `.scripts/providers/workbuddy.js`，仅供 Smart Function 使用，不引入 Provider 注册系统或研究运行时。
- 参考 vocal-saga `literature-service/src/agents/workbuddy.ts`：
  - 每次调用走一次性 `query()`，`persistSession: false`、`settingSources: []`，无 schema 时禁用工具并限制 `maxTurns=1`，`canUseTool` 拒绝非 `StructuredOutput` 工具。
  - 传入 JSON Schema 时使用 `StructuredOutput` + `outputFormat: { type: 'json_schema', ... }`，并采用 `data` 字段包裹加 `anyOf`（对象或字符串）兼容 SDK 0.3.310+ 双层校验；返回前解包，再由 `smart-task.js` 用原 Zod schema 校验。
  - 超时与中断与 vocal-saga / common-agent-lib 一致：通过竞速 `iterator.next()`、`query` factory 与中断信号实现，停止时只调用 SDK 的 `interrupt()` 和 `iterator.return()`，不直接调用底层 `transport.close()` 强杀子进程；主超时定时器不做 `unref()`，避免流卡死时 Node 无 ref 句柄提前静默退出；检测到 401、额度不足、限流等错误文本时立即中断当前尝试，不空等超时。
- 模型与思考强度：
  - 默认 `fast`（或 `flash`）链：`hy4.1-flash`（免费）→ `kimi-k3.2-flash` → `deepseek-v4.1-flash`；`normal` 链：`kimi-k3.2-flash` → `hy4.1-flash` → `deepseek-v4.1-flash`；`power`（或 `strong`）链：`minimax-m4`。显式 `model` / `WORKBUDDY_MODEL` 指定主模型（可另传 `fallbackModels` 扩展）。
  - 回退方式与两边参考实现一致：首模型传 `model`，链中下一个不同模型作为 SDK `fallbackModel` 传入**单次 `query()`**；不在 provider 内循环为每个模型 spawn 新的 CLI 子进程。鉴权失败（401）直接报错提示 `/login`，不连开多个子进程争抢共享认证文件。
  - 思考设置与 vocal-saga 无 taskProfile 的旧调用一致：默认显式传入 `thinking: { type: 'disabled' }` 与 `effort: 'low'`，显式覆盖时才下发其他值。`effort` 与参考实现一致原样透传给 SDK，不按模型列表猜测或改写档位；SDK 在 `thinking` 关闭时不会向 CLI 发送 `--effort`。`common-agent-lib` 有 schema 时的 `adaptive`/`medium` 默认仅作为其自身任务约定，本仓库以 vocal-saga 默认优先。
  - 视觉图片通过单条 `UserMessage` 的 base64 `image` content block 发送，不依赖文件读取工具。
- 运行环境与认证边界（与 vocal-saga / common-agent-lib 严格对齐）：
  - 结构化输出与参考实现一致：`structured_output` 为 `null` 或缺失时回退解析文本中的 JSON；`StructuredOutput.data` 为 JSON 字符串（含多余尾花括号或代码围栏）时先解析再解包；`parseJsonValue` 与 vocal-saga 一致在括号扫描失败后用 `jsonrepair` 兜底，`smart-task.js` 也复用同一解析器，而不是只剥代码围栏后 `JSON.parse`。
  - **默认零认证/网关/产品配置注入**：两边参考实现均不设置 `ACC_PRODUCT_CONFIG_PATH`、`CODEBUDDY_BASE_URL` 或 `CODEBUDDY_AUTH_TOKEN`（vocal-saga `env` 仅传 `CODEBUDDY_DISABLE_PROMPT_CACHING_1H`，common-agent-lib 不传 `env`）。本仓库默认同样只传 `CODEBUDDY_DISABLE_PROMPT_CACHING_1H` 并清除宿主干扰变量（`ACC_PRODUCT_CONFIG`/`V2`/`V3`/`_PATH`、`CODEBUDDY_AUTH_FILE_PATH`、`CODEBUDDY_AUTH_TOKEN`、`CODEBUDDY_API_KEY`、`CODEBUDDY_BASE_URL`、`CODEBUDDY_INTERNET_ENVIRONMENT`、`CODEBUDDY_INTERNET_ENVIROMENT`、`CODEBUDDY_COPILOT_INTERNET_ENVIRONMENT`、`CODEBUDDY_PROJECT_CONFIG_DIR`、`CODEBUDDY_CONFIG_DIR`、`WORKBUDDY_CONFIG_DIR`、`WORKBUDDY_DEV_ENDPOINT_OVERRIDE`、`CODEBUDDY_MCP_CONFIG` 等），复用原生 `FileAuthenticationStorage` 的 `cli-external-link` 登录态。可用 `WORKBUDDY_PATH_TO_CODEBUDDY_CODE` 指定自定义 CLI 路径，默认使用 SDK 自带 CLI。
  - **子进程 `cwd` 隔离**：默认 `cwd` 为仓库外干净目录 `~/.saga-deep-research/workbuddy-workspace`（与 vocal-saga 的独立 `WORK_DIR` 一致），不在代码仓库根目录启动子 CLI，避免加载仓库 Git/工具/文件上下文。
  - 实验教训（2026-12-27）：曾默认自生成 `product-config.json` 并通过 `ACC_PRODUCT_CONFIG_PATH` + `CODEBUDDY_BASE_URL` 注入子进程，结果纯 HTTP 持同一 token 连续请求 `/v3/config` 保持 200，而 SDK 子进程第一次模型调用刚成功、服务端就全局撤销会话（`401 Session has been revoked, please login again`）。自注入 `ACC_PRODUCT_CONFIG_PATH` 还会改变 `isCustomPackage()`/`CloudProductProvider`/`SwitchBySession` 行为并影响 Remote Control 的 `ENV_CODEBUDDY_BASE_URL` 解析。因此移除默认自动生成与注入逻辑，回归参考实现的零干预方式。
  - 凭据边界补充：不读取/解密 WorkBuddy 桌面端 `~/.workbuddy` 加密凭据。`CODEBUDDY_AUTH_TOKEN` 会切到 `CustomTokenAuthenticationStorage`（`store()`/`clean()` 为空操作、`refreshToken` 为空，无法自动刷新），SDK `ProcessTransport` 强制把子进程 `CODEBUDDY_CREDENTIALS_IN_MEMORY` 设为 `'0'`（内存模式只接受进程内 handover，不读磁盘），因此这两个开关都不作为默认隔离手段。
  - “总是 log out”根因（本机 SDK 0.3.322 实测）：认证文件仍存在且无 `.logged-out` 标记，但服务端 refresh/模型请求均返回 401（`kind=unauthorized`）。SDK 会在启动时从 `auth.domain=www.codebuddy.cn` 推导 `CODEBUDDY_INTERNET_ENVIRONMENT=internal` 并加载 `product.internal.json`；同时 SDK 的 401 拦截器在命中当前端点时会调用 `logout` 撤销服务端会话。此前自注入产品配置/网关/令牌与端点错配导致会话被服务端撤销，且 token 失效后 `custom-token` 无法刷新。该 SDK 派生行为在 vocal-saga 同样存在（17:59 日志同样 `env=internal`），不是本适配器独有；修复只能保持与参考实现一致的零注入运行方式，并由用户在普通终端重新 `/login` 恢复有效登录态。
  - 可选显式覆盖（默认留空、不下发）：`WORKBUDDY_BASE_URL`、`WORKBUDDY_AUTH_FILE_PATH`、`WORKBUDDY_PRODUCT_CONFIG_PATH`、`WORKBUDDY_AUTH_TOKEN`、`WORKBUDDY_WORKDIR`（设置子 CLI 的 `cwd` 目录）。登录态被服务端撤销或过期时给出明确 `/login` 提示。

## 影响

- 新增 `@tencent-ai/agent-sdk` 与 `jsonrepair` 运行时依赖（已在 `package.json` 声明）；Skills 本身继续保持模型与平台无关。
- 若 Workbuddy 登录态失效或指定模型（含 SDK `fallbackModel`）失败，`smartFunc` 显式报错，不会静默回退到 Copilot。
