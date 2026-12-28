# SliceDeck

[Demo](https://drenosh.github.io/slicedeck/) · [Project directory](../README.md#interactive-projects)

Explore through-plane interpolation with linked axial, coronal and sagittal views of a synthetic volume. Open index.html in a browser. No build step or image files are required.

## Try it

1. Start on the small bead at (63, 47, 54). Spacing 6 captures its center in one of 17 slices. Change spacing to 12. The planes at Z 48 and 60 miss the bead, so its center drops from 255 to 36.
2. Select **Absolute error** to display differences in orange. Compare linear and nearest sampling along the shell and the slanted rod. Set spacing to 1 to remove reconstruction error.
3. Tap any plane to change its two coordinates or use the X, Y and Z sliders with arrow keys. **Find bead** restores the location while retaining your settings.

## Method and limits

The reference is a 97 × 97 × 97 grid with integer coordinates from 0 through 96. A deterministic geometric function defines each voxel. Only regularly spaced axial planes are stored for reconstruction. X and Y stay on the original grid. At a fractional layer index with fractional part t, linear sampling uses (1 − t) × lower + t × upper. Nearest chooses the upper layer on a tie. The final plane is sampled directly.

Mean absolute error averages all 9,409 absolute intensity differences per view before rounding. The reference supplies the error calculation and never fills missing slices. The display uses 8-bit intensities, with no physical calibration, acquisition noise, slice averaging or anatomical orientation conventions. This experiment cannot validate a scanner, diagnose findings or recover unseen anatomy.

## Tests

Run `node --test engine.test.js` in this directory with Node.js 20 or newer. Tests cover interpolation weights, boundary layers, view alignment, missing detail and the full-density control.
