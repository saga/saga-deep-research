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
  - 超时与中断与 vocal-saga / common-agent-lib 一致：通过竞速 `iterator.next()` 与中断信号实现，停止时只调用 SDK 的 `interrupt()` 和 `iterator.return()`，不直接调用底层 `transport.close()` 强杀子进程；检测到 401、额度不足、限流等错误文本时立即中断当前尝试，不空等超时。
- 模型与思考强度：
  - 默认 `fast`（或 `flash`）链：`hy4.1-flash`（免费）→ `kimi-k3.2-flash` → `deepseek-v4.1-flash`；`normal` 链：`kimi-k3.2-flash` → `hy4.1-flash` → `deepseek-v4.1-flash`；`power`（或 `strong`）链：`minimax-m4`。显式 `model` / `WORKBUDDY_MODEL` 指定主模型（可另传 `fallbackModels` 扩展）。
  - 回退方式与两边参考实现一致：首模型传 `model`，链中下一个不同模型作为 SDK `fallbackModel` 传入**单次 `query()`**；不在 provider 内循环为每个模型 spawn 新的 CLI 子进程。鉴权失败（401）直接报错提示 `/login`，不连开多个子进程争抢共享认证文件。
  - 思考强度 `effort` 默认 `high`；分析汇总场景传 `max`（或 `WORKBUDDY_EFFORT=max`）。按模型实际支持的 effort 列表向下收敛（如 `hy4.1-flash` 仅支持 `high`，`deepseek-v4.1-flash` 不支持 `medium`/`xhigh`）。不默认关闭 thinking，因为部分模型 `canDisableThinking=false`。
  - 视觉图片通过单条 `UserMessage` 的 base64 `image` content block 发送，不依赖文件读取工具。
- 运行环境与认证边界（与 vocal-saga / common-agent-lib 严格对齐）：
  - **默认零认证/网关/产品配置注入**：两边参考实现均不设置 `ACC_PRODUCT_CONFIG_PATH`、`CODEBUDDY_BASE_URL` 或 `CODEBUDDY_AUTH_TOKEN`（vocal-saga `env` 仅传 `CODEBUDDY_DISABLE_PROMPT_CACHING_1H`，common-agent-lib 不传 `env`）。本仓库默认同样只传 `CODEBUDDY_DISABLE_PROMPT_CACHING_1H` 并清除宿主干扰变量（`CODEBUDDY_SERVICE_PROXY_URL`、`CODEBUDDY_HOST`、`WORKBUDDY_CONFIG_DIR`、`CODEBUDDY_CONFIG_DIR`、`CODEBUDDY_MCP_CONFIG`、`ACC_PRODUCT_CONFIG`/`V2`/`V3` 等），复用原生 `FileAuthenticationStorage` 的 `cli-external-link` 登录态。可用 `WORKBUDDY_PATH_TO_CODEBUDDY_CODE` 指定自定义 CLI 路径，默认使用 SDK 自带 CLI。
  - **子进程 `cwd` 隔离**：默认 `cwd` 为仓库外干净目录 `~/.saga-deep-research/workbuddy-workspace`（与 vocal-saga 的独立 `WORK_DIR` 一致），不在代码仓库根目录启动子 CLI，避免加载仓库 Git/工具/文件上下文。
  - 实验教训（2026-12-27）：曾默认自生成 `product-config.json` 并通过 `ACC_PRODUCT_CONFIG_PATH` + `CODEBUDDY_BASE_URL` 注入子进程，结果纯 HTTP 持同一 token 连续请求 `/v3/config` 保持 200，而 SDK 子进程第一次模型调用刚成功、服务端就全局撤销会话（`401 Session has been revoked, please login again`）。自注入 `ACC_PRODUCT_CONFIG_PATH` 还会改变 `isCustomPackage()`/`CloudProductProvider`/`SwitchBySession` 行为并影响 Remote Control 的 `ENV_CODEBUDDY_BASE_URL` 解析。因此移除默认自动生成与注入逻辑，回归参考实现的零干预方式。
  - 凭据边界补充：不读取/解密 WorkBuddy 桌面端 `~/.workbuddy` 加密凭据。`CODEBUDDY_AUTH_TOKEN` 会切到 `CustomTokenAuthenticationStorage`（`store()`/`clean()` 为空操作、`refreshToken` 为空，无法自动刷新），SDK `ProcessTransport` 强制把子进程 `CODEBUDDY_CREDENTIALS_IN_MEMORY` 设为 `'0'`（内存模式只接受进程内 handover，不读磁盘），因此这两个开关都不作为默认隔离手段。
  - 可选显式覆盖（默认留空、不下发）：`WORKBUDDY_BASE_URL`、`WORKBUDDY_AUTH_FILE_PATH`、`WORKBUDDY_PRODUCT_CONFIG_PATH`、`WORKBUDDY_AUTH_TOKEN`、`WORKBUDDY_WORKDIR`（设置子 CLI 的 `cwd` 目录）。登录态被服务端撤销或过期时给出明确 `/login` 提示。

## 影响

- 新增 `@tencent-ai/agent-sdk` 运行时依赖（已在 `package.json` 声明）；Skills 本身继续保持模型与平台无关。
- 若 Workbuddy 登录态失效或指定模型（含 SDK `fallbackModel`）失败，`smartFunc` 显式报错，不会静默回退到 Copilot。
