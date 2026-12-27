# Embarcações na baía de Cascais

Os 20 veleiros são ilustrações. Não representam tráfego real, profundidades, marés nem rotas recomendadas para navegação. A posição de cada veleiro é independente da pesquisa de percursos e do modelo de localização de bancos.

## Persistência

Na edição anterior, o desenho do mar espalhava veleiros numa grelha que mudava com a escala. Aproximar a vista mudava a grelha e, por isso, os barcos trocavam de posição. Nesta edição, `boats.mjs` conserva identificadores, eixos, rotações, períodos, fases iniciais, dimensões, cor e orientação das velas. As coordenadas e os raios estão em metros no mesmo plano local das ruas. A posição e a velocidade são funções do relógio monotónico da aplicação.

Para cada elipse, sejam $C$ o centro, $a$ e $b$ os semieixos com $a \geq b > 0$, $R$ a rotação do percurso, $T$ o período com sinal e $\phi$ a fase inicial. Com o tempo $t$ em segundos, definimos

$$
q = 2\pi t/T + \phi, \qquad \theta = q + 0.07\sin(2q+\phi)
$$

$$
P(t) = C + R (a\cos\theta, b\sin\theta)^\top.
$$

A proa acompanha a tangente orientada pela derivada de $P$. Como $d\theta/dq$ está entre 0,86 e 1,14, a modulação de velocidade não inverte a marcha. A posição e a velocidade são contínuas no fecho da curva. O código reduz o tempo pelo período antes do cálculo para manter a precisão.

A câmara apenas projeta a pose correspondente ao instante atual. Quando a área da trajetória sai do ecrã, o desenho pode parar. Não há integração por fotograma nem recuperação acelerada de posições em atraso. Ao regressar à baía, cada barco ocupa o ponto correspondente ao tempo decorrido. Em escalas pequenas a opacidade diminui gradualmente para libertar espaço para os indicadores da proposta.

## Máscara de água e obstáculos

A máscara de navegação é a união de 20 discos verificados no extrato local do OpenStreetMap. A seleção das zonas de animação foi manual. A validação geométrica é automática e inclui a totalidade de cada trajetória.

1. Reconstruir o polígono do mar com a mesma linha de costa e o mesmo fecho exterior que a maquete. O centro de cada disco tem de estar no mar. A distância à fronteira deve exceder $a + 32$ m, acrescida de uma margem de 5 m.
2. Excluir os ilhéus e as caixas envolventes conservadoras das marinas de Cascais e de Oeiras, correspondentes às vias OpenStreetMap 155209387 e 510870736. Testar os polígonos, as vias, os molhes, os esporões, as praias, as árvores e os edifícios da base publicada. A área marinha protegida das Avencas fica fora das trajetórias.
3. Aplicar margens adicionais às geometrias, incluindo a projeção vertical das fachadas à inclinação máxima da câmara. Para cada objeto, excluir primeiro as caixas envolventes que não podem tocar no disco. Nos restantes casos verificar a inclusão no polígono e a distância ao ponto mais próximo de cada segmento.
4. Exigir a separação de todos os pares de centros por mais de $a_i+a_j+64$ m. Os veleiros ficam separados mesmo quando as fases coincidem.

O raio de 32 m é uma margem gráfica. Inclui um casco com 14,6 m de comprimento máximo, velas até 10 m de altura, sombra, inclinação e esteira. Na projeção ortográfica, a uma altura $z$ corresponde uma deslocação no plano de $z\tan(\alpha)$ para uma inclinação $\alpha$. Até 1,08 rad, a dimensão horizontal de 7,3 m somada à deslocação de uma vela de 10 m é inferior a 27 m. A esteira prolonga-se menos de 17 m. Como $\lVert P(t)-C\rVert \leq a$ em todos os instantes, o disco cobre inclusive as posições entre fotogramas. Um molhe estreito não pode passar despercebido só por estar entre amostras temporais.

## Verificação e limites

`boats.test.mjs` verifica a carta completa, um obstáculo estreito, a projeção das dimensões, o fecho das trajetórias, a velocidade e a persistência após ocultação, deslocação, rotação e redimensionamento. Ao alterar a costa, o limite de inclinação, os objetos da maquete ou a geometria das embarcações, repetir os testes e rever as margens antes da publicação.

A garantia limita-se à geometria cartografada e ao enquadramento do extrato publicado. Obstáculos temporários ou submersos, boias, regras locais de circulação e alterações posteriores da costa podem não constar dos dados. Esta verificação serve exclusivamente a animação.
