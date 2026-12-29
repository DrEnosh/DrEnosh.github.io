# SpanCheck

[Demo](https://drenosh.github.io/spancheck/) · [Directory](../README.md#interactive-projects)

Explore how evaluation rules affect extraction scores using three invented booking notes. Open index.html locally. Run `node --test engine.test.js` here with Node.js 20 or newer.

## Experiments

1. **Boundary drift** starts with one exact match. Lower overlap to 50% to match all three predictions without changing the predictions themselves. Restore 100% and move the first word of P1 to “follow-up” to correct one boundary.
2. **Duplicate request** has two predictions competing for one reference. Ignore category to see a mislabeled location earn credit. No reference can earn credit twice.
3. **Competing phrases** at 40% lets the long span match either service. The short prediction can only match the first service. Global matching assigns the long prediction to the second service.

Select a prediction in the audit or dropdown, then change its boundaries or category. Crossing either boundary moves the other to keep a valid phrase. Restore affects one prediction. Changing examples discards edits and retains scoring settings. Reset returns to the initial example. CSV lists every prediction and any missed references, with one-based inclusive positions.

## Algorithm and limits

Split on spaces. Internally, each span uses a zero-based start, exclusive end and category. Candidate pairs must meet the token intersection-over-union threshold and, by default, agree on category. Search all partial one-to-one assignments. Maximize pair count first, then summed overlap, keeping the first solution on exact ties. Matched pairs count fully. With M pairs, P predictions and G references, precision is M/P, recall is M/G and F1 is 2M/(P+G). Undefined engine metrics return null.

These small, fixed examples make exhaustive search feasible. It grows combinatorially and is unsuitable for large corpora. The labels are illustrative and omit ambiguity, context and clinical consequences. There is no trained model, patient input or external service.
