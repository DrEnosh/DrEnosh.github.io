# Caliper

[Open the interactive audit](https://drenosh.github.io/caliper/) · [Project directory](../README.md#interactive-projects)

When an appointment model predicts a 30% chance of a no-show, do roughly 30% of comparable visits actually go unattended? Caliper lets you investigate that question across two simulated clinics.

## Try it

1. Keep the default pooled model. Expected calibration error (ECE) is about 1.9% overall but 11.5% at North and 13.6% at South. Opposite errors partly cancel when the clinics are combined.
2. Select one clinic, then change to **One model per clinic**. Inspect the bands by tapping the chart or using the band selector.
3. Switch to **More no-shows**. The original scores and trained models stay fixed. Only audit outcomes change.
4. Export the CSV to compare the original and selected predictions across both clinics and each clinic separately. The same appointments contribute to both the pooled and individual breakdowns. Do not add the two levels together.

## Method

The generator creates independent synthetic visits from a seeded pseudorandom stream. The raw score is the sigmoid of a uniform variable x between −3.8 and 2.2. The outcome probability is the sigmoid of 0.56x plus an offset (−0.94 at North or +0.32 at South) and a possible audit shift of ±0.8. The shift reuses the same underlying draws.

The pooled and clinic-specific methods fit logistic intercepts and slopes on the raw log odds. Newton iterations minimize summed binary log loss plus half the sum of squared coefficients. Fitting uses 3,000 visits from seed 34. The audit uses 2,400 separate visits from seed 281. The audit group selector only changes the report.

- **ECE** is the count-weighted mean absolute difference between the observed rate and mean prediction within ten equal-width bins. Each lower bound is included. Only the final upper bound is included.
- **Brier score** is the mean squared difference between individual probabilities and binary outcomes.
- The CSV uses fractions for probabilities and ECE. Empty bands have blank rates. Chart lines connect populated bands only. The selected model and original model can assign different visits to the same band.

## How precise is the observed rate?

Select a band and change clinics or demand. The selection stays fixed until you reset or pick another band. The inspector and last two CSV columns give a pointwise 95% Wilson score interval for the observed no-show proportion. Empty bands have blank bounds. Small groups can have wide intervals even when no events occurred.

## Limits

Binning and sample size affect ECE. The intervals assume independent visits within a band. They do not cover model-fitting uncertainty, comparisons across many bands, ECE or Brier scores. Lower pooled error cannot establish performance at every clinic. The demo has no patient data and provides no basis for real appointment or care decisions.

## Run and test

Open `index.html` directly in a browser. Run `node --test engine.test.js` with Node 20 or newer from this folder. The tests cover bin boundaries, paired shifts, held-out metrics and prediction independence from audit labels.
