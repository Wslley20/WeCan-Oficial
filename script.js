// Este arquivo controla a navegação e as atividades da primeira etapa.
const main = document.querySelector('main');
const subjects = [
  ['Linguagens', 'Português, literatura e interpretação de texto.', 'Aa'],
  ['Matemática', 'Porcentagem, funções, geometria e muito mais.', '∑'],
  ['Ciências Humanas', 'História, geografia, filosofia e sociologia.', '◎'],
  ['Ciências da Natureza', 'Biologia, química e física para a sua preparação.', '⚛']
];
const card = (title, description, icon, route, link='Explorar') => `<a class="card" href="#${route}"><span class="icon" aria-hidden="true">${icon}</span><h3>${title}</h3><p>${description}</p><span class="text-link">${link} →</span></a>`;
const page = (title, description, content) => `<section class="page"><a class="text-link" href="#inicio">← Início</a><h1>${title}</h1><p>${description}</p>${content}</section>`;
const disciplines = [
 ['Português','Português, literatura e interpretação de texto.','book','pink'],
 ['Matemática','Funções do 2º grau, porcentagem e geometria.','math','violet'],
 ['História','Brasil Colonial, história do Brasil e história geral.','history','orange'],
 ['Geografia','Crise climática, território e sociedade.','globe','green'],
 ['Biologia','Ecologia, genética e citologia.','dna','green'],
 ['Física','Mecânica, eletricidade e termodinâmica.','atom','blue'],
 ['Química','Química orgânica, reações e matéria.','flask','pink'],
 ['Inglês','Leitura e interpretação de textos em inglês.','language','pink']
];
const iconPaths = {
 book:'<path d="M12 6c-3-3-7-3-10-2v16c4-1 7-1 10 2 3-3 6-3 10-2V4c-3-1-7-1-10 2v16"/>',
 math:'<path d="M2 14h3l3 8 5-20h10M16 11l6 8m0-8-6 8"/>',
 history:'<path d="m2 7 10-5 10 5H2Zm2 3v9m5-9v9m6-9v9m5-9v9M2 22h20M3 19h18"/>',
 globe:'<circle cx="12" cy="12" r="10"/><path d="m5 4 4 4-3 4 5 2-1 6m5-18-2 5 5 3-3 4 4 5"/>',
 dna:'<path d="M7 2c14 6-4 14 10 20M17 2C3 8 21 16 7 22M8 5h8M8 19h8M8 9l8 6M8 15l8-6"/>',
 atom:'<ellipse cx="12" cy="12" rx="11" ry="4"/><ellipse cx="12" cy="12" rx="11" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="11" ry="4" transform="rotate(120 12 12)"/><circle cx="12" cy="12" r="1"/>',
 flask:'<path d="M8 2h8M10 2v7L3 21h18L14 9V2M7 15h10M8 18h8"/>',
 language:'<path d="M2 5h12M8 2v3M4 8c1 5 4 7 9 10M12 5C11 12 7 16 2 18m12 4 4-12 5 12m-7-4h6"/>'
};
const subjectIcon = name => name==='edit'?dashboardIcon('edit'):`<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[name]}</svg>`;
const disciplineCards = items => items.map(d=>`<a class="discipline ${d[3]}" href="#disciplina-${disciplines.indexOf(d)}">${subjectIcon(d[2])}<strong>${d[0]}</strong></a>`).join('');
const home = () => dashboardHome();
function subjectCards(items){return items.map((s)=>card(s[0],s[1],s[2],'materia-'+subjects.indexOf(s),'Ver conteúdo')).join('');}
const questions = [
  {text:'Um produto custa R$ 200 e recebe desconto de 15%. Qual é o preço final?',options:['R$ 185','R$ 170','R$ 150'],correct:1},
  {text:'Qual organela está diretamente relacionada à fotossíntese?',options:['Mitocôndria','Ribossomo','Cloroplasto'],correct:2},
  {text:'Em que ano ocorreu a Independência do Brasil?',options:['1822','1888','1889'],correct:0}
];
const pending = (title,description,detail) => page(title,description,`<div class="notice">${detail}</div><div class="actions"><a class="button" href="#aulas">Explorar matérias</a></div>`);
function render(dadosOnline){
  const versaoRender = ++wecanVersaoRender;
  wecanSessoesOnline = [];
  const route = guardRoute(location.hash.slice(1) || 'inicio');

  if (['painel','meus-simulados','progresso'].includes(route)){

    if (dadosOnline?.wecanHistorico === true &&
        dadosOnline.route === route){

      wecanSessoesOnline = dadosOnline.sessoes;
      main.removeAttribute('aria-busy');

    } else if (activeLocalAccount()) {

      main.setAttribute('aria-busy', 'true');

      carregarHistoricoSimuladosWeCan()
        .then(sessoes => {
          if (versaoRender !== wecanVersaoRender) return;

          render({
            wecanHistorico: true,
            route,
            sessoes
          });
        })
        .catch(erro => {
          if (versaoRender !== wecanVersaoRender) return;

          main.removeAttribute('aria-busy');
          console.error('WeCan - Historico:', erro);

          main.innerHTML = '<section class="panel"><h2>Nao foi possivel carregar seus resultados.</h2><p id="wecan-erro-historico"></p><button type="button" id="wecan-recarregar-historico" class="primary">Tentar novamente</button></section>';

          document.querySelector('#wecan-erro-historico')
            .textContent = erro.message;

          document.querySelector('#wecan-recarregar-historico')
            .onclick = () => render();
        });

      return;
    }
  }

  document.body.classList.toggle('auth-route',authRoutes.has(route));
  if(route==='inicio' || route==='busca')main.innerHTML=home();
  else if(route==='admin')main.innerHTML=adminPage();
  else if(route==='admin-verificacao')main.innerHTML=adminVerificationPage();
  else if(isStudentRoute(route))main.innerHTML=studentPage(route);
  else if(isLearningRoute(route)) main.innerHTML=learningPage(route);
  else if(route==='aulas')main.innerHTML=page('Um mundo para aprender.','Escolha sua área de estudo.',`<div class="discipline-grid all-disciplines">${disciplineCards(disciplines)}</div>`);
  else if(/^disciplina-[0-7]$/.test(route)){
    const d=disciplines[Number(route.at(-1))];
    main.innerHTML=page(d[0],d[1],'<div class="notice">As aulas desta disciplina serão cadastradas na próxima etapa. A organização das matérias já está pronta.</div><div class="actions"><a class="button" href="#simulados">Praticar questões</a><a class="text-link" href="#aulas">Ver disciplinas</a></div>');
  }
  else if(route==='destaques')main.innerHTML=page('Explore o WeCan','Escolha seu próximo passo.',`<div class="grid">${card('Redação','Escreva e salve seu rascunho.','✎','redacao')}${card('Simulados','Resolva o minissimulado de demonstração.','✓','simulados')}${card('Disciplinas','Veja todas as matérias.','Aa','aulas')}${card('Minha área','Veja a interface de acesso do estudante.','♧','estudante')}</div>`);
  else if(/^materia-[0-3]$/.test(route)){
    const s=subjects[Number(route.at(-1))];
    main.innerHTML=page(s[0],s[1],'<div class="notice">A biblioteca de aulas desta área será cadastrada na próxima etapa do projeto.</div><div class="actions"><a class="button" href="#simulados">Praticar agora</a><a class="text-link" href="#aulas">Ver outras áreas</a></div>');
  }else if(route==='simulados')main.innerHTML=page('Pratique. Descubra. Evolua.','Minissimulado de demonstração • 3 questões autorais de conhecimentos básicos. Não são questões oficiais do ENEM.',`<form id="quiz">${questions.map((q,i)=>`<fieldset><legend>${i+1}. ${q.text}</legend>${q.options.map((o,j)=>`<label><input type="radio" name="q${i}" value="${j}" required> ${o}</label>`).join('')}</fieldset>`).join('')}<button class="primary">Conferir respostas</button><div id="feedback" role="status"></div></form>`);
  else if(route==='redacao')main.innerHTML=page('Suas ideias começam aqui.','Tema de prática: Os desafios do combate à desinformação no Brasil.',`<p class="notice">Nesta etapa, você pode escrever e salvar um rascunho neste navegador. A correção ainda não está disponível. Não há envio para professores.</p><label for="essay">Sua redação</label><textarea id="essay" placeholder="Escreva seu título e comece sua redação…"></textarea><p id="word-count" role="status"></p><button class="primary" id="save-essay">Salvar rascunho neste navegador</button><p id="feedback" role="status"></p>`);
  else if(authRoutes.has(route))main.innerHTML=authPage(route);
  else if(route==='professores')main.innerHTML=page('Professores no WhatsApp','Entre no grupo para tirar dúvidas e trocar conhecimentos.',`<div class="actions"><a class="button" href="https://chat.whatsapp.com/J96qu6RKXxHAwBQ630x8LF" target="_blank" rel="noopener noreferrer">Entrar no grupo do WhatsApp</a></div>`);
  else if(route==='comunidade')main.innerHTML=pending('Aprender também é trocar.','O futuro espaço de encontro entre estudantes e professores.','Chat em desenvolvimento. As conversas precisarão de contas, banco de dados e regras de moderação antes de serem disponibilizadas.');
  else if(route==='ranking')main.innerHTML=pending('Cada avanço conta.','Aqui ficará o ranking de resultados dos estudantes.','Ainda não há classificação. Ela será calculada a partir dos resultados reais quando as contas estiverem conectadas.');
  else if(route==='faculdades')main.innerHTML=pending('Qual é o seu próximo destino?','Encontre caminhos para o ensino superior.','A busca por cidade, curso e instituição será construída com uma base de dados verificada. Nesta etapa, ainda não há pesquisa por localização.');
  else if(route==='sobre')main.innerHTML=page('Sobre o WeCan','Um projeto de estudantes para estudantes.','<p>O WeCan está sendo desenvolvido para reunir materiais de estudo, prática de questões e preparação para ENEM e vestibulares em um espaço simples de usar.</p>');
  else if(route==='ajuda')main.innerHTML=page('Como podemos ajudar?','Conheça esta primeira versão.', '<details><summary>Preciso de uma conta para estudar?</summary><p>As atividades estão abertas nesta etapa. Você pode navegar sem fazer login.</p></details><details><summary>Onde fica meu rascunho?</summary><p>No armazenamento local deste navegador, ao clicar em salvar. Não é compartilhado entre aparelhos e pode ser apagado ao limpar os dados do navegador.</p></details>');
  else if(route==='privacidade')main.innerHTML=page('Pol&iacute;tica de Privacidade e LGPD','O WeCan valoriza a sua privacidade e a prote&ccedil;&atilde;o dos seus dados pessoais.', `
    <p>Esta Pol&iacute;tica de Privacidade tem como objetivo apresentar, de forma transparente, como o WeCan coleta, utiliza e protege as informa&ccedil;&otilde;es de seus usu&aacute;rios, considerando os princ&iacute;pios da Lei Geral de Prote&ccedil;&atilde;o de Dados Pessoais (Lei n&ordm; 13.709/2018 &mdash; LGPD).</p>

    <p>As informa&ccedil;&otilde;es fornecidas &agrave; plataforma, como nome, e-mail, prefer&ecirc;ncias e registros de atividades educacionais, s&atilde;o utilizadas para o gerenciamento de contas, a personaliza&ccedil;&atilde;o da experi&ecirc;ncia de aprendizagem, a organiza&ccedil;&atilde;o da rotina de estudos e o acompanhamento do desempenho dos estudantes.</p>

    <p>O WeCan busca adotar medidas de seguran&ccedil;a para proteger os dados pessoais contra acessos n&atilde;o autorizados e utiliza&ccedil;&atilde;o indevida. Atualmente, as informa&ccedil;&otilde;es s&atilde;o armazenadas no banco de dados, e esta pol&iacute;tica ser&aacute; atualizada conforme a implementa&ccedil;&atilde;o do armazenamento online.</p>

    <p>A participa&ccedil;&atilde;o no ranking de estudantes, quando disponibilizada, ser&aacute; opcional, preservando informa&ccedil;&otilde;es privadas, como e-mail e credenciais de acesso. O WeCan n&atilde;o comercializa dados pessoais. Servi&ccedil;os externos utilizados pela plataforma podem possuir suas pr&oacute;prias pol&iacute;ticas de privacidade.</p>

    <p>Conforme previsto na LGPD, os usu&aacute;rios possuem direitos relacionados ao acesso, &agrave; corre&ccedil;&atilde;o e &agrave; exclus&atilde;o de seus dados pessoais, observadas as condi&ccedil;&otilde;es estabelecidas pela legisla&ccedil;&atilde;o. O gerenciamento das informa&ccedil;&otilde;es dispon&iacute;veis poder&aacute; ser realizado por meio das <a class="text-link" href="#configuracoes">configura&ccedil;&otilde;es da plataforma</a>.</p>

    <p>Esta Pol&iacute;tica de Privacidade poder&aacute; ser atualizada conforme a evolu&ccedil;&atilde;o do WeCan, a implementa&ccedil;&atilde;o de novas funcionalidades e as exig&ecirc;ncias legais aplic&aacute;veis.</p>

    <p><strong>WeCan &mdash; Educa&ccedil;&atilde;o, tecnologia e respeito &agrave; sua privacidade.</strong></p>

    <p><a class="text-link" href="https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/L13709compilado.htm" target="_blank" rel="noopener noreferrer">Consultar a Lei Geral de Prote&ccedil;&atilde;o de Dados</a></p>

    <p><a class="text-link" href="#cadastro">Ir para o cadastro</a> &middot; <a class="text-link" href="#estudante">Voltar ao login</a></p>

    <button class="primary" id="clear-essay">Apagar rascunhos deste navegador</button>
    <p id="feedback" role="status"></p>
    `);
  else main.innerHTML=page('Página não encontrada','Este endereço não existe no WeCan.','<a class="button" href="#inicio">Voltar ao início</a>');
  document.title=(route==='inicio'?'WeCan — Seu próximo passo começa aqui':`${main.querySelector('h1')?.textContent || 'WeCan'} | WeCan`);
  document.querySelectorAll('nav a').forEach(a=>{if(a.hash==='#'+activeLearningNav(route))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
  document.querySelector('nav').classList.remove('open');document.querySelector('#menu-toggle').setAttribute('aria-expanded','false');
  bindLearning(route);
  bindStudent(route);
  bindNativeExam();
  bindColleges();
  bindAuth();
  bindAdmin();
  const adminAccount = document.querySelector('header a.account');
  if(adminAccount){
    adminAccount.href = wecanAdmin === true ? '#admin' : '#painel';
    const label = adminAccount.querySelector('span');
    if(label) label.textContent = wecanAdmin === true
      ? 'Painel administrativo' : 'Área do estudante';
  }

  const footerAccount = document.querySelector(
    'footer a[href="#estudante"], footer a[href="#painel"], footer a[href="#admin"]'
  );

  if (footerAccount) {
    footerAccount.href = activeLocalAccount()
      ? (wecanAdmin === true ? '#admin' : '#painel')
      : '#estudante';
  }
  bindEvents();
  bindDashboard();
  if(route==='busca')document.querySelector('#search-input')?.focus();
}
function bindEvents(){
  document.querySelector('#search-form')?.addEventListener('submit',e=>{
    e.preventDefault();const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
    const term=normalize(document.querySelector('#search-input').value.trim());
    const result=disciplines.filter(s=>normalize(s[0]+' '+s[1]).includes(term));
    document.querySelector('#subject-grid').innerHTML=disciplineCards(result);
    document.querySelector('#search-status').textContent=result.length?`${result.length} disciplinas encontradas.`:'Nenhuma matéria encontrada. Tente matemática, história ou biologia.';
  });
  document.querySelectorAll('[data-search]').forEach(button=>button.addEventListener('click',()=>{document.querySelector('#search-input').value=button.dataset.search;document.querySelector('#search-form').requestSubmit();document.querySelector('#subject-grid').scrollIntoView({behavior:'smooth',block:'center'});}));
  document.querySelector('#quiz')?.addEventListener('submit',e=>{
    e.preventDefault();const data=new FormData(e.target);let hits=0;
    const corrections=questions.map((q,i)=>{const ok=Number(data.get('q'+i))===q.correct;if(ok)hits++;return `${i+1}: ${ok?'acertou':'resposta correta: '+q.options[q.correct]}`;});
    document.querySelector('#feedback').textContent=`Você acertou ${hits} de ${questions.length}. ${corrections.join(' • ')}.`;
  });
  const essay=document.querySelector('#essay');
  if(essay){try{essay.value=wecanStorage.getItem('wecan-essay') || '';}catch{}const count=()=>document.querySelector('#word-count').textContent=`${essay.value.trim()?essay.value.trim().split(/\s+/).length:0} palavras`;count();essay.addEventListener('input',count);}
  document.querySelector('#save-essay')?.addEventListener('click',()=>{try{wecanStorage.setItem('wecan-essay',essay.value);document.querySelector('#feedback').textContent='Rascunho salvo neste navegador.';}catch{document.querySelector('#feedback').textContent='O navegador bloqueou o salvamento. Copie seu texto para um arquivo.';}});
  document.querySelector('#clear-essay')?.addEventListener('click', () => {
    if (!window.confirm('Apagar todos os rascunhos de redação salvos neste navegador?')) return;
    const feedback = document.querySelector('#feedback');
    try {
      for (const key of ['wecan-essay', 'wecan-draft-v2', 'wecan-active-essay', 'wecan-essays']) wecanStorage.removeItem(key);
      feedback.textContent = 'Rascunhos apagados.';
    } catch {
      feedback.textContent = 'Não foi possível acessar o armazenamento.';
    }
  });
  document.querySelector('#login')?.addEventListener('submit',e=>{e.preventDefault();document.querySelector('#password').value='';document.querySelector('#feedback').textContent='Interface de demonstração: a autenticação será conectada em uma próxima etapa.';});
}
document.querySelector('#menu-toggle').addEventListener('click',e=>{const open=document.querySelector('nav').classList.toggle('open');e.currentTarget.setAttribute('aria-expanded',String(open));});
window.addEventListener('hashchange',()=>{render();window.scrollTo(0,0);main.focus({preventScroll:true});});
const siteHeader = document.querySelector('.site-header');
new ResizeObserver(() => {
  document.documentElement.style.setProperty('--site-header-height', siteHeader.offsetHeight + 'px');
}).observe(siteHeader);
render();
