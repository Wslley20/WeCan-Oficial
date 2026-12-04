// Textos motivadores autorais para as propostas de prática do WeCan.
const essayTopics = [
  {
    id: 'sus', category: 'Saúde', tone: 'pink',
    title: 'A valorização do Sistema Único de Saúde (SUS) como direito universal',
    texts: [
      ['A saúde no cotidiano', 'O trabalho de um sistema público de saúde aparece antes de uma internação. Vacinação, acompanhamento da gestação e orientação nas unidades básicas são exemplos de ações que podem evitar o agravamento de problemas. Quando essas atividades funcionam bem, parte de seu impacto passa despercebida justamente porque situações mais graves são prevenidas.'],
      ['Distâncias e barreiras', 'Em uma situação hipotética, duas pessoas precisam do mesmo exame. Uma encontra atendimento perto de casa. A outra precisa sair cedo, pagar duas passagens e faltar ao trabalho. Mesmo com acesso previsto para ambas, o custo do deslocamento afeta a possibilidade de realizar o exame.'],
      ['O que significa valorizar?', 'Campanhas de informação ajudam a população a entender os serviços disponíveis, enquanto equipes estáveis e recursos adequados sustentam o atendimento. A participação dos usuários também ajuda a apontar horários, trajetos e etapas do atendimento que precisam melhorar.']
    ]
  },
  {
    id: 'envelhecimento', category: 'Sociedade', tone: 'green',
    title: 'Perspectivas acerca do envelhecimento na sociedade brasileira',
    texts: [
      ['Uma velhice plural', 'Envelhecer pode significar continuar no trabalho, começar um curso, cuidar de alguém ou precisar de apoio nas tarefas do dia a dia. As possibilidades dependem, entre outros fatores, da renda, da saúde e do lugar onde se vive. Tratar toda pessoa idosa como dependente desconsidera essa diversidade.'],
      ['Autonomia pela cidade', 'Imagine um bairro com praças bem cuidadas, mas sem bancos no caminho e com travessias rápidas demais. Para quem precisa descansar ou caminha devagar, visitar a praça pode virar um desafio. Pequenas decisões de planejamento interferem na participação das pessoas idosas na vida do bairro.'],
      ['Convivência entre gerações', 'Atividades que aproximam pessoas de diferentes idades podem combater preconceitos quando todos têm chance de ensinar e aprender. Uma oficina de tecnologia, por exemplo, pode combinar o uso de ferramentas digitais com o registro de memórias e saberes locais.']
    ]
  },
  {
    id: 'heranca-africana', category: 'Cultura', tone: 'cyan',
    title: 'Desafios para a valorização da herança africana no Brasil',
    texts: [
      ['Muitas histórias', 'As contribuições africanas e afro-brasileiras estão presentes na música, na culinária, na religiosidade e em modos de organizar a vida coletiva. A África reúne sociedades e tradições diversas. Apresentar essas histórias como se fossem uma só apaga diferenças e dificulta compreender suas contribuições no Brasil.'],
      ['Quem conta a história?', 'Em uma exposição fictícia, objetos de uma comunidade afro-brasileira são exibidos sem identificar seus criadores, enquanto os profissionais responsáveis pela montagem são citados. O público vê os objetos, mas tem dificuldade de entender os conhecimentos, as famílias e as trajetórias por trás deles.'],
      ['Patrimônio vivo', 'Uma manifestação cultural depende de pessoas, espaços e condições para continuar existindo. Editais acessíveis, espaços de ensaio e participação dos próprios grupos nas decisões ajudam a manter tradições vivas e a dar visibilidade a novas produções.']
    ]
  },
  {
    id: 'trabalho-de-cuidado', category: 'Direitos humanos', tone: 'violet',
    title: 'Desafios para o enfrentamento da invisibilidade do trabalho de cuidado realizado pela mulher no Brasil',
    texts: [
      ['O cuidado organiza a rotina', 'Preparar refeições, acompanhar consultas e cuidar de crianças ou pessoas dependentes garante que muitas famílias consigam estudar e trabalhar. Parte desse esforço inclui lembrar compromissos, antecipar necessidades e coordenar horários. Essas tarefas podem ser subestimadas mesmo quando ocupam boa parte do dia.'],
      ['Uma jornada que não aparece', 'Em um exemplo fictício, dois irmãos dividem despesas da casa. Um deles, porém, organiza as consultas da mãe, prepara as refeições e ajusta o próprio horário para acompanhá-la. A divisão financeira parece equilibrada até que se considera o tempo dedicado ao cuidado.'],
      ['Responsabilidade compartilhada', 'A distribuição do cuidado envolve decisões familiares e condições oferecidas pelo Estado e pelo mundo do trabalho. Creches, serviços de apoio a pessoas com dependência e horários compatíveis com o atendimento podem ampliar as escolhas de quem assume essas tarefas.']
    ]
  },
  {
    id: 'povos-tradicionais', category: 'Direitos humanos', tone: 'violet',
    title: 'Desafios para a valorização de comunidades e povos tradicionais no Brasil',
    texts: [
      ['Território e continuidade', 'Para diferentes povos e comunidades tradicionais, o território pode reunir moradia, trabalho, memória e modos de aprender. A perda de acesso a rios, áreas de cultivo ou espaços de celebração pode dificultar tanto a subsistência quanto a transmissão de conhecimentos entre gerações.'],
      ['Consulta e participação', 'Imagine que um projeto turístico seja planejado em um local usado por uma comunidade tradicional. O projeto promete renda, porém as reuniões são realizadas longe da comunidade e em horários que dificultam sua presença. A situação mostra como o formato de uma consulta pode influenciar quem participa da decisão.'],
      ['Saberes em transformação', 'Uma comunidade pode usar ferramentas digitais para registrar narrativas ou organizar a venda de produtos e, ao mesmo tempo, manter práticas transmitidas por gerações. Valorizar esses saberes pressupõe reconhecer que as próprias comunidades decidem como suas tradições podem ser compartilhadas e renovadas.']
    ]
  },
  {
    id: 'registro-civil', category: 'Cidadania', tone: 'violet',
    title: 'Invisibilidade e registro civil: garantia de acesso à cidadania no Brasil',
    edition: 'Enem impresso e digital',
    texts: [
      ['O primeiro documento', 'O registro de nascimento ajuda a comprovar informações básicas da identidade civil e facilita a obtenção de outros documentos. Sem documentação, procedimentos cotidianos ligados a serviços públicos podem exigir etapas extras que dificultam o exercício de direitos.'],
      ['O custo do caminho', 'Em um caso hipotético, uma família precisa viajar até outro município para chegar ao cartório. A viagem depende de transporte irregular e da disponibilidade de um adulto para faltar ao trabalho. A gratuidade de um procedimento tem alcance limitado quando chegar ao atendimento continua sendo caro.'],
      ['Atendimento perto da população', 'Ações itinerantes, orientação nas unidades de saúde e encaminhamento pela assistência social podem aproximar a documentação das pessoas. Para funcionar, essas iniciativas precisam informar com antecedência onde será o atendimento, como pedir ajuda e quais documentos são necessários em cada situação.']
    ]
  },
  {
    id: 'estigma-saude-mental', category: 'Saúde', tone: 'pink',
    title: 'O estigma associado às doenças mentais na sociedade brasileira',
    edition: 'Enem impresso',
    texts: [
      ['O peso dos rótulos', 'Quando um transtorno mental é explicado como fraqueza ou falta de vontade, a pessoa pode sentir vergonha de falar sobre o que vive. Comentários repetidos em casa, na escola ou no trabalho influenciam a disposição de procurar apoio e a forma como outras pessoas reagem a um pedido de ajuda.'],
      ['O medo de pedir ajuda', 'Em uma situação fictícia, um trabalhador evita procurar orientação porque teme ser considerado incapaz pela equipe. Um colega sugere conversar com um profissional e se oferece para ajudar a encontrar informações. A reação da equipe pode influenciar tanto a busca por apoio quanto a permanência no trabalho.'],
      ['Comunicar com responsabilidade', 'É possível falar sobre saúde mental com linguagem acessível, sem transformar diagnósticos em rótulos. Campanhas e reportagens podem mostrar onde buscar atendimento e ouvir pessoas com experiências diversas, respeitando a decisão de cada uma de compartilhar sua história.']
    ]
  },
  {
    id: 'desigualdades-regionais', category: 'Sociedade', tone: 'green',
    title: 'O desafio de reduzir as desigualdades entre as regiões do Brasil',
    edition: 'Enem digital',
    texts: [
      ['O lugar pesa nas oportunidades', 'A oferta de transporte, internet, serviços de saúde e instituições de ensino influencia as possibilidades de estudar, trabalhar e empreender. Médias regionais ajudam a observar diferenças amplas, mas podem esconder contrastes entre capitais, cidades pequenas e áreas rurais.'],
      ['A distância entre investir e manter', 'Em um cenário hipotético, dois municípios recebem equipamentos para laboratórios escolares. Um já tem conexão estável e equipe capacitada. O outro precisa adaptar a rede elétrica e formar professores. Um investimento igual pode gerar resultados diferentes quando as condições iniciais são desiguais.'],
      ['Planejar com o território', 'Iniciativas de desenvolvimento podem conectar necessidades locais e investimentos públicos. Ouvir moradores, escolas e produtores ajuda a definir prioridades. A continuidade dos projetos depende de orçamento para manutenção e de acompanhamento dos resultados ao longo do tempo.']
    ]
  },
  {
    id: 'cinema', category: 'Cultura', tone: 'cyan',
    title: 'Democratização do acesso ao cinema no Brasil',
    texts: [
      ['Entre o ingresso e a sessão', 'A ida ao cinema depende do valor do ingresso, da distância, do horário da sessão e das condições de acessibilidade. Uma pessoa pode morar em uma cidade com salas de exibição e, ainda assim, ter dificuldade para encontrar uma sessão compatível com sua rotina.'],
      ['Uma tela no bairro', 'Imagine uma associação que organize sessões gratuitas de cinema em uma escola aos sábados. A experiência aproxima moradores de novos filmes, mas depende de equipamentos, autorização para exibição e pessoas responsáveis pela programação. A regularidade das sessões exige planejamento.'],
      ['Diversidade de histórias', 'Democratizar o cinema também envolve ampliar o contato com obras de diferentes regiões, épocas e grupos sociais. Mostras locais, cineclubes e atividades em escolas podem abrir espaço para produções que circulam pouco nas grandes salas de exibição.']
    ]
  },
  {
    id: 'dados-na-internet', category: 'Tecnologia', tone: 'blue',
    title: 'Manipulação do comportamento do usuário pelo controle de dados na Internet',
    texts: [
      ['Como se monta um feed', 'Cliques, buscas e tempo de visualização podem orientar sistemas de recomendação. Ao organizar o que aparece primeiro, esses sistemas influenciam quais assuntos recebem atenção. A personalização facilita encontrar conteúdos de interesse e pode reduzir o contato com perspectivas diferentes.'],
      ['Uma escolha guiada', 'Em uma loja virtual fictícia, duas pessoas pesquisam o mesmo produto. Uma delas vê ofertas relacionadas a compras que já fez e avisos de urgência nas primeiras posições. A outra recebe uma seleção diferente. A ordem e a forma de apresentar opções podem afetar a decisão mesmo quando ambas podem escolher livremente.'],
      ['Transparência e autonomia', 'Informar por que um conteúdo foi recomendado, permitir ajustes de personalização e facilitar a identificação de publicidade são maneiras de ampliar o controle do usuário. A educação digital ajuda a reconhecer como plataformas disputam atenção e usam dados para influenciar escolhas.']
    ]
  },
  {
    id: 'educacao-de-surdos', category: 'Educação', tone: 'orange',
    title: 'Desafios para a formação educacional de surdos no Brasil',
    texts: [
      ['Acesso à língua e à aprendizagem', 'Estudantes surdos têm trajetórias e necessidades variadas. Para muitos, a Língua Brasileira de Sinais, Libras, é central para aprender e participar da escola. O acesso à comunicação precisa alcançar aulas, reuniões, avaliações e atividades em grupo.'],
      ['A aula fora do quadro', 'Em uma sala fictícia, o professor entrega uma atividade por escrito e explica oralmente como resolvê-la. O estudante surdo recebe a folha, mas perde as orientações dadas durante a explicação. Materiais visuais, planejamento e apoio linguístico podem garantir acesso às mesmas etapas da atividade.'],
      ['Participação na comunidade escolar', 'A formação de professores, a oferta de recursos acessíveis e o diálogo com estudantes surdos ajudam a identificar barreiras que passam despercebidas. Participar da escola inclui tirar dúvidas, conviver com colegas e ter oportunidades de contribuir para decisões sobre a própria aprendizagem.']
    ]
  },
  {
    id: 'intolerancia-religiosa', category: 'Direitos humanos', tone: 'violet',
    title: 'Caminhos para combater a intolerância religiosa no Brasil',
    texts: [
      ['Respeito à diversidade de crenças', 'Pessoas de tradições religiosas distintas e pessoas sem religião compartilham escolas, locais de trabalho e espaços públicos. A convivência fica comprometida quando diferenças de crença viram motivo de humilhação, ameaça ou exclusão.'],
      ['O silêncio depois da ofensa', 'Em uma escola fictícia, uma estudante deixa de usar um símbolo de sua religião depois de ouvir piadas recorrentes. A turma trata os comentários como brincadeira e os professores não sabem como intervir. A situação mostra como a repetição de pequenas agressões pode limitar a liberdade de se expressar.'],
      ['Prevenção e acolhimento', 'A escola pode abordar diferentes tradições de forma contextualizada e criar caminhos claros para comunicar discriminação. Em outros espaços, o acolhimento das vítimas, o registro de ocorrências e a participação de comunidades religiosas ajudam a identificar problemas recorrentes e orientar ações de prevenção.']
    ]
  }
];
