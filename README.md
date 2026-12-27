# The Bench Project · Cascais

[Explore the map](https://the-bench-project-cascais.vercel.app/) · [Relatório em português](docs/RELATORIO.md) · [Mathematical model](docs/MODELO.md) · [Report a location](CONTRIBUTING.md)

Where would an extra bench shorten a long walk without a place to rest? This independent study compares public seating across the municipality of Cascais, Portugal. Select a proposal to inspect the evidence, or trace a walk to compare the longest gap before and after the proposed changes.

[![Cascais Bay, with mapped seats and proposed locations along the waterfront](assets/cascais.jpg)](https://the-bench-project-cascais.vercel.app/)

Map © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). [Data credits and terms](docs/DATA-LICENSING.md).

## What the map finds

The study identifies **329 places to inspect**. The first places to check are P13 and P19 on the Paredão and P95 in Alcabideche. At these three sites, plausible missing seating could account for the entire predicted gain in network coverage.

| Scenario | Added seats | Indicative capital | Network within local rest threshold |
| --- | ---: | ---: | ---: |
| Mapped inventory | 0 | €0 | 0.86% |
| First phase | 100 | €100,000 | 1.67% |
| Recommended | 329 | €329,000 | 4.23% |
| Extended | 800 | €800,000 | 8.63% |

On the studied Cascais to Estoril section, the longest gap falls from 907 to 240 metres. Only three of the 24 studied routes meet the full continuity test after the proposed changes. Physical access, available width and permission to install remain open questions at every site. This is an independent planning study with no municipal approval.

## Como ler o mapa

Os círculos verdes com um banco representam registos cartográficos. O sinal de mais identifica uma proposta. Procura uma referência como P13 para consultar as incertezas do local. Desenha ou importa um percurso para comparar os troços sem descanso. Os teus percursos são processados no dispositivo. A falta de um registo no mapa não prova que falte um banco na rua.

## How locations are chosen

The model checks 246 mapped seats against a pedestrian graph. It screens for likely duplicates and treats 484 indications of seating at other facilities separately. It ranks eligible sites by their contribution to connected routes, territorial representation and additional coverage, then compares budgets along the resulting curve. Alternative inventories test sensitivity to missing observations.

- [Data and provenance](docs/DADOS.md) · [Inventory verification](docs/VERIFICACAO.md) · [Research and standards](docs/EVIDENCIA.md)
- [Objective, constraints and validation](docs/MODELO.md) · [Machine-readable results](data/plan.json) · [Boat geometry](docs/BARCOS.md)

## Run locally

Use Node.js 22 from the repository root. No API key or package installation is required.

```sh
npm run ci
npm run plan
```

Open `dist/index.html` in a recent browser. The second command reproduces the model and rewrites `data/plan.json`. Run `npm run build` to embed a changed plan.

**Project Lead** · Pedro Maria Sousa

[Contribute](CONTRIBUTING.md) · [Cite](CITATION.cff) · [Code and original prose](LICENSE) · [Conduct](CODE_OF_CONDUCT.md) · [Security](SECURITY.md)
