# The Bench Project · Cascais

Qual é a maior distância que uma pessoa tem de percorrer a pé sem encontrar um banco?

Este mapa tridimensional permite comparar a distribuição dos bancos cartografados com uma proposta de novos locais de descanso. A unidade de análise é o percurso de uma pessoa, medido ao longo do caminho. A distância em linha reta entre dois bancos pode ocultar um grande desvio.

**Direção do projeto (Project Lead)** · Pedro Maria Guedes de Sousa

[Modelo matemático e demonstração](MATHS.md) · [Critérios de acessibilidade e fontes](CRITERIOS.md) · [Licença](LICENSE)

## Explorar

- No menu The Bench Project, escolhe um percurso, procura uma rua ou visita outra zona do concelho.
- Os símbolos verdes representam bancos mapeados. Os sinais de adição em coral representam propostas para o percurso selecionado. Um número junto ao símbolo indica um grupo de bancos próximos.
- Seleciona o maior intervalo para comparar o cenário atual com o proposto. Altera a distância máxima entre pausas, a tolerância lateral ou o requisito de encosto. Podes excluir individualmente um banco e voltar a incluí-lo.
- Com a opção de reserva, o programa avalia a indisponibilidade de um banco de cada vez. Um banco que apareça em várias passagens fica indisponível em todas elas.
- Desenha livremente ou segue a rede de ruas e caminhos. Usa Shift e arrasta para rodar e inclinar a maquete. A bússola orienta a vista para norte. O botão 2D mostra a planta.
- Importa um percurso contínuo em GPX, KML, GeoJSON ou CSV, em WGS84. No CSV sem cabeçalho, usa longitude seguida de latitude. Limites de 15 MB, 120 000 pontos e 150 km na área cartografada.
- Exporta a linha e os locais em GeoJSON. O ficheiro contém coordenadas precisas. Revê o conteúdo antes de o partilhares.

Os dados de percurso ficam no navegador. A aplicação funciona sem chaves de serviços externos, sem contas e sem pedidos de geolocalização.

## Interpretar o resultado

Em 25 de dezembro de 2026, o extrato contém **245 nós de banco elegíveis na área continental do concelho de Cascais**. Inclui-se uma margem dos concelhos vizinhos para mostrar a continuidade das ruas. Uma ausência no mapa pode ser uma omissão do inventário. A distância padrão de 50 m é ajustável e deriva de uma recomendação britânica para zonas pedonais muito frequentadas. A tolerância lateral inicial de 12 m é uma hipótese de trabalho.

A simulação pressupõe descanso à partida e à chegada. As posições propostas indicam a distância ao longo do percurso, sujeita à validação do local. Um banco próximo pode estar do outro lado de uma estrada ou de uma vedação. A rede, tratada como bidirecional, pode incluir escadas e vias sem passeios. As alturas são estimadas a partir de pisos ou de valores ilustrativos. A maquete não modela o relevo. O resultado não certifica condições de circulação, segurança ou acessibilidade.

## Execução local

Com Node.js 22 ou posterior, sem instalar dependências, executa na raiz do repositório

```sh
node --test *.test.mjs
node build.mjs
```

Abre `dist/index.html` num navegador recente. O ficheiro inclui o mapa comprimido e pode ser copiado para outro dispositivo. A vista ortográfica é calculada em `map.mjs`, o encaminhamento A* em `routing.mjs` e a análise dos intervalos em `maths.mjs`. Os traçados são aproximados à rede até 60 m no modo automático. O desenho livre não faz esse ajuste.

## Reproduzir os dados

Dados © [colaboradores do OpenStreetMap](https://www.openstreetmap.org/copyright), sob [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/), obtidos através da [Geofabrik](https://download.geofabrik.de/europe/portugal.html). O ficheiro `cascais.gz` é a base de dados derivada, comprimida com gzip. O código e a documentação têm licença MIT.

O extrato de origem foi `portugal-261225.osm.pbf`. Para reconstruir a base com o mesmo extrato, usa um compilador C++17 e zlib.

```sh
c++ -O3 -std=c++17 osm.cpp -lz -o osm
./osm portugal-261225.osm.pbf > raw.json
./osm --boundary portugal-261225.osm.pbf > boundary.json
node prepare.mjs
node build.mjs
```

O recorte cobre as longitudes −9,510 a −9,295 e latitudes 38,670 a 38,792. A contagem municipal usa o anel principal da [relação 5400889](https://www.openstreetmap.org/relation/5400889). Excluem-se bancos com acesso marcado como privado ou proibido. O leitor usa geometrias de vias individuais para os elementos de contexto, sem reconstruir todos os multipolígonos. A linha da costa e os percursos guardados dependem deste extrato. Se o substituíres, verifica também a data, os percursos e os testes de referência.

As coordenadas locais usam uma aproximação plana centrada em 38,7° N, 9,42° O, com 86 986 m por grau de longitude e 111 010 m por grau de latitude. A codificação dos traçados guarda diferenças em decímetros. A dos bancos conserva centímetros, sem pressupor uma precisão equivalente no terreno.
