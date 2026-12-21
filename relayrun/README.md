# RelayRun

[Open the route planner](https://drenosh.github.io/relayrun/) · [Project directory](../README.md#interactive-projects)

One courier leaves a depot with supplies for six fictional clinics. Each clinic has a different arrival deadline. Can you improve the delivery order without extending the trip?

## Try it

1. Start at 09:00 with normal traffic and all crossings open. Nearest first delivers four stops on time and incurs 65 minutes of total lateness.
2. Use the up and down buttons to move a stop. Select its name to highlight the incoming leg. The dashed line shows the return trip.
3. Choose **Optimize route**. In the default example all six stops arrive on time and both trips take 85 minutes.
4. Close the north bridge or enable rush hour. The current order stays fixed for comparison. Optimize again to reroute. The comparison table always recalculates all three plans under the current conditions.

## Compare bridge closures

The original comparison varies the delivery order under a single road condition. **Bridge stress test** instead fixes the current order and computes shortest paths with all bridges open and with each bridge closed individually. It updates after manual moves, optimization, traffic or departure changes. Select a crossing to load it on the map. Minutes late are summed over the six clinics. The summary counts closures that cause additional missed deadlines, so also check the minutes if the on-time count stays unchanged.

## How it works

The district is an eight-column, six-row undirected network. A river separates two halves linked by three bridges. A closure removes both directions of one crossing. The invented road weights are fixed for each run. Rush hour adds three minutes to designated central roads.

Dijkstra's algorithm computes minimum travel times from the depot and each clinic. The nearest-first heuristic visits the closest unserved clinic, breaking ties by clinic index. The exact solver enumerates all 6! = 720 orders and ranks them lexicographically.

1. Minimize the number of late deliveries.
2. Minimize total minutes late across stops.
3. Minimize return time, including service.

Equal results retain the first order in enumeration order. Each stop takes three minutes after arrival. Arrival exactly at the deadline counts as on time. Passing through a clinic intersection does not deliver its supplies. Trip duration excludes time before departure.

## Limits

This is a small, deterministic teaching example with invented locations and times. The model excludes inventory capacity, urgency, uncertain traffic, driver breaks and live geography. It is unsuitable for actual dispatch. Enumeration grows factorially and is only practical here because the number of stops is small.

## Run and test

Open `index.html` in a browser without a build step. Run `node --test engine.test.js` with Node 20 or newer from this folder. Tests check deadline boundaries, route validity, service accounting, both directions of a closure and open-road path costs under each traffic setting.
