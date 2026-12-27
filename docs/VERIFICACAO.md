# Que bancos existem em Cascais?

**Há 246 bancos cartografados e nenhum confirmado de forma independente pelo projeto.** Há também 484 indicações de assentos associados a outros equipamentos. Uma paragem pode ter um banco já contado ou um assento reservado a passageiros. Os locais de instalação continuam sujeitos a vistoria.

[Fontes e licenças](DADOS.md) · [Verificação](../model/verification.mjs) · [Modelo](MODELO.md) · [Resultados](../data/plan.json) · [Testes](../tests/verification.test.mjs)

## O que mudou

A primeira contagem só incluía pontos. Ao rever também as linhas do extrato de 25 de dezembro de 2026, encontrámos um [banco representado por 20 vértices](https://www.openstreetmap.org/way/1596513200) em Cascais e Estoril. Contámos uma única unidade. Para o associar à rede usámos o ponto a metade do comprimento da linha, a 10,15 m de um vértice pedonal. Para excluir implantações demasiado próximas medimos a distância mínima a todos os segmentos da linha.

O filtro adicional de mobiliário retirou 284 posições da lista de candidatos após os outros filtros. Voltámos a calcular a sequência completa de 800 propostas e o investimento recomendado. Dos 327 locais da recomendação anterior, 303 mantiveram as coordenadas. Saíram 24 e entraram 26, num total de **329**. O identificador P indica a posição na sequência desta edição e pode mudar com os dados.

## Como ler os dados

| Estado | Critério e consequência |
| --- | --- |
| Confirmado no local | Observação independente, datada e referenciada, com verificação de utilização pública. Nenhum registo nesta edição. |
| Cartografado | Registo OSM próprio, `amenity=bench`. Os 246 têm o estado `mapped`. Só 210 se ligam à rede até 15 m. |
| Indício associado | Etiqueta [`bench=yes`](https://wiki.openstreetmap.org/wiki/Key:bench) noutro objeto. Entra na triagem e nos testes de omissões. |
| Possível banco em imagem | Deteção a rever. Nenhuma deteção aceite nesta edição. |
| Cobertura observacional desconhecida | Não há levantamento suficientemente completo que permita declarar a ausência de assentos. Aplica-se a todos os locais candidatos. |
| Proposta para vistoria | Posição na sequência de otimização, com o estado `inspection_required`. Nenhuma obra tem viabilidade física confirmada. |

O extrato `features.gz` guarda a coleção `furniture`. Cada registo conserva o tipo e o identificador OSM, a geometria, o tipo de equipamento, a indicação de assento, a restrição de acesso, a informação de encosto, a data e a fonte declarada quando existem. A proveniência comum é OpenStreetMap. Não se conhecem os erros de posicionamento individuais. O campo `accuracy` dos bancos fica nulo e o acesso efetivo continua por confirmar. A distância `offset` ao grafo não mede a precisão da fonte.

Em `verification.observations` apenas [um registo](https://www.openstreetmap.org/node/3732242462) indica 30 de março de 2023 e [outro](https://www.openstreetmap.org/node/3732242463) indica 20 de novembro de 2025. O campo `observed` conserva a primeira etiqueta disponível entre `check_date:bench`, `check_date:amenity`, `check_date` e `survey:date`. Uma data genérica pode referir-se ao objeto e não ao assento. A data do extrato nunca substitui uma observação em falta.

## Conciliação e conflitos

1. Rejeitar identificadores repetidos do mesmo tipo. Um nó e uma linha podem ter o mesmo número. Manter as geometrias e excluir objetos com acesso restrito do cálculo de cobertura.
2. Separar os bancos dos 418 registos de paragem, 20 abrigos, 17 plataformas, 28 mesas de piquenique e uma praça de táxis que indicam assento. Preservar as 406 indicações negativas. Um `bench=no` descreve o equipamento, sem excluir bancos na rua.
3. Assinalar indícios contraditórios até 6 m, usando o ponto representativo de um objeto e a geometria do outro. O limiar serve para revisão humana e não estima o erro posicional. O teste não encontrou pares contraditórios. Dois bancos ficam perto de mesas com assento. Os respetivos identificadores mantêm-se em `related`. A proximidade não basta para fundir objetos.
4. Adiar candidatos a menos de 22 m de um banco ou de um assento indicado numa paragem, abrigo ou praça de táxis. Uma plataforma pode estar do outro lado da via férrea e uma mesa pode não oferecer condições equivalentes. Para estas duas classes só se assinala a proximidade e testa a hipótese de utilização. As distâncias em planta podem atravessar barreiras.
5. Registar em `sites[].audit` todas as indicações positivas a menos de 50 m, a distância em planta ao banco mapeado mais próximo, as ressalvas e o ganho de rede em cada teste. Há 47 locais recomendados perto de indicações e 64 com algum aviso de mobiliário ou do Paredão.

## Se houver outros bancos

Repetimos a avaliação na mesma ordem, sem escolher locais novos entre testes. A coluna de ganho mede a extensão que os 329 locais acrescentam à rede já servida em cada hipótese. O mesmo vértice só conta uma vez. Os pontos simulados não aparecem no inventário.

| Hipótese | Vértices adicionais de descanso | Cobertura inicial | Cobertura final | Ganho |
| --- | ---: | ---: | ---: | ---: |
| Só bancos cartografados | 0 | 0,86% | 4,23% | 49,84 km |
| Todos os indícios associados utilizáveis até 15 m da rede | 407 | 3,61% | 6,78% | 46,80 km |
| Indícios e pausas adicionais no Paredão | 421 | 3,66% | 6,79% | 46,28 km |
| Indícios e 49 posições dispersas | 456 | 3,94% | 7,06% | 46,23 km |

No teste costeiro escolhemos o primeiro vértice a partir dos 50 m e depois a cada 100 m da ligação Cascais a Estoril. No teste disperso usámos as primeiras 49 posições fora da seleção alargada na permutação com semente 112. São hipóteses para medir sensibilidade, sem probabilidades atribuídas.

Em 60 dos 329 locais o ganho marginal desce mais de um centímetro em pelo menos um teste. Em três pode desaparecer. É por esses que deve começar a vistoria.

| Local | Ganho de referência | O que verificar antes de propor uma obra |
| --- | ---: | --- |
| P13, Paredão | 100,78 m | Percorrer o troço nos dois sentidos e registar assentos não cartografados. O teste costeiro elimina o ganho. |
| P19, Paredão | 32,39 m | Confirmar posições e acesso contínuo no passeio. O ganho também desaparece no teste costeiro. |
| P95, Alcabideche | 91,28 m | Verificar o assento da [paragem 1480194991](https://www.openstreetmap.org/node/1480194991), o lado da rua e a utilização pública. O ganho desaparece nos três testes. |

A estabilidade de 269 ganhos nestes testes não demonstra a necessidade de 269 obras. Um novo assento no próprio local pode eliminar o ganho. A continuidade de uma ligação também pode depender de uma pausa que acrescente pouca extensão à rede.

## Fontes complementares e limites

- O [portal municipal](https://dadosabertos.cascais.pt/), o [relatório da Cascais Ambiente](https://ambiente.cascais.pt/sites/default/files/anexos/cascais_ambiente_relatorio_e_contas_2023.pdf) e o [portal BASE](https://www.base.gov.pt/) permitem procurar intervenções. Não foi possível confirmar um cadastro completo, reutilizável e georreferenciado. Uma aquisição não prova a localização atual do mobiliário.
- A Câmara menciona bancos no [Paredão](https://www.cascais.pt/paredao-de-cascais-estoril) e quatro no [Jardim do Lavadouro em Trajouce](https://www.cascais.pt/noticia/nasceu-o-jardim-do-lavadouro-em-trajouce). As descrições não permitem atribuir uma coordenada a cada banco ou afastar duplicados. O aviso do Paredão acompanha o nome da via ou da ligação estudada. Não extrapolámos a distribuição dos bancos pela costa.
- A [Mapillary](https://help.mapillary.com/hc/en-us/articles/115001770409-CC-BY-SA-license-for-open-data) distingue as imagens sob CC BY-SA dos dados derivados. As [deteções de objetos](https://help.mapillary.com/hc/en-us/articles/115002332165-Map-features) dependem de várias perspetivas. Na KartaView é necessário cruzar as [condições de utilização](https://kartaview.org/terms) com a [coleção de imagens abertas](https://kartaview.org/landing/open-imagery). Não confirmámos sequências recentes com localização, visibilidade e direitos adequados para os locais prioritários. Não importámos imagens nem executámos deteção automática.
- O [ortofotomapa de 2025 da DGT](https://snig.dgterritorio.gov.pt/rndg/srv/api/records/96d83932-f957-40d6-a2ea-3a25751c4b2d) tem resolução de 25 cm. Uma superfície de 50 cm de profundidade ocuparia dois píxeis nessa direção, antes de considerar sombras e copas de árvores. Não o usámos para identificar assentos.

## Protocolo para nova evidência

Registar data de captura, autor ou entidade, licença, referência permanente, coordenadas, erro de localização conhecido e sentido da observação. Uma fotografia georreferencia a câmara. Para localizar um banco, confrontar vários ângulos com elementos fixos, verificar resolução e oclusões por veículos, pessoas ou vegetação e excluir esplanadas, mobiliário sazonal e objetos privados. Uma deteção automática ou segmentação só deve abrir um pedido de revisão. Preservar observações discordantes com as respetivas datas até à inspeção.

No terreno confirmar a passagem livre com o banco ocupado, a inclinação, o espaço lateral, as travessias, a conservação, os horários e a titularidade. Associar o registo ao objeto existente ou documentar um novo. Havendo correção no OSM, atualizar os extratos da mesma data, recalcular o plano e comparar por coordenadas. Se o município facultar um cadastro independente, preservar os identificadores e a licença de origem e só integrar registos após verificar a compatibilidade das condições de utilização.
