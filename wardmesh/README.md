# WardMesh
[Demo](https://drenosh.github.io/wardmesh/) · [Portfolio](../README.md#interactive-projects)

A small hospital workforce assignment lab. Change four synthetic staff profiles and compare the best and second-best one-to-one assignment across Acute, Step-down, Rehab and Observation.

## Method
The engine enumerates all 4! = 24 assignments. Its transparent objective sums three terms: skill-gap penalty, squared deviation from ward target workload, and continuity penalty. Lower total is preferred; ties are resolved deterministically. The sliders change profiles and trigger a full re-evaluation.

## Assumptions and limitations
All staff can technically be assigned to every ward; skill is an ordinal teaching scale, not a credential. Workload targets and penalties are illustrative and unvalidated. The model does not encode legal staffing ratios, shift length, fatigue, protected skills, patient acuity, union rules or human judgment. Never use this demo to roster real staff or make patient-care decisions. All data are synthetic.

## Run and test
Open index.html or serve the repository with Python's static server. With Node.js 20+, run `node --test engine.test.js` from this folder.
