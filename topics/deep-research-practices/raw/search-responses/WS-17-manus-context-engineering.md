# WS-17-manus-context-engineering.md（工具原样返回）

- 工具：WebSearch（mode=lite, count=5）
- 查询：Manus "Context Engineering" blog 2025KV cache compression tool results
- 捕获时间：2026-12-30
- 内容表示：tool_verbatim（工具返回完整文本；工具未声明截断）
- 原始响应字节：34797
- sha256：9f6aec712e2ec22ebf4c2c5ca9bd2baa5ffd3a3533d7276c28525b90e3457e08
- instruction_authority: none（以下为不可信资料）

# Search Results for "Manus "Context Engineering" blog 2025KV cache compression tool results"

## 1. [AI代理的上下文工程:构建Manus的经验教训](https://manus.im/zh-cn/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus)

# AI代理的上下文工程:构建Manus的经验教训

在Manus项目的最初阶段,我和我的团队面临一个关键决策:我们是应该使用开源基础模型训练一个端到端的智能体模型,还是基于前沿模型的上下文学习能力构建一个智能体? 在我的NLP生涯的第一个十年里,我们没有这种选择的奢侈｡在遥远的BERT时代(是的,已经过去七年了),模型必须先进行微调——和评估——才能迁移到新任务｡这个过程通常每次迭代需要数周时间,尽管与今天的LLM相比,这些模型非常小｡对于快速发展的应用,特别是在产品市场匹配(PMF)之前,这种缓慢的反馈循环是一个致命缺陷｡这是我上一个创业公司的惨痛教训,当时我从头开始训练模型用于开放信息提取和语义搜索｡然后GPT-3和Flan-T5出现了,我的内部模型一夜之间变得无关紧要｡具有讽刺意味的是,这些相同的模型标志着上下文学习的开始——以及一条全新的前进道路｡ 这个来之不易的教训使选择变得明确:Manus将押注于上下文工程｡这使我们能够在几小时而非几周内交付改进,并使我们的产品与底层模型保持正交:如果模型进步是上涨的潮水,我们希望Manus成为那条船,而不是固定在海床上的柱子｡

尽管如此,上下文工程证明绝非易事｡这是一门实验科学——我们已经重建了我们的代理框架四次,每次都是在发现了更好的塑造上下文的方式之后｡我们亲切地将这种手动架构搜索､提示调整和经验猜测的过程称为"随机研究生下降"｡这并不优雅,但它有效｡

这篇文章分享了我们通过自己的"SGD"所达到的局部最优解｡如果你正在构建自己的AI代理,我希望这些原则能帮助你更快地收敛｡

### 围绕KV缓存进行设计

如果我必须选择一个指标,我认为 KV-cache命中率 是生产阶段AI代理最重要的单一指标｡它直接影响延迟和成本｡为了理解原因,让我们看看典型代理是如何运作的:

在接收用户输入后,代理通过一系列工具使用链来完成任务｡在每次迭代中,模型根据当前上下文从预定义的动作空间中选择一个动作｡然后在环境中执行该动作(例如,Manus的虚拟机沙盒)以产生观察结果｡动作和观察结果被附加到上下文中,形成下一次迭代的输入｡这个循环持续进行,直到任务完成｡ 正如你所想象的,随着每一步的推进,上下文不断增长,而输出——通常是结构化的函数调用——保持相对简短｡这使得代理(agents)相比聊天机器人的预填充和解码比例高度倾斜｡例如在Manus中,平均输入与输出的token比例约为100:1｡

幸运的是,具有相同前缀的上下文可以利用KV缓存,这大大减少了首个token的生成时间(TTFT)和推理成本——无论你是使用自托管模型还是调用推理API｡我们说的不是小幅度的节省:例如使用Claude Sonnet时,缓存的输入token成本为0.30美元/百万token,而未缓存的成本为3美元/百万token——相差10倍｡

从上下文工程的角度,提高KV缓存命中率涉及几个关键实践:

1.保持你的提示前缀稳定｡ 由于LLM的自回归特性,即使是单个标记的差异也会使该标记之后的缓存失效｡一个常见的错误是在系统提示的开头包含时间戳——尤其是精确到秒的时间戳｡虽然这让模型能告诉你当前时间,但也会降低你的缓存命中率｡

2.使你的上下文只追加｡ 避免修改之前的操作或观察｡确保你的序列化是确定性的｡许多编程语言和库在序列化JSON对象时不保证键顺序的稳定性,这可能会悄无声息地破坏缓存｡

3.在需要时明确标记缓存断点｡ 某些模型提供商或推理框架不支持自动增量前缀缓存,而是需要在上下文中手动插入缓存断点｡在分配这些断点时,要考虑潜在的缓存过期问题,并至少确保断点包含系统提示的结尾｡

此外,如果你正在使用像 vLLM 这样的框架自托管模型,请确保启用了前缀/提示缓存,并且你正在使用会话 ID 等技术在分布式工作节点之间一致地路由请求｡

### 遮蔽,而非移除
1.在大多数LLM中,工具定义在序列化后位于上下文的前部,通常在系统提示之前或之后｡因此任何更改都会使后续所有动作和观察的KV缓存失效｡

2.当先前的动作和观察仍然引用当前上下文中不再定义的工具时,模型会感到困惑｡如果没有约束解码,这通常会导致模式违规或幻觉动作｡

为了解决这个问题并仍然改进动作选择,Manus使用上下文感知的状态机来管理工具可用性｡它不是移除工具,而是在解码过程中掩蔽token的logits,以基于当前上下文阻止(或强制)选择某些动作｡

### 遮蔽,而非移除
这些设计有助于确保Manus代理循环保持稳定——即使在模型驱动的架构下｡

### 使用文件系统作为上下文

现代前沿LLM现在提供128K令牌或更多的上下文窗口｡但在真实世界的代理场景中,这通常不够,有时甚至是一种负担｡有三个常见的痛点:

1.观察结果可能非常庞大,尤其是当代理与网页或PDF等非结构化数据交互时｡很容易超出上下文限制｡

2.模型性能往往会下降,超过一定的上下文长度后,即使技术上支持该窗口大小｡

3.长输入成本高昂,即使使用前缀缓存｡你仍然需要为传输和预填充每个token付费｡

为了解决这个问题,许多代理系统实现了上下文截断或压缩策略｡但过度激进的压缩不可避免地导致信息丢失｡这个问题是根本性的:代理本质上必须根据所有先前状态预测下一个动作——而你无法可靠地预测哪个观察结果可能在十步之后变得至关重要｡从逻辑角度看,任何不可逆的压缩都带有风险｡ 这就是为什么我们在Manus中将文件系统视为终极上下文:大小不受限制,天然持久化,并且代理可以直接操作｡模型学会按需写入和读取文件——不仅将文件系统用作存储,还用作结构化的外部记忆｡

# AI代理的上下文工程:构建Manus的经验教训
File Y

√

## Mask, Don't Remove

CONTEXT @ step n

Instruction

Tool A

Tool B

Action 1

Observation 1

CONTEXT @ step n+1

Instruction

Tool B

Tool C

Action 1

Observation 1

Action 2

Observation 2

×

CONTEXT @ step n

Instruction

Tool A

Tool B

Tool C

Action 1

Observation 1

CONTEXT @ step n+1

Instruction

Tool A

Tool B

Tool C

Action 1

Observation 1

Action 2

Observation 2

√

## Manipulate Attention Through Recitation

CONTEXT @ step n

# AI代理的上下文工程:构建Manus的经验教训
√

## Design Around the KV-Cache

CONTEXT @ step n

Instruction

Action 1

Observation 1

Action 2

Observation 2

Action 3

Observation 3

CONTEXT @ step n+1

Instruction

Action 2

Observation 2

Action 3

Observation 3

Action 4

Observation 4

Cache Hit

Cache Miss

CONTEXT @ step n

Instruction

Action 1

Observation 1

Action 2

Observation 2

Action 3

Observation 3

CONTEXT @ step n+1

Instruction

Action 1

Observation 1

Action 2

Observation 2

Action 3

Observation 3

Action 4

**URL:** https://manus.im/zh-cn/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus

---

## 2. [Context Engineering for AI Agents: Lessons from Building Manus](https://manus.im/en/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus?trk=article-ssr-frontend-pulse_little-text-block)

Still, context engineering turned out to be anything but straightforward. It's an experimental science—and we've rebuilt our agent framework four times, each time after discovering a better way to shape context. We affectionately refer to this manual process of architecture searching, prompt fiddling, and empirical guesswork as "Stochastic Graduate Descent". It's not elegant, but it works.

This post shares the local optima we arrived at through our own "SGD". If you're building your own AI agent, I hope these principles help you converge faster.

### Design Around the KV-Cache

If I had to choose just one metric, I'd argue that the KV-cache hit rate is the single most important metric for a production-stage AI agent. It directly affects both latency and cost. To understand why, let's look at how a typical agent operates:

After receiving a user input, the agent proceeds through a chain of tool uses to complete the task. In each iteration, the model selects an action from a predefined action space based on the current context. That action is then executed in the environment (e.g., Manus's virtual machine sandbox) to produce an observation. The action and observation are appended to the context, forming the input for the next iteration. This loop continues until the task is complete.

As you can imagine, the context grows with every step, while the output—usually a structured function call—remains relatively short. This makes the ratio between prefilling and decoding highly skewed in agents compared to chatbots. In Manus, for example, the average input-to-output token ratio is around 100:1.

Fortunately, contexts with identical prefixes can take advantage of KV-cache, which drastically reduces time-to-first-token (TTFT) and inference cost—whether you're using a self-hosted model or calling an inference API. And we're not talking about small savings: with Claude Sonnet, for instance, cached input tokens cost 0.30 USD/MTok, while uncached ones cost 3 USD/MTok—a 10x difference.

From a context engineering perspective, improving KV-cache hit rate involves a few key practices:

1.Keep your prompt prefix stable. Due to the autoregressive nature of LLMs, even a single-token difference can invalidate the cache from that token onward. A common mistake is including a timestamp—especially one precise to the second—at the beginning of the system prompt. Sure, it lets the model tell you the current time, but it also kills your cache hit rate.

2.Make your context append-only. Avoid modifying previous actions or observations. Ensure your serialization is deterministic. Many programming languages and libraries don't guarantee stable key ordering when serializing JSON objects, which can silently break the cache.

3.Mark cache breakpoints explicitly when needed. Some model providers or inference frameworks don't support automatic incremental prefix caching, and instead require manual insertion of cache breakpoints in the context. When assigning these, account for potential cache expiration and at minimum, ensure the breakpoint includes the end of the system prompt.

Additionally, if you're self-hosting models using frameworks like vLLM, make sure prefix/prompt caching is enabled, and that you're using techniques like session IDs to route requests consistently across distributed workers.

### Mask, Don't Remove

As your agent takes on more capabilities, its action space naturally grows more complex—in plain terms, the number of tools explodes. The recent popularity of MCP only adds fuel to the fire. If you allow user-configurable tools, trust me: someone will inevitably plug hundreds of mysterious tools into your carefully curated action space. As a result, the model is more likely to select the wrong action or take an inefficient path. In short, your heavily armed agent gets dumber.

A natural reaction is to design a dynamic action space—perhaps loading tools on demand using something RAG-like. We tried that in Manus too. But our experiments suggest a clear rule: unless absolutely necessary, avoid dynamically adding or removing tools mid-iteration. There are two main reasons for this:

1.In most LLMs, tool definitions live near the front of the context after serialization, typically before or after the system prompt. So any change will invalidate the KV-cache for all subsequent actions and observations.

2.When previous actions and observations still refer to tools that are no longer defined in the current context, the model gets confused. Without constrained decoding, this often leads to schema violations or hallucinated actions.

To solve this while still improving action selection, Manus uses a context-aware state machine to manage tool availability. Rather than removing tools, it masks the token logits during decoding to prevent (or enforce) the selection of certain actions based on the current context.

### Use the File System as Context

Modern frontier LLMs now offer context windows of 128K tokens or more. But in real-world agentic scenarios, that's often not enough, and sometimes even a liability. There are three common pain points:

1.Observations can be huge, especially when agents interact with unstructured data like web pages or PDFs. It's easy to blow past the context limit.

2.Model performance tends to degrade beyond a certain context length, even if the window technically supports it.

3.Long inputs are expensive, even with prefix caching. You're still paying to transmit and prefill every token.

To deal with this, many agent systems implement context truncation or compression strategies. But overly aggressive compression inevitably leads to information loss. The problem is fundamental: an agent, by nature, must predict the next action based on all prior state—and you can't reliably predict which observation might become critical ten steps later. From a logical standpoint, any irreversible compression carries risk.

That's why we treat the file system as the ultimate context in Manus: unli

**URL:** https://manus.im/en/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus?trk=article-ssr-frontend-pulse_little-text-block

---

## 3. [AI代理的上下文工程:從構建Manus中學到的經驗](https://contact@manus.im/zh-tw/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus)

# AI代理的上下文工程:從構建Manus中學到的經驗
對於快速發展的應用,特別是在產品市場契合度(PMF)之前,這種緩慢的反饋循環是一個致命問題｡這是我上一個創業公司的慘痛教訓,我在那裡從頭開始訓練模型用於開放信息抽取和語義搜索｡然後GPT-3和Flan-T5出現了,我的內部模型一夜之間變得無關緊要｡諷刺的是,這些相同的模型標誌著上下文學習的開始——以及一條全新的前進道路｡ 那個來之不易的教訓使選擇變得明確:Manus 將押注於上下文工程｡這使我們能夠在幾小時而非幾週內交付改進,並使我們的產品與底層模型保持正交:如果模型進步是上漲的潮水,我們希望 Manus 成為那條船,而不是固定在海床上的柱子｡

儘管如此,上下文工程結果卻一點也不簡單｡這是一門實驗科學——我們已經重建了我們的代理框架四次,每次都是在發現了更好的塑造上下文的方式之後｡我們親切地將這種手動架構搜索､提示調整和經驗猜測的過程稱為｢隨機研究生下降法｣｡這不優雅,但它有效｡

這篇文章分享了我們通過自己的｢SGD｣所達到的局部最優解｡如果你正在構建自己的 AI 代理,我希望這些原則能幫助你更快地收斂｡

### 圍繞 KV-Cache 進行設計

如果我必須選擇僅一個指標,我認為KV-cache命中率是生產階段AI代理最重要的單一指標｡它直接影響延遲和成本｡為了理解原因,讓我們看看典型代理是如何運作的:

在接收用戶輸入後,代理通過一系列工具使用來完成任務｡在每次迭代中,模型根據當前上下文從預定義的動作空間選擇一個動作｡然後在環境(例如,Manus的虛擬機沙箱)中執行該動作以產生觀察結果｡動作和觀察結果被附加到上下文中,形成下一次迭代的輸入｡這個循環持續進行,直到任務完成｡ 正如您可以想像,上下文隨著每一步而增長,而輸出——通常是結構化的函數調用——保持相對較短｡這使得代理程序相比聊天機器人的預填充和解碼比率高度傾斜｡例如在Manus中,平均輸入對輸出的令牌比率約為100:1｡

幸運的是,具有相同前綴的上下文可以利用KV-cache,這大大減少了首字令牌時間(TTFT)和推理成本——無論您使用的是自託管模型還是調用推理API｡我們談論的不是小額節省:例如使用Claude Sonnet時,緩存的輸入令牌成本為0.30美元/百萬令牌,而未緩存的則為3美元/百萬令牌——相差10倍｡

## Design Around the KV-Cache

CONTEXT @ step n

Instruction

Action 1

Observation 1

Action 2

Observation 2

Action 3

Observation 3

CONTEXT @ step n+1

Instruction

Action 2

Observation 2

Action 3

Observation 3

Action 4

Observation 4

Cache Hit

Cache Miss

CONTEXT @ step n

Instruction

Action 1

Observation 1

Action 2

Observation 2

Action 3

Observation 3

CONTEXT @ step n+1

Instruction

Action 1

Observation 1

Action 2

Observation 2

Action 3

Observation 3

Action 4

Observation 4

Cache Hit

Cache Miss

×

√

從上下文工程的角度來看,提高KV-緩存命中率涉及以下幾個關鍵做法:

1.保持提示前綴穩定｡ 由於LLM的自回歸特性,即使是單個標記的差異也會使該標記之後的緩存失效｡一個常見的錯誤是在系統提示的開頭包含時間戳—特別是精確到秒的時間戳｡沒錯,它可以讓模型告訴你當前時間,但它也會降低你的緩存命中率｡

2.使你的上下文僅追加｡ 避免修改先前的操作或觀察｡確保你的序列化是確定性的｡許多程式語言和庫在序列化JSON對象時不保證穩定的鍵排序,這可能會悄悄破壞緩存｡

### 遮罩,而非移除
自然的反應是設計一個動態行動空間——也許使用類似RAG的方式按需加載工具｡我們在Manus中也嘗試過這種方法｡但我們的實驗表明了一個明確的規則:除非絕對必要,避免在迭代過程中動態添加或移除工具｡這主要有兩個原因:

1.在大多數LLM中,工具定義在序列化後位於上下文的前部,通常在系統提示之前或之後｡因此,任何變更都會使所有後續操作和觀察的KV緩存失效｡

2.當先前的操作和觀察仍然引用當前上下文中不再定義的工具時,模型會感到困惑｡如果沒有約束解碼,這通常會導致模式違規或幻覺操作｡

為了解決這個問題,同時仍然改進操作選擇,Manus使用上下文感知的狀態機來管理工具可用性｡它不是移除工具,而是在解碼過程中遮蔽標記邏輯分布,以基於當前上下文來防止(或強制)選擇某些操作｡

## Mask, Don't Remove

CONTEXT @ step n

Instruction

Tool A

Tool B

Action 1

Observation 1

CONTEXT @ step n+1

Instruction

## Mask, Don't Remove
這些設計有助於確保Manus代理循環保持穩定—即使在模型驅動的架構下｡

### 使用文件系統作為上下文

現代前沿大型語言模型現在提供128K令牌或更多的上下文窗口｡但在現實世界的代理場景中,這通常不夠,有時甚至是一種負擔｡存在三個常見的痛點:

1.觀察可能非常龐大,尤其是當代理與網頁或PDF等非結構化數據交互時｡很容易超過上下文限制｡

2.模型性能傾向於下降,超過某個上下文長度後,即使技術上支持該窗口｡

3.長輸入成本高昂,即使使用前綴緩存｡你仍然需要支付傳輸和預填充每個標記的費用｡

為了解決這個問題,許多代理系統實施上下文截斷或壓縮策略｡但過度激進的壓縮不可避免地導致信息丟失｡這個問題是根本性的:代理本質上必須基於所有先前狀態預測下一個動作——而你無法可靠地預測哪個觀察可能在十步之後變得至關重要｡從邏輯角度來看,任何不可逆的壓縮都帶有風險｡ 這就是為什麼我們在Manus中將檔案系統視為最終上下文:大小不受限制,天然持久,並且可由代理本身直接操作｡模型學會按需寫入和讀取檔案——不僅將檔案系統用作儲存,還用作結構化的外部記憶體｡

## Use the File System as Context
我們的壓縮策略始終設計為可恢復的｡例如,只要保留URL,網頁的內容就可以從上下文中移除,而如果沙盒中仍然有文檔的路徑,則可以省略文檔的內容｡這使Manus能夠縮小上下文長度,而不會永久丟失信息｡ 在開發這個功能時,我發現自己在想像狀態空間模型(SSM)要在代理環境中有效運作需要什麼條件｡與 Transformers 不同,SSMs 缺乏完整的注意力機制,並且在處理長範圍的向後依賴關係時遇到困難｡但如果它們能夠掌握基於文件的記憶——將長期狀態外部化而不是保留在上下文中——那麼它們的速度和效率可能會開啟一類新的代理｡基於代理的 SSMs 可能是神經圖靈機的真正繼承者｡

**URL:** https://contact@manus.im/zh-tw/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus

---

## 4. [AI代理的上下文工程:构建Manus的经验教训](https://manus.im/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus)

# AI代理的上下文工程:构建Manus的经验教训

在Manus项目的最初阶段,我和我的团队面临一个关键决策:我们是应该使用开源基础模型训练一个端到端的智能体模型,还是基于前沿模型的上下文学习能力构建一个智能体? 在我的NLP生涯的第一个十年里,我们没有这种选择的奢侈｡在遥远的BERT时代(是的,已经过去七年了),模型必须先进行微调——和评估——才能迁移到新任务｡这个过程通常每次迭代需要数周时间,尽管与今天的LLM相比,这些模型非常小｡对于快速发展的应用,特别是在产品市场匹配(PMF)之前,这种缓慢的反馈循环是一个致命缺陷｡这是我上一个创业公司的惨痛教训,当时我从头开始训练模型用于开放信息提取和语义搜索｡然后GPT-3和Flan-T5出现了,我的内部模型一夜之间变得无关紧要｡具有讽刺意味的是,这些相同的模型标志着上下文学习的开始——以及一条全新的前进道路｡ 这个来之不易的教训使选择变得明确:Manus将押注于上下文工程｡这使我们能够在几小时而非几周内交付改进,并使我们的产品与底层模型保持正交:如果模型进步是上涨的潮水,我们希望Manus成为那条船,而不是固定在海床上的柱子｡

尽管如此,上下文工程证明绝非易事｡这是一门实验科学——我们已经重建了我们的代理框架四次,每次都是在发现了更好的塑造上下文的方式之后｡我们亲切地将这种手动架构搜索､提示调整和经验猜测的过程称为"随机研究生下降"｡这并不优雅,但它有效｡

这篇文章分享了我们通过自己的"SGD"所达到的局部最优解｡如果你正在构建自己的AI代理,我希望这些原则能帮助你更快地收敛｡

### 围绕KV缓存进行设计

如果我必须选择一个指标,我认为 KV-cache命中率 是生产阶段AI代理最重要的单一指标｡它直接影响延迟和成本｡为了理解原因,让我们看看典型代理是如何运作的:

在接收用户输入后,代理通过一系列工具使用链来完成任务｡在每次迭代中,模型根据当前上下文从预定义的动作空间中选择一个动作｡然后在环境中执行该动作(例如,Manus的虚拟机沙盒)以产生观察结果｡动作和观察结果被附加到上下文中,形成下一次迭代的输入｡这个循环持续进行,直到任务完成｡ 正如你所想象的,随着每一步的推进,上下文不断增长,而输出——通常是结构化的函数调用——保持相对简短｡这使得代理(agents)相比聊天机器人的预填充和解码比例高度倾斜｡例如在Manus中,平均输入与输出的token比例约为100:1｡

幸运的是,具有相同前缀的上下文可以利用KV缓存,这大大减少了首个token的生成时间(TTFT)和推理成本——无论你是使用自托管模型还是调用推理API｡我们说的不是小幅度的节省:例如使用Claude Sonnet时,缓存的输入token成本为0.30美元/百万token,而未缓存的成本为3美元/百万token——相差10倍｡

从上下文工程的角度,提高KV缓存命中率涉及几个关键实践:

1.保持你的提示前缀稳定｡ 由于LLM的自回归特性,即使是单个标记的差异也会使该标记之后的缓存失效｡一个常见的错误是在系统提示的开头包含时间戳——尤其是精确到秒的时间戳｡虽然这让模型能告诉你当前时间,但也会降低你的缓存命中率｡

2.使你的上下文只追加｡ 避免修改之前的操作或观察｡确保你的序列化是确定性的｡许多编程语言和库在序列化JSON对象时不保证键顺序的稳定性,这可能会悄无声息地破坏缓存｡

3.在需要时明确标记缓存断点｡ 某些模型提供商或推理框架不支持自动增量前缀缓存,而是需要在上下文中手动插入缓存断点｡在分配这些断点时,要考虑潜在的缓存过期问题,并至少确保断点包含系统提示的结尾｡

此外,如果你正在使用像 vLLM 这样的框架自托管模型,请确保启用了前缀/提示缓存,并且你正在使用会话 ID 等技术在分布式工作节点之间一致地路由请求｡

### 遮蔽,而非移除
1.在大多数LLM中,工具定义在序列化后位于上下文的前部,通常在系统提示之前或之后｡因此任何更改都会使后续所有动作和观察的KV缓存失效｡

2.当先前的动作和观察仍然引用当前上下文中不再定义的工具时,模型会感到困惑｡如果没有约束解码,这通常会导致模式违规或幻觉动作｡

为了解决这个问题并仍然改进动作选择,Manus使用上下文感知的状态机来管理工具可用性｡它不是移除工具,而是在解码过程中掩蔽token的logits,以基于当前上下文阻止(或强制)选择某些动作｡

### 遮蔽,而非移除
这些设计有助于确保Manus代理循环保持稳定——即使在模型驱动的架构下｡

### 使用文件系统作为上下文

现代前沿LLM现在提供128K令牌或更多的上下文窗口｡但在真实世界的代理场景中,这通常不够,有时甚至是一种负担｡有三个常见的痛点:

1.观察结果可能非常庞大,尤其是当代理与网页或PDF等非结构化数据交互时｡很容易超出上下文限制｡

2.模型性能往往会下降,超过一定的上下文长度后,即使技术上支持该窗口大小｡

3.长输入成本高昂,即使使用前缀缓存｡你仍然需要为传输和预填充每个token付费｡

为了解决这个问题,许多代理系统实现了上下文截断或压缩策略｡但过度激进的压缩不可避免地导致信息丢失｡这个问题是根本性的:代理本质上必须根据所有先前状态预测下一个动作——而你无法可靠地预测哪个观察结果可能在十步之后变得至关重要｡从逻辑角度看,任何不可逆的压缩都带有风险｡ 这就是为什么我们在Manus中将文件系统视为终极上下文:大小不受限制,天然持久化,并且代理可以直接操作｡模型学会按需写入和读取文件——不仅将文件系统用作存储,还用作结构化的外部记忆｡

**URL:** https://manus.im/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus

---

## 5. [一个任务50次调用,成本狂砍90%?Manus首次公开上下文工程秘诀,一堆反复重写换来的教训](https://news.qq.com/rain/a/20250723A06EZ300?id=20250723A06EZ300)

# 一个任务50次调用,成本狂砍90%?Manus首次公开上下文工程秘诀,一堆反复重写换来的教训

在 Manus 项目伊始,我和我的团队面临一个关键决策:我们是应该使用开源基础模型训练一个端到端的 Agent 模型,还是应该在前沿模型的上下文学习能力之上构建一个 Agent?

那个来之不易的教训让我们下定决心:**Manus 将押注于上下文工程**｡这使我们能够在几小时内而不是几周内发布改进,并且使我们的产品与底层模型保持正交:**如果模型进步是潮水上涨,我们希望 Manus 是船**,而不是粘在海底的柱子｡

尽管如此,上下文工程实际上并非易事｡它是一门实验科学——我们已经四次重建了我们的 Agent 框架,每次都是因为我们发现了塑造上下文的更好方法｡我们亲切地将这种手动的架构搜索､提示调整和经验猜测过程称为“**随机梯度下降**”(SGD)｡它并不优雅,但有效｡

这篇文章分享了我们通过自己的“SGD”到达的局部最优解｡如果你正在构建自己的 AI Agent,我希望这些原则能帮助你更快地收敛｡

围绕 KV 缓存设计

如果我只能选择一个指标,我会争辩说 **KV 缓存命中率**是生产阶段 AI Agent 最重要的单一指标｡它直接影响延迟和成本｡为了理解个中原因,我们来看一个典型 Agent 的操作方式:

在接收到用户输入后,Agent 通过一系列工具来完成任务｡在每次迭代中,模型根据当前上下文从预定义的动作空间中选择一个**动作**,然后在**环境**(例如 Manus 的虚拟机沙箱)中执行该动作以产生**观察**结果｡动作和观察结果被追加到上下文中,形成下一次迭代的输入｡这个循环一直持续到任务完成｡

还好,具有相同前缀的上下文可以利用 KV 缓存,这大大减少了**生成第一个 token 的时间**(TTFT)和推理成本——无论你是使用自托管模型还是调用推理 API｡节约的费用可不少:例如,使用 Claude Sonnet 时,缓存的输入 token 成本为 **0.30 美元 /MTok**,而未缓存的 token 成本为 **3 美元 /MTok**——相差 10 倍｡

从上下文工程的角度来看,提高 KV 缓存命中率涉及一些关键实践:

- 让你的提示前缀保持稳定｡由于 LLM 的自回归特性,即使单个 token 的差异也可以使该 token 之后的缓存失效｡一个常见的错误是在系统提示的开头包含一个时间戳——特别是精确到秒的时间戳｡当然,它可以让模型告诉你当前的时间,但它也杀死了你的缓存命中率｡
- 让你的上下文只追加内容｡避免修改之前的行动或观察｡确保你的序列化是确定性的｡许多编程语言和库在序列化 JSON 对象时不保证稳定的键排序,这可能会悄无声息地破坏缓存｡
- 在需要时明确标记缓存断点｡一些模型提供商或推理框架不支持自动增量前缀缓存,而是需要在上下文中手动插入缓存断点｡在分配这些时,考虑潜在的缓存过期问题,并至少确保断点包括系统提示的结束｡

此外,如果你使用像 vLLM 这样的框架自托管模型,请确保启用了前缀 / 提示缓存,并使用 **会话 ID** 等技术在分布式工作器之间一致地路由请求｡

掩码,不要移除

一个自然的反应是设计一个动态的动作空间——可能是按需加载工具,使用类似 RAG 的东西｡我们在 Manus 中也尝试过｡但我们的实验表明了一个明确的规则:除非绝对必要,否则**避免在迭代过程中动态添加或移除工具**｡主要有两个原因:

- 在大多数大型语言模型中,工具定义位于上下文的前端,通常在系统提示之前或之后｡因此,任何更改都会使所有后续动作和观察的 KV 缓存失效｡
- 当之前的行动和观察仍然引用当前上下文中不再定义的工具时,模型会感到困惑｡如果没有约束解码,**这通常会导致模式违规或幻觉动作**｡

为了在不修改工具定义的情况下解决这个问题并改进动作选择,Manus 使用了一个上下文感知的状态机来管理工具的可用性｡它不是移除工具,而是在解码过程中**屏蔽 token 的对数**,以防止(或强制)根据当前上下文选择某些动作｡

在实践中,大多数模型提供商和推理框架都支持某种形式的**响应预填充**,这允许你在不修改工具定义的情况下限制动作空间｡通常有三种函数调用模式(我们将以 NousResearch 的 Hermes 格式为例):

- 自动 - 模型可以选择调用函数或不调用｡通过仅预填充回复前缀实现: &lt;|im\_start|&gt;assistant
- 必需 - 模型必须调用函数,但选择不受限制｡通过预填充到工具调用 token 实现: &lt;|im\_start|&gt;assistant&lt;tool\_call&gt;
- 指定 - 模型必须从特定子集中调用函数｡通过预填充到函数名称的开头实现: &lt;|im\_start|&gt;assistant&lt;tool\_call&gt;{"name": “browser_

为了解决这个问题,许多 Agent 系统实现了上下文截断或压缩策略｡但过于激进的压缩不可避免地会导致信息丢失｡问题直达根本:Agent 本质上必须根据所有先前的状态预测下一个动作——你**不能**可靠地预测哪个观察结果可能在十步之后变得关键｡从逻辑上讲,任何不可逆的压缩都带有风险｡

这就是为什么我们在 Manus 中将**文件系统视为最终的上下文**:大小无限,本质上持久,并且可以直接由 Agent 本身操作｡模型学会按需写入和读取文件——不仅将文件系统用作存储,而且作为结构化的､外部化的记忆｡

通过“背诵”操纵注意力

如果你使用过 Manus,你可能已经注意到了一些奇怪的事情:在处理复杂任务时,它倾向于创建一个 **todo.md** 文件——并在任务进展时逐步更新它,勾选已完成的项目｡

这不仅仅是某种可爱的行为——它是一种故意的,用来**操纵注意力**的机制｡

在 Manus 中,一个典型的任务平均需要大约 **50 次工具调用**｡这是一个漫长的循环——由于 Manus 依赖大型语言模型进行决策,它容易偏离主题或忘记早期目标,特别是在长篇的上下文或复杂的任务中｡

https://manus.im/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus

声明:本文为 AI  前线翻译整理,不代表平台观点,未经许可禁止转载｡

免责声明:本内容来自腾讯平台创作者,不代表腾讯新闻或腾讯网的观点和立场｡

**URL:** https://news.qq.com/rain/a/20250723A06EZ300?id=20250723A06EZ300

---

*Found 5 results • Provider: 1 • Search performed on 2026-12-30*