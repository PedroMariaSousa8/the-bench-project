# Software, data and map credits

The project's original source code and documentation use the [MIT licence](../LICENSE). Keep its copyright and permission notice with copies or substantial portions. Third-party sources retain their own terms, including when a dataset is compressed or embedded in the application.

## Geographic database

**© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)**. The source is the [Geofabrik Portugal extract](https://download.geofabrik.de/europe/portugal.html) dated 25 December 2026. The project clips, filters, projects and encodes this material. Its derived geographic databases use the [Open Database Licence 1.0](https://opendatacommons.org/licenses/odbl/1-0/). This covers the OSM-derived data in `cascais.gz`, the intermediate pedestrian network, the derived location database in `plan.json` and their embedded copies.

When distributing a database, preserve its licence and provenance. When publicly using a modified derivative database, make the required machine-readable database or alterations available under the applicable share-alike terms. The ODbL distinguishes database rights from rights in individual contents. Terrain, statistical information and other separately sourced content keep the terms below.

For a map, screenshot, social preview or printed figure, retain visible OpenStreetMap credit. Link it to the [copyright page](https://www.openstreetmap.org/copyright) or include the address in a non-interactive medium. See the [OpenStreetMap Foundation attribution guidelines](https://osmfoundation.org/wiki/Licence/Attribution_Guidelines). A symbol for a proposed site represents a project decision and does not establish that OpenStreetMap records a bench there.

## Elevation

`terrain.gz` is a cropped and recompressed portion of [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/), Skadi N38W010. Europe terrain data produced using Copernicus data and information funded by the European Union, EU-DEM layers. Global GMTED2010 and SRTM data courtesy of the U.S. Geological Survey. ETOPO1 courtesy of NOAA. See the [Tilezen source and attribution notes](https://github.com/tilezen/joerd/blob/master/docs/attribution.md) for source-specific terms. The project interpolates heights and estimates broad gradients. These derived values are unsuitable for certifying the slope of a pavement.

## Census data

Instituto Nacional de Estatística, I. P. · Censos 2021. The parish totals come from [Perfil Local de Saúde de Cascais 2024, table 2, page 12](https://data.cascais.pt/sites/default/files/2024-11/Brochura%20PerfilLocalSaude_Cascais2024_V2.cleaned.pdf#page=12). INE makes its statistical information available under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) with source attribution under its [reuse terms](https://ine.pt/xportal/xmain?INST=3585857&xpgid=ine_cont_inst&xpid=INE). The project distributes parish totals across mapped buildings and estimates network access. The estimates are the project's own calculations. This notice does not grant rights to the municipal report's design, photographs or text.

## Evidence and reuse

Citing a study, a municipal document or a photograph does not transfer rights to reproduce it. When contributing location evidence, provide a link, date, provenance and any known reuse restrictions. Retain uncertainty when the source has no observation date or precise coordinate. Do not copy restricted imagery into the repository.

[Source checksums and transformations](DADOS.md) · [Verification](VERIFICACAO.md) · [Scientific references](EVIDENCIA.md) · [Software citation](../CITATION.cff)
