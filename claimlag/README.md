# ClaimLag

[Demo](https://drenosh.github.io/claimlag/) · [Portfolio](../README.md#interactive-projects)

Use a paid claims development triangle to explore delayed settlement. All values are fictional and expressed in thousands of rupees.

## Walkthrough

1. Start with August and slower payments from May. Select a month of care to inspect its observed payments and the factors applied to future periods.
2. Reveal the outcome. The model estimates about ₹906k unpaid. The synthetic final total is ₹8,110k against ₹6,112k paid, leaving ₹1,998k actually unpaid.
3. Try the last two pairs per factor. The estimate rises to about ₹1,413k. Switch to stable timing or an earlier cutoff and compare the error. Changing any setting hides the outcome again.
4. Export CSV saves one row per cohort and development month. The final column of actual amounts appears only after reveal.

## Compare history windows

Select **Reveal outcome** to see all three history windows side by side. The highlighted row uses your current setting. Each column refits on the triangle available at that cutoff, starting in June. Signed error is estimated final payments minus actual final payments, equivalent to error in unpaid amounts. MAE averages absolute errors before rounding. Cutoffs overlap and include different volumes, so avoid treating them as independent validation samples.

## Algorithm

A cohort's first payment is M0. At the cutoff only cells where the care month plus lag has elapsed are observed. Each volume-weighted chain-ladder factor is the sum at the next lag divided by the sum at the current lag over the same observed pairs. A history limit keeps the newest eligible pairs for each factor independently. The engine projects missing values recursively without intermediate rounding. Estimated unpaid equals projected M5 totals less cumulative payments already seen.

## Limits and tests

The simulation assumes complete settlement at M5, no recoveries and positive cumulative amounts. The slow pattern changes timing while keeping final amounts fixed. History may be sparse, especially for later factors. This deterministic illustration gives no uncertainty range and is unsuitable for financial reporting or reserving decisions.

Open index.html locally. Run `node --test engine.test.js` in this folder with Node.js 20 or newer.
