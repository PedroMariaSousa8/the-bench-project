# Reproducing the Cascais proposal

**Software 3.0.0 · Model 2026.12.25-v3 · Node 22.23.1**

Use a clean checkout of this version. All inputs for the published result are in the repository. No API credentials, commercial data or package installation are needed for the analysis.

```sh
npm run inputs
node scripts/diagnostics.mjs
npm run plan
git diff --exit-code -- data/plan.json
npm run ci
```

Open `dist/index.html`. The app and its two workers run locally. Rebuilding the optimiser overwrites the generated plan, so preserve any previous experiments before running it. The comparison command expects a Git checkout. For an archive, use the SHA-256 below.

```mermaid
flowchart LR
  A[OSM snapshot] --> B[Pedestrian graph]
  A --> C[Seating evidence]
  C --> D[Candidate screening]
  B --> D
  E[Terrain and census] --> F[Ranking and budget]
  D --> F
  F --> G[Fixed proposal]
  G --> H[Map and route comparison]
  C --> I[Missing seat scenarios]
  G --> I
```

## From evidence to a site

1. [Geographic preparation](DADOS.md) records the source files, units and licences. The four ordered chunks in `data/input` reconstruct the feature file losslessly. The input check stops on a checksum mismatch. Keep a separate copy for new surveys.
2. [Verification](VERIFICACAO.md) distinguishes point and line records, associated seating, conflicting observations and insufficient coverage. Use [the location form](../.github/ISSUE_TEMPLATE/01-local.yml) for evidence. Do not manually edit a ranked site.
3. [The model](MODELO.md) gives the distance rule, objective, budget curve and equal-cost comparisons. Ranking is deterministic. The 20 random comparators use integer seeds 112 through 131. For a particular site inspect `sites[rank - 1].audit` and the corresponding source way. Inspect `corridors[].stats` in baseline, minimum, recommended and extended order.
4. [The report](RELATORIO.md) compares the planning result with the continuous distance calculation. Coverage, the number of residents within reach and continuity of entire journeys are different outcomes.

## Snapshot integrity

| File under data | SHA-256 |
| --- | --- |
| cascais.gz | `c30112cc4d6de18aef92cb9e58928d3640b6917e0823e0f7c21d8b53e2f580bb` |
| features.gz | `01fcf0e564b4428f17f4ae92806e0b35acae5a7ccda0168a65b7337cfc9477dc` |
| terrain.gz | `85f31811400deac2aa278be9ff85c04465b683b0b0411d7756d8ae5ba87749f2` |
| plan.json | `09232d41aff18ad78ee84c80c80ed3d2280dc2fc24f76c72f1e25f97282fe7d6` |

## Code map

| Path | Responsibility |
| --- | --- |
| [app](../app) | Portuguese controls, local route import, evidence and export |
| [engine](../engine) | Camera, scene worker, map overlays and [boat geometry](BARCOS.md) |
| [model](../model) | Verification, offline optimisation, routing worker and path analysis |
| [scripts](../scripts) | Extractors, input checks, diagnostics and benchmark |
| [tests](../tests) | Geometry, budgets, missing evidence, continuity and view regressions |
| [build.mjs](../build.mjs) | Assemble the offline application and the share image |

Vercel gates deployment on the automated tests, syntax, whitespace and local link checks, the no-package dependency policy and the application build. The separate type check uses TypeScript 5.9.3 for the coordinate and route mathematics modules. It needs npm registry access. External citation content and real-world observations require human review.

For performance testing, run `node scripts/benchmark.mjs` after building, then open `trial.html` in the foreground. This measures a scripted wheel sequence. Record viewport dimensions, starting zoom, browser and device pixel ratio with the results. Compare equivalent starting scenes. The camera reprojects the last available raster while its worker prepares the next one. At rest the animated fleet redraws separately. See [maintenance notes](practices.md) before publishing a new version.
