> ## Documentation Index
> Official Doubao Work help documentation: https://www.doubao.com/work/docs/llms.txt
> When additional context or related topics are needed, use this index to find and read relevant Markdown pages.

管理员快速认识安全合规功能
## 一、简介
内测信息：包含部分内测功能。
谁能操作：超级管理员或拥有对应功能权限的管理员。
企业可使用账号安全、访问安全、成员权限、数据保护、终端安全、日志审计等多方面的安全管理能力，完善企业安全制度规范，建立起和组织成员间的信任关系。
## 二、说明
### 账号安全
企业可通过多种方式来保证企业成员的账号安全。例如，SSO 登录、两步验证和管理登录密码等功能，实现了更安全、便捷、符合用户习惯的登录方式。
### 访问安全
企业可基于人员、网络、设备等条件，持续验证用户的访问请求。例如，通过配置访问策略 （内测中），企业可以限定成员只能在受限的安全设备（例如公司设备、申报的个人设备）或安全网络（例如企业 IP 出口）中访问企业账号，从而有效减少信息泄露。通过配置文件策略（内测中），企业可以限制成员在非公司环境无法下载企业的知识库，文档等资源。
![](https://p1-hera.feishucdn.com/tos-cn-i-jbbdkfciu3/6a498fb035404b588b11268eb74d88fe~tplv-jbbdkfciu3-image:0:0.image)
### 成员权限
企业管理后台提供灵活的权限管控手段，帮助管理员赋予组织成员最小必要权限。
例如，管理员可以通过配置组织架构可见范围和沟通协作权限，提升组织内部信息的安全性；也可以通过文件操作权限，限制成员对文档文件的操作，避免员工因权限过大造成的信息泄露。
![](https://p1-hera.feishucdn.com/tos-cn-i-jbbdkfciu3/75b735c03abb4fa1852166537fec8ee6~tplv-jbbdkfciu3-image:0:0.image)
### 终端安全
移动办公的普及引入了个人设备泄露办公信息的安全风险。企业管理后台提供了轻量级的终端管理能力，保障办公效率的同时，防止信息泄露。例如，管理员可以开启截屏录屏保护，限制成员对客户端内的内容进行截屏和录屏；开启粘贴保护，限制成员只能在客户端内复制、粘贴内容，不能将内容发送到企业外部。
![](https://p1-hera.feishucdn.com/tos-cn-i-jbbdkfciu3/3f25e394426e4b65a9a57065c79eac17~tplv-jbbdkfciu3-image:0:0.image)
### 数据安全
企业管理后台为企业数据提供多维度保护能力。
- DLP 自研检测引擎和DLP 集成天空卫士检测引擎：管理员可以通过配置 DLP（数据防泄漏） 策略，从而对敏感信息泄露的场景进行识别，并进行相应的处理。
- 水印：开启水印功能后，企业成员的客户端、云空间等页面，以及管理后台中会出现水印，预防成员通过截屏、拍照泄露信息。
![](https://p1-hera.feishucdn.com/tos-cn-i-jbbdkfciu3/8369d23e12a54d71a45275f8cc9ea466~tplv-jbbdkfciu3-image:0:0.image)
- 密级标签：管理员可以根据企业数据分级标准，创建密级标签并定义对应保护设置，建立企业标签体系，帮助企业更好地对信息安全风险进行管控。
![](https://p1-hera.feishucdn.com/tos-cn-i-jbbdkfciu3/b6a2a8dbb48344739db99088675be9a8~tplv-jbbdkfciu3-image:0:0.image)
### 审计
企业管理后台提供了完善的日志信息和灵活的告警策略配置能力，包括管理员操作日志、OpenAPI 调用日志，以及成员行为日志，帮助企业定位和追溯风险行为。
- 管理员日志：查询、导出管理员在管理后台的操作行为，便于企业追溯。
- OpenAPI 日志：支持企业通过开放能力开发自己需要的应用。OpenAPI 日志记录应用调用 OpenAPI 的操作
- 成员行为审计：管理员可查询企业成员的特定操作行为，便于事后审计以及事中告警。
![](https://p1-hera.feishucdn.com/tos-cn-i-jbbdkfciu3/a3e1748494fa49e5a9462cc5c7b11b39~tplv-jbbdkfciu3-image:0:0.image)