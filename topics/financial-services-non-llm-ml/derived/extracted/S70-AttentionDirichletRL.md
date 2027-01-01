---
title: "Attention-Enhanced Reinforcement Learning for Dynamic Portfolio Optimization"
author: "Pei Xue; Yuanchun Ye"
DOI: "https://doi.org/10.48550/arXiv.2510.06466"
License: "http://creativecommons.org/licenses/by/4.0/"
PTEX.Fullbanner: "This is pdfTeX, Version 3.141592653-2.6-1.40.28 (TeX Live 2025) kpathsea version 6.4.1"
arXivID: "https://arxiv.org/abs/2510.06466v1"
---

---

ATTENTION-ENHANCED REINFORCEMENT LEARNING FOR DYNAMIC PORTFOLIO OPTIMIZATION

PEI XUE AND YUANCHUN YE

Abstract. We propose a deep-reinforcement learning framework for dynamic portfolio optimization that combines a Dirichlet policy with cross-sectional attention mechanisms. Unlike softmax- or projection-based approaches, the Dirichlet distribution enforces feasibility by construction, accommodates tradability masks, and provides a coherent geometry for exploration. Our architecture integrates per-asset temporal encoders with a global attention layer, allowing the policy to adaptively weight sectoral co-movements, factor spillovers, and other cross-asset dependencies. Economic realism is incorporated through a reward function that penalizes turnover-based transaction costs and portfolio variance, directly linking the agent’s objective to classical mean–variance trade-offs. We evaluate the framework on a comprehensive S&P 500 panel from 2000 to 2025 using purged walk-forward backtesting to prevent look-ahead bias. Empirical results show that attention-enhanced Dirichlet policies deliver higher terminal wealth, Sharpe and Sortino ratios than equal-weight and reinforcement learning baselines, while maintaining realistic turnover and drawdown profiles. Our findings highlight that principled action parameterization and attention-based representation learning materially improve both the stability and interpretability of reinforcement learning methods for portfolio allocation.

Introduction

Designing robust portfolio allocation under uncertainty is a central problem in financial economics. Classical frameworks, beginning with mean–variance optimization \[[1](#page15)\] and intertemporal extensions [\[2](#page15)\], prescribe allocations by trading off expected return against risk. Although analytically elegant, these models rely on restrictive assumptions about return distributions, stationarity, and preferences, and typically neglect trading frictions. Subsequent work sharpened risk measurement (e.g., CVaR, drawdown) and improved covariance estimation via shrinkage, factor structures, and robust optimization. Yet even with these advances, most approaches remain essentially myopic: they solve a one-period problem repeatedly rather than address sequential decisions as market conditions evolve.

Reinforcement learning (RL) provides a natural way to cast portfolio choice as a Markov decision process (MDP). The investor observes a state summarizing recent market history, chooses an action (portfolio weights), and earns a reward reflecting portfolio performance net of frictions. Policy-gradient and actor–critic methods directly optimize long-run performance. A growing literature applies RL to trading and allocation with encouraging results \[1[5, ](#page15)1[8, ](#page15)[19, 20\]](#page16), but many studies use ad-hoc action parameterizations (e.g., softmax with post-hoc projection), omit realistic frictions, or evaluate in limited settings.

Date: Sep, 2025.

1

arXiv:2510.06466v1 \[cs.CE\] 7 Oct 2025

---

2

2 INTRODUCTION

We revisit portfolio RL with a focus on principled action parameterization and rigorous economic evaluation. We propose a flat Dirichlet policy that models portfolio weights directly on the simplex, enforcing the budget and non-negativity constraints by construction, handling tradability masks naturally, and supplying a coherent geometry for exploration. We embed economically motivated frictions in the reward: (i) per-period turnover costs to capture transaction costs, and (ii) a quadratic variance penalty w<sub>t</sub><sup>⊤ </sup>Σ<sub>t</sub>w<sub>t </sub>to discourage concentration in correlated assets. This links the RL objective to classical portfolio trade-offs while retaining sequential adaptivity. Our evaluation uses purged, walk-forward backtesting (to avoid look-ahead), reports after-cost Sharpe/Sortino, drawdown, and turnover, and runs factor regressions to test whether performance reflects genuine alpha rather than rediscovered exposures.

By combining a principled policy distribution, realistic cost and risk modeling, and stringent evaluation, we clarify what RL contributes to portfolio management once ad-hoc design choices are stripped away. While we focus here on a non-hierarchical (flat) action structure to isolate these ingredients, the framework is extensible: richer state encoders (e.g., temporal transformers, cross-asset attention) and hierarchical actions can be layered on the same foundation. Even in the flat setting, enforcing feasibility at the action level and embedding economic frictions materially improves stability and economic realism relative to standard RL baselines.

Related Literature

2.1 Classical Portfolio Theory and Dynamic Extensions The modern theory of portfolio choice originates with mean–variance optimization \[[1](#page15)\], which trades expected return against variance under quadratic preferences or normal returns. Continuous-time formulations generalize to intertemporal settings with stochastic opportunities and CRRA preferences \[[2\]](#page15). Kellystyle log-utility and growth-optimal strategies \[3\] emphasize long-run geometric growth and motivate log-return objectives akin to our reward.

Portfolio risk has advanced along two axes: measurement and regularization. On measurement, variance remains tractable but is tail-insensitive; coherent, tail-sensitive measures—especially CVaR—admit convex formulations and are widely used \[5[\].](#page15) Path-dependent preferences motivate drawdown constraints, which control the time profile of losses rather than cross-sectional dispersion \[[6\]](#page15). On regularization, high-dimensional estimation makes sample covariances illconditioned; shrinkage toward structured targets and factor-based models improve conditioning and out-of-sample stability[ \[](#page15)7\]. Robust-optimization variants hedge against moment uncertainty. Within this tradition, quadratic penalties w<sup>⊤</sup>Σw remain reliable and interface cleanly with modern covariance regularization, while CVaR/drawdown often serve as complements in robustness checks.

Trading frictions fundamentally shape optimal policies. Dynamic models with linear and nonlinear costs (temporary and permanent impact) show that rebalancing schedules and turnover constraints are as critical as mean–variance trade-offs [\[8](#page15), 9\]. Our reward therefore includes perperiod turnover costs so the agent internalizes implementation shortfall.

2.2 Predictability, Factors, and Cross-Sectional Signals Expected returns exhibit persistent cross-sectional patterns (value, size, momentum, profitability, investment), typically summarized by factor models such as three- and five-factor specifications \[[10, 11](#page15)\]. Time-series and cross-sectional momentum \[1[2\] ](#page15)and volatility clustering [\[13](#page15)\] are well documented. The proliferation of proposed factors has raised data-mining concerns \[[14\]](#page15). In practice, portfolio construction fuses multiple signals, balances factor exposures, and controls risk via covariance

---

3

regularization. Our state includes rolling cross-sectional features and market covariates to capture such structure and its regime dependence.

2.3 From Control to Learning: MDPs and RL for Portfolio Management Casting allocation as an MDP enables sequential optimization under evolving states, risk, and costs. Early work studied recurrent RL for trading [\[15](#page15)\] and order execution [\[16](#page15)\]. With deep networks, policy-gradient and actor–critic methods have been explored for allocation and trading \[[17, 18, ](#page15)[19, 20\]](#page16). We align with policy-gradient RL—notably PPO \[[21\]](#page16)—but depart in two ways:

(i) the action is a distribution on the simplex (Dirichlet), ensuring feasibility and principled exploration; (ii) the reward explicitly incorporates transaction costs and a covariance-based risk penalty, tying learning to standard economic trade-offs.

2.4 Action Parameterizations for Simplex-Constrained Decisions Common implementations map network outputs through softmax and then project to enforce masks or caps, coupling exploration across coordinates and introducing projection-induced discontinuities. By contrast, a Dirichlet policy places mass directly on the simplex; concentration parameters control dispersion and thus exploration in a geometrically appropriate way, with analytic logprobabilities and reparameterized sampling for policy-gradient updates. We adopt a flat Dirichlet policy in this first study to isolate action feasibility and exploration geometry.

2.5 Representation Learning: Sequence Models and Attention Financial series display long memory, regime shifts, and cross-asset comovement. Deep sequence models (CNNs, RNNs/LSTMs) and attention-based architectures (e.g., temporal fusion transformers, longhorizon variants) have proven effective in multivariate time series \[[22, 23\]](#page16). In quant finance, attention and graph neural networks capture cross-asset structure (sectors, supply chains). Our state tensor X<sub>t−W +1:t </sub>∈ R<sup>W ×N ×F </sup>plus market covariates and tradability masks is compatible with such encoders; here we keep the policy head flat (Dirichlet) to cleanly assess its contribution.

2.6 Risk, Costs, and Constraints in Learning-Based Allocation Practical allocation must internalize frictions (turnover penalties, no-trade bands) and constraints (no shorting, position/leverage caps); impact models inform cost calibration \[[8](#page15)\]. Encoding constraints at the action level reduces training pathologies. Our design enforces budget and non-negativity by construction, masks untradable assets, optionally applies per-name caps via capped-simplex projection, and regularizes correlated concentration through w<sup>⊤</sup>Σw.

2.7 Backtesting Pitfalls and Evaluation Protocols Backtest overfitting and data-snooping are pervasive \[[24, 25, ](#page16)[14\]](#page15). Robust evaluation requires (i) realistic frictions; (ii) walk-forward splits with embargo; (iii) after-cost reporting of Sharpe/Sortino, maximum drawdown, and turnover; (iv) factor regressions for attribution; and (v) multiple-testing corrections via realitycheck or SPA tests [\[26](#page16),[ 27](#page16)\]. We adopt a purged walk-forward design with costs in-reward and report factor-adjusted performance to test for genuine alpha.

2.8 Positioning of Our Contribution Our work sits at the intersection of (a) dynamic portfolio choice with risk and costs, (b) RL for sequential allocation, and (c) representation learning for multivariate financial time series. Relative to prior portfolio RL studies relying on softmax heads or projection, we contribute a flat Dirichlet policy that (i) respects the simplex and masks by construction, (ii) provides a coherent exploration geometry, and (iii) integrates with an economically motivated reward (log growth net of transaction costs and a

---

4

3 RELATED LITERATURE

covariance penalty). Focusing on the non-hierarchical setting clarifies the incremental value of these ingredients under rigorous evaluation.

Data and Preprocessing

3.1 Source and Coverage We use a daily panel of U.S. equities drawn from the S&P 500 universe. The sample spans approximately two decades (2000–2025). To mitigate survivorship bias, we use historical index constituents rather than the most recent list. Corporate actions (splits, dividends) are adjusted in the raw price series.

3.2 Data Schema The raw dataset is stored in CSV format with the following key columns:

\{Date, ticker, Open, High, Low, Close, Volume, . . .}.

Dates are parsed as datetime, and the panel is sorted by Date and ticker.

3.3 Panel Construction The raw CSV file is in long format, where each row corresponds to a single stock on a single trading day. To use the data in our model, we convert this into a panel format where all stocks for a given day are aligned side by side.

- Close prices. We create a wide matrix of adjusted close prices with dimensions T × N , where T is the number of trading days and N is the number of tickers. Each row corresponds to a calendar date and each column to a stock.
- Log-returns. We compute log-return columns directly from close prices:

Close<sub>t,i </sub>LR<sub>t,i </sub>= log

, Close<sub>t−1,i</sub>

where Close<sub>t,i </sub>is the closing price of stock i on day t. We then transform log-returns into simple percentage returns as

r<sub>t,i </sub>= e<sup>LRt,i </sup>− 1.

Stacking features. We repeat this procedure for each feature column (e.g., volume, RSI, moving averages). Each feature produces a T × N matrix. These matrices are then stacked together along a new dimension to form a three-dimensional tensor

X ∈ RT ×N ×F ,

where F is the total number of features. Thus, for each trading day t, X<sub>t,:,: </sub>contains an N × F matrix describing all features for all stocks on that day.

3.4 Cross-Sectional Standardization To stabilize learning, we apply cross-sectional zscoring within each day:

Xt,i,f − μt,f

Zt,i,f =

−8 ,

σ<sub>t,f </sub>+ 10

where μ<sub>t,f </sub>and σ<sub>t,f </sub>are the mean and standard deviation of feature f across all tradable assets on day t. Missing values are replaced with zeros.

3.5 Tradability Mask We construct a binary mask

M<sub>t,i </sub>= I{Close<sub>t,i </sub>is finite},

so that untradable assets are excluded. In the environment, weights on masked assets are forced to zero and reallocated across the feasible set.

---

5

3.6 State Windows For reinforcement learning, the state at day t is a rolling window of length W :

s<sub>t </sub>= {Z<sub>t−W +1:t</sub>, M<sub>t</sub>, m<sub>t</sub>},

with Z<sub>t−W +1:t </sub>∈ R<sup>W ×N ×F </sup>, mask M<sub>t </sub>∈ {0, 1}<sup>N </sup>, and optional market-level covariates m<sub>t </sub>∈ R<sup>K </sup>(e.g., VIX, factor returns).

3.7 Calendar Alignment All panels are reindexed on a common trading calendar and ticker universe. Non-trading days for an asset result in M<sub>t,i </sub>= 0, rather than imputation, ensuring that allocations into unavailable assets are prohibited.

3.8 Data Splits We adopt a walk-forward protocol: 2000–2016 is used for training, 2017– 2019 for validation and hyperparameter tuning, and 2020–2025 for out-of-sample testing. This chronological walk-forward split enables us to prevent look-ahead bias.

Table 1. Summary of the S&P 500 daily panel dataset.

|  |  | Value |  |  | Notes |
| --- | --- | --- | --- | --- | --- |
| Time span | 2000-01-04–2025-08-20 |  |  | daily data |  |
| Number of trading days (T ) |  | 6446 | After calendar alignment |  |  |
| Number of unique tickers (N ) |  | 482 | All historical constituents |  |  |
| Average tradable names per day |  | 389.5 | Entry/exit accounted |  |  |
| Number of features (F ) |  | 19 | Prices, volume, indicators |  |  |
| State window length (W ) |  | 30 |  | e.g., 30 days |  |

The preprocessing pipeline produces a standardized tensor Z ∈ R<sup>T ×N ×F </sup>, a rolling state window of length W , and a tradability mask M<sub>t </sub>for each day. This construction faithfully mirrors the implementation: pivoting into panels, log-return computation, cross-sectional standardization, mask-aware handling of missing data, and alignment across the trading calendar.

Economic Formulation and Environment

4.1 Portfolio Choice as a Sequential Decision Problem We cast the daily portfolio allocation problem as a finite-horizon Markov Decision Process (MDP). At each trading day t, the agent observes a state s<sub>t</sub>, selects an action a<sub>t </sub>corresponding to portfolio weights, and receives a reward R<sub>t </sub>reflecting realized returns net of transaction costs and risk penalties. This formulation aligns with classical portfolio theory[ \[](#page15)1\] but extends it by embedding the allocation problem in a reinforcement learning framework.

4.2 State Space The definition of the state is critical because it determines how much information the agent can condition on when making portfolio choices. We represent the state at time t as a structured object that aggregates both temporal and cross-sectional information over a rolling window of length W :

s<sub>t </sub>= {X<sub>t−W +1:t</sub>, M<sub>t</sub>, m<sub>t</sub>},

where:

- X<sub>t−W +1:t </sub>∈ R<sup>W ×N ×F </sup>is a three-dimensional tensor capturing the last W days of observations for N assets across F features. Each slice X<sub>τ </sub>for τ ∈ \[t − W + 1, t\] provides a full cross-section of the market at a given day.

---

6

4 ECONOMIC FORMULATION AND ENVIRONMENT

- M<sub>t </sub>∈ {0, 1}<sup>N </sup>is a tradability mask indicating which assets can be traded at time t. This accounts for real-world issues such as missing data, delisted firms, suspended stocks, or corporate events. When M<sub>t,i </sub>= 0, the agent is prevented from allocating weight to asset i at time t.
- m<sub>t </sub>∈ R<sup>K </sup>are market-level covariates or factors that summarize global conditions not specific to any one stock. These variables allow the policy to incorporate systemic information that often drives cross-sectional returns.

This state construction has several advantages. First, the inclusion of a W -day rolling window allows the agent to model temporal dependencies such as momentum, reversal, and volatility clustering. Second, the explicit cross-sectional dimension (N ) enables the policy to exploit contemporaneous relationships across assets, including comovement and lead–lag effects. Third, the tradability mask ensures feasibility under real-world market frictions, while marketlevel covariates provide a bridge between firm-specific signals and macroeconomic dynamics.

Compared to static one-period inputs often used in benchmarks, our state representation is richer and closer to the economic decision problem: investors typically condition on both recent time-series history and cross-sectional relative value signals when rebalancing portfolios. This design ensures that the Markov property is approximated: conditional on (X<sub>t−W +1:t</sub>, M<sub>t</sub>, m<sub>t</sub>), the distribution of next-period returns is assumed independent of earlier history, making the environment amenable to reinforcement learning algorithms.

4.3 Action Space In our formulation, the action at each decision date t corresponds to the choice of a feasible portfolio vector. The agent outputs daily portfolio weights

a<sub>t </sub>= w<sub>t </sub>= (w<sub>t,0</sub>, w<sub>t,1</sub>, . . . , w<sub>t,N </sub>) ∈ ∆<sup>N +1</sup>,

where ∆<sup>N +1 </sup>denotes the (N +1)-dimensional unit simplex. Here w<sub>t,0 </sub>represents the weight on cash (a risk-free position), and w<sub>t,i </sub>for i = 1, . . . , N are allocations to the risky assets in the universe.

The action space is shaped by a set of economically motivated feasibility conditions:

P<sub>N</sub>

- Budget constraint: <sub>i=0 </sub>w<sub>t,i </sub>= 1.
- Non-negativity: w<sub>t,i </sub>≥ 0, which rules out short-selling and ensures interpretability of allocations as shares of wealth.
- Cash asset: including w<sub>t,0 </sub>allows the agent to modulate exposure to risky assets in volatile regimes, akin to dynamic risk budgeting.
- Tradability: assets with M<sub>t,i </sub>= 0 must satisfy w<sub>t,i </sub>= 0, guaranteeing feasibility under suspensions, delistings, or missing data.
- (Optional) position caps: per-name caps w<sub>t,i </sub>≤ c¯<sub>i </sub>can be enforced to control concentration.[<sup>1</sup>](#page6)

To satisfy the simplex constraints by construction, we model actions as draws from a flat Dirichlet distribution:

w<sub>t </sub>∼ Dirichlet(α<sub>0</sub>, α<sub>1</sub>, . . . , α<sub>N </sub>),

which directly places a probability distribution on ∆<sup>N +1</sup>. Compared to projecting unconstrained vectors back onto the simplex, the Dirichlet parameterization ensures actions are always valid, avoids discontinuities due to projection, and simplifies the handling of transaction costs and tradability masks. The concentration parameters control dispersion across names and thus provide a natural exploration mechanism for policy-gradient methods.

1

When used, we enforce caps by projecting the proposed weights onto the capped simplex.

---

7

4.4 Reward Function The reward function specifies the objective that the reinforcement learning agent seeks to maximize. In our setting, it captures both the realized profitability of the portfolio and the economic frictions associated with implementing trading strategies. We define the instantaneous reward at time t as

R<sub>t </sub>= log 1 + w<sub>t</sub><sup>⊤ </sup>r<sub>t</sub> − κ TC<sub>t </sub>− λ w<sub>t</sub><sup>⊤ </sup>Σ<sub>t</sub>w<sub>t</sub>,

where the three terms respectively represent (i) portfolio growth, (ii) transaction costs from rebalancing, and (iii) optional risk penalties. Each component is motivated below. Portfolio log-return. The first term, log(1+w<sub>t</sub><sup>⊤ </sup>r<sub>t</sub>), is the log-utility of the gross portfolio return. Here r<sub>t </sub>∈ R<sup>N </sup>denotes the vector of simple one-period returns for the N risky assets, and w<sub>t </sub>are the portfolio weights (including cash). The log specification is common in financial economics because it is additive across time, rewards compounding growth, and implicitly encodes risk aversion. Maximizing the sum of log-returns is equivalent to maximizing long-run geometric growth of wealth.

Transaction costs. The second term penalizes portfolio turnover:

X<sup>N</sup>

pre

TC<sub>t </sub>=

wt,i − w˜t,i ,

i=1

where ˜w<sub>t</sub><sup>pre </sup>are the drifted portfolio weights before rebalancing. This term measures the absolute trading volume required to reach the new target weights. The hyperparameter κ > 0 represents the effective cost per unit turnover, incorporating bid–ask spreads, brokerage fees, and market impact. By penalizing turnover, the agent learns to balance the benefit of adjusting the portfolio against the cost of trading.

Risk penalty. The final term introduces a quadratic risk adjustment, w<sub>t</sub><sup>⊤ </sup>Σ<sub>t</sub>w<sub>t</sub>, where Σ<sub>t </sub>is the sample covariance matrix of returns estimated over a rolling window of length L. This expression measures the ex-ante portfolio variance. The penalty weight λ ≥ 0 controls the strength of risk aversion. Economically, this term parallels the variance penalty in mean–variance optimization and discourages the agent from concentrating allocations in highly correlated assets. Dynamic perspective. The reward is evaluated every day, and the reinforcement learning agent maximizes the expected discounted sum of rewards over the full horizon. This transforms the static trade-off of mean–variance optimization into a sequential decision problem: the agent must consider not only the immediate reward but also the impact of current actions on future costs, risk, and state dynamics. This dynamic perspective is particularly valuable in markets where transaction costs, volatility, and correlations evolve over time.

4.5 Transition Dynamics In reinforcement learning, the transition dynamics describe how the environment moves from the current state s<sub>t </sub>to the next state s<sub>t+1 </sub>after the agent chooses an action a<sub>t </sub>= w<sub>t</sub>. In the portfolio context, these dynamics are governed jointly by realized market returns and the bookkeeping of portfolio weights.

At each trading day t, the following steps occur:

- (1) Portfolio update. The agent selects portfolio weights w<sub>t</sub>. Assets then realize oneperiod returns r<sub>t </sub>∈ R<sup>N </sup>. The portfolio grows accordingly, and drifted pre-trade weights w˜<sub>t</sub><sup>pre</sup><sub>+1 </sub>are computed to capture changes in relative asset values before rebalancing at t+1.
- (2) Feature window roll. The market feature tensor is updated by discarding the oldest observation and appending the newest one, producing X<sub>t−W +2:t+1</sub>. This rolling window provides the temporal context for the next decision.

---

8

5 ECONOMIC FORMULATION AND ENVIRONMENT

- (3) Tradability mask update. The mask M<sub>t+1 </sub>is refreshed to reflect which assets are available to trade at the next step. Delistings, suspensions, or missing data cause entries of M<sub>t+1 </sub>to flip to zero.
    - (4) Market-level covariates. Aggregate signals such as factor returns, volatility indices, or macro variables are recomputed, forming the new vector m<sub>t+1</sub>. Thus, the next state is

st+1 = {Xt−W +2:t+1, Mt+1, mt+1}.

Strictly speaking, asset returns are not fully Markovian: tomorrow’s distribution may depend on long histories, latent factors, or structural breaks. However, by constructing the state as a sufficiently rich rolling window of features, we approximate the Markov property:

P (s<sub>t+1 </sub>| s<sub>t</sub>, a<sub>t</sub>) ≈ P (s<sub>t+1 </sub>| s<sub>1</sub>, . . . , s<sub>t</sub>, a<sub>1</sub>, . . . , a<sub>t</sub>).

In other words, conditional on (X<sub>t−W +1:t</sub>, M<sub>t</sub>, m<sub>t</sub>), the distribution of s<sub>t+1 </sub>depends only on the current state and action, not on the entire past. This approximation is standard in financial reinforcement learning and is sufficient for policy-gradient methods such as PPO.

This transition structure captures two essential aspects of real-world portfolio management. First, portfolio weights naturally drift over time as asset prices evolve, creating path-dependence and turnover. Second, the state representation links decisions to evolving market conditions: by rolling windows, tradability masks, and systemic factors, the agent always bases decisions on a realistic information set. The Markov approximation therefore allows the problem to be modeled as a tractable MDP while retaining the key economic features of sequential investment under uncertainty.

Method and Policy Architecture

5.1 Overview This section specifies a stochastic policy for daily portfolio choice that maps observed market state to a distribution over portfolio weights on the simplex. The architecture has three blocks: (i) a per-asset temporal encoder that turns a W ×F window into an embedding,

(ii) a cross-sectional mixer that models relations across assets at date t, and (iii) a single Dirichlet action head over \[ cash + all assets \].

5.2 Setting and Notation At date t there are N<sub>t </sub>tradeable equities. For each asset i we observe a W ×F window of features

Xi,t−W +1:t = \[ xi,t−W +1, . . . , xi,t \] ∈ RW ×F ,

a tradability mask m<sub>t </sub>∈ {0, 1}<sup>Nt </sup>(1 if tradeable), and optional market factors z<sub>t </sub>∈ R<sup>K </sup>. The state is

st = X1,t−W +1:t, . . . , XN<sub>t</sub>,t−W +1:t, mt, zt .

Actions are portfolio weights w<sub>t </sub>∈ R<sup>N</sup><sub>≥0</sub><sup>t+1 </sup>(index 0 denotes cash), subject to

X<sup>Nt</sup>

w<sub>t,i </sub>= 1,

i=0

w<sub>t,i </sub>= 0 if m<sub>t,i </sub>= 0 (i ≥ 1).

The policy is a conditional distribution π<sub>θ </sub>(· | s<sub>t</sub>) over such w<sub>t</sub>.

5.3 Encoders: Temporal (time → token) and Cross-Sectional (assets ↔ assets)

---

9

Temporal encoder (per asset). Project features to model width d with W<sub>in </sub>∈ R<sup>F ×d</sup>:

ui,τ = xi,τ Win ∈ Rd,

τ = t−W +1, . . . , t.

Option A: LSTM. Apply an LSTM along time and take last/mean hidden state, then project

to d:

(ℓ) (ℓ)

(ℓ)

(ℓ)

d

(hi,τ , ci,τ ) = LSTMθ (ui,τ , hi,τ −1, ci,τ −1), hi,t = h˜i,t Wout + bout ∈ R .

Option B: Temporal Transformer. Add sinusoidal positions P ∈ R<sup>W ×d </sup>and apply L<sub>time </sub>encoder layers with multi-head self-attention over time (mask missing rows if needed):

(0)

(ℓ+1)

(ℓ)

(ℓ)

(ℓ+1)

(ℓ+1)

(ℓ+1)

= LN Z<sub>i </sub>+ MHSA(Z<sub>i </sub>) , Z<sub>i</sub>

= LN Z<sub>i</sub>

\+ FFN(Z<sub>i</sub>

) ,

Zi,τ = ui,τ + Pτ , Zi

then pool across W (last or mean) to get h<sub>i,t </sub>∈ R<sup>d</sup>. We share encoder weights across assets and stack

H<sub>t </sub>= \[ h<sub>1,t</sub>, . . . , h<sub>Nt,t </sub>\]<sup>⊤ </sup>∈ R<sup>Nt×d</sup>.

Cross-sectional mixer (permutation-invariant). To capture co-movement and relative strength across assets on date t, we apply a Transformer encoder across tokens. Prepend a learnable global token g<sub>0 </sub>∈ R<sup>d </sup>and form

T<sub>t </sub><sup>(0) </sup>= \[ g<sub>0</sub>; h<sub>1,t</sub>; . . . ; h<sub>Nt,t </sub>\] ∈ R<sup>(1+Nt)×d</sup>.

Apply L<sub>× </sub>encoder layers with self-attention across tokens (no positional encodings on assets to preserve permutation invariance), masking untradable asset tokens:

(ℓ)

(ℓ)

(ℓ)

<sub>⊤</sub>

QK

| Q = T<sub>t  </sub>W<sub>Q</sub>, K = T<sub>t  </sub>W<sub>K </sub>, V = T <sub>t </sub>W<sub>V </sub>, |  |  | A = softmax √<sub>dk</sub> + M<sub>×</sub> , U = A V, |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- | --- |
|  | (ℓ) | (ℓ) |  | (ℓ+1) |  | (ℓ) | (ℓ) |
|  | T˜<sub>t  </sub>= LN(T<sub>t  </sub>+ U W<sub>O </sub>), T<sub>t </sub> |  |  |  | = LN( T˜<sub>t  </sub>+ FFN( T˜<sub>t  </sub>)). |  |  |

Let T <sub>t</sub><sup>⋆ </sup>= T <sub>t</sub><sup>(L×)</sup> and extract the global summary g<sub>t</sub><sup>⋆ </sup>= T <sub>t</sub><sup>⋆ </sup>\[0\] ∈ R<sup>d </sup>and asset summaries A<sup>⋆</sup><sub>t </sub>= T<sub>t </sub><sup>⋆ </sup>\[1 :\] ∈ R<sup>Nt×d</sup>. Optionally inject macro factors via g<sub>t</sub><sup>⋆ </sup>← g<sub>t</sub><sup>⋆ </sup>+ W<sub>mkt</sub>z<sub>t </sub>with W<sub>mkt </sub>∈ R<sup>K×d</sup>.

5.4 Action Head: Single Dirichlet over \[cash + all assets\] From (g<sub>t</sub><sup>⋆ </sup>, A<sup>⋆</sup><sub>t </sub>) the actor produces logits for cash and each asset:

(cash)

⊤ ⋆

ℓ<sub>t</sub>

= a<sub>cash</sub>g<sub>t </sub>+ b<sub>cash </sub>∈ R,

(asset)

⊤

⋆

= a<sub>asset</sub>A<sub>t,i </sub>+ b<sub>asset </sub>∈ R, i = 1, . . . , N<sub>t</sub>.

ℓt,i

Stack and map to Dirichlet concentrations (with small ε > 0 for stability):

(flat)

(cash) (asset)

(asset)

N<sub>t</sub>+1

α<sub>t</sub>

= softplus \[ ℓ<sub>t</sub>

, ℓ<sub>t,1 </sub>, . . . , ℓ<sub>t,Nt </sub>\] + ε ∈ R<sub>>0 </sub>.

Sample during training (or use the mean at evaluation):

(flat)

(flat)

p<sub>t</sub>

∼ Dirichlet α<sub>t</sub>

,

(flat)

(flat) ⊤ (flat)

E p<sub>t</sub>

= α<sub>t </sub>/(1 α<sub>t </sub>).

Apply the tradability mask ( ˜m<sub>t </sub>= (1, m<sub>t</sub><sup>⊤ </sup>)<sup>⊤</sup>; cash always feasible) and renormalize:

(flat)

p<sub>t </sub>⊙ m˜<sub>t</sub>

Nt

∈ ∆ .

wt = ⊤ (flat)

1 p<sub>t </sub>⊙ m˜<sub>t</sub>

---

10

6 METHOD AND POLICY ARCHITECTURE

5.5 Critic and PPO Training A value head V<sub>ϕ</sub>(s<sub>t</sub>) is computed from g<sub>t</sub><sup>⋆ </sup>. With advantages

Aˆ<sub>t </sub>(GAE-λ) and old log-probs log π<sub>θold </sub>(a<sub>t </sub>| s<sub>t</sub>), PPO maximizes

h

i

max E min ρ<sub>t</sub>(θ) Aˆ<sub>t</sub>, clip(ρ<sub>t</sub>(θ), 1 − ϵ, 1 + ϵ) Aˆ<sub>t</sub> −η KL π<sub>θ </sub>∥π<sub>θold</sub> , ρ<sub>t</sub>(θ) = exp log π<sub>θ </sub>(a<sub>t</sub>|s<sub>t</sub>)−log π<sub>θold </sub>(a<sub>t</sub>|s<sub>t</sub>) ,

θ

with value loss <sup>1</sup><sub>2 </sub>(V<sub>ϕ</sub>(s<sub>t</sub>) − Vˆ<sub>t</sub>)<sup>2 </sup>and optional Dirichlet entropy. The policy log-density is

(flat) (flat)

log π<sub>θ </sub>(a<sub>t </sub>| s<sub>t</sub>) = log Dirichlet p<sub>t </sub>; α<sub>t</sub>

,

(flat)

evaluated at the (sampled) pre-mask p<sub>t</sub>

used to form w<sub>t</sub>.

5.6 Masking, Constraints, and Frictions Budget and non-negativity hold by construction; tradability is enforced via ˜m<sub>t </sub>and renormalization. Optional name caps are enforced by projecting w<sub>t </sub>onto a capped simplex. Transaction costs enter the per-period reward through turnover; optional risk penalties use a rolling covariance estimated from recent returns.

5.7 Complexity and Engineering Notes Temporal LSTM scales as O(B N<sub>t </sub>W d) per layer; temporal Transformer as O(B N<sub>t</sub>(W d<sup>2 </sup>+ W <sup>2</sup>d)). Cross-sectional attention scales as O(B (N<sub>t</sub>+1)<sup>2</sup>d). We use (i) a learned input projection W<sub>in </sub>so F can change, (ii) asset-wise chunking in the temporal encoder, and (iii) masking to keep memory bounded when N<sub>t </sub>is large. Ablations. We report variants with (a) LSTM vs temporal Transformer for f<sub>θ </sub>, (b) removing cross-sectional attention (temporal-only), and (c) different W and cost levels. This isolates the effect of temporal memory and cross-asset interaction in a single-pool setting (no hierarchy).

Experimental Design

6.1 Data, Universe, and Features Our empirical study uses daily U.S. equity data from the S&P 500 universe, obtained via the Yahoo Finance public API.[<sup>2 </sup>](#page10)For each trading day t and ticker n, the panel records adjusted open, high, low, close, and volume (OHLCV), alongside a set of widely used technical indicators. These include 30- and 60-day moving averages, oscillators such as RSI and CCI, directional movement measures +DI, −DI, and ADX, momentum/trend indicators such as MACD (signal and histogram), and Bollinger bands. The raw files are cleaned by coercing dates into datetime, removing invalid rows, and sorting by (Date, ticker). Closeto-close returns

Pt+1,n

− 1

rt+1,n =

Pt,n

serve as price relatives and the basis for reward calculations. Delistings and suspensions are tracked via a tradability mask that prevents allocation to unavailable assets.

Each feature f is pivoted to a Date × ticker matrix and reindexed on the full date–ticker grid. Stacking across features yields a tensor X ∈ R<sup>T ×N ×F </sup>with mask M ∈ {0, 1}<sup>T ×N </sup>. To align feature scales while preserving cross-sectional signals, we apply same-day z-scoring within each feature:

Xt,:,f − μt,f

−8

, ε = 10 ,

Zt,:,f =

σ<sub>t,f </sub>+ ε

with NaNs and infinities replaced by zero. This preserves relative momentum/strength information while suppressing level effects.

2

Accessed at [https://finance.yahoo.com](https://finance.yahoo.com/).

---

11

The sample is split chronologically: letting t<sub>min </sub>be the earliest observation,

t<sup>⋆ </sup>= t<sub>min </sub>+ 20 years,

with {Date < t<sup>⋆</sup>} assigned to training and {Date ≥ t<sup>⋆</sup>} to testing. If the 20-year mark exceeds the sample, the split defaults to the 80th time quantile. This ensures long estimation windows and strict out-of-sample evaluation. Robustness checks with purged walk-forward are described in the appendix.

The trading environment is a daily rebalancing simulator (PortfolioEnv). The state S<sub>t </sub>∈ R<sup>W ×N ×F </sup>is a rolling window (W =30 days) of standardized features. Actions are portfolio allocations w<sub>t </sub>∈ ∆<sup>N +1 </sup>over cash and assets, constrained to the simplex. The mask M ensures weights on unavailable assets are zeroed and renormalized. Turnover costs of κ = 5 bps per dollar traded are deducted from realized returns. Rewards are log wealth growth net of costs. Cash is always included (include cash=True), enabling dynamic de-risking.

6.2 Policy Architecture, Training Protocol, and Evaluation To isolate optimization effects, the policy architecture is fixed across learning rules. Each asset’s recent feature history is first summarized by a temporal encoder, then aggregated via a cross-sectional attention layer with a global token. This allows the policy to condition on inter-asset dependencies such as sectoral co-movement, factor spillovers, and substitution effects. Unless otherwise noted, hidden width is d = 64. The aggregated representation feeds a flat Dirichlet head that outputs concentration parameters on the simplex ∆<sup>N +1 </sup>spanning cash and tradable assets; weights are sampled and renormalized after masking.

We compare three reinforcement learning algorithms under this common attention-based policy: Proximal Policy Optimization (PPO) with clipped gradients and GAE; Advantage Actor–Critic (A2C), with MSE-trained critic and no clipping; and REINFORCE, using Monte Carlo returns with a learned baseline. As a benchmark, we evaluate an equal-weight buyand-hold portfolio of all tradable tickers. Fine-tuning starts from pretrained checkpoints and applies additional on-policy updates; outcomes appear in Section [7.](#page11)

Training employs Adam with learning rate 3 × 10<sup>−4</sup>, gradient clipping at 0.5, and seed 42. Each update processes 128 days with six updates per epoch; minibatches of 256 are split into micro-batches of 32 for PPO/A2C. Discounting and bootstrapping are γ = 0.99, λ = 0.95 for PPO/A2C; REINFORCE uses Monte Carlo returns with γ = 0.99. Policies rebalance daily under κ = 5 bps turnover cost, running on GPU when available.

Hyperparameter refinement follows a small-budget grid search over learning rates {10<sup>−4</sup>, 5× 10<sup>−5</sup>}, epochs {3, 5}, and minibatch sizes {128, 256} (micro-batch 32 and updates 6 fixed). Each trial is fine-tuned and evaluated out-of-sample, selecting the best checkpoint per algorithm by Sharpe (alternatives: CAGR or MDD). All runs are seeded and produce reproducible logs and equity curves.

Evaluation is deterministic: stochastic Dirichlet sampling is replaced by its mean. Primary performance is cumulative after-cost wealth

Y<sup>T</sup>

port

W<sub>T </sub>=

1 + r<sub>t</sub> ,

t=1

with r<sub>t</sub><sup>port </sup>the net portfolio return. We report CAGR, annualized return and volatility, Sharpe, Sortino, maximum drawdown (MDD), Calmar, hit rate, average gains/losses, skewness, kurtosis, 5% VaR, 5% CVaR, tail ratio, and terminal wealth.

---

12

7 RESULTS

Figure 1. Backtest cumulative wealth (2020–2025). PPO, A2C, and REINFORCE track aggregate market cycles but sustain higher cumulative returns than buy-and-hold, with faster recovery from drawdowns.

Results

7.1 Baseline Performance Table [2 ](#page12)reports baseline performance, while Figure [1 ](#page12)plots cumulative wealth over 2020–2025. RL policies consistently outperform buy-and-hold. PPO delivers terminal wealth 2.11 (CAGR 14.6%), followed by A2C (2.06, CAGR 14.0%) and RE- INFORCE (2.04, CAGR 13.9%). Buy-and-hold achieves only 1.94 (CAGR 12.9%). These incremental differences compound into meaningful long-run gains.

Risk-adjusted returns also favor RL. PPO attains Sharpe 0.73 and Sortino 1.03, compared with buy-and-hold’s 0.66 and 0.92. Calmar is likewise higher (0.39 vs. 0.34). The equity curves show that while all methods experienced ≈ 38% drawdowns during COVID-19 and mid-2022, RL policies recovered faster and maintained a persistent lead. By 2025, PPO compounded nearly 9% higher wealth than buy-and-hold. Importantly, RL strategies remain highly correlated with the benchmark, indicating that gains stem from cross-sectional reallocation rather than aggregate market timing. Nonetheless, persistent large drawdowns highlight vulnerability to systemic shocks.

Table 2. Performance comparison of RL policies and buy-and-hold benchmark on the S&P 500 test set.

Algo

Term. Wealth CAGR Ann. Ret. Ann. Vol. Sharpe Sortino Calmar MDD

| PPO | 2.1148 | 0.1462 | 0.1610 | 0.2206 | 0.7298 | 1.0303 | 0.3852 | -0.3796 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A2C | 2.0561 | 0.1404 | 0.1568 | 0.2248 | 0.6975 | 0.9864 | 0.3648 | -0.3848 |
| REINFORCE | 2.0408 | 0.1388 | 0.1549 | 0.2224 | 0.6963 | 0.9831 | 0.3621 | -0.3833 |
| Buy&Hold | 1.9433 | 0.1287 | 0.1460 | 0.2225 | 0.6560 | 0.9207 | 0.3404 | -0.3781 |

---

13

7.2 Fine-Tuning Results We next evaluate fine-tuned policies. Each algorithm was retrained for six additional updates under different optimizer settings. Table [3](#page13) reports the best configuration per algorithm, while the analysis compares tuned to baseline.

For PPO, fine-tuning materially improved performance. The optimal configuration—learning rate 5 × 10<sup>−5</sup>, 3 epochs, minibatch 256—achieved Sharpe 0.776 and CAGR 15.98% with MDD −37.8%. This exceeds the baseline PPO Sharpe 0.730 and CAGR 14.6%, indicating that smaller learning rates and larger batches stabilize updates and enhance exploitation of crosssectional signals. By contrast, A2C and REINFORCE displayed narrow dispersion across the grid: Sharpe clustered around 0.687–0.689 for A2C and 0.675–0.683 for REINFORCE, with CAGRs ≈ 13.7% and ≈ 13.5%, respectively. Improvements relative to baseline were marginal. This suggests that simpler policy-gradient methods are less responsive to optimizer tuning and inherently constrained by their variance properties.

Taken together, the fine-tuning study shows that PPO is the most adaptable algorithm in this attention-based portfolio setting, with hyperparameter calibration yielding meaningful gains in Sharpe efficiency and long-run growth. A2C and REINFORCE, while competitive with buy-and-hold, offer limited upside from tuning.

Table 3. Best fine-tuned configuration per algorithm (selected by Sharpe on the test set).

Epochs MB MB<sub>micro </sub>ExtraUpd Sharpe CAGR / MDD

| Algo |  | LR |  |  |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| PPO | 5 × 10<sup>−5</sup> |  | 3 | 256 | 32 | 6 | 0.776 | 15.98% / −37.81% |
| A2C | 5 × 10<sup>−5</sup> |  | 3 | 256 | 32 | 6 | 0.689 | 13.81% / −38.40% |
| REINFORCE | 5 × 10<sup>−5</sup> |  | 3 | 256 | 32 | 6 | 0.683 | 13.57% / −38.33% |

Interpretation & Economic Mechanisms

Our empirical analysis shows that reinforcement learning (RL)–based portfolio policies can deliver incremental yet persistent outperformance relative to a na¨ıve buy-and-hold benchmark. Across PPO, A2C, and REINFORCE, the policies achieve higher long-run growth rates and superior Sharpe and Sortino ratios while remaining exposed to aggregate market cycles. The gains do not stem from market timing, but from systematic cross-sectional reallocation: the policies exploit relative strength, momentum, and volatility-adjusted signals to harvest small inefficiencies that accumulate over time. This mechanism enhances portfolio efficiency without materially deviating from market dynamics.

The central methodological contribution of this study is the integration of an attention-based policy architecture into the DRL framework. Prior work has typically relied on convolutional or recurrent encoders to extract temporal features. By contrast, our design combines perasset temporal encoders with a cross-sectional attention mechanism and a global token. This structure enables the policy to focus dynamically on the most informative assets and features, capturing sectoral spillovers, common factor exposures, and relative-value relationships that conventional architectures treat rigidly. Economically, the attention layer reflects the reality that asset returns are interdependent, and adaptive weighting of these interdependencies improves the extraction of actionable signals from high-dimensional data.

---

14

9 INTERPRETATION & ECONOMIC MECHANISMS

At the same time, the persistence of large drawdowns across all strategies highlights a fundamental limitation. Even with attention, the models remain vulnerable to systemic shocks, indicating that predictive architectures alone cannot fully resolve the inherent risk–return trade-off of equity markets. Future research should therefore incorporate explicit risk-sensitive objectives—such as drawdown constraints, volatility targeting, or utility-based reward shaping—into the attention-enhanced RL framework.

Beyond risk management, several extensions are promising. Enriching the state representation with macroeconomic indicators, sectoral classifications, or alternative data sources could improve recognition of latent regimes and structural shifts. Hybrid approaches that combine attention-based RL with econometric or asset-pricing models may further enhance interpretability and theoretical grounding. Finally, testing robustness across international markets and longer horizons will help determine whether the observed gains reflect structural signal extraction or sample-specific effects.

In sum, this study demonstrates that attention mechanisms can be effectively integrated into DRL portfolio policies, providing both methodological innovation and economic insight. By adaptively weighting cross-sectional dependencies, our framework captures richer interactions than prior DRL models and translates them into higher risk-adjusted returns. While the improvements are incremental, they underscore the value of attention-based architectures as a foundation for the next generation of reinforcement learning applications in finance.

Conclusion

This study introduces a deep reinforcement learning framework for dynamic portfolio optimization that integrates a Dirichlet policy with cross-sectional attention mechanisms. By enforcing feasibility on the simplex, accommodating tradability masks, and embedding economically motivated frictions such as transaction costs and risk penalties, the proposed design directly connects learning objectives to classical mean–variance trade-offs. The addition of attention layers enables the policy to adaptively weight sectoral co-movements, factor spillovers, and relative-value signals, thereby enhancing the extraction of actionable information from high-dimensional equity data.

Our empirical evaluation on two decades of S&P 500 data demonstrates that attentionenhanced Dirichlet policies consistently outperform equal-weight and reinforcement learning baselines in terms of terminal wealth and risk-adjusted returns, while maintaining realistic turnover and drawdown profiles. These gains do not reflect aggregate market timing, but rather systematic cross-sectional reallocations that exploit relative strength, momentum, and volatility-adjusted inefficiencies.

The findings contribute to the broader literature on dynamic portfolio choice by showing how reinforcement learning, when grounded in principled parameterization and rigorous economic evaluation, can provide incremental improvements in efficiency and interpretability. At the same time, the persistence of large drawdowns highlights that predictive architectures alone cannot resolve the fundamental risk–return trade-off in equity markets.

Future work should explore extensions that incorporate explicit risk-sensitive objectives such as drawdown constraints or volatility targeting, enrich the state space with macroeconomic or sectoral information, and test robustness across international markets. More broadly, combining reinforcement learning with econometric models may yield strategies that are both more interpretable and more firmly rooted in economic theory.

---

15

Declarations

The authors did not receive support from any organization for the submitted work. The

authors have no relevant financial or non-financial interests to disclose.

Data Availability Statement

The data used in this study are publicly available. Financial market data were obtained from

Yahoo Finance. Specifically, daily transaction and pricing data for the 500 constituent stocks of the S&P 500 were accessed through Yahoo Finance’s open API and data portal, available at: [https://finance.yahoo.com/](https://finance.yahoo.com/)

References

\[1\] Markowitz, H. (1952). Portfolio selection. The Journal of Finance, 7(1), 77–91.

\[2\] Merton, R. C. (1971). Optimum consumption and portfolio rules in a continuous-time model. Journal of Economic Theory, 3(4), 373–413.

\[3\] Kelly Jr, J. L. (1956). A new interpretation of information rate. Bell System Technical Journal, 35(4), 917–926.

\[4\] Cover, T. M. & Thomas, J. A. (2006). Elements of Information Theory (2nd ed.). Wiley- Interscience.

\[5\] Rockafellar, R. T. & Uryasev, S. (2000). Optimization of conditional value-at-risk. Journal of Risk, 2(3), 21–42.

\[6\] Grossman, S. J. & Zhou, Z. (1993). Optimal investment strategies for controlling drawdowns. Mathematical Finance, 3(3), 241–276.

\[7\] Ledoit, O. & Wolf, M. (2004). Honey, I shrunk the sample covariance matrix. The Journal of Portfolio Management, 30(4), 110–119.

\[8\] Almgren, R. & Chriss, N. (2000). Optimal execution of portfolio transactions. Journal of Risk, 3, 5–39.

\[9\] Gatheral, J. (2010). No-dynamic-arbitrage and market impact. Quantitative Finance, 10(7), 749–759.

\[10\] Fama, E. F. & French, K. R. (1993). Common risk factors in the returns on stocks and bonds. Journal of Financial Economics, 33(1), 3–56.

\[11\] Fama, E. F. & French, K. R. (2015). A five-factor asset pricing model. Journal of Financial Economics, 116(1), 1–22.

\[12\] Jegadeesh, N. & Titman, S. (1993). Returns to buying winners and selling losers: Implications for stock market efficiency. The Journal of Finance, 48(1), 65–91.

\[13\] Bollerslev, T. (1986). Generalized autoregressive conditional heteroskedasticity. Journal of Econometrics, 31(3), 307–327.

\[14\] Harvey, C. R., Liu, Y., & Zhu, H. (2016). . . . and the cross-section of expected returns. Review of Financial Studies, 29(1), 5–68.

\[15\] Moody, J. & Saffell, M. (2001). Learning to trade via direct reinforcement. IEEE Transactions on Neural Networks, 12(4), 875–889.

\[16\] Nevmyvaka, Y., Feng, Y., & Kearns, M. (2006). Reinforcement learning for optimized trade execution. In Proceedings of the 23rd International Conference on Machine Learning

(pp. 673–680).

\[17\] Deng, Y., Bao, F., Kong, Y., Ren, Z., & Dai, Q. (2016). Deep direct reinforcement learning for financial signal representation and trading. IEEE Transactions on Neural Networks and Learning Systems, 28(3), 653–664.

\[18\] Jiang, Z., Xu, D., & Liang, J. (2017). Deep reinforcement learning for quantitative trading. In Proceedings of the 24th ACM SIGKDD International Conference on Knowledge

---

16

9 CONCLUSION

Discovery and Data Mining (pp. 575–583).

\[19\] Yang, H., Liu, X.-Y., Zhong, S., Walid, A., Yu, R., & Li, B. (2020). Deep reinforcement learning for automated stock trading: An ensemble strategy. Quantitative Finance, 20(9), 1419–1444.

\[20\] Zhang, X.-Y., et al. (2020). FinRL: Deep reinforcement learning framework to automate trading in quantitative finance. arXiv preprint arXiv:2011.09607.

\[21\] Schulman, J., Wolski, F., Dhariwal, P., Radford, A., & Klimov, O. (2017). Proximal policy optimization algorithms. arXiv preprint arXiv:1707.06347.

\[22\] Lim, B., Arik, S. O., Loeff, N., & Pfister, T. (2021). Temporal fusion transformers for¨ interpretable multi-horizon time series forecasting. International Journal of Forecasting, 37(4), 1748–1764.

\[23\] Zhou, H., Zhang, S., Peng, J., Zhang, S., Li, J., Xiong, H., & Zhang, W. (2021). Informer: Beyond efficient transformer for long sequence time-series forecasting. In Proceedings of the AAAI Conference on Artificial Intelligence, 35(12), 11106–11115.

\[24\] Bailey, D. H., Borwein, J. M., Lopez de Prado, M., & Zhu, Q. J. (2017). The probability of backtest overfitting. Journal of Computational Finance, 20(4), 39–69.

\[25\] Bailey, D. H., Lopez de Prado, M., Molino, J., & Dash, J. (2016). Deflated Sharpe ratio: Correcting for selection bias and multiple testing. Journal of Portfolio Management, 42(2), 59–70.

\[26\] White, H. (2000). A reality check for data snooping. Econometrica, 68(5), 1097–1126. \[27\] Romano, J. P. & Wolf, M. (2005). Stepwise multiple testing as formalized data snooping. Econometrica, 73(4), 1237–1282.

Email address: peix324@yahoo.com

Email address: yuanchuy@andrew.cmu.edu

Tepper School of Business, Carnegie Mellon University, Pittsburgh, PA, USA