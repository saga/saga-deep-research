---
title: "RL-Exec: Impact-Aware Reinforcement Learning for Opportunistic Optimal Liquidation, Outperforms TWAP and a Book-Liquidity VWAP on BTC-USD Replays"
author: "Enzo Duflot; Stanislas Robineau"
DOI: "https://doi.org/10.48550/arXiv.2511.07434"
License: "http://creativecommons.org/licenses/by/4.0/"
PTEX.Fullbanner: "This is pdfTeX, Version 3.141592653-2.6-1.40.28 (TeX Live 2025) kpathsea version 6.4.1"
arXivID: "https://arxiv.org/abs/2511.07434v1"
---

---

# RL-Exec: Impact-Aware Reinforcement Learning for Opportunistic {#rl-exec-impact-aware-reinforcement-learning-for-opportunistic}

# Optimal Liquidation, Outperforms TWAP and a Book-Liquidity VWAP {#optimal-liquidation-outperforms-twap-and-a-book-liquidity-vwap}

# on BTC-USD Replays {#on-btc-usd-replays}

Enzo Duflot, Stanislas Robineau

October 2025

weak or mismatched baselines, or (iii) lack per-day statistical

## 1 Abstract {#1-abstract}

testing, making significance claims fragile.

We study opportunistic optimal liquidation over fixed

deadlines on BTC-USD limit-order books (LOB). We

We address these gaps with RL-Exec, an impact-aware present RL-Exec, a PPO agent trained on historical replays

RL framework for sell-only liquidation on BTC-USD LOBs. augmented with endogenous transient impact (resilience),

The environment replays historical books while injecting partial fills, maker/taker fees and latency. The policy observes

transient impact with resilience, partial fills, maker/taker depth-20 LOB features plus microstructure indicators and

fees, and latency so that actions affect execution prices acts under a sell-only inventory constraint to reach a residual

and fills. Policies observe depth-20 features plus standard target.

microstructure indicators and are trained with PPO.

Evaluation follows a time split (train: Jan-2020; test:

Feb-2020) and a per-day protocol: for each test day we run

Evaluation uses a strict time split (Jan → train, Feb 10 independent start times within the day and aggregate to a → test) and a per-day protocol with multiple intra-day single daily score, avoiding pseudo-replication. We compare starts aggregated to a single daily score, enabling paired, the agent to (i) TWAP and (ii) a VWAP-like baseline that one-sided Wilcoxon tests with FDR control and bootstrap allocates using order-book liquidity on the opposite side CIs. Baselines are run on exactly the same timestamps and (top-20 levels), both executed on exactly the same timestamps cost model: TWAP and a VWAP-like, liquidity-weighted and costs as the agent. Statistical inference uses a one-sided schedule (book-based approximation given the replay setting). Wilcoxon signed-rank test on daily RL–baseline differences with Benjamini–Hochberg FDR correction and bootstrap

Contributions. Impact-aware replay for execution.

confidence intervals.

Fast, reproducible LOB environment with endogenous transient impact, partial fills, and exchange frictions; us-

On the Feb-2020 test set, RL-Exec significantly outperable for both RL and baseline schedules on identical windows.

forms both baselines and the gap increases with the execution horizon:

Rigorous per-day inference. Deterministic daily pro-

tocol with multiple starts/day, Wilcoxon signed-rank tests Table 1: Estimated effects by duration with adjusted *p*-values

(one-sided), Benjamini–Hochberg correction, and bootstrap and bootstrap 95% CIs.

confidence intervals.

Duration (s) Effect (bps)

95% CI (bootstrap)

*p*adj

Opportunistic liquidation policy. A PPO agent that

1,800

+2.25 – 2.68

*<* 0<em>.</em>01

positive

3,600

+7.59 – 7.70 ≈ 3–5 × 10<sup>−6</sup>

positive

beats TWAP and the liquidity-weighted VWAP proxy on

7,200

+22.96 – 23.02 ≈ 1 × 10<sup>−8</sup>

positive

out-of-sample days; the advantage grows with horizon (details

in Results).

Code: [github.com/Giafferri/RL-Exec.](https://github.com/Giafferri/RL-Exec)

## 2 Introduction {#2-introduction}

Reproducibility.

Public commands produce perepisode/day CSVs and Markdown summaries.

Execution desks still default to simple schedules

Results cover a single asset (BTC-USD), sell-only liqui- (TWAP/VWAP) because they’re robust and capacity- dation, and one out-of-sample month. The VWAP comparafriendly, yet they ignore microstructure state and typically tor is an order-book-liquidity proxy (not true traded-volume realize negative PnL once spreads and temporary impact VWAP), and the impact process is parametric. Extending to are accounted for. Learning-based approaches promise buys, multi-venue routing, alternative impact calibrations, and opportunistic timing, but many studies (i) evaluate in policy stress-tests under regime shifts are left for follow-up exogenous replays that ignore the agent’s footprint, (ii) use work.

arXiv:2511.07434v1 \[q-fin.ST\] 30 Oct 2025

---

## 3 Related Work {#3-related-work}

## 4 Data and Preprocessing {#4-data-and-preprocessing}

Optimal execution under impact. Classical models frame execution as a cost–risk trade-off with market impact. Almgren & Chriss (2001) provide risk-aware optimal schedules under linear temporary/permanent impact. Resilient LOB models (Obizhaeva & Wang, 2013) and propagator kernels (Gatheral & Schied) formalize transient impact and no-manipulation conditions, aligning with empirical concavity (e.g., square-root). These strands motivate simulators that include both immediate slippage and post-trade resilience—assumptions we adopt in RL-Exec.

We use BTC-USD limit-order-book data at 1 s resolution with 20 levels per side. Training covers January 2020 (31 days) and testing covers February 2020 (28 days). The dataset and preliminary analysis were provided by Jonathan Sadighian (SESAMm), Extending Deep Reinforcement Learning Frameworks in Cryptocurrency Market Making. From the raw event stream we construct 1 s snapshots containing the top-20 bid/ask ladders, compute mid-price and spread, forward-fill missing levels with zero size, and enforce strictly increasing timestamp ns. Each day is stored as a Feather file (data/replay merged/YYYYMMDD.feather) for fast replay.

Industry baselines. TWAP/VWAP remain ubiquitous for

Observations follow the depth20+ind specification: prices

capacity and simplicity but are state-agnostic and typically

are normalized by mid, sizes are expressed in BTC, and

realize negative expected PnL once spreads/impact are

we append a fixed set of microstructure indicators (spread,

counted. More adaptive heuristics include POV (fixed or

imbalance, short-horizon returns/volatility, microprice-style

signal-aware) and Almgren–Chriss schedules calibrated to

terms). The split is strictly temporal (no shuffling). We fit

venue costs and volatility. In our replay setting we compare

VecNormalize on January observations (reward normalization

to TWAP and a VWAP-like liquidity proxy (book-weighted

off), save its statistics, and reload the same transform for all

allocation) executed on exactly the same timestamps and

February evaluations to avoid leakage.

fee/impact model as the agent.

RL for execution. Early work (Nevmyvaka, Feng & Kearns, 2006) showed that order-book features (spread, imbalance, short-horizon markout) enable RL to beat static schedules on historical equities. Subsequent deep-RL studies (e.g., actor–critic/PPO variants) often report gains over TWAP/VWAP, but many evaluate in exogenous replays without agent footprint, use weak comparators, or lack per-day statistical testing—risking optimistic conclusions. RL-Exec addresses these gaps with impact-aware replay, strong book-based baselines on identical windows, and paired, one-sided Wilcoxon tests with FDR control and bootstrap CIs.

Execution environments. Agent-based simulators (e.g., ABIDES) endogenize impact via interacting agents but can be heavy to calibrate. Hybrid replay-with-impact environments strike a pragmatic balance by injecting transient impact and replenishment on top of real event streams, preserving empirical flow while making the agent pay for footprint—the design we use.

Crypto microstructure & data. Crypto markets are 24/7, fee-tiered, and fragmented, with replenishment and maker rebates that materially affect execution. Our experiments use BTC-USD LOB data with depth-20 features; the dataset and preliminary analysis were provided by Jonathan Sadighian (SESAMm) from Extending Deep Reinforcement Learning Frameworks in Cryptocurrency Market Making, which informed our feature engineering and evaluation protocol.

Basic quality filters remove duplicate timestamps and rows with invalid best bid/ask or non-positive spread; obviously nonsensical prices/sizes are clipped. Evaluation is per-day: for each test day we run 10 distinct intra-day start times and a fixed horizon (1,800 / 3,600 / 7,200 s). The RL agent and baselines are executed on the exact same timestamps and cost model, and we aggregate the 10 runs to a single daily score to avoid pseudo-replication.

Baselines include TWAP and a VWAP-like proxy that allocates in proportion to opposite-side order-book depth over the top-20 levels (a book-based approximation appropriate for replay; it is not true traded-volume VWAP). All training, evaluation, and statistical tests are scriptable and reproducible. Known limitations of this setup include parametric transient impact with resilience (no other agents), a single asset, sellonly liquidation, and the book-based VWAP proxy.

## 5 Execution Environment {#5-execution-environment}

We evaluate policies in a fast replay-with-impact environment that streams historical BTC–USD order books while making the agent “pay” for its footprint. Each episode is a fixed intraday window defined by a start index and a horizon (1,800 / 3,600 / 7,200 s). At every step the environment pulls the depth-20 book at the current nanosecond timestamp, applies the agent’s order, settles fills with fees and impact, advances time by one snapshot, and carries over the updated inventory and cash.

Comparable sets of LOB-based indicators have been successfully employed in reinforcement learning frameworks such as DeepLOB \[[1](#references)\] and Deep Reinforcement Learning for Market Making \[[2](#15-conclusion)\], demonstrating their effectiveness in capturing microstructural dynamics and improving policy learning in high-frequency trading environments.

Observations follow the depth20+ind specification: top-20 bid/ask ladders (prices normalized by mid, sizes in BTC) augmented with standard microstructure indicators (e.g., spread, imbalance, short-horizon returns/volatility, microprice-style terms), plus remaining-time and remaininginventory fractions. We fit VecNormalize on January data and

---

reuse the frozen statistics at test time.

Actions implement sell-only liquidation. The policy either holds or submits a sell of bounded rate; the per-step notional is capped by a configurable trade fraction of remaining inventory. To focus the study on liquidation, opposite-side trades are disabled during evaluation (no buys while selling). Orders are executed against the displayed book with partial fills: the simulator consumes depth level-by-level until either the order is filled or available liquidity is exhausted.

Costs and impact mirror exchange frictions and transient footprint. We account for maker rebates and taker fees, as well as slippage from walking the book. Temporary price impact shifts the effective execution level and then decays with resilience: an immediate impact term proportional to executed size (concave in size and scaled by contemporaneous liquidity) is applied at execution and reverts exponentially over subsequent steps. This yields realistic short-horizon mark-outs and prevents cost underestimation in aggressive bursts. A small, fixed latency is included so that decisions affect prices one tick later, which avoids optimistic fill timing.

Rewards align with implementation shortfall under a hard deadline. Per-step rewards track execution PnL relative to the mid-price reference, with a terminal mark-to-market of any residual position at the episode end. A mild penalty on remaining inventory discourages missing the target. Episodes terminate at the horizon; there are no resets within a day.

Baselines are run on the exact same timestamps and cost model as the agent to enable paired testing. TWAP splits the target evenly across steps; the VWAP-like proxy allocates proportionally to opposite-side book depth over the top-20 levels (a book-based approximation appropriate in replay where true traded volume is unavailable).

Determinism is ensured by fixing seeds, freezing normalization stats, and using a per-day protocol that aggregates multiple intra-day starts to a single daily score for significance testing. Limitations of this setup include a single asset, a parametric impact/resilience process rather than interacting agents, and the VWAP proxy’s reliance on displayed depth rather than realized volume.

## 6 Baselines {#6-baselines}

We compare RL-Exec to two schedule-based baselines implemented inside the same replay-with-impact simulator and executed on exactly the same timestamps, fee model, and impact/resilience process as the agent. This ensures paired, like-for-like evaluation.

TWAP (time-weighted average price).

Given a fixed horizon of *N* steps and a sell-only target of (1 − target) × initial btc, TWAP submits an equal BTC amount each step: *q*<sub>*t* </sub>= *Q/N* . Orders trade against the displayed bid ladder with partial fills; if available depth is insufficient, the unfilled remainder is not rolled over (i.e., the plan is myopic), which mirrors many simple schedule engines.

Costs include taker/maker fees, slippage from walking the book, and transient impact with resilience. Mark-to-market at the end uses the same pricing as RL-Exec.

VWAP-like (book-weighted allocation).

True traded volume is unavailable in replay, so we use a liquidity-weighted proxy: at step *t*, we compute weights from the opposite-side liquidity in the top-*L* bid levels (default *L* = 20):

∑<sup>*L*</sup>

BTC

*w*<sub>*t* </sub>∝

size<sub>*t,ℓ*</sub>

*ℓ*=1

USD

(falling back to notional <em>/</em>mid if needed). The schedule allocates *Q* proportionally, *q*<sub>*t* </sub>= *Q* · ∑<sup>*wt*</sup> . Orders execute

*τ wτ*

identically to TWAP (partial fills, same costs/impact). This baseline adapts to displayed depth without look-ahead and is a reasonable approximation of VWAP in a replay setting.

Fairness & protocol.

Both baselines (i) use the same episode window as RL- Exec (same start index, duration, and per-day seeds), (ii) face identical frictions (fees, latency, slippage, transient impact with resilience), and (iii) are evaluated with opposite-side trades disabled during liquidation to match the agent’s sell-only constraint. Results are recorded per episode and aggregated per day (mean over 10 intra-day starts) before statistical testing.

Scope of baselines. We do not claim to outperform calibrated Almgren–Chriss (AC) or Participation-of-Volume (POV) schedules; that comparison requires venue-calibrated risk/impact parameters and is left to future work. Our aim here is narrower: to show that an impact-aware opportunistic policy can reliably beat simple time/liquidity schedules in a like-for-like replay.

## 7 Order Book Indicators {#7-order-book-indicators}

In this work, we extract a comprehensive set of limit order book (LOB) indicators to represent both the instantaneous market state and its short-term dynamics. These indicators serve as inputs to the reinforcement learning (RL) agent, allowing it to learn profitable trading policies based on microstructural signals.

7.1 Micro-price

The micro-price provides a refined estimate of the fair market value by weighting the best bid and ask prices according to their respective order sizes:

*p*ask *Q*bid + *p*bid *Q*ask *p*micro =

*Q*bid + *Q*ask

where *p*<sub>bid </sub>and *p*<sub>ask </sub>are the best bid and ask prices, and *Q*<sub>bid</sub>, *Q*<sub>ask </sub>are their corresponding quantities.

A micro-price above the midpoint suggests buying pressure,

---

while a lower value indicates selling pressure.

7.6 Book Pressure Index (BPI)

This indicator has been extensively used in high-frequency trading models such as DeepLOB \[[1\]](#references).

The Book Pressure Index (BPI) measures the relative strength of bid-side and ask-side liquidity, weighted by their distance to the midprice:

7.2 Order Book Imbalance

The top-of-book imbalance quantifies the asymmetry of liquidity between buy and sell sides:

*Q*bid − *Q*ask

*I* =

*Q*bid + *Q*ask

with *I >* 0 indicating buying pressure and *I <* 0 selling pressure.

The multi-level imbalance extends this measure to several levels of the book:

∑ *Q*(*i*)

bid *i* (*i*)

|*d* |

bid

BPI =

(*i*) ∑ *Q*ask

*i* (*i*)

|*d*<sub>ask</sub>|

- (i) (*i*)

where *d*<sub>bid </sub>and *d*<sub>ask </sub>represent the distance of each level to the

midpoint.

A value BPI *>* 1 suggests buying pressure, whereas

|  | ∑ |  | ∑ |  | BPI *<* 1 implies selling pressure \[[6\]](#15-conclusion). |
| --- | --- | --- | --- | --- | --- |
|  | *n* | (*i*) | *n* | (*i*) |  |
|  | *i*=1 bid | *Q* − | *i*=1 ask | *Q* |  |
| *I*<sub>*n* </sub>= ∑<sub>*n*</sub> |  | (*i*) ∑*n* |  |  |  |

(*i*)

*Q* +

*Q*

*i*=1 bid

*i*=1 ask

These indicators are strong predictors of short-term price movements \[3[, 4\]](#15-conclusion).

7.7 Dynamic Indicators

Temporal features such as the ∆-midpoint and ∆-VAMP capture short-term market momentum:

7.3 Spread and Liquidity Metrics

The normalized spread measures market tightness and transaction cost:

*p*ask − *p*bid

× 100

*S*norm =

*p*mid

where *p*<sub>mid </sub>= <sup>*p*</sup><sup>ask+</sup><sub>2 </sub><sup>*p*</sup><sup>bid</sup> is the midpoint price.

The bid depth and ask depth are defined as:

∆*p*mid = *p*mid<em>,t</em>−*p*mid<em>,t</em>−1<em>,</em>

∆VAMP = VAMP<sub>*t*</sub>−VAMP<sub>*t*</sub><sub>−1</sub>*.*

These indicators are essential for learning reactive and adaptive trading strategies based on recent market evolution \[[7\]](#15-conclusion).

7.8 Correlations

|  | ∑ (*i*) (*i*) |  | ∑ (*i*) (*i*) |
| --- | --- | --- | --- |
| *D*bid = *Q*bid *p*bid<em>,</em> |  | *D*ask = *Q*ask *p*ask<em>.</em> |  |
|  | *i* |  | *i* |

These metrics provide information about liquidity concentration and help the agent adjust its order aggressiveness.

7.4 Volume Adjusted Mid-Price (VAMP)

The VAMP represents a volume-weighted equilibrium price, reducing noise compared to the raw midpoint:

∑ *Q*(*i*)*p*(*i*) ∑ *Q*(*i*)*p*(*i*)

*i* ask ask

*i* bid bid

∑ *Q*(*i*) + ∑ *Q*(*i*)

*i* ask

*i* bid *.*

VAMP =

2

This indicator captures the balance between traded volume

and price, providing a stable estimate of fair market value.

7.5 Order Flow Imbalance (OFI)

The Order Flow Imbalance measures changes in liquidity between two consecutive timestamps:

∆*Q*bid − ∆*Q*ask

OFI =

*.*

∆*Q*bid + ∆*Q*ask

A positive OFI indicates net buying pressure, while a negative value suggests net selling pressure.

This feature reflects the dynamic flow of orders and is crucial for detecting short-term market shifts \[[5, 2\]](#15-conclusion).

Figure 1: Indicators Correlation Heatmap.

The correlation heatmap highlights a strong cluster

among

imbalance-related

indicators (ind micro price, ind imbalance top of book, ind imbalance multi levels), which capture similar information about book asymmetry. Bid and ask depths exhibit moderate opposite correlations with these variables, while delta features are highly interrelated. Most remaining indicators show near-zero correlations, suggesting they provide complementary and largely independent signals about market microstructure dynamics.

---

## 8 RL Agent & Training {#8-rl-agent-training}

We train a PPO agent (stable-baselines3) with a two-layer MLP policy (256 and 128 units, SiLU activations) to perform sell-only liquidation. The action is a single continuous scalar interpreted as the fraction of remaining inventory to execute at the current step; it is clipped to \[0,trade fraction\], so negative proposals map to “hold.” During evaluation, opposite-side trades are disabled to enforce strict liquidation. Observations combine a depth-20 snapshot of the book (both sides) with standard microstructure indicators (spread, imbalance, short-horizon returns/volatility) and state variables (time-to-go, inventory).

Inputs are normalized with VecNormalize fitted on the training split and frozen for testing. The reward mirrors implementation shortfall computed under the same fee, transient-impact, and resilience model used by the baselines, with shaping that penalizes leftover inventory and encourages hitting a residual target by the deadline. Training uses Jan-2020 replays with randomized intra-day start indices and fixed horizons; we report out-of-sample performance on Feb-2020 for 1,800/3,600/7,200-second windows.

PPO hyperparameters follow SB3 defaults unless noted:

−4

learning rate 1 × 10 , clip range 0<em>.</em>20, *γ* = 0<em>.</em>995, GAE *λ* = 0<em>.</em>95, value-loss coefficient 0<em>.</em>5, entropy coefficient 0<em>.</em>0, max-grad-norm 0<em>.</em>5. We enable KL early stopping with a max-KL of 0<em>.</em>05, which halts updates once policy shifts become small—consistent with the training logs.

Runs use DummyVecEnv on CPU for ∼ 10M steps with reward/observation normalization. We fix seeds and evaluate deterministically (greedy mean action). No validation set is used for checkpoint selection; instead, we freeze normalization statistics from training and test the final checkpoint out-of-sample.

Checkpoints and VecNormalize states are saved and explicitly reloaded to ensure reproducibility, and baselines are executed on exactly the same timestamps and cost/impact model as the agent.

## 9 Evaluation Protocol {#9-evaluation-protocol}

We train on Jan-2020 and evaluate strictly out-ofsample on Feb-2020.

For each execution horizon *H* ∈ {1800<em>,</em> 3600<em>,</em> 7200} seconds, we adopt a per-day design: on every test day we run the policy deterministically on ten distinct intra-day start indices, producing ten fixedlength windows.

TWAP and the VWAP-like liquidity proxy are executed on exactly the same timestamps and under the same fee and transient-impact/resilience settings as the agent, ensuring cost and path parity. To avoid pseudo-replication, we aggregate within day by averaging the ten pnl% outcomes for RL and for each baseline, then form paired daily differences ∆<sub>*d* </sub>= RL<sub>*d* </sub>− Baseline<sub>*d*</sub>; these {∆<sub>*d*</sub>} constitute the units of inference.

The primary endpoint is percentage PnL (pnl%); cumulative reward is logged only for diagnostics. For each horizon we test the one-sided hypothesis that RL outperforms each baseline using the Wilcoxon signed-rank test on {∆<sub>*d*</sub>}, report paired t-tests as a secondary check, and compute 95% bootstrap confidence intervals for the mean difference (10k resamples). When testing multiple baselines within a horizon, p-values are adjusted with Benjamini–Hochberg FDR; horizons are treated as separate families.

Reproducibility is ensured by reloading the training Vec- Normalize statistics, fixing random seeds, and exporting per-episode rows (day, episode id, start index, horizon, RL/TWAP/VWAP pnl%) to CSV alongside an aggregated CSV/Markdown statistical report.

## 10 Statistical Testing {#10-statistical-testing}

Our endpoint is percentage PnL over a fixed horizon. For each test day we run 10 independent intra-day starts, then aggregate the starts to a single daily score per method; days—not starts—are the units of inference. For each baseline *b* (TWAP and the VWAP-like proxy) we form paired daily differences ∆<sub>*d* </sub>= RL<sub>*d* </sub>− *b*<sub>*d* </sub>and test the one-sided superiority hypothesis that the median of ∆ is greater than zero.

The primary test is the Wilcoxon signed-rank test (onesided, *α* = 0<em>.</em>05), chosen for its robustness to non-normality and small samples; exact zero differences are dropped as required by the test. Because two baselines are compared within each horizon, we control the false discovery rate using Benjamini–Hochberg across those p-values (horizons are treated as separate families). Alongside significance, we report effect sizes and uncertainty: the mean and median of ∆, Cohen’s *d* on ∆, the fraction of days with ∆ *>* 0, and a 95% bootstrap percentile confidence interval for the mean gap (10,000 resamples, fixed seed).

A paired one-sided t-test is reported as a sensitivity check; conclusions are based on Wilcoxon. All analyses are produced by RL.stats eval, which ingests the per-episode CSV from eval compare, aggregates by day, runs the tests and adjustments, computes effect sizes and bootstrap CIs, and exports both CSV and Markdown summaries for reproducibility. Optional robustness includes two-sided versions of the tests, light winsorization of ∆ (e.g., 1%) to cap outliers, and replacing daily means by medians—none of which change the qualitative conclusions in our runs.

Serial dependence. Daily pairs are not perfectly independent; positive day-to-day correlation inflates sampling variance and therefore makes our Wilcoxon test conservative rather than anti-conservative.

## 11 Results {#11-results}

We evaluate on Feb-2020 BTC–USD (27 test days; one day missing) under three horizons—1,800 s, 3,600 s, 7,200 s—using the per-day protocol (10 independent intra-day starts

---

per day; daily mean as the unit of inference). The endpoint is PnL% over the window.

Overall performance. RL-Exec beats both baselines on every horizon, with one-sided Wilcoxon tests (paired by day) significant after Benjamini–Hochberg correction and 95% bootstrap CIs strictly positive:

Table 2: RL-Exec vs. baselines: mean daily gaps (bps), adjusted *p*-values, bootstrap 95% CIs, and effect sizes. Onesided Wilcoxon tests, paired by day, remain significant after Benjamini–Hochberg correction.

Horizon (s) Baseline Mean gap (bps) 95% CI (bps) *p*<sub>adj</sub> Win rate (%) Effect size *d*

| 1,800 | TWAP | +2.25 | \[+0.95, +3.60\] | 0.0025 | 67–70 | 0.63–0.74 |
| --- | --- | --- | --- | --- | --- | --- |
|  | VWAP-like | +2.68 | \[+1.36, +4.05\] | 0.00083 | 67–70 | 0.63–0.74 |
| 3,600 | TWAP | +7.59 | \[+4.71, +10.74\] | ≈ 4 × 10<sup>−6</sup> | 85–89 | 0.92–0.94 |
|  | VWAP-like | +7.70 | \[+4.88, +10.84\] | ≈ 3 × 10<sup>−6</sup> | 85–89 | 0.92–0.94 |
| 7,200 | TWAP | +22.96 | \[+18.04, +28.35\] | ≈ 1 × 10<sup>−8</sup> | 96 | 1.61–1.63 |
|  | VWAP-like | +23.02 | \[+18.05, +28.49\] | ≈ 1 × 10<sup>−8</sup> | 96 | 1.61–1.63 |

Figure 3: RL − VWAP-like daily gaps (bps).

Figure 4: Cumulative RL − TWAP (bps).

Figure 2: RL − TWAP daily gaps (bps).

Horizon dependence. The advantage monotonically increases with the horizon (≈ +2–3 bps at 30 min → ≈ +8 bps at 60 min → ≈ +23 bps at 120 min).

Economic magnitude (30 min). A +2–3 bps improvement over a \$1,000,000 sell program corresponds to roughly

Figure 5: Cumulative RL − VWAP-like (bps). \$200–\$300 of implementation-shortfall reduction per program, with spreads, fees, latency, and transient impact already included in our cost model.

pipeline with per-day aggregation and are fully reproducible from the released commands and CSV/Markdown reports. Dispersion. RL-Exec exhibits higher day-to-day dispersion

than TWAP/VWAP-like (opportunistic timing adds variance), but the shift in the mean dominates, yielding large effect 12 Robustness & Sensitivity sizes—especially at 7,200 s.

We stress-tested the result that RL-Exec beats both baselines Robustness. Sensitivity checks (paired t as a secondary under several modelling and evaluation choices.

test, optional 1% winsorization of daily gaps, day-median aggregation) leave conclusions unchanged in our runs. All

First, no-leakage evaluation.

numbers come from the eval compare → stats eval

---

Both baselines forbid opposite-side trades when the agent is evaluated in sell-only mode to keep the constraint set aligned.

Finally, implementation choices.

Results are insensitive to the deterministic vs stochastic policy setting at evaluation (we report deterministic), and to small changes in the start-index randomization range (multiple starts/day already average over intra-day timing). All commands produce per-episode and per-day CSVs/Markdown so readers can re-run the pipeline, alter knobs (e.g., winsorization, aggregation, number of repeats), and verify that headline Figure 6: ECDF of daily RL − baseline gaps. The value at conclusions persist. 0 bps equals 1−win-rate. Right shift indicates dominance.

Impact-model sensitivity. To mitigate the concern that the

policy overfits the simulator’s parametric impact, we repeated Training and evaluation are time-split (Jan-2020 → train,

1

the Feb-2020 evaluation with the impact half-life set to × <sub>2 </sub>*/*× Feb-2020 → test). During evaluation we load the training

2 and the temporary-impact coefficient scaled by 0<em>.</em>5 × <em>/</em>2×; VecNormalize statistics and switch normalization to inference

the RL–baseline gap retained the same sign (and remained mode (training=False, norm reward=False),

significant at 3,600–7,200 s).

so test rewards/observations do not update normalizers.

Baselines and the agent are executed on exactly the same

timestamps, cost model, and inventory/target, ensuring 13 Practical Considerations / Engi-

apples-to-apples comparisons.

## neering {#neering}

Second, aggregation and unit of inference.

We enforce reproducibility: fixed seeds; saving both the

PPO checkpoint and VecNormalize; evaluation reloads them The per-day protocol avoids pseudo-replication: we run

with training=False, norm reward=False, and multiple intra-day starts and aggregate to a single daily score

a deterministic policy head. RL and baselines share the before testing. Results are stable to the aggregation choice

same execution pipeline—maker/taker fees, transient impact (daily mean vs median) and to the number of repeats per

with resilience, partial fills, and mark-to-market on the last day: moving from 1→5→10 intra-day starts reduces variance

window timestamp—run on the same timestamps. TWAP and tightens p-values, but the sign of the RL–baseline gap is

sends equal slices; the VWAP comparator is a book-liquidity unchanged.

proxy (weights ∝ opposite-side depth over top-20 levels); all

methods obey the same sell-only constraint.

Third, statistical tests.

The per-day protocol iterates days in order, runs *k* indepen- Our primary test is the one-sided Wilcoxon signed-rank

dent intra-day starts, and aggregates to one daily score (mean); on daily RL–baseline differences with Benjamini–Hochberg

data are UTC-ns, no resampling, missing days skipped; CLI FDR across baselines. Conclusions are unchanged when (i)

echoes a run manifest. Training uses SB3 PPO on CPU (e.g., 6 using a paired t-test as a secondary check, (ii) tightening the

envs, 6–10M steps), KL early-stop, artifacts in models/... significance level to *α* = 1% (notably at 3,600 s and 7,200

and runs/.... Numerics are float32; time-limit truncations s where *p*<sub>adj </sub>≪ 0<em>.</em>01), and (iii) applying 1% winsorization

are recorded; PnL is always computed on the last window tick. of daily gaps to reduce the influence of outliers. Bootstrap

95% CIs for the mean daily gap remain strictly positive on all

eval compare.py emits per-episode CSVs; reported horizons.

stats eval.py aggregates to per-day, computes

paired (RL–baseline) gaps, runs a one-sided Wilcoxon Fourth, horizon sensitivity.

with BH-FDR across baselines, reports a paired t-test, and

bootstraps 95% CIs (optional winsorization). Paths are The advantage monotonically increases with the deadline

created on the fly; filenames encode horizon and rep count; (≈ +2–3 bps at 1,800 s, ≈ +8 bps at 3,600 s, ≈ +23 bps at

extending assets/horizons or adding baselines is a CLI-only 7,200 s). This pattern is consistent with the policy exploiting

change.

more timing flexibility when the execution window is longer,

and it holds under both aggregation choices and tests.

## 14 Limitations {#14-limitations}

Fifth, baseline sanity and fairness.

Our study is intentionally narrow to make inference clean, but

TWAP is a uniform schedule over the identical episode that comes with caveats. First, the evaluation is single-asset

timestamps. The VWAP comparator is an order-book– (BTC-USD), single-venue, sell-only liquidation with fixed

liquidity proxy (weights proportional to opposite-side depth horizons (1,800/3,600/7,200 s) over a one-month out-of-

over the top-20 levels); it shares the same fees/impact model sample period (Feb-2020, 28 days).

as RL-Exec and is executed on the same exact windows.

---

This limits external validity across assets, venues, and

IEEE Transactions on Signal Processing, 2018.

regimes (especially stress periods and microstructure

\[2\] Z. Zhang and S. Zohren, Deep Reinforcement Learning

changes). Second, the environment is a replay-with-impact

for Market Making, Quantitative Finance, 2021.

simulator: impact is parametric and transient with a resilience

process; liquidity replenishment and fills are modeled rather

´

\[3\] A. Cartea, S. Jaimungal, and J. Penalva, Algorithmic and than generated by strategic counterparties. There is no

High-Frequency Trading, Cambridge University Press, adaptive market-maker or cross-venue routing, and we

2020\.

do not model queue position dynamics beyond partial-fill

probabilities.

\[4\] J. Sirignano and R. Cont, Deep Learning for Limit Order

Books, Quantitative Finance, 2019.

Third, our VWAP comparator is a book-liquidity proxy

\[5\] R. Cont, A. Kukanov, and S. Stoikov, The Price Impact

(weights ∝ depth on the opposite side over top-20 levels)

of Order Book Events: Market Orders, Limit Orders,

rather than true traded-volume VWAP, which is the only

and Cancellations, Journal of Financial Econometrics,

practical choice in a replay setting but not identical to live

2011\.

VWAP. Fourth, policies are trained with PPO only and

tuned on Jan-2020; while we enforce a strict time split and

\[6\] A. Kercheval and Y. Zhang, Modeling High-Frequency per-day paired testing, some temporal dependence between

Limit Order Book Dynamics with Support Vector Maadjacent months may remain, and we have not run rolling or

chines, Quantitative Finance, 2015.

multi-month walk-forward studies.

\[7\] M. Jin and C. Elkan, Reinforcement Learning for High-

Frequency Trading, arXiv preprint arXiv:2011.01962,

Fifth, we report significance on daily PnL% gaps with

2020\.

one-sided Wilcoxon and BH-FDR; this guards against

pseudo-replication but still leaves open multiple-design

\[8\] J. Sadighian, BTC–USD Limit Order Book Dataset (1

uncertainties (e.g., other horizons, targets, fee tiers).

s, 20 levels per side), Jan–Feb 2020, SESAMm, 2020.

Source dataset used; authors performed independent Finally, engineering constraints: we assume fixed

preprocessing and analysis.

maker/taker fees and latency, and a constrained action space

consistent with the sell-only task. Extending to buy programs,

mixed inventories, richer order-type control, multi-venue rout-

ing, and live experiments will be needed to fully validate

deployment readiness.

## 15 Conclusion {#15-conclusion}

RL-Exec shows that an impact-aware RL policy can beat simple schedules on historical BTC-USD books under a strict per-day evaluation. Trained on Jan-2020 and tested on Feb-2020, a PPO agent using depth-20 LOB features and microstructure indicators outperforms TWAP and a book-liquidity VWAP proxy on identical timestamps and costs. The advantage is statistically significant after BH-FDR and grows with the horizon (≈ +2–3 bps at 1,800 s, +7–8 bps at 3,600 s, and +23 bps at 7,200 s). The protocol avoids pseudo-replication by aggregating multiple intra-day evaluations to a single daily score and reporting one-sided Wilcoxon tests with bootstrap CIs.

Practically, RL-Exec is fast, fully reproducible, and deployment-oriented (deterministic inference, explicit fee/latency model). Limits remain—single asset/venue, sell-only, parametric transient impact, VWAP proxy—but the results already justify a first preprint. Natural next steps include buys and mixed inventory, multi-venue routing, alternative impact calibrations, additional months and assets, and live or paper-trading experiments.

## References {#references}

\[1\] Z. Zhang, S. Zohren, and S. Roberts, DeepLOB: Deep Convolutional Neural Networks for Limit Order Books,

---

## Appendix: Additional Figures {#appendix-additional-figures}

Figure 7: Histograms of RL − baseline daily gaps.

---

- (a) RL vs TWAP
    - (b) RL vs VWAP-like

Figure 8: Per-day mean PnL% pairs; points above the dashed diagonal (in the figures) are RL wins.

- (a) Episode reward
    - (b) Explained variance
        - (c) Approx. KL
- (d) Clip fraction
    - (e) Policy entropy

Figure 9: Training curves.

(f) Value loss

---

- (a) January 2020
- (b) February 2020

Figure 10: Midpoint vs timestamp.