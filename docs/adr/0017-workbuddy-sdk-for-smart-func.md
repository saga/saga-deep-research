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
  - `fast` 链（默认）：`hy4.1-flash`（免费）→ `kimi-k3.2-flash` → `deepseek-v4.1-flash`；`strong` 链：`minimax-m4`。显式 `model` / `WORKBUDDY_MODEL` 固定单个模型（可另传 `fallbackModels` 扩展）。
  - 思考强度 `effort` 默认 `high`；分析汇总场景传 `max`（或 `WORKBUDDY_EFFORT=max`）。按模型实际支持的 effort 列表向下收敛（如 `hy4.1-flash` 仅支持 `high`，`deepseek-v4.1-flash` 不支持 `medium`/`xhigh`）。不默认关闭 thinking，因为部分模型 `canDisableThinking=false`。
  - 视觉图片通过单条 `UserMessage` 的 base64 `image` content block 发送，不依赖文件读取工具。
- 运行环境隔离：
  - 清除宿主 WorkBuddy 会话注入子进程的 `CODEBUDDY_SERVICE_PROXY_URL`、`CODEBUDDY_HOST` 等干扰变量；可用 `WORKBUDDY_PATH_TO_CODEBUDDY_CODE` 指定自定义 CLI 路径，默认使用 SDK 自带 CLI。
  - 凭据边界：本机 `@tencent-ai/agent-sdk` 独立子进程使用 CodeBuddy CLI（`~/.codebuddy`）登录态或 `CODEBUDDY_API_KEY` / `CODEBUDDY_AUTH_TOKEN`。WorkBuddy 桌面端的加密凭据通过文件描述符交接并刻意隔离于 Shell 工具环境，不能直接被独立子进程复用；登录态失效时给出明确 `/login` 提示。

## 影响

- 新增 `@tencent-ai/agent-sdk` 运行时依赖（已在 `package.json` 声明）；Skills 本身继续保持模型与平台无关。
- 若 Workbuddy 登录态失效或指定模型全部失败，`smartFunc` 显式报错，不会静默回退到 Copilot。
