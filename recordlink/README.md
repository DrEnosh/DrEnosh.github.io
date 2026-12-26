# RecordLink

[Demo](https://drenosh.github.io/recordlink/) · [Project directory](../README.md#interactive-projects)

Investigate duplicate and mistaken matches using 12 invented visits and ten synthetic registry entries. No names, birth dates or locations from real people are used.

## Try it

- V201 has a missing zone and two candidates tied at 78. Lowering the minimum cannot resolve the tie.
- Select **Next error**. V205 has a perfect match on every recorded field. **Show truth** reveals a different person. Select **New person** to override the rule.
- V207 contains an incorrect birth code. Try the second candidate. Manual choices persist across threshold changes. **Use rule** removes one override and **Reset** clears all.
- Export CSV saves the two best candidates, automatic and final decisions, settings and synthetic truth for each visit.

## Method

An exhaustive search compares aliases after lowercasing and stripping nonletters. Levenshtein distance divided by the longer length gives a dissimilarity. The rounded complement contributes up to 55 points. Matching birth and zone codes add 30 and 15 respectively. Missing fields add nothing. A candidate must meet the cutoff and lead the runner-up by at least the selected margin. Ties always require review.

## Limits and tests

Scores are illustrative weights without calibration. The toy dataset deliberately includes collisions, transpositions, missing fields and unseen identities. Only the top two entries are available for manual linking. Review labels and errors are shown for teaching and never used in ranking. This demo cannot resolve actual identities.

Open index.html directly. Run `node --test engine.test.js` in this folder using Node.js 20 or newer.
