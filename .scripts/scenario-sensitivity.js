#!/usr/bin/env node
const fs = require("node:fs");
const path = require("node:path");

function fail(message) {
  const error = new Error(message);
  error.name = "ScenarioConfigError";
  throw error;
}

function validateConfig(config) {
  if (!config || !Array.isArray(config.criteria) || config.criteria.length < 2) fail("config.criteria 必须至少包含两个评分维度。");
  if (!config.alternatives || typeof config.alternatives !== "object") fail("config.alternatives 必须是方案名到基准分向量的映射。");
  const criterionCount = config.criteria.length;
  const alternativeNames = Object.keys(config.alternatives);
  if (alternativeNames.length < 2) fail("至少需要两个对比方案。");
  for (const name of alternativeNames) {
    const scores = config.alternatives[name];
    if (!Array.isArray(scores) || scores.length !== criterionCount) fail("方案 " + name + " 的基准分数量必须与评分维度一致。");
    if (scores.some(value => typeof value !== "number" || !Number.isFinite(value) || value < 1 || value > 5)) fail("方案 " + name + " 的评分必须是 1–5 之间的有限数字。");
  }
  if (!Array.isArray(config.scenarios) || !config.scenarios.length) fail("config.scenarios 必须包含至少一个权重情景。");
  for (const scenario of config.scenarios) {
    if (!scenario || typeof scenario.name !== "string" || !scenario.name.trim()) fail("每个情景都必须有 name。");
    if (scenario.alternatives || scenario.scores) fail("情景中不能覆盖方案分数；所有情景必须复用 config.alternatives 的基准分向量。");
    const weights = scenario.weights;
    if (!Array.isArray(weights) || weights.length !== criterionCount) fail("情景 " + scenario.name + " 的权重数量必须与评分维度一致。");
    if (weights.some(value => typeof value !== "number" || !Number.isFinite(value) || value < 0 || value > 1)) fail("情景 " + scenario.name + " 的权重必须在 0–1 之间。");
    const total = weights.reduce((sum, value) => sum + value, 0);
    if (Math.abs(total - 1) > 1e-6) fail("情景 " + scenario.name + " 的权重合计为 " + total + "，必须等于 1。");
  }
  if (config.sensitivity) {
    const sensitivity = config.sensitivity;
    if (!alternativeNames.includes(sensitivity.alternative_a) || !alternativeNames.includes(sensitivity.alternative_b) || sensitivity.alternative_a === sensitivity.alternative_b) fail("sensitivity 必须引用两个不同的已定义方案。");
    if (!config.criteria.includes(sensitivity.vary_criterion)) fail("sensitivity.vary_criterion 必须引用一个已定义维度。");
    const remaining = criterionCount - 1;
    if (!Array.isArray(sensitivity.other_weights) || sensitivity.other_weights.length !== remaining) fail("sensitivity.other_weights 必须提供除变化维度外其他维度的权重。");
    if (sensitivity.other_weights.some(value => typeof value !== "number" || !Number.isFinite(value) || value < 0 || value > 1)) fail("sensitivity.other_weights 必须是 0–1 之间的有限数字。");
    if (Math.abs(sensitivity.other_weights.reduce((sum, value) => sum + value, 0) - 1) > 1e-6) fail("sensitivity.other_weights 的合计必须为 1。");
  }
  return { criterionCount, alternativeNames };
}

function weightedScore(scores, weights) {
  return scores.reduce((total, score, index) => total + score * weights[index], 0);
}

function analyze(config) {
  const { criterionCount, alternativeNames } = validateConfig(config);
  const scenarioResults = config.scenarios.map(scenario => {
    const scores = alternativeNames.map(name => ({ name, score: weightedScore(config.alternatives[name], scenario.weights) }));
    scores.sort((a, b) => b.score - a.score);
    return {
      name: scenario.name,
      weights: scenario.weights,
      scores: scores.map(item => ({ name: item.name, score: Number(item.score.toFixed(1)) })),
      winner: scores[0].name,
      margin: Number((scores[0].score - scores[1].score).toFixed(1))
    };
  });
  let sensitivity = null;
  if (config.sensitivity) {
    const item = config.sensitivity;
    const criterionIndex = config.criteria.indexOf(item.vary_criterion);
    const a = config.alternatives[item.alternative_a], b = config.alternatives[item.alternative_b];
    const otherDifferences = [];
    for (let index = 0, otherIndex = 0; index < criterionCount; index += 1) {
      if (index === criterionIndex) continue;
      otherDifferences.push((a[index] - b[index]) * item.other_weights[otherIndex++]);
    }
    const differenceOutside = otherDifferences.reduce((sum, value) => sum + value, 0);
    const differenceInside = a[criterionIndex] - b[criterionIndex];
    const denominator = differenceInside - differenceOutside;
    const threshold = Math.abs(denominator) < 1e-12 ? null : -differenceOutside / denominator;
    sensitivity = {
      alternative_a: item.alternative_a,
      alternative_b: item.alternative_b,
      vary_criterion: item.vary_criterion,
      other_weights: item.other_weights,
      tie_weight: threshold !== null && threshold >= 0 && threshold <= 1 ? Number(threshold.toFixed(3)) : null,
      interpretation: threshold === null ? "在此变化维度上不存在唯一临界点。" : threshold < 0 || threshold > 1 ? "在 0–1 的权重范围内不会打平。" : "当该维度权重达到 tie_weight 时，两方案加权分相同。"
    };
  }
  return { criteria: config.criteria, alternatives: config.alternatives, scenarios: scenarioResults, sensitivity };
}

function main() {
  const args = process.argv.slice(2);
  if (!args.length || args.includes("--help") || args.includes("-h")) {
    process.stdout.write("用法：node .scripts/scenario-sensitivity.js <config.json>\n输入固定基准分、多个权重情景和可选的单维度连续敏感性设置。\n");
    if (!args.length) process.exitCode = 2;
    return;
  }
  if (args.length !== 1) fail("只接受一个 JSON 配置文件路径。");
  const configPath = path.resolve(args[0]);
  const config = JSON.parse(fs.readFileSync(configPath, "utf8"));
  process.stdout.write(JSON.stringify(analyze(config), null, 2) + "\n");
}

if (require.main === module) {
  try { main(); }
  catch (error) {
    process.stderr.write("情景计算失败：" + error.message + "\n");
    process.exitCode = 1;
  }
}

module.exports = { validateConfig, weightedScore, analyze };
