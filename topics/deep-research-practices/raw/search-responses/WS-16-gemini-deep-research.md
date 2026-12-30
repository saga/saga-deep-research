# WS-16-gemini-deep-research.md（工具原样返回）

- 工具：WebSearch（mode=lite, count=5）
- 查询：Google "How we built" Gemini Deep Research planning search quality agent 2025
- 捕获时间：2026-12-30
- 内容表示：tool_verbatim（工具返回完整文本；工具未声明截断）
- 原始响应字节：29469
- sha256：b8790673ba5a4b27a5a419202b7463b705057bd3831a348b260199eae830d5da
- instruction_authority: none（以下为不可信资料）

# Search Results for "Google "How we built" Gemini Deep Research planning search quality agent 2025"

## 1. [谷歌最新版｢深度研究｣反击GPT-5.2](https://www.toutiao.com/article/7582806381405733402)

2025-12-12 11:23 · 新智元 编辑:定慧 【新智元导读】谷歌和OpenAI现在是针尖对麦芒!现在两家公司是用各种新产品互相炮轰对方｡ 昨夜,OpenAI用专家级GPT-5.2复仇Gemini 3成功! 而在GPT-5.2发布前一个多小时,谷歌就率先推出 全新版Gemini Deep Research Agent ｡ 谷歌对Gemini深度研究进行了 重新构想 ,使其比以往任何时候都更加强大｡ 新版Deep Research Agent基于Gemini 3 Pro构建; 通过多步强化学习训练,提高准确性并减少幻觉; 它能够处理海量上下文,并提供引用来源验证提出的每一个观点｡ 除了Deep Research Agent功能更新 ,还放出了另外两项全新能力: 开源新网络研究Agent基准DeepSearchQA ,验证智能体在网络研究任务中的全面性; 推出 全新交互API(Interactions API) ｡ 虽然GPT-5.2刚刚发布无法对比,但谷歌DeepMind产品经理路Lukas Haas在社交平台X上透露: 最新版Gemini Deep Research Agent在谷歌新基准测试上得分46.4%,在BrowseComp上与GPT-5 Pro相当,价格却低了一个数量级｡ 深度研究,更｢深度｣了 Gemini Deep Research是一款专为 长时间 上下文收集与综合任务优化的智能体｡ 该智能体的推理核心采用迄今为止最具事实准确性的Gemini 3 Pro模型,并经过专门训练,以在复杂任务中减少幻觉生成并最大化报告质量｡ 通过扩展多步强化学习在搜索中的应用,该智能体能够以高精度自主驾驭复杂的信息环境｡ Gemini Deep Research在完整Humanity's Last Exam(HLE)测试集中达到 46.4% 的领先水平,在DeepSearchQA上取得 66.1% 的优异成绩,并在BrowseComp测试中获得 59.2% 的高分表现｡ DeepResearch采用迭代式研究规划机制——它会制定查询､阅读结果､识别知识缺口并再次搜索｡ 本次版本 大幅改进了网络搜索功能 ,使其能够深入网站获取特定数据｡ 该智能体经过优化,能够以更低成本生成经过充分研究的报告｡ 不同于传统的聊天机器人(Chatbot),Deep Research被设计为一个长时程运行的系统,其核心竞争力在于处理｢非即时性｣的复杂任务｡ 简单聊聊深度研究 深度研究,算是日常使用AI工具中,最高频的功能了｡ 毕竟每个月20美元,就能享受到多次｢博士级｣的服务,何乐而不为｡ 我的观点就是,深度研究是普通人最能降维打击知识服务的AI工具｡ Deep Research,这一类深度研究的智能并非源于单一模型的暴力计算,而是源于其复杂的智能体工作流(Agentic Workflow)｡ 该工作流模拟了人类专家在面对陌生领域时的认知行为,主要包含规划､执行､推理与报告四个闭环阶段｡ 当用户提交一个模糊的宏观指令(例如｢分析2030年量子传感器的商业化路径｣)时,DeepResearch首先启动的是其规划模块｡ 基于Gemini 3 Pro强大的推理能力,系统不会立即进行搜索,而是通过｢后退一步提示｣技术,将这一宏观问题拆解为多个子维度的研究路径,如技术成熟度､供应链瓶颈､政策监管环境及主要竞争对手分析｡ 这一规划过程是动态的｡在传统的链式思维中,路径往往是线性的;而在DeepResearch中,规划树是可扩展的｡ 如果在初步搜索中发现了未预见的新概念,系统会实时修改研究计划,增加新的分支进行深入挖掘｡ DeepSearchQA:深度研究智能体的基准测试 在上面的基准测试中,你应该注意到一个叫做DeepSearchQA｡ 这就是谷歌专门针对深度研究智能体开发的测试基准,一个用于评估智能体在复杂多步骤信息检索任务表现的全新基准｡ DeepSearchQA包含涵盖17个领域的900项人工设计的因果链任务,其中每个步骤都依赖于先前的分析｡ 与传统基于事实的测试不同,DeepSearchQA通过要求智能体生成详尽答案集来评估研究完整性,同时检验研究精确度与信息召回能力｡ DeepSearchQA还可作为思考时间效益的诊断工具｡ 在内部评估中,谷歌发现当允许智能体执行更多搜索和推理步骤时,其性能获得显著提升｡ 对比pass@8与pass@1的结果,证明了让智能体通过并行探索多条轨迹进行答案验证的价值｡ 这些结果基于DeepSearchQA的200个提示子集计算得出｡ 交互API:专为Agent应用开发设计 交互API原生集成了一套专属接口,该接口专为Agent应用开发场景设计,可高效处理交错式消息､思维链､工具调用及其状态信息的复杂上下文管理工作｡ 除 Gemini模型套件 外,交互API还提供其 首个内置Gemini Deep Research Agent ｡ 下一步,谷歌将扩展其内置Agent,并提供构建和引入其他Agent的功能,这将使开发者能够 通过一个API连接Gemini模型､谷歌内置Agent和开发者的定制Agent ｡ 交互API提供了一个单一的RESTful端点,用于与模型和Agent交互｡ Interactions API扩展了generateContent的核心功能,为现代智能体应用提供所需特性,包括: 可选服务器端状态:将历史记录管理卸载到服务器的能力｡这简化了客户端代码,减少上下文管理错误,并可能通过提高缓存命中率来降低成本｡ 可解释且可组合的数据模型:专为复杂智能体历史记录设计的清晰架构｡您可以对交错排列的消息､思考过程､工具及其结果进行调试､操作､流式处理和逻辑推理｡ 后台执行:无需维持客户端连接,即可将长时间运行的推理循环卸载到服务器端的能力｡ 远程MCP工具支持:模型可直接调用模型上下文协议(MCP)服务器作为工具｡ 随着 Interactions API 的推出,Google试图重新定义开发者构建AI应用的方式,从｢无状态的请求-响应｣模式转向｢有状态的智能体交互｣模式｡ 目前的LLM API大多是无状态的｡开发者必须在客户端维护整个对话历史,并在每次请求时将数万token的上下文发送回服务器｡ 这不仅增加了延迟和带宽成本,还使得构建复杂的､多步骤的Agent变得异常繁琐｡ Interactions API引入了 服务器端状态管理 ｡ 开发者只需通过 /interactions 端点创建一个会话,Google的服务器就会自动维护该会话的所有上下文､工具调用结果以及Agent的内部思维状态｡ 这才是我认为谷歌这个最新API恐怖的地方｡ Interactions API最革命性的特性在于它 允许开发者直接调用谷歌预训练的高级Agent,而不仅仅是基础模型｡ 比如 开发者可以通过简单的API调用(指定agent= deep-research-pro-preview-12-2025)将Google最顶尖的研究能力嵌入到自己的ERP､CRM或科研软件中｡ 考虑到DeepResearch一次任务可能消耗数十万token的阅读量和生成量,单次深度研究的成本可能达到数美元｡ 然而,与其替代的人类初级分析师数小时甚至数天的工作成本相比,这一价格仍具有极高的投资回报率｡ DeepMind与英国政府达成合作 最后,还有一个消息值得注意｡

**URL:** https://www.toutiao.com/article/7582806381405733402

---

## 2. [谷歌深夜重磅开源!深度研究Agent拿下SOTA,比GPT-5 pro便宜90%](https://tech.ifeng.com/c/8p1IWMyuKum)

谷歌深夜重磅开源!深度研究Agent拿下SOTA,比GPT-5 pro便宜90%

# 谷歌深夜重磅开源!深度研究Agent拿下SOTA,比GPT-5 pro便宜90%

智东西12月12日消息,今日凌晨,比OpenAI早一个小时,谷歌甩出了3个Agent大招:

**Deep Research Agent功能更新**,并首次向开发者开放;**开源新网络研究Agent基准DeepSearchQA**,旨在测试Agent在网络研究任务中的全面性;推出**新交互API(Interactions API)**｡

**Gemini Deep Research**是一款专为长期上下文采集和综合任务优化的Agent,其背后的模型是Gemini 3 Pro,通过多步强化学习的扩展搜索,Agent能够自主地以高精度导航复杂的信息环境｡此次更新包括**针对特定数据进行网页搜索､更低成本生成研究报告**等｡

谷歌DeepMind产品经理路卡斯·哈斯(Lukas Haas)在社交平台X上透露,新Gemini Deep Research Agent已经**实现SOTA**,在谷歌新基准测试上得分46.4%,在BrowseComp上与GPT-5 Pro相当,**价格是其1/10左右**｡

Deep Research Agent很快将在谷歌搜索､笔记本､ 谷歌金融中提供,并在Gemini应用中升级｡

**DeepSearchQA**内置了900个手工设计的“因果链”任务,涵盖17个领域,可以评估Agent在**复杂､需要多步查询信息**等任务上的能力｡

**交互API**作为其与Gemini模型和Agent的统一交互界面,通过Google AI Studio中的Gemini API公开测试版向开发者开放｡开发者可以通过Agent开发套件(ADK)和A2A协议使用交互API｡

有网友评论,谷歌这是把“一个数字版的福尔摩斯交给了开发者”,现在你只需要一边喝咖啡,一边就能让每个应用像写论文一样展开深度调查｡

DeepSearchQA开源地址:https://www.kaggle.com/benchmarks/google/dsqa/leaderboard

**一､Deep Research Agent:更新网页搜索､低成本生成研究报告功能**

谷歌博客称,Deep Research背后的Gemini 3 Pro模型是他们迄今为止最真实的模型,该模型经过专门训练,旨在减少幻觉并最大化复杂任务中的报告质量｡

Deep Research通过迭代式流程运行,它会提出问题､阅读结果､识别知识空白,然后再次进行搜索｡其新版本大幅提升了**网页搜索功能**,使其能够深入网站查找特定数据｡

新Gemini Deep Research Agent在完整HLE测试中达到46.4%,Gemini 3 Pro为43.2%,GPT-5 Pro为38.9%｡在DeepSearchQA､BrowseComp的测试中以微小优势胜出｡

谷歌还优化了该Agent以**更低成本生成深度研究报告**的功能｡

Gemini Deep Research Agent已经在需要高精度和基于早期反馈､测试的复杂领域应用,包括金融服务､生物技术和市场调研等行业,这些领域都可以利用Gemini Deep Research完成初步调研任务｡

对于构建下一代自动化研究工具的开发者来说,Gemini Deep Research Agent能够综合信息并生成详细报告:

**统一信息综合**:Gemini Deep Research通过文件上传和文件搜索工具分析用户的文档和公共网络数据,还能处理长上下文,允许用户直接在提示中放置大量背景信息;

**报告可控性**:用户可以通过提示定义结构､头部,或指定数据表生成和格式来控制输出;

**详细引用**:其会提供细粒度的来源,允许用户验证数据来源;

**结构化输出**:支持JSON模式输出,便于下游应用解析研究结果｡

**二､DeepSearchQA:新Agent基础,涵盖17大领域､900条任务**

DeepSearchQA是Deep Research Agent的测试基准｡

现有基准测试往往无法反映现实世界多步网络研究的复杂性,谷歌开源新基准DeepSearchQA,是用于评估Agent在复杂､需要多步查询信息等任务上｡

DeepSearchQA有900个手工设计的“因果链”任务,涵盖17个领域,每一步都依赖于事先分析｡与传统的基于事实的测试不同,DeepSearchQA衡量的是全面性,**要求Agent生成详尽的答案集**｡这不仅评估研究的准确性,也包括检索的记忆能力｡

DeepSearchQA还可以作为衡量“思考时长”效率的工具｡谷歌在内部评估中发现,**当允许Agent执行更多搜索与推理步骤时,其性能会获得显著提升**｡

**三､交互API:集成专为Agent应用开发设计的接口**

交互API原生集成了一套专属接口,该接口专为Agent应用开发场景设计,可高效处理交错式消息､思维链､工具调用及其状态信息的复杂上下文管理工作｡除**Gemini模型套件**外,交互API还提供其首个**内置Agent Gemini Deep Research Agent**｡

下一步,谷歌将扩展其内置Agent,并提供构建和引入其他Agent的功能,这将使开发者能够**通过一个API连接Gemini模型､谷歌内置Agent和开发者的定制Agent**｡

交互API提供了一个单一的RESTful端点,用于与模型和Agent交互｡

通过指定模型参数与模型交互:

通过指定Agent参数与Agent互动,目前支持deep-research-pro-preview-12-2025:

交互API通过现代Agent应用所需的功能扩展了生成内容的核心功能,包括:

**可选的服务器端状态:**能够将历史管理卸载到服务器｡这简化了开发者的客户端代码,减少了上下文管理错误,并通过增加缓存命中率可能降低成本｡

**可解释和可组合的数据模型:**一个为复杂的Agent历史设计的干净图式｡开发者可以对交错的信息､思维､工具及其结果进行调试､流式分析和推理｡

**背景执行:**能够将长期运行的推理环路卸载到服务器,而无需维护客户端连接｡

**远程MCP工具支持:**模型可以直接调用模型上下文协议(MCP)服务器作为工具｡

**结语:Gemini生态再扩容,谷歌简化Agent开发模式**

目前,Deep Research Agent已经在金融､科学研究等诸多领域有所应用｡此次谷歌不仅更新了这一Agent,还发布了交互API,以简化与Gemini模型和Agent的交互流程,构建更易用的开发生态｡

谷歌博客提到,其未来的更新还将聚焦于更丰富的输出,如原生生成图表以支持可视化分析报告,以及通过模型上下文协议(MCP)支持扩展连接性,更轻松地访问自定义数据源,并努力将Gemini Deep Research引入企业用的Vertex AI｡

“特别声明:以上作品内容(包括在内的视频､图片或音频)为凤凰网旗下自媒体平台“大风号”用户上传并发布,本平台仅提供信息存储空间服务｡

**URL:** https://tech.ifeng.com/c/8p1IWMyuKum

---

## 3. [2025 年 Google I/O 大會:將前瞻研究付諸實現](https://blog.google/intl/zh-tw/company-news/technology/io-2025-keynote/)

我們持續透過 Gemini 讓 AI 更實用並帶來更多助益｡

2025 Google I/O

*編註:以下是 Google 暨 Alphabet 執行長 Sundar Pichai 在 Google I/O 2025 部分開幕演說內容的編輯版本,並加入了更多在大會中分享的重點｡歡迎透過此處了解所有資訊｡*

通常在 I/O 大會登場的前幾週,你可能不會聽到太多來自我們的消息,因為我們會把最精彩的模型留到 I/O 分享｡但在 Gemini 的時代,我們很有可能會在三月的某個星期二就推出我們目前最聰明的 AI 模型,或是在大會前一週宣布像 AlphaEvolve 這樣令人振奮的突破｡

我們希望能用最快的速度,不僅讓你可以體驗我們最頂尖的模型,也把模型整合到我們的產品裡｡所以,我們發表資訊的速度,比過去任何時候都來得更迅速｡

# Shipping at Relentless Pace

### Models & Research

* LearnLM
* AlphaFold 3
* Gemini 1.5 Flash
* Imagen 3
* Gemma 2
* Veo
* Project Astra

### Products & Features

* **2024**
 * Gemini Live
 * NotebookLM Audio Overviews
 * AI Overviews
 * VideoFX
* **2024 (Late Year)**
 * Genie 2
 * Gencast
 * Gemini 2.0 Flash
 * Veo 2
 * Gemini 2.0 Flash Thinking
 * Project Mariner
* **2025**
 * Gemini 2.0 Flash-Lite
 * Gemini 2.0 Pro
 * Weather Next
 * Career Dreamer
 * Veo 2 in Dream Screen
 * Quantum Willow Chip
 * Deep Research
 * Native Image Gen in Gemini 2.0 Flash
 * Jules
 * Agentspace
 * AI Mode in Search Labs
 * Live Video & Screenshare in Gemini App
 * Gemini Canvas
 * Gemini with Personalization
 * Gemini on Wear, Auto & TV
* **2025 (Late Year / I/O Edition)**
 * Gemma 3
 * Gemini Robotics
 * Chirp 3
 * Gemini 2.5 Pro (03-2S)
 * Gemini 2.5 Flash
 * AlphaEvolve

**從 Project Astra 到 Gemini Live**
我們也正將類似功能導入 Google 搜尋等產品中｡

**從 Project Mariner 到 AI 代理模式(Agent Mode)**

我們將 AI 代理(agent)視為一種結合先進 AI 模型智慧以及具有存取工具能力的系統,因此它能夠在你的掌控下,代表你執行各種任務｡

### **AI 模式為搜尋帶來最新 AI 功能**
對於希望獲得更全方位 AI 搜尋體驗的使用者,我們推出全新的 AI 模式(AI Mode),重塑了對於搜尋的想像｡透過更進階的推理能力,你可以向 AI 模式提出更長､更複雜的提問｡事實上,早期測試者提出的提問長度,已經達到傳統搜尋的 2 至 3 倍,而且還可以透過追問進行更深入的探索｡這些功能都會整合在 Google 搜尋頁面的一個全新分頁中｡

### **更個人化､更主動､更強大的 Gemini 應用程式**

我們正逐步讓 Deep Research 功能更加個人化,讓你能夠上傳自己的檔案,並透過快速連結到 Google 雲端硬碟和 Gmail 來增強它生成個人化研究報告的能力｡不僅如此,我們也將這項功能與 Canvas 整合,讓你只需要一鍵點擊,就可以輕鬆生成動態資訊圖表､互動測驗,甚至是支援多種語言的 Podcast｡除此之外,我們觀察到使用者透過 Canvas 進行｢Vibe coding｣,透過更直覺的方式進行程式開發,讓更多人只需與 Gemini 對話,就能輕鬆打造實用的應用程式｡

至於深受大家喜愛的 Gemini Live,我們將會免費開放相機和螢幕分享功能給包含 iOS 使用者在內的每個人｡另外,我們也會讓 Gemini Live 與你喜愛的 Google 應用程式串聯整合,帶來更流暢的即時協助與體驗｡

### **生成式媒體模型的進展**

我們推出最先進､具備原生的音訊生成能力的影片模型 Veo 3｡同時,我們也宣布了最新且功能最強大的圖像生成模型 Imagen 4｡這兩款模型都已經整合至 Gemini,為創意發想與創作開啟全新的世界｡

**URL:** https://blog.google/intl/zh-tw/company-news/technology/io-2025-keynote/

---

## 4. [Google升級研究代理Gemini Deep Research,著重網站深度查詢](https://www.ithome.com.tw/news/172798)

Google DeepMind更新Gemini Deep Research研究代理,更新重點放在更深入網站內頁查詢與蒐集所需資料,並以反覆規畫與補齊資訊缺口的流程完成彙整

Google DeepMind更新Gemini Deep Research研究代理,並向開發者開放Interactions API,讓第三方應用可把長時間的資訊蒐集與彙整流程嵌入自家產品｡官方也提到,該代理程式可在報告中提供引用來源,並支援結構化輸出,方便後續系統接手處理研究結果｡同時,Google開源名為DeepSearchQA的新基準測試,用來衡量研究型代理在多步網際網路查詢任務上的完整度｡

Gemini Deep Research針對長時間脈絡蒐集與彙整而設計的代理程式,模型採用Gemini 3 Pro,會反覆規畫研究步驟,包含提出查詢､閱讀結果､辨識資訊缺口,再進一步搜尋補齊缺口｡本次釋出主打大幅強化網頁搜尋能力,強調能更深入網站內頁尋找特定資料｡

Google用Humanity’s Last Exam､DeepSearchQA與BrowseComp評估Gemini Deep Research,並稱在HLE與DeepSearchQA達到最佳水準,同時在BrowseComp則是自家目前最佳表現｡Humanity’s Last Exam屬於跨領域的高難度題庫,常被用來檢驗模型在綜合性理解與推理上的上限,而BrowseComp著重在網頁逐步查詢與驗證能力,反映代理在實際瀏覽情境中能否找到關鍵資料,DeepSearchQA則聚焦多步研究流程,強調查詢完整而不只是回答正確,更接近研究型代理面對真實問題時需要反覆查詢､補充資料與彙整的工作型態｡

依官方公布資訊,Gemini Deep Research在HLE達46.4%,在DeepSearchQA達66.1%,在BrowseComp為59.2%｡其中,DeepSearchQA由900道因果鏈任務構成,涵蓋17個領域,題目設計要求代理不只回答單一事實,而是產出更完整的答案集合,用來檢驗搜尋召回與研究完整性｡Google指出,現有多數基準仍偏向單點問答,較難反映真實研究工作常見的多步推理與反覆查證,因此希望以DeepSearchQA補足評估面向,作為後續研究與產品改進的參考｡

Google表示Gemini Deep Research將陸續導入Google Search､NotebookLM､Google Finance,並升級Gemini App｡Interactions API則提供開發者在同一套API下,呼叫Gemini模型與內建代理的能力,目前以預覽形式在Google AI Studio提供｡

**URL:** https://www.ithome.com.tw/news/172798

---

## 5. [谷歌深夜重磅开源!深度研究Agent拿下SOTA,比GPT-5 pro便宜90%](https://thepaper.cn/newsDetail_forward_32160996)

谷歌连甩三个Agent大招｡

智东西12月12日消息,今日凌晨,比OpenAI早一个小时,谷歌甩出了3个Agent大招:

Deep Research Agent功能更新,并首次向开发者开放;开源新网络研究Agent基准DeepSearchQA,旨在测试Agent在网络研究任务中的全面性;推出新交互API(Interactions API)｡

Gemini Deep Research是一款专为长期上下文采集和综合任务优化的Agent,其背后的模型是Gemini 3 Pro,通过多步强化学习的扩展搜索,Agent能够自主地以高精度导航复杂的信息环境｡此次更新包括针对特定数据进行网页搜索､更低成本生成研究报告等｡

谷歌DeepMind产品经理路卡斯·哈斯(Lukas Haas)在社交平台X上透露,新Gemini Deep Research Agent已经实现SOTA,在谷歌新基准测试上得分46.4%,在BrowseComp上与GPT-5 Pro相当,价格是其1/10左右｡

Deep Research Agent很快将在谷歌搜索､笔记本､谷歌金融中提供,并在Gemini应用中升级｡

DeepSearchQA内置了900个手工设计的“因果链”任务,涵盖17个领域,可以评估Agent在复杂､需要多步查询信息等任务上的能力｡

交互API作为其与Gemini模型和Agent的统一交互界面,通过Google AI Studio中的Gemini API公开测试版向开发者开放｡开发者可以通过Agent开发套件(ADK)和A2A协议使用交互API｡

有网友评论,谷歌这是把“一个数字版的福尔摩斯交给了开发者”,现在你只需要一边喝咖啡,一边就能让每个应用像写论文一样展开深度调查｡

DeepSearchQA开源地址:

https://www.kaggle.com/benchmarks/google/dsqa/leaderboard

01\.

Deep Research Agent:

更新网页搜索､低成本生成研究报告功能

谷歌博客称,Deep Research背后的Gemini 3 Pro模型是他们迄今为止最真实的模型,该模型经过专门训练,旨在减少幻觉并最大化复杂任务中的报告质量｡

Deep Research通过迭代式流程运行,它会提出问题､阅读结果､识别知识空白,然后再次进行搜索｡其新版本大幅提升了网页搜索功能,使其能够深入网站查找特定数据｡

新Gemini Deep Research Agent在完整HLE测试中达到46.4%,Gemini 3 Pro为43.2%,GPT-5 Pro为38.9%｡在DeepSearchQA､BrowseComp的测试中以微小优势胜出｡

谷歌还优化了该Agent以更低成本生成深度研究报告的功能｡

Gemini Deep Research Agent已经在需要高精度和基于早期反馈､测试的复杂领域应用,包括金融服务､生物技术和市场调研等行业,这些领域都可以利用Gemini Deep Research完成初步调研任务｡

对于构建下一代自动化研究工具的开发者来说,Gemini Deep Research Agent能够综合信息并生成详细报告:

统一信息综合:Gemini Deep Research通过文件上传和文件搜索工具分析用户的文档和公共网络数据,还能处理长上下文,允许用户直接在提示中放置大量背景信息;

报告可控性:用户可以通过提示定义结构､头部,或指定数据表生成和格式来控制输出;

详细引用:其会提供细粒度的来源,允许用户验证数据来源;

结构化输出:支持JSON模式输出,便于下游应用解析研究结果｡

02\.

DeepSearchQA:新Agent基础

涵盖17大领域､900条任务

DeepSearchQA是Deep Research Agent的测试基准｡

现有基准测试往往无法反映现实世界多步网络研究的复杂性,谷歌开源新基准DeepSearchQA,是用于评估Agent在复杂､需要多步查询信息等任务上｡

DeepSearchQA有900个手工设计的“因果链”任务,涵盖17个领域,每一步都依赖于事先分析｡与传统的基于事实的测试不同,DeepSearchQA衡量的是全面性,要求Agent生成详尽的答案集｡这不仅评估研究的准确性,也包括检索的记忆能力｡

DeepSearchQA还可以作为衡量“思考时长”效率的工具｡谷歌在内部评估中发现,当允许Agent执行更多搜索与推理步骤时,其性能会获得显著提升｡

03\.

交互API:集成专为

Agent应用开发设计的接口

交互API原生集成了一套专属接口,该接口专为Agent应用开发场景设计,可高效处理交错式消息､思维链､工具调用及其状态信息的复杂上下文管理工作｡除Gemini模型套件外,交互API还提供其首个内置Agent Gemini Deep Research Agent｡

下一步,谷歌将扩展其内置Agent,并提供构建和引入其他Agent的功能,这将使开发者能够通过一个API连接Gemini模型､谷歌内置Agent和开发者的定制Agent｡

交互API提供了一个单一的RESTful端点,用于与模型和Agent交互｡

通过指定模型参数与模型交互:

通过指定Agent参数与Agent互动,目前支持deep-research-pro-preview-12-2025:

交互API通过现代Agent应用所需的功能扩展了生成内容的核心功能,包括:

可选的服务器端状态:能够将历史管理卸载到服务器｡这简化了开发者的客户端代码,减少了上下文管理错误,并通过增加缓存命中率可能降低成本｡

可解释和可组合的数据模型:一个为复杂的Agent历史设计的干净图式｡开发者可以对交错的信息､思维､工具及其结果进行调试､流式分析和推理｡

背景执行:能够将长期运行的推理环路卸载到服务器,而无需维护客户端连接｡

远程MCP工具支持:模型可以直接调用模型上下文协议(MCP)服务器作为工具｡

04\.

结语:Gemini生态再扩容

谷歌简化Agent开发模式

目前,Deep Research Agent已经在金融､科学研究等诸多领域有所应用｡此次谷歌不仅更新了这一Agent,还发布了交互API,以简化与Gemini模型和Agent的交互流程,构建更易用的开发生态｡

谷歌博客提到,其未来的更新还将聚焦于更丰富的输出,如原生生成图表以支持可视化分析报告,以及通过模型上下文协议(MCP)支持扩展连接性,更轻松地访问自定义数据源,并努力将Gemini Deep Research引入企业用的Vertex AI｡

(本文系网易新闻•网易号特色内容激励计划签约账号【智东西】原创内容,未经账号授权,禁止随意转载｡)

原标题:《谷歌深夜重磅开源!深度研究Agent拿下SOTA,比GPT-5 pro便宜90%》

特别声明

本文为澎湃号作者或机构在澎湃新闻上传并发布,仅代表该作者或机构观点,不代表澎湃新闻的观点或立场,澎湃新闻仅提供信息发布平台｡申请澎湃号请用电脑访问http://renzheng.thepaper.cn｡

Google @Google 

Today, we're bringing our leading deep research experiences to developers with Gemini Deep Research agent so they can embed Google's most advanced autonomous research capabilities directly into their own applications for the first time.

Gemini Deep Research Agent

Alt

Gemini 3 Pro

1:35 AM·Dec 12,2025·34.4KViews

Extreme excited to release the Gemini Deep Research Agent!

It is SoTA with 46.4% on the full HLE set and on DeepSearchQA, a new benchmark we are releasing, and on par with GPT-5 pro on BrowseComp, at an order of magnitude cheaper costs.

非常激动地发布双子座深度研究特工!

它是SoTA,在完整HLE测试和我们即将发布的新基准DeepSearchQA上达到46.4%,与BrowseComp上的GPT-5 Pro相当,价格便宜了一个数量级｡

## Gemini Deep Research Agent

All results utilize web search. Humanity's Last Exam (evaluated on the full benchmark set) and BrowseComp were evaluated by Google DeepMind using publicly available model APIs. DeepSearchQA was evaluated independently by Kaggle, the host of this benchmark release.

1:22 AM · Dec 12, 2025 · **502** Views

Google just handed developers a digital Sherlock Holmes; now every app can investigate like it's writing a dissertation while you sip your coffee.

谷歌深夜重磅开源!深度研究Agent拿下SOTA,比GPT-5 pro便宜90%
All results utilized web search. Humanity's Last Exam (evaluated on the full benchmark set) and BrowseComp were evaluated by Google DeepMind using publicly available model APIs. DeepSearchQA was evaluated independently by Kaggle, the host of this benchmark release.

# Inference Time Scaling (pass@n)

Comparing pass@8 vs. pass@1 results demonstrates the value of letting the agent explore multiple parallel trajectories for answer verification. These results were computed on a 200-prompt subset of DeepSearchQA.

from google import genai

client = genai.Client()

interaction = client.interactions.create(
 model="gemini-3-pro-preview",
 input="Who won the last euro?",
 tools=[{"type": "google_search"}],
)

```
from google import genai

client = genai.Client()

interaction = client.interactions.create(
 agent="deep-research-pro-preview-12-2025",
 input="Research the history of Google TPUs.",
 background=True
)
```

**URL:** https://thepaper.cn/newsDetail_forward_32160996

---

*Found 5 results • Provider: 1 • Search performed on 2026-12-30*