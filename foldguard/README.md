# FoldGuard

[Demo](https://drenosh.github.io/foldguard/) · [Project directory](../README.md#interactive-projects)

Investigate why high accuracy across visits can fail to generalize to new patients. All records are synthetic.

## Try it

Start with shuffle A and noise 0.15. The visit split gets 188 of 192 predictions correct. Choose **Split by patient** and accuracy falls to 96 of 192. Select a purple tile to trace its test visits to training neighbors. Change the test fold to inspect other visits. The overall scores always include all four folds. Increase noise or change the shuffle to test sensitivity. CSV includes both splits and every prediction.

## Method

A seeded generator randomly assigns 24 of 48 patients to each class independently of six uniform features. Four visits per patient add centered uniform noise of the selected width. The model uses only those six features. Each visit copies the label of the nearest training visit by Euclidean distance, breaking ties by input order.

A seeded Fisher–Yates permutation assigns rows or patients to four equal folds. Each visit is held out once. Exposure counts test visits for which another visit from that patient appears in training, whether or not it becomes the nearest neighbor.

## Limits and tests

Labels are deliberately stable within patients and unrelated to features across patients. Results illustrate a split choice for unseen-patient evaluation. They do not estimate real model performance or address time, site or preprocessing leakage. Different shuffles reuse the same cohort.

Open index.html directly. Run `node --test engine.test.js` from this folder with Node.js 20 or newer.
