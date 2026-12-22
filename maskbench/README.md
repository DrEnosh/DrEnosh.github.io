# MaskBench

[Demo](https://drenosh.github.io/maskbench/) · [Portfolio](../README.md#interactive-projects)

Inspect a binary segmentation at pixel level. Switch between the synthetic slice, prediction scores and error overlay. Toggle the distant false positive to see why high overlap can coexist with a large boundary error. Save PNG exports the current 128 × 128 view.

## Method

The reference is an irregular ellipse. A translated, slightly enlarged shape generates a smooth score field with an optional second peak. A pixel enters the mask at or above the cutoff. Search maximizes Dice over 17 cutoffs from 10% to 90% and keeps the lowest tied cutoff.

- Dice is twice the shared area divided by the sum of the mask areas.
- Boundary pixels have at least one of four orthogonal neighbors outside the mask. For each boundary pixel, the engine finds the nearest opposite boundary pixel by Euclidean distance, in both directions.
- Boundary match is the fraction of those distances within tolerance. Worst gap is the maximum, also called the symmetric Hausdorff distance. Tolerance changes only the match fraction.

## Limits and tests

The phantom assumes square pixels and uses invented intensities. Scores come from a formula. Tuning on this same slice is optimistic and provides no evidence of clinical performance. The exhaustive distance calculation is intended for small grids.

Open index.html directly. From this folder run `node --test engine.test.js` with Node.js 20 or newer.
