# The Bench Project · Cascais

[Explorar o mapa](https://the-bench-project-cascais.vercel.app) · [Relatório técnico](RELATORIO.md) · [Modelo](MODELO.md) · [Evidência](EVIDENCIA.md) · [Dados](DADOS.md) · [Proposta](plan.json)

**Pedro Maria Sousa · Project Lead**

Estudo independente de uma rede de descanso pedonal nas quatro freguesias de Cascais. A proposta recomendada identifica 327 locais para inspeção. O mapa abre diretamente no centro, com bancos registados a verde, propostas em coral e ligações a violeta. Seleciona **Concelho** para ver toda a área. **Ver impacto** apresenta os custos, a distribuição, os troços críticos, a comparação das ligações e a exportação em GeoJSON. Os três cenários são cumulativos.

**Avaliar percurso** permite testar uma linha desenhada ou importada em GPX, KML, GeoJSON ou CSV. A comparação usa sempre os mesmos locais do cenário escolhido. Os parâmetros pessoais não alteram a proposta. Os ficheiros são processados localmente. Limites de 15 MB, 120 000 pontos e 150 km no recorte. Usa o menu do título para procurar uma rua. Roda o mapa com Shift e arrasta. Consulta Sobre para conhecer os limites dos dados.

## Construir e reproduzir

Com Node.js 22 ou posterior, sem dependências externas, executa `node --test *.test.mjs` e `node build.mjs`. Abre `dist/index.html` num navegador recente. A compilação inclui os dados e os dois processos de trabalho. A distribuição não depende de serviços cartográficos em tempo real.

Para reproduzir os dados, segue [DADOS.md](DADOS.md) e a secção seguinte. Para recalcular o plano executa `node plan.mjs --diagnostics` após gerar `features.gz` e `terrain.gz`. O ficheiro versionado `plan.json` permite validar a publicação sem repetir a otimização. Os testes do antigo gerador em [MATHS.md](MATHS.md) documentam a primeira edição. A aplicação atual usa apenas a função compareRoute para avaliar trajetos pessoais. O compromisso entre objetivos está em [MODELO.md](MODELO.md).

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
