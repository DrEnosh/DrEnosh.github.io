# AlignLab

[Demo](https://drenosh.github.io/alignlab/) · [Project directory](../README.md#interactive-projects)

Investigate the effect of one incorrectly marked point on two simulated scan outlines. Everything is generated locally.

## Try it

The moving phantom starts rotated 18 degrees and shifted by (14, −9) pixels. Its B mark is misplaced by another 24 pixels horizontally. Inspect the original and fitted overlays, then select B under residuals. Excluding B reduces target error from 4.71 pixels to zero within numerical precision. Select it again or try excluding a different point. CSV contains original and transformed coordinates for all six pairs, including the omitted one.

## Method

The solver centers paired landmarks, then uses atan2 of summed cross products and summed dot products to recover the least-squares planar rotation. Translation maps the rotated moving centroid onto the fixed centroid. Coordinates have positive y downwards, so positive angles appear clockwise.

Fit RMS is the root mean squared distance over included pairs. Each residual is a Euclidean distance to the corresponding fixed point. The crosshair is a separate known point that never enters the fit. Its error is the distance after alignment. The overlay selector does not change the fit.

## Limits and tests

This rigid 2D experiment assumes known correspondence, square pixels and one synthetic marking error. The shapes have no anatomical or diagnostic meaning. Real images can deform and have unknown target locations. A low residual alone cannot validate an alignment.

Open index.html directly. From this folder run `node --test engine.test.js` using Node.js 20 or newer.
