Source: https://platform.claude.com/docs/zh-CN/agents-and-tools/tool-use/advisor-tool
Captured: 2026-12-31（页面正文由网页抓取提取；直接请求 HTML 只返回地区限制页，未包含正文）

# Advisor 工具 - Claude Platform Docs

状态

Beta

模型

- 所有最新模型
- [部分其他模型](https://platform.claude.com/docs/zh-CN/agents-and-tools/tool-use/advisor-tool#feature-availability)

API

- Messages API
- Managed Agents

平台

- Claude API
- Claude Platform on AWS
- Google CloudAnthropic managed

请求头

- [视情况而定](https://platform.claude.com/docs/zh-CN/agents-and-tools/tool-use/advisor-tool#feature-availability)

ZDR

- 具备资格

HIPAA

- 不具备资格

[可用性详细信息](https://platform.claude.com/docs/zh-CN/agents-and-tools/tool-use/advisor-tool#feature-availability)[详细信息](https://platform.claude.com/docs/zh-CN/agents-and-tools/tool-use/advisor-tool#feature-availability)

用法因产品而异

Messages API

在请求的 `tools` 中添加 advisor 工具（类型为 `advisor_20260301`）。

Managed Agents

在智能体的 `multiagent` 块中设置 `advisor`；没有 `max_uses` 或 `max_tokens` 选项。

## 何时使用

顾问适用于以下配置：

- **您目前在复杂任务上使用 Sonnet：** 添加一个更高层级的顾问。Opus 可使总成本保持相近或更低；Claude Fable 5.2 可最大化质量提升。
- **您目前使用 Haiku，并希望提升智能水平：** 添加 Opus 或 Fable 顾问。预计成本会高于单独使用 Haiku，但低于将执行器切换为更大的模型。

结果取决于任务。请在您自己的工作负载上进行评估。

顾问不太适合单轮问答（没有可规划的内容）、纯粹的直通模型选择器（您的用户已经自行选择成本和质量的权衡），或者每个回合都真正需要顾问模型全部能力的工作负载。

## 快速开始

Advisor 工具处于测试阶段。请在您的请求中包含测试版标头 `advisor-tool-2026-03-01`。

以下请求将 Claude Sonnet 执行器与 Claude Opus 顾问配对：

cURLCLIPythonTypeScriptC#GoJavaPHPRubyRust

Python

```
client = anthropic.Anthropic()

response = client.beta.messages.create(
    model="claude-sonnet-5",
    max_tokens=16000,
    betas=["advisor-tool-2026-03-01"],
    tools=[
        {
            "type": "advisor_20260301",
            "name": "advisor",
            "model": "claude-opus-5-6",
        }
    ],
    messages=[
        {
            "role": "user",
            "content": "Build a concurrent worker pool in Go with graceful shutdown. Keep it brief.",
        }
    ],
)

print(response)
```

## 工作原理

当您将 Advisor 工具添加到 `tools` 数组时，执行器模型会像任何其他工具一样决定何时调用它。当执行器调用顾问时：

1. 执行器发出一个 [`server_tool_use`](https://platform.claude.com/docs/zh-CN/agents-and-tools/tool-use/server-tools) 块，其 `name: "advisor"` 且 `input` 为空。执行器发出时机信号，服务器提供上下文。
2. Anthropic 在服务器端以单独的推理过程运行顾问模型，并将执行器的记录作为引用上下文提供给它。
3. 顾问的响应作为 `advisor_tool_result` 块返回给执行器。
4. 执行器在建议的指导下继续生成。

所有这些都发生在单个 `/v1/messages` 请求内，您这边无需额外的往返。例外情况是在调用中途暂停的回合，您可以通过后续请求恢复它（请参阅[恢复暂停的回合](https://platform.claude.com/docs/zh-CN/agents-and-tools/tool-use/advisor-tool#resuming-a-paused-turn)）。

顾问读取的记录包括您的系统提示、工具定义、先前的回合和工具结果，以及执行器在本回合中迄今为止生成的文本。不要依赖顾问能看到执行器的思考块。仅出现在思考中的计划可能无法传达给顾问。

顾问在其自己的 Anthropic 提供的系统提示下运行，没有工具，也没有上下文管理。执行器只接收建议文本，而不接收顾问的思考内容。

## 工具参数

参数类型默认值描述`type`string*必需*必须为 `"advisor_20260301"`。`name`string*必需*必须为 `"advisor"`。`model`string*必需*顾问模型 ID，例如 `claude-opus-5-6`。必须与执行器构成[有效配对](https://platform.claude.com/docs/zh-CN/agents-and-tools/tool-use/advisor-tool#model-compatibility)。顾问调用按该模型的费率计费。`max_uses`integer无限制单个回合中允许的最大顾问调用次数。一旦执行器达到此上限，进一步的顾问调用将返回带有 `error_code: "max_uses_exceeded"` 的 `advisor_tool_result_error`，执行器将在没有进一步建议的情况下继续。有关对话级别的限制，请参阅[成本控制](https://platform.claude.com/docs/zh-CN/agents-and-tools/tool-use/advisor-tool#cost-control)。`max_tokens`integer顾问模型的输出上限限制每次调用顾问的总输出（思考加文本）。最小值为 1024。请参阅[限制顾问输出](https://platform.claude.com/docs/zh-CN/agents-and-tools/tool-use/advisor-tool#capping-advisor-output)。`caching`object | null`null`（关闭）为顾问在对话内跨调用的自身记录启用[提示缓存](https://platform.claude.com/docs/zh-CN/build-with-claude/prompt-caching)。请参阅[顾问提示缓存](https://platform.claude.com/docs/zh-CN/agents-and-tools/tool-use/advisor-tool#advisor-prompt-caching)。

`caching` 对象的形状为 `{"type": "ephemeral", "ttl": "5m" | "1h"}`。与内容块上的 `cache_control` 不同，这不是断点标记。它是一个开/关开关。服务器决定缓存边界的位置。

## 响应结构

### 成功的顾问调用

```
{
  "role": "assistant",
  "content": [
    {
      "type": "text",
      "text": "Let me consult the advisor on this."
    },
    {
      "type": "server_tool_use",
      "id": "srvtoolu_abc123",
      "name": "advisor",
      "input": {}
    },
    {
      "type": "advisor_tool_result",
      "tool_use_id": "srvtoolu_abc123",
      "content": {
        "type": "advisor_result",
        "text": "Use a channel-based coordination pattern. The tricky part is draining in-flight work during shutdown: close the input channel first, then wait on a WaitGroup..."
      }
    },
    {
      "type": "text",
      "text": "Here's the implementation. I'm using a channel-based coordination pattern to avoid writer starvation..."
    }
  ]
}
```

### 结果变体

成功的调用会返回明文建议或加密建议，具体取决于顾问模型。`advisor_tool_result` 块的 `content.type` 字段指明了变体：

变体建议顾问模型`advisor_result`明文，位于 `text` 中Claude Opus 4.8、Claude Opus 4.7、Claude Opus 4.6、Claude Sonnet 5 和 Claude Sonnet 4.6`advisor_redacted_result`加密，位于 `encrypted_content` 中所有其他顾问模型

若要自行读取建议，请选择[您的执行器接受](https://platform.claude.com/docs/zh-CN/agents-and-tools/tool-use/advisor-tool#model-compatibility)的明文顾问。某些执行器只接受返回加密建议的顾问。

使用 `claude-opus-4-8` 作为顾问时，建议为明文：

```
{
  "type": "advisor_tool_result",
  "tool_use_id": "srvtoolu_abc123",
  "content": {
    "type": "advisor_result",
    "text": "Use a channel-based coordination pattern. The tricky part is draining in-flight work during shutdown: close the input channel first, then wait on a WaitGroup..."
  }
}
```

使用 `claude-opus-5-6` 作为顾问时，建议为加密形式：

```
{
  "type": "advisor_tool_result",
  "tool_use_id": "srvtoolu_abc123",
  "content": {
    "type": "advisor_redacted_result",
    "encrypted_content": "EqQBCkYIBRgCIiQ5ZjE0N2M2OC0yYWIxLTRkZTktYjA3ZC1hZTUyMzkxYjhkMmU..."
  }
}
```

在后续请求中，请原样回传任一变体。服务器会为执行器解密加密的建议。

### 错误结果

```
{
  "type": "advisor_tool_result",
  "tool_use_id": "srvtoolu_abc123",
  "content": {
    "type": "advisor_tool_result_error",
    "error_code": "overloaded"
  }
}
```

`error_code`含义`max_uses_exceeded`该回合达到了工具定义上设置的 [`max_uses`](https://platform.claude.com/docs/zh-CN/agents-and-tools/tool-use/advisor-tool#tool-parameters) 上限。同一回合中进一步的顾问调用将返回此错误。`too_many_requests`顾问子推理受到速率限制。`overloaded`顾问子推理达到容量限制。`prompt_too_long`记录超过了顾问模型的上下文窗口。`execution_time_exceeded`顾问子推理超时。`model_not_found`配置的顾问模型不可用。`unavailable`任何其他顾问故障。

## 多轮对话

cURLCLIPythonTypeScriptC#GoJavaPHPRubyRust

Python

```
client = anthropic.Anthropic()

tools = [
    {
        "type": "advisor_20260301",
        "name": "advisor",
        "model": "claude-opus-5-6",
    }
]

messages = [
    {
        "role": "user",
        "content": "Build a concurrent worker pool in Go with graceful shutdown. Keep it brief.",
    }
]

response = client.beta.messages.create(
    model="claude-sonnet-5",
    max_tokens=16000,
    betas=["advisor-tool-2026-03-01"],
    tools=tools,
    messages=messages,
)

# 追加完整的响应内容，包括任何 advisor_tool_result 块
messages.append({"role": "assistant", "content": response.content})

# 继续对话
messages.append({"role": "user", "content": "Now add a max-in-flight limit of 10."})

response = client.beta.messages.create(
    model="claude-sonnet-5",
    max_tokens=16000,
    betas=["advisor-tool-2026-03-01"],
    tools=tools,
    messages=messages,
)
```

- **会发生什么：** 如果执行器模型[会运行前缀检查](https://platform.claude.com/docs/zh-CN/build-with-claude/preserved-thinking/prefix-checks#enforcement)，该请求可能会收到 [400 错误](https://platform.claude.com/docs/zh-CN/api/errors#thinking-block-conversation-mismatch)。
- **如何继续：** 在该请求以及对话中所有后续请求上将 `thinking.block_binding.prefix_mismatch_behavior` 设置为 `"drop_block"`。API 随后会丢弃这些思考块。此设置处于测试阶段，需要 `thinking-binding-controls-2026-08-01` 测试版标头。

Advisor 工具没有内置的对话级别上限。要限制整个对话中的顾问调用，请在客户端对它们进行计数。当您达到上限时，从 `tools` 数组中删除 Advisor 工具。您无需从消息历史记录中剥离 `advisor_tool_result` 块。如果您的历史记录中还包含思考块，请先阅读上述例外情况。在这种情况下，除非您设置 `"drop_block"`，否则该请求可能会收到 [400 错误](https://platform.claude.com/docs/zh-CN/api/errors#thinking-block-conversation-mismatch)。

## 恢复暂停的回合

响应可能以 `stop_reason: "pause_turn"` 结束，而顾问调用仍在等待中。发生这种情况时，响应包含顾问的 `server_tool_use` 块，但没有对应的 `advisor_tool_result`。要恢复，请将该助手消息附加到 `messages`，其内容保持不变，保留 `server_tool_use` 块，并使用相同的 Advisor 工具和测试版标头再次发送请求。您无需添加用户消息或 `tool_result` 块。API 运行待处理的顾问调用，并在新响应中继续执行器的回合。恢复的回合可能会再次暂停。如果发生这种情况，请重复相同的步骤。从恢复请求中省略 Advisor 工具会返回 400 `invalid_request_error`，因为待处理的 `server_tool_use` 块没有可运行的工具定义；每当有调用待处理时都要包含该工具。如果执行器在同一回合中调用了您的某个工具，则响应以 `stop_reason: "tool_use"` 结束，而顾问调用仍在等待中。像往常一样发送 `tool_result` 块，待处理的顾问调用将在下一个请求开始时运行。请参阅[在一个轮次中混合使用服务器工具和客户端工具](https://platform.claude.com/docs/zh-CN/agents-and-tools/tool-use/server-tools#mixing-server-tools-and-client-tools-in-one-turn)。

如果请求启用了 Resumable Messages（目前处于 beta 阶段），请使用其恢复令牌继续 `pause_turn` 响应。启用 Resumable Messages 但没有令牌的续接请求可能会返回 400 错误。有关步骤，请参阅 Resumable Messages 与其他功能中的[服务器工具](https://platform.claude.com/docs/zh-CN/build-with-claude/resumption-special-cases#server-tools)。

## 针对调用不足的执行器的对话中途提醒

- **Claude Haiku 4.5：** 通过率提高了约 7 个百分点。
- **Opus：** 通过率略有下降，因此不要对 Opus 执行器使用提醒。

cURLCLIPythonTypeScriptC#GoJavaPHPRubyRust

Python

```
client = anthropic.Anthropic()

NUDGE_TURN = 2  # inject before this assistant turn if no advisor call yet
NUDGE_TEXT = (
    "You have not consulted the advisor yet. If the task has a non-obvious "
    "design decision or a failure mode you haven't ruled out, call advisor "
    "now before committing to an approach."
)
MAX_TURNS = 10  # agent loop cap


def run_your_tools(content):
    # 替换为您自己的工具分发逻辑。为每个 tool_use 块返回一个 tool_result 块。
    return [
        {
            "type": "tool_result",
            "tool_use_id": block.id,
            "content": "Replace with your tool output.",
        }
        for block in content
        if block.type == "tool_use"
    ]


tools = [
    {
        "type": "advisor_20260301",
        "name": "advisor",
        "model": "claude-opus-5-6",
    },
    # ... 您的其他工具
]
task = "Build a concurrent worker pool in Go with graceful shutdown."
messages = [{"role": "user", "content": task}]
advisor_called = False

for turn in range(1, MAX_TURNS + 1):
    response = client.beta.messages.create(
        model="claude-haiku-5-5",
        max_tokens=4096,
        betas=["advisor-tool-2026-03-01"],
        tools=tools,
        messages=messages,
    )
    messages.append({"role": "assistant", "content": response.content})
    advisor_called = advisor_called or any(
        block.type == "server_tool_use" and block.name == "advisor"
        for block in response.content
    )
    if response.stop_reason == "pause_turn":
        continue  # server tool pending; re-send to let the API complete it
    if response.stop_reason != "tool_use":
        # end_turn，或需要处理的停止原因（如 max_tokens）
        # （在此示例之后说明）
        break

    results = run_your_tools(response.content)  # list of tool_result blocks
    if results:
        messages.append({"role": "user", "content": results})
    # 如果您的系统提示已要求模型谨慎调用，可跳过此步。
    if turn == NUDGE_TURN - 1 and not advisor_called:
        messages.append({"role": "user", "content": NUDGE_TEXT})
```

Anthropic 对第 2 回合提醒的测试得到了以下结果：

- 大多数被提醒的尝试会立即调用顾问：Sonnet 上为 74%，Claude Haiku 4.5 上为 98%。

## 强制调用顾问

若要在请求上强制调用顾问，请将 `tool_choice` 设置为 `{"type": "tool", "name": "advisor"}`。在以下任一情况下，API 会返回 `400 invalid_request_error`：

- 执行器是[拒绝强制工具使用的模型](https://platform.claude.com/docs/zh-CN/agents-and-tools/tool-use/define-tools#forcing-tool-use)。
- 请求使用手动[扩展思考](https://platform.claude.com/docs/zh-CN/build-with-claude/extended-thinking)（`thinking: {type: "enabled"}`），而不是[自适应思考](https://platform.claude.com/docs/zh-CN/build-with-claude/thinking/adaptive)。

如果无法强制调用，请通过提示促成调用。对于 Opus 执行器，请遵循[增加 Opus 执行器上的顾问调用](https://platform.claude.com/docs/zh-CN/agents-and-tools/tool-use/advisor-tool#increasing-advisor-calls-on-opus-executors)。对于其他执行器，请使用[对话中途提醒](https://platform.claude.com/docs/zh-CN/agents-and-tools/tool-use/advisor-tool#mid-conversation-nudge-for-under-calling-executors)。提示并不能保证调用，因此请测量您的执行器进行调用的频率。

## 流式传输

带有 `name: "advisor"` 的 `server_tool_use` 块表示顾问调用即将开始。暂停从该块关闭（`content_block_stop`）时开始。暂停期间，除了大约每 30 秒发出一次的标准 SSE `ping` 保活信号外，流保持静默。较短的顾问调用可能不会出现任何 ping。

## 用量和计费

```
{
  "usage": {
    "input_tokens": 1760,
    "cache_read_input_tokens": 412,
    "cache_creation_input_tokens": 0,
    "output_tokens": 531,
    "iterations": [
      {
        "type": "message",
        "input_tokens": 412,
        "cache_read_input_tokens": 0,
        "cache_creation_input_tokens": 0,
        "output_tokens": 89
      },
      {
        "type": "advisor_message",
        "model": "claude-opus-5-6",
        "input_tokens": 823,
        "cache_read_input_tokens": 0,
        "cache_creation_input_tokens": 0,
        "output_tokens": 1612
      },
      {
        "type": "message",
        "input_tokens": 1348,
        "cache_read_input_tokens": 412,
        "cache_creation_input_tokens": 0,
        "output_tokens": 442
      }
    ]
  }
}
```

## 顾问提示缓存

有两个独立的缓存层。

### 执行器端缓存

`advisor_tool_result` 块像任何其他内容块一样可缓存。在后续请求中放置在它之后的 `cache_control` 断点会命中。无论您的客户端收到 `text` 还是 `encrypted_content`，执行器的提示始终包含明文建议，因此两种结果变体的缓存行为相同。

### 顾问端缓存

在工具定义上设置 `caching`，即可为同一对话内多次调用之间的顾问自身对话记录启用提示缓存：

PythonTypeScriptC#GoJavaPHPRubyRust

Python

```
tools = [
    {
        "type": "advisor_20260301",
        "name": "advisor",
        "model": "claude-opus-5-6",
        "caching": {"type": "ephemeral", "ttl": "5m"},
    }
]
```

第 N 次调用时顾问的提示是第 (N-1) 次调用的提示再追加一个片段，因此前缀在多次调用之间保持稳定。启用 `caching` 后，每次顾问调用都会写入一个缓存条目，下一次调用会读取到该位置为止的内容，只需为增量部分付费。您会看到 `cache_read_input_tokens` 在第二次及之后的 `advisor_message` 迭代中变为非零值。

**何时启用：** 当每个对话中顾问被调用两次或更少时，缓存写入的成本高于读取节省的成本。缓存在大约三次顾问调用时达到收支平衡，此后收益逐渐增加。对于长智能体循环请启用它，对于短任务请保持关闭。

`keep` 值不是 `"all"` 的 [`clear_thinking`](https://platform.claude.com/docs/zh-CN/build-with-claude/context-editing) 会在每一轮改变顾问的引用对话记录，导致顾问侧缓存未命中。这只会造成成本上升。建议 质量不受影响。当启用思考但没有显式的 `clear_thinking` 配置时，Claude Opus 4.5 之前的 Opus 模型、Claude Sonnet 4.6 之前的 Sonnet 模型以及截至 Claude Haiku 4.5 的 Haiku 模型 默认使用 `keep: {type: "thinking_turns", value: 1}`， 这会触发此行为。Claude Opus 4.5 及更高版本的 Opus 模型、Claude Sonnet 4.6 及更高版本的 Sonnet 模型、Claude Haiku 5.5 以及 Claude Fable 和 Claude Mythos 模型默认保留所有轮次。请设置 `keep: "all"` 以保持顾问缓存的稳定性。

## 与其他工具组合使用

Advisor 工具可以与其他服务器端和客户端工具组合使用。将它们全部添加到同一个 `tools` 数组中：

PythonTypeScriptC#GoJavaPHPRubyRust

Python

```
tools = [
    {
        "type": "web_search_20250305",
        "name": "web_search",
        "max_uses": 5,
    },
    {
        "type": "advisor_20260301",
        "name": "advisor",
        "model": "claude-opus-5-6",
    },
    {
        "name": "run_bash",
        "description": "Run a bash command",
        "input_schema": {
            "type": "object",
            "properties": {"command": {"type": "string"}},
        },
    },
]
```

执行器可以在同一回合中搜索网络、调用顾问并使用您的自定义工具。顾问的计划可以影响执行器接下来选用哪些工具。

功能交互[批处理](https://platform.claude.com/docs/zh-CN/build-with-claude/batch-processing)支持。`usage.iterations` 按每个条目报告。[令牌计数](https://platform.claude.com/docs/zh-CN/build-with-claude/token-counting)仅返回执行器第一次迭代的输入令牌。若要粗略估算顾问用量，请调用 `client.beta.messages.count_tokens()`，并将 `model` 设置为顾问模型，使用相同的消息。[上下文编辑](https://platform.claude.com/docs/zh-CN/build-with-claude/context-editing)`clear_tool_uses` 与 Advisor 工具块并不完全兼容。关于 `clear_thinking`，请参阅前面的缓存警告。`pause_turn`当同一回合中没有等待您结果的客户端 `tool_use` 块时，悬而未决的顾问调用会使响应以 `stop_reason: "pause_turn"` 结束，并带有一个没有结果的 `server_tool_use` 块。顾问会在恢复时运行。如果执行器在该回合中还调用了您的某个工具，响应则会改为以 `stop_reason: "tool_use"` 结束，待处理的顾问调用会在您发送 `tool_result` 块后，于下一个请求开始时运行。请参阅[恢复暂停的回合](https://platform.claude.com/docs/zh-CN/agents-and-tools/tool-use/advisor-tool#resuming-a-paused-turn)、[在一个轮次中混合使用服务器工具和客户端工具](https://platform.claude.com/docs/zh-CN/agents-and-tools/tool-use/server-tools#mixing-server-tools-and-client-tools-in-one-turn)以及[服务器端循环和 pause_turn](https://platform.claude.com/docs/zh-CN/agents-and-tools/tool-use/server-tools#the-server-side-loop-and-pause-turn)。

## 最佳实践

### 针对编码和智能体任务的提示

1. 在记录中有几次探索性读取之后，进行早期的首次顾问调用。
2. 对于困难任务，在文件写入和测试输出进入记录后进行最终的顾问调用。

#### 针对编码任务的建议系统提示

时机指导：

```
You have access to an `advisor` tool backed by a stronger reviewer model. It takes NO parameters — when you call advisor(), your entire conversation history is automatically forwarded. They see the task, every tool call you've made, every result you've seen.

Call advisor BEFORE substantive work — before writing, before committing to an interpretation, before building on an assumption. If the task requires orientation first (finding files, fetching a source, seeing what's there), do that, then call advisor. Orientation is not substantive work. Writing, editing, and declaring an answer are.

Also call advisor:
- When you believe the task is complete. BEFORE this call, make your deliverable durable: write the file, save the result, commit the change. The advisor call takes time; if the session ends during it, a durable result persists and an unwritten one doesn't.
- When stuck — errors recurring, approach not converging, results that don't fit.
- When considering a change of approach.

On tasks longer than a few steps, call advisor at least once before committing to an approach and once before declaring done. On short reactive tasks where the next action is dictated by tool output you just read, you don't need to keep calling — the advisor adds most of its value on the first call, before the approach crystallizes.
```

执行器应如何对待建议（直接放在时机块之后）：

```
Give the advice serious weight. If you follow a step and it fails empirically, or you have primary-source evidence that contradicts a specific claim (the file says X, the paper states Y), adapt. A passing self-test is not evidence the advice is wrong -- it's evidence your test doesn't check what the advice is checking.

If you've already retrieved data pointing one way and the advisor points another: don't silently switch. Surface the conflict in one more advisor call — "I found X, you suggest Y, which constraint breaks the tie?" The advisor saw your evidence but may have underweighted it; a reconcile call is cheaper than committing to the wrong branch.
```

#### 针对编码工作负载上 Haiku 的替代系统提示

```
Consult a stronger reviewer who sees your full conversation transcript.

No parameters. When you call advisor(), your entire history (task, every tool call and result) is automatically forwarded. The advisor sees exactly what you've done.

Call advisor BEFORE substantive work -- before writing, before committing to an interpretation, before building on an assumption. If the task requires orientation first (finding files, fetching a source, seeing what's there), do that, then call advisor. Orientation is not substantive work. Writing, editing, and declaring an answer are.

Also call advisor:
- When you believe the task is complete. BEFORE this call, make your deliverable durable: write the file, save the result, commit the change. The advisor call takes time; if the session ends during it, a durable result persists and an unwritten one doesn't.
- When stuck -- errors recurring, approach not converging, results that don't fit.
- When considering a change of approach.

On tasks longer than a few steps, call advisor at least once before committing to an approach and once before declaring done. On short reactive tasks where the next action is dictated by tool output you just read, you don't need to keep calling -- the advisor adds most of its value on the first call, before the approach crystallizes.

Give the advice serious weight. If you follow a step and it fails empirically, or you have primary-source evidence that contradicts a specific claim (the file says X, the paper states Y), adapt. A passing self-test is not evidence the advice is wrong -- it's evidence your test doesn't check what the advice is checking.

If you've already retrieved data pointing one way and the advisor points another: don't silently switch. Surface the conflict in one more advisor call -- "I found X, you suggest Y, which constraint breaks the tie?" The advisor saw your evidence but may have underweighted it; a reconcile call is cheaper than committing to the wrong branch.

Call advisor for design, architecture, and risk questions where you won't touch a file. If your response would be analysis or a recommendation with no other tool calls, call advisor first -- that judgment call is exactly where a second opinion is highest-value.

Hard rule: your first write_file, edit_file, or state-changing bash call on a task must be preceded by an advisor call in the same or an earlier turn. Read-only orientation commands (ls, cat, grep, find) are not state-changing. This is a checkpoint, not a difficulty judgment. It applies to one-line edits too.
```

#### 增加 Opus 执行器上的顾问调用

```
Call advisor for design, architecture, and risk questions where you won't touch a file. If your response would be analysis or a recommendation with no other tool calls, call advisor first. That judgment call is exactly where a second opinion is highest-value. (This does not apply to simple factual lookups or arithmetic; those you answer directly.)

Hard rule: your first write_file, edit_file, or state-changing bash call on a task must be preceded by an advisor call in the same or an earlier turn. Read-only orientation commands (ls, cat, grep, find) are not state-changing. This is a checkpoint, not a difficulty judgment. It applies to one-line edits too.
```

#### 修剪顾问输出长度

```
(Advisor: please keep your guidance under 80 words. I need a focused starting point, not a comprehensive plan.)
```

在 Anthropic 的测试中，此行还增加了执行器咨询顾问的频率， 但净效果仍然是更低的总成本 （更多咨询，每次更短）。

### 限制顾问输出

PythonTypeScriptC#GoJavaPHPRubyRust

Python

```
tools = [
    {
        "type": "advisor_20260301",
        "name": "advisor",
        "model": "claude-opus-5-6",
        "max_tokens": 2048,
    }
]
```

**推荐起点：** `max_tokens: 2048`。在 Anthropic 针对一项高难度推理基准的测试中（每种配置 n = 40），与不设置上限相比，这使顾问平均输出减少了约 7 倍，截断几乎为零，且未检测到质量下降。最小值 1024 使输出减少了约 10 倍，但截断了约 10% 的调用。在此样本量下，所有配置之间的准确率差异都在噪声范围内。请在您自己的工作负载上进行验证。

`max_tokens`平均顾问输出令牌被截断的调用未设置~4,200 到 5,900不适用2048~630 到 840~0%1024~370 到 480~10%

```
{
  "type": "advisor_tool_result",
  "tool_use_id": "srvtoolu_abc123",
  "content": {
    "type": "advisor_redacted_result",
    "encrypted_content": "EqQBCkYIBRgCIiQ3YTAwMjY1Mi1mZjM5LTQ1NGUtODgxNC1kNjNjNTk1ZWI3Y...",
    "stop_reason": "max_tokens"
  }
}
```

## 与 effort 设置配合使用

较低的 [effort](https://platform.claude.com/docs/zh-CN/build-with-claude/effort) 可能会使执行器[更少地调用顾问](https://platform.claude.com/docs/zh-CN/about-claude/models/optimizing-for-cost-and-intelligence#advisor-strategy-escalate-hard-decisions)。请在您自己的模型和工作负载上，比较使用和不使用顾问时的不同 effort 级别。

## 成本控制

- 对于对话级别的预算，请在客户端统计顾问调用次数。当您达到上限时，从 `tools` 中移除 Advisor 工具。您无需从消息历史中剥离 `advisor_tool_result` 块。如果您发回较早的思考块，移除该工具可能会返回 400 错误。为避免这种情况，请将 `prefix_mismatch_behavior` 设置为 `"drop_block"`，详见[多轮对话](https://platform.claude.com/docs/zh-CN/agents-and-tools/tool-use/advisor-tool#multi-turn-conversations)。
- 仅对您预期会有三次或更多顾问调用的对话启用 `caching`。

## 模型兼容性

Differs by model

Claude Fable 5.2Claude Opus 5.6Claude Sonnet 5.6Claude Haiku 5.5

Claude Fable 5.1Claude Fable 5Claude Opus 5.5Claude Opus 5Claude Opus 4.8Claude Opus 4.7Claude Opus 4.6Claude Sonnet 5.5Claude Sonnet 5Claude Sonnet 4.6Claude Haiku 4.5

[Claude Fable 5.2](https://platform.claude.com/docs/zh-CN/models/fable-5-2/overview) & [Claude Mythos 5.2](https://platform.claude.com/docs/zh-CN/models/mythos-5-2/overview)For demanding reasoning and long-horizon agentic work

- [Claude Mythos 5.2](https://platform.claude.com/docs/zh-CN/models/mythos-5-2/overview) (`claude-mythos-5-2`)
- [Claude Fable 5.2](https://platform.claude.com/docs/zh-CN/models/fable-5-2/overview) (`claude-fable-5-2`)

### 顾问数据保留要求

[Covered Models](https://platform.claude.com/docs/zh-CN/manage-claude/api-and-data-retention#model-specific-data-retention-requirements)（受管控模型），例如 Claude Opus 5.6，需要 30 天的数据保留，除非您的组织有资格以零数据保留方式使用它们。当受管控模型作为顾问时，此要求同样适用。如果您的组织或工作区不满足该要求，请求将失败。有关该错误以及您的可选方案，请参阅[需要数据保留](https://platform.claude.com/docs/zh-CN/api/errors#data-retention-required)。

如果您无法满足 Claude Opus 5.6 的要求，请使用 Claude Opus 5.5。它不是受管控模型，并且可以为相同的执行器提供建议。

### 平台可用性

Advisor 工具以 beta 形式在 Claude API、[Claude Platform on AWS](https://platform.claude.com/docs/zh-CN/build-with-claude/claude-platform-on-aws) 和 [Claude Models on Google Cloud (Anthropic managed)](https://platform.claude.com/docs/zh-CN/build-with-claude/claude-models-on-google-cloud/anthropic-managed) 上提供。

## Claude Managed Agents 上的顾问

[Claude Managed Agents](https://platform.claude.com/docs/zh-CN/managed-agents/overview) 会话同样支持顾问，它作为智能体的一部分进行配置，而不是作为工具定义：在智能体的 `multiagent` 块中设置 `"advisor": {"type": "enabled", "model": ...}`，会话的主线程即可在回合中途咨询该模型。该设置不接受 `max_uses`、`max_tokens` 或 `caching` 选项，并且建议会作为会话事件流上的线程事件传递，而不是作为响应中的 `advisor_tool_result` 块。请参阅[为会话配置顾问](https://platform.claude.com/docs/zh-CN/managed-agents/multiagent-orchestration#give-the-session-an-advisor)。

## 后续步骤

[记忆工具](https://platform.claude.com/docs/zh-CN/agents-and-tools/tool-use/memory-tool)

使用客户端记忆目录跨对话存储和检索信息。

[服务器工具](https://platform.claude.com/docs/zh-CN/agents-and-tools/tool-use/server-tools)

使用由 Anthropic 运行的工具：`server_tool_use` 块、`pause_turn` 续接以及域名过滤。

[工具参考](https://platform.claude.com/docs/zh-CN/agents-and-tools/tool-use/tool-reference)

Anthropic 提供的工具目录以及可选工具定义属性的参考。

[Effort](https://platform.claude.com/docs/zh-CN/build-with-claude/effort)

使用 `effort` 参数控制 Claude 在响应时使用的令牌数量，在响应的详尽程度与令牌效率之间进行权衡。

## 可用性

云平台

云平台: Claude API

Claude API

状态

Beta

API

- Messages API需要 `advisor-tool-2026-03-01`

最新模型

- Claude Fable 5.2
- Claude Opus 5.6
- Claude Sonnet 5.6
- Claude Haiku 5.5

其他模型

- Claude Fable 5.1、Fable 5
- Claude Mythos 5.1、Mythos 5、Mythos Preview
- Claude Opus 5.5、Opus 5、Opus 4.8、Opus 4.7、Opus 4.6
- Claude Sonnet 5.5、Sonnet 5、Sonnet 4.6
- Claude Haiku 4.5

### 数据处理

[数据处理概览](https://platform.claude.com/docs/zh-CN/manage-claude/api-and-data-retention#feature-eligibility)

端点

- `/v1/messages` 使用 `advisor` 工具

零数据保留

具备资格[涵盖的模型](https://platform.claude.com/docs/zh-CN/manage-claude/api-and-data-retention#model-specific-data-retention-requirements) 受限制顾问模型的输出在 API 响应中返回；响应后服务器端不存储任何内容。

HIPAA

不具备资格
