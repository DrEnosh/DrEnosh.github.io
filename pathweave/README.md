# PathWeave

[Demo](https://drenosh.github.io/pathweave/) · [Project directory](../README.md#interactive-projects)

Explore a simulated outpatient event log and identify which transitions accumulate the most waiting time. The two clinics and every encounter are invented.

## Try it

1. With both clinics selected, cap the Intake → Consult wait at 15 minutes. In this example, 95 of 120 visits shorten. Median visit length changes from 104.5 to 90.5 minutes.
2. Switch to Hill. The list now starts with Desk → Intake. Choose repeated steps to see why handoff counts can exceed visit counts.
3. Select a handoff and use the arrows to inspect original event times and adjusted gaps. The explorer includes only visits with that handoff. Changing the clinic or visit type selects the highest-total handoff again.
4. Export visits saves all filtered visits, including unaffected ones, with the step sequence and original and adjusted duration in minutes.

## Method

The generator creates interleaved timestamped events. The engine groups them by visit, sorts by start time and rejects overlapping steps. A direct transition contributes the time between the first step ending and the next beginning. The ranking sums those gaps across all occurrences. A repeated step means any activity name appears more than once in a visit.

The scenario removes only the excess above the limit for each selected transition. Each visit contributes once to the median and once at most to the shortened count. The total minutes saved add individual reductions across visits.

## Limits and tests

A large total can reflect volume or long waits. This calculation leaves other waits and all service durations unchanged. It does not simulate resource contention, new arrivals or staff availability. The results are illustrative and cannot support staffing or care decisions.

Open index.html locally. From this folder run `node --test engine.test.js` with Node.js 20 or newer.
