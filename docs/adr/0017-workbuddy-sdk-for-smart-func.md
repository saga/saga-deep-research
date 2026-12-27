# ADR-0017：Smart Function 支持 Workbuddy SDK 与模型回退链

- 状态：已接受
- 日期：2026-12-27

## 背景

Smart Function（结构化文本/视觉分析、批量预分析标签）此前只接入了 Microsoft Copilot SDK。用户希望在本机也可使用 Workbuddy（`@tencent-ai/agent-sdk`）执行这些辅助调用，参考 vocal-saga literature-service 的做法，并复用指定的免费优先模型组合与思考强度档位。

## 决策

- 保留 Copilot 为默认提供方；通过 `SMART_FUNC_PROVIDER=workbuddy` 或 `smartFunc({ provider: 'workbuddy' })` / `analyze-visual.js --provider workbuddy` 选择 Workbuddy。适配代码位于 `.scripts/providers/workbuddy.js`，仅供 Smart Function 使用，不引入 Provider 注册系统或研究运行时。
- 参考 vocal-saga `literature-service/src/agents/workbuddy.ts`：
  - 每次调用走一次性 `query()`，`persistSession: false`、`settingSources: []`，无 schema 时禁用工具并限制 `maxTurns=1`，`canUseTool` 拒绝非 `StructuredOutput` 工具。
  - 传入 JSON Schema 时使用 `StructuredOutput` + `outputFormat: { type: 'json_schema', ... }`，并采用 `data` 字段包裹加 `anyOf`（对象或字符串）兼容 SDK 0.3.310+ 双层校验；返回前解包，再由 `smart_func.js` 用原 Zod schema 校验。
  - 超时与中断通过竞速 `iterator.next()`、`interrupt()` 及关闭 transport 实现；检测到 401、额度不足、限流等错误文本时立即中断当前尝试，不空等超时。
- 模型与思考强度：
  - 默认 `fast`（或 `flash`）链：`hy4.1-flash`（免费）→ `kimi-k3.2-flash` → `deepseek-v4.1-flash`；`normal` 链：`kimi-k3.2-flash` → `hy4.1-flash` → `deepseek-v4.1-flash`；`power`（或 `strong`）链：`minimax-m4`。显式 `model` / `WORKBUDDY_MODEL` 固定单个模型（可另传 `fallbackModels` 扩展）。
  - 思考强度 `effort` 默认 `high`；分析汇总场景传 `max`（或 `WORKBUDDY_EFFORT=max`）。按模型实际支持的 effort 列表向下收敛（如 `hy4.1-flash` 仅支持 `high`，`deepseek-v4.1-flash` 不支持 `medium`/`xhigh`）。不默认关闭 thinking，因为部分模型 `canDisableThinking=false`。
  - 视觉图片通过单条 `UserMessage` 的 base64 `image` content block 发送，不依赖文件读取工具。
- 运行环境与认证边界（与 vocal-saga 对齐：纯 `query()` + 原生 CLI 登录态，不碰桌面凭据）：
  - 清除宿主会话注入子进程的干扰变量（`CODEBUDDY_SERVICE_PROXY_URL`、`CODEBUDDY_HOST`、`WORKBUDDY_CONFIG_DIR`、`CODEBUDDY_CONFIG_DIR`、`CODEBUDDY_MCP_CONFIG`、`ACC_PRODUCT_CONFIG`/`V2`/`V3` 等）；可用 `WORKBUDDY_PATH_TO_CODEBUDDY_CODE` 指定自定义 CLI 路径，默认使用 SDK 自带 CLI。
  - 凭据边界：默认使用 CodeBuddy CLI 原生登录态（`Tencent-Cloud.coding-copilot.info`，`authentication.type = cli-external-link`，支持自动刷新）。不读取/解密 WorkBuddy 桌面端 `~/.workbuddy` 加密凭据，也不默认注入 `CODEBUDDY_AUTH_TOKEN`（注入会切换到 `CustomTokenAuthenticationStorage`：`store()`/`clean()` 为空操作、无 refresh token、token 被拒后无法刷新）。
  - 网关与产品配置对齐：本机 `local_storage` 若缓存 `internal` 环境，CLI 的 `ClientInternetEnviromentProductProvider` 会加载 `product.internal.json`（`endpoint=https://copilot.tencent.com`），与 `www.codebuddy.cn` 登录会话域名不一致导致请求与刷新 401。默认在仓库外用户目录 `~/.saga-deep-research/workbuddy/product-config.json` 自动生成无令牌的干净产品配置（`0600`，保留模型目录，`authentication` 固定为 SDK `cli-external-link` / `Tencent-Cloud.coding-copilot`，`endpoint` 取自 CLI 登录文件 `auth.domain`），并通过 `ACC_PRODUCT_CONFIG_PATH` 传入；同时设置 `CODEBUDDY_BASE_URL=<origin>/v2`（可用 `WORKBUDDY_BASE_URL` 显式覆盖）。该路径同时保证 `FileAuthenticationStorage.getAuthSavePath()` 固定解析到 `Tencent-Cloud.coding-copilot.info`，不会误读共享目录下的 `workbuddy-desktop.info`。
  - 可选覆盖：`WORKBUDDY_AUTH_FILE_PATH`（显式独立认证文件）、`WORKBUDDY_PRODUCT_CONFIG_PATH`（自定义产品配置）、`WORKBUDDY_AUTH_TOKEN`（仅明确需要静态令牌时设置，走 `custom-token`，不自动刷新，默认按 JWT `iss` 对齐网关）。注意 SDK `ProcessTransport` 会强制把子进程 `CODEBUDDY_CREDENTIALS_IN_MEMORY` 设为 `'0'`，且内存模式本身不从磁盘恢复会话，因此内存凭据开关对独立 SDK 子进程无效。登录态被服务端撤销或过期时给出明确 `/login` 提示。

## 影响

- 新增 `@tencent-ai/agent-sdk` 运行时依赖（已在 `package.json` 声明）；Skills 本身继续保持模型与平台无关。
- 若 Workbuddy 登录态失效或指定模型全部失败，`smartFunc` 显式报错，不会静默回退到 Copilot。
