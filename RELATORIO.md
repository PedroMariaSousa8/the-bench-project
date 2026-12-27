# The Bench Project · Cascais

**Relatório técnico · 27 de dezembro de 2026 · Pedro Maria Sousa, Project Lead**

[Mapa](https://the-bench-project-cascais.vercel.app) · [Estudos e normas](EVIDENCIA.md) · [Inventário e licenças](DADOS.md) · [Demonstração e sensibilidade](MODELO.md) · [Dados da proposta](plan.json)

## Decisão proposta

Verificar no terreno 327 locais, por ordem de prioridade. Os primeiros 100 constituem uma fase autónoma. Antes de encomendar mobiliário, confirmar os bancos já existentes, sobretudo no Paredão, e medir o espaço livre. Nenhum dos 327 locais tem largura registada na via de referência. Os locais assinalam troços de procura de espaço lateral. A instalação sobre o eixo desenhado poderia bloquear o passeio.

| Intervenção | Bancos novos | Investimento | Manutenção anual | 20 anos | Rede próxima de um banco |
| --- | ---: | ---: | ---: | ---: | ---: |
| Atual | 0 | 0 € | 0 € | 0 € | 0,84% |
| Mínima | 100 | 100 000 € | 2 500 € | 185 000 € | 1,66% |
| Recomendada | 327 | 327 000 € | 8 175 € | 604 950 € | 4,19% |
| Alargada | 800 | 800 000 € | 20 000 € | 1 480 000 € | 8,67% |

Valores incrementais, sem IVA, com manutenção e uma substituição no ano 15. O custo a 20 anos da recomendação varia entre 408 750 € e 964 650 € nos cenários de preços. São hipóteses baseadas em referências de fornecimento e obra, sujeitas a orçamentação.

## Método e resultados

A revisão reúne investigação sobre autonomia, envelhecimento, declive e descanso, orientação britânica, requisitos portugueses, documentos municipais e referências de custos. As fontes, a força da evidência e as decisões próprias estão separadas em [Evidência](EVIDENCIA.md). Aplicámos referências locais de 50 ou 100 m com análise de sensibilidade. A cobertura mede a fração da rede a uma distância de esforço até metade do intervalo local. A continuidade exige verificar o percurso completo.

A rede potencial tem 1 478,98 km. Dos 245 bancos no OpenStreetMap, 209 ficaram associados ao grafo. O estudo cruza relevo regional, serviços, edifícios e totais por freguesia dos Censos de 2021. Os dados podem omitir bancos, atravessamentos, barreiras e restrições. A ausência de um registo exige verificação.

Após triagem de 19 440 posições, combinámos ligações prioritárias, representação territorial e ganhos marginais de cobertura com rendimentos decrescentes. O ponto de maior afastamento da reta entre os extremos da curva normalizada de custo e utilidade selecionou 327. É uma solução heurística condicionada pelas hipóteses. A distribuição é de 42 em Alcabideche, 76 em São Domingos de Rana, 101 em Carcavelos e Parede e 108 em Cascais e Estoril.

A rede próxima de um banco passa de cerca de 12,5 para 62 km, aproximadamente 151 m adicionais por cada 1 000 € de capital. A contagem modelada passa de 699 para 9 725 residentes à entrada na rede. Contar também a distância desde o centro dos edifícios reduz estes valores para 462 e 5 339. As estimativas não medem utilizadores reais. O cálculo contínuo alternativo dá 4,14% de cobertura.

Em 24 ligações parcialmente sobrepostas, o excesso acumulado acima de 200 m diminui de 23 374 para 13 823 m. Desaparecem 9 dos 27 intervalos críticos originais. A subdivisão de outros deixa 28 intervalos críticos. Só três percursos curtos cumprem os critérios de continuidade. Nenhum percurso interurbano os cumpre integralmente. No troço estudado entre Cascais e o Estoril, o pior intervalo desce de 907 para 240 m.

Com o mesmo orçamento, o espaçamento por distância na rede chega a 2,57%, a amostragem sistemática a 3,29%, a seleção por densidade a 2,96% e a média de 20 sorteios a 3,13%. A densidade isolada abrange mais residentes modelados, 11 517, com menor cobertura territorial. [Modelo](MODELO.md) inclui os resultados completos e a sensibilidade aos dados e ao orçamento.

## Desempenho observado

A versão inicial refazia, por evento de desenho, projeção, seleção, ordenação e pintura de edifícios, sombras e ruas no processo da interface. A aplicação não usa React. A nova versão separa a maquete e o cálculo de trajetos em dois Web Workers. O compositor transforma a última vista durante os gestos. Uma imagem de contexto preenche a área exterior. O desenho definitivo em alta resolução regressa ao estabilizar a câmara. A transição usa opacidade, um único ciclo de animação, amortecimento exponencial, limites de resolução e histerese. As linhas de percursos ficam em cache. A representação vetorial em Canvas 2D usa um índice espacial e lotes de vias. Não se implementou instancing WebGL.

Ensaio local com 240 iterações de aproximação e afastamento, centros móveis e mudanças de direção. O mesmo [programa](benchmark.mjs) correu sobre a primeira edição e a nova, com a mesma vista inicial em cada navegador, a 2 píxeis físicos por píxel CSS. A primeira edição mostra o percurso da baía. A segunda apresenta a proposta municipal. Tempos em ms, medidos através de requestAnimationFrame.

| Motor e janela | FPS médios | 1% mais lento, FPS | Mediana | P95 | Máximo | Acima de 33 ms | Carregamento local |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Zen 1446 × 907, inicial | 9,8 | 5,2 | 98 | 160 | 201 | 238 | 484 |
| Zen, nova | 51,2 | 22,6 | 17 | 29 | 47 | 7 | 813 |
| Zen, repetição | 57,3 | 21,3 | 17 | 22 | 65 | 4 | 610 |
| Safari 1710 × 881, inicial | 15,0 | 7,5 | 64 | 111 | 148 | 224 | 830 |
| Safari, nova | 59,3 | 25,0 | 17 | 18 | 65 | 1 | 434 |

O tempo médio desde o evento sintético até à próxima chamada de animação caiu de 102,2 para 19,5 e 17,5 ms no Zen e de 66,8 para 16,9 ms no Safari. Esta medida não inclui apresentação física do fotograma. O carregamento mede o primeiro mapa local, sem transferência na internet. A primeira abertura no Zen ficou mais lenta. Os resultados variam com a carga e não demonstram 60 FPS sustentados. Não foi possível medir diretamente a memória da GPU, chamadas gráficas, latência física ou tempo de bloqueio total. Faltam ensaios prolongados de memória, Firefox e Chrome autónomos, rato e trackpad físicos e validação em ecrãs de baixa densidade.

Para repetir, compilar cada edição e executar o benchmark atual com `node benchmark.mjs dist/index.html trial.html`. Abrir o ficheiro em primeiro plano. A referência inicial é o commit e787691. A contagem de 1% usa a média dos três maiores intervalos. O ensaio sintético não mede todos os gestos.

## Validação e reprodução

Os 19 testes automáticos incluem custos, integridade dos dados, comparadores, pesquisa de caminhos, importações e imutabilidade da proposta na avaliação de um trajeto. O plano pode ser reproduzido independentemente da aplicação. Consultar [instruções](README.md), [preparação territorial](DADOS.md) e [algoritmo](MODELO.md). A próxima validação exige medições no terreno e consulta de moradores, associações de mobilidade e serviços municipais. A proposta não foi aprovada pela autarquia.
