> Arquivo da primeira versão. A proposta municipal atual está em [MODELO.md](MODELO.md).

# Distância a pé entre oportunidades de descanso

O cálculo responde a duas perguntas. Qual é a maior distância que uma pessoa percorre sem encontrar um assento identificado? Onde se poderiam acrescentar bancos para que essa distância não ultrapassasse o limite escolhido?

**A partida e a chegada contam como oportunidades de descanso garantidas.** É uma hipótese de cálculo. O primeiro e o último troço entram na medição, mesmo que o mapa não mostre um banco nos extremos. Se a pessoa não puder descansar antes da partida ou logo à chegada, o resultado precisa de ser revisto. Num percurso fechado, considera-se apenas uma volta, com descanso no ponto em que começa e termina.

## 1. Medir o percurso

A função `analyse`, em `maths.mjs`, recebe uma linha contínua de pontos ordenados e um conjunto de bancos. As coordenadas têm de estar no mesmo plano local, em metros, com o eixo vertical orientado para sul. A conversão de latitude e longitude é feita antes da análise.

A distância acumulada `s` começa em zero. Cada segmento entre dois pontos acrescenta o seu comprimento em linha reta, calculado por √(Δx² + Δy²). Os vértices repetidos consecutivos não acrescentam distância. Um percurso sem extensão devolve listas vazias.

Numa curva, mede-se a distância ao longo dos segmentos. A precisão depende do traçado. Poucos pontos podem encurtar curvas, enquanto uma sequência de localizações imprecisas pode aumentar a distância estimada. A altitude não entra no cálculo. Uma interrupção do registo deve ser tratada antes da análise, pois a ligação entre os dois pontos adjacentes seria interpretada como um caminho contínuo.

## 2. Associar bancos ao traçado

Por defeito, consideram-se bancos até 12 m do traçado, incluindo o próprio limite. Este raio, definido por `reach`, serve para selecionar registos próximos. A sua escolha influencia o resultado e deve ser indicada a quem consulta a análise.

Para um segmento que começa em A, de comprimento d e direção unitária u, projeta-se a posição B do banco na direção do segmento. A projeção escalar é o produto interno (B − A) · u. Se estiver entre zero e d, a posição de passagem corresponde à distância acumulada até A acrescida dessa projeção. Numa esquina, o vértice conta uma única vez se a pessoa se aproximar do banco antes de virar e se afastar depois.

Um banco pode ter várias passagens. Isto acontece numa ida e volta e também quando o caminho passa perto do mesmo local em ruas paralelas. A função guarda cada mínimo local da distância ao banco dentro do raio. Na lista `existing`, os campos `x` e `y` indicam a posição do banco e `s` indica a distância percorrida até à passagem correspondente.

**A proximidade no mapa não garante acesso.** Uma vedação, uma estrada, um desnível ou um portão fechado podem separar o banco do caminho. A distância de um desvio lateral não é somada ao percurso. Antes de tomar uma decisão, importa confirmar tanto o acesso como os assentos que possam faltar no mapa.

## 3. Calcular o mínimo no modo normal

Os pontos de descanso são ordenados pela distância acumulada. Cada intervalo tem comprimento D. O limite L, definido por `limit`, é de 50 m por defeito. Um intervalo de exatamente L metros cumpre o objetivo.

Se forem acrescentados k bancos, o intervalo fica dividido em k + 1 partes. Para todas terem comprimento igual ou inferior a L, a soma dos seus comprimentos não pode ultrapassar (k + 1) × L. Logo, D ≤ (k + 1) × L.

O menor número inteiro que satisfaz esta condição é

**k = máx(0, ⌈D / L⌉ − 1)**

Os sinais ⌈ ⌉ indicam arredondamento por excesso. A função divide o intervalo em k + 1 partes iguais, cada uma com comprimento D / (k + 1), e coloca as propostas nas divisões interiores. A construção atinge o limite inferior demonstrado acima.

A soma destes mínimos dá o menor número de novos bancos **num trajeto em que cada nova localização serve uma única passagem, desde que qualquer posição ao longo da linha seja admissível**. Se a linha passar várias vezes pelo mesmo local, as propostas coincidentes recebem o mesmo identificador e contam em todas as passagens por esse ponto. Neste caso, a solução respeita os intervalos, mas pode haver outra distribuição com menos locais físicos. Os assentos propostos ficam sobre o traçado teórico. Cabe a uma análise local escolher os locais de instalação adequados e preservar a passagem livre.

## 4. Simular a indisponibilidade de um banco

Com `backup` ativo, testa-se o que acontece quando um banco está ocupado, danificado ou indisponível. Considera-se um único banco físico de cada vez, incluindo os bancos propostos. Desaparecem simultaneamente todas as passagens associadas ao seu identificador. Os extremos continuam garantidos.

Para calcular os intervalos relevantes, a função agrupa as passagens consecutivas do mesmo banco. Quando esse banco fica indisponível, a pessoa tem de caminhar desde o ponto anterior ao grupo até ao ponto seguinte. Duas opções com identificadores diferentes à mesma distância acumulada asseguram que pelo menos uma permanece disponível. Os intervalos entre pontos assim protegidos também entram na análise.

O algoritmo conserva os intervalos que não estão inteiramente contidos noutro intervalo possível. O maior deles é a distância máxima perante uma indisponibilidade individual. **Os intervalos de cenários diferentes podem sobrepor-se.** Somar os seus comprimentos daria uma distância enganadora.

### Como se escolhem as propostas de reserva

1. Nos troços que participam em intervalos acima do limite, dividem-se os espaços entre pontos de descanso em partes de comprimento máximo L / 2. Assim, perder uma única passagem junta duas partes cuja soma é, no máximo, L.
2. Quando várias passagens sucessivas correspondem ao mesmo banco, a perda desse banco pode juntar mais de duas partes. A função percorre o grupo e intercala locais distintos quando necessário. Num percurso de ida e volta, o ponto de inversão de marcha pode servir para esse fim.
3. Voltam a identificar-se as passagens pelos locais propostos. A função tenta retirar propostas de passagem única quando os novos intervalos vizinhos continuam dentro do limite, incluindo a perda de um dos bancos contíguos. Nos casos ambíguos com identificadores vizinhos repetidos, conserva a proposta.
4. Recalculam-se os intervalos com todos os pontos que ficaram. A condição a verificar é que nenhum intervalo final ultrapasse L, dentro da tolerância numérica.

Este método procura uma solução de reserva suficiente. Não demonstra que o número de instalações seja o mínimo possível. Também não cobre várias indisponibilidades simultâneas, nem resolve restrições físicas de instalação.

## 5. Interpretar e verificar os resultados

| Campo | Significado |
| --- | --- |
| `length` | Extensão total do trajeto em metros. |
| `existing` | Passagens junto dos bancos identificados. |
| `proposed` | Passagens pelos locais sugeridos para novos bancos. |
| `before` | Intervalos relevantes antes da intervenção. |
| `after` | Intervalos relevantes após a intervenção simulada. |

Cada passagem contém `x`, `y`, `s` e `id`. Para contar bancos físicos, contam-se identificadores distintos. Cada banco de origem deve ter um identificador estável e único. Se houver várias linhas com o mesmo identificador, prevalece a primeira. Os intervalos têm início `from`, fim `to` e comprimento `length`, em metros acumulados a partir da partida.

O cálculo usa uma tolerância de 0,0000001 m para diferenças de arredondamento. Este valor serve apenas para operações numéricas e não traduz a precisão dos dados geográficos. Os resultados próximos do limite requerem especial atenção às coordenadas e ao traçado.

Para reproduzir os testes, executar `node --test maths.test.mjs` na pasta dos ficheiros. A bateria compara o número de propostas com o mínimo obtido por contagem direta em 1 000 percursos retilíneos. Noutros 2 000 percursos gerados com uma sequência fixa, compara os intervalos dos dois modos com uma simulação independente que retira cada banco à vez. Inclui ainda curvas, regressos, cruzamentos, limites exatos, bancos em posições coincidentes e uma medição de desempenho num percurso de 20 km.
