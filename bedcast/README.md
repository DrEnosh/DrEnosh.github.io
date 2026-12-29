# BedCast

[Demo](https://drenosh.github.io/bedcast/) · [Project directory](../README.md#interactive-projects)

Explore the exact probability distribution of bed demand at one future census. The ward, occupants and probabilities are invented.

## Try it

At 26 beds, the default mean demand is 24.71, yet the probability of exceeding capacity is 23.9%. Inspect individual counts by tapping a bar or moving the slider. **Use target capacity** changes capacity to 29, the smallest value meeting the 5% limit. Compare a higher chance of a busy day with a slowdown in discharges. Export CSV saves ordinary, busy and mixed probability masses and the shortfall for each demand count.

## Algorithm and assumptions

Twelve of 24 occupants stay for certain. Another twelve have individual discharge probabilities. A slowdown of 20% multiplies each discharge probability by 0.8. Ten possible arrivals have individual admission probabilities. A busy day adds 35 percentage points to the slowdown, capped at 100%, and closes 45% of the gap between each arrival probability and one.

Within each scenario, stays and admissions are independent Bernoulli events. Starting with mass one at zero, each event of probability q sends a fraction q of each mass to the next count and leaves the remainder in place. The result is a Poisson-binomial distribution shifted by the twelve fixed beds. The two scenarios are mixed after this calculation, so the common busy-day event can affect several occupants at once.

Shortage risk sums mass strictly above capacity. Mean beds short averages positive excess across all outcomes, including days with zero excess. A reverse tail scan finds the smallest capacity satisfying the selected limit.

## Interpreting shortages

Compare shortage risk on a busy day with the share of shortages that occur on busy days. The latter uses Bayes’ rule, multiplying the busy-day probability by its shortage risk and dividing by overall shortage risk. The two scenario risks describe hypothetical days even when one has zero weight. Mean beds short on shortage days divides the unconditional mean shortfall by the shortage probability. At 34 beds no shortage is possible, so both conditional results display a dash. The CSV contains the original probability masses for reproducing these calculations.

## Limits and testing

One snapshot ignores within-day peaks, staff availability, different bed types, transfer constraints and dependence beyond the two scenarios. This is a teaching example without operational validation.

Open index.html locally. Run `node --test engine.test.js` from this folder on Node.js 20 or newer. Tests compare the recurrence with exact enumeration on a small example and verify target minimality across scenario combinations.
