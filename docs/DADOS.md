# Cascais · dados geográficos e verificação do inventário

Esta versão cruza um extrato do OpenStreetMap, a altimetria da Mapzen e contagens de residentes dos Censos de 2021 por freguesia. Cada fonte tem uma escala diferente. Uma coordenada indica uma localização cartográfica. Nem a precisão numérica da coordenada nem a inclusão no modelo comprovam o estado do local.

## Distribuição dos 245 bancos representados por pontos

Contagem de nós `amenity=bench`, excluindo `access` ou `foot` com os valores `private` e `no`. A atribuição às freguesias usa o anel exterior de maior área de cada relação administrativa, sem ilhéus. As áreas aproximadas resultam da projeção local. As contagens excluem mesas de piquenique, representações lineares ou em área e assentos sem etiqueta própria.

| Freguesia e relação OSM | Área terrestre (km²) | Bancos | Por km² | Com encosto indicado | Registos de farmácias | Estações e apeadeiros |
|:--|--:|--:|--:|--:|--:|--:|
| [Alcabideche](https://www.openstreetmap.org/relation/6519605) | 39,77 | 25 | 0,63 | 14 | 10 | 0 |
| [São Domingos de Rana](https://www.openstreetmap.org/relation/6519606) | 20,36 | 37 | 1,82 | 28 | 10 | 0 |
| [Carcavelos e Parede](https://www.openstreetmap.org/relation/6519612) | 8,09 | 51 | 6,30 | 22 | 15 | 2 |
| [Cascais e Estoril](https://www.openstreetmap.org/relation/6519611) | 29,18 | 132 | 4,52 | 101 | 16 | 5 |
| **Concelho** | **97,40** | **245** | **2,52** | **165** | **51** | **7** |

O [processo de verificação](VERIFICACAO.md) acrescentou um banco linear em Cascais e Estoril. O inventário usado no mapa e no modelo passou assim para 133 registos nessa freguesia e **246 no concelho**. A tabela e o agrupamento DBSCAN descrevem apenas a camada pontual inicial, para permitir a reprodução do diagnóstico.

O total de 245 coincide com a contagem pelo limite do [concelho](https://www.openstreetmap.org/relation/5400889). Em 51 registos o campo de encosto está vazio. Mesmo um banco com acesso permitido pode estar degradado ou num jardim com horário limitado. Uma zona com poucos registos pode estar mal cartografada.

Para distinguir conjuntos de bancos de locais dispersos, agrupámos pontos com o algoritmo DBSCAN em planta. Um núcleo exige três bancos, incluindo o próprio, num raio escolhido para a análise. A expansão segue núcleos contíguos. Um ponto de fronteira partilhado fica no primeiro grupo encontrado, por ordem do extrato. Com raios de 50, 75 e 100 m, respetivamente, há 196, 202 e 206 registos agrupados, sempre em 33 grupos. Com 75 m, o maior conjunto contém 19 bancos e 43 ficam fora de qualquer grupo. É possível haver muitos bancos no mesmo largo e um percurso sem qualquer pausa logo a seguir. Estes grupos servem apenas para descrever a concentração. A análise de acessibilidade utiliza o grafo pedonal.

## Cobertura e limites das fontes

O programa `diagnostics.mjs` atribui contabilisticamente cada geometria linear à freguesia do vértice de índice central. Trata-se de uma contagem de objetos antes da divisão em arestas do grafo. Pode haver geometrias que atravessem mais do que uma freguesia.

- Das 15 706 vias admitidas para análise de circulação, só 26 têm informação de inclinação e apenas três apresentam uma percentagem. Foram identificadas 445 geometrias de escadas. A camada de estudo exclui-as. O desenho de um trajeto pelo visitante pode ainda atravessar escadas.
- Das 3 185 vias pedonais que passam o filtro inicial para novas instalações, quatro indicam a largura, uma indica a inclinação e 634 indicam o tipo de pavimento. A marcação de um ponto no eixo de um caminho é uma referência longitudinal. A implantação exige encontrar espaço lateral e medir a largura livre real.
- Os 4 985 registos de destinos incluem 1 187 de transportes, sete de estações ferroviárias, 1 355 de comércio, 51 de farmácias, 153 de saúde e apoio social, 192 de educação, 58 de serviços cívicos e 1 982 de espaços verdes ou recreativos. Um jardim pequeno e um parque grande contam como registos. Paragens opostas, plataformas, entradas, nós e áreas da mesma instalação podem produzir mais de um registo. O centro aproximado de uma área resulta da média dos vértices e pode cair fora de um polígono côncavo. Um destino indica uma possível razão para a deslocação. Não mede o número de utilizadores.
- Há 55 911 geometrias potencialmente residenciais. Só 2 868 têm uso residencial explícito entre as tipologias selecionadas. As restantes têm `building=yes` com centro em `landuse=residential`. Retêm-se polígonos fechados com área de 35 a 2 500 m², excluindo os destinos identificados. São limites exploratórios que podem excluir edifícios de habitação coletiva ou incluir anexos. No extrato, os pisos declarados têm um limite de 30, usando-se um piso na ausência de informação. O cálculo da procura limita a contribuição de cada edifício a 15 pisos. Os 55 911 registos não correspondem a alojamentos contados pelo INE. As estimativas de beneficiários dependem da distribuição suposta da população no interior de cada freguesia.
- Os 1 831 registos de árvores não permitem determinar a cobertura das copas nem as horas de sombra. As árvores ilustrativas da maquete não entram na análise. Faltam também dados completos sobre propriedade, vedações, horários de acesso, atravessamentos, conservação do mobiliário e circulação observada.

A [Câmara de Cascais](https://www.cascais.pt/ocupacao-de-publica-mobiliario-urbano) inclui os bancos na definição de mobiliário urbano e a [Cascais Ambiente](https://ambiente.cascais.pt/sites/default/files/anexos/cascais_ambiente_relatorio_e_contas_2023.pdf) documenta ações de instalação e reparação. Não se confirmou nestas fontes um cadastro municipal completo, georreferenciado e reutilizável de bancos. Antes de orçamentar uma intervenção, importa conciliar estes pontos com o inventário patrimonial do município e das juntas de freguesia, incluindo reparações previstas. A [BGRI do INE](https://mapas.ine.pt/download/index2021Seccoes.phtml) permitiria validar a distribuição residencial abaixo da escala da freguesia. Os microdados geográficos dessa fonte não foram utilizados. Consultar [EVIDENCIA.md](EVIDENCIA.md) para os totais censitários.

## Filtros aplicados

A leitura distingue circulação potencial (`walk`) de locais a estudar para instalação (`candidate`). Os critérios são hipóteses prudenciais do projeto, sujeitas a validação. Uma via com `walk=true` pode ter um passeio descontínuo ou obrigatório no lado oposto.

1. Na circulação entram caminhos pedonais, vias residenciais e vias locais, incluindo algumas vias de serviço. Ciclovias exigem indicação de circulação pedonal e as vias principais exigem indicação de passeio ou permissão pedonal. Excluem-se vias com restrições explícitas de acesso, escadas, vaus assinalados, interiores, áreas, vias com proibição para cadeiras de rodas, pavimentos assinalados como muito degradados e estradas marcadas sem passeio. O programa não resolve integralmente regras condicionais nem servidões de passagem. Pode haver desvios e ligações aparentes entre níveis diferentes.
2. Para admitir uma localização, a via tem ainda de ser `footway`, `pedestrian` ou `path`. Excluem-se atravessamentos assinalados, pontes, túneis, acessos condicionados, circulação motorizada explicitamente autorizada, largura declarada inferior a 2,50 m, inclinação declarada igual ou superior a 5% em valor absoluto e indicações de inclinação sem grandeza interpretável. Aceitam-se materiais declarados no conjunto definido em `features.mjs`. Os campos em falta ficam pendentes de vistoria. Os 2,50 m são um filtro sobre a largura total indicada no mapa. A largura livre depois da obra tem de ser medida à parte.
3. As geometrias de edifícios, estradas, ferrovias, atravessamentos, barreiras, equipamentos restritos, terrenos privados e vários tipos de área natural alimentam o filtro local do otimizador. O leitor reconstitui relações administrativas, mas não todas as relações de habitat ou de proteção ambiental. A falta de uma restrição cartográfica não prova a sua inexistência. Verificar no terreno a faixa de circulação, a zona plana de apoio, a entrada lateral para cadeira de rodas, a visibilidade e as distâncias de segurança. Confirmar o domínio público, os instrumentos de ordenamento, as condicionantes ambientais e o parecer das entidades competentes.

## Altimetria

Usámos a [quadrícula Skadi N38W010](https://s3.amazonaws.com/elevation-tiles-prod/skadi/N38/N38W010.hgt.gz) dos [Terrain Tiles da Mapzen](https://registry.opendata.aws/terrain-tiles/). O ficheiro tem 3 601 por 3 601 amostras, com um segundo de arco entre amostras, aproximadamente 24 m de oeste para este e 31 m de norte para sul em Cascais. O recorte guarda 830 por 485 amostras a partir da coluna 1 740 e da linha 730, contando desde zero no canto noroeste. A altura resulta de interpolação bilinear. Os valores ausentes, codificados como −32 768, permanecem desconhecidos.

Para o ponto de estudo e a direção unitária de uma aresta, a função `grade` calcula a diferença absoluta das cotas interpoladas 60 m à frente e 60 m atrás, divide por 120 m e multiplica por 100. Esta janela de quatro a cinco intervalos da grelha atenua ruído de pequena escala. Mede o contexto topográfico nessa direção e pode abranger edifícios, taludes e água. Não segue uma curva do passeio. Uma rampa curta pode ficar invisível e uma via plana junto a uma encosta pode parecer íngreme. Confirmar as inclinações longitudinal e transversal com levantamento local. A [DGT disponibiliza modelos LiDAR](https://www.dgterritorio.gov.pt/descarregamento-de-dados-lidar-de-portugal-continental) de 0,50 e 2 m para futura validação.

Dados de relevo europeus produzidos com dados e informação do Copernicus financiados pela União Europeia, camadas EU-DEM. Dados globais SRTM e GMTED2010 disponibilizados pelo U.S. Geological Survey. ETOPO1 disponibilizado pela NOAA. Consulte as [condições e atribuições originais da Tilezen](https://github.com/tilezen/joerd/blob/master/docs/attribution.md). O recorte e os cálculos de declive são transformações do projeto. As licenças de origem mantêm-se.

## Reprodução

O extrato português da [Geofabrik](https://download.geofabrik.de/europe/portugal.html) de 25 de dezembro de 2026 contém dados © [colaboradores do OpenStreetMap](https://www.openstreetmap.org/copyright), sob [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). As bases geográficas derivadas do OpenStreetMap mantêm essa licença. A licença MIT do código não altera as licenças das fontes.

Para repetir a [otimização](MODELO.md) basta utilizar os extratos compactados distribuídos com o projeto. Para reconstruir esses dados auxiliares a partir das fontes, usar Node.js 22, C++17 e zlib. Depois de obter os dois ficheiros de origem, executar

```sh
c++ -O3 -std=c++17 scripts/osm.cpp -lz -o osm
./osm portugal-261225.osm.pbf > raw.json
./osm --boundary portugal-261225.osm.pbf > boundary.json
node scripts/prepare.mjs
c++ -O3 -std=c++17 scripts/features.cpp -lz -o features
./features portugal-261225.osm.pbf > features.raw.json
node scripts/features.mjs
node scripts/terrain.mjs N38W010.hgt.gz
node scripts/diagnostics.mjs
```

O diagnóstico inclui testes de regressão das contagens territoriais, dos filtros de segurança cartográfica, dos agrupamentos e do recorte altimétrico. Os valores de referência dizem respeito apenas a esta edição.

O resultado intermédio `features.gz` contém o retângulo de estudo e uma margem de concelhos vizinhos para o cálculo de continuidades. Tem 418 bancos pontuais antes da seleção pelos limites administrativos. A coleção adicional `furniture` conserva geometrias e etiquetas de assentos, incluindo as indicações negativas. A soma das duas coleções duplicaria os bancos pontuais. O SHA-256 de `features.gz` nesta edição é `01fcf0e564b4428f17f4ae92806e0b35acae5a7ccda0168a65b7337cfc9477dc`. A compressão pode variar com a versão da zlib. A aplicação não necessita deste ficheiro para visualizar os resultados pré-calculados. Cada posição usa metros no plano local, com leste positivo, sul positivo e origem em 38,7° N, 9,42° O. A resolução de armazenamento de um centímetro preserva vértices coincidentes e não corresponde à exatidão da medição. O recorte `terrain.gz` conserva os inteiros de 16 bits da grelha original, por linha e com o byte mais significativo primeiro.

| Ficheiro inicial | SHA-256 |
|:--|:--|
| `portugal-261225.osm.pbf` | `c6b30a9f46609eddc579a56e6494d5ebcab93f1e812c2942ec5d480e86d99387` |
| `N38W010.hgt.gz` | `268122e2b85e3c22cfcebea82c804586198dbaab6f163b88b97a9a161e13a499` |

Para outra autarquia, rever os limites do leitor e os nomes administrativos em `features.cpp`, a ordem das freguesias em `features.mjs`, as escalas e a projeção em `data.mjs`, as quadrículas e a origem do recorte em `terrain.mjs` e as hipóteses locais de acesso e de ocupação residencial. Restaurar o mesmo sistema de coordenadas no mapa e no grafo. Recalcular a comparação com os limites administrativos, as contagens censitárias, os corredores e a sensibilidade aos dados omissos antes de interpretar resultados.

## Contexto fora do concelho

A imagem de enquadramento usa o mesmo extrato do OpenStreetMap, com 24 m por píxel. Contém apenas costa, ocupação do solo e vias simplificadas. Não alimenta o cálculo nem acrescenta bancos ou edifícios à maquete.

```sh
c++ -DREGIONAL_CONTEXT -O3 -std=c++17 scripts/osm.cpp -lz -o region
./region portugal-261225.osm.pbf > region.raw.json
node scripts/region.mjs region.raw.json
```
