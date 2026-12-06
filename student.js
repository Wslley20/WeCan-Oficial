
let wecanSessoesOnline = [];
let wecanVersaoRender = 0;

async function carregarHistoricoSimuladosWeCan(){

    const api = window.wecanSimuladosDB;
    const db = window.wecanSupabase;

    if (!api || !db)
        throw new Error('Supabase indisponivel.');

    const {data: auth, error: authError} =
        await db.auth.getUser();

    if (authError || !auth?.user)
        throw new Error('Entre na sua conta.');

    const {data: catalogo, error} = await db
        .from('simulados')
        .select('id,slug');

    if (error) throw new Error(error.message);

    const historico = await api.historico();

    const sessoes = [];

    for (const tentativa of historico){

        if (tentativa.cancelado_em) continue;

        const simulado = catalogo.find(s =>
            s.id === tentativa.simulado_id
        );

        if (!simulado) continue;

        const exame = exams.find(e =>
            e.id === simulado.slug
        );

        if (!exame) continue;

        const [questoes, respostas] = await Promise.all([
            api.questoes(tentativa.id),
            api.respostas(tentativa.id)
        ]);

        const validas = questoes.filter(q => !q.anulada);

        const respostasPorId = new Map(
            respostas.map(r => [r.questao_id, r])
        );

        const answers = {};

        for (const q of questoes){
            const resposta = respostasPorId.get(q.questao_id);

            if (resposta){
                answers['q' + q.numero_original] =
                    resposta.letra_escolhida;
            }
        }

        const concluido = Boolean(tentativa.finalizado_em);

        // Ignorar finalizacoes incompletas de testes antigos.

        if (concluido && (
            !validas.length ||
            validas.some(q =>
                !respostasPorId.has(q.questao_id)
            )
        )) continue;

        let resultado = null;

        if (concluido){
            const dados = await api.resultado(tentativa.id);

            resultado = {
                hits: Number(dados.acertos),
                valid: validas.length,
                errors: Number(dados.erros)
            };
        }

        sessoes.push({
            tentativaId: tentativa.id,
            exam: simulado.slug,
            language: tentativa.idioma,
            answers,
            checked: respostas.map(r => {
                const q = questoes.find(
                    q => q.questao_id === r.questao_id
                );
                return q?.numero_original;
            }).filter(n => n != null),
            completed: concluido,
            total: questoes.length,
            updated: tentativa.finalizado_em ||
                     tentativa.iniciado_em,
            result: resultado
        });
    }

    return sessoes;
}


// Dados de estudo locais, disponíveis também para visitantes.
let agendaWeekOffset=0;
const studentRoutes=new Set(['painel','perfil','agenda','meus-simulados','minhas-redacoes','minhas-faculdades','progresso','configuracoes','ranking']);
const studentMenu=[['painel','⌂','Visão geral'],['perfil','♙','Meu perfil'],['agenda','▦','Minha agenda'],['meus-simulados','▤','Meus simulados'],['minhas-redacoes','✎','Minhas redações'],['minhas-faculdades','♡','Minhas faculdades'],['progresso','▥','Meu progresso'],['configuracoes','⚙','Configurações']];
function isStudentRoute(r){return studentRoutes.has(r)||r.startsWith('texto-');}
function readList(key){const list=localRead(key,[]);return Array.isArray(list)?list.filter(x=>x&&typeof x==='object'):[];}

function profileData(){
  const account = activeLocalAccount();
  if (!account) return {};

  return {
    name: account.name,
    email: account.email
  };
}
function localWrite(key,value){try{wecanStorage.setItem(key,JSON.stringify(value));return true;}catch{return false;}}
const studentName=()=>String(profileData().name||'Visitante');
const dateLabel=d=>{const date=new Date(d);return Number.isNaN(+date)?'':date.toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});};
const emptyState=(title,text,route='aulas',button='Começar a estudar')=>`<div class="empty-state"><span aria-hidden="true">✧</span><h3>${title}</h3><p>${text}</p><a class="button" href="#${route}">${button} →</a></div>`;
function localStats(){const sessions=wecanSessoesOnline.filter(s=>exams.some(e=>e.id===s.exam));const completed=sessions.filter(s=>s.completed&&s.result);const agenda=lerAgendaWeCan().filter(s=>s.done);const minutes=lerMinutosEstudadosWeCan();const answered=sessions.reduce((n,s)=>n+Object.keys(s.answers||{}).length,0);const hits=completed.reduce((n,s)=>n+(Number(s.result.hits)||0),0),valid=completed.reduce((n,s)=>n+(Number(s.result.valid)||0),0);return{sessions,completed,minutes,answered,hits,valid,essays:savedEssays()};}
function statCards(stats){return `<div class="student-stats">${stats.map(([label,value])=>`<article class="panel"><span>${label}</span><strong>${value}</strong></article>`).join('')}</div>`;}
function studentFrame(route,title,subtitle,content){const p=profileData(),name=studentName();return `<div class="student-shell"><aside class="student-sidebar"><div class="student-identity"><span class="avatar">${esc(name.charAt(0).toUpperCase())}</span><div><strong>${esc(name)} ${esc(p.surname||'')}</strong><small>${activeLocalAccount()?'Perfil de estudante':'Visitante'}</small></div></div><nav aria-label="Menu do estudante">${studentMenu.map(([r,i,t])=>`<a href="#${r}" ${r===route?'aria-current="page"':''}><span aria-hidden="true">${i}</span>${t}</a>`).join('')}<a href="#inicio">↩ Voltar ao início</a>${activeLocalAccount()?`<a href="#estudante" onclick="return sairContaEstudanteWeCan(event)">↪ Sair da conta</a>`:`<a href="#estudante">♙ Tela de login</a>`}</nav></aside><section class="student-content"><p class="breadcrumb"><a href="#inicio">Início</a> / <a href="#painel">Área do estudante</a> / ${title}</p><div class="student-title"><div><h1>${title}</h1><p>${subtitle}</p></div></div>${content}<p class="local-note">Os resultados dos simulados sao sincronizados com sua conta.</p></section></div>`;}
function desempenhoAreaWeCan(stats){
    const resultados = (stats.completed || [])
        .filter(sessao =>
            sessao &&
            sessao.exam !== 'enem' &&
            sessao.result &&
            Number(sessao.result.valid) > 0
        )
        .map(sessao => {
            const exame = exams.find(item => item.id === sessao.exam);
            const acertos = Math.max(0, Number(sessao.result.hits) || 0);
            const total = Math.max(0, Number(sessao.result.valid) || 0);
            const percentual = total ? Math.round(acertos / total * 100) : 0;

            return {
                titulo: exame?.title?.replace('Simulado de ', '') || 'Simulado',
                acertos,
                total,
                percentual
            };
        });

    if(!resultados.length){
        return `
            <section class="panel wecan-performance-panel">
                <div class="wecan-performance-heading">
                    <div>
                        <h2>Desempenho por área</h2>
                        <p>Acompanhe seus resultados depois de concluir um simulado.</p>
                    </div>
                </div>
                <div class="wecan-performance-empty">
                    <span aria-hidden="true">◎</span>
                    <p>Seus resultados aparecerão aqui assim que você concluir um simulado.</p>
                    <a class="text-link" href="#simulados">Explorar simulados →</a>
                </div>
            </section>`;
    }

    return `
        <section class="panel wecan-performance-panel">
            <div class="wecan-performance-heading">
                <div>
                    <h2>Desempenho por área</h2>
                    <p>Resultados dos simulados que você concluiu.</p>
                </div>
                <span class="wecan-performance-count">${resultados.length} ${resultados.length === 1 ? 'resultado' : 'resultados'}</span>
            </div>
            <div class="wecan-performance-list">
                ${resultados.map(item => `
                    <article class="wecan-performance-item">
                        <div class="wecan-performance-item-heading">
                            <strong>${esc(item.titulo)}</strong>
                            <strong>${item.percentual}%</strong>
                        </div>
                        <div class="wecan-performance-track"
                             role="progressbar"
                             aria-label="Desempenho em ${esc(item.titulo)}"
                             aria-valuemin="0"
                             aria-valuemax="100"
                             aria-valuenow="${item.percentual}">
                            <span style="width:${item.percentual}%"></span>
                        </div>
                        <small>${item.acertos} de ${item.total} acertos</small>
                    </article>
                `).join('')}
            </div>
        </section>`;
}function studentPage(route){const stats=localStats(),p=profileData();
 if(route==='ranking')return rankingPage();
 let title='',subtitle='',body='';
 if(route==='painel'){title=`Olá, ${esc(studentName())}!`;subtitle='Seu futuro começa com o que você aprende hoje.';body=statCards([['Tempo de estudo concluído',`${Math.floor(stats.minutes/60)}h ${stats.minutes%60}min`],['Questões respondidas',stats.answered],['Simulados concluídos',stats.completed.length],['Redações salvas',stats.essays.length]])+(!stats.answered&&!stats.minutes&&!stats.essays.length?emptyState('Sua jornada começa agora!','Você ainda não registrou atividades. Escolha uma disciplina, faça seu primeiro simulado ou escreva uma redação.'): `<section class="panel"><h2>Continue evoluindo</h2><p>Cada atividade ajuda você a descobrir o que revisar.</p><a class="button" href="#meus-simulados">Ver meus simulados →</a></section>`)+`<div class="student-two"><section class="panel"><h2>Sua agenda</h2>${agendaSummary()}<a class="button" href="#agenda">Abrir minha agenda →</a></section><section class="panel"><h2>Precisa de apoio?</h2><p>Organize suas dúvidas e dê o próximo passo.</p><a class="button" href="#professores">Ver grupo de professores →</a></section></div>`;}
 if(route==='perfil'){title='Meu perfil';subtitle='Mantenha seus dados e objetivos de estudo atualizados.';body=`<div id="wecan-streak"
     class="study-streak-mini"
     title="Dias consecutivos de estudo"
     aria-label="Sequência de estudos"
     style="display:inline-flex;align-items:center;justify-content:center;gap:10px;padding:10px 17px;margin-bottom:16px;border:1px solid rgba(249,115,22,.35);border-radius:15px;background:rgba(249,115,22,.09);box-shadow:0 4px 14px rgba(249,115,22,.08);">

    <span aria-hidden="true" style="font-size:27px;line-height:1">🔥</span>

    <strong id="streak-current"
            style="font-size:24px;font-weight:800;line-height:1">
        0
    </strong>

    <span id="streak-message" hidden></span>
    <span id="streak-best" hidden>0</span>
    <div id="streak-week" hidden></div>
</div>
<form id="profile-form" class="panel"><div class="profile-avatar"><span class="avatar large">${esc(studentName().charAt(0).toUpperCase())}</span><div><h2>Seu perfil no WeCan</h2><p>Personalize seus objetivos de estudo.</p></div></div><h2>Dados pessoais</h2><div class="field-grid">${[['name','Nome','text'],['surname','Sobrenome','text'],['email','E-mail do perfil','email'],['city','Cidade / Estado','text'],['course','Curso de interesse','text']].map(([key,label,type])=>`<div><label for="profile-${key}">${label}</label><input id="profile-${key}" name="${key}" type="${type}" value="${esc(p[key]||'')}" ${key==='name'?'required':''}></div>`).join('')}<div><label for="profile-goal">Meta semanal de estudo (horas)</label><input id="profile-goal" name="goal" type="number" min="1" max="80" value="${Number(p.goal)||5}" required></div></div><div class="form-actions"><button type="reset" class="outline-button">Cancelar</button><button class="primary">Salvar alterações</button></div><p id="student-status" role="status"></p></form>`;}
 if(route==='agenda'){title='Minha agenda';subtitle='Escolha os dias, horários e a duração dos seus estudos.';body=agendaPage();}
 if(route==='meus-simulados'){title='Meus simulados';subtitle='Continue suas provas e acompanhe seus resultados.';body=statCards([['Concluídos',stats.completed.length],['Em andamento',stats.sessions.filter(s=>!s.completed).length],['Questões respondidas',stats.answered]])+`<div class="student-actions"><a class="button" href="#simulados">＋ Fazer novo simulado</a></div>`+(stats.sessions.length?`<div class="student-results">${stats.sessions.map(s=>{const e=exams.find(e=>e.id===s.exam),n=Object.keys(s.answers||{}).length,total=s.total||e.end-e.start+1;return `<article class="panel"><span class="badge">${s.completed?'Concluído':'Em andamento'}</span><h2>${e.title}</h2><p>${n} de ${total} questões respondidas</p><progress max="${total}" value="${n}"></progress>${s.completed?`<p>${s.result.hits} de ${s.result.valid} acertos · ${dateLabel(s.updated)}</p>`:''}<a class="button" href="#prova-${e.id}" data-tentativa-online="${s.tentativaId}">${s.completed?'Rever respostas':'Continuar simulado'} →</a></article>`;}).join('')}</div>`:emptyState('Seu primeiro simulado está esperando','Você ainda não começou uma prova. Escolha uma área e teste seus conhecimentos.','simulados','Escolher simulado'));}
 if(route==='minhas-redacoes'){title='Minhas redações';subtitle='Continue seus textos e revise suas ideias.';body=statCards([['Rascunhos',stats.essays.length],['Em análise',0],['Corrigidas',0]])+`<div class="student-actions"><a class="button" href="#redacao">＋ Escrever nova redação</a></div>`+(stats.essays.length?`<div class="student-results">${stats.essays.map(d=>`<article class="panel"><span class="badge">Rascunho</span><h2>${esc(essayTitle(d.theme))}</h2><p>Salvo em ${dateLabel(d.updated)}</p><a class="button" href="#texto-${esc(d.id)}">Abrir texto →</a></article>`).join('')}</div>`:emptyState('Suas ideias merecem espaço','Você ainda não salvou uma redação. Escolha um tema e comece seu primeiro rascunho.','redacao','Escrever redação'))+`<p class="notice">A correção por IA ainda será integrada. Nenhum texto aparece como corrigido sem avaliação.</p>`;}
  if(route==='progresso'){
    title='Meu progresso';
    subtitle='Acompanhe sua evolução e descubra o que revisar.';
    body=statCards([
      ['Tempo concluído',`${Math.floor(stats.minutes/60)}h ${stats.minutes%60}min`],
      ['Estudos concluídos',lerAgendaWeCan().filter(s=>s.done).length],
      ['Acertos nos simulados',stats.valid?`${Math.round(stats.hits/stats.valid*100)}%`:'—'],
      ['Redações salvas',stats.essays.length]
    ])+desempenhoAreaWeCan(stats)+`
        <section id="wecan-progresso-graficos" class="wecan-progress-analytics">
          <div class="wecan-chart-grid">
            <article class="panel wecan-chart-card">
              <h2>Horas estudadas por dia</h2>
              <p class="wecan-chart-subtitle">Últimos 7 dias</p>
              <div id="wecan-chart-daily" aria-live="polite"><p>Carregando dados...</p></div>
            </article>
            <article class="panel wecan-chart-card">
              <h2>Tempo por disciplina</h2>
              <p class="wecan-chart-subtitle">Últimos 30 dias</p>
              <div id="wecan-chart-subjects" aria-live="polite"><p>Carregando dados...</p></div>
            </article>
          </div>
          <article class="panel wecan-history-card">
            <h2>Atividades recentes</h2>
            <div id="wecan-chart-history" aria-live="polite"><p>Carregando histórico...</p></div>
          </article>
          <p class="wecan-chart-note">Os gráficos consideram os períodos de estudo registrados na sua conta.</p>
        </section>`;
  }if(route==='configuracoes'){title='Configurações';subtitle='Personalize sua experiência de estudo.';const prefs=localRead('wecan-preferences',{});body=`<form id="preferences-form"><div class="student-two"><section class="panel"><h2>☼ Aparência</h2><label>Tema do site</label><div class="setting-options">${[['light','☼ Claro'],['dark','☾ Escuro'],['system','▣ Sistema']].map(([v,t])=>`<label><input type="radio" name="theme" value="${v}" ${(localStorageSafe('wecan-theme')||'dark')===v?'checked':''}>${t}</label>`).join('')}</div><label for="text-size">Tamanho do texto</label><select name="font" id="text-size"><option value="small" ${prefs?.font==='small'?'selected':''}>Pequena</option><option value="medium" ${!['small','large'].includes(prefs?.font)?'selected':''}>Média</option><option value="large" ${prefs?.font==='large'?'selected':''}>Grande</option></select></section><section class="panel"><h2>Privacidade e preferências</h2><label class="check-row"><input type="checkbox" name="ranking" ${prefs?.ranking?'checked':''}>Participar do ranking dos estudantes</label><p>Ao participar, seu primeiro nome e tempo de estudo aparecem na classificacao. Voce pode desativar essa opcao quando quiser.</p><a class="text-link" href="#privacidade">Informações de privacidade →</a></section></div><div class="form-actions"><button class="primary">Salvar preferências</button></div><p id="student-status" role="status"></p></form>${accountSettings()}`;}
 if(route.startsWith('texto-')){const draft=stats.essays.find(d=>String(d.id)===route.slice(6));title='Minha redação';subtitle='Seu rascunho salvo.';body=draft?`<section class="panel"><h2>${esc(essayTitle(draft.theme))}</h2><pre class="saved-essay">${esc(draft.text||'')}</pre><a class="button" href="${esc(essayDraftRoute(draft.id))}">Continuar escrevendo →</a></section>`:emptyState('Texto não encontrado','Escolha um dos seus rascunhos salvos.','minhas-redacoes','Ver minhas redações');}

 if(route === 'minhas-faculdades') {

    title = 'Minhas faculdades';

    subtitle =
        'Organize suas escolhas e planeje seu futuro.';

    body = `
        <section class="panel college-favorites-page">

            <div class="student-actions">
                <a class="button" href="#faculdades">
                    Buscar novas faculdades
                </a>
            </div>

            <div id="wecan-favorite-stats"
                 class="college-metrics">

                <div class="college-metric">
                    <small>Total de favoritas</small>
                    <strong id="wecan-favorite-total">0</strong>
                </div>

                <div class="college-metric">
                    <small>Instituições públicas</small>
                    <strong id="wecan-favorite-public">0</strong>
                </div>

                <div class="college-metric">
                    <small>Instituições privadas</small>
                    <strong id="wecan-favorite-private">0</strong>
                </div>

            </div>

            <label for="wecan-favorite-search">
                Pesquisar minhas faculdades
            </label>

            <input id="wecan-favorite-search"
                   type="search"
                   placeholder="Nome da faculdade ou curso...">

            <p id="wecan-favorite-status"
               role="status"
               aria-live="polite">
                Carregando favoritos...
            </p>

            <div id="wecan-favorite-list"
                 class="college-results">
            </div>

        </section>
    `;
 }

 return studentFrame(route,title,subtitle,body);

}
function localStorageSafe(key){try{return wecanStorage.getItem(key);}catch{return null;}}
function agendaSummary(){const a=lerAgendaWeCan().filter(s=>!s.done).sort((a,b)=>String(a.date).localeCompare(String(b.date))).slice(0,3);return a.length?a.map(s=>`<p><strong>${esc(s.subject||'Estudo')}</strong> · ${dateLabel(s.date)}</p>`).join(''):'<p>Nenhum estudo agendado. Reserve um horário para começar.</p>';}
function agendaPage(){const sessions=lerAgendaWeCan().sort((a,b)=>String(a.date).localeCompare(String(b.date)));return `<div class="agenda-layout"><section class="panel"><h2>Seus estudos</h2>${agendaCalendar(sessions)}${sessions.length?sessions.map((s,i)=>`<article class="session-card"><div><h3>${esc(s.subject||'Estudo')}</h3><p>${esc(s.content||'')} · ${dateLabel(s.date)}</p><small>${Number(s.duration)||60} minutos planejados ${s.done?'· Concluído':''}${s.status==='em_andamento'?`<br><strong data-wecan-timer="${esc(s.inicioReal)}">00:00:00</strong><br><button type="button" class="outline-button" data-cancel-timer="${i}">Cancelar cronômetro</button>`:''}</small></div><div class="session-actions"><button class="outline-button" data-edit-session="${i}" ${s.status==='em_andamento'?'disabled':''}>Editar</button><button class="outline-button" data-done-session="${i}" ${s.done?'disabled':''}>${s.done?'Concluído':s.status==='em_andamento'?'Finalizar':'Iniciar estudo'}</button><button class="outline-button" data-remove-session="${i}" ${s.status==='em_andamento'?'disabled':''} aria-label="Excluir estudo de ${esc(s.subject||'Estudo')}">×</button></div></article>`).join(''):'<p>Você ainda não organizou seus horários. Adicione seu primeiro estudo ao lado.</p>'}</section><form id="student-agenda" class="panel"><h2 id="agenda-form-title">Novo estudo</h2><input type="hidden" name="index" value=""><label for="session-subject">Matéria</label><select name="subject" id="session-subject">${['Português','Inglês','História','Geografia','Biologia','Física','Química','Matemática','Filosofia','Sociologia','Redação','Revisão'].map(s=>`<option>${s}</option>`).join('')}</select><label for="session-content">Conteúdo</label><input name="content" id="session-content" placeholder="Ex.: Função do 2º grau"><label for="session-date">Data e início</label><input name="date" id="session-date" type="datetime-local" required><label for="session-duration">Duração em minutos</label><input name="duration" id="session-duration" type="number" min="10" max="480" step="5" value="60" required><label for="session-notes">Observações</label><textarea name="notes" id="session-notes" rows="3"></textarea><button class="primary">Salvar estudo</button><button type="reset" class="outline-button">Apagar</button><p id="student-status" role="status"></p></form></div>`;}
function rankingPage(){
    return `
    <section class="ranking-page">
        <p class="breadcrumb">
            <a href="#inicio">Início</a> / Ranking
        </p>

        <h1>🏆 Ranking dos alunos</h1>
        <p>Cada atividade é um passo a mais na sua preparação.</p>

        <section class="panel rank-summary">
            <h2>Sua classificação</h2>
            <strong id="ranking-my-position">Carregando...</strong>
        </section>

        <section class="panel">
            <h2>Classificação dos estudantes</h2>

            <div style="display:flex;gap:10px;flex-wrap:wrap;margin:16px 0">
                <button type="button" class="primary"
                    data-ranking-period="geral" aria-pressed="true">
                    Geral
                </button>

                <button type="button" class="outline-button"
                    data-ranking-period="semanal" aria-pressed="false">
                    Semanal
                </button>

                <button type="button" class="outline-button"
                    data-ranking-period="mensal" aria-pressed="false">
                    Mensal
                </button>
            </div>

            <p id="ranking-status" role="status">
                Preparando classificação...
            </p>

            <div id="ranking-list"></div>
        </section>

        <aside class="panel">
            <h2>Continue evoluindo</h2>
            <p>Resolva questões, revise seus erros e mantenha sua rotina.</p>
            <a class="button" href="#progresso">Ver meu progresso →</a>
        </aside>
    </section>`;
}

async function carregarRankingWeCan(periodo = 'geral') {
    const status = document.querySelector('#ranking-status');
    const lista = document.querySelector('#ranking-list');
    const posicao = document.querySelector('#ranking-my-position');

    if (!status || !lista) return;

    status.textContent = 'Carregando classificação...';
    lista.innerHTML = '';

    try {
        const db = window.wecanSupabase;

        if (!db) {
            throw new Error('Conexão com Supabase indisponível.');
        }

        const { data, error } = await db.rpc(
            'consultar_ranking',
            { p_periodo: periodo }
        );

        if (error) throw error;

        const alunos = Array.isArray(data) ? data : [];
        const meuPerfil = alunos.find(a => a.meu_perfil === true);

        if (posicao) {
            posicao.textContent = meuPerfil
                ? `${meuPerfil.posicao}º lugar`
                : 'Ainda não classificado';
        }

        if (!alunos.length) {
            lista.innerHTML = `
                <p>Nenhum estudante classificado neste período.</p>`;
            status.textContent = 'Ranking sem participantes.';
            return;
        }

        const medalhas = {
            1: '🥇',
            2: '🥈',
            3: '🥉'
        };

        lista.innerHTML = alunos.map(aluno => {
            const numero = Number(aluno.posicao) || 0;
            const horas = Number(aluno.total_horas) || 0;
            const totalMinutos = Math.floor(Math.max(0, horas) * 60);
            const horasInteiras = Math.floor(totalMinutos / 60);
            const minutosRestantes = totalMinutos % 60;
            const tempoFormatado = `${horasInteiras}h ${minutosRestantes}min`;
            const nome = esc(String(aluno.nome || 'Estudante'));

            return `
                <article class="panel"
                    style="display:flex;align-items:center;gap:14px;
                    margin-bottom:12px;
                    border:${aluno.meu_perfil
                        ? '2px solid var(--accent, #269cf5)'
                        : '1px solid var(--border, #ddd)'}">

                    <strong style="font-size:22px">
                        ${medalhas[numero] || '#' + numero}
                    </strong>

                    <div style="flex:1">
                        <strong>${nome}</strong>
                        ${aluno.meu_perfil
                            ? '<small style="display:block">Você</small>'
                            : ''}
                    </div>

                    <strong>${tempoFormatado}</strong>
                </article>`;
        }).join('');

        status.textContent =
            `${alunos.length} estudante(s) na classificação.`;

    } catch (erro) {
        console.error('Erro no ranking WeCan:', erro);
        status.textContent =
            'Não foi possível carregar o ranking. Tente novamente.';
        lista.innerHTML = '';
    }
}
function applyStudentPreferences(){const p=localRead('wecan-preferences',{});document.documentElement.dataset.textSize=['small','large'].includes(p?.font)?p.font:'medium';}
applyStudentPreferences();

function bindStudent(route){

    if (route === 'minhas-faculdades') {

        if (
            typeof carregarFaculdadesFavoritasWeCan
            === 'function'
        ) {
            void carregarFaculdadesFavoritasWeCan();
        } else {
            const status = document.querySelector(
                '#wecan-favorite-status'
            );

            if (status) {
                status.textContent =
                    'Preparando a integração dos favoritos.';
            }
        }
    }

    if (
        typeof atualizarContadorFavoritosWeCan
        === 'function'
    ) {
        void atualizarContadorFavoritosWeCan();
    }

    void carregarMetaSemanalWeCan(route);
    if(route === 'progresso') void carregarGraficosProgressoWeCan();
  // WECAN_FOGUINHO_PERFIL
  if (route === 'perfil' && typeof carregarFoguinhoWeCan === 'function') {
    carregarFoguinhoWeCan();
  }

  // WECAN_RANKING_SUPABASE
  if (route === 'ranking') {
    const botoes = document.querySelectorAll('[data-ranking-period]');

    botoes.forEach(botao => {
      botao.addEventListener('click', () => {
        botoes.forEach(outro => {
          const ativo = outro === botao;
          outro.classList.toggle('primary', ativo);
          outro.classList.toggle('outline-button', !ativo);
          outro.setAttribute('aria-pressed', String(ativo));
        });

        carregarRankingWeCan(botao.dataset.rankingPeriod);
      });
    });

    carregarRankingWeCan('geral');
  }

 document.body.classList.toggle('student-route',isStudentRoute(route));
 const headerAccount=document.querySelector('header .account');if(headerAccount){headerAccount.href=activeLocalAccount()?'#painel':'#estudante';const span=headerAccount.querySelector('span');if(span)span.textContent=activeLocalAccount()?studentName():'Área do estudante';}

 const profileForm = document.querySelector('#profile-form');

 if (profileForm) {
   const account = activeLocalAccount();

   profileForm.querySelectorAll('input, button').forEach(el => {
     el.disabled = !account;
   });

   profileForm.querySelectorAll('input').forEach(el => {
     if (el.name !== 'name') el.readOnly = true;
   });

   const status = document.querySelector('#student-status');

   status.textContent = account
     ? 'Voce pode atualizar seu nome. Os demais campos estao em integracao.'
     : 'Entre na sua conta para editar seu perfil.';

   profileForm.addEventListener('submit', async e => {
     e.preventDefault();

     const current = activeLocalAccount();
     if (!current) return;

     const name = String(new FormData(profileForm).get('name') || '').trim();
     if (!name || name.length > 100) {
       status.textContent = 'Informe um nome valido de ate 100 caracteres.';
       return;
     }

     const button = profileForm.querySelector('[type=submit], button.primary');
     if (button) button.disabled = true;

     try {
       const { data, error } = await window.wecanSupabase
         .from('perfis')
         .update({ nome: name })
         .eq('id', current.id)
         .select('id,nome,avatar_url')
         .single();

       if (error) throw error;
       if (activeLocalAccount()?.id !== current.id) return;

       wecanProfile = data;
       render();

       const feedback = document.querySelector('#student-status');
       if (feedback) feedback.textContent = 'Perfil atualizado com sucesso!';
     } catch (error) {
       status.textContent = 'Nao foi possivel atualizar o perfil.';
       console.warn(error.message);
     } finally {
       if (button) button.disabled = false;
     }
   });
 }

 document.querySelector('#previous-week')?.addEventListener('click',()=>{agendaWeekOffset--;render();});
 document.querySelector('#next-week')?.addEventListener('click',()=>{agendaWeekOffset++;render();});
 document.querySelectorAll('[data-new-session-date]').forEach(b=>b.addEventListener('click',()=>{const form=document.querySelector('#student-agenda');form.reset();form.elements.date.value=b.dataset.newSessionDate+'T14:00';document.querySelector('#agenda-form-title').textContent='Novo estudo';form.scrollIntoView({behavior:'smooth',block:'center'});form.elements.content.focus();}));
 const sortedAgenda=()=>lerAgendaWeCan().sort((a,b)=>String(a.date).localeCompare(String(b.date)));
  atualizarEntradaAgendaWeCan(route);
  sincronizarAgendaWeCan();
 const refresh=()=>{render();main.focus();};
 document.querySelector('#student-agenda')?.addEventListener('submit',async e=>{
    e.preventDefault();
    const form=e.currentTarget;
    const v=Object.fromEntries(new FormData(form));
    const anterior=v.index!==''?sortedAgenda()[Number(v.index)]:null;

    await executarAgendaWeCan(async(usuario,db)=>{
        const disciplinas={
            'Português':1,'Matemática':2,'Inglês':3,
            'História':4,'Geografia':5,'Filosofia':6,
            'Sociologia':7,'Biologia':8,'Química':9,'Física':10
        };

        const disciplina=disciplinas[v.subject]||null;
        const conteudo=v.content.trim()||v.subject;

        const registro={
            usuario_id:usuario,
            disciplina_id:disciplina,
            titulo:disciplina?conteudo:`${v.subject}: ${conteudo}`,
            descricao:v.notes||null,
            data_estudo:v.date.slice(0,10),
            horario:v.date.slice(11,16),
            minutos_planejados:Number(v.duration)
        };

        if(v.index!==''&&!anterior)
            throw new Error('Estudo nao encontrado.');

        if(anterior?.done || anterior?.status==="em_andamento")
            throw new Error('Este estudo ja foi concluido.');

        const resposta=anterior
            ?await db.from('agenda_estudos').update(registro)
                .eq('id',anterior.id).eq('usuario_id',usuario)
                .select('id').single()
            :await db.from('agenda_estudos').insert({
                ...registro,status:'pendente'
            }).select('id').single();

        if(resposta.error) throw resposta.error;
    });
 });
 document.querySelectorAll('[data-edit-session]').forEach(button=>button.addEventListener('click',()=>{const i=Number(button.dataset.editSession),s=sortedAgenda()[i],form=document.querySelector('#student-agenda');for(const k of ['subject','content','date','duration','notes'])form.elements[k].value=s[k]??(k==='duration'?60:'');form.elements.index.value=i;document.querySelector('#agenda-form-title').textContent='Editar estudo';form.scrollIntoView({behavior:'smooth',block:'center'});form.elements.content.focus();}));
 document.querySelectorAll('[data-done-session],[data-remove-session]').forEach(button=>button.addEventListener('click',async()=>{
    const concluir=button.dataset.doneSession!==undefined;
    const indice=Number(concluir?button.dataset.doneSession:button.dataset.removeSession);
    const estudo=sortedAgenda()[indice];

    if(!estudo)return;

    if(!concluir&&!confirm('Deseja excluir este estudo?'))return;

    await executarAgendaWeCan(async(usuario,db)=>{
        const sessoes=await db.from('sessoes_estudo')
            .select('id').eq('agenda_id',estudo.id)
            .eq('usuario_id',usuario).limit(1);

        if(sessoes.error)throw sessoes.error;

        // WECAN_AGENDA_CORRIGIDA
        if(sessoes.data.length){
            if(concluir)return;

            const {error}=await db
                .from('agenda_estudos')
                .update({status:'cancelado'})
                .eq('id',estudo.id)
                .eq('usuario_id',usuario)
                .select('id').single();

            if(error)throw error;
            return;
        }

        if(concluir){
    if(estudo.done)return;

    const acao=estudo.status==='em_andamento'
        ?'finalizar':'iniciar';

    const resposta=await db.rpc('controlar_estudo',{
        p_agenda_id:estudo.id,
        p_acao:acao
    });

    if(resposta.error)throw resposta.error;
        // WECAN_ATUALIZA_FOGUINHO_AO_FINALIZAR
        if (acao === 'finalizar' &&
            typeof carregarFoguinhoWeCan === 'function') {
            await carregarFoguinhoWeCan();
        }
 }else{
    if(estudo.status==='em_andamento')
        throw new Error('Cancele o cronometro primeiro.');

    const resposta=await db.from('agenda_estudos')
        .delete()
        .eq('id',estudo.id)
        .eq('usuario_id',usuario)
        .select('id').single();

    if(resposta.error)throw resposta.error;
 }
    });
 }));
 // WECAN_PREFERENCIA_RANKING
 const formularioPrefs = document.querySelector('#preferences-form');

 if(formularioPrefs){
    const usuario = activeLocalAccount()?.id;
    const checkbox = formularioPrefs.elements.ranking;
    const botao = formularioPrefs.querySelector('button.primary');
    const status = formularioPrefs.querySelector('#student-status');

    checkbox.disabled = true;

    let rankingCarregado = false;

    if(usuario){
        botao.disabled = true;

        window.wecanSupabase
            .from('preferencias_usuario')
            .select('participar_ranking')
            .eq('usuario_id',usuario)
            .single()
            .then(({data,error})=>{
                if(!formularioPrefs.isConnected ||
                   activeLocalAccount()?.id !== usuario)return;

                if(error){
                    status.textContent =
                        'Nao foi possivel carregar a preferencia do ranking.';
                    console.error(error);
                }else{
                    checkbox.checked = data.participar_ranking;
                    checkbox.disabled = false;
                    rankingCarregado = true;
                }

                botao.disabled = false;
            });
    }

    formularioPrefs.addEventListener('submit',async e=>{
        e.preventDefault();

        const v = new FormData(formularioPrefs);
        const theme = v.get('theme') || 'dark';

        botao.disabled = true;

        try{
            if(usuario && rankingCarregado){
                if(activeLocalAccount()?.id !== usuario)return;

                const {error} = await window.wecanSupabase
                    .from('preferencias_usuario')
                    .update({
                        participar_ranking: checkbox.checked
                    })
                    .eq('usuario_id',usuario)
                    .select('usuario_id')
                    .single();

                if(error)throw error;
            }

            if(activeLocalAccount()?.id !== usuario &&
               usuario)return;

            const themeSaved = changeTheme(theme);

            const ok = localWrite('wecan-preferences',{
                font:v.get('font'),
                ranking:checkbox.checked
            });

            applyStudentPreferences();

            status.textContent = ok && themeSaved
                ? 'Preferencias salvas.'
                : 'Nem todas as preferencias locais foram salvas.';

            if(usuario && !rankingCarregado){
                status.textContent +=
                    ' A participacao no ranking nao foi alterada.';
            }

        }catch(error){
            console.error(error);
            status.textContent =
                'Nao foi possivel salvar as preferencias.';
        }finally{
            botao.disabled = false;
        }
    });
 }
 document.querySelectorAll('#preferences-form input[name="theme"]').forEach(input=>input.addEventListener('change',()=>{
   const saved=changeTheme(input.value);
   document.querySelector('#student-status').textContent=saved?'Tema atualizado.':'Tema atualizado para esta visita.';
 }));
 document.querySelector('#text-size')?.addEventListener('change',event=>{document.documentElement.dataset.textSize=event.currentTarget.value;});
 document.querySelectorAll('[data-cancel-timer]').forEach(button=>{
    button.addEventListener('click',async()=>{
        const estudo=sortedAgenda()[Number(button.dataset.cancelTimer)];

        if(!estudo)return;

        if(!confirm('Cancelar o cronometro sem registrar horas?'))return;

        await executarAgendaWeCan(async(usuario,db)=>{
            const {error}=await db.rpc('controlar_estudo',{
                p_agenda_id:estudo.id,
                p_acao:'cancelar'
            });

            if(error)throw error;
        });
    });
 });

 atualizarCronometrosWeCan();

 bindAccountSettings();
 const examForm=document.querySelector('#official-exam');if(examForm&&examForm.dataset.native!=='true'){const id=examForm.dataset.exam;const s=readList('wecan-exam-sessions').find(s=>s.exam===id);if(s){Object.entries(s.answers||{}).forEach(([key,value])=>{if(/^q\d+$/.test(key)&&/^[ABCDE]$/.test(value)){const input=examForm.querySelector(`input[name="${key}"][value="${value}"]`);if(input)input.checked=true;}});const lang=document.querySelector('#exam-language');if(lang)lang.value=s.language==='es'?'es':'en';}const saveExam=completed=>{const answers=Object.fromEntries(new FormData(examForm)),language=document.querySelector('#exam-language')?.value||'en',exam=exams.find(e=>e.id===id),list=readList('wecan-exam-sessions').filter(s=>s.exam!==id);list.push({exam:id,answers,language,completed,updated:new Date().toISOString(),result:completed?gradeExam(exam,answers,language):null});localWrite('wecan-exam-sessions',list);};examForm.addEventListener('change',()=>saveExam(false));document.querySelector('#exam-language')?.addEventListener('change',()=>saveExam(false));examForm.addEventListener('submit',()=>saveExam(true));}
}
function agendaCalendar(sessions){const start=new Date();start.setHours(0,0,0,0);start.setDate(start.getDate()-((start.getDay()+6)%7)+agendaWeekOffset*7);const days=Array.from({length:7},(_,i)=>{const d=new Date(start);d.setDate(d.getDate()+i);return d;});const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;return `<div class="week-toolbar"><button class="outline-button" id="previous-week" aria-label="Semana anterior">←</button><h3>${days[0].toLocaleDateString('pt-BR')} – ${days[6].toLocaleDateString('pt-BR')}</h3><button class="outline-button" id="next-week" aria-label="Próxima semana">→</button></div><div class="calendar-scroll"><div class="calendar-week">${days.map(d=>`<div class="calendar-day"><b>${d.toLocaleDateString('pt-BR',{weekday:'short',day:'2-digit',month:'2-digit'})}</b>${sessions.map((s,i)=>String(s.date).startsWith(iso(d))?`<button class="calendar-event" data-edit-session="${i}" ${s.status==='em_andamento'?'disabled':''}><span>${esc(String(s.date).slice(11,16))} · ${Number(s.duration)||60}min</span><strong>${esc(s.subject||'Estudo')}</strong>${s.done?'✓ Concluído':''}</button>`:'').join('')}<button class="calendar-add" data-new-session-date="${iso(d)}" aria-label="Adicionar estudo em ${iso(d)}">＋</button></div>`).join('')}</div></div>`;}



function sairContaEstudanteWeCan(event){
  event.preventDefault();

  const botao = event.currentTarget;

  if(botao.dataset.saindo === 'true') return false;

  botao.dataset.saindo = 'true';
  botao.textContent = 'Saindo...';

  (async()=>{
    try{
      const {error} = await window.wecanSupabase.auth.signOut();

      if(error) throw error;

      wecanUser = null;
      location.hash = '#estudante';
      render();

    }catch(error){
      botao.dataset.saindo = 'false';
      botao.textContent = '↪ Sair da conta';

      alert('Nao foi possivel sair da conta. Tente novamente.');
      console.error('Erro ao sair:',error);
    }
  })();

  return false;
}


// WECAN_AGENDA_SUPABASE
let agendaBancoWeCan = [];
let agendaUsuarioWeCan = null;

async function carregarAgendaWeCan() {
    const db = window.wecanSupabase;
    const usuario = wecanUser?.id;

    if (!db || !usuario) {
        agendaBancoWeCan = [];
        agendaUsuarioWeCan = null;
        return [];
    }

    const { data, error } = await db
        .from('agenda_estudos')
        .select('*, disciplinas(nome)')
        .eq('usuario_id', usuario)
        .order('data_estudo')
        .order('horario')
        .order('id');

    if (error) throw error;

    if (wecanUser?.id !== usuario) return [];

    agendaBancoWeCan = data.filter(item => item.status !== 'cancelado').map(item => ({
        id: item.id,
        subject: item.disciplinas?.nome === 'Língua Portuguesa'
            ? 'Português'
            : item.disciplinas?.nome || (item.titulo.startsWith('Redação: ')?'Redação':'Revisão'),
        content: item.disciplina_id ? item.titulo : item.titulo.replace(/^(Redação|Revisão): /,' ' ).trim(),
        date: item.data_estudo + 'T' +
            (item.horario || '00:00').slice(0, 5),
        duration: item.minutos_planejados,
        notes: item.descricao || '',
        done: item.status === 'concluido',
        inicioReal: item.inicio_real, status: item.status
    }));

    await carregarHorasWeCan(usuario);
    if(wecanUser?.id !== usuario)return [];
    agendaUsuarioWeCan = usuario;

    return agendaBancoWeCan;
}


// WECAN_AGENDA_EVENTOS
let agendaCarregandoWeCan=false;
let agendaOcupadaWeCan=false;

function lerAgendaWeCan(){
    return wecanUser?.id && agendaUsuarioWeCan===wecanUser.id
        ? [...agendaBancoWeCan] : [];
}

function statusAgendaWeCan(mensagem){
    const elemento=document.querySelector('#student-status');
    if(elemento)elemento.textContent=mensagem;
    else console.log(mensagem);
}

async function sincronizarAgendaWeCan(){
    const usuario=wecanUser?.id;

    if(!usuario||agendaCarregandoWeCan||
       agendaUsuarioWeCan===usuario)return;

    agendaCarregandoWeCan=true;

    try{
        await carregarAgendaWeCan();

        if(wecanUser?.id===usuario)render();
    }catch(error){
        console.error(error);
        statusAgendaWeCan('Nao foi possivel carregar a agenda.');
    }finally{
        agendaCarregandoWeCan=false;
    }
}

async function executarAgendaWeCan(operacao){
    const usuario=wecanUser?.id;
    const db=window.wecanSupabase;

    if(!usuario||!db){
        alert('Entre na sua conta para organizar seus estudos.');
        return;
    }

    if(agendaOcupadaWeCan)return;

    agendaOcupadaWeCan=true;

    try{
        await operacao(usuario,db);
        await carregarAgendaWeCan();

        if(wecanUser?.id===usuario){
            render();
            statusAgendaWeCan('Agenda atualizada com sucesso!');
        }
    }catch(error){
        console.error(error);
        statusAgendaWeCan(error.message||'Erro ao atualizar agenda.');
    }finally{
        agendaOcupadaWeCan=false;
    }
}


// WECAN_CRONOMETRO
function atualizarCronometrosWeCan(){
    document.querySelectorAll('[data-wecan-timer]').forEach(el=>{
        const inicio=Date.parse(el.dataset.wecanTimer);

        if(!Number.isFinite(inicio))return;

        const segundos=Math.max(
            0,Math.floor((Date.now()-inicio)/1000)
        );

        const horas=Math.floor(segundos/3600);
        const minutos=Math.floor(segundos%3600/60);
        const resto=segundos%60;

        el.textContent=[horas,minutos,resto]
            .map(n=>String(n).padStart(2,'0'))
            .join(':');
    });
}

setInterval(atualizarCronometrosWeCan,1000);


// WECAN_HORAS_REAIS
let horasUsuarioWeCan=null;
let segundosEstudadosWeCan=0;

async function carregarHorasWeCan(usuario){
    const db=window.wecanSupabase;
    let segundos=0;
    let pagina=0;
    const limite=500;

    while(true){
        const {data,error}=await db
            .from('sessoes_estudo')
            .select('id,inicio,fim')
            .eq('usuario_id',usuario)
            .order('id')
            .range(pagina*limite,(pagina+1)*limite-1);

        if(error)throw error;

        for(const sessao of data){
            const duracao=(
                Date.parse(sessao.fim)-
                Date.parse(sessao.inicio)
            )/1000;

            if(Number.isFinite(duracao)&&duracao>0){
                segundos+=duracao;
            }
        }

        if(data.length<limite)break;

        pagina++;
    }

    if(wecanUser?.id!==usuario)return;

    horasUsuarioWeCan=usuario;
    segundosEstudadosWeCan=segundos;
}

function lerMinutosEstudadosWeCan(){
    if(!wecanUser?.id||
       horasUsuarioWeCan!==wecanUser.id)return 0;

    return Math.floor(segundosEstudadosWeCan/60);
}



// WECAN_ESTUDO_AUTOMATICO
(() => {
    let atividade = null;
    let fila = Promise.resolve();
    let ultimaInteracao = performance.now();

    const disciplinas = {
        portugues: 1,
        matematica: 2,
        ingles: 3,
        historia: 4,
        geografia: 5,
        filosofia: 6,
        sociologia: 7,
        biologia: 8,
        quimica: 9,
        fisica: 10
    };

    function identificarAtividade(){
        const usuario = activeLocalAccount()?.id;
        const rota = location.hash.slice(1);

        if(!usuario || document.hidden) return null;

        if(wecanAdmin === true) return null;

        const topico = rota.match(/^topico-([a-z]+)-(\d+)$/);

        if(topico && disciplinas[topico[1]]){
            const area = getStudyArea(topico[1]);

            if(!area?.topics[Number(topico[2])]) return null;

            return {
                usuario,
                rota,
                origem: 'aula',
                disciplina: disciplinas[topico[1]]
            };
        }

        const prova = document.querySelector('#official-exam');

        if(rota.startsWith('prova-') && prova){
            const resultado = document.querySelector('#native-results');

            if(resultado && !resultado.hidden) return null;

            const salvo = readList('wecan-exam-sessions')
                .find(s => s.exam === prova.dataset.exam);

            if(salvo?.completed) return null;

            return {
                usuario,
                rota,
                origem: 'simulado',
                disciplina: null
            };
        }

        return null;
    }

    function registrarTrecho(sessao, fim){
        if(!sessao) return;

        const inicio = sessao.inicio;

        if(fim - inicio < 1000 ||
           fim - inicio > 60000) return;

        fila = fila.then(async () => {
            if(activeLocalAccount()?.id !== sessao.usuario) return;

            const db = window.wecanSupabase;

            if(!db) return;

            const {data,error} = await db.rpc(
                'registrar_estudo_automatico',
                {
                    p_origem: sessao.origem,
                    p_inicio: new Date(inicio).toISOString(),
                    p_fim: new Date(fim).toISOString(),
                    p_disciplina_id: sessao.disciplina
                }
            );

            if(error) throw error;

            console.log('WeCan - Registro automatico:', {
    aceito: data,
    origem: sessao.origem,
    segundos: (fim - inicio) / 1000
});

            if(data === true){
                await carregarHorasWeCan(sessao.usuario);

                if(activeLocalAccount()?.id !== sessao.usuario) return;

                const rota = location.hash.slice(1);

                if(['painel','progresso'].includes(rota)){
                    render();
                }
            }

        }).catch(error => {
            console.error('WeCan: erro ao registrar estudo',error);
        });
    }

    function encerrar(){
        if(!atividade) return;

        const anterior = atividade;
        atividade = null;

        registrarTrecho(anterior,Date.now());
    }

    function acompanhar(){
        const atual = identificarAtividade();
        const agora = Date.now();

        if(!atual ||
           performance.now() - ultimaInteracao > 300000){
            encerrar();
            return;
        }

        if(atividade &&
           (atividade.rota !== atual.rota ||
            atividade.usuario !== atual.usuario)){
            encerrar();
        }

        if(!atividade){
            atividade = {...atual,inicio:agora};
            return;
        }

        if(agora - atividade.inicio >= 30000){
            const anterior = atividade;

            atividade = {...atual,inicio:agora};

            registrarTrecho(anterior,agora);
        }
    }

    ['pointerdown','keydown','scroll','touchstart'].forEach(evento => {
        document.addEventListener(evento,() => {
            ultimaInteracao = performance.now();
        },{passive:true,capture:true});
    });

    window.addEventListener('hashchange',() => {
        encerrar();
        ultimaInteracao = performance.now();
        setTimeout(acompanhar,0);
    });

    document.addEventListener('visibilitychange',() => {
        if(document.hidden){
            encerrar();
        }else{
            ultimaInteracao = performance.now();
            acompanhar();
        }
    });

    window.addEventListener('pagehide',encerrar);

    setInterval(acompanhar,1000);
})();


let ultimaRotaAgendaWeCan = null;

function atualizarEntradaAgendaWeCan(route){
    if(route !== ultimaRotaAgendaWeCan){
        ultimaRotaAgendaWeCan = route;

        if(['agenda','painel','progresso'].includes(route)){
            agendaUsuarioWeCan = null;
        }
    }
}

// WECAN_METAS_SEMANAIS

function semanaMetaWeCan(){
    const partes = new Intl.DateTimeFormat('en-CA',{
        timeZone:'America/Sao_Paulo',
        year:'numeric',
        month:'2-digit',
        day:'2-digit'
    }).formatToParts(new Date());

    const valor = tipo => Number(
        partes.find(p => p.type === tipo).value
    );

    const data = new Date(Date.UTC(
        valor('year'),
        valor('month') - 1,
        valor('day')
    ));

    data.setUTCDate(
        data.getUTCDate() - (data.getUTCDay()+6)%7
    );

    return data.toISOString().slice(0,10);
}

function formatarMetaWeCan(minutos){
    const total = Math.floor(Number(minutos)||0);

    return `${Math.floor(total/60)}h ${total%60}min`;
}

async function carregarMetaSemanalWeCan(route){
    if(!['painel','progresso','perfil'].includes(route)) return;

    const usuario = activeLocalAccount()?.id;
    const db = window.wecanSupabase;

    if(!usuario || !db || wecanAdmin === true) return;

    const raiz = document.querySelector('#profile-form');

    if(route === 'perfil' && raiz){
        const campo = raiz.querySelector('#profile-goal');

        if(campo){
            campo.readOnly = true;
            campo.removeAttribute('name');

            const aviso = document.createElement('a');
            aviso.href = '#progresso';
            aviso.className = 'text-link';
            aviso.textContent = 'Editar minha meta semanal';

            campo.after(aviso);

            const {data,error} = await db
                .from('metas_estudo')
                .select('minutos_meta')
                .eq('usuario_id',usuario)
                .lte('semana_inicio',semanaMetaWeCan())
                .order('semana_inicio',{ascending:false})
                .limit(1)
                .maybeSingle();

            if(!error && campo.isConnected){
                campo.value = (data?.minutos_meta || 300)/60;
            }
        }

        return;
    }

    const main = document.querySelector('main');

    if(!main || document.querySelector('#wecan-meta-semanal')) return;

    const destino = main.querySelector('.student-content')
        || main.querySelector('.student-two')?.parentElement
        || main;

    const painel = document.createElement('section');

    painel.id = 'wecan-meta-semanal';
    painel.className = 'panel wecan-weekly-goal';

    painel.innerHTML = `
        <div class="wecan-goal-header">
            <div>
                <span class="wecan-goal-eyebrow">SUA ROTINA</span>
                <h2>Minha meta semanal</h2>
                <p>De segunda-feira a domingo</p>
            </div>
        </div>

        <form id="wecan-meta-form" class="wecan-goal-form">
            <div class="wecan-goal-field">
                <label for="wecan-meta-horas">Meta de estudo</label>
                <div class="wecan-goal-input-wrap">
                    <input id="wecan-meta-horas"
                        type="number"
                        min="1" max="80" step="any"
                        value="5" required>
                    <span>horas / semana</span>
                </div>
            </div>
            <button class="primary" type="submit">Salvar meta</button>
        </form>

        <div class="wecan-goal-progress">
            <div class="wecan-goal-progress-heading">
                <span>Tempo estudado</span>
                <strong id="wecan-meta-tempo">Carregando...</strong>
            </div>
            <div class="wecan-goal-track"
                 role="progressbar"
                 aria-label="Progresso da meta semanal"
                 aria-valuemin="0"
                 aria-valuemax="100"
                 aria-valuenow="0">
                <span id="wecan-meta-barra"></span>
            </div>
            <div class="wecan-goal-progress-footer">
                <span id="wecan-meta-status" role="status">Calculando seu progresso...</span>
                <strong id="wecan-meta-percentual">0%</strong>
            </div>
        </div>
    `;

    destino.appendChild(painel);

    const campo = painel.querySelector('#wecan-meta-horas');
    const status = painel.querySelector('#wecan-meta-status');
    const botao = painel.querySelector('button');
    const barra = painel.querySelector('#wecan-meta-barra');
    const trilho = painel.querySelector('.wecan-goal-track');
    const percentualElemento = painel.querySelector('#wecan-meta-percentual');

    campo.disabled = true;
    botao.disabled = true;

    const ativo = () =>
        painel.isConnected &&
        activeLocalAccount()?.id === usuario;

    async function atualizar(){
        const {data,error} = await db.rpc(
            'progresso_meta_semanal'
        );

        if(error) throw error;
        if(!ativo()) return;

        const meta = data?.[0];

        if(!meta){
            throw new Error('Meta semanal nao encontrada.');
        }

        const estudados = Number(meta.minutos_estudados);
        const objetivo = Number(meta.minutos_meta);
        const percentual = Math.max(0, Number(meta.percentual) || 0);
        const percentualVisual = Math.min(100, percentual);

        campo.value = objetivo/60;

        painel.querySelector('#wecan-meta-tempo')
            .textContent =
                `${formatarMetaWeCan(estudados)} / ${formatarMetaWeCan(objetivo)}`;

        barra.style.width = `${percentualVisual}%`;
        trilho.setAttribute('aria-valuenow', String(Math.round(percentualVisual)));
        percentualElemento.textContent = `${Math.round(percentual)}%`;

        status.textContent = percentual >= 100
            ? 'Parabéns! Você atingiu sua meta semanal.'
            : `Faltam ${formatarMetaWeCan(Math.ceil(objetivo-estudados))} para alcançar sua meta.`;
    }

    try{
        const semana = semanaMetaWeCan();

        const {data,error} = await db
            .from('metas_estudo')
            .select('minutos_meta,semana_inicio')
            .eq('usuario_id',usuario)
            .lte('semana_inicio',semana)
            .order('semana_inicio',{ascending:false})
            .limit(1)
            .maybeSingle();

        if(error) throw error;
        if(!ativo()) return;

        if(data?.semana_inicio !== semana){
            const resultado = await db
                .from('metas_estudo')
                .upsert({
                    usuario_id:usuario,
                    semana_inicio:semana,
                    minutos_meta:data?.minutos_meta || 300
                },{
                    onConflict:'usuario_id,semana_inicio',
                    ignoreDuplicates:true
                });

            if(resultado.error) throw resultado.error;
        }

        await atualizar();

        campo.disabled = false;
        botao.disabled = false;

    }catch(error){
        console.error('WeCan: meta semanal',error);
        status.textContent = 'Não foi possível carregar a meta.';
        return;
    }

    painel.querySelector('form')
        .addEventListener('submit',async evento => {
            evento.preventDefault();

            if(!ativo()) return;

            const minutos = Math.round(Number(campo.value)*60);

            if(!Number.isInteger(minutos) ||
               minutos < 60 || minutos > 4800){
                status.textContent = 'Escolha entre 1 e 80 horas.';
                return;
            }

            botao.disabled = true;

            try{
                const {error} = await db
                    .from('metas_estudo')
                    .upsert({
                        usuario_id:usuario,
                        semana_inicio:semanaMetaWeCan(),
                        minutos_meta:minutos
                    },{
                        onConflict:'usuario_id,semana_inicio'
                    });

                if(error) throw error;

                await atualizar();

            }catch(error){
                console.error('WeCan: salvar meta',error);
                status.textContent = 'Não foi possível salvar a meta.';
            }finally{
                botao.disabled = false;
            }
        });
}
// WECAN_GRAFICOS_PROGESSO_SUPABASE
const disciplinasGraficoWeCan = {
    1:'Português',
    2:'Matemática',
    3:'Inglês',
    4:'História',
    5:'Geografia',
    6:'Filosofia',
    7:'Sociologia',
    8:'Biologia',
    9:'Química',
    10:'Física'
};

function formatarDuracaoGraficoWeCan(segundos){
    const total = Math.max(0,Math.floor(Number(segundos)||0));
    if(total < 60) return total ? `${total}s` : '0min';
    return formatarMetaWeCan(Math.floor(total/60));
}

function criarDiasGraficoWeCan(agora){
    const hoje = new Date(
        agora.getFullYear(),
        agora.getMonth(),
        agora.getDate()
    );

    return Array.from({length:7},(_,indice)=>{
        const inicio = new Date(hoje);
        inicio.setDate(hoje.getDate() - (6-indice));
        const fim = new Date(inicio);
        fim.setDate(fim.getDate()+1);

        return {
            inicio,
            fim,
            dia: inicio.toLocaleDateString('pt-BR',{weekday:'short'}).replace('.',''),
            data: inicio.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'}),
            segundos: 0
        };
    });
}

async function carregarGraficosProgressoWeCan(){
    const raiz = document.querySelector('#wecan-progresso-graficos');
    if(!raiz || raiz.dataset.carregando === 'true') return;

    const usuario = activeLocalAccount()?.id;
    const db = window.wecanSupabase;

    const diario = raiz.querySelector('#wecan-chart-daily');
    const disciplinas = raiz.querySelector('#wecan-chart-subjects');
    const historico = raiz.querySelector('#wecan-chart-history');

    if(!usuario || !db){
        const mensagem = '<p>Entre na sua conta para visualizar seus gráficos de estudo.</p>';
        diario.innerHTML = mensagem;
        disciplinas.innerHTML = mensagem;
        historico.innerHTML = mensagem;
        return;
    }

    raiz.dataset.carregando = 'true';

    try{
        const agora = new Date();
        const agoraMs = agora.getTime();
        const inicioJanela = new Date(
            agora.getFullYear(),
            agora.getMonth(),
            agora.getDate()
        );
        inicioJanela.setDate(inicioJanela.getDate()-29);

        const {data,error} = await db
            .from('sessoes_estudo')
            .select('id,inicio,fim,origem,disciplina_id')
            .eq('usuario_id',usuario)
            .gte('fim',inicioJanela.toISOString())
            .lt('inicio',agora.toISOString())
            .order('inicio',{ascending:false})
            .limit(500);

        if(error) throw error;
        if(!raiz.isConnected || activeLocalAccount()?.id !== usuario) return;

        const sessoes = Array.isArray(data) ? data : [];
        const dias = criarDiasGraficoWeCan(agora);
        const porDisciplina = new Map();

        const sessoesValidas = sessoes.filter(sessao=>{
            const inicio = Date.parse(sessao.inicio);
            const fim = Math.min(Date.parse(sessao.fim),agoraMs);
            return Number.isFinite(inicio) &&
                Number.isFinite(fim) &&
                fim > inicio &&
                inicio < agoraMs &&
                fim > inicioJanela.getTime();
        });

        sessoesValidas.forEach(sessao=>{
            const inicioOriginal = Date.parse(sessao.inicio);
            const fim = Math.min(Date.parse(sessao.fim),agoraMs);
            const inicio = Math.max(inicioOriginal,inicioJanela.getTime());
            const segundos = Math.max(0,(fim-inicio)/1000);

            if(segundos <= 0) return;

            let nomeDisciplina = disciplinasGraficoWeCan[Number(sessao.disciplina_id)];
            if(!nomeDisciplina){
                nomeDisciplina = sessao.origem === 'simulado'
                    ? 'Simulados'
                    : 'Outros estudos';
            }

            porDisciplina.set(
                nomeDisciplina,
                (porDisciplina.get(nomeDisciplina)||0)+segundos
            );

            dias.forEach(dia=>{
                const inicioDia = dia.inicio.getTime();
                const fimDia = dia.fim.getTime();
                const sobreposicaoInicio = Math.max(inicioOriginal,inicioDia);
                const sobreposicaoFim = Math.min(fim,fimDia);

                if(sobreposicaoFim > sobreposicaoInicio){
                    dia.segundos += (sobreposicaoFim-sobreposicaoInicio)/1000;
                }
            });
        });

        const maxDia = Math.max(0,...dias.map(dia=>dia.segundos));
        diario.innerHTML = `
            <div class="wecan-daily-chart" role="img"
                 aria-label="Tempo de estudo registrado em cada um dos últimos sete dias">
                ${dias.map(dia=>{
                    const altura = maxDia > 0
                        ? Math.max(0,Math.round(dia.segundos/maxDia*100))
                        : 0;
                    return `
                        <div class="wecan-day-column">
                            <span class="wecan-day-value">${formatarDuracaoGraficoWeCan(dia.segundos)}</span>
                            <div class="wecan-day-track">
                                <span class="wecan-day-fill" style="height:${altura}%"></span>
                            </div>
                            <span class="wecan-day-label">${esc(dia.dia)}<small>${esc(dia.data)}</small></span>
                        </div>`;
                }).join('')}
            </div>`;

        const rankingDisciplinas = [...porDisciplina.entries()]
            .filter(([,segundos])=>segundos>0)
            .sort((a,b)=>b[1]-a[1])
            .slice(0,10);
        const maxDisciplina = Math.max(0,...rankingDisciplinas.map(item=>item[1]));

        disciplinas.innerHTML = rankingDisciplinas.length
            ? `<div class="wecan-subject-chart">
                ${rankingDisciplinas.map(([nome,segundos])=>{
                    const largura = maxDisciplina > 0
                        ? Math.max(2,Math.round(segundos/maxDisciplina*100))
                        : 0;
                    return `
                        <div class="wecan-subject-row">
                            <span>${esc(nome)}</span>
                            <div class="wecan-subject-track" role="progressbar"
                                 aria-label="Tempo de estudo em ${esc(nome)}"
                                 aria-valuemin="0" aria-valuemax="100"
                                 aria-valuenow="${largura}">
                                <span style="width:${largura}%"></span>
                            </div>
                            <strong>${formatarDuracaoGraficoWeCan(segundos)}</strong>
                        </div>`;
                }).join('')}
               </div>`
            : '<p class="wecan-chart-empty">Ainda não há tempo registrado por disciplina nos últimos 30 dias.</p>';

        historico.innerHTML = sessoesValidas.length
            ? `<div class="wecan-history-list">
                ${sessoesValidas.slice(0,8).map(sessao=>{
                    const nome = disciplinasGraficoWeCan[Number(sessao.disciplina_id)]
                        || (sessao.origem === 'simulado' ? 'Simulado' : 'Estudo');
                    const segundos = Math.max(
                        0,
                        (Math.min(Date.parse(sessao.fim),agoraMs)-Date.parse(sessao.inicio))/1000
                    );
                    const tipo = sessao.origem === 'simulado' ? 'Simulado' : 'Aula';
                    return `
                        <div class="wecan-history-item">
                            <div>
                                <strong>${esc(nome)}</strong>
                                <small>${tipo} · ${dateLabel(sessao.inicio)}</small>
                            </div>
                            <span>${formatarDuracaoGraficoWeCan(segundos)}</span>
                        </div>`;
                }).join('')}
               </div>`
            : '<p class="wecan-chart-empty">Nenhuma atividade registrada nos últimos 30 dias. Quando você estudar, seu histórico aparecerá aqui.</p>';

    }catch(error){
        console.error('WeCan: erro ao carregar gráficos de progresso',error);
        if(raiz.isConnected){
            diario.innerHTML = '<p>Não foi possível carregar o gráfico semanal.</p>';
            disciplinas.innerHTML = '<p>Não foi possível carregar o tempo por disciplina.</p>';
            historico.innerHTML = '<p>Não foi possível carregar o histórico de atividades.</p>';
        }
    }finally{
        if(raiz.isConnected) raiz.dataset.carregando = 'false';
    }
}
