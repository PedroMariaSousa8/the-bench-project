# Release history

## 3.0.0 · 27 December 2026

[Map](https://the-bench-project-cascais.vercel.app/) · [Results](docs/RELATORIO.md) · [Verification](docs/VERIFICACAO.md)

- **Inventory** · Include a bench drawn as a line. Preserve 484 secondary indications separately and flag ambiguous evidence. No independently surveyed seats.
- **Planning** · Defer 284 potential sites near seating evidence. Rerank all 800 sites and compare three missing-seat scenarios. The recommended phase retains 303 previous positions, removes 24 and adds 26. Inspect P13, P19 and P95 first.
- **Application** · Start at the municipal boundary with routes hidden. Restore the view from the planning panel. Distinguish bench groups, keep selections during movement and respect reduced motion. Validate twenty persistent boat courses against the published coast and obstacles.
- **Reproduction** · Publish inputs, checksums, code, tests, citation metadata and a procedure for correcting a location.

## Earlier deployments

[Second round](https://github.com/PedroMariaSousa8/the-bench-project/commit/7b68629889bbd819d86f4f3125014fb276ff201e) introduced a fixed municipality-wide plan of 327 sites, budget comparisons and worker-based rendering. The [first round](https://github.com/PedroMariaSousa8/the-bench-project/commit/e7876918084838c72a152a824935f98117f528fd) analysed seats for individual routes. These links identify commits in the development history.

## Version policy

Change the major version for incompatible analytical or schema changes, the minor version for compatible features or new snapshots, and the patch version for corrections. Pair the software version with the model identifier and plan checksum when quoting results. Compare locations by coordinates and source, since ranking can change site IDs.
