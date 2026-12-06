
// WECAN_SCOPED_STORAGE

function wecanStorageKey(key) {
  key = String(key);

  if (!key.startsWith('wecan-')) return key;

  if ([
    'wecan-theme',
    'wecan-local-account',
    'wecan-local-session'
  ].includes(key)) return key;

  const account = activeLocalAccount();
  const owner = account?.id
    ? 'user:' + account.id
    : 'visitor';

  return 'wecan-storage:' + owner + ':' + key;
}

const wecanStorage = {
  getItem(key) {
    return localStorage.getItem(wecanStorageKey(key));
  },
  setItem(key, value) {
    localStorage.setItem(wecanStorageKey(key), value);
  },
  removeItem(key) {
    localStorage.removeItem(wecanStorageKey(key));
  }
};

// Telas de estudo e conteúdos. Dados separados da apresentação para facilitar alterações.
const curriculum={
 portugues:{title:'Língua Portuguesa',icon:'book',tone:'violet',description:'Resumos, análises, exemplos e exercícios para você aprender e revisar.',topics:[['Gramática','Classes de palavras, concordância, regência e pontuação.'],['Interpretação de texto','Estratégias de leitura, identificação de ideias e tipos de texto.'],['Gêneros textuais','Características, estrutura e exemplos dos principais gêneros.'],['Literatura','Movimentos literários, autores e obras importantes.'],['Figuras de linguagem','Conceitos, exemplos e efeitos de sentido.'],['Coesão e coerência','Conectivos, progressão textual e argumentos.']]},
 matematica:{title:'Matemática',icon:'math',tone:'blue',description:'Resumos, esquemas e exemplos para você aprender e revisar.',topics:[['Matemática básica','Conjuntos, operações, frações, porcentagem e potências.'],['Funções','1º e 2º grau, exponencial, logarítmica e funções compostas.'],['Geometria','Plana e espacial, áreas, volumes e teoremas.'],['Trigonometria','Seno, cosseno, tangente e leis dos senos e cossenos.'],['Estatística e probabilidade','Média, mediana, gráficos, probabilidade e combinatória.']]},
 historia:{title:"História",icon:"history",tone:"orange",description:"Processos históricos do Brasil e do mundo.",topics:[
   ["Brasil Colônia, escravidão e abolição", "Relacione a economia colonial à escravidão indígena e africana e discuta os limites da Lei Áurea para a inclusão social."],
   ["Brasil Império", "Estude a Independência, os dois reinados e o período regencial."],
   ["República", "Entenda o fim do Império e a Proclamação da República em 1889."],
   ["Era Vargas", "Estude a centralização do poder, as leis trabalhistas e o Estado Novo."],
   ["Ditadura Militar", "Relacione censura, repressão, resistência e abertura política."]
 ]},
 geografia:{title:"Geografia",icon:"globe",tone:"green",description:"Território, sociedade e meio ambiente.",topics:[
   ["Urbanização e questões ambientais", "Relacione expansão urbana, moradia, saneamento e riscos como enchentes e deslizamentos."],
   ["Clima e biomas", "Identifique os fatores climáticos e relacione temperatura e chuvas à vegetação."],
   ["Cartografia", "Pratique escala, coordenadas geográficas e interpretação de mapas."]
 ]},
 filosofia:{title:"Filosofia",icon:"book",tone:"violet",description:"Ética, filosofia política e contratualismo.",topics:[
   ["Ética e filosofia política", "Discuta o que orienta uma ação justa e o que legitima o poder político."],
   ["Sócrates, Platão e Aristóteles", "Compare o diálogo socrático, a teoria das ideias e a ética das virtudes."],
   ["Contratualismo", "Compare as ideias de Hobbes, Locke e Rousseau sobre a origem e a legitimidade do Estado."]
 ]},
 sociologia:{title:"Sociologia",icon:"globe",tone:"orange",description:"Relações sociais, cultura e cidadania.",topics:[
   ["Desigualdade social, cidadania e trabalho", "Relacione condições de trabalho e distribuição de renda ao acesso a direitos."],
   ["Cultura e identidade", "Estude a construção das identidades, a diversidade cultural e o etnocentrismo."],
   /* Índice reservado para manter os links dos tópicos salvos. */,
   ["Marx, Durkheim e Weber", "Compare luta de classes, fato social e ação social."]
 ]},
 biologia:{title:"Biologia",icon:"dna",tone:"green",description:"Seres vivos, ambiente e saúde.",topics:[
   ["Ecologia", "Revise populações, comunidades, ecossistemas e as relações entre os seres vivos."],
   ["Cadeias e teias alimentares", "Acompanhe o fluxo de energia e analise como alterações no ambiente afetam as teias alimentares."],
   ["Genética", "Pratique cruzamentos e interprete padrões de herança em heredogramas."]
 ]},
 quimica:{title:"Química",icon:"flask",tone:"pink",description:"Transformações da matéria e aplicações no cotidiano.",topics:[
   ["Soluções e concentração", "Calcule concentração e diluição, com atenção às unidades."],
   ["Estequiometria", "Balanceie equações e use as proporções entre reagentes e produtos."],
   ["Funções orgânicas", "Reconheça grupos funcionais como álcool, aldeído, cetona e ácido carboxílico."]
 ]},
 fisica:{title:"Física",icon:"atom",tone:"blue",description:"Movimento, energia e fenômenos do cotidiano.",topics:[
   ["Eletrização", "Estude carga elétrica, transferência de elétrons e eletrização por atrito."],
   ["Leis de Newton", "Relacione força e movimento e revise inércia, força resultante e ação e reação."],
   ["Propagação de calor", "Entenda como o calor se transfere por condução, convecção e irradiação."]
 ]},
 ingles:{title:'Inglês',icon:'language',tone:'pink',description:'Leitura e interpretação de textos em língua inglesa.',topics:[['Interpretação de texto','Contexto, intenção e ideia principal.'],['Vocabulário','Palavras pelo contexto e falsos cognatos.'],['Gêneros textuais','Notícias, anúncios, tirinhas e letras de música.'],['Gramática em contexto','Tempos verbais, pronomes e conectores.']]}
};
// Endereços antigos continuam disponíveis para tópicos já salvos.
const legacyCurriculum={
 humanas:{title:'Ciências Humanas',icon:'history',tone:'orange',description:'Resumos, análises, mapas mentais e exercícios para aprender e revisar.',topics:[['História','Brasil e mundo, períodos históricos, eventos e suas consequências.'],['Geografia','Espaço geográfico, mapas, economia, urbanização e meio ambiente.'],['Sociologia','Sociedade, cultura, instituições e movimentos sociais.'],['Filosofia','Pensamento filosófico, ética, política e questões da atualidade.'],['Geopolítica','Relações internacionais, conflitos, blocos econômicos e globalização.'],['Atualidades','Uma área para organizar acontecimentos e análises.']]},
 natureza:{title:'Ciências da Natureza',icon:'flask',tone:'green',description:'Resumos, esquemas, experimentos e exercícios para aprender e revisar.',topics:[['Biologia','Citologia, genética, ecologia, evolução e anatomia.'],['Química','Matéria, reações, funções orgânicas, soluções e estequiometria.'],['Física','Mecânica, termodinâmica, ondas, eletricidade e óptica.'],['Meio ambiente','Ecossistemas, sustentabilidade e impactos ambientais.'],['Saúde','Corpo humano, prevenção e qualidade de vida.'],['Tecnologia e sociedade','Biotecnologia, energia e aplicações no cotidiano.']]}
};
const getStudyArea=key=>Object.hasOwn(curriculum,key)?curriculum[key]:Object.hasOwn(legacyCurriculum,key)?legacyCurriculum[key]:undefined;
const legacyDisciplineKeys=['portugues','matematica','historia','geografia','biologia','fisica','quimica','ingles'];
const officialBase='https://download.inep.gov.br/enem/provas_e_gabaritos/';
const officialIndex='https://www.gov.br/inep/pt-br/areas-de-atuacao/avaliacao-e-exames-educacionais/enem/provas-e-gabaritos';
const exams=[
 {id:'enem',title:'Simulado ENEM 2027',description:'Preparação para 2027 com as 180 questões objetivas do ENEM 2023.',start:1,end:180,icon:'book',tone:'violet'},
 {id:'matematica',title:'Simulado de Matemática (ENEM 2023)',archived:true,description:'Matemática e suas Tecnologias. Questões 136 a 180.',start:136,end:180,icon:'math',tone:'blue'},
 {id:'linguagens',title:'Simulado de Linguagens (ENEM 2023)',archived:true,description:'Linguagens, Códigos e suas Tecnologias. Questões 1 a 45.',start:1,end:45,icon:'language',tone:'pink'},
 {id:'humanas',title:'Simulado de Ciências Humanas (ENEM 2023)',archived:true,description:'História, Geografia, Filosofia e Sociologia. Questões 46 a 90.',start:46,end:90,icon:'history',tone:'orange'},
 {id:'natureza',title:'Simulado de Ciências da Natureza (ENEM 2023)',archived:true,description:'Biologia, Física e Química. Questões 91 a 135.',start:91,end:135,icon:'flask',tone:'green'},
 {id:'unesp-matematica',title:'Simulado de Matemática',description:'UNESP 2025 · 1ª fase · questões 83 a 90.',area:'Matemática',start:83,end:90,icon:'math',tone:'blue',source:'UNESP 2025'},
 {id:'unesp-linguagens',title:'Simulado de Linguagens',description:'UNESP 2025 · 1ª fase · questões 1 a 30.',area:'Linguagens',start:1,end:30,icon:'language',tone:'pink',source:'UNESP 2025'},
 {id:'unesp-humanas',title:'Simulado de Ciências Humanas',description:'UNESP 2025 · 1ª fase · questões 31 a 60.',area:'Ciências Humanas',start:31,end:60,icon:'history',tone:'orange',source:'UNESP 2025'},
 {id:'unesp-natureza',title:'Simulado de Ciências da Natureza',description:'UNESP 2025 · 1ª fase · questões 61 a 82.',area:'Ciências da Natureza',start:61,end:82,icon:'flask',tone:'green',source:'UNESP 2025'}
];
// Dados do gabarito oficial: 1º dia amarelo (CD2), 2º dia azul (CD7).
// X representa a questão anulada 164. Ela é excluída do cálculo de acertos.
const officialAnswers={};
['BBBDA CCEEE DEACB CACAA CAACA AAECB BEDBC CADBD EDDAC'.replace(/ /g,''),
 'DBAADEADCD CABABCDDEB AEABAECABA ACECDAECBD AABCD'.replace(/ /g,''),
 'DBEAB DABDC ACDBE CDDDB CAAAB BACCC ADEBE CCCED AEEED'.replace(/ /g,''),
 'BCCDE EABCB EDCEA BBEBD ABDDA DDAXE CAADD CC BEBEABCC'.replace(/ /g,'')].forEach((answers,area)=>{[...answers].forEach((answer,i)=>officialAnswers[area*45+i+1]=answer);});
const spanishAnswers='ABAEA';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const learningLink=(route,text)=>`<a href="#${route}">${text}</a>`;
function activeLearningNav(route){return /^(area-|topico-|disciplina-|aulas|salvos)/.test(route)?'aulas':route.startsWith('prova-')?'simulados':route.startsWith('redacao')?'redacao':route;}
function isLearningRoute(route){return ['aulas','simulados','redacao','salvos'].includes(route)||/^(area-|topico-|disciplina-|prova-|redacao-)/.test(route);}
function learningHero(title,subtitle,icon='book',tone='blue',label='Aprender'){return `<div class="learn-banner ${tone}"><a class="back-circle" href="${label==='Resumos completos'?'#inicio':'#aulas'}" aria-label="${label==='Resumos completos'?'Voltar ao início':'Voltar às disciplinas'}">←</a><span class="banner-symbol">${subjectIcon(icon)}</span><div><span class="eyebrow">${label}</span><h1>${title}</h1><p>${subtitle}</p></div><div class="banner-drawing" aria-hidden="true">${subjectIcon(icon)}<span>✧</span></div></div>`;}
function learningFrame(body,route){return `<div class="learning-wrap">${previewMode?'<div class="preview-note">Prévia do projeto: navegação liberada para revisão, sem conta real. <a href="index.html">Sair da prévia</a></div>':''}<div class="learn-top"><form id="learning-search" role="search"><span aria-hidden="true">⌕</span><input id="learning-search-input" placeholder="Busque temas, matérias ou conteúdos…" aria-label="Buscar conteúdos"><button class="primary" aria-label="Buscar">→</button></form><a href="#salvos">♧ Salvos</a></div><p class="breadcrumb">${learningLink('inicio','⌂ Início')} <span>›</span> ${learningLink('aulas','Disciplinas')} ${route==='aulas'?'':`<span>›</span> ${route.startsWith('redacao')?'Redação':route.startsWith('prova')||route==='simulados'?'Simulados':'Conteúdos'}`}</p>${body}</div>`;}
function areaList(key){const a=getStudyArea(key);return learningHero(a.title,a.description,a.icon,a.tone)+`<div class="learn-heading"><h2>Assuntos para estudar</h2><input class="filter-input" id="topic-filter" placeholder="Buscar assunto…" aria-label="Buscar assunto"></div><div class="topic-list">${a.topics.map((t,i)=>`<a class="topic-row" data-filter="${esc(t.join(' '))}" href="#topico-${key}-${i}"><span class="topic-icon ${['pink','violet','green','orange','blue'][i%5]}">${subjectIcon(a.icon)}</span><div><h3>${t[0]}</h3><p>${t[1]}</p></div><span class="topic-arrow">›</span></a>`).join('')}</div><p id="filter-status" role="status"></p>`;}
const lessonSummaries = {
  "biomas-brasileiros": "O Brasil possui seis grandes biomas continentais: Amazônia, Cerrado, Caatinga, Mata Atlântica, Pantanal e Pampa. Cada um reúne paisagens e seres vivos adaptados a condições próprias de clima, solo e água. A Caatinga, por exemplo, apresenta plantas adaptadas a longos períodos secos, enquanto as cheias periódicas moldam a paisagem do Pantanal.",
  "brasil-colonial": "A colonização portuguesa se intensificou com expedições como a de Martim Afonso de Sousa e a implantação das capitanias hereditárias. Os engenhos de açúcar organizaram parte da economia colonial, com produção voltada à exportação e emprego sistemático de trabalho escravizado. A presença holandesa no Nordeste, especialmente em Recife, esteve ligada à disputa pelo comércio açucareiro.",
  "brasil-imperio": "O Brasil Império (1822–1889) passou pelo Primeiro Reinado, pelo Período Regencial e pelo Segundo Reinado. A abdicação de D. Pedro I abriu caminho para as regências até que D. Pedro II assumisse o trono. No Segundo Reinado, a expansão do café, a Guerra do Paraguai e o processo de abolição ajudam a entender as transformações do país e o desgaste da monarquia.",
  "cadeias-e-teias-alimentares": "Uma cadeia alimentar mostra um caminho da transferência de matéria e energia, como milho → gafanhoto → sapo → cobra. O milho é produtor, enquanto os animais ocupam diferentes níveis de consumidores. A teia alimentar liga várias cadeias, mostrando que um organismo pode participar de mais de um caminho. Os decompositores devolvem nutrientes ao ambiente, e a energia disponível diminui de um nível trófico para outro.",
  "cartografia": "A cartografia reúne técnicas para representar o espaço geográfico, desde registros antigos até os mapas atuais. Para localizar pontos na Terra, latitude mede a distância angular ao Equador, em direção ao norte ou ao sul, e longitude mede a distância angular ao meridiano de Greenwich, a leste ou oeste. A escala relaciona uma distância no mapa à distância real.",
  "coesao-coerencia": "Coesão é a ligação entre palavras, frases e parágrafos. Pronomes retomam termos e conectivos esclarecem relações, como causa ou contraste. Coerência é a lógica das ideias: em “Choveu muito, por isso o jogo foi adiado”, o conector une as frases e a relação de causa e consequência faz sentido.",
  "concentracao-das-solucoes": "Uma solução é uma mistura homogênea formada por soluto e solvente. A concentração comum divide a massa do soluto pelo volume da solução, em g/L. Já a concentração molar divide a quantidade de matéria pelo volume, em mol/L. Para 20 g de NaOH em 500 mL de solução, o volume equivale a 0,5 L e a massa a 0,5 mol. Assim, as concentrações são 40 g/L e 1 mol/L.",
  "contratualismo": "O contratualismo explica a legitimidade do poder político por meio da ideia de um pacto. Hobbes enfatiza a segurança diante do conflito, Locke destaca a proteção de direitos como vida, liberdade e propriedade, e Rousseau liga a autoridade legítima à vontade geral. Compare o problema que o pacto resolve e o papel do governo para cada pensador.",
  "desigualdade-social": "A desigualdade social aparece quando renda, oportunidades e recursos são distribuídos de forma desigual. A industrialização ajuda a entender a diferença entre proprietários dos meios de produção e trabalhadores que vendem sua força de trabalho. As diferenças se manifestam de formas variadas entre países e se refletem no acesso à educação, à saúde, à moradia e ao transporte.",
  "ditadura-militar": "O golpe de 1964 deu início à ditadura militar brasileira, que durou até 1985. O regime restringiu a disputa política, com Arena e MDB no sistema bipartidário, e endureceu a repressão com o AI-5. O período do chamado milagre econômico combinou crescimento acelerado e persistência da desigualdade. A abertura política foi gradual e culminou na transição para um governo civil.",
  "ecologia": "Ecologia estuda como os seres vivos se relacionam entre si e com o ambiente. Um indivíduo pertence a uma população da mesma espécie, e populações de espécies diferentes formam uma comunidade. Quando consideramos a comunidade interagindo com água, luz, solo e temperatura, temos um ecossistema. O conjunto dos ecossistemas da Terra forma a biosfera.",
  "eletrizacao": "Prótons têm carga positiva, elétrons têm carga negativa e nêutrons são neutros. Um corpo neutro que perde elétrons fica positivo, e um que ganha elétrons fica negativo. O atrito entre um bastão e um tecido ilustra essa transferência. Pela relação Q = n × e, uma carga de −8,0 × 10⁻¹⁶ C corresponde ao ganho de 5.000 elétrons.",
  "emile-durkheim": "Durkheim estudou os fatos sociais, isto é, modos coletivos de agir, pensar e sentir que existem além de cada pessoa e exercem pressão sobre ela. A solidariedade mecânica se apoia na semelhança entre as pessoas. A orgânica surge com a divisão do trabalho, que aumenta a interdependência. A anomia descreve o enfraquecimento das normas que orientam a vida social.",
  "era-vargas": "A Era Vargas (1930–1945) passou pelo Governo Provisório, pelo Governo Constitucional e pelo Estado Novo. Vargas centralizou o poder e interveio nos estados, enquanto medidas trabalhistas como o salário mínimo e a CLT reorganizaram as relações de trabalho. O Estado Novo foi uma ditadura marcada por censura e repressão política.",
  "escravidao-e-abolicao": "O trabalho escravizado sustentou atividades da economia colonial e imperial, com destaque para o tráfico transatlântico de africanos. Fugas, quilombos e outras formas de resistência, junto com o movimento abolicionista, pressionaram pelo fim da escravidão. A Lei Áurea aboliu legalmente a escravidão em 1888, e a população liberta continuou enfrentando barreiras de acesso à terra, à educação e ao trabalho digno.",
  "estatistica-media-moda-mediana": "A média aritmética soma os valores e divide pelo total de observações. Na média ponderada, cada valor é multiplicado por seu peso antes de dividir pela soma dos pesos. Para a mediana, ordene os valores e encontre o centro, fazendo a média dos dois centrais quando o total for par. A moda é o valor mais frequente. Em 2, 3, 3 e 8, a média é 4 e a mediana e a moda são 3.",
  "estequiometria": "A estequiometria usa as proporções de uma reação para relacionar quantidades de reagentes e produtos. Escreva e balanceie a equação antes de montar uma regra de três. Em N₂ + 3 H₂ → 2 NH₃, 1 mol de nitrogênio reage com 3 mol de hidrogênio, então 4 mol de N₂ exigem 12 mol de H₂. Se a questão der massa, converta para mol usando a massa molar.",
  "etica-e-filosofia-politica": "Para Aristóteles, a felicidade (eudaimonia) envolve viver e agir de forma virtuosa, cultivando bons hábitos. Na política, ele classifica os governos pelo número de governantes e por quem se beneficia do poder. Governos orientados ao bem comum se distinguem daqueles voltados ao interesse particular dos governantes.",
  "figuras-linguagem": "As figuras de linguagem criam efeitos de sentido e expressão. Na metonímia “comeu o prato todo”, prato representa o alimento. Em “perfume doce”, a sinestesia reúne olfato e paladar. Na elipse, omite-se um termo que continua compreensível pelo contexto, como o sujeito em “Cheguei cedo”.",
  "funcoes": "Uma função associa cada entrada a uma única saída. A função afim f(x) = ax + b tem gráfico em reta e taxa de variação constante. A quadrática gera uma parábola, e a exponencial tem a variável no expoente, como f(x) = 2ˣ. As formas da expressão e do gráfico ajudam a identificar cada modelo e interpretar seu crescimento.",
  "generos-textuais": "Gêneros textuais são formatos que circulam em situações reais, como conto, tira, reportagem e artigo de opinião. Um mesmo gênero pode combinar formas de organização do texto. O conto tende a narrar acontecimentos, enquanto o artigo de opinião defende uma ideia com argumentos. Observe a finalidade, o público e a estrutura para reconhecer o gênero.",
  "genetica": "A genética estuda a transmissão das características hereditárias. O DNA carrega informações organizadas em genes e cromossomos, e alelos são versões de um gene. Gametas têm metade do número de cromossomos e se unem para formar o zigoto. A primeira lei de Mendel explica que os dois alelos de um par se separam na formação dos gametas.",
  "geometria": "A geometria plana estuda medidas como área e diagonais. A espacial estuda sólidos e grandezas como o volume. O teorema de Pitágoras permite achar uma diagonal quando ela é hipotenusa de um triângulo retângulo. Para calcular o volume de um prisma ou cilindro, multiplique a área da base pela altura e expresse o resultado em unidades cúbicas.",
  "gramatica-analise-morfologica": "A análise morfológica identifica a classe da palavra de acordo com seu uso. O substantivo nomeia, o artigo determina e o adjetivo caracteriza. Verbos indicam ação, estado ou fenômeno, e advérbios podem indicar circunstâncias. Em “Maria correu muito ontem”, “correu” é verbo e “muito” e “ontem” são advérbios. Pronomes, numerais, preposições, conjunções e interjeições completam as dez classes.",
  "ingles-generos-textuais": "Identifique o gênero em inglês observando objetivo, público e elementos visuais. Um aviso costuma ser breve e orientar uma ação, uma notícia informa sobre um fato e um anúncio tenta persuadir. Títulos, imagens, verbos no imperativo e a organização do texto dão pistas de leitura mesmo quando há palavras desconhecidas.",
  "ingles-interpretacao": "Para interpretar um texto em inglês, comece pelo título, pelo assunto e pelas palavras que se repetem. Faça uma leitura rápida para captar a ideia geral e volte a trechos específicos para procurar dados como nomes, datas e números. Use o contexto para inferir palavras desconhecidas e confira qual alternativa realmente se apoia no texto.",
  "ingles-pronomes": "Os subject pronouns ocupam a posição de sujeito, como “she” em “She studies”. Os object pronouns aparecem como complemento, como “her” em “I called her” ou “I spoke to her”. Compare os pares I/me, he/him, she/her, we/us e they/them. You e it mantêm a mesma forma nas duas posições.",
  "ingles-tempos-verbais": "Os tempos verbais em inglês localizam ações no presente, no passado e no futuro e mostram como elas se desenrolam. Simple é comum para fatos e hábitos, Continuous destaca a ação em andamento e Perfect liga um fato a outro momento. Em “She had been studying before I arrived”, o Past Perfect Continuous destaca a duração da atividade anterior à chegada.",
  "ingles-vocabulario-conjuncoes": "Conjunções ligam ideias e ajudam a entender a relação entre elas. And acrescenta, but contrasta, because ou since podem indicar motivo, e so introduz consequência. Em “Since you’re not interested, I’ll go alone”, since apresenta a razão de a pessoa ir sozinha. O contexto ajuda a distinguir esse uso de um since temporal.",
  "interpretacao-texto": "Interprete o texto pelo tema, pela ideia principal e pela intenção de quem escreveu. Informações explícitas estão na superfície do texto, enquanto as inferências precisam de pistas. A leitura crítica verifica se argumentos e evidências sustentam a conclusão. Dizer que todo abacate é verde, por exemplo, não permite concluir que tudo que é verde seja abacate.",
  "karl-marx": "Marx analisa o capitalismo pelas relações entre a burguesia, que controla os meios de produção, e o proletariado, que vende sua força de trabalho. A mais-valia é o valor produzido pelo trabalhador além do valor da sua força de trabalho. A divisão e a fragmentação do trabalho ajudam a entender a alienação, enquanto a organização dos trabalhadores se relaciona à consciência de classe.",
  "leis-de-newton": "A primeira lei diz que, com força resultante nula, um corpo conserva seu estado de repouso ou movimento retilíneo uniforme. Pela segunda lei, a força resultante é massa vezes aceleração. A terceira descreve forças de mesma intensidade e sentidos opostos que atuam em corpos diferentes, como quando a mão empurra a parede e a parede empurra a mão.",
  "literatura": "A literatura usa a linguagem com intenção artística e pode circular oralmente ou por escrito. Para interpretar uma obra, observe o modo como ela constrói sentidos e o contexto em que foi produzida. A Semana de Arte Moderna de 1922 é um marco do Modernismo brasileiro e ajuda a entender a renovação da linguagem e das escolhas estéticas do período.",
  "matematica-basica": "A aula trabalha operações fundamentais, incluindo multiplicação e divisão, que servem de base para temas como proporção, escala e porcentagem. Em cálculos com decimais, acompanhe as casas e verifique se o resultado faz sentido. Por exemplo, 12 ÷ 0,4 equivale a 120 ÷ 4, que dá 30. A estimativa ajuda a conferir a ordem de grandeza.",
  "proclamacao-da-republica": "A Proclamação da República, em 15 de novembro de 1889, pôs fim à monarquia de D. Pedro II. O movimento envolveu militares liderados por Deodoro da Fonseca e ocorreu num contexto de desgaste do governo imperial e avanço das ideias republicanas. A chefia de Estado deixou de ser hereditária e passou a ser exercida por um presidente.",
  "propagacao-de-calor": "Calor é energia transferida por diferença de temperatura. Na condução, essa energia se propaga pelo material, como numa colher de metal mergulhada em café. Na convecção, o movimento de líquidos ou gases transporta energia. Na irradiação, a transferência ocorre por ondas eletromagnéticas, como na energia do Sol que chega à Terra.",
  "socrates-platao-aristoteles": "O vídeo se concentra em Sócrates. Em Atenas, ele usava o diálogo e as perguntas para investigar ideias que as pessoas tratavam como certezas. O reconhecimento da própria ignorância abre espaço para examinar essas ideias. O julgamento e a condenação de Sócrates ajudam a situar sua trajetória, conhecida em grande parte por relatos como os de Platão.",
  "trigonometria": "No triângulo retângulo, seno é o cateto oposto dividido pela hipotenusa. Cosseno usa o cateto adjacente sobre a hipotenusa, e tangente usa o oposto sobre o adjacente. Os catetos dependem do ângulo escolhido. Se a distância horizontal até uma torre é 50 m e o ângulo de elevação é 30°, a altura em relação ao observador é 50 × tan 30°.",
  "urbanizacao": "A urbanização ocorre quando a parcela da população que vive em cidades aumenta. Industrialização e êxodo rural ajudaram a acelerar esse processo no Brasil. Quando a expansão urbana supera a oferta de habitação, transporte e saneamento, surgem desafios como segregação socioespacial, deslocamentos longos e ocupação de áreas de risco."
};
function lessonSummary(slug){
 const summary = lessonSummaries[slug];
 return `<section class="lesson-summary"><h3>Resumo do conteúdo</h3><p>${esc(summary)}</p></section>`;
}
function studyLesson({slug, title, hasVideo = true, hasMap = true, mapTitle = title}){
 const video = `study-media/${slug}.mp4`;
 const map = `study-media/${slug}-mapa-mental.jpeg`;
 const dialog = `${slug}-dialog`;
 return `<section aria-labelledby="${slug}-title">
   <h2 id="${slug}-title">${title}</h2>
   ${hasVideo ? `<div class="video-development" role="status">
  <strong>Videoaula em desenvolvimento</strong>
  <p>Em breve, este conteúdo contará com uma videoaula. Enquanto isso, continue seus estudos utilizando o resumo e o mapa mental disponíveis abaixo.</p>
</div>
   ${lessonSummary(slug)}` : ''}
   ${hasMap ? `<div class="learn-heading"><h3>Mapa mental</h3>
     <button class="outline-button" type="button" data-study-map-target="${dialog}" aria-controls="${dialog}" aria-haspopup="dialog">Ampliar mapa mental</button>
   </div>
   <a href="${map}" data-study-map-target="${dialog}" aria-label="Ampliar mapa mental: ${mapTitle}">
     <img class="grammar-map" src="${map}" alt="Mapa mental: ${mapTitle}" loading="lazy">
   </a>
   <dialog class="grammar-map-dialog" id="${dialog}" aria-labelledby="${dialog}-title">
     <div class="grammar-dialog-heading"><h2 id="${dialog}-title">${mapTitle}</h2>
       <button class="outline-button" type="button" data-close-study-map="${dialog}" autofocus>Fechar ×</button>
     </div>
     <div class="grammar-map-scroll"><img src="${map}" alt="Mapa mental: ${mapTitle}" loading="lazy"></div>
     <a class="text-link" href="${map}" target="_blank" rel="noopener">Abrir imagem em tamanho original →</a>
   </dialog>` : ''}
 </section>`;
}
const studyLessons = {
 'topico-historia-0': [
   {slug:'brasil-colonial', title:'Brasil Colonial'},
   {slug:'escravidao-e-abolicao', title:'Escravidão e abolição'}
 ],
 'topico-historia-1': [{slug:'brasil-imperio', title:'Brasil Império'}],
 'topico-historia-2': [{slug:'proclamacao-da-republica', title:'Proclamação da República'}],
 'topico-historia-3': [{slug:'era-vargas', title:'Era Vargas'}],
 'topico-historia-4': [{slug:'ditadura-militar', title:'Ditadura Militar no Brasil'}],
 'topico-geografia-0': [{slug:'urbanizacao', title:'Urbanização'}],
 'topico-geografia-1': [
   {slug:'biomas-brasileiros', title:'Biomas brasileiros'},
   {slug:'climas-do-brasil', title:'Seis tipos de clima no Brasil', hasVideo:false}
 ],
 'topico-geografia-2': [{slug:'cartografia', title:'Cartografia'}],
 'topico-filosofia-0': [{slug:'etica-e-filosofia-politica', title:'Ética e filosofia política em Aristóteles', hasMap:false}],
 'topico-filosofia-1': [{slug:'socrates-platao-aristoteles', title:'Sócrates, Platão e Aristóteles', mapTitle:'Aristóteles'}],
 'topico-filosofia-2': [{slug:'contratualismo', title:'Contratualismo'}],
 'topico-sociologia-0': [{slug:'desigualdade-social', title:'Desigualdade social'}],
 'topico-sociologia-3': [
   {slug:'karl-marx', title:'Karl Marx'},
   {slug:'emile-durkheim', title:'Émile Durkheim'}
 ],
 'topico-biologia-0': [{slug:'ecologia', title:'Ecologia'}],
 'topico-biologia-1': [{slug:'cadeias-e-teias-alimentares', title:'Cadeias e teias alimentares'}],
 'topico-biologia-2': [{slug:'genetica', title:'Genética'}],
 'topico-quimica-0': [{slug:'concentracao-das-solucoes', title:'Concentração das soluções'}],
 'topico-quimica-1': [{slug:'estequiometria', title:'Estequiometria'}],
 'topico-fisica-0': [{slug:'eletrizacao', title:'Eletrização e carga elétrica'}],
 'topico-fisica-1': [{slug:'leis-de-newton', title:'Leis de Newton'}],
 'topico-fisica-2': [{slug:'propagacao-de-calor', title:'Propagação de calor'}]
};
function learningPage(route){
 if(route==='redacao'||route.startsWith('redacao-'))return essayPage(route);
 let body='';
 if(route==='aulas')body=learningHero('Estude com resumos<br><em>claros e completos</em>','Conteúdos organizados por matéria, do básico ao avançado.','book','blue','Resumos completos')+`<div class="learn-heading"><h2>Escolha uma disciplina</h2><input class="filter-input" id="topic-filter" placeholder="Buscar matéria…" aria-label="Buscar matéria"></div><div class="area-cards">${Object.entries(curriculum).map(([key,a])=>`<a class="topic-row" data-filter="${esc([a.title,...a.topics.flatMap(t=>[t[0]])].join(' '))}" href="#area-${key}"><span class="topic-icon ${a.tone}">${subjectIcon(a.icon)}</span><div><h3>${a.title}</h3><p>${a.description}</p></div><span class="topic-arrow">→</span></a>`).join('')}</div><p id="filter-status" role="status"></p>`;
 else if(route.startsWith('area-')){const key=route.slice(5);body=getStudyArea(key)?areaList(key):'<h1>Área não encontrada</h1>';}
 else if(route.startsWith('disciplina-')){const key=legacyDisciplineKeys[Number(route.split('-')[1])];body=key?areaList(key):'<h1>Disciplina não encontrada</h1>';}
 else if(route==='topico-portugues-0'){
  body=learningHero('Gramática','Análise morfológica e classes de palavras.','book','violet')+
   `<article class="panel grammar-lesson">
     <a class="text-link" href="#area-portugues">← Voltar para Língua Portuguesa</a>
     <h2>Videoaula de análise morfológica</h2>
     <p>Enquanto a videoaula está em desenvolvimento, revise as classes de palavras com o mapa mental.</p>
     <div class="video-development" role="status">
  <strong>Videoaula em desenvolvimento</strong>
  <p>Em breve, este conteúdo contará com uma videoaula. Enquanto isso, continue seus estudos utilizando o resumo e o mapa mental disponíveis abaixo.</p>
</div>
     ${lessonSummary('gramatica-analise-morfologica')}
     <section aria-labelledby="grammar-map-title">
       <div class="learn-heading"><h2 id="grammar-map-title">Mapa mental de análise morfológica</h2>
       <button class="outline-button" type="button" id="open-grammar-map">Ampliar mapa mental</button></div>
       <a href="study-media/gramatica-mapa-mental.jpeg" target="_blank" rel="noopener" aria-label="Abrir mapa mental em tamanho original">
         <img class="grammar-map" src="study-media/gramatica-mapa-mental.jpeg" alt="Mapa mental de análise morfológica com substantivo, artigo, adjetivo, numeral, verbo, advérbio, interjeição, pronome, preposição e conjunção." loading="lazy">
       </a>
     </section>
     <button class="primary" id="save-topic" data-topic="topico-portugues-0">Salvar tópico</button>
     <p id="learning-status" role="status"></p>
     <dialog class="grammar-map-dialog" id="grammar-map-dialog" aria-labelledby="grammar-dialog-title">
       <div class="grammar-dialog-heading"><h2 id="grammar-dialog-title">Mapa mental de análise morfológica</h2>
       <button class="outline-button" type="button" id="close-grammar-map" autofocus>Fechar ×</button></div>
       <div class="grammar-map-scroll"><img src="study-media/gramatica-mapa-mental.jpeg" alt="Mapa mental ampliado das dez classes de palavras."></div>
       <a class="text-link" href="study-media/gramatica-mapa-mental.jpeg" target="_blank" rel="noopener">Abrir imagem em tamanho original →</a>
     </dialog>
   </article>`;
 }
 else if(route==='topico-portugues-1'){
  body=learningHero('Interpretação de texto','Compreenda as ideias, o contexto e os sentidos do texto.','book','violet')+
   `<article class="panel grammar-lesson">
     <a class="text-link" href="#area-portugues">← Voltar para Língua Portuguesa</a>
     <h2>Videoaula de interpretação de texto</h2>
     <p>Enquanto a videoaula está em desenvolvimento, revise as estratégias de interpretação com o mapa mental.</p>
     <div class="video-development" role="status">
  <strong>Videoaula em desenvolvimento</strong>
  <p>Em breve, este conteúdo contará com uma videoaula. Enquanto isso, continue seus estudos utilizando o resumo e o mapa mental disponíveis abaixo.</p>
</div>
     ${lessonSummary('interpretacao-texto')}
     <section aria-labelledby="grammar-map-title">
       <div class="learn-heading"><h2 id="grammar-map-title">Mapa mental de interpretação de texto</h2>
       <button class="outline-button" type="button" id="open-grammar-map">Ampliar mapa mental</button></div>
       <a href="study-media/interpretacao-mapa-mental.jpeg" target="_blank" rel="noopener" aria-label="Abrir mapa mental em tamanho original">
         <img class="grammar-map" src="study-media/interpretacao-mapa-mental.jpeg" alt="Mapa mental de interpretação de texto com substantivo, artigo, adjetivo, numeral, verbo, advérbio, interjeição, pronome, preposição e conjunção." loading="lazy">
       </a>
     </section>
     <button class="primary" id="save-topic" data-topic="topico-portugues-1">Salvar tópico</button>
     <p id="learning-status" role="status"></p>
     <dialog class="grammar-map-dialog" id="grammar-map-dialog" aria-labelledby="grammar-dialog-title">
       <div class="grammar-dialog-heading"><h2 id="grammar-dialog-title">Mapa mental de interpretação de texto</h2>
       <button class="outline-button" type="button" id="close-grammar-map" autofocus>Fechar ×</button></div>
       <div class="grammar-map-scroll"><img src="study-media/interpretacao-mapa-mental.jpeg" alt="Mapa mental ampliado de interpretação de textos."></div>
       <a class="text-link" href="study-media/interpretacao-mapa-mental.jpeg" target="_blank" rel="noopener">Abrir imagem em tamanho original →</a>
     </dialog>
   </article>`;
 }
 else if(route==='topico-portugues-2'){
  body=learningHero('Gêneros textuais','Características, estrutura e finalidade dos principais gêneros textuais.','book','violet')+
   `<article class="panel grammar-lesson">
     <a class="text-link" href="#area-portugues">← Voltar para Língua Portuguesa</a>
     <h2>Videoaula de gêneros textuais</h2>
     <p>Enquanto a videoaula está em desenvolvimento, revise os gêneros textuais com o mapa mental.</p>
     <div class="video-development" role="status">
  <strong>Videoaula em desenvolvimento</strong>
  <p>Em breve, este conteúdo contará com uma videoaula. Enquanto isso, continue seus estudos utilizando o resumo e o mapa mental disponíveis abaixo.</p>
</div>
     ${lessonSummary('generos-textuais')}
     <section aria-labelledby="grammar-map-title">
       <div class="learn-heading"><h2 id="grammar-map-title">Mapa mental de gêneros textuais</h2>
       <button class="outline-button" type="button" id="open-grammar-map">Ampliar mapa mental</button></div>
       <a href="study-media/generos-textuais-mapa-mental.jpeg" target="_blank" rel="noopener" data-open-study-map aria-label="Ampliar mapa mental">
         <img class="grammar-map" src="study-media/generos-textuais-mapa-mental.jpeg" alt="Mapa mental de gêneros textuais com texto, narrativa, descrição, dissertação, injunção e finalidade comunicativa." loading="lazy">
       </a>
     </section>
     <button class="primary" id="save-topic" data-topic="topico-portugues-2">Salvar tópico</button>
     <p id="learning-status" role="status"></p>
     <dialog class="grammar-map-dialog" id="grammar-map-dialog" aria-labelledby="grammar-dialog-title">
       <div class="grammar-dialog-heading"><h2 id="grammar-dialog-title">Mapa mental de gêneros textuais</h2>
       <button class="outline-button" type="button" id="close-grammar-map" autofocus>Fechar ×</button></div>
       <div class="grammar-map-scroll"><img src="study-media/generos-textuais-mapa-mental.jpeg" alt="Mapa mental ampliado de gêneros textuais."></div>
       <a class="text-link" href="study-media/generos-textuais-mapa-mental.jpeg" target="_blank" rel="noopener">Abrir imagem em tamanho original →</a>
     </dialog>
   </article>`;
 }
 else if(route==='topico-portugues-3'){
  body=learningHero('Literatura','Arte da palavra, origens e movimentos da literatura brasileira.','book','violet')+
   `<article class="panel grammar-lesson">
     <a class="text-link" href="#area-portugues">← Voltar para Língua Portuguesa</a>
     <h2>Videoaula de literatura</h2>
     <p>Enquanto a videoaula está em desenvolvimento, revise os conceitos de literatura com o mapa mental.</p>
     <div class="video-development" role="status">
  <strong>Videoaula em desenvolvimento</strong>
  <p>Em breve, este conteúdo contará com uma videoaula. Enquanto isso, continue seus estudos utilizando o resumo e o mapa mental disponíveis abaixo.</p>
</div>
     ${lessonSummary('literatura')}
     <section aria-labelledby="grammar-map-title">
       <div class="learn-heading"><h2 id="grammar-map-title">Mapa mental de literatura</h2>
       <button class="outline-button" type="button" id="open-grammar-map">Ampliar mapa mental</button></div>
       <a href="study-media/literatura-mapa-mental.jpeg" target="_blank" rel="noopener" data-open-study-map aria-label="Ampliar mapa mental">
         <img class="grammar-map" src="study-media/literatura-mapa-mental.jpeg" alt="Mapa mental de literatura com intencionalidade, tradição oral, literatura de informação, literatura colonial, Arcadismo, século XIX e Pré-Modernismo." loading="lazy">
       </a>
     </section>
     <button class="primary" id="save-topic" data-topic="topico-portugues-3">Salvar tópico</button>
     <p id="learning-status" role="status"></p>
     <dialog class="grammar-map-dialog" id="grammar-map-dialog" aria-labelledby="grammar-dialog-title">
       <div class="grammar-dialog-heading"><h2 id="grammar-dialog-title">Mapa mental de literatura</h2>
       <button class="outline-button" type="button" id="close-grammar-map" autofocus>Fechar ×</button></div>
       <div class="grammar-map-scroll"><img src="study-media/literatura-mapa-mental.jpeg" alt="Mapa mental ampliado de literatura."></div>
       <a class="text-link" href="study-media/literatura-mapa-mental.jpeg" target="_blank" rel="noopener">Abrir imagem em tamanho original →</a>
     </dialog>
   </article>`;
 }
 else if(route==='topico-portugues-4'){
  body=learningHero('Figuras de linguagem','Recursos expressivos, exemplos e efeitos de sentido.','book','violet')+
   `<article class="panel grammar-lesson">
     <a class="text-link" href="#area-portugues">← Voltar para Língua Portuguesa</a>
     <h2>Videoaula de figuras de linguagem</h2>
     <p>Enquanto a videoaula está em desenvolvimento, revise os figuras de linguagem com o mapa mental.</p>
     <div class="video-development" role="status">
  <strong>Videoaula em desenvolvimento</strong>
  <p>Em breve, este conteúdo contará com uma videoaula. Enquanto isso, continue seus estudos utilizando o resumo e o mapa mental disponíveis abaixo.</p>
</div>
     ${lessonSummary('figuras-linguagem')}
     <section aria-labelledby="grammar-map-title">
       <div class="learn-heading"><h2 id="grammar-map-title">Mapa mental de figuras de linguagem</h2>
       <button class="outline-button" type="button" id="open-grammar-map">Ampliar mapa mental</button></div>
       <a href="study-media/figuras-linguagem-mapa-mental.jpeg" target="_blank" rel="noopener" data-open-study-map aria-label="Ampliar mapa mental">
         <img class="grammar-map" src="study-media/figuras-linguagem-mapa-mental.jpeg" alt="Mapa mental de figuras de linguagem: figuras de sentido, pensamento, som e sintaxe, com conceitos e exemplos." loading="lazy">
       </a>
     </section>
     <button class="primary" id="save-topic" data-topic="topico-portugues-4">Salvar tópico</button>
     <p id="learning-status" role="status"></p>
     <dialog class="grammar-map-dialog" id="grammar-map-dialog" aria-labelledby="grammar-dialog-title">
       <div class="grammar-dialog-heading"><h2 id="grammar-dialog-title">Mapa mental de figuras de linguagem</h2>
       <button class="outline-button" type="button" id="close-grammar-map" autofocus>Fechar ×</button></div>
       <div class="grammar-map-scroll"><img src="study-media/figuras-linguagem-mapa-mental.jpeg" alt="Mapa mental ampliado de figuras de linguagem."></div>
       <a class="text-link" href="study-media/figuras-linguagem-mapa-mental.jpeg" target="_blank" rel="noopener">Abrir imagem em tamanho original →</a>
     </dialog>
   </article>`;
 }
 else if(route==='topico-portugues-5'){
  body=learningHero('Coesão e coerência','Conexão entre palavras e frases e sentido lógico das ideias.','book','violet')+
   `<article class="panel grammar-lesson">
     <a class="text-link" href="#area-portugues">← Voltar para Língua Portuguesa</a>
     <h2>Videoaula de coesão e coerência</h2>
     <p>Enquanto a videoaula está em desenvolvimento, revise os coesão e coerência com o mapa mental.</p>
     <div class="video-development" role="status">
  <strong>Videoaula em desenvolvimento</strong>
  <p>Em breve, este conteúdo contará com uma videoaula. Enquanto isso, continue seus estudos utilizando o resumo e o mapa mental disponíveis abaixo.</p>
</div>
     ${lessonSummary('coesao-coerencia')}
     <section aria-labelledby="grammar-map-title">
       <div class="learn-heading"><h2 id="grammar-map-title">Mapa mental de coesão e coerência</h2>
       <button class="outline-button" type="button" id="open-grammar-map">Ampliar mapa mental</button></div>
       <a href="study-media/coesao-coerencia-mapa-mental.jpeg" target="_blank" rel="noopener" data-open-study-map aria-label="Ampliar mapa mental">
         <img class="grammar-map" src="study-media/coesao-coerencia-mapa-mental.jpeg" alt="Mapa mental de coesão e coerência: estrutura do texto, recursos de coesão, lógica das ideias, diferenças e exemplos." loading="lazy">
       </a>
     </section>
     <button class="primary" id="save-topic" data-topic="topico-portugues-5">Salvar tópico</button>
     <p id="learning-status" role="status"></p>
     <dialog class="grammar-map-dialog" id="grammar-map-dialog" aria-labelledby="grammar-dialog-title">
       <div class="grammar-dialog-heading"><h2 id="grammar-dialog-title">Mapa mental de coesão e coerência</h2>
       <button class="outline-button" type="button" id="close-grammar-map" autofocus>Fechar ×</button></div>
       <div class="grammar-map-scroll"><img src="study-media/coesao-coerencia-mapa-mental.jpeg" alt="Mapa mental ampliado de coesão e coerência."></div>
       <a class="text-link" href="study-media/coesao-coerencia-mapa-mental.jpeg" target="_blank" rel="noopener">Abrir imagem em tamanho original →</a>
     </dialog>
   </article>`;
 }
 else if(route==='topico-matematica-0'){
  body=learningHero('Matemática básica','Operações, arredondamento e fundamentos para resolver problemas.','math','blue')+
   `<article class="panel grammar-lesson">
     <a class="text-link" href="#area-matematica">← Voltar para Matemática</a>
     <h2>Videoaula de matemática básica</h2>
     <p>Enquanto a videoaula está em desenvolvimento, revise o conteúdo com o mapa mental.</p>
     <div class="video-development" role="status">
  <strong>Videoaula em desenvolvimento</strong>
  <p>Em breve, este conteúdo contará com uma videoaula. Enquanto isso, continue seus estudos utilizando o resumo e o mapa mental disponíveis abaixo.</p>
</div>
     ${lessonSummary('matematica-basica')}
     <section aria-labelledby="grammar-map-title">
       <div class="learn-heading"><h2 id="grammar-map-title">Mapa mental de matemática básica</h2>
       <button class="outline-button" type="button" id="open-grammar-map">Ampliar mapa mental</button></div>
       <a href="study-media/matematica-basica-mapa-mental.jpeg" target="_blank" rel="noopener" data-open-study-map aria-label="Ampliar mapa mental">
         <img class="grammar-map" src="study-media/matematica-basica-mapa-mental.jpeg" alt="Mapa mental de matemática básica com multiplicação, divisão, arredondamento, unidades de medida, razão, proporção, escala e porcentagem." loading="lazy">
       </a>
     </section>
     <button class="primary" id="save-topic" data-topic="topico-matematica-0">Salvar tópico</button>
     <p id="learning-status" role="status"></p>
     <dialog class="grammar-map-dialog" id="grammar-map-dialog" aria-labelledby="grammar-dialog-title">
       <div class="grammar-dialog-heading"><h2 id="grammar-dialog-title">Mapa mental de matemática básica</h2>
       <button class="outline-button" type="button" id="close-grammar-map" autofocus>Fechar ×</button></div>
       <div class="grammar-map-scroll"><img src="study-media/matematica-basica-mapa-mental.jpeg" alt="Mapa mental ampliado de matemática básica."></div>
       <a class="text-link" href="study-media/matematica-basica-mapa-mental.jpeg" target="_blank" rel="noopener">Abrir imagem em tamanho original →</a>
     </dialog>
   </article>`;
 }
 else if(route==='topico-matematica-1'){
  body=learningHero('Funções','Domínio, contradomínio, imagem e principais tipos de função.','math','blue')+
   `<article class="panel grammar-lesson">
     <a class="text-link" href="#area-matematica">← Voltar para Matemática</a>
     <h2>Videoaula de funções</h2>
     <p>Enquanto a videoaula está em desenvolvimento, revise o conteúdo com o mapa mental.</p>
     <div class="video-development" role="status">
  <strong>Videoaula em desenvolvimento</strong>
  <p>Em breve, este conteúdo contará com uma videoaula. Enquanto isso, continue seus estudos utilizando o resumo e o mapa mental disponíveis abaixo.</p>
</div>
     ${lessonSummary('funcoes')}
     <section aria-labelledby="grammar-map-title">
       <div class="learn-heading"><h2 id="grammar-map-title">Mapa mental de funções</h2>
       <button class="outline-button" type="button" id="open-grammar-map">Ampliar mapa mental</button></div>
       <a href="study-media/funcoes-mapa-mental.jpeg" target="_blank" rel="noopener" data-open-study-map aria-label="Ampliar mapa mental">
         <img class="grammar-map" src="study-media/funcoes-mapa-mental.jpeg" alt="Mapa mental de funções matemáticas com domínio, contradomínio, imagem, funções injetivas, sobrejetivas, bijetivas, afim, quadrática, exponencial, logarítmica e trigonométricas." loading="lazy">
       </a>
     </section>
     <button class="primary" id="save-topic" data-topic="topico-matematica-1">Salvar tópico</button>
     <p id="learning-status" role="status"></p>
     <dialog class="grammar-map-dialog" id="grammar-map-dialog" aria-labelledby="grammar-dialog-title">
       <div class="grammar-dialog-heading"><h2 id="grammar-dialog-title">Mapa mental de funções</h2>
       <button class="outline-button" type="button" id="close-grammar-map" autofocus>Fechar ×</button></div>
       <div class="grammar-map-scroll"><img src="study-media/funcoes-mapa-mental.jpeg" alt="Mapa mental ampliado de funções."></div>
       <a class="text-link" href="study-media/funcoes-mapa-mental.jpeg" target="_blank" rel="noopener">Abrir imagem em tamanho original →</a>
     </dialog>
   </article>`;
 }
 else if(route==='topico-matematica-2'){
  body=learningHero('Geometria','Geometria plana e espacial: áreas, diagonais e volumes.','math','blue')+
   `<article class="panel grammar-lesson">
     <a class="text-link" href="#area-matematica">← Voltar para Matemática</a>
     <h2>Videoaula de geometria</h2>
     <p>Enquanto a videoaula está em desenvolvimento, revise o conteúdo com o mapa mental.</p>
     <div class="video-development" role="status">
  <strong>Videoaula em desenvolvimento</strong>
  <p>Em breve, este conteúdo contará com uma videoaula. Enquanto isso, continue seus estudos utilizando o resumo e o mapa mental disponíveis abaixo.</p>
</div>
     ${lessonSummary('geometria')}
     <section aria-labelledby="grammar-map-title">
       <div class="learn-heading"><h2 id="grammar-map-title">Mapa mental de geometria</h2>
       <button class="outline-button" type="button" id="open-grammar-map">Ampliar mapa mental</button></div>
       <a href="study-media/geometria-mapa-mental.jpeg" target="_blank" rel="noopener" data-open-study-map aria-label="Ampliar mapa mental">
         <img class="grammar-map" src="study-media/geometria-mapa-mental.jpeg" alt="Mapa mental de geometria com áreas de figuras planas, diagonais, prismas, cilindro, cone, pirâmide e esfera." loading="lazy">
       </a>
     </section>
     <button class="primary" id="save-topic" data-topic="topico-matematica-2">Salvar tópico</button>
     <p id="learning-status" role="status"></p>
     <dialog class="grammar-map-dialog" id="grammar-map-dialog" aria-labelledby="grammar-dialog-title">
       <div class="grammar-dialog-heading"><h2 id="grammar-dialog-title">Mapa mental de geometria</h2>
       <button class="outline-button" type="button" id="close-grammar-map" autofocus>Fechar ×</button></div>
       <div class="grammar-map-scroll"><img src="study-media/geometria-mapa-mental.jpeg" alt="Mapa mental ampliado de geometria."></div>
       <a class="text-link" href="study-media/geometria-mapa-mental.jpeg" target="_blank" rel="noopener">Abrir imagem em tamanho original →</a>
     </dialog>
   </article>`;
 }
 else if(route==='topico-matematica-3'){
  body=learningHero('Trigonometria','Seno, cosseno, tangente e relações no triângulo retângulo.','math','blue')+
   `<article class="panel grammar-lesson">
     <a class="text-link" href="#area-matematica">← Voltar para Matemática</a>
     <h2>Videoaula de trigonometria</h2>
     <p>Enquanto a videoaula está em desenvolvimento, revise o conteúdo com o mapa mental.</p>
     <div class="video-development" role="status">
  <strong>Videoaula em desenvolvimento</strong>
  <p>Em breve, este conteúdo contará com uma videoaula. Enquanto isso, continue seus estudos utilizando o resumo e o mapa mental disponíveis abaixo.</p>
</div>
     ${lessonSummary('trigonometria')}
     <section aria-labelledby="grammar-map-title">
       <div class="learn-heading"><h2 id="grammar-map-title">Mapa mental de trigonometria</h2>
       <button class="outline-button" type="button" id="open-grammar-map">Ampliar mapa mental</button></div>
       <a href="study-media/trigonometria-mapa-mental.jpeg" target="_blank" rel="noopener" data-open-study-map aria-label="Ampliar mapa mental">
         <img class="grammar-map" src="study-media/trigonometria-mapa-mental.jpeg" alt="Mapa mental de trigonometria no triângulo retângulo com hipotenusa, catetos, seno, cosseno, tangente, ângulos notáveis e exercícios resolvidos." loading="lazy">
       </a>
     </section>
     <button class="primary" id="save-topic" data-topic="topico-matematica-3">Salvar tópico</button>
     <p id="learning-status" role="status"></p>
     <dialog class="grammar-map-dialog" id="grammar-map-dialog" aria-labelledby="grammar-dialog-title">
       <div class="grammar-dialog-heading"><h2 id="grammar-dialog-title">Mapa mental de trigonometria</h2>
       <button class="outline-button" type="button" id="close-grammar-map" autofocus>Fechar ×</button></div>
       <div class="grammar-map-scroll"><img src="study-media/trigonometria-mapa-mental.jpeg" alt="Mapa mental ampliado de trigonometria."></div>
       <a class="text-link" href="study-media/trigonometria-mapa-mental.jpeg" target="_blank" rel="noopener">Abrir imagem em tamanho original →</a>
     </dialog>
   </article>`;
 }
 else if(route==='topico-matematica-4'){
  body=learningHero('Estatística: média, moda e mediana','Organização de dados, média aritmética e ponderada, moda e mediana.','math','blue')+
   `<article class="panel grammar-lesson">
     <a class="text-link" href="#area-matematica">← Voltar para Matemática</a>
     <h2>Videoaula de média, moda e mediana</h2>
     <p>Enquanto a videoaula está em desenvolvimento, revise o conteúdo com o mapa mental.</p>
     <div class="video-development" role="status">
  <strong>Videoaula em desenvolvimento</strong>
  <p>Em breve, este conteúdo contará com uma videoaula. Enquanto isso, continue seus estudos utilizando o resumo e o mapa mental disponíveis abaixo.</p>
</div>
     ${lessonSummary('estatistica-media-moda-mediana')}
     <section aria-labelledby="grammar-map-title">
       <div class="learn-heading"><h2 id="grammar-map-title">Mapa mental de média, moda e mediana</h2>
       <button class="outline-button" type="button" id="open-grammar-map">Ampliar mapa mental</button></div>
       <a href="study-media/estatistica-media-moda-mediana-mapa-mental.jpeg" target="_blank" rel="noopener" data-open-study-map aria-label="Ampliar mapa mental">
         <img class="grammar-map" src="study-media/estatistica-media-moda-mediana-mapa-mental.jpeg" alt="Mapa mental de estatística com média, moda, mediana, quantidade par de elementos e tabela de frequência." loading="lazy">
       </a>
     </section>
     <button class="primary" id="save-topic" data-topic="topico-matematica-4">Salvar tópico</button>
     <p id="learning-status" role="status"></p>
     <dialog class="grammar-map-dialog" id="grammar-map-dialog" aria-labelledby="grammar-dialog-title">
       <div class="grammar-dialog-heading"><h2 id="grammar-dialog-title">Mapa mental de média, moda e mediana</h2>
       <button class="outline-button" type="button" id="close-grammar-map" autofocus>Fechar ×</button></div>
       <div class="grammar-map-scroll"><img src="study-media/estatistica-media-moda-mediana-mapa-mental.jpeg" alt="Mapa mental ampliado de média, moda e mediana."></div>
       <a class="text-link" href="study-media/estatistica-media-moda-mediana-mapa-mental.jpeg" target="_blank" rel="noopener">Abrir imagem em tamanho original →</a>
     </dialog>
   </article>`;
 }
 else if(route==='topico-ingles-0'){
  body=learningHero('Interpretação de texto','Leitura em inglês, compreensão do contexto e vocabulário de apoio.','language','pink')+
   `<article class="panel grammar-lesson">
     <a class="text-link" href="#area-ingles">← Voltar para Inglês</a>
     <h2>Videoaula de interpretação de texto</h2>
     <p>Enquanto a videoaula está em desenvolvimento, revise o conteúdo com o mapa mental.</p>
     <div class="video-development" role="status">
  <strong>Videoaula em desenvolvimento</strong>
  <p>Em breve, este conteúdo contará com uma videoaula. Enquanto isso, continue seus estudos utilizando o resumo e o mapa mental disponíveis abaixo.</p>
</div>
     ${lessonSummary('ingles-interpretacao')}
     <section aria-labelledby="grammar-map-title">
       <div class="learn-heading"><h2 id="grammar-map-title">100 palavras mais usadas em inglês</h2>
       <button class="outline-button" type="button" id="open-grammar-map">Ampliar mapa mental</button></div>
       <a href="study-media/ingles-interpretacao-mapa-mental.jpeg" target="_blank" rel="noopener" data-open-study-map aria-label="Ampliar mapa mental">
         <img class="grammar-map" src="study-media/ingles-interpretacao-mapa-mental.jpeg" alt="Mapa mental de vocabulário em inglês com palavras sobre pessoas, família, casa, lugares, ideias e cotidiano, traduções e exemplos de frases." loading="lazy">
       </a>
     </section>
     <button class="primary" id="save-topic" data-topic="topico-ingles-0">Salvar tópico</button>
     <p id="learning-status" role="status"></p>
     <dialog class="grammar-map-dialog" id="grammar-map-dialog" aria-labelledby="grammar-dialog-title">
       <div class="grammar-dialog-heading"><h2 id="grammar-dialog-title">100 palavras mais usadas em inglês</h2>
       <button class="outline-button" type="button" id="close-grammar-map" autofocus>Fechar ×</button></div>
       <div class="grammar-map-scroll"><img src="study-media/ingles-interpretacao-mapa-mental.jpeg" alt="Mapa mental ampliado: 100 palavras mais usadas em inglês."></div>
       <a class="text-link" href="study-media/ingles-interpretacao-mapa-mental.jpeg" target="_blank" rel="noopener">Abrir imagem em tamanho original →</a>
     </dialog>
   </article>`;
 }
 else if(route==='topico-ingles-2'){
  body=learningHero('Gêneros textuais','Finalidade, público-alvo e características dos gêneros textuais em inglês.','language','pink')+
   `<article class="panel grammar-lesson">
     <a class="text-link" href="#area-ingles">← Voltar para Inglês</a>
     <h2>Videoaula de gêneros textuais</h2>
     <p>Enquanto a videoaula está em desenvolvimento, revise o conteúdo com o mapa mental.</p>
     <div class="video-development" role="status">
  <strong>Videoaula em desenvolvimento</strong>
  <p>Em breve, este conteúdo contará com uma videoaula. Enquanto isso, continue seus estudos utilizando o resumo e o mapa mental disponíveis abaixo.</p>
</div>
     ${lessonSummary('ingles-generos-textuais')}
     <section aria-labelledby="grammar-map-title">
       <div class="learn-heading"><h2 id="grammar-map-title">Gêneros textuais em inglês</h2>
       <button class="outline-button" type="button" id="open-grammar-map">Ampliar mapa mental</button></div>
       <a href="study-media/ingles-generos-textuais-mapa-mental.jpeg" target="_blank" rel="noopener" data-open-study-map aria-label="Ampliar mapa mental">
         <img class="grammar-map" src="study-media/ingles-generos-textuais-mapa-mental.jpeg" alt="Gêneros textuais em inglês em inglês com notícia, anúncio, receita, e-mail, tirinha, placas e estratégias de leitura." loading="lazy">
       </a>
     </section>
     <button class="primary" id="save-topic" data-topic="topico-ingles-2">Salvar tópico</button>
     <p id="learning-status" role="status"></p>
     <dialog class="grammar-map-dialog" id="grammar-map-dialog" aria-labelledby="grammar-dialog-title">
       <div class="grammar-dialog-heading"><h2 id="grammar-dialog-title">Gêneros textuais em inglês</h2>
       <button class="outline-button" type="button" id="close-grammar-map" autofocus>Fechar ×</button></div>
       <div class="grammar-map-scroll"><img src="study-media/ingles-generos-textuais-mapa-mental.jpeg" alt="Mapa mental ampliado: Gêneros textuais em inglês."></div>
       <a class="text-link" href="study-media/ingles-generos-textuais-mapa-mental.jpeg" target="_blank" rel="noopener">Abrir imagem em tamanho original →</a>
     </dialog>
   </article>`;
 }
 else if(route==='topico-ingles-3'){
  body=learningHero('Gramática em contexto','Tempos verbais e pronomes para compreender e construir frases em inglês.','language','pink')+
   `<article class="panel grammar-lesson">
     <a class="text-link" href="#area-ingles">← Voltar para Inglês</a>
     <p>Enquanto as videoaulas estão em desenvolvimento, revise cada conteúdo com seu mapa mental.</p>
<section aria-labelledby="ingles-tempos-verbais-title">
     <h2 id="ingles-tempos-verbais-title">Tempos verbais em inglês</h2>
     <div class="video-development" role="status">
  <strong>Videoaula em desenvolvimento</strong>
  <p>Em breve, este conteúdo contará com uma videoaula. Enquanto isso, continue seus estudos utilizando o resumo e o mapa mental disponíveis abaixo.</p>
</div>
     ${lessonSummary('ingles-tempos-verbais')}
     <div class="learn-heading"><h3>Mapa mental: Tempos verbais em inglês</h3>
       <button class="outline-button" type="button" data-study-map-target="ingles-tempos-verbais-dialog" aria-controls="ingles-tempos-verbais-dialog" aria-haspopup="dialog">Ampliar mapa mental</button></div>
     <a href="study-media/ingles-tempos-verbais-mapa-mental.jpeg" data-study-map-target="ingles-tempos-verbais-dialog" aria-label="Ampliar mapa mental de tempos verbais em inglês">
       <img class="grammar-map" src="study-media/ingles-tempos-verbais-mapa-mental.jpeg" alt="Mapa mental de tempos verbais em inglês: Simple, Continuous, Perfect e Perfect Continuous no presente, passado e futuro." loading="lazy">
     </a>
     <dialog class="grammar-map-dialog" id="ingles-tempos-verbais-dialog" aria-labelledby="ingles-tempos-verbais-dialog-title">
       <div class="grammar-dialog-heading"><h2 id="ingles-tempos-verbais-dialog-title">Tempos verbais em inglês</h2>
       <button class="outline-button" type="button" data-close-study-map="ingles-tempos-verbais-dialog" autofocus>Fechar ×</button></div>
       <div class="grammar-map-scroll"><img src="study-media/ingles-tempos-verbais-mapa-mental.jpeg" alt="Mapa mental de tempos verbais em inglês: Simple, Continuous, Perfect e Perfect Continuous no presente, passado e futuro."></div>
       <a class="text-link" href="study-media/ingles-tempos-verbais-mapa-mental.jpeg" target="_blank" rel="noopener">Abrir imagem em tamanho original →</a>
     </dialog>
   </section>
<section aria-labelledby="ingles-pronomes-title">
     <h2 id="ingles-pronomes-title">Pronomes em inglês</h2>
     <div class="video-development" role="status">
  <strong>Videoaula em desenvolvimento</strong>
  <p>Em breve, este conteúdo contará com uma videoaula. Enquanto isso, continue seus estudos utilizando o resumo e o mapa mental disponíveis abaixo.</p>
</div>
     ${lessonSummary('ingles-pronomes')}
     <div class="learn-heading"><h3>Mapa mental: Pronomes em inglês</h3>
       <button class="outline-button" type="button" data-study-map-target="ingles-pronomes-dialog" aria-controls="ingles-pronomes-dialog" aria-haspopup="dialog">Ampliar mapa mental</button></div>
     <a href="study-media/ingles-pronomes-mapa-mental.jpeg" data-study-map-target="ingles-pronomes-dialog" aria-label="Ampliar mapa mental de pronomes em inglês">
       <img class="grammar-map" src="study-media/ingles-pronomes-mapa-mental.jpeg" alt="Mapa mental de pronomes em inglês com subject pronouns, object pronouns, correspondências e exemplos." loading="lazy">
     </a>
     <dialog class="grammar-map-dialog" id="ingles-pronomes-dialog" aria-labelledby="ingles-pronomes-dialog-title">
       <div class="grammar-dialog-heading"><h2 id="ingles-pronomes-dialog-title">Pronomes em inglês</h2>
       <button class="outline-button" type="button" data-close-study-map="ingles-pronomes-dialog" autofocus>Fechar ×</button></div>
       <div class="grammar-map-scroll"><img src="study-media/ingles-pronomes-mapa-mental.jpeg" alt="Mapa mental de pronomes em inglês com subject pronouns, object pronouns, correspondências e exemplos."></div>
       <a class="text-link" href="study-media/ingles-pronomes-mapa-mental.jpeg" target="_blank" rel="noopener">Abrir imagem em tamanho original →</a>
     </dialog>
   </section>
     <button class="primary" id="save-topic" data-topic="topico-ingles-3">Salvar tópico</button>
     <p id="learning-status" role="status"></p>
   </article>`;
 }
 else if(route==='topico-ingles-1'){
  body=learningHero('Vocabulário','Conjunções em inglês: palavras para conectar ideias e compreender textos.','language','pink')+
   `<article class="panel grammar-lesson">
     <a class="text-link" href="#area-ingles">← Voltar para Inglês</a>
     <h2>Videoaula de conjunções em inglês</h2>
     <p>Enquanto a videoaula está em desenvolvimento, revise o conteúdo com o mapa mental.</p>
     <div class="video-development" role="status">
  <strong>Videoaula em desenvolvimento</strong>
  <p>Em breve, este conteúdo contará com uma videoaula. Enquanto isso, continue seus estudos utilizando o resumo e o mapa mental disponíveis abaixo.</p>
</div>
     ${lessonSummary('ingles-vocabulario-conjuncoes')}
     <section aria-labelledby="grammar-map-title">
       <div class="learn-heading"><h2 id="grammar-map-title">Mapa mental de conjunções em inglês</h2>
       <button class="outline-button" type="button" id="open-grammar-map">Ampliar mapa mental</button></div>
       <a href="study-media/ingles-vocabulario-conjuncoes-mapa-mental.jpeg" target="_blank" rel="noopener" data-open-study-map aria-label="Ampliar mapa mental">
         <img class="grammar-map" src="study-media/ingles-vocabulario-conjuncoes-mapa-mental.jpeg" alt="Mapa mental de conjunções em inglês com adição, contraste, causa, consequência, condição e tempo: and, but, yet, because, so, if, since e until." loading="lazy">
       </a>
     </section>
     <button class="primary" id="save-topic" data-topic="topico-ingles-1">Salvar tópico</button>
     <p id="learning-status" role="status"></p>
     <dialog class="grammar-map-dialog" id="grammar-map-dialog" aria-labelledby="grammar-dialog-title">
       <div class="grammar-dialog-heading"><h2 id="grammar-dialog-title">Mapa mental de conjunções em inglês</h2>
       <button class="outline-button" type="button" id="close-grammar-map" autofocus>Fechar ×</button></div>
       <div class="grammar-map-scroll"><img src="study-media/ingles-vocabulario-conjuncoes-mapa-mental.jpeg" alt="Mapa mental ampliado de conjunções em inglês."></div>
       <a class="text-link" href="study-media/ingles-vocabulario-conjuncoes-mapa-mental.jpeg" target="_blank" rel="noopener">Abrir imagem em tamanho original →</a>
     </dialog>
   </article>`;
 }
 else if(Object.hasOwn(studyLessons, route)){
  const [, key, index] = route.split('-');
  const area = getStudyArea(key);
  const [title, description] = area.topics[Number(index)];
  body = learningHero(title,description,area.icon,area.tone)+
   `<article class="panel grammar-lesson">
     <a class="text-link" href="#area-${key}">← Voltar para ${area.title}</a>
     ${studyLessons[route].map(studyLesson).join('')}
     <button class="primary" id="save-topic" data-topic="${route}">Salvar tópico</button>
     <p id="learning-status" role="status"></p>
     <a class="text-link" href="#simulados">Praticar com questões do ENEM →</a>
   </article>`;
 }
 else if(route.startsWith('topico-')){const [,key,index]=route.split('-'),a=getStudyArea(key),t=a?.topics[Number(index)];body=t?learningHero(t[0],t[1],a.icon,a.tone)+`<article class="study-article panel"><a href="#area-${key}" class="text-link">← Voltar para ${a.title}</a><h2>Seu roteiro de estudo</h2><p>${t[1]}</p>${['portugues','matematica','ingles'].includes(key)||Object.hasOwn(legacyCurriculum,key)?`<ol><li>Leia um resumo do assunto e identifique os conceitos principais.</li><li>Escreva um exemplo com suas próprias palavras.</li><li>Resolva questões e revise os pontos em que teve dificuldade.</li></ol><p class="notice">O resumo e as videoaulas deste tópico ainda serão cadastrados. Este é o roteiro de organização do conteúdo.</p>`:''}<button class="primary" id="save-topic" data-topic="${esc(route)}">Salvar tópico</button><p id="learning-status" role="status"></p>${key==='redacao'?'<a class="text-link" href="#redacao">Escolher um tema de redação →</a>':'<a class="text-link" href="#simulados">Praticar com questões do ENEM →</a>'}</article>`:'<h1>Tópico não encontrado</h1>';}
 else if(route==='simulados')body=
    learningHero(
        'Treine com simulados',
        'Pratique com questoes e acompanhe seus resultados.',
        'book','blue','Simulados'
    )+
    `<div class="learn-heading">
        <div>
            <h2>Simulados dispon&iacute;veis</h2>
            <p>Escolha um simulado para iniciar seus estudos.</p>
        </div>
    </div>
    <div id="wecan-catalogo-simulados">
        <p role="status">Carregando simulados...</p>
    </div>`;
 else if(route.startsWith('prova-'))body=examPage(route.slice(6));
 else if(route==='salvos')body='<h1>Seus conteúdos salvos</h1><p>Tópicos guardados neste navegador para revisar depois.</p><div id="saved-topics" class="topic-list"></div>';
 return learningFrame(body,route);
}
function examPage(id){return nativeExamPage(id);}
function examAnswer(exam,n,language='en'){
 if(exam.source==='UNESP 2025')return unespKeys[n];
 return n<=5&&language==='es'?bundledSpanish[n]:bundledKeys[n];
}
function gradeExam(exam,answers,language='en'){let hits=0,valid=0,blank=0;const review=[];for(let n=exam.start;n<=exam.end;n++){const correct=examAnswer(exam,n,language);if(correct==='X'){review.push({n,correct,status:'Anulada'});continue;}valid++;const chosen=answers['q'+n];if(!chosen)blank++;if(chosen===correct)hits++;review.push({n,correct,chosen,status:chosen===correct?'Acertou':chosen?'Errou':'Em branco'});}return{hits,valid,blank,review};}
function localRead(key,fallback){try{return JSON.parse(wecanStorage.getItem(key))??fallback;}catch{return fallback;}}
function renderizarMaterialWeCan(material){
  const card = document.createElement('section');
  card.className = 'panel';
  card.style.margin = '16px 0';

  const titulo = document.createElement('h4');
  titulo.textContent = material.titulo;
  card.appendChild(titulo);

  if(material.tipo === 'resumo'){
    const resumo = document.createElement('p');
    resumo.textContent = material.conteudo || '';
    resumo.style.cssText =
      'white-space:pre-wrap;line-height:1.8;overflow-wrap:anywhere';

    card.appendChild(resumo);
    return card;
  }

  let url;

  try{
    url = new URL(material.url);

    if(url.protocol !== 'https:'){
      throw new Error('Endereco invalido');
    }

  }catch{
    const aviso = document.createElement('p');
    aviso.textContent = 'Material indisponivel.';
    card.appendChild(aviso);
    return card;
  }

  if(['imagem','mapa_mental'].includes(material.tipo)){
    const imagem = document.createElement('img');

    imagem.src = url.href;
    imagem.alt = material.titulo;
    imagem.loading = 'lazy';

    imagem.style.cssText = `
      display:block;
      width:auto;
      max-width:100%;
      max-height:340px;
      object-fit:contain;
      margin:16px auto;
      border-radius:10px;
    `;

    card.appendChild(imagem);

    const ampliar = document.createElement('button');
    ampliar.type = 'button';
    ampliar.className = 'outline-button';
    ampliar.textContent = 'Ampliar imagem';

    ampliar.onclick = ()=>{
      const dialog = document.createElement('dialog');

      dialog.style.cssText = `
        width:94vw;
        max-width:94vw;
        max-height:94vh;
        padding:16px;
        border:1px solid #64748b;
        border-radius:12px;
        background:#101820;
        color:white;
      `;

      const fechar = document.createElement('button');
      fechar.type = 'button';
      fechar.className = 'outline-button';
      fechar.textContent = 'Fechar imagem';
      fechar.onclick = ()=>dialog.close();

      const grande = document.createElement('img');
      grande.src = url.href;
      grande.alt = material.titulo;

      grande.style.cssText = `
        display:block;
        max-width:100%;
        max-height:80vh;
        object-fit:contain;
        margin:12px auto;
      `;

      dialog.append(fechar,grande);
      dialog.addEventListener('close',()=>dialog.remove());

      document.body.appendChild(dialog);
      dialog.showModal();
    };

    card.appendChild(ampliar);

  }else if(material.tipo === 'video'){
    let videoId = null;

    if(url.hostname === 'youtu.be'){
      videoId = url.pathname.split('/')[1];

    }else if([
      'youtube.com',
      'www.youtube.com',
      'm.youtube.com'
    ].includes(url.hostname)){

      videoId = url.searchParams.get('v');

      if(!videoId &&
         /^\/(embed|shorts)\//.test(url.pathname)){
        videoId = url.pathname.split('/')[2];
      }
    }

    if(videoId && /^[A-Za-z0-9_-]{11}$/.test(videoId)){
      const player = document.createElement('iframe');

      player.src =
        'https://www.youtube-nocookie.com/embed/' + videoId;

      player.title = material.titulo;
      player.loading = 'lazy';
      player.allowFullscreen = true;

      player.style.cssText = `
        width:100%;
        max-width:850px;
        aspect-ratio:16/9;
        border:0;
        border-radius:10px;
      `;

      card.appendChild(player);

    }else if(/\.(mp4|webm|mov)$/i.test(url.pathname)){
      const video = document.createElement('video');

      video.src = url.href;
      video.controls = true;
      video.preload = 'metadata';
      video.playsInline = true;

      video.style.cssText =
        'width:100%;max-width:850px;border-radius:10px';

      card.appendChild(video);
    }
  }

  const abrir = document.createElement('a');

  abrir.href = url.href;
  abrir.target = '_blank';
  abrir.rel = 'noopener noreferrer';
  abrir.className = 'outline-button';

  abrir.style.cssText =
    'display:inline-block;margin:12px 8px 0 0';

  abrir.textContent = material.tipo === 'pdf'
    ? 'Abrir apostila PDF'
    : material.tipo === 'video'
      ? 'Abrir video'
      : 'Abrir material';

  card.appendChild(abrir);

  return card;
}


async function carregarAulasBancoWeCan(route){

    const match = /^topico-([a-z]+)-(\d+)$/.exec(route);

    if(!match) return;

    const area = getStudyArea(match[1]);
    const topic = area?.topics[Number(match[2])];

    const container = document.querySelector('.learning-wrap');

    if(!topic || !container) return;

    const painel = document.createElement('section');

    painel.id = 'wecan-aulas-banco';
    painel.className = 'panel grammar-lesson';

    painel.textContent = 'Carregando conteudos...';

    const antigos = container.querySelectorAll('.grammar-lesson');

    antigos.forEach(elemento => elemento.hidden = true);

    container.appendChild(painel);

    const normalizar = value => String(value ?? '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g,'')
        .toLowerCase()
        .trim();

    try{

        const db = window.wecanSupabase;

        if(!db) throw new Error('Banco indisponivel.');

        const {data:topicos,error:erroTopicos} = await db
            .from('topicos')
            .select('id,nome,disciplinas!inner(nome,slug,publicado)')
            .eq('publicado',true)
            .eq('disciplinas.publicado',true);

        if(erroTopicos) throw erroTopicos;

        if(!painel.isConnected) return;

        const encontrado = topicos.find(t =>
            normalizar(t.nome) === normalizar(topic[0]) &&
            (
                t.disciplinas.slug === match[1] ||
                normalizar(t.disciplinas.nome) === normalizar(area.title)
            )
        );

        if(!encontrado){
            painel.textContent = 'Topico indisponivel.';
            return;
        }

        const {data:aulas,error} = await db
            .from('aulas')
            .select('id,titulo,descricao,ordem,materiais_aula(id,titulo,tipo,url,conteudo,ordem)')
            .eq('topico_id',encontrado.id)
            .eq('publicado',true)
            .order('ordem')
            .order('id');

        if(error) throw error;

        if(!painel.isConnected) return;

        painel.replaceChildren();

        const voltar = document.createElement('a');

        voltar.className = 'text-link';
        voltar.href = '#area-' + match[1];
        voltar.textContent = 'Voltar para ' + area.title;

        painel.appendChild(voltar);

        if(!aulas.length){

            const aviso = document.createElement('p');

            aviso.textContent =
                'Os conteudos deste topico estao em desenvolvimento.';

            painel.appendChild(aviso);

        }

        for(const aula of aulas){

            const article = document.createElement('article');

            article.className = 'panel';
            article.style.marginTop = '20px';

            const titulo = document.createElement('h2');

            titulo.textContent = aula.titulo;

            article.appendChild(titulo);

            if(aula.descricao){

                const descricao = document.createElement('p');

                descricao.textContent = aula.descricao;

                article.appendChild(descricao);

            }

            const materiais = [...(aula.materiais_aula || [])];

            materiais.sort((a,b) =>
                a.ordem - b.ordem || a.id - b.id
            );

            if(!materiais.some(m => m.tipo === 'video')){

                const aviso = document.createElement('div');

                aviso.className = 'video-development';

                const destaque = document.createElement('strong');

                destaque.textContent = 'Videoaula em desenvolvimento';

                const mensagem = document.createElement('p');

                mensagem.textContent =
                    'Continue seus estudos com os materiais disponiveis abaixo.';

                aviso.append(destaque,mensagem);

                article.appendChild(aviso);

            }

            for(const material of materiais){

                article.appendChild(
                    renderizarMaterialWeCan(material)
                );

            }

            painel.appendChild(article);
            void adicionarConclusaoAulaWeCan(article,aula.id);

        }

        // Preservar a opcao de salvar o topico

        const salvar = document.createElement('button');

        salvar.type = 'button';
        salvar.className = 'primary';
        salvar.textContent = 'Salvar topico';

        const feedback = document.createElement('p');

        feedback.setAttribute('role','status');

        salvar.onclick = ()=>{

            try{

                let salvos = localRead('wecan-saved-topics',[]);

                if(!Array.isArray(salvos)) salvos = [];

                if(!salvos.includes(route)) salvos.push(route);

                wecanStorage.setItem(
                    'wecan-saved-topics',
                    JSON.stringify(salvos)
                );

                feedback.textContent = 'Topico salvo!';

            }catch{

                feedback.textContent =
                    'Nao foi possivel salvar o topico.';

            }

        };

        painel.append(salvar,feedback);

    }catch(error){

        if(!painel.isConnected) return;

        painel.textContent =
            'Nao foi possivel carregar os conteudos. Atualize a pagina e tente novamente.';

        console.error('WeCan - Erro nas aulas:',error);

    }

}

function bindLearning(route){

  carregarAulasBancoWeCan(route);
 document.querySelectorAll('[data-study-map-target]').forEach(trigger=>trigger.addEventListener('click',e=>{
   e.preventDefault();
   document.getElementById(trigger.dataset.studyMapTarget)?.showModal();
 }));
 document.querySelectorAll('[data-close-study-map]').forEach(trigger=>trigger.addEventListener('click',()=>{
   document.getElementById(trigger.dataset.closeStudyMap)?.close();
 }));
 document.querySelector('[data-open-study-map]')?.addEventListener('click',e=>{
   e.preventDefault();
   document.querySelector('#grammar-map-dialog').showModal();
 });
 document.querySelector('#open-grammar-map')?.addEventListener('click',()=>{
   document.querySelector('#grammar-map-dialog').showModal();
 });
 document.querySelector('#close-grammar-map')?.addEventListener('click',()=>{
   document.querySelector('#grammar-map-dialog').close();
 });

 const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 document.querySelector('#topic-filter')?.addEventListener('input',e=>{let count=0;document.querySelectorAll('[data-filter]').forEach(el=>{el.hidden=!norm(el.dataset.filter).includes(norm(e.target.value));if(!el.hidden)count++;});document.querySelector('#filter-status').textContent=count?'':'Nenhum conteúdo encontrado.';});
 document.querySelector('#learning-search')?.addEventListener('submit',e=>{e.preventDefault();const query=document.querySelector('#learning-search-input').value;location.hash='aulas';setTimeout(()=>{const filter=document.querySelector('#topic-filter');if(filter){filter.value=query;filter.dispatchEvent(new Event('input'));}},0);});
 bindEssay(route);
 if(route==='simulados') void carregarCatalogoSimuladosWeCan();
 document.querySelector('#save-topic')?.addEventListener('click',e=>{let saved=localRead('wecan-saved-topics',[]);if(!Array.isArray(saved))saved=[];try{if(!saved.includes(e.currentTarget.dataset.topic))saved.push(e.currentTarget.dataset.topic);wecanStorage.setItem('wecan-saved-topics',JSON.stringify(saved));document.querySelector('#learning-status').textContent='Tópico salvo neste navegador.';}catch{document.querySelector('#learning-status').textContent='Não foi possível salvar neste navegador.';}});
 const savedTopics=document.querySelector('#saved-topics');if(savedTopics){let saved=localRead('wecan-saved-topics',[]);if(!Array.isArray(saved))saved=[];savedTopics.innerHTML=saved.filter(x=>typeof x==='string'&&/^topico-[a-z]+-\d+$/.test(x)).map(x=>{const [,k,i]=x.split('-');const t=getStudyArea(k)?.topics[Number(i)];return t?`<a class="topic-row" href="#${esc(x)}"><h3>${esc(t[0])}</h3><span>→</span></a>`:'';}).join('')||'<p>Nenhum tópico salvo.</p>';}
 document.querySelector('#official-exam')?.addEventListener('submit',e=>{if(e.currentTarget.dataset.native==='true')return;e.preventDefault();const exam=exams.find(x=>x.id===e.currentTarget.dataset.exam),answers=Object.fromEntries(new FormData(e.currentTarget));const result=gradeExam(exam,answers,document.querySelector('#exam-language')?.value||'en');document.querySelector('#exam-feedback').textContent=`${result.hits} acertos de ${result.valid} questões válidas. ${result.blank} em branco. Resultado em acertos, sem nota TRI.`;document.querySelector('#exam-review').innerHTML='<h2>Confira cada questão</h2><div class="review-list">'+result.review.map(r=>`<p><strong>${r.n}</strong> · ${r.status}${r.correct==='X'?'':` · Sua resposta: ${r.chosen||'—'} · Gabarito: ${r.correct}`}</p>`).join('')+'</div>';});
}


async function adicionarConclusaoAulaWeCan(article,aulaId){

    const db = window.wecanSupabase;

    if(!db) return;

    const {data:auth,error:erroAuth} = await db.auth.getUser();

    if(erroAuth || !auth?.user || !article.isConnected) return;

    const usuarioId = auth.user.id;

    const area = document.createElement('section');
    area.style.marginTop = '24px';

    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'primary';
    botao.textContent = 'Carregando progresso...';
    botao.disabled = true;

    const feedback = document.createElement('p');
    feedback.setAttribute('role','status');

    area.append(botao,feedback);
    article.appendChild(area);

    try{

        const {data,error} = await db
            .from('progresso_aluno')
            .select('percentual')
            .eq('usuario_id',usuarioId)
            .eq('aula_id',aulaId)
            .maybeSingle();

        if(error) throw error;

        if(!article.isConnected) return;

        let concluida = Number(data?.percentual) === 100;

        function atualizar(){

            botao.textContent = concluida
                ? 'Aula concluida'
                : 'Marcar aula como concluida';

            botao.disabled = concluida;

            feedback.textContent = concluida
                ? 'Progresso registrado na sua conta.'
                : '';

        }

        atualizar();

        botao.onclick = async()=>{

            if(botao.disabled || !article.isConnected) return;

            botao.disabled = true;

            feedback.textContent = 'Salvando progresso...';

            try{

                const atual = await db.auth.getUser();

                if(atual.error || atual.data?.user?.id !== usuarioId){
                    throw new Error('Entre novamente na sua conta.');
                }

                const {data,error} = await db
                    .from('progresso_aluno')
                    .upsert({
                        usuario_id:usuarioId,
                        aula_id:aulaId,
                        percentual:100
                    },{
                        onConflict:'usuario_id,aula_id'
                    })
                    .select('percentual')
                    .single();

                if(error) throw error;

                if(Number(data?.percentual) !== 100){
                    throw new Error('Conclusao nao confirmada.');
                }

                if(!article.isConnected) return;

                concluida = true;

                atualizar();

            }catch(error){

                botao.disabled = false;

                feedback.textContent =
                    'Nao foi possivel salvar: ' + error.message;

                console.error(error);

            }

        };

    }catch(error){

        botao.textContent = 'Progresso indisponivel';

        feedback.textContent = error.message;

        console.error(error);

    }

}


async function carregarCatalogoSimuladosWeCan(){

    const db = window.wecanSupabase;

    const painel = document.querySelector(
        '#wecan-catalogo-simulados'
    );

    if(!painel || !db) return;

    try{

        const {data,error} = await db
            .from('simulados')
            .select(`
                id,
                slug,
                titulo,
                descricao,
                tipo,
                ano,
                area,
                duracao_minutos,
                simulados_questoes(count)
            `)
            .eq('publicado',true)
            .order('titulo');

        if(error) throw error;

        if(!painel.isConnected) return;

        painel.replaceChildren();

        const grade = document.createElement('div');
        grade.className = 'exam-cards';

        function criar(tag,texto,classe){

            const el = document.createElement(tag);

            if(texto !== undefined){
                el.textContent = texto;
            }

            if(classe) el.className = classe;

            return el;

        }

        for(const simulado of data || []){

            const original = exams.find(
                e => e.id === simulado.slug
            );

            const card = criar(
                'article',undefined,'exam-card panel'
            );

            const topo = criar(
                'div',undefined,'exam-card-top'
            );

            const simbolo = criar(
                'span',
                undefined,
                'topic-icon ' + (original?.tone || 'blue')
            );

            simbolo.innerHTML = subjectIcon(
                original?.icon || 'book'
            );

            const categoria = criar(
                'span',
                simulado.area || simulado.tipo || 'Simulado',
                'badge'
            );

            topo.append(simbolo,categoria);

            const detalhes = criar('ul');

            const quantidade = Number(
                simulado.simulados_questoes?.[0]?.count || 0
            );

            detalhes.appendChild(
                criar(
                    'li',
                    quantidade + ' quest\u00f5es cadastradas'
                )
            );

            detalhes.appendChild(
                criar(
                    'li',
                    simulado.duracao_minutos
                        ? simulado.duracao_minutos + ' minutos'
                        : 'No seu ritmo'
                )
            );

            if(simulado.ano){

                detalhes.appendChild(
                    criar('li','Ano: ' + simulado.ano)
                );

            }

            const iniciar = criar(
                'a','Iniciar simulado \u2192','button'
            );

            iniciar.href =
                '#prova-' + encodeURIComponent(simulado.slug);

            card.append(
                topo,
                criar('h2',simulado.titulo),
                criar('p',simulado.descricao || ''),
                detalhes,
                iniciar
            );

            grade.appendChild(card);

        }

        if(!data?.length){

            painel.appendChild(
                criar(
                    'p',
                    'Nenhum simulado dispon\u00edvel no momento.'
                )
            );

            return;

        }

        painel.appendChild(grade);

    }catch(error){

        if(!painel.isConnected) return;

        painel.textContent =
            'N\u00e3o foi poss\u00edvel carregar os simulados.';

        console.error('Catalogo de simulados:',error);

    }

}
