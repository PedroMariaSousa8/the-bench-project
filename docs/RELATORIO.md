# The Bench Project · Cascais

**Relatório técnico · 27 de dezembro de 2026 · Pedro Maria Sousa, Project Lead**

[Mapa](https://the-bench-project-cascais.vercel.app) · [Estudos e normas](EVIDENCIA.md) · [Inventário e licenças](DADOS.md) · [Demonstração e sensibilidade](MODELO.md) · [Dados da proposta](../data/plan.json)

## Decisão proposta

Verificar no terreno 329 locais, por ordem de prioridade. Os primeiros 100 constituem uma fase autónoma. Antes de encomendar mobiliário, confirmar os bancos já existentes, sobretudo no Paredão, e medir o espaço livre. Nenhum dos 329 locais tem largura registada na via de referência. Os locais assinalam troços de procura de espaço lateral. A instalação sobre o eixo desenhado poderia bloquear o passeio.

| Intervenção | Bancos novos | Investimento | Manutenção anual | 20 anos | Rede próxima de um banco |
| --- | ---: | ---: | ---: | ---: | ---: |
| Atual | 0 | 0 € | 0 € | 0 € | 0,86% |
| Mínima | 100 | 100 000 € | 2 500 € | 185 000 € | 1,67% |
| Recomendada | 329 | 329 000 € | 8 225 € | 608 650 € | 4,23% |
| Alargada | 800 | 800 000 € | 20 000 € | 1 480 000 € | 8,63% |

Valores incrementais, sem IVA, com manutenção e uma substituição no ano 15. O custo a 20 anos da recomendação varia entre 411 250 € e 970 550 € nos cenários de preços. São hipóteses baseadas em referências de fornecimento e obra, sujeitas a orçamentação.

## Método e resultados

A revisão reúne investigação sobre autonomia, envelhecimento, declive e descanso, orientação britânica, requisitos portugueses, documentos municipais e referências de custos. As fontes, a força da evidência e as decisões próprias estão separadas em [Evidência](EVIDENCIA.md). Aplicámos referências locais de 50 ou 100 m com análise de sensibilidade. A cobertura mede a fração da rede a uma distância de esforço até metade do intervalo local. A continuidade exige verificar o percurso completo.

A rede potencial tem 1 478,98 km. Dos 246 bancos cartografados no OpenStreetMap, 210 ficaram associados ao grafo. O estudo cruza relevo regional, serviços, edifícios e totais por freguesia dos Censos de 2021. Os dados podem omitir bancos, atravessamentos, barreiras e restrições. A ausência de um registo exige verificação.

A [verificação do inventário](VERIFICACAO.md) identificou um banco linear omitido e 484 indicações de assentos associados a equipamentos. O filtro adicional de mobiliário retirou 284 posições. Em três testes de omissões, a proposta acrescentaria entre 46,23 e 46,80 km à rede coberta, em vez de 49,84 km. P13 e P19 no Paredão e P95 em Alcabideche podem perder todo o ganho de extensão. A vistoria deve começar por esses troços.

Com 19 150 posições admissíveis, combinámos ligações prioritárias, representação territorial e ganhos marginais de cobertura com rendimentos decrescentes. O ponto de maior afastamento da reta entre os extremos da curva normalizada de custo e utilidade selecionou 329. É uma solução heurística condicionada pelas hipóteses. A distribuição é de 41 em Alcabideche, 75 em São Domingos de Rana, 103 em Carcavelos e Parede e 110 em Cascais e Estoril.

A rede próxima de um banco passa de cerca de 12,66 para 62,50 km, aproximadamente 151 m adicionais por cada 1 000 € de capital. A contagem modelada passa de 699 para 9 724 residentes à entrada na rede. Contar também a distância desde o centro dos edifícios reduz estes valores para 462 e 5 381. As estimativas não medem utilizadores reais. O cálculo contínuo alternativo dá 4,18% de cobertura.

Em 24 ligações parcialmente sobrepostas, o excesso acumulado acima de 200 m diminui de 23 374 para 13 934 m. Desaparecem 9 dos 27 intervalos críticos originais. A subdivisão de outros deixa 29 intervalos críticos. Só três percursos curtos cumprem os critérios de continuidade. Nenhum percurso interurbano os cumpre integralmente. No troço estudado entre Cascais e o Estoril, o pior intervalo desce de 907 para 240 m.

Com o mesmo orçamento, o espaçamento por distância na rede chega a 2,61%, a amostragem sistemática a 3,23%, a seleção por densidade a 2,97% e a média de 20 sorteios a 3,16%. A densidade isolada abrange mais residentes modelados, 11 563, com menor cobertura territorial. [Modelo](MODELO.md) inclui os resultados completos e a sensibilidade aos dados e ao orçamento.


## Interface e desempenho

O mapa abre com o limite do concelho enquadrado e as ligações ocultas. O comando «Repor vista» volta ao enquadramento inicial. A animação dos [20 veleiros](BARCOS.md) usa trajetórias contínuas em coordenadas locais. A verificação geométrica abrange as trajetórias completas e as margens dos cascos. Corrigimos a representação da zona marinha das Avencas e retirámos árvores de preenchimento.

Medições de desenvolvimento com 240 eventos de roda na vista aproximada da baía, antes da alteração da vista inicial e da última alteração de composição dos barcos. Estes números não medem a vista geral agora publicada.

| Navegador | Janela a 2× | Arranque | Imagens/s | Mediana | Percentil 95 | Máximo |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Safari | 1710 × 881 | 513 ms | 59,5 | 17 ms | 17 ms | 44 ms |
| Zen | 1446 × 907 | 566 ms | 41,9 | 23 ms | 34 ms | 81 ms |

O objetivo de 60 imagens por segundo continua por demonstrar no Zen. A medição sintética não permite avaliar todos os gestos de um utilizador.

## Revisão crítica

| Perspetiva | Limitação mais importante | Próxima verificação |
| --- | --- | --- |
| Planeamento municipal | Nenhuma largura confirmada e custos indicativos | Medir o espaço útil e pedir preços para a primeira fase |
| Acessibilidade | Os intervalos de 50 e 100 m não servem todas as pessoas | Ensaiar percursos com pessoas com mobilidade condicionada |
| Engenharia | O tempo entre imagens varia entre navegadores | Repetir o ensaio com a mesma janela e o mesmo ponto de partida |
| Desenho | A agregação esconde pormenores à escala do concelho | Abrir grupos e confirmar a leitura por teclado |
| Morador | Um símbolo pode parecer uma obra aprovada | Consultar o estado e comunicar um banco em falta |

Esta revisão interna não substitui uma auditoria independente. Os 19 testes automáticos incluem a exclusão de duplicados, os custos, o cálculo em rede, as hipóteses de omissão, a geometria naval e o enquadramento inicial. [Reprodução e integridade](REPRODUCIBILITY.md).
