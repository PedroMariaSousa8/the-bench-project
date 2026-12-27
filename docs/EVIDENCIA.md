# Bancos públicos em Cascais

## Evidência e critérios de decisão

Um troço de 300 m com cinco bancos juntos à partida pode deixar quase toda a caminhada sem uma oportunidade de descanso. Por isso, interessa medir **a distância que fica por percorrer até ao próximo assento**, seguir as ligações entre bairros e verificar o pior intervalo de cada percurso. A densidade de bancos ajuda a localizar concentrações. Por si só, diz pouco sobre a continuidade.

Esta nota fundamenta o estudo independente do The Bench Project. As estimativas destinam-se a selecionar locais para vistoria. A proposta não tem validação municipal. A bibliografia está ligada a cada afirmação para distinguir observações, orientações e decisões do projeto.

## 1. O que se sabe sobre a necessidade de parar

| Fonte | Resultado e implicação para Cascais |
| --- | --- |
| [Estudo LIFE-P, *Journal of the American Geriatrics Society*, 2009](https://pubmed.ncbi.nlm.nih.gov/19170785/) | Entre 424 pessoas dos 70 aos 89 anos com limitações funcionais que conseguiam completar 400 m em 15 minutos, 54 pararam para descansar. Excluir quem não consegue completar o teste limita a generalização. A possibilidade de concluir uma deslocação pode depender de uma pausa a meio. |
| [Ortega e Farley, 2015](https://pmc.ncbi.nlm.nih.gov/articles/PMC4306638/) | Num ensaio em passadeira com seis inclinações até 7,5%, o grupo mais velho teve um custo metabólico superior ao do grupo jovem. A diferença absoluta cresceu da marcha em plano até à maior subida. É prudente estudar pausas mais próximas nas subidas. O ensaio não estabelece uma distância exata. |
| [Ottoni e colaboradores, 2016](https://doi.org/10.1016/j.socscimed.2016.08.044) | Em entrevistas realizadas em Vancouver, pessoas mais velhas relataram que os bancos lhes permitiam sair, apreciar os espaços verdes e a frente de água e conviver. São dados qualitativos sobre autonomia e participação social. |
| [Moran e colaboradores, 2014](https://pmc.ncbi.nlm.nih.gov/articles/PMC4119420/) e [Barnett e colaboradores, 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5547528/) | As revisões associam melhores condições pedonais à atividade física e identificam o valor percebido do descanso. Alguns estudos quantitativos não encontraram associação significativa entre a mera presença de bancos e caminhar para chegar a um destino. O projeto não prevê minutos de atividade ganhos por banco. |
| [Usui e Hino, 2019](https://doi.org/10.3130/aija.84.1779) | O estudo de Tóquio analisa a distribuição das distâncias entre lugares de descanso e reúne dados sobre preferências de pessoas idosas para intervalos inferiores a 50 e a 100 m. Os resultados de satisfação dependem do contexto local. |
| [Ptak-Wojciechowska e colaboradores, 2025](https://doi.org/10.3390/su17188251) | Há trabalho anterior sobre a atribuição de bancos a ruas, a simulação de novas localizações e a variação dos critérios de distância em cidades europeias. Neste estudo de Cascais, interessa em particular comparar a continuidade de ligações inteiras com a cobertura territorial que cabe no mesmo orçamento. |

A maior parte desta evidência provém de outros países. Os resultados do mapa medem **oportunidades potenciais de descanso**. Para estimar a utilização real é preciso observar os locais, incluindo as horas mais quentes e os períodos de maior procura.

## 2. Como se escolheram as distâncias

O [Department for Transport britânico, *Inclusive Mobility*, dezembro de 2021, pp. 26 e 31](https://assets.publishing.service.gov.uk/media/61d32bb7d3bf7f1f72b5ffd2/inclusive-mobility-a-guide-to-best-practice-on-access-to-pedestrian-and-transport-infrastructure.pdf#page=26) recomenda até 50 m entre assentos em zonas pedonais frequentadas, interfaces e estações. Na tabela sobre distâncias sem descanso, sugere 50 m para utilizadores de bengala e 100 m para pessoas com mobilidade condicionada que se deslocam sem bengala. O guia cita um inquérito londrino em que cerca de 30% das pessoas com limitações que conseguiam andar referiram conseguir percorrer, no máximo, 50 m sem parar ou sentir desconforto intenso. Essa percentagem não se transfere para a população de Cascais.

A [Active Travel England](https://activetravelengland.gov.uk/planning-active-places/benches-and-resting-points) aponta idealmente para **menos de 50 m** entre pontos de descanso em itinerários de mobilidade ativa. O estudo adota um intervalo de **até 50 m** nos contextos prioritários. Uma separação de exatamente 50 m satisfaz a convenção do projeto.

| Decisão do projeto | Fundamento e limite |
| --- | --- |
| Até 50 m em troços de maior necessidade | Segue a orientação para zonas frequentadas. A identificação de procura por equipamentos próximos é uma aproximação enquanto não houver contagens pedonais. |
| Até 100 m noutros troços | É um compromisso orçamental que permite comparar a extensão servida. Pode deixar sem apoio quem precisa de parar a cada 50 m. Importa testar também o critério mais exigente na rede. |
| Tratar com maior cautela um declive conhecido a partir de 5% | Em Portugal, esta inclinação exige verificar o regime das rampas. A escolha de encurtar o intervalo de descanso nesses locais é uma hipótese de planeamento. Onde faltam dados, a inclinação permanece desconhecida. |

No cálculo municipal, a proximidade de uma estação, de serviços de saúde ou de uma concentração de comércio, a classificação de uma rua como pedonal e o declive são indicadores de maior necessidade. Os limiares usados no [código de otimização](../model/plan.mjs) são hipóteses locais. A estimativa do [declive ao longo de 120 m](../scripts/terrain.mjs) pode diluir uma rampa curta ou refletir o terreno sob uma ponte. É preciso medir o passeio antes de decidir onde intervir.

Um raio de procura até ao banco mais próximo e um intervalo entre dois bancos respondem a perguntas diferentes. Num caminho retilíneo com bancos nas duas extremidades e sem desvios, o ponto mais afastado de ambos fica a metade do intervalo. Numa rede com bifurcações, o banco mais próximo pode exigir sair do itinerário e voltar atrás. A percentagem de rede próxima de um banco deve ser lida em conjunto com a maior distância sem descanso ao longo do percurso.

## 3. Obrigações e critérios de implantação

### Portugal

O [Decreto-Lei n.º 163/2006, de 8 de agosto, anexo na redação consolidada](https://diariodarepublica.pt/dr/legislacao-consolidada/decreto-lei/2006-108253479-108255779) enquadra os percursos acessíveis. Para o desenho de cada intervenção interessam, em especial, os seguintes pontos do [texto publicado](https://files.diariodarepublica.pt/1s/2006/08/15200/56705689.pdf).

* **1.1.1 a 1.1.3** preveem uma rede contínua e coerente de percursos que sirva equipamentos, áreas de lazer e paragens de transportes.
* **4.3.1 e 4.3.2** estabelecem, como regra geral, uma faixa livre contínua de pelo menos 1,20 m e incluem o mobiliário urbano entre as obstruções a considerar. O ponto **1.2.1** exige 1,50 m livres nos passeios adjacentes a vias principais e distribuidoras.
* **4.7.5 e 4.7.6** enquadram como rampas os troços com inclinação longitudinal igual ou superior a 5%. Aplica-se a secção 2.5. É necessário confirmar os patamares, a inclinação transversal, a superfície e a continuidade. Um banco não resolve um desnível inacessível.

Estes pontos não impõem os intervalos de 50 e 100 m entre bancos. A verificação de um projeto de execução exige consultar a redação aplicável, incluindo os casos especiais, e confirmar o enquadramento com os serviços competentes.

### Cascais e referências europeias

O [Regulamento do PDM de Cascais, artigo 116.º](https://www.cascais.pt/sites/default/files/anexos/gerais/new/regulamento_pdm_em_vigor_1.pdf#page=122), liga a mobilidade pedonal aos transportes, habitação, comércio e equipamentos. O n.º 5 prevê, para a execução de passeios, 2,50 m de largura de cada lado da via, com uma exceção delimitada para 1,60 m nas condições aí descritas. A largura total construída e a passagem livre depois da instalação são medições distintas. Confirmar sempre a [versão do PDM e os planos em vigor](https://www.cascais.pt/area/plano-diretor-municipal-0).

O [Plano de Deslocações Urbanas de Cascais, fase II, p. 180](https://www.cascais.pt/sites/default/files/anexos/gerais/new/pdu_cascais_fase_ii.pdf#page=180) recupera prioridades de ligação a escolas, saúde, comércio e interfaces de transporte. A [fase IV, julho de 2021, p. 160](https://www.cascais.pt/sites/default/files/anexos/gerais/new/pdu_cascais_fase_iv.pdf#page=160) alerta para paragens com acesso difícil e propõe abrigos acessíveis com bancos, sobretudo onde esperam crianças e pessoas idosas. Uma paragem cartografada pode já ter assentos sem registo individual.

A [EN 17210:2021](https://accessible-eu-centre.ec.europa.eu/content-corner/digital-library/en-172102021-accessibility-and-usability-built-environment-functional-requirements_en) enquadra a utilização acessível de espaços urbanos exteriores ao longo da sua vida útil. O [CEN/TR 17621:2021](https://accessible-eu-centre.ec.europa.eu/content-corner/digital-library/centr-176212021accessibility-and-usability-built-environment-technical-performance-criteria-and_en) reúne critérios técnicos de apoio. Consultaram-se as fichas públicas europeias sobre o âmbito destes documentos. Não se atribuem valores dimensionais a cláusulas que não tenham sido consultadas.

### Antes de aceitar qualquer ponto do mapa

1. **Confirmar o que já existe.** Percorrer o troço nos dois sentidos. Registar o acesso, o estado dos assentos, o lado da rua e percursos alternativos. Incluir bancos de abrigos utilizáveis sem bilhete ou consumo. Se bastar reparar um banco ou remover uma barreira, voltar a calcular a necessidade.
2. **Confirmar a titularidade.** Consultar cadastro, redes subterrâneas, servidões e condicionantes ambientais e patrimoniais. Excluir terrenos sem autorização e áreas sensíveis sem parecer favorável. Consultar a [Câmara sobre a ocupação da via pública](https://www.cascais.pt/ocupacao-de-publica-mobiliario-urbano).
3. **Medir com o banco ocupado.** Reservar uma base nivelada, firme e antiderrapante fora do canal de circulação. Garantir aproximação, manobra e permanência lateral de uma pessoa em cadeira de rodas junto dos acompanhantes. Contar o espaço das pernas e dos auxiliares de marcha. Excluir a faixa de rodagem, ciclovias, passadeiras, encaminhamentos táteis, saídas de edifícios e locais que prejudiquem a visibilidade.
4. **Testar conforto e manutenção.** Verificar sombra em diferentes horas, aquecimento do material, vento, maresia, ruído, luz, drenagem e acesso para limpeza. Prever encosto, apoios de braços que ajudem a levantar e contraste com o fundo. O guia britânico, secção 11.5, sugere alturas de assento variadas, com a maioria entre 47 e 48 cm e apoios de braços cerca de 20 cm acima do assento, no contexto das zonas de espera. Testar os modelos com utilizadores locais.
5. **Reavaliar a ligação.** Se for necessário deslocar o banco, voltar a medir os dois intervalos adjacentes pelo trajeto real. Registar o motivo da alteração, a data e o responsável. A posição cartográfica assinala uma zona de estudo, sem autorização de obra.

## 4. Demografia e qualidade territorial

A base comum é o [Perfil Local de Saúde de Cascais 2024, quadro 2, p. 12, fonte INE](https://data.cascais.pt/sites/default/files/2024-11/Brochura%20PerfilLocalSaude_Cascais2024_V2.cleaned.pdf#page=12). As percentagens resultam da divisão dos dois totais de 2021, arredondada a uma casa decimal.

| Freguesia ou união de freguesias em 2021 | Residentes | 65 ou mais anos | Proporção |
| --- | ---: | ---: | ---: |
| Alcabideche | 44 165 | 8 944 | 20,3% |
| Carcavelos e Parede | 46 529 | 11 548 | 24,8% |
| Cascais e Estoril | 64 192 | 16 620 | 25,9% |
| São Domingos de Rana | 59 238 | 11 349 | 19,2% |
| **Concelho** | **214 124** | **48 461** | **22,6%** |

Estes valores identificam a edição da fonte usada no estudo. Há diferenças entre publicações municipais. No [relatório de caracterização territorial, quadro 28](https://www.cascais.pt/sites/default/files/anexos/gerais/new/ppt_relatorio_caracterizacao_territorial.pdf#page=172), a soma dos quatro grupos etários é 214 158, incluindo 48 471 pessoas a partir dos 65 anos. Mantivemos o quadro do Perfil de Saúde na íntegra para não misturar séries.

Distribuir os totais de uma freguesia pelos edifícios residenciais cartografados, em função do número de pisos, pressupõe taxas de ocupação semelhantes por piso e uma estrutura etária homogénea dentro da freguesia. Prédios de férias, alojamento local, lares e edifícios mal classificados podem deslocar as estimativas. Uma pessoa pode viver perto de um local e nunca passar por ele. Os resultados demográficos exprimem o alcance residencial estimado, sem identificar utilizadores reais. Se o mesmo perfil etário for aplicado a todos os edifícios de uma freguesia, uma diferença calculada para a população mais velha reflete a distribuição entre freguesias. Não demonstra uma vantagem para esse grupo dentro de cada bairro. Os dados por [subsecção estatística dos Censos 2021](https://mapas.ine.pt/download/index2021Seccoes.phtml) permitem uma verificação futura numa escala mais fina.

Na consulta do [portal municipal de dados abertos](https://data.cascais.pt/geral/dados/dados-abertos), não foi possível confirmar um inventário completo e georreferenciado de assentos públicos. A [descrição municipal do Paredão entre Cascais e o Estoril](https://www.cascais.pt/paredao-de-cascais-estoril) refere bancos, sombra e bebedouros ao longo de 2 750 m. Não fornece coordenadas de cada assento. Antes de propor compras para este eixo, é especialmente importante comparar o inventário com a situação no terreno. O percurso calculado entre estações pode ter extremos e extensão diferentes dos do Paredão.

## 5. Custos por localização

Os preços de referência e as provisões do projeto têm origens distintas. As fichas de preços são dinâmicas e podem apresentar outros valores numa consulta posterior. As estimativas são em euros constantes, sem IVA, sem atualização financeira e sem aquisição de terrenos. Carecem de cotações locais.

| Informação verificada | Utilização |
| --- | --- |
| [CYPE Portugal, UMB010, banco metálico de 1,80 m com encosto](https://www.geradordeprecos.info/obra_nova/Infra-estruturas_no_logradouro/Mobiliario_urbano/Bancos_e_mesas/Banco_metalico.html) | Banco 320,78 €, fixações 3,98 €, mão de obra 19,47 € e complementos 6,88 €. Total de 351,11 € sobre suporte existente. A ficha estima 224,71 € de manutenção nos primeiros dez anos. |
| [Junta de Freguesia de Alvalade, Lisboa, orçamento da Rua Teixeira Pascoais, artigo 4.3.1](https://documentos.jf-alvalade.pt/jfalvalade-docs/uploads/document/file/6587/orcamento___decoverdi.pdf#page=2) | O fornecimento e montagem de cinco bancos com costas surge a 510 € por unidade. A verba refere-se a outro modelo, dentro de uma empreitada mais vasta. É uma verificação da ordem de grandeza. |
| [CYPE Portugal, MPH010, pavimento em ladrilhos sobre base de betão](https://geradordeprecos.info/espacos_urbanos/Pavimentos_urbanos/Pavimentos_urbanos/Ladrilhos_e_lajetas_de_betao/MPH010_Pavimento_com_revestimento_de_ladri.html) | A 45,81 €/m², 6 m² de base e pavimento representam 274,86 €. A área é uma hipótese de cálculo sujeita a medição. |
| [City of London, *Commemorative Benches and Trees Policy*, 2023, p. 4](https://democracy.cityoflondon.gov.uk/documents/s188109/Commemorative%20Benches%20and%20Trees%20Policy%20report.pdf#page=4) | O serviço de jardins estima 15 anos para a vida útil, com bancos em bom estado para além dessa idade. O ambiente costeiro e os materiais usados em Cascais podem alterar este prazo. |

### Hipóteses para o orçamento

* **350 € de equipamento e montagem** por arredondamento da primeira ficha. Um modelo com apoios de braços e proteção específica contra corrosão pode custar mais.
* **400 € para preparar o lugar** com uma provisão de cerca de 125 € acima dos 274,86 € para pequenos trabalhos de preparação e remates.
* **250 € para vistoria, adaptações de acesso e imprevistos**. Esta provisão do projeto não cobre alargamentos substanciais, transferências de infraestruturas ou obras de contenção.
* **25 € por ano de manutenção**, arredondando por excesso os 22,47 € anuais implícitos na ficha da primeira década. A extensão à segunda década é uma hipótese.
* **350 € de substituição no ano 15**, admitindo o reaproveitamento da base. A depreciação linear do equipamento inicial, sem valor residual, corresponde a cerca de 23,33 €/ano durante 15 anos. Somá-la ao desembolso de substituição duplicaria o encargo.

Para uma quantidade `n` de novas instalações, um custo inicial `I`, uma manutenção anual `M` e uma substituição `R`, a despesa incremental a 20 anos é `n × (I + 20 × M + R)`. Só entram os custos adicionais. A manutenção dos bancos já existentes fica fora desta comparação.

| Sensibilidade do preço | Instalação | Manutenção anual | Substituição | Total a 20 anos |
| --- | ---: | ---: | ---: | ---: |
| Obra ligeira | 600 € | 15 € | 350 € | 1 250 € |
| Referência | 1 000 € | 25 € | 350 € | 1 850 € |
| Obra mais exigente | 1 600 € | 50 € | 350 € | 2 950 € |

Os extremos testam a variação dos trabalhos e da manutenção. Não são limites garantidos nem intervalos de confiança. Se, em vez de 350 €, o fornecimento e montagem custarem 510 € no início e na substituição, o total central sobe para 2 170 € por unidade. Se for possível preservar o equipamento original durante todo o horizonte, o mesmo total central desce para 1 500 € sem substituição. Com preços iguais em todo o concelho, um aumento uniforme do custo reduz a quantidade financiável sem alterar a ordem de seleção a quantidade fixa. Cotações diferentes por local exigem repetir a otimização.

## 6. Como testar a proposta antes de a alargar

Selecionar ligações costeiras e interiores das quatro freguesias, incluindo zonas com poucos registos. Verificar no terreno todos os pontos das ligações escolhidas e uma amostra de troços que o mapa classifica como servidos. Medir a proporção de assentos encontrados que constavam do mapa, a proporção de registos ainda utilizáveis e o número de propostas dispensáveis após a correção. Publicar os resultados por freguesia.

Num piloto, fasear a instalação entre ligações semelhantes e observar as que ainda aguardam intervenção no mesmo período. Registar contagens pedonais em horas comparáveis, ocupação dos bancos, facilidade de acesso, interrupções da caminhada e opinião voluntária dos utilizadores. Comparar a evolução antes e depois em ambos os grupos, anotando obras, chuva, calor e alterações de transportes. Evitar inferir idade ou deficiência pela aparência. Sem essa observação, a melhoria de cobertura permanece uma estimativa do modelo.
