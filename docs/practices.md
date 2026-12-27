# How to maintain the public record

A resident should be able to question a specific location. A reviewer should then be able to trace that location to the source used in a particular release. These are the repository decisions that support those two tasks.

## Start with the map

[MapLibre GL JS](https://github.com/maplibre/maplibre-gl-js) gets readers to a working map quickly. [Observable Plot](https://github.com/observablehq/plot) and [deck.gl](https://github.com/visgl/deck.gl) make it easy to inspect visual results and reach the supporting documentation. For Cascais, show the live map and one current view in the README. Keep a legible map credit and label the investment scenario shown. Replace the image when the proposal changes.

## Separate observations from software defects

The [OpenStreetMap website](https://github.com/openstreetmap/openstreetmap-website) distinguishes work on the site from editing the map. [NetworkX](https://github.com/networkx/networkx) distinguishes public bug reports from sensitive disclosures. Here, residents can [report a bench](../CONTRIBUTING.md) without a development setup. Reviewers should preserve the date and source of each observation. Private route files do not belong in public bug reports.

## Make the experiment repeatable

[QGIS](https://github.com/qgis/QGIS) offers different documentation for users and contributors. [OSMnx](https://github.com/gboeing/osmnx) connects street network analysis to citation and data terms. [rOpenSci targets](https://github.com/ropensci/targets) explains how work moves through a reproducible pipeline. For this project, review [data preparation](DADOS.md), [verification](VERIFICACAO.md) and [optimisation](MODELO.md) separately. A camera change should be reviewable without rerunning the optimiser. A change to the inventory should carry a comparison against the previous proposal.

## Before publishing

1. Check public links, installation instructions and reporting paths against [GitHub's community profile checklist](https://docs.github.com/en/communities/setting-up-your-project-for-healthy-contributions/about-community-profiles-for-public-repositories) and the [Open Source Guides](https://opensource.guide/starting-a-project/).
2. Match the release version, date and source URL in [CITATION.cff](../CITATION.cff) to the published release. Follow the [CFF schema guide](https://github.com/citation-file-format/citation-file-format/blob/main/schema-guide.md), [GitHub citation guidance](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-citation-files) and [Johns Hopkins repository recommendations](https://ospo.library.jhu.edu/learn-grow/public-code-repository-best-practices/). Add a persistent identifier only after one has actually been registered.
3. Check that the release preserves input versions, checksums, units, coordinate conventions and [reuse terms](DATA-LICENSING.md). The [FAIR data principles](https://www.gofair.foundation/fair-principles) and [FAIR principles for research software](https://www.rd-alliance.org/wp-content/uploads/2022/03/FAIR4RS20principles20v1.0.pdf) guide this review. A repository tag alone provides no guarantee of long-term preservation.
