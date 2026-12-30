# WS-04-products.md（工具原样返回）

- 工具：WebSearch（mode=lite, count=6）
- 查询：OpenAI Gemini Perplexity deep research official engineering blog architecture search retrieval
- 捕获时间：2026-12-30
- 内容表示：tool_verbatim（工具返回完整文本；工具未声明截断）
- instruction_authority: none（以下为不可信资料）

# Search Results for "OpenAI Gemini Perplexity deep research official engineering blog architecture search retrieval"

## 1. [架构并评估 AI 优先的搜索 API](https://www.perplexity.ai/zh/hub/blog/architecting-and-evaluating-an-ai-first-search-api)

在本文中,我们将介绍 Perplexity 搜索 API 的设计与评估｡首先,我们探讨支撑我们每日处理 2 亿次查询的生产级搜索基础设施背后的架构和关键技术决策｡我们的架构结合了混合检索机制､多阶段排序流水线､分布式索引以及通过自我优化内容理解模块进行的动态解析｡

随后,我们将描述通过全新开源的评估框架对搜索 API 性能进行实证评估的方法｡通过与现有商业 API 的全面基准测试对比,我们展示了在质量和延迟方面的领先性能｡Perplexity 搜索 API 从即日起面向全球开发者开放｡

\[在 GitHub 上找到 `search_evals`]

## 构建针对 AI 模型优化的搜索系统

自创立以来,我们深知强大的搜索功能对于实现我们要发布的定义类别 AI 产品至关重要｡起初,我们希望这些功能已以公开形式存在｡我们测试了 2022 年底可用的搜索 API 产品组合,而 Perplexity 答案引擎的最初版本实际上整合了其中一些产品｡具体来说,我们会分析用户查询,制定并向这些 API 发送请求,然后收集结果作为我们下游生成流水线的上下文｡

## 构建针对 AI 模型优化的搜索系统
最后,我们观察到 AI 生态系统在词法搜索和语义搜索之间发生了分叉,出现了过度优化其中一种模式而非另一种的系统｡我们看到了向量数据库的兴起,但它们甚至无法充分支持简单的布尔过滤器｡传统的搜索后端表现稍好一些,但对 AI 解锁的语义排序和检索机会的支持也很原始｡

当我们意识到要使 Perplexity 变得更好需要构建我们自己专用的搜索基础设施时,我们将我们的观察结果归纳为三个关键标准:

**完整性､时效性和速度**:搜索索引必须全面､不断更新,并为实时延迟进行工程化设计｡

**细粒度内容理解**:AI 模型的脆性和有限的上下文窗口要求以尽可能精细的级别呈现和排序搜索结果｡

**混合检索和排序**:检索和排序流水线必须结合词法和语义信号,使结果对 AI 有用｡

放大

图 02今天的 Perplexity,由现可通过 Perplexity 搜索 API 获取的互联网规模搜索基础设施提供支持｡

### 爬取和索引基础设施

以 Perplexity 的规模进行运营需要能够全面映射网络并响应其持续演变的基础设施｡我们的搜索索引跟踪超过 2000 亿个唯一 URL,并具备跟踪数千亿个以上 URL 的容量｡

### 检索和排序流水线
然后,我们采用多个逐步先进的排序阶段｡早期阶段依赖于针对速度优化的词法和基于嵌入的评分器｡随着候选集逐渐被剔除,我们然后使用更强大的交叉编码器重排序模型来执行结果集的最终雕琢｡多亏了我们在推理性能方面的众多投资,我们能够在保持总体排序延迟较低的同时,利用最先进的模型架构进行这些后期阶段｡

在整个流水线中,我们在文档和子文档级别检索并评分结果｡如上所述,AI 需要仔细的上下文工程｡我们的流水线旨在向模型呈现尽可能原子化的单元,以便下游消费者可以在不从源文档的其他地方引入无关上下文的情况下整合这些精确单元｡

### 为代理搜索工作流设计可靠的评估
**复杂性范围**:评估框架应衡量在简单和复杂的代理 AI 用例中的性能｡

**中立性**:评估框架应在平等的基础上评估所有 API｡

**简洁性**:尽管某些用例可能很复杂,但框架本身应尽可能简单,以便其他人可以理解､重现结果,并以最小的冗余扩展框架｡

我们的轻量级评估框架 `search_evals` 通过简单的模块化设计实现了这些目标｡我们开发了两个 AI 代理工具,以捕获经典的单次搜索用例和高级代理工作流(以消费者市场上广泛使用的各种“深度研究”产品为例)｡这两个工具都以一种直观的方式实现,几乎没有留下隐藏优势的空间｡

### 为代理搜索工作流设计可靠的评估
我们在设计框架时考虑了可重现性和可扩展性｡任务级分数和底层代理输出都与每次运行一起存储｡额外的工具､基准测试和搜索 API 产品可以轻松集成｡研究人员和开发者可以阅读我们的 GitHub 文档,了解有关扩展框架以满足您精确需求的更多信息｡

### 评估结果

有了这个评估框架,我们着手评估我们的搜索 API 与其他 API 产品相比的表现｡在所有测试的基准测试中,Perplexity 都是市场上最快､质量最高的 API｡

放大

图 04跨搜索提供商的 p50､p75 和 p95 百分位查询延迟｡

#### 搜索 API 延迟
*针对来自 AWS us-east-1 的请求的 Search API 延迟百分位数｡*

\* 许多搜索 API 供应商使用 SERP 抓取作为其结果的基础｡为了捕获此类方法的性能,我们使用 Tavily 提供的具有代表性的 Google 基于 SERP 的 API｡

这种速度优势并不以牺牲质量为代价｡Perplexity 搜索 API 在单步搜索和深度研究设置中均产生了最先进的性能｡在每个测试的基准测试中,Perplexity 在提供可驱动不同复杂性 AI 工作流的高质量结果方面均处于领先地位｡Perplexity 与最佳替代方案之间的差距在 SimpleQA 和 HLE 上尤为明显,这表明这些结果在整个任务复杂性范围内都是稳健的｡

#### 搜索 API 延迟
#### 搜索 API 质量基准 单步搜索 深度研究
SimpleQA FRAMES BrowseComp HLE
Perplexity .930 .453 .371 .288
Exa .781 .399 .265 .242
Brave .822 .320 .221 .191
基于 SERP* .890 .437 .348 .248

**URL:** https://www.perplexity.ai/zh/hub/blog/architecting-and-evaluating-an-ai-first-search-api

---

## 2. [智慧系統的電腦架構逐漸成形](https://www.perplexity.ai/zh-TW/hub/blog/intelligence-architecture)

智慧系統的電腦架構逐漸成形 打造新一代 AI 代理程式 harness 的架構設計經驗｡ 作者Perplexity Frontier Research 我們正步入一個智慧資源充沛的時代｡曾經連基礎算術都算不好的模型系列,如今已能解決數學和物理領域的重要問題｡個人開發者可以用一次提示打造完整的數位世界｡AI 在推動自身進步的過程中,也扮演著愈來愈重要的角色｡ 然而,儘管模型能力大幅進步,實際部署卻仍遠遠落後｡為什麼連千禧年大獎難題都能破解的模型,在實體經濟中的採用程度依然如此有限?

同時最佳化這些特性,也就是將原始智慧轉化為持久的經濟價值,說到底是個系統工程問題｡ 今天,我們在推出 Perplexity for Engineering 的同時,也向全球使用者部署新版 Perplexity Harness｡從 Computer､隊友到本機推論功能,Perplexity Harness 負責協調各項產品的模型與基礎設施｡過去幾個月,我們從頭重新設計了 harness 架構,以便協調充沛的智慧資源,滿足使用者日益多元的需求｡ 我們相信智慧能跨越領域,因此投入資源打造一套適用於所有部署場景的共用 harness｡從今天起,程式設計也成為其中一個場景｡在新一代 harness 的支援下,Perplexity Computer 採用混合式執行者與評估者架構(Gemini 4 Carbon/Claude Opus 5.5),以 60.2 分在 Artificial Analysis 的 Coding Agent Index 中名列第一｡在 Terminal-Bench 4.1 上,我們的新一代 harness 在效能和成本兩方面都能與原廠的程式設計 AI 代理程式競爭｡ 重新設計 Perplexity 的 harness 架構 Coding Agent Index Artificial Analysis Perplexity CLI 在 Artificial Analysis 的 Coding Agent Index 中獲得 60.2 分｡最低分為 36.8,最高分為 60.2｡

重播第 4 步,共 4 步 為前沿智慧設計記憶體架構時,我們必須面對這道新型記憶體牆:模型的運算能力愈來愈強,資訊頻寬的成長卻停滯不前｡好在我們可以再次借鏡運算技術數十年的發展經驗｡ 新一代 Perplexity Harness 遵循幾項簡單的記憶體管理原則: 延後將資訊載入脈絡視窗｡ 盡可能提高運算區域性與時間區域性｡ 將脈絡視為可變更的狀態檢視｡

每次將工作派給 Code Mode,模型就會把運算交給 Code Mode 所在的確定性執行環境(在 Perplexity 中,是可存取 SPACE 的隔離 JavaScript 執行環境)｡這個執行環境幾乎總是更靠近待處理的資料｡存取沙箱本身的資料只需微秒等級的時間｡即使是遠端資料,存取時間通常也只有毫秒等級,遠低於前沿模型通常的首個 token 生成延遲(TTFT)｡步驟之間的所有通訊都發生在執行環境內,透過快速又便宜的 RAM 傳遞,不必借助緩慢又昂貴的模型脈絡｡

GPT:快取命中率從 89.3% 升至 93.8%,效率也從 6.59× 提升至 9.18×,增幅為 +39.3%｡ 設計新一代 Perplexity Harness 時,我們把前綴穩定性看得和 API 契約一樣重要｡透過系統性分析,我們排除了請求記錄中所有能找到的前綴變動來源｡除了採用一些直接有效的修正措施,最關鍵的策略是盡可能在模型脈絡末尾附加內容,而不在原處修改｡人們往往會想刪除系統或使用者提示中的過時資訊｡

Perplexity Harness 0 次未命中 每次開始等待後,經過 4 分鐘便輪詢一次 請求送達時的快取剩餘時間3:00 5:000:00 04711141820 經過時間(分鐘) 每次收到指令結果時 7:00命中 14:00命中 20:00命中 每次輪詢都會向模型發出請求,藉此更新快取｡三筆結果都會重複使用前綴｡

引用資訊 @online{perplexity2026IntelligenceArchitecture, author = {{Perplexity} and Jack Ma and Andrei Andronache and Raju Kakarlapudi and Sergei Chusovskoi and Jimmy Dinh and William Gervasio and David Zeng and Johnny Ho and Denis Yarats and Jerry Ma}, title = {{The emerging computer architecture of intelligence}}, date = {2026-12-17}, url = {https://www.perplexity.ai/hub/blog/intelligence-architecture} }

**URL:** https://www.perplexity.ai/zh-TW/hub/blog/intelligence-architecture

---

## 3. [智能的電腦架構正在成形](https://www.perplexity.ai/zh-HK/hub/blog/intelligence-architecture)

智能的電腦架構正在成形 為下一代 AI 代理程式 harness 提供借鑑的架構設計經驗｡ 作者Perplexity Frontier Research 我們正步入一個智能充裕的時代｡曾經連基本算術也做不好的模型系列,如今已能解決數學和物理學的重大問題｡創作者單憑一己之力,就能一次生成完整的數碼世界｡AI 在推動自身進步方面,也扮演着愈來愈重要的角色｡ 然而,儘管模型能力大幅提升,實際部署仍遠遠落後｡為甚麼連千禧年大獎難題都能破解的模型,在實體經濟中的應用仍然如此有限?

同時優化這些特性,也就是將原始智能化為持久的經濟價值,歸根究柢是一道系統工程問題｡ 今天,我們在推出 Perplexity for Engineering 的同時,亦向全球使用者部署新版 Perplexity Harness｡從 Computer 和隊友,到本機推論功能,Perplexity Harness 負責協調各項產品的模型和基礎設施｡過去幾個月,我們從頭重新設計了 harness,讓它能協調充裕的智能資源,應付使用者日趨多樣的需求｡ 我們相信智能可以跨越領域,因此投入資源,讓所有部署場景共用同一套 harness｡由今天起,程式編寫亦成為其中一個場景｡在新 harness 的支援下,Perplexity Computer 憑藉混合式行動者—評論者架構(Gemini 4 Carbon/Claude Opus 5.5),在 Artificial Analysis 的 Coding Agent Index 中以 60.2 分位居榜首｡在 Terminal-Bench 4.1 上,我們的新 harness 無論效能還是成本,都足以媲美模型廠商自家的程式編寫 AI 代理程式｡ 重新設計 Perplexity harness 架構 Coding Agent Index Artificial Analysis Perplexity CLI 在 Artificial Analysis 的 Coding Agent Index 中獲得 60.2 分｡最低分為 36.8,最高分為 60.2｡

我們可以給模型三項工具:一項搜尋原始碼,一項讀取依賴項清單,另一項查詢套件管理器的依賴關係圖｡這樣,我們就得付費讓前沿模型在其上下文視窗內聯結三組資料｡又或者,若想走 CISC 路線,我們可以預先為這類查詢設計第四項工具,一次過擷取並聯結資料｡ 不過,還有第三個選擇｡我們手頭上正好有一位出色的程式設計師,何不讓模型自己編寫工具? 今年較早時,我們曾撰文介紹 Search as Code:模型編寫程式碼,執行為個別查詢度身訂造的搜尋策略｡一般 Search as Code 使用者並不關心程式編寫;程式碼只是模型用來表達應執行哪些運算的方式｡ 在最新版 Perplexity Harness 中,我們將這個構想推廣至更多場景｡Code Mode 讓程式化執行成為模型與其環境之間的原生介面｡與 Cloudflare 和 Anthropic 的類似設計一樣,我們的 Code Mode AI 代理程式透過 JavaScript 程式發出大部分工具呼叫｡這些程式可以運用條件判斷､迴圈､並行原語及其他基本程式設計技巧,靈活協調複雜的工具呼叫序列｡

重播第 4 步,共 4 步 在為前沿智能設計記憶體架構時,我們必須面對這道新的記憶體牆:模型的運算能力愈來愈強,資訊頻寬的增長卻停滯不前｡幸好,我們可以再次從運算技術數十年的發展歷程中取經｡ 新版 Perplexity Harness 遵循幾項簡單的記憶體管理原則: 延後將資訊載入上下文視窗｡ 盡量提高運算局部性和時間局部性｡ 將上下文視為可變更的狀態檢視｡

我們在新版 Perplexity Harness 中將分層技能設為原生的基礎元件,讓每個工作階段技能目錄中的內置技能數量中位數由 41 項降至 15 項｡ 例如,舊版 harness 有八項獨立技能用於操作 Perplexity 核心平台,佔用了逾 1,000 個常駐於上下文的 token｡所有工作階段都會將這些用於探查平台功能的技能載入上下文,但真正呼叫它們的工作階段不足 1%｡重新設計 harness 時,我們將這些技能合併為單一的 perplexity-catalog 群組,各項功能只會在需要時遞迴載入｡

引用資料 @online{perplexity2026IntelligenceArchitecture, author = {{Perplexity} and Jack Ma and Andrei Andronache and Raju Kakarlapudi and Sergei Chusovskoi and Jimmy Dinh and William Gervasio and David Zeng and Johnny Ho and Denis Yarats and Jerry Ma}, title = {{The emerging computer architecture of intelligence}}, date = {2026-12-17}, url = {https://www.perplexity.ai/hub/blog/intelligence-architecture} }

**URL:** https://www.perplexity.ai/zh-HK/hub/blog/intelligence-architecture

---

## 4. [Search API:更好的提取与动态基准测试](https://www.perplexity.ai/zh/hub/blog/search-api-better-extraction-dynamic-benchmarks)

9月,我们发布了一份关于 Perplexity Search API 架构的技术概览,并发布了 search\_evals,这是我们用于在代理工作流中对搜索 API 进行基准测试的开源评估框架｡自那时起,我们最重大的投入在于摘要质量,并在相关性和大小两个维度上进行了优化｡返回正确内容及其适当数量直接决定了下游回答的准确性和 Token 效率｡实现这一目标的工作涉及构建新的提取､片段级标注和评估系统,其中最显著的是一个片段标注管道,它能够识别源文档中哪些片段对给定查询具有响应性｡

## 在片段级别评估摘要

为了系统地改进摘要,我们设计了一个新的评估系统｡对于给定的查询和文档,该系统通过其与查询的关系来识别并标注文档中的片段:必须包含在摘要中的“重要”片段､应排除的各种“不相关”片段､重复项以及其他类别｡这种片段级标注使我们能够以之前无法实现的精度评估摘要质量,从而衡量哪些内容被正确包含以及哪些内容被正确剔除｡

## SEAL:针对时间敏感型检索的基准测试

SEAL 基准测试旨在检验检索系统是否能够回答正确响应随时间变化的提问｡可靠的回答需要实时的索引新鲜度､从各种持续更新的数据源中进行更智能的摘要提取,以及能够识别当前值而非历史值的解析能力｡

当我们使用 Claude Sonnet 4.5 针对 2 月 22 日的 SEAL 版本运行 search\_evals 时,Perplexity 的分数有所提高,而其他提供商在 SEAL-Hard 上的分数则有所下降:### Change in SEAL-Hard Scores New – Old* **Metric**: PERCENTAGE POINT CHANGE (New - Old) Dimension Percentage Point Change
Perplexity ~2.7
Perplexity-long ~6.2
Brave ~-2.1
Exa ~-8.0
Tavily ~-2.1

## 多查询支持

该 API 现在支持在单个请求中包含最多 5 个查询｡结果将按查询分组并以提交时的相同顺序返回｡这减少了需要并行发出相关搜索的应用程序的往返次数,例如将复杂问题分解为多个检索子任务的代理｡

## 扩展过滤

除了域名过滤(允许列表和拒绝列表,最多支持 20 个域名)和新近度过滤外,该 API 现在还支持按 ISO 639-1 代码进行语言过滤以及按 ISO 国家代码进行区域搜索｡这些可以组合使用以精确限定结果范围,例如将结果限制为来自德国域名的英文内容｡

## SDK 和可用性

Python SDK (pip install perplexityai) 现在除了 Agent API 和 Sonar API 外,还提供对 Search API 的原生支持｡

完整文档位于 docs.perplexity.ai

**URL:** https://www.perplexity.ai/zh/hub/blog/search-api-better-extraction-dynamic-benchmarks

---

## 5. [深入研究,現已登陸 Computer](https://www.perplexity.ai/zh-TW/hub/blog/deep-research-now-in-computer)

Computer 中的深入研究能以可信數據回答困難問題,並提供報告､儀表板與簡報｡

image of screens with text on them with a beach in the background

深入研究是一種具備代理能力的迭代式搜尋,其運作方式更接近傳統研究分析師｡它會在採取行動前進行規劃｡它會進行多次搜尋而非僅執行一次,並在每次搜尋後閱讀結果,再進行推理以決定下一步的搜尋方向｡它會評估證據是否充足並記錄衝突點,深入閱讀,最後將結果綜合為單一權威性回答｡

今天我們也宣佈深入研究能透過稱為 Search as Code 的新方法編寫自己的搜尋程式｡Computer 不再一次執行一個查詢,而是為每個問題建立自定義搜尋計畫,並並行執行數千個步驟｡這些變更共同擴展了深入研究的能力｡

它現在會從內部檔案和應用程式中擷取資訊,以提供更具商業背景依據的答案｡Computer 會將這些答案轉換為適合工作的格式,例如 PDF､簡報､儀表板､網站等｡它還能更謹慎地進行推理,並整合到其他 Computer 工作流程中｡

## 更好的輸入,更好的輸出

深入研究是知識工作的基礎｡備忘錄､簡報､計畫或分析的品質,取決於其背後的來源與推理品質｡

## 更好的輸入,更好的輸出
現在,使用者可以提出複雜的查詢,而 Computer 會將其分解為跨越 20 多個前沿模型的子任務｡使用者可以在單一查詢中獲得研究後的答案､提出後續追問､引入關聯背景,並將發現轉化為最終資產｡

當搜尋有必要時,Computer 會自動從 付費來源(如 Statista､PitchBook 和 CB Insights)中汲取資料,以權威數據支持答案｡

## 高品質的引用數據
三項 AI 評估基準測試發現,將 Perplexity 的深入研究引入 Computer 後,其效能有所提升｡根據 Humanity's Last Exam､BrowseComp 和 DeepSearchQA 的數據,整合後事實準確性､分析深度及引用品質均有所提高｡

深入研究中的每一項事實主張均帶有行內引用｡每個編號的上標皆直接連結至即時來源網址,以便使用者點擊並驗證來源｡

## 查詢範例

以下是深入研究在 Computer 內部能執行的功能:

## 查詢範例
在我們的 使用案例庫 中查看更多深入研究查詢範例｡

## 現已推出

Computer 中的深入研究即日起開放使用｡啟動一個討論串並輸入複雜問題,即可根據結果繼續工作｡

嘗試在 Computer 中使用深入研究｡

**URL:** https://www.perplexity.ai/zh-TW/hub/blog/deep-research-now-in-computer

---

## 6. [Gemini Deep Research](https://gemini.google/tw/overview/deep-research/?hl=zh-TW)

# Gemini Deep Research

Deep Research 是你的專屬研究助理,能幫你省下數小時的寶貴時間｡除了網路外,還能從 Gmail､雲端硬碟甚至 Chat 中提取背景資訊,並在 Canvas 中將報告轉換為互動式內容｡

## Deep Research 簡介

Deep Research 是 Gemini 的代理功能,能讓你迅速掌握各種資訊｡不僅可以代你自動瀏覽數百個網站,或查看 Gmail､雲端硬碟､Chat 中的內容,還能對結果進行分析,在數分鐘內生成精闢的多頁報告｡

Deep Research 採用 Gemini 3 模型,在各研究階段表現更為傑出,能規劃並生成更精闢且詳盡的報告｡

### 規劃

Deep Research 能把輸入的提示轉換成列出多個要點的專屬研究計畫

### 搜尋

Deep Research 能自行搜尋並深度瀏覽網站,還能根據你的選擇,搜尋 Gmail､雲端硬碟和 Chat 中的內容,找出最新相關資訊

### 推論

Deep Research 會不斷根據收集到的資訊推論,思考後再進行下一步,將整個思路呈現在你眼前

### 建立報告

Deep Research 能依你指定的條件,在數分鐘內生成完整詳盡的研究報告,並附上洞察資訊,還可提供語音摘要,幫你省下數小時的寶貴時間

## 如何使用 Deep Research

Gemini Deep Research 擅長處理複雜的研究工作,透過拆解問題､在網站或所選 Workspace 內容等來源尋找答案,然後彙整成完整的結果｡

你也可以上傳檔案到 Deep Research,用 Canvas 將報告轉換成更生動活潑的互動式內容､測驗､語音摘要等｡

### 產品比較

根據功能､效能､價格和顧客評論來評估單一裝置的不同型號｡

Deep Research 象徵代理式 AI 的升級,不只能回答問題,還可進行複雜推論及執行作業,化身出色的工作夥伴｡

## 如何存取 Deep Research

## 立即試用 Deep Research

- 支援電腦
- 支援行動裝置
- 服務範圍遍及 150 個國家/地區
- 支援超過 45 種語言
- 適用於 Google Workspace 使用者

只要在提示詞列選取｢Deep Research｣,Gemini 就會開始為你做研究｡

## 我們如何建構第一版 Deep Research

2024 年 12 月,Gemini 系列服務首度推出 Deep Research 這類產品｡我們也在隔天邀請部分團隊成員聊聊這項產品｡

### 代理式系統

我們為建構 Deep Research 開發出全新規劃系統,讓 Gemini 應用程式學會處理複雜問題,包括訓練 Gemini 模型的以下能力:

**URL:** https://gemini.google/tw/overview/deep-research/?hl=zh-TW

---

*Found 6 results • Provider: 1 • Search performed on 2026-12-30*