[![The Bench Project · Cascais. Mapped seats and the recommended scenario with strategic links enabled at Cascais Bay.](assets/cascais.jpg)](https://the-bench-project-cascais.vercel.app/)

<div align="center">

**[Open the map](https://the-bench-project-cascais.vercel.app/)**　·　[Relatório em português](docs/RELATORIO.md)　·　[Reproduce the study](docs/REPRODUCIBILITY.md)　·　[Report a bench](CONTRIBUTING.md)

<sub>Baía de Cascais · Recommended scenario with strategic routes enabled · © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a></sub>

</div>

# How far is the next bench?

On the waterfront between Cascais and Estoril, the longest stretch without a mapped seat is **907 metres** along the section studied. Under the proposed plan, that gap falls to **240 metres**. For someone who needs to rest every 100 metres, the walk is still too long.

The Bench Project maps that question across **1,479 km of potential walking routes** in Cascais, Portugal. Choose a street, draw a walk or import a track. The map compares gaps before and after the same fixed public seating proposal.

## A shortlist for fieldwork

The study identifies **329 places to inspect**. The first places to check are P13 and P19 on the Paredão and P95 in Alcabideche. At these three sites, plausible missing seating could account for the entire predicted gain in network coverage.

| Scenario | Added seats | Indicative capital | Network within local rest threshold |
| --- | ---: | ---: | ---: |
| Mapped inventory | 0 | €0 | 0.86% |
| First phase | 100 | €100,000 | 1.67% |
| Recommended | 329 | €329,000 | 4.23% |
| Extended | 800 | €800,000 | 8.63% |

Only three of the 24 studied routes meet the full continuity test after the proposed changes. Physical access, available width and permission to install remain open questions at every site. This is an independent planning study with no municipal approval.

## Como ler o mapa

O mapa abre com todo o concelho. Ativa **Ligações** para ver os percursos estudados ou escolhe **Repor vista** para voltar ao início. Os símbolos verdes representam bancos cartografados. O sinal de mais identifica uma proposta. Procura uma referência como P13 para consultar as incertezas do local. Desenha ou importa um percurso para comparar os troços sem descanso. Os teus percursos são processados no dispositivo. A falta de um registo no mapa não prova que falte um banco na rua.

## How locations are chosen

The model checks 246 mapped seats against a pedestrian graph. It screens for likely duplicates and treats 484 indications of seating at other facilities separately. It ranks eligible sites by their contribution to connected routes, territorial representation and additional coverage, then compares budgets along the resulting curve. Alternative inventories test sensitivity to missing observations.

- [Data and provenance](docs/DADOS.md) · [Inventory verification](docs/VERIFICACAO.md) · [Research and standards](docs/EVIDENCIA.md)
- [Objective, constraints and validation](docs/MODELO.md) · [Machine-readable results](data/plan.json) · [Boat geometry](docs/BARCOS.md)

## Explore the project

| For | Start here |
| --- | --- |
| Residents | [Read a proposal in Portuguese](docs/RELATORIO.md) or [correct the inventory](.github/ISSUE_TEMPLATE/01-local.yml) |
| Planners | [Inspect costs and sensitivity](docs/MODELO.md) and [check source coverage](docs/VERIFICACAO.md) |
| Researchers | [Rebuild the plan](docs/REPRODUCIBILITY.md), [cite this version](CITATION.cff) and [review data rights](docs/DATA-LICENSING.md) |
| Developers | [Explore the renderer](engine), [run the tests](tests) and [review changes](CHANGELOG.md) |

## Run locally

Use Node.js 22 from the repository root. No API key or package installation is required.

```sh
npm run ci
npm run plan
```

Open `dist/index.html` in a recent browser. The second command reproduces the model and rewrites `data/plan.json`. Run `npm run build` to embed a changed plan.

**Project Lead** · Pedro Maria Sousa

[Contribute](CONTRIBUTING.md) · [Cite](CITATION.cff) · [Code and original prose](LICENSE) · [Conduct](CODE_OF_CONDUCT.md) · [Security](SECURITY.md)

[Privacidade](https://the-bench-project-cascais.vercel.app/privacidade.html) · [Procedimentos de proteção de dados](docs/PRIVACIDADE.md)
