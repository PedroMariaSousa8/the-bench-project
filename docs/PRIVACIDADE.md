# Privacidade e operação do mapa de Cascais

[Aviso público](https://the-bench-project-cascais.vercel.app/privacidade.html) · [Texto da aplicação](../app/privacy.html) · [Testes](../tests/privacy.test.mjs)

Versão de 29 de dezembro de 2026. Este documento orienta a operação do projeto. Não registar aqui correspondência, identificadores de visitantes, moradas, pedidos individuais ou incidentes.

## Registo das operações

O responsável e o contacto constam do aviso público. O mapa destina-se a visitantes de todas as idades. Não pede identificadores pessoais, localização do dispositivo ou dados de saúde. As escolhas de mobilidade e os pontos de um trajeto podem revelar aspetos privados. O navegador processa estes dados localmente para o utilizador. Não há conta, perfil de visitante ou sincronização de percursos com o projeto.

| Operação | Dados e finalidade | Acesso e conservação |
| --- | --- | --- |
| Entrega e proteção do mapa | IP, localização aproximada, pedido, navegador, data, resultado e segurança. Disponibilidade e proteção contra abusos. Art. 6.º, n.º 1, al. f). | Vercel, prestadores de infraestrutura e manutenção autorizada. Sem exportação de registos pelo projeto. Rever as janelas de acesso do plano e os critérios da Vercel. |
| Estatísticas opcionais | Página, origem, ações predefinidas, dispositivo, região e identificador do navegador. Art. 6.º, n.º 1, al. a). | Google Analytics 4. Preferência local e cookies de medição com prazo de 180 dias. Rever a retenção na propriedade. |
| Pedidos de direitos | Endereço, nome fornecido e correspondência. Cumprimento dos artigos 12.º a 22.º. Art. 6.º, n.º 1, al. c). | Responsável e serviço de correio. Eliminar o conteúdo desnecessário após resolver o pedido. Conservar apenas prova indispensável enquanto for necessária e documentar o motivo. |
| Outras questões | Contacto e conteúdo fornecido. Responder e corrigir problemas. Art. 6.º, n.º 1, al. f). | Responsável e serviço de correio. Apagar após resolução salvo obrigação legal ou litígio documentado. |

## Ponderação dos interesses

A entrega por HTTPS exige receber um pedido e encaminhar uma resposta. Os registos técnicos permitem identificar falhas e ataques. A alternativa de recolher estatísticas de navegação individuais não é necessária. A resposta a dúvidas é esperada por quem escreve e exige um endereço para responder. Evitar pedir comprovativos por rotina. O risco mais relevante é reconstituir deslocações, sobretudo de crianças ou pessoas vulneráveis. Manter a análise no dispositivo, impedir ligações automáticas a terceiros e evitar dados pessoais em relatórios públicos limita essa exposição. Reavaliar a ponderação perante oposição ou novas finalidades.

## Procedimento do responsável

- Monitorizar o endereço publicado, proteger o correio e as contas de administração com autenticação multifator, restringir acessos e rever permissões. Manter registos de gestão e prova em local privado.
- Ao receber um pedido, anotar a data, o direito, o prazo e a decisão. Pedir comprovação proporcional só perante dúvidas razoáveis. Não recolher identificadores adicionais unicamente para identificar visitantes anónimos. Envolver o prestador competente quando necessário.
- Responder por canal privado sem demora injustificada e, em regra, no prazo de um mês. Se a complexidade ou o número de pedidos o justificar, comunicar a prorrogação fundamentada dentro desse mês, por até mais dois meses. Explicar recusas e vias de reclamação e recurso. Comunicar retificações, apagamentos ou limitações aos destinatários nos termos do artigo 19.º.
- Rever mensalmente mensagens resolvidas, anexos, cópias e itens eliminados. Não conservar informação sensível recebida por engano sem necessidade e fundamento legal. Confirmar que os termos do serviço de correio são adequados ao tratamento. Se atuar como subcontratante, assegurar um acordo válido ao abrigo do artigo 28.º antes de o utilizar nessa qualidade.
- Confirmar o âmbito do [acordo da Vercel](https://vercel.com/legal/dpa), os [subcontratantes](https://security.vercel.com/), os prazos efetivos de registo, os termos da conta de correio, os destinos e as garantias aplicáveis a cada transferência. Guardar a avaliação em privado e rever alterações de fornecedor. Não presumir que uma certificação cobre todos os destinatários.
- Se ocorrer uma violação de dados, conter o incidente e documentar factos, consequências, risco e medidas. Notificar a autoridade competente sem demora injustificada e, se possível, em 72 horas após tomar conhecimento, salvo se for improvável um risco para direitos e liberdades. Justificar atrasos. Comunicar aos afetados sem demora injustificada se houver elevado risco, salvo exceção legal. [CNPD](https://www.cnpd.pt/) e artigos 33.º e 34.º do [RGPD](https://eur-lex.europa.eu/eli/reg/2016/679/oj?locale=pt).
- Antes de acrescentar análises, publicidade, mapas externos, GPS, contas ou armazenamento remoto, rever a base legal, o aviso, a necessidade de avaliação de impacto, o acesso por menores e o [artigo 5.º da Lei n.º 41/2004](https://diariodarepublica.pt/dr/legislacao-consolidada/lei/2004-106523049). Manter desativadas tecnologias opcionais que dependam de consentimento até existir uma escolha válida e revogável.

## Verificação técnica

Executar `npm run ci` e abrir o mapa de produção numa sessão limpa. Confirmar os cabeçalhos, inspecionar os pedidos e o armazenamento antes e depois de uma pesquisa, desenho, importação, exportação e regresso à proposta. Verificar os controlos de privacidade e a página autónoma com JavaScript desativado. Os testes de código não detetam, por si sós, alterações na infraestrutura ou serviços adicionados fora do repositório.
