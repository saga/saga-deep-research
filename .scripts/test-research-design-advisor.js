"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const {
  RESEARCH_DESIGN_SCHEMA,
  runResearchDesignAdvisor,
} = require("./research-design-advisor");
const {
  prepareResearchDesignAdvisorForRun,
  validateResearchDesignAdvisorReview,
} = require("./research-design-advisor-runner");
const { resolveAdvisorConfiguration } = require("./smart-runtime");

const rootEnv = {
  SMART_FUNC_ENABLED: "true",
  RESEARCH_ADVISOR_ENABLED: "true",
  RESEARCH_ADVISOR_PROVIDER: "workbuddy",
  RESEARCH_ADVISOR_WORKER_PROVIDER: "anthropic",
  RESEARCH_ADVISOR_WORKER_MODEL: "claude-sonnet-5.6",
  RESEARCH_ADVISOR_TIER: "power",
  RESEARCH_ADVISOR_EFFORT: "high",
  WORKBUDDY_POWER_MODEL: "",
};

function result() {
  return {
    recommendation: "revise",
    executiveSummary: "核心问题清楚，但当前方向遗漏竞争性解释且部分方向重复。",
    problemFraming: {
      coreQuestion: "哪些因素决定方案是否适合目标场景？",
      decisionUse: "用于筛选可行方案并安排验证顺序。",
      scopeBoundaries: ["仅评估公开可验证的方案能力", "不推断未公开的内部指标"],
    },
    directions: [
      {
        name: "核心机制与能力",
        researchQuestion: "方案通过哪些机制实现核心能力？",
        rationale: "直接回答主要问题。",
        distinctiveness: "关注内部机制而非市场表现。",
        evidenceStrategy: "优先使用官方文档、技术论文和可复现案例。",
        feasibility: "公开资料足以支持初步比较。",
        risks: ["厂商资料可能选择性披露"],
        priority: "core",
      },
      {
        name: "失败与边界",
        researchQuestion: "方案在哪些条件下失效？",
        rationale: "避免只研究成功案例。",
        distinctiveness: "聚焦失效条件。",
        evidenceStrategy: "寻找事故复盘、issue 和反例。",
        feasibility: "需要跨来源检索。",
        risks: ["失败案例存在发表偏差"],
        priority: "supporting",
      },
    ],
    convergence: {
      overlapToRemove: ["将功能清单与机制分析合并，避免重复"],
      successCriteria: ["每个核心结论都有可追溯证据", "至少分析一类失败条件"],
      stopConditions: ["新增资料不再改变核心判断", "关键证据缺口已明确披露"],
    },
    findings: [{
      severity: "high",
      location: "research-plan.md §2",
      issue: "当前计划缺少失败案例和替代解释。",
      evidence: ["计划方向表仅列成功能力"],
      impact: "研究可能出现确认偏误。",
      recommendation: "增加独立的失败条件与反面证据方向。",
    }],
    assumptions: ["公开资料覆盖度足以支持第一轮探索"],
    unresolvedQuestions: ["目标用户是否有特定地域限制？"],
  };
}

async function fixture() {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "research-design-advisor-"));
  const runRoot = path.join(root, "runs", "test");
  await fs.mkdir(runRoot, { recursive: true });
  await fs.writeFile(path.join(root, "context.json"), JSON.stringify({
    context_id: "test",
    topic: { title: "测试研究", question: "研究问题" },
    scope: { include: ["公开资料"], exclude: ["非公开信息"] },
    execution: {
      active_run_id: "test",
      data_policy: "public-research-material",
      runs: [{ run_id: "test", outputs: [] }],
      gate_reviews: [],
    },
  }, null, 2));
  await fs.writeFile(path.join(runRoot, "run.json"), JSON.stringify({
    run_id: "test",
    status: "in_progress",
    lifecycle_contract: "2.1.0",
    execution: { data_policy: "public-research-material" },
    outputs: [],
  }, null, 2));
  await fs.writeFile(path.join(runRoot, "research-plan.md"), "# 研究计划\n\n## 核心问题\n测试研究。\n\n## 方向\n只关注成功能力。\n");
  await fs.writeFile(path.join(runRoot, "execution-events.jsonl"), "");
  await fs.writeFile(path.join(runRoot, "research-journal.md"), "");
  return root;
}

test("Research Advisor 使用与 Creator 不同的 Power 模型，返回结构化发散与收敛建议", async () => {
  const root = await fixture();
  let calls = 0;
  const record = await runResearchDesignAdvisor({
    workdir: root,
    planFile: "runs/test/research-plan.md",
    contextFile: "context.json",
    outputFile: "runs/test/research-design-advisor-review.json",
    runtimeProfile: "runs/test/smart-function-preflight.json",
    dataPolicy: "public-research-material",
    env: rootEnv,
    smartFuncImpl: async request => {
      calls += 1;
      assert.equal(request.provider, "workbuddy");
      assert.equal(request.model, "minimax-m4");
      assert.equal(request.tier, "power");
      assert.equal(request.effort, "high");
      assert.match(request.systemPrompt, /先发散再收敛/);
      assert.deepEqual(request.schema, RESEARCH_DESIGN_SCHEMA);
      return result();
    },
  });
  assert.equal(calls, 1);
  assert.equal(record.status, "completed");
  assert.equal(record.advisor_tier, "power");
  assert.equal(record.result.directions.length, 2);
  const events = (await fs.readFile(path.join(root, "runs/test/execution-events.jsonl"), "utf8"))
    .trim().split(/\r?\n/).map(JSON.parse);
  assert.ok(events.some(item => item.event_type === "model_call"
    && item.task_type === "research-design-advisor" && item.status === "completed"));
});

test("plan checkpoint 调度器持久化 Advisor review、findings disposition 和 run 输出清单", async () => {
  const root = await fixture();
  const response = await prepareResearchDesignAdvisorForRun({
    workdir: root,
    runId: "test",
    env: rootEnv,
    smartFuncImpl: async request => {
      assert.equal(request.provider, "workbuddy");
      assert.equal(request.tier, "power");
      return result();
    },
  });
  assert.equal(response.status, "completed");
  assert.equal(response.findings_count, 1);
  assert.equal(response.disposition_output, "runs/test/research-design-advisor-disposition.json");
  const run = JSON.parse(await fs.readFile(path.join(root, "runs/test/run.json"), "utf8"));
  assert.ok(run.outputs.some(item => item.type === "research-design-advisor-review"));
  assert.ok(run.outputs.some(item => item.type === "research-design-advisor-disposition"));
  const review = JSON.parse(await fs.readFile(path.join(root, response.output), "utf8"));
  const dispositionPath = path.join(root, response.disposition_output);
  const disposition = JSON.parse(await fs.readFile(dispositionPath, "utf8"));
  disposition.reviewer = "creator";
  disposition.reviewed_at = new Date(Date.now() + 1000).toISOString();
  disposition.dispositions[0].decision = "accepted";
  disposition.dispositions[0].reason = "已补充失败案例方向并写入计划。";
  await fs.writeFile(dispositionPath, JSON.stringify(disposition, null, 2) + "\n");
  const contextFile = path.join(root, "context.json");
  const context = JSON.parse(await fs.readFile(contextFile, "utf8"));
  const gateAt = new Date(Date.now() + 3000).toISOString();
  context.execution.gate_reviews = [
    { gate: "Gate 0", run_id: "test", decision: "PASS", reviewed_at: gateAt },
    { gate: "Gate 1", run_id: "test", decision: "PASS", reviewed_at: gateAt },
  ];
  await fs.writeFile(contextFile, JSON.stringify(context, null, 2));
  const updatedRun = JSON.parse(await fs.readFile(path.join(root, "runs/test/run.json"), "utf8"));
  const errors = validateResearchDesignAdvisorReview({
    topicDir: root,
    runRoot: path.join(root, "runs/test"),
    run: updatedRun,
    context,
  });
  assert.deepEqual(errors, []);
  assert.equal(Date.parse(disposition.reviewed_at) > Date.parse(review.completed_at), true);
});

test("研究范围和约束变化会使相同计划文本的 Advisor 缓存失效", async () => {
  const root = await fixture();
  let calls = 0;
  const first = await prepareResearchDesignAdvisorForRun({
    workdir: root, runId: "test", env: rootEnv,
    smartFuncImpl: async () => { calls += 1; return result(); },
  });
  assert.equal(first.status, "completed");
  const contextFile = path.join(root, "context.json");
  const context = JSON.parse(await fs.readFile(contextFile, "utf8"));
  context.scope.include.push("明确的技术边界");
  await fs.writeFile(contextFile, JSON.stringify(context, null, 2));
  const second = await prepareResearchDesignAdvisorForRun({
    workdir: root, runId: "test", env: rootEnv,
    smartFuncImpl: async () => { calls += 1; return result(); },
  });
  assert.equal(second.status, "completed");
  assert.equal(second.reused, false);
  assert.equal(calls, 2);
});

test("local-only 或未配置数据策略时 Advisor 只写入 skipped 记录，不调用模型", async () => {
  const root = await fixture();
  let called = false;
  const local = await runResearchDesignAdvisor({
    workdir: root,
    planFile: "runs/test/research-plan.md",
    contextFile: "context.json",
    outputFile: "runs/test/local-review.json",
    dataPolicy: "local-only",
    env: rootEnv,
    smartFuncImpl: async () => { called = true; return result(); },
  });
  assert.equal(local.status, "skipped");
  const missing = await runResearchDesignAdvisor({
    workdir: root,
    planFile: "runs/test/research-plan.md",
    contextFile: "context.json",
    outputFile: "runs/test/missing-policy-review.json",
    dataPolicy: null,
    env: rootEnv,
    smartFuncImpl: async () => { called = true; return result(); },
  });
  assert.equal(missing.status, "skipped");
  assert.match(missing.reason, /未明确指定 Advisor 数据策略/);
  assert.equal(called, false);
});

test("模型请求真实失败时 required Advisor 记录 blocked 和 model_call 事件", async () => {
  const root = await fixture();
  const record = await runResearchDesignAdvisor({
    workdir: root,
    planFile: "runs/test/research-plan.md",
    contextFile: "context.json",
    outputFile: "runs/test/required-failed-review.json",
    dataPolicy: "public-research-material",
    executionPolicy: "required",
    env: rootEnv,
    smartFuncImpl: async () => { throw new Error("Power 模型超时"); },
  });
  assert.equal(record.status, "blocked");
  assert.equal(record.model_call_attempted, true);
  const events = (await fs.readFile(path.join(root, "runs/test/execution-events.jsonl"), "utf8"))
    .trim().split(/\r?\n/).map(JSON.parse);
  assert.ok(events.some(item => item.event_type === "model_call"
    && item.task_type === "research-design-advisor"
    && item.status === "blocked"
    && item.model_call_attempted === true));
});

test("Advisor findings 必须有可定位证据", () => {
  const invalid = result();
  invalid.findings[0].evidence = [];
  assert.throws(() => RESEARCH_DESIGN_SCHEMA.parse(invalid));
});

test("计划变更后的 Advisor Power 调用受每轮预算上限约束", async () => {
  const root = await fixture();
  const env = { ...rootEnv, RESEARCH_ADVISOR_MAX_CALLS_PER_RUN: "2" };
  let calls = 0;
  const first = await prepareResearchDesignAdvisorForRun({
    workdir: root, runId: "test", env,
    smartFuncImpl: async () => { calls += 1; return result(); },
  });
  assert.equal(first.status, "completed");
  await fs.appendFile(path.join(root, "runs/test/execution-events.jsonl"), JSON.stringify({
    event_type: "model_call",
    task_type: "research-design-advisor",
    status: "completed",
    model_call_attempted: true,
  }) + "\n");
  await fs.appendFile(path.join(root, "runs/test/research-plan.md"), "\\n## 新方向\\n新增一个范围。\\n");
  const second = await prepareResearchDesignAdvisorForRun({
    workdir: root, runId: "test", env,
    smartFuncImpl: async () => { calls += 1; return result(); },
  });
  assert.equal(second.status, "skipped");
  assert.match(second.reason, /达到调用上限/);
  assert.equal(calls, 1);
  assert.deepEqual(second.record.advisor_call_budget, { maximum: 2, usedBeforeCall: 2 });
});

test("通用 Advisor 路由支持专属配置并校验 Worker/Advisor 不能是同一模型", () => {
  const config = resolveAdvisorConfiguration("RESEARCH_ADVISOR", rootEnv, null);
  assert.equal(config.available, true);
  assert.equal(config.advisor_model, undefined);
  assert.equal(config.advisorModel, "minimax-m4");
  const same = resolveAdvisorConfiguration("RESEARCH_ADVISOR", {
    ...rootEnv,
    RESEARCH_ADVISOR_WORKER_PROVIDER: "workbuddy",
    RESEARCH_ADVISOR_WORKER_MODEL: "minimax-m4",
  }, null);
  assert.equal(same.available, false);
  assert.match(same.reason, /不能使用同一模型标识/);
  const aliasSame = resolveAdvisorConfiguration("RESEARCH_ADVISOR", {
    ...rootEnv,
    RESEARCH_ADVISOR_WORKER_PROVIDER: "codebuddy",
    RESEARCH_ADVISOR_WORKER_MODEL: "minimax-m4",
  }, null);
  assert.equal(aliasSame.available, false);
  assert.match(aliasSame.reason, /不能使用同一模型标识/);
  const sameModelDifferentProvider = resolveAdvisorConfiguration("RESEARCH_ADVISOR", {
    ...rootEnv,
    RESEARCH_ADVISOR_WORKER_PROVIDER: "anthropic",
    RESEARCH_ADVISOR_WORKER_MODEL: "minimax-m4",
  }, null);
  assert.equal(sameModelDifferentProvider.available, false);
  assert.match(sameModelDifferentProvider.reason, /不能使用同一模型标识/);
  const invalid = resolveAdvisorConfiguration("RESEARCH_ADVISOR", {
    ...rootEnv,
    RESEARCH_ADVISOR_WORKER_PROVIDER: "auto",
  }, null);
  assert.equal(invalid.available, false);
  assert.match(invalid.reason, /有效的具体供应商/);
});

test("Research Advisor 能归一化单元素数组包装，但仍按完整 Schema 校验", async () => {
  const { parseAdvisorResult } = require("./research-design-advisor");
  assert.deepEqual(parseAdvisorResult(RESEARCH_DESIGN_SCHEMA, [result()]), result());
  assert.throws(() => parseAdvisorResult(RESEARCH_DESIGN_SCHEMA, [result().findings[0]]));
});

test("失败 Advisor 尝试按输入 SHA 缓存，旧成功审阅和处置进入历史目录", async () => {
  const root = await fixture();
  let calls = 0;
  const first = await prepareResearchDesignAdvisorForRun({
    workdir: root, runId: "test", env: rootEnv,
    smartFuncImpl: async () => { calls += 1; return result(); },
  });
  assert.equal(first.status, "completed");
  await fs.appendFile(path.join(root, "runs/test/research-plan.md"), "\n## 新方向\n计划版本二。\n");
  const second = await prepareResearchDesignAdvisorForRun({
    workdir: root, runId: "test", env: rootEnv,
    smartFuncImpl: async () => { calls += 1; throw new Error("模拟模型超时"); },
  });
  assert.equal(second.status, "failed");
  const third = await prepareResearchDesignAdvisorForRun({
    workdir: root, runId: "test", env: rootEnv,
    smartFuncImpl: async () => { calls += 1; return result(); },
  });
  assert.equal(third.status, "failed");
  assert.equal(third.reused, true);
  assert.equal(calls, 2);
  const historyDir = path.join(root, "runs/test/advisor-history");
  const history = await fs.readdir(historyDir);
  const reviewName = history.find(name => name.startsWith("research-design-advisor-review-"));
  assert.ok(reviewName);
  assert.ok(history.some(name => name.startsWith("research-design-advisor-disposition-")));
  const preservedReview = JSON.parse(await fs.readFile(path.join(historyDir, reviewName), "utf8"));
  assert.equal(preservedReview.status, "completed");
  const current = JSON.parse(await fs.readFile(path.join(root, "runs/test/research-design-advisor-review.json"), "utf8"));
  assert.equal(current.status, "failed");
});
