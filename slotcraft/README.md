# SlotCraft

[Demo](https://drenosh.github.io/slotcraft/) · [Project directory](../README.md#interactive-projects)

Match nine fictional imaging requests to eight cancelled appointments on one scanner. Compare the same constraints under two assignment rules.

## Try it

- Switch from Optimized to First fit. The first request occupies the 08:00 slot, leaving no compatible opening for R04. The default optimizer fills eight slots while first fit fills seven.
- Return to Optimized. Select 08:00 and lock R01. Eight bookings still fit, but the booked group changes. Its combined time already spent waiting falls from 180 to 167 days. This measures whom the plan serves, not days saved.
- Close a slot or replace the lock and inspect the revised plan. Closing the locked slot releases its booking. CSV exports the displayed method, request constraints, assignments and lock state. Reset restores the initial example.

## Method

A request fits if its duration fits and the start hour is inside its inclusive availability window. Each opening takes one request. Both methods reserve the optional lock before processing the waitlist.

First fit takes the earliest feasible opening in descending order of wait. The exact solver tries every feasible assignment and the option to skip each request. It caches results by request index and an eight-bit occupancy mask. Plans rank by booking count, summed waiting days of booked requests, then scan minutes. Equal scores retain the first plan encountered.

## Assumptions and limitations

All requests are synthetic and have the same clinical priority. Slots are fixed, cannot be split and include no setup, staffing, travel or safety constraints. This small scheduling exercise has no operational validation. The state space grows exponentially with the number of slots.

## Run and test

Open index.html directly in a browser. Run `node --test engine.test.js` from this folder with Node.js 20 or newer. Tests include all 256 closure patterns and a separate slot-first exhaustive solver for selected cases.
