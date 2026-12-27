# Contributing to The Bench Project

Contributions in Portuguese or English are welcome. A correction to one bench location can change several walking routes. Use the [issue forms](https://github.com/PedroMariaSousa8/the-bench-project/issues/new/choose) to report a location, a software problem or a question about the model. You can contribute without installing anything.

## Reportar um banco em Cascais

No mapa, seleciona o banco ou a proposta. Indica o identificador, a versão do plano e uma referência pública que permita encontrar o local. Diz o que observaste, quando e de que lado do caminho. Se a localização for aproximada, indica a margem de dúvida.

Distingue um banco de uso público de uma cadeira de esplanada. Se não conseguiste ver bem o local, descreve o obstáculo. Uma fotografia antiga ou a falta de um registo no mapa não provam que o banco desapareceu.

Não publiques rostos, matrículas, moradas pessoais, rotinas de deslocação ou imagens de terceiros sem autorização. Se uma fonte externa permitir consulta, partilha a ligação e indica as condições de reutilização.

## Review a location

1. Check the mapped object, the proposed site and the [verification method](docs/VERIFICACAO.md). Record the observation date separately from the map snapshot date.
2. Check both sides of the route for duplicates. A wall, crossing or staircase may separate nearby points. Preserve conflicting evidence and record what remains unknown.
3. Keep reported sightings separate from confirmed infrastructure. If a change affects site eligibility, regenerate the affected outputs and report the change in priorities and gaps. Never edit a generated coordinate by hand to improve the map.

For underlying OpenStreetMap errors, follow [OpenStreetMap's contribution guidance](https://wiki.openstreetmap.org/wiki/Beginners%27_guide). Proposed benches are planning results. Do not add them to the live inventory as installed seats.

## Change the software

Fork the repository and work on a branch from the current main branch. Keep each change focused on one finding. The browser build uses Node.js 22 without runtime packages or API keys. Run these checks from the repository root.

```sh
npm test
node build.mjs
```

Open `dist/index.html` in a recent browser. The stored datasets support local map testing. For a fresh analysis, follow the [data preparation notes](docs/DADOS.md) and [model description](docs/MODELO.md).

- **Map changes** should preserve the initial view, bench distinctions and the selected scenario while moving the camera. Check a narrow window, keyboard focus and reduced motion. Include a cropped screenshot with map credit if the appearance changed.
- **Model changes** should document the changed assumption, units, source, effect at equal budget and a regression test. Explain who gains coverage and which gaps remain.
- **Data changes** should identify the source, observation date if known, retrieval date, licence, transformation and version. Keep raw downloads, personal tracks and local configuration out of the pull request.
- **Language changes** should use European Portuguese for the application. Keep terms for observations, estimates and proposals distinct.

Include the checks run and anything left untested. Original code and prose use the [MIT licence](LICENSE). See [data terms](docs/DATA-LICENSING.md) before sharing geographic material. Follow the [code of conduct](CODE_OF_CONDUCT.md) and use the [security policy](SECURITY.md) for sensitive reports.
