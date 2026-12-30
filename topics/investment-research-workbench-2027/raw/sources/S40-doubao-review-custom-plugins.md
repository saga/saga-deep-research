> ## Documentation Index
> Official Doubao Work help documentation: https://www.doubao.com/work/docs/llms.txt
> When additional context or related topics are needed, use this index to find and read relevant Markdown pages.

管理员审核企业自建插件
## 一、功能简介
内测信息：功能内测中。
谁能操作：超级管理员或拥有“豆包工作中审核申请权限”的管理员。
企业自建插件是由企业内部人员或者企业授权的开发人员进行开发，并申请在企业内豆包工作中上线的插件。发布时，开发者可以自主配置插件能力及可用范围，并提交企业管理员审核。同时，企业管理员可以为可信开发者或低风险使用范围设置免审，减少重复审核，提升审核效率。
企业自建插件审核机制有助于企业管理员及时掌握企业内插件的发布与更新情况，统筹管理企业资源，降低敏感数据泄露风险，保障企业数据安全。
注：企业自建插件审核通过后，插件可见范围内的成员可以在豆包工作插件的“企业提供”列查看可用的插件。
## 二、操作流程
进入[企业管理后台](http://admin.doubao.com/index)，点击 产品设置 > 豆包工作 > 审核列表，进入审核页面。管理员可按需配置免审规则；对于不符合免审规则的插件发布申请，可在管理后台进行审核。
![](https://p1-hera.feishucdn.com/tos-cn-i-jbbdkfciu3/a366e40cb6b34a6096b8375641c61524~tplv-jbbdkfciu3-image:0:0.image)
### 配置免审规则
1. 进入 插件审核 页面，点击 设置免审规则。
![](https://p1-hera.feishucdn.com/tos-cn-i-jbbdkfciu3/20caf9b71d4e4a6ea8b64dd9196bcbed~tplv-jbbdkfciu3-image:0:0.image)
2. 在弹窗中点击 + 创建规则，即可设置规则的名称、开发者和插件可用范围，完成后点击 确认。当插件的开发者和可用范围均在免审规则范围内时，插件的发布和后续变更均免审，开发者会收到审批通过和发布成功通知；否则需要审核。
![](https://p1-hera.feishucdn.com/tos-cn-i-jbbdkfciu3/3da698ca321a42428ce2895c5f94520a~tplv-jbbdkfciu3-image:0:0.image)![](https://p1-hera.feishucdn.com/tos-cn-i-jbbdkfciu3/0545b5a754fb4ea6b2d093cd3809cb0e~tplv-jbbdkfciu3-image:0:0.image)
注：
系统提供了一条默认规则，仅插件开发者可用的插件无需管理员审核。
管理员最多可以配置 10 条免审规则。
选择开发者和可用范围时，管理员只能选择其管理范围内的成员、部门和用户组。
3. （可选）如有需要，可以在免审规则弹窗中编辑或删除已有免审规则。
### 在管理后台审核插件
1. 开发者提交发布申请后，管理员会在飞书中收到审核通知。点击通知卡片上的 查看详情，即可进入[企业管理后台](http://admin.doubao.com/index)。
注：如果企业已配置豆包工作审核申请管理员，审核通知会优先发送给对应管理员；如果未配置，则发送给企业超级管理员。
![](https://p1-hera.feishucdn.com/tos-cn-i-jbbdkfciu3/1e566d5fc2d844f9af55ee0467031eef~tplv-jbbdkfciu3-image:0:0.image)
2. 进入 插件审核 页面，找到待审插件，直接点击待审核插件右侧的 ··· 图标，选择 通过 或 拒绝。如需查看插件的详细信息，可以点击 审核，进入插件详情页。
![](https://p1-hera.feishucdn.com/tos-cn-i-jbbdkfciu3/788c0afd00a64c0c98529cb7ecaa7b0f~tplv-jbbdkfciu3-image:0:0.image)
3. 在插件详情页，你可以查看插件的可用范围、插件包含的能力等信息。如无疑问，可以点击 通过；如插件不符合企业要求，点击 拒绝，并填写拒绝原因。
注：
插件审核通过后，会自动进入发布流程，开发者会收到审批通过和发布成功通知。
插件审核被拒绝后，开发者会收到审批未通过通知。
![](https://p1-hera.feishucdn.com/tos-cn-i-jbbdkfciu3/c34c124580c343bfa2dda0b808b11936~tplv-jbbdkfciu3-image:0:0.image)