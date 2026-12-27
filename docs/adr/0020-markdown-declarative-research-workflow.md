# ADR-0020：使用 Markdown 声明 Deep Research 工作流

- 状态：已接受
- 日期：2026-12-28

## 背景

原有 `.skills/deep-research/SKILL.md` 同时承载端到端流程、双钻石研究方法、模型分层、Gate 审核标准、来源索引规范和报告写作规则，导致主入口过长，并与独立专项 Skill、`AGENTS.md` 及其他文档重复。

`saga/common-agent-lib/packages/markdown-workflow` 已验证一种轻量 Markdown 表达方式：使用 `@flow`、`@task`、`@review`、`@end` 和 `outcome -> target` 描述任务与路由。该表达方式可读、易于 Git review，也不要求将研究方法转成大型配置。

## 决策

1. `.skills/deep-research/SKILL.md` 使用上述 Markdown Workflow 约定声明主研究流程、任务节点、人工决策点和状态路由。
2. 主 Skill 只保留流程编排、阶段目标、完成条件、专项 Skill 加载和 Gate 调用边界。
3. 双钻石/创新探索、模型分层、共享上下文/来源索引约定分别放入 `.skills/deep-research/references/`，按任务需要加载。
4. Gate 审核标准、来源证据方法、报告综合方法分别由现有 `research-gate`、`source-evidence-review` 和 `synthesis` Skill 作为唯一方法来源。
5. `AGENTS.md`、README、架构文档和宿主子代理只维护必要的入口、职责边界和引用关系，不复制完整研究方法。
6. 当前 Workflow 是面向 Agent 的声明式 Markdown，不在本仓库解析或执行；宿主 Agent 负责实际运行、状态持久化、工具调用和路由选择。
7. 不引入 `@saga/markdown-workflow` 依赖、Workflow Parser/Runtime、任务数据库、CLI 工作流或第二套编排器。

## 影响

- 主 Skill 变成可快速理解的流程入口，方法细节按需加载，减少无关上下文。
- 各方法有单一事实来源，降低主 Skill、Agent 定义和 README 之间的规则漂移。
- 保留原有完整研究能力：研究设计、发散收敛、证据核验、独立 Gate、Flash/Normal/Power、持续报告和多轮迭代均未废弃，只是移至职责更清楚的文件。
- Markdown Workflow 不等同于可直接运行的程序；若未来需要机器解析、状态校验或自动执行，必须另行评估并提出独立 ADR。
