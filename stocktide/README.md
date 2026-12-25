# StockTide

[Open the demo](https://drenosh.github.io/stocktide/) · [Project directory](../README.md#interactive-projects)

Manage one fictional hospital supply over 28 days. Explore how delivery timing, lot expiry and reorder rules interact. All demand and supply data are synthetic.

## Try it

1. Inspect day 1. The older lot A has 28 kits usable through day 8. Lot B has 15 usable through today. First in, first out (FIFO) issues 12 from A, leaving all 15 of B to expire.
2. Change to first expiry, first out (FEFO). Now only three expire. Select any calendar cell to trace the lots issued and the shipments on the way.
3. With typical demand and two-day delivery, choose **Find lowest penalty**. The search selects FEFO, a reorder point of 20 and batches of 70. It fills every request in this particular example with three kits expired.
4. Keep those settings and try the six-day surge before optimizing again. **Daily CSV** exports all 28 daily balances with your settings.

## Simulation

Each morning the store receives deliveries, then meets requests in the selected order. Unfilled requests are lost. At close, remaining lots on their last usable day expire. If closing stock plus outstanding shipments is at or below the threshold, the store orders one batch provided it can arrive by day 28. Orders arrive after the chosen number of calendar days. Lots arriving on days divisible by three last two days including arrival. Other deliveries last nine.

The surge adds 12 requests per day on days 10–15. Quiet demand is 65% of typical demand rounded up each day. Fill rate is the fraction of requested units supplied. Penalty points equal 120 per missed kit, 35 per expired kit, one per kit at each daily close and 60 per order.

For the selected demand and delivery time, the engine enumerates two issue rules, 17 reorder points (0–80 by five) and 15 batch sizes (10–80 by five). It minimizes penalty, then missed units, then keeps the first tie in enumeration order.

## Stress-test a policy

Choose **Find lowest penalty** for one demand pattern and inspect its other two scores. Then choose **Minimize worst penalty**. This second search simulates all three demand patterns for each of the same 510 policies. It minimizes the largest penalty, breaking ties by the lowest sum and then enumeration order. The selected month stays visible in the calendar and CSV. Its individual penalty can increase. The worst case covers only the three invented scenarios.

## Assumptions and limitations

The optimizer sees the entire fictional month. The scores use illustrative weights and have no monetary interpretation. Short-dated arrivals are predictable, storage is unlimited, and the model omits unexpected disruptions, substitutions and future demand beyond day 28. Results are unsuitable for real procurement.

## Run and test

Open `index.html` directly. With Node.js 20 or newer, run `node --test engine.test.js` in this folder. The tests independently reconcile quantities on the shelf and in transit, check expiry and timing boundaries and reproduce the default search.
