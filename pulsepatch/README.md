# PulsePatch

[Open the demo](https://drenosh.github.io/pulsepatch/) · [Project directory](../README.md#interactive-projects)

Test a peak detector on a synthetic optical recording paired with a motion sensor. Compare two processing methods against known beat times, then jump directly to the errors.

## Try it

1. Inspect the motion burst around 6–12 seconds. The dashed line is the peak threshold on the processed channel. Orange squares flag extra detections and pink diamonds show missed reference beats.
2. Choose **Motion cancellation**, then **Next error**. At the default settings the only remaining false peak is at 10.82 seconds. The motion channel misses this disturbance.
3. Change the generator rate, movement strength or threshold. Zoom to four seconds and drag the timeline. The chart counts events in view while the table always scores all 24 seconds.
4. **Export events** downloads both runs as CSV. Matched and extra events use detected times. Misses use reference times. Times are in seconds from the start of the recording.

## Timing accuracy

Two detections can count as matches yet differ by several samples. The full-recording summary averages absolute differences over matched beats only, with a dash for no matches. Read this alongside F1 because a detector can miss many beats and still time its remaining detections well.

The CSV preserves the original seconds column and adds reference_seconds and offset_ms. A positive offset means late detection. Extra peaks have no reference and unmatched events have no offset. Each sample is 20 ms. Matching uses the first eligible reference in time order.

## Signal processing

The generator creates 1,200 samples at 50 Hz. It varies the interval around the selected rate and combines a two-part pulse with drift, seeded noise, motion and an independent optical disturbance. Movement strength scales contamination in the optical channel.

Both paths subtract a centered 53-sample moving average. Cancellation also fits two detrended motion predictors, current and delayed by three samples, to the detrended optical channel by ridge regression with a 0.05 penalty. It subtracts their fitted contribution. Neither path uses reference beats during filtering. Both finish with a five-sample mean.

Local maxima at or above the threshold compete within a 300 ms separation interval. The taller peak survives. In time order each detection can match one unused reference within ±100 ms. F1 equals twice the match count divided by the combined count of detections and references, with zero for two empty lists.

## Assumptions and limits

The channels share a clock. The simulated motion coupling favors the two chosen predictors. Real sensors can have different lags and nonlinear artifacts. Whole-record fitting and centered windows require future samples, so the comparison is offline. The scores describe only these generated signals. This is an educational experiment with no medical or device validation.

## Run and test

Open `index.html` directly. No build, dependencies or device access are required. From this folder with Node.js 20 or newer, run

```sh
node --test engine.test.js
```
