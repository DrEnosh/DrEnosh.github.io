# Rayloom

[Launch the CT reconstruction lab](https://drenosh.github.io/rayloom/)

Reconstruct a 192 × 192 synthetic slice in the browser. Each of the three invented test objects is a collection of ellipses with known densities. All images are calculated locally. No scans are uploaded and no data files are required.

## Comparing filters at the same angle

Pause the scan or use the timeline. **Compare filters** pauses playback and reports all three RMSE values at that exact view, including the same detector noise. Changing **Reconstruction** keeps the current view. Changing the object, view count or noise starts a new experiment at the full scan. Moving the timeline clears the old comparison.

## Experiments

- Select 12 views and press **Replay scan** to see how sparse angles produce streaks. Increase to 180 views and compare the error map.
- Select **Resolution target** and high noise. Toggle between the Ram-Lak and smoothed ramp filters. Watch the smallest dots as smoothing suppresses noise.
- Drag the timeline backward. The reconstruction is regenerated from that prefix of projections. Save a PNG to compare intermediate frames.

For the default head phantom with noise off, the full Ram-Lak reconstruction has an RMSE of about 0.289 at 12 views, 0.067 at 90 and 0.058 at 180.

## Implementation

The forward model computes analytic line integrals of each ellipse. For an ellipse with radii a and b, orientation φ, center c and density ρ, project c onto the detector normal at θ to obtain s₀. Its projected half-width w is the length of the vector (a cos(θ − φ), b sin(θ − φ)). Inside this support the projected contribution is

```text
p(s) = (2ρab / w) × sqrt(1 − ((s − s₀) / w)²)
```

Each sinogram row samples one angle in [0, π). Independent synthetic Gaussian noise uses a fixed seed for comparisons. Standard deviations for low, medium and high are 0.003, 0.012 and 0.035 in projection units.

The discrete ramp kernel uses 1/4 at zero, −1/(πk)² at odd offsets, and zero elsewhere, divided by detector pitch. The optional smoothing pass uses weights [1, 2, 1]/4. Backprojection linearly interpolates each filtered row and accumulates a weight of π divided by total view count. Unfiltered mode averages the raw rows instead. Intermediate frames use the final denominator so brightness evolves through acquisition.

RMSE includes all pixels before display clipping. Gray values saturate at 1. The orange map saturates at absolute error 0.4. The head shape is an invented mathematical target. The model omits scanner geometry beyond ideal parallel rays, physical calibration, motion and dose. This is an educational demonstration only.

## Run and verify

Open `index.html` directly or serve the folder with any static server. Run `node --test engine.test.js` with Node 20 or newer. The tests cover chord lengths, area conservation, deterministic noise, rewind and reconstruction quality.

[Dr. Enosh A Paulson](https://github.com/DrEnosh)

[Browse the project directory](../README.md#interactive-projects)
