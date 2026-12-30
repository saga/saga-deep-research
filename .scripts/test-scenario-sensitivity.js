const test = require("node:test");
const assert = require("node:assert/strict");
const { analyze, validateConfig } = require("./scenario-sensitivity");

function fixture() {
  return {
    criteria: ["数据控制", "工作流匹配", "入口易用"],
    alternatives: { A: [5, 4, 2], B: [3, 3, 5] },
    scenarios: [
      { name: "控制优先", weights: [0.6, 0.3, 0.1] },
      { name: "入口优先", weights: [0.1, 0.2, 0.7] }
    ],
    sensitivity: { alternative_a: "A", alternative_b: "B", vary_criterion: "入口易用", other_weights: [0.7, 0.3] }
  };
}

test("固定基准分比较多个权重情景并计算单维度临界权重", () => {
  const result = analyze(fixture());
  assert.equal(result.scenarios.length, 2);
  assert.equal(result.scenarios[0].winner, "A");
  assert.equal(result.scenarios[1].winner, "B");
  assert.equal(result.sensitivity.tie_weight, 0.361702);
});

test("拒绝权重和不为 1 的情景", () => {
  const config = fixture();
  config.scenarios[0].weights = [0.6, 0.3, 0.2];
  assert.throws(() => validateConfig(config), /必须等于 1/);
});

test("拒绝在单个情景内覆盖基准分", () => {
  const config = fixture();
  config.scenarios[1].alternatives = { A: [5, 4, 1], B: [3, 3, 5] };
  assert.throws(() => validateConfig(config), /不能覆盖方案分数/);
});

test("拒绝维度数量不一致的评分向量", () => {
  const config = fixture();
  config.alternatives.B = [3, 3];
  assert.throws(() => validateConfig(config), /基准分数量/);
});
