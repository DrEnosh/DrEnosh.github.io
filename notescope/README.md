# NoteScope

[Demo](https://drenosh.github.io/notescope/) · [Portfolio](../README.md#interactive-projects)

Investigate lexical retrieval errors using 16 fictional handoff notes and four search tasks. Everything runs in the browser. Open index.html directly, or run `node --test engine.test.js` here with Node.js 20 or newer to verify the engine.

## Walkthrough

1. Switch from BM25 to word count for **wheelchair discharge**. A repeated administrative term pushes a travel request out of the first two results.
2. Select **referral report** with BM25 and top 2. Reduce the length penalty from 0.75 to 0. The longer relevant note N11 replaces N15. N15 mentions both words but explicitly rules out a transfer.
3. For **monitor pickup**, raise the review depth to 5. N16 refers to collecting a loaned display without using either keyword. Neither method can retrieve it.
4. Export CSV to compare both methods on all four queries at the current settings. Each row lists task metrics, ranked note IDs and the relevant IDs missed. Reset restores the opening comparison.

## Scoring

Tokenize into lowercase ASCII letters and digits, then deduplicate query terms. The baseline sums matching token frequencies. BM25 sums each term’s contribution, using the natural logarithm and a fixed saturation parameter of 1.2.

```text
idf = log(1 + (N - df + 0.5) / (df + 0.5))
contribution = idf × tf × 2.2 / (tf + 1.2 × (1 - b + b × length / mean_length))
```

N counts notes, df counts notes containing the term, and tf counts occurrences in one note. Absent terms contribute zero. Scores exclude relevance labels. Return positive scores in descending order with a lower-ID tiebreaker. The panel shows per-term counts and contributions.

Each task has a fixed set of relevant IDs chosen for its stated intent. Recall at k is the fraction of that set appearing in the first k results. Reciprocal rank is one divided by the first relevant position within k, or zero if absent. The benchmark averages each metric equally across tasks. Values are rounded only for display.

## Limitations

These hand-written cases deliberately include repetition, ambiguity and paraphrases. The labels reflect one interpretation. Exact matching has no synonym, negation or contextual understanding. The sample is too small for real-world performance claims or clinical use. The demo accepts no patient data and uses no external services.
