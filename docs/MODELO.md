# Onde investir em bancos em Cascais?

Versão 2026.12.25-v3 · [Cálculo](../model/plan.mjs) · [Verificação do inventário](VERIFICACAO.md) · [Dados e licenças](DADOS.md) · [Estudos e normas](EVIDENCIA.md) · [Resultados](../data/plan.json) · [Testes](../tests/plan.test.mjs)

A proposta identifica **329 locais a inspecionar**. A decisão de instalar em cada local exige visita, medição e consulta pública. Os valores expressam o que mudaria se todos os locais selecionados fossem viáveis, se os bancos mapeados estivessem disponíveis e se o inventário fosse representativo. A Câmara Municipal de Cascais não validou este exercício.

## 1. Unidade de análise

O grafo pedonal não orientado G = (V, E) tem 189 557 vértices, 194 854 arestas, 538 componentes e 1 478,98 km. Representa a rede potencial de circulação a pé, incluindo arruamentos sem informação suficiente sobre passeios. As duas margens de uma rua podem aparecer como vias independentes. A extensão não equivale à de passeios acessíveis.

Usam-se coordenadas planas locais em metros. Só vértices coincidentes, arredondados ao centímetro antes da subdivisão, ligam vias. Elimina-se uma ligação repetida entre os mesmos vértices, conservando a primeira. Subdividem-se os segmentos em partes iguais de até 10 m. Uma interseção gráfica não estabelece uma ligação. Mantém-se o traçado do Paredão junto à linha de costa, mesmo onde dois vértices ultrapassam o limite administrativo. Os candidatos ficam sempre dentro do concelho.

Dos 246 bancos cartografados, 210 têm um vértice a até 15 m e são associados ao mais próximo. Os outros 36 continuam no mapa e no filtro de proximidade. Não se admite uma ligação fictícia ao grafo. Não se cobra o trajeto transversal até ao banco. O ajustamento pode ligar um assento ao lado errado de uma rua. Para medir concentrações, ligam-se pares de assentos com distância de esforço até 100 m e calculam-se componentes. Há 47 grupos com dois ou mais bancos, um máximo de 15 por grupo e 26 bancos isolados entre os 210. Uma cadeia pode ser longa. Pertencer a um grupo não prova que todo o bairro esteja servido.

| Freguesia | Residentes 2021 | 65 ou mais | Bancos registados | Por km de rede | Locais propostos | Cobertura final |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Alcabideche | 44 165 | 8 944 | 25 | 0,06 | 41 | 2,24% |
| São Domingos de Rana | 59 238 | 11 349 | 37 | 0,11 | 75 | 3,72% |
| Carcavelos e Parede | 46 529 | 11 548 | 51 | 0,24 | 103 | 9,31% |
| Cascais e Estoril | 64 192 | 16 620 | 133 | 0,27 | 110 | 4,11% |

As diferenças entre as freguesias podem refletir a atividade dos colaboradores do OpenStreetMap. Não existe aqui uma medição independente da cobertura do inventário.

## 2. Esforço, acesso e continuidade

Para uma aresta de comprimento horizontal ℓₑ define-se o intervalo local Lₑ. Adota-se **50 m** em vias classificadas como zonas pedonais, onde há declive assinalado, ou a até 65 m em planta de saúde, farmácia, estação ferroviária ou quatro registos comerciais. Nas restantes arestas adota-se **100 m**. Dos quilómetros considerados, 510,49 km têm a referência mais exigente.

A escolha de 50 e 100 m parte das referências de mobilidade em [EVIDENCIA.md](EVIDENCIA.md). A seleção por contexto, os 65 m e os quatro registos são hipóteses de planeamento. Não há contagens locais de peões que permitam convertê-los em limiares observados. O cálculo utiliza distância na rede para chegar a um assento. Apenas a classificação do contexto, a associação de pontos e as exclusões locais usam proximidade em planta.

Em 99,63% da extensão falta uma etiqueta de inclinação. Quando existe, usa-se o valor absoluto numérico a partir de 5 ou uma indicação de subida ou descida. Na ausência de etiqueta usa-se o desnível absoluto numa janela de 120 m orientada segundo o segmento, com limiar de 5%. O relevo regional pode captar uma encosta vizinha, um talude ou o mar. A regra é simétrica e não estima gasto energético individual.

Define-se cₑ = ℓₑ × 100 / Lₑ e a distância de esforço d por caminho de custo mínimo, calculada por Dijkstra. Para cada conjunto de novos bancos S e inventário ligado B, o vértice i fica coberto se

    hᵢ(S) = 1 quando min d(i,b) ≤ 50 para b em B ∪ S, e 0 nos restantes casos.

Em terreno uniforme corresponde a poder chegar a um banco em metade do intervalo de referência. Na rede ramificada pode ser necessário um desvio. A cobertura não garante que o utilizador encontre um assento no sentido em que já caminhava. É por isso que se mede também a continuidade de trajetos concretos.

Cada vértice representa metade da extensão de cada aresta incidente, mᵢ = Σ ℓₑ / 2. A cobertura da rede é Σ mᵢ hᵢ / Σ mᵢ. Uma verificação contínua integra as partes alcançáveis de cada aresta. Se dᵤ e dᵥ forem as distâncias de esforço ao banco mais próximo nos seus extremos, a fração exata nesse segmento é

    mín(1, [máx(0, 50 − dᵤ) + máx(0, 50 − dᵥ)] / cₑ).

Esta verificação dá 61,79 km, ou 4,18%, em vez dos 62,50 km e 4,23% discretos usados na seleção. A diferença dá uma indicação do erro de discretização, sem contemplar falhas cartográficas.

## 3. Procura e população

As contagens de residentes e de pessoas com pelo menos 65 anos são as dos Censos de 2021 por freguesia. Distribui-se cada total pelas construções residenciais identificadas, em proporção ao número estimado de pisos, com mínimo de um e máximo de 15. O centro de cada edifício transfere a sua parcela para o vértice mais próximo até 75 m. Fica por atribuir o peso dos edifícios mais afastados. Esta regra pressupõe ocupação semelhante por piso e a mesma fração de idosos em toda a freguesia. Os dois indicadores estão fortemente correlacionados. Não se conhecem os residentes reais de cada edifício.

**A estimativa refere-se ao ponto de entrada na rede.** Se também se contar o caminho em linha reta desde o centro do edifício, com custo unitário, a estimativa para a proposta passa de 9 724 para 5 381 residentes e de 2 283 para 1 264 residentes com 65 anos ou mais. Na situação inicial, a estimativa de 699 passa a 462. Nenhum destes cálculos mede o número de utilizadores efetivos. A população não inclui os visitantes e a localização das entradas é incerta.

Oito categorias de destinos recebem o mesmo tratamento de associação até 75 m. São registos de transporte, saúde, farmácia, ensino, comércio, serviços públicos, parques ou recreio e estações. Pode haver vários registos de uma infraestrutura. O algoritmo valoriza as categorias separadamente para evitar que muitos parques ou lojas ocultem poucos equipamentos de saúde. A proposta atinge os pontos de entrada de 396 registos contra 65 inicialmente. Das sete estações apenas uma fica coberta por este critério, o que justifica um levantamento específico dos cais e das entradas.

## 4. Triagem antes da seleção

Parte-se das vias pedonais elegíveis descritas em [DADOS.md](DADOS.md). Usa-se apenas um ponto do eixo como referência para procurar uma implantação lateral. Não se pretende ocupar o canal de circulação. Aceitam-se componentes com pelo menos 300 m de extensão e exigem-se limites administrativos válidos. O filtro exclui declives locais explícitos de 5% ou mais, larguras conhecidas inferiores a 2,50 m, restrições de acesso e vias inadequadas. Excluem-se também os pontos sem estimativa de relevo ou com declive regional de 10% ou mais.

Retiram-se os pontos no interior de polígonos de edifícios, restrições e elementos naturais incluídos no extrato. As distâncias mínimas de triagem geométrica são 4 m aos eixos viários, 8 m à ferrovia, 6 m às travessias, 2 m a árvores e barreiras, 1,50 m a edifícios e 1 m a elementos naturais e restrições. São margens operacionais, independentes das obrigações legais. Uma via muito larga, um polígono incompleto ou um acesso privado omisso podem escapar ao filtro.

A triagem considera a geometria completa do banco linear. Adia pontos a menos de 22 m de uma paragem, praça de táxis ou abrigo com indicação de assento. Os cais e as mesas de piquenique sinalizam uma possível alternativa a verificar. O filtro adicional de mobiliário retém para revisão 284 posições depois dos restantes filtros.

Restam 19 150 posições, todas a pelo menos 22 m em planta de bancos registados no concelho. Exige-se uma separação de 20 m entre propostas. Esta regra evita quase duplicados mas pode excluir pontos separados por uma barreira real. Nos 329 locais da proposta não há largura registada na via de referência. Em 37, o declive regional estimado atinge 5%. Confirmar sempre um patamar plano, faixa livre com utilizadores sentados, acesso lateral de cadeira de rodas, domínio público, drenagem, sombra, exposição e viabilidade da obra. Os custos devem ser revistos após essa visita.

## 5. Conjunto de ligações

Os pares de locais estão em `pairs` em [plan.mjs](../model/plan.mjs), complementados com destinos de saúde e estações identificados pelo nome. Os extremos são referências de área associadas à componente principal até 180 m. Procura-se o percurso de custo mínimo com multiplicadores de comprimento 1 nas vias pedonais candidatas, 1,05 nas outras vias exclusivamente pedonais e 1,50 nos restantes arruamentos. Estes fatores exprimem preferência por infraestrutura pedonal. Eliminam-se voltas sobre o mesmo nó. Rejeitam-se ligações superiores a quatro vezes a distância direta. Ficaram de fora Alcabideche a Malveira da Serra por falta de associação e estação de Cascais ao terminal por desvio excessivo.

Os 24 percursos incluem troços locais e ligações interurbanas. Somam 31,46 km percorridos em 25,04 km distintos. Certas arestas do Paredão surgem até cinco vezes. O peso das ligações dá maior importância a essas sobreposições e pode favorecer a costa. Não são uma amostra aleatória nem uma estimativa de tráfego. A ligação Cascais a Estoril estuda 1 647 m do Paredão, sem abranger o passeio inteiro.

Nas ligações, contam-se somente bancos associados a vértices do traçado, com pausas pressupostas nas extremidades. Um intervalo é adequado quando a soma dos custos cₑ até à próxima pausa não ultrapassa 100. A cobertura de uma ligação é a percentagem do comprimento em intervalos adequados. A continuidade exige que todos cumpram. A cobertura agregada dos vértices das ligações, `corridorCoverage`, usa o critério de proximidade da secção 2 e pode incluir desvios.

Um intervalo físico com mais de 200 m é classificado como crítico para triagem. Conta-se uma lacuna original como resolvida quando todos os seus subintervalos ficam até 200 m. O excesso é Σ máx(0, comprimento − 200). Dos 27 intervalos críticos iniciais, nove são resolvidos pela recomendação. Dividir um intervalo longo pode criar dois ainda críticos. Assim, restam 29 e o excesso baixa de 23 374 m para 13 934 m, incluindo as repetições da amostra. A média divide o comprimento de todas as viagens pelo número total de intervalos.

## 6. Otimização sob orçamento

Para cada local admissível j, a variável xⱼ vale 1 se a implantação entrar no plano. O conjunto S reúne as posições com xⱼ = 1. Restrições adicionais são xⱼ + xₖ ≤ 1 entre pontos que violem a separação mínima, Σ 1 000 xⱼ ≤ orçamento inicial e compromissos de manutenção de Σ 25 xⱼ euros por ano. Como os custos são homogéneos, cada limite de capital determina uma despesa anual e um custo de ciclo de vida proporcionais.

A primeira fase trata as deslocações completas. Em cada intervalo tenta colocar o banco admissível mais distante ainda dentro do limite de esforço. Se nenhum for alcançável, retoma no primeiro possível após o limite. Só se reserva de imediato um conjunto que complete a ligação. Depois retêm-se também soluções parciais em quatro eixos previamente designados, Cascais a Estoril, Carcavelos à Parede, São Domingos de Rana à Abóboda e Alcabideche ao hospital. O núcleo resultante tem 55 posições. A ordem das ligações importa. Estas escolhas territoriais são decisões de planeamento.

Na segunda fase, cada grupo g tem pesos físicos aᵢg e uma fração alcançada

    qg(S) = Σ aᵢg hᵢ(S) / Σ aᵢg
    U(S) = Σ wg ln(0,001 + qg(S)).

A rede, os residentes, as pessoas com pelo menos 65 anos e a extensão com multiplicidade dos percursos têm peso 1 cada. Cada freguesia recebe 1/4 para a sua rede. Cada tipo de destino recebe 1/8. A constante de regularização evita o logaritmo de zero. Estes pesos são opções distributivas explícitas. O logaritmo dá maior ganho relativo à primeira melhoria num grupo pouco servido. Não há uma quota mínima formal por freguesia.

Pré-calculam-se os conjuntos cobertos com buscas limitadas. Escolhe-se iterativamente a maior variação de U por euro entre as posições compatíveis. Uma fila de prioridade reutiliza ganhos antigos como limites superiores. Cada cobertura é uma união de conjuntos com pesos não negativos. Acrescentar um local a um conjunto maior só pode reduzir a massa nova e a concavidade do logaritmo reduz o ganho por unidade. Assim, a atualização diferida preserva a escolha gulosa, salvo empates. As restrições de separação, a primeira fase e a ordem de consideração impedem uma garantia de ótimo global.

A seleção integra um problema de cobertura máxima, o cálculo de caminhos mínimos e uma etapa de continuidade. Uma formulação inteira com variáveis de cobertura e conflitos seria útil para estimar limites de otimalidade. A presente heurística permite reproduzir as decisões num computador pessoal sem um solucionador externo.

## 7. Investimento e escolha da escala

Os extremos de 100 e 800 instalações são dotações de estudo, sem compromisso municipal. Entre ambas, calcula-se para cada prefixo de n lugares

    K(n) = [U(n) − U(100)] / [U(800) − U(100)] − (n − 100) / 700.

Escolhe-se o primeiro máximo de K. Aos 329 bancos, a diferença normalizada atinge 0,3010. Trata-se de uma decisão condicional ao intervalo, custos e critérios escolhidos. A utilidade cresce sempre e o investimento adicional continua a melhorar diversos indicadores.

| Cenário | Adições | Investimento | Por ano | 20 anos | Rede coberta | Residentes estimados | Média entre pausas | Máximo |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Atual | 0 | 0 € | 0 € | 0 € | 12,66 km | 699 | 425 m | 4 914 m |
| Mínima | 100 | 100 000 € | 2 500 € | 185 000 € | 24,64 km | 3 623 | 153 m | 4 154 m |
| Recomendada | 329 | 329 000 € | 8 225 € | 608 650 € | 62,50 km | 9 724 | 125 m | 3 621 m |
| Alargada | 800 | 800 000 € | 20 000 € | 1 480 000 € | 127,69 km | 16 326 | 106 m | 3 112 m |

São custos incrementais, a preços constantes sem IVA, sem atualização financeira e sem encargos dos bancos antigos. A reposição no ano 15 custa 350 € por unidade, mantendo a base. O custo de 20 anos é 1 000 + 20 × 25 + 350 = 1 850 €. A sensibilidade combina 600 € e 15 € anuais ou 1 600 € e 50 € anuais. Com 329 unidades, obtêm-se 411 250 € a 970 550 € em 20 anos. Ver a decomposição em [EVIDENCIA.md](EVIDENCIA.md).

Entre os planos mínimo e recomendado ganham-se cerca de 165 m cobertos e 27 residentes no modelo por cada 1 000 € de capital adicional. Entre o recomendado e o alargado ganham-se 138 m e 14 residentes. A primeira fase concentra recursos na continuidade e rende menos metros por euro. As três únicas viagens que atingem o critério integral são Paredão no troço central, Pelourinho à Câmara e Câmara à Igreja Matriz. Nenhuma ligação interurbana o atinge. No trecho Cascais a Estoril o maior intervalo passa de 907 m para 240 m.

## 8. Comparação, incerteza e verificação

Todos os métodos recebem a mesma lista admissível, restrições de separação e dotação. A estratégia de dispersão maximiza a distância mínima na rede aos assentos escolhidos, começando pelas componentes ainda sem bancos. A amostragem sistemática distribui alvos uniformes pela extensão acumulada atribuída aos candidatos na ordem do extrato, resolvendo conflitos pela posição mais próxima do centro de cada classe. A estratégia residencial ordena pela população bruta atingível a partir de cada local. O sorteio usa 20 permutações com sementes de 112 a 131.

| Com 329 bancos | Rede coberta | Residentes modelados | Serviços | Percursos contínuos | Excesso crítico |
| --- | ---: | ---: | ---: | ---: | ---: |
| Proposta | 62,50 km | 9 724 | 396 | 3 | 13 934 m |
| Dispersão na rede | 38,55 km | 2 699 | 131 | 0 | 23 036 m |
| Amostragem sistemática | 47,81 km | 2 517 | 143 | 0 | 20 770 m |
| Densidade residencial | 43,93 km | 11 563 | 211 | 0 | 21 200 m |
| Sorteio, média | 46,66 km | 2 205 | 147 | 0 | 21 307 m |

A alternativa residencial alcança mais pessoas pela aproximação usada. A proposta melhora a extensão, a continuidade e os serviços. Os sorteios cobrem entre 45,12 e 48,52 km. O desempenho nas ligações é avaliado sobre as mesmas viagens usadas na seleção. Não se pode extrapolar este resultado para todas as viagens do concelho.

Mantendo fixos os locais, intervalos uniformes de 50 e 100 m dão coberturas de 2,17% e 5,15%. Retirar sistematicamente um em cinco bancos ligados reduz a cobertura recomendada a 4,16%. Simular mais 49 assentos em posições admissíveis de uma permutação, fora da seleção alargada, eleva-a para 4,51% e a atual de 0,86% para 1,19%. Esses pontos hipotéticos existem apenas no teste. Nenhum aparece como banco real no mapa. A dimensão efetiva da omissão é desconhecida.

Nos três testes de omissões que também incluem assentos associados a equipamentos, o acréscimo de rede coberta pela proposta varia entre 46,23 e 46,80 km. O valor de referência é 49,84 km. O ganho de três locais pode desaparecer. Ver [locais prioritários para vistoria e pressupostos de cada teste](VERIFICACAO.md).

A sugestão de cada banco apresenta a ordem de entrada, os metros de rede que acrescentou nessa fase e o banco anterior mais próximo pela rede até 1 500 m. Um valor nulo indica que a pesquisa não encontrou nenhum nesse raio. O ganho marginal varia com a ordem. Os percursos desenhados na aplicação usam uma avaliação separada e mantêm a proposta intacta.

## 9. Reprodução

Preparar os dados segundo [DADOS.md](DADOS.md). Com Node.js 22 ou posterior e os ficheiros cascais.gz, features.gz e terrain.gz em `data/`, executar

```sh
npm run plan
npm test
```

O cálculo reescreve plan.json. O modo de diagnóstico mostra as integrações contínuas e o acesso desde os edifícios. Em duas execuções locais o SHA-256 do resultado foi `09232d41aff18ad78ee84c80c80ed3d2280dc2fc24f76c72f1e25f97282fe7d6`. As verificações controlam a separação, os limites, a progressão de cobertura, os custos, o número de intervalos, as distribuições e os comparadores. Não substituem a validação de campo.

Para outra autarquia, substituir o recorte, projeção, limites administrativos e relevo, atualizar a lista e a ordem de freguesias, os totais censitários e as categorias de serviço, rever os pontos de ligação e os quatro eixos reservados, recalibrar o orçamento e eliminar a exceção costeira do Paredão. Rever os critérios com utilizadores locais e comparar com um inventário independente antes de atualizar os testes de referência. O cálculo não requer a interface gráfica.
