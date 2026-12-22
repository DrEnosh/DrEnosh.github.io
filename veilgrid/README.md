# VeilGrid

[Open the demo](https://drenosh.github.io/veilgrid/) · [Project directory](../README.md#interactive-projects)

Explore the trade-off between grouping and suppressing synthetic visit records. How many rows can you keep while ensuring that every released combination of age, area and week occurs at least **k** times?

## Try it

1. Leave k at 5. Select a striped tile to see why those visits were withheld. Each tile represents one distinct combination of the three fields.
2. Choose **Find best settings** with the 10% limit. The search retains 172 of 180 visits, compared with 88 in the starting configuration. It maximizes the utility score, so a different configuration might keep more rows with less detail.
3. Set the limit to 0% and search again. Compare the bands. The limit constrains the search only. You can still explore settings manually.
4. **Export CSV** saves one row per retained visit, with the three displayed bands and service. The inspector can also show suppressed groups for teaching purposes. They stay out of the export.

## Explore service diversity

Reset and select **2** under **Minimum distinct services per group**. This withholds single-service groups even when they contain five or more visits. Select a striped tile for the reason. Search and CSV export honor both thresholds. The default of one preserves the size-only experiment. A 99-to-1 split still satisfies a minimum of two, so this extra check cannot guarantee confidentiality.

## Algorithm and assumptions

A seeded generator makes 180 fictional visits with ages 20–79, eight ordered zones, twelve weeks and four independent service categories. Adjacent values form fixed bands starting at each domain's lower end. The engine groups rows by the three band labels and suppresses entire groups smaller than k. Service never contributes to the grouping key.

For a field with band width w and domain size D, detail is `1 − (w − 1) / (D − 1)`. Utility is the retained fraction multiplied by mean detail across the three fields. The search evaluates all 5 × 4 × 4 configurations, discards those over budget and breaks score ties by fewer withheld visits, then enumeration order.

## Limits

The weights and band boundaries are teaching choices. Utility for a particular analysis can differ. A released group with one service type can disclose that service even when it meets k. The demo marks these groups and does not model linkage, repeated releases or other background knowledge. This exercise provides no privacy or compliance guarantee. Use only the supplied synthetic data.

## Run and test

Open `index.html` in this directory. No build or network access is required. From this folder with Node.js 20 or newer, run

```sh
node --test engine.test.js
```
