# LagWatch

[Demo](https://drenosh.github.io/lagwatch/) · [Project directory](../README.md#interactive-projects)

Compare two alarms on simulated hospital message-transfer latency. The entire two-hour stream is generated in the browser, with one reading per minute.

## Try it

Start at the unrelated 08:45 spike. Select **Next alert** to jump to 09:11, the first cumulative alert after a slowdown starts at 09:00. The individual-reading detector misses this incident. Choose **Gradual slowdown** or **No incident** and vary the allowance and threshold. Tap the chart or use the minute slider to inspect a reading. Export CSV saves latency, simulated truth, pre-reset sums and both alert flags.

## Repeat the comparison

The second table repeats the experiment on seeds 1001 through 1100. Each feed learns its own baseline. Both rules see identical readings within each trial. A feed counts once for any alert during the incident and once for any alert outside it, regardless of repeats. Median delay excludes misses, so check how many feeds had detections before comparing delays. A dash means no incident or no measurable delay. The plot and CSV still describe the original feed only.

## Algorithm

The first 30 samples establish a fixed median and a scale of 1.4826 times the median absolute deviation, floored at 0.1 seconds. Each later value is standardized by subtracting the median and dividing by this scale. The single-reading detector alerts at or above three standardized units.

The one-sided cumulative sum (CUSUM) adds the standardized reading minus allowance k to the prior sum, with a minimum of zero. A sum at or above h raises an alert, then resets the accumulator for the next minute. A sustained incident can therefore produce multiple alerts.

The generator adds either a sustained 1.35 seconds or an increasing 0.07 seconds per minute during minutes 60 through 99. The detector receives only the measurements. Scoring compares alert indices with this hidden interval. Delay is minutes to the first in-window alert. Outside counts include alerts after recovery.

## Assumptions and limitations

The first half hour is assumed stable. Real feeds may have missing events, correlated traffic or daily cycles. A seeded example cannot establish false alarm rates or safe operating thresholds. This demo has no live integration or patient data.

## Run and test

Open index.html directly. Run `node --test engine.test.js` with Node.js 20 or newer from this folder.
