# CoverPath

[Demo](https://drenosh.github.io/coverpath/) · [Directory](../README.md#interactive-projects)

Trace six fictional claims from August through March in whole credits. Open index.html locally. Run `node --test engine.test.js` in this folder with Node.js 20 or newer.

## Walkthrough

1. December starts with 2,040 credits of member payments. Its 3,000-credit claim would add 600 at 20%, but only 460 remains under the 2,500 cap. The plan pays 2,540.
2. Select January and switch between **January reset** and **One period**. Resetting restores the deductible and the member cap. Across all six claims the member pays 3,880 with renewal and 2,500 without it.
3. Change a claim amount and inspect later balances. Each row retains its edit until reset. The largest current claim sets the common bar scale. Export CSV includes both scenarios in ledger order.

## Calculation

At each period boundary, set remaining deductible to the selected deductible and cumulative member payments to zero. For each allowed amount in order, apply the smaller of that amount and the remaining deductible. Multiply the remainder by the member share and round to whole credits, halves up. Limit this share to unused cap after the deductible payment. The plan pays everything left. Carry forward both updated balances.

In the export, opening and remaining are the deductible before and after a claim. Before and spent are period member totals. Upfront is the deductible payment. Raw and coinsurance give the percentage payment before and after the cap. Room is unused member cap. Renewal marks the first claim following a reset.

## Assumptions and limits

One fictional member, covered amounts only, no premium, exclusions, multiple payers or family rules. Both types of member payment count toward a cap at least as large as the deductible. The same terms apply after renewal. This example illustrates arithmetic and cannot predict a real policy payment.
