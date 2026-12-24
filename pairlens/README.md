# PairLens

[Open the demo](https://drenosh.github.io/pairlens/) · [Project directory](../README.md#interactive-projects)

Compare two simulated classifiers on the same claim packets. A positive call means an attachment appears to be missing. Inspect each model's errors and see how changing the reference label affects the result.

## Try it

- Start at 50%. B corrects 17 of A's errors and introduces seven. That is ten more correct calls out of 96. The paired test uses the 24 disagreements.
- Choose **Fax**. Both models get 21 of 32 right, yet they disagree on ten packets. Select either disagreement group and use the arrows to inspect individual scores.
- **Flip reference** moves the selected packet into its new group. **Restore label** undoes that edit. Edits follow packets across channel and cutoff changes until reset or reload.
- **Export cases** saves the visible cohort, original and current labels, scores and outcomes. Gain and loss are from B's perspective.

## Compare unequal costs

Choose a penalty for missing an attachment. Each false alarm costs one point. The search evaluates 13 shared cutoff choices from 20% to 80% in steps of five for each model and selects the lowest cutoff among ties. Apply either result to compare both models at that cutoff. Channel filters and edited labels affect the calculation. These are invented weights. Tuning on this same cohort is optimistic and the paired test still measures unweighted disagreements.

## Method and assumptions

A seeded generator assigns each of 96 fictional packets a channel, a binary reference and a shared latent signal. Two different noise levels produce correlated scores. B has more noise on faxes. Scores are rounded to whole percentages before applying the inclusive cutoff.

The accuracy change in percentage points is 100 times (gains − losses) divided by the cohort size. Under the null of equal marginal accuracy and independent pairs with equally likely disagreement directions, the number of gains conditional on n disagreements follows Binomial(n, 0.5). The exact two-sided McNemar calculation starts at 2⁻ⁿ and sums successive terms through the smaller count. It doubles that tail and caps at one. With no disagreements it returns one.

## Limits

Only the generated packets are supported. Scores come from a simulator and have no empirical calibration. The test treats packets as independent, gives both error types equal weight and assumes a fixed evaluation plan. Repeated comparisons, threshold exploration and label edits are illustrative. A high p-value cannot establish equivalence. No real files are collected or claims assessed.

## Run and test

Open `index.html` locally. From this folder run `node --test engine.test.js` with Node.js 20 or newer. Tests include brute-force enumeration of small null distributions and checks of the interactive examples.
