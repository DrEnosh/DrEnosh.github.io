# GradePair

[Demo](https://drenosh.github.io/gradepair/) · [Project directory](../README.md#interactive-projects)

Explore how two reviewers agree on the quality of 100 fictional scans. The data consist only of synthetic counts. Neither reviewer is treated as a reference standard.

## Walkthrough

Compare Balanced grades with Mostly poor. Exact agreement stays at 80%, while unweighted Cohen’s kappa falls from 0.699 to 0.164 because expected agreement increases. Try squared distance on the extreme disagreement preset. Select a nonempty cell and reassign one B rating. Undo restores a previous matrix. Switching pattern clears edits. CSV exports all nine counts and the selected penalty.

## Calculation

For grades numbered 0–2, equal penalties charge one for any mismatch. Linear and squared penalties use the absolute grade difference divided by two, then raised to power one or two. Observed disagreement is the mean penalty. Expected disagreement uses independent draws from the two empirical grade distributions. The displayed agreements are one minus those disagreements. Kappa equals one minus observed disagreement divided by expected disagreement. A zero denominator gives an undefined result.

The seeded bootstrap resamples 100 intact grade pairs with replacement 1,000 times. The interval uses nearest-rank 2.5th and 97.5th percentiles of defined draws. Sparse matrices can give unstable intervals. This assumes independent cases and does not account for shared acquisition conditions. Agreement cannot determine accuracy or validate clinical practice.

## Run and test

Open index.html directly. With Node.js 20 or newer run `node --test engine.test.js` from this folder.
