# TurnPlan

[Demo](https://drenosh.github.io/turnplan/) · [Project directory](../README.md#interactive-projects)

Experiment with six synthetic procedure bookings in one room. Open index.html directly in a browser. Run `node --test engine.test.js` in this folder using Node.js 20 or newer.

## Walkthrough

1. At the default 10-minute kit change and 0.25 late start weight, grouping kits cuts the finish from 12:30 to 12:00. Total minutes past target rise from 75 to 100. Select B in the timeline or table to see its individual delay.
2. Set the weight to 1. The selected order now finishes at 12:20 with 70 minutes of total lateness. Compare who gains and who waits.
3. Fix F first. Both schedules must wait until 09:40 to start. Export CSV includes the sequence, timing, settings and score for both orders. Reset restores the default comparison.

## Method

All times use minutes from 08:00. The first kit is ready at opening. Every subsequent booking requires five minutes of turnover plus the selected extra time if the kit changes. Setup can occur before the next booking is ready. The start is the later of room availability after turnover and booking readiness.

The engine enumerates 720 permutations, or 120 with the first booking fixed. The original order moves any pinned booking to the front while keeping the others in order. For each sequence the earliest feasible schedule minimizes the following objective because delaying a start cannot improve any term.

```text
score = elapsed minutes to finish + weight × sum(max(0, start − target))
```

Equal scores favor lower total lateness and then alphabetical sequence. Timeline widths are proportional to minutes using the later finish as a shared endpoint. Pale trailing space is outside the shorter schedule.

## Limits

Durations, readiness and targets are fictional and fixed. Early starts are allowed and no final cleanup is included. Total delay can hide a large delay for one booking. The model has no urgency, staffing, equipment contention across rooms, clinical protocols or safety constraints. This is a scheduling exercise only. Exhaustive enumeration scales factorially.
