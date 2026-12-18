# ShiftLab

**Where would you put four extra staff during a hospital rush?**

[Open the interactive simulator](https://drenosh.github.io/shiftlab/)

Replay a 12-hour shift in an isometric hospital, move staff between four departments and watch the bottleneck change. Each comparison uses identical synthetic arrivals and service requirements. An exhaustive search gives you a plan to compete with.

## Try it in one minute

1. Start on **Morning surge**, day **042**. At 12:20, 37 people are waiting at check-in.
2. Give check-in one extra staff member. Watch consultation and diagnostics as the first queue clears.
3. Select **Optimize staffing**. Scrub the clock or click the chart to compare the two shifts.
4. Switch to **Diagnostics rush**. Your plan carries over. Optimize again to see how the allocation changes.
5. Export a CSV for a minute-by-minute audit. Choose **New day** to test the same allocation on different demand.

Under **Queue over time**, use the slider or arrow keys to compare both queue counts at the same minute. **Baseline peak** and **Your peak** pause the replay at the first occurrence of the corresponding maximum. The two peaks can happen at different times.

## Reproducible example

The planner selected one extra person at check-in, two in consultation and one at discharge for the morning surge. The table shows a synthetic day excluded from the search.

| Day 042, 284 arrivals | Baseline | With four additional staff |
| --- | ---: | ---: |
| Total waiting time in patient-hours | 347.8 | 122.4 |
| Largest simultaneous queue across the hospital | 62 | 40 |
| Visits completed by 20:00 | 280 | 283 |

This comparison includes the effect of extra capacity. To isolate the value of **allocation**, compare two plans that both use all four slots. The example is a simulation result and cannot establish a real-world staffing benefit.

## How the model works

A seeded generator samples exponential interarrival times at a different rate each hour and rounds arrivals down to a minute. Each arrival receives its route and service times before the simulation runs. Diagnostics is optional and its probability depends on the scenario.

| Station | Initial staff | Service time, discrete uniform |
| --- | ---: | ---: |
| Check-in | 2 | 2–6 min |
| Consultation | 5 | 6–17 min |
| Diagnostics | 2 | 4–12 min |
| Discharge | 1 | 1–3 min |

At each minute the engine admits arrivals, transfers completed visits, assigns idle staff in queue order and records a snapshot. Time waiting is the sum of the four queue lengths across the 720 one-minute intervals. The 721st snapshot records closing at 20:00. A person still waiting contributes all minutes already waited. Service time and future waits are excluded.

The optimizer enumerates all 35 ways to distribute four additional staff. For each plan it simulates the same 12 practice days (seeds 74001–74012) and minimizes cumulative queue minutes. Completed visits break ties. Interactive seeds 1–999 stay separate. This is simulation-based optimization and depends on the assumed demand model. It can lose on any individual day.

## Run locally

Open `index.html` directly in a modern browser. There are no dependencies, API keys, build steps or patient records. With Node.js 20 or newer, run the regression suite from this folder.

```sh
node --test engine.test.js
```

- [engine.js](engine.js) contains the generator, simulation and allocation search.
- [floor.js](floor.js) draws the hospital using SVG geometry. The figures are illustrative. The queue counters reflect the simulated state.
- [app.js](app.js) handles playback, comparisons and CSV downloads.
- [engine.test.js](engine.test.js) checks patient conservation, capacity, timing, budget limits and the reference run.

## Limits

All rates and service assumptions are invented. Each staff slot is a single server assigned to a fixed role for the entire shift. The model omits acuity, clinical priority, staff breaks, skill constraints, travel times, equipment capacity and abandonment. The objective treats each waiting minute equally. This educational prototype has no clinical or operational validation.

Built by [Dr. Enosh A Paulson](https://github.com/DrEnosh).

[Browse the project directory](../README.md#interactive-projects)
