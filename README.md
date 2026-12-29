# Dr. Enosh A Paulson · Healthcare AI portfolio

[Open the portfolio](https://drenosh.github.io/) · [GitHub profile](https://github.com/DrEnosh) · [LinkedIn](https://www.linkedin.com/in/dr-enosh/)

I build interactive experiments in healthcare operations, medical imaging and AI evaluation. The demos below use synthetic data and run locally in your browser.

## Interactive projects

### Clinical informatics and AI evaluation

| Project | Experiment | Source and tests |
| --- | --- | --- |
| [SpanCheck](https://drenosh.github.io/spancheck/) | Audit extracted phrases under strict and overlapping span matches. | [Entity scoring](spancheck/) |
| [NoteScope](https://drenosh.github.io/notescope/) | Compare search rankings against labeled synthetic handoff notes. | [Retrieval evaluation](notescope/) |
| [RecordLink](https://drenosh.github.io/recordlink/) | Review ambiguous patient matches and inspect false links. | [Record linkage](recordlink/) |
| [LagWatch](https://drenosh.github.io/lagwatch/) | Detect slowdowns in a hospital data feed and compare alerts with known incident times. | [CUSUM monitoring](lagwatch/) |
| [FoldGuard](https://drenosh.github.io/foldguard/) | Trace how repeat visits inflate test accuracy when a model encounters familiar patients. | [Patient-level validation](foldguard/) |
| [Caliper](https://drenosh.github.io/caliper/) | Audit predicted appointment no-shows and uncover errors hidden by pooling two clinics. | [Probability calibration](caliper/) |
| [PairLens](https://drenosh.github.io/pairlens/) | Compare two document classifiers on the same claims and test how label changes affect the result. | [Paired model evaluation](pairlens/) |
| [VeilGrid](https://drenosh.github.io/veilgrid/) | Group synthetic visits and see how much detail survives a minimum group size. | [k-anonymity and optimization](veilgrid/) |

### Hospital operations

| Project | Experiment | Source and tests |
| --- | --- | --- |
| [TurnPlan](https://drenosh.github.io/turnplan/) | Sequence room bookings to balance setup time and late starts. | [Exact scheduling](turnplan/) |
| [BedCast](https://drenosh.github.io/bedcast/) | Estimate the chance of running out of beds under uncertain arrivals and discharges. | [Occupancy distribution](bedcast/) |
| [PathWeave](https://drenosh.github.io/pathweave/) | Reconstruct outpatient journeys and model shorter waits between steps. | [Process mining](pathweave/) |
| [SlotCraft](https://drenosh.github.io/slotcraft/) | Match waitlisted imaging requests to open slots and explore scheduling trade-offs. | [Constrained matching](slotcraft/) |
| [StockTide](https://drenosh.github.io/stocktide/) | Trace test kits by lot and compare ordering policies under changing demand. | [Inventory simulation](stocktide/) |
| [RelayRun](https://drenosh.github.io/relayrun/) | Route a courier to six clinics under bridge closures and delivery deadlines. | [Shortest paths and optimization](relayrun/) |
| [ShiftLab](https://drenosh.github.io/shiftlab/) | Distribute four extra staff across a hospital and compare the queues with a baseline shift. | [Simulation and optimization](shiftlab/) |

### Imaging and signals

| Project | Experiment | Source and tests |
| --- | --- | --- |
| [SliceDeck](https://drenosh.github.io/slicedeck/) | Explore linked scan planes and measure detail lost between slices. | [Volume resampling](slicedeck/) |
| [GradePair](https://drenosh.github.io/gradepair/) | Compare image-quality ratings and explore how grade frequency affects agreement. | [Weighted kappa and bootstrap](gradepair/) |
| [AlignLab](https://drenosh.github.io/alignlab/) | Measure how a misplaced landmark affects alignment at an independent target. | [Rigid registration](alignlab/) |
| [MaskBench](https://drenosh.github.io/maskbench/) | Compare overlap and boundary errors on a synthetic image segmentation. | [Segmentation metrics](maskbench/) |
| [PulsePatch](https://drenosh.github.io/pulsepatch/) | Compare filtering methods on a wearable signal and inspect errors caused by motion. | [Signal processing](pulsepatch/) |
| [Rayloom](https://drenosh.github.io/rayloom/) | Reconstruct an image from parallel projections, then inspect the effect of noise and filtering. | [CT reconstruction](rayloom/) |

### Insurance analytics

| Project | Experiment | Source and tests |
| --- | --- | --- |
| [CoverPath](https://drenosh.github.io/coverpath/) | Follow claim payments through deductibles, cost sharing and annual caps. | [Benefit simulation](coverpath/) |
| [MixShift](https://drenosh.github.io/mixshift/) | Separate the effects of claim mix and category rates on overall denials. | [Rate standardization](mixshift/) |
| [ClaimLag](https://drenosh.github.io/claimlag/) | Estimate unpaid claims and reveal the effect of slower settlements. | [Chain-ladder projection](claimlag/) |
| [RingTrace](https://drenosh.github.io/ringtrace/) | Investigate a network of 40 insurance claims. Compare the precision and recall of a ten-claim shortlist with the automatic ranking. | [Graph analysis](ringtrace/) |

## Related repositories

- [ClinEval AI](https://github.com/DrEnosh/clineval-ai) evaluates clinical summaries for errors such as omitted negation and changed values.
- [PanoSlice](https://github.com/DrEnosh/panoslice) links a panoramic dental image to an estimated jaw model. [Open the viewer](https://drenosh.github.io/panoslice/).
- [DentoRoute](https://github.com/DrEnosh/dentoroute) explores referral routing under uncertainty with synthetic dental cases.
- [Hospital Admission Forecasting](https://github.com/DrEnosh/hospital-admission-forecasting) compares six methods for predicting admissions across synthetic hospitals.

## Run locally

The homepage and demos are static. From the repository root, start a local server with Python 3.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open [the homepage](http://127.0.0.1:8000/) or visit a demo at its folder path, such as [RingTrace](http://127.0.0.1:8000/ringtrace/).

### Run the tests

Use Node.js 20 or newer. The demo engines use the built-in test runner.

```sh
node --test */engine.test.js
```

## Repository layout

The root `index.html` contains the portfolio, its styles and its scripts. Each interactive project has a separate folder with an entry page, a computational engine, tests and a README. GitHub Pages serves the site from `main`.

The experiments are educational prototypes with no clinical, insurance or operational validation.

[Contact by email](mailto:enosh729@gmail.com)
