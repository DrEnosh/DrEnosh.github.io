# MixShift

[Demo](https://drenosh.github.io/mixshift/) · [Portfolio](../README.md#interactive-projects)

Explore Simpson’s paradox in two synthetic periods of 10,000 insurance claims each.

## Try it

1. Both category denial rates fall, but the higher-denial inpatient category grows from 20% to 70% of claims. Overall denials rise from 8.80% to 12.40%.
2. Move the inpatient share to 40% to match the original overall rate. Select **Use period A’s mix** to see the new rates at the original weights. Overall denials now fall to 6.40%.
3. Adjust either rate to find a scenario with no possible crossover. Export the two rows of counts and signed contributions to CSV. Reset restores the example.

## Method

Each category contributes its share times its denial rate to the total. The symmetric Kitagawa decomposition splits the change into two effects. With shares as fractions and rates as percentages, sum each expression over categories to obtain percentage points.

- Mix effect = change in share × mean of the two rates.
- Rate effect = change in rate × mean of the two shares.

The default effects of +6.50 and −2.90 add to +3.60 points. Fixing the mix at A gives a different rate comparison because the symmetric method splits the interaction equally. The crossover solves a linear weighted average for the inpatient share in B. The display rounds independently, and bars rescale with the current effects.

## Assumptions and limits

Categories are mutually exclusive and exhaustive. Whole percentage inputs give integer counts. There is no sampling model, confounder adjustment or causal interpretation. The reversal flag requires strict changes in both categories opposite to the overall change. This teaching example cannot assess insurance decisions or real portfolios.

Open index.html locally. Run `node --test engine.test.js` in this folder with Node.js 20 or newer.
