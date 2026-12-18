# RingTrace

[Investigate a synthetic batch](https://drenosh.github.io/ringtrace/)

You can review ten claims. Eleven of the forty fictional records belong to planted patterns. How many can you find without mistaking routine shared identifiers for coordinated activity?

## Try the investigation

1. Select a circle to inspect a claim. The three token rows link to its direct neighbors. Two claims in the same group can be connected through other claims without a direct match.
2. Select **Auto-pick 10** and **Score review**. In batch 001 the default ranking finds nine planted claims and includes one ordinary claim. Precision is 9/10 and recall is 9/11.
3. Try your own shorter list. **Score review** compares it with the same number of top-ranked claims under your current signal settings. If too few claims have positive scores, the app explains why a comparison would be misleading.
4. Switch off the device signal. The map holds positions fixed and rebuilds edges, components and scores. Your existing shortlist stays intact until you edit it or run Auto-pick again.
5. Compare the new list. Export a CSV containing all 40 records, the enabled signals, direct neighbor counts, group sizes, scores and review selections. **New batch** resets selections and enables all signals.

## How the graph works

Each claim is a node. An inverted index groups exact token matches by field. Every pair in a matching group receives an undirected edge of that type. A pair can have multiple edges. Direct neighbor counts deduplicate the endpoints. A breadth-first traversal finds connected components, including singletons. The map's group count excludes singletons.

| Shared token | Points once per claim | Example of an ordinary overlap |
| --- | ---: | --- |
| Receipt | 4 | Recycled reference |
| Payout account | 3 | Family plan |
| Device | 1 | Registration kiosk |

The hand-written rule rewards distinct kinds of overlap. Ten matches on a single device still earn just one point. The ranking breaks ties by distinct neighbor count and then by ascending claim number. Only nonzero scores qualify for automatic selection. The labels, amounts and site names are excluded from ranking. Gray nodes have zero points, teal one, purple three to six and coral seven to eight. Gold rings mark selections.

The generator shuffles claim numbers, varies details and changes a small number of links while preserving the main exercise patterns. Precision is the share of reviewed claims with a planted label. Recall is the share of all planted claims found. The ten-slot limit makes the maximum recall 10/11.

These are invented records, weights and labels. The exercise intentionally includes coincidences and missing evidence. Scores are not fraud probabilities and the demonstration has no validation on actual claims. It cannot support real payment, eligibility or investigation decisions.

## Run and test

Open `index.html` directly in a browser. No build or service is needed. Run `node --test engine.test.js` from this directory with Node 20 or newer.

Tests check the example metrics, duplicate signals, transitive groups and independence from hidden labels. They also compare the indexed algorithm with a direct pairwise search for all eight signal combinations across 50 generated batches.

[Dr. Enosh A Paulson](https://github.com/DrEnosh)

[Browse the project directory](../README.md#interactive-projects)
