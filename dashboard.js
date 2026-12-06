// Tema global: funciona em todas as telas e preserva a escolha no navegador.
const themeButton = document.querySelector('#theme-toggle');
function syncThemeButton(){
  const isLight = document.documentElement.dataset.theme === 'light';
  themeButton.setAttribute('aria-label', isLight ? 'Ativar tema escuro' : 'Ativar tema claro');
  themeButton.setAttribute('aria-pressed', String(isLight));
  themeButton.title = isLight ? 'Mudar para tema escuro' : 'Mudar para tema claro';
}
const systemTheme = window.matchMedia('(prefers-color-scheme: light)');
function applyTheme(choice){
  document.documentElement.dataset.theme = choice === 'system'
    ? (systemTheme.matches ? 'light' : 'dark')
    : choice;
  const radio = document.querySelector(`input[name="theme"][value="${choice}"]`);
  if (radio) radio.checked = true;
  syncThemeButton();
}
function changeTheme(choice){
  applyTheme(choice);
  try {
    wecanStorage.setItem('wecan-theme',choice);
    return true;
  } catch { return false; }
}
themeButton.addEventListener('click',()=>{
  changeTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
});
systemTheme.addEventListener('change',()=>{
  if(localStorageSafe('wecan-theme') === 'system') applyTheme('system');
});
syncThemeButton();

const dashboardIcon = (name) => {
  const paths={
    chat:'<path d="M21 11a9 9 0 0 1-9 9H3l1-5a9 9 0 1 1 17-4Z"/><path d="M8 11h.1m4 0h.1m4 0h.1"/>',
    edit:'<path d="m4 16-1 5 5-1L21 7l-4-4L4 16Zm10-10 4 4M5 15l4 4"/>',
    calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 2v6m10-6v6M3 11h18m-14 4h2m3 0h2m3 0h1M7 18h2m3 0h2"/>',
    target:'<circle cx="11" cy="13" r="9"/><circle cx="11" cy="13" r="5"/><path d="m11 13 10-10m-4 0h4v4"/>',
    trophy:'<path d="M7 3h10v7a5 5 0 0 1-10 0V3Zm0 2H3v4a4 4 0 0 0 4 4m10-8h4v4a4 4 0 0 1-4 4M12 15v6m-4 0h8"/>',
    chart:'<path d="M4 20v-7m8 7V7m8 13V2"/>',
    pin:'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2"/>',
    cap:'<path d="m1 8 11-5 11 5-11 5L1 8Zm5 3v6c4 3 8 3 12 0v-6m5-3v10"/>',
    bulb:'<path d="M8 16a7 7 0 1 1 8 0v3H8v-3Zm1 6h6M9 7c1-2 3-2 4-2"/>'
  };
  return `<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]||paths.chat}</svg>`;
};
const capArt=()=>`<svg class="cap-art" viewBox="0 0 380 240" fill="none" aria-hidden="true"><defs><linearGradient id="cover" x2="1" y2="1"><stop stop-color="#168dff"/><stop offset="1" stop-color="#0639a7"/></linearGradient></defs><g transform="rotate(-9 200 150)"><path d="m45 170 230-15 64 30-236 20Z" fill="#087dce"/><path d="m49 180 226-13 58 22v24l-230 11-54-23Z" fill="#ccedff"/><path d="m49 197 54 27 230-11v9l-230 12-58-27Z" fill="#0852ce"/><path d="m72 125 206-15 49 28-214 20Z" fill="url(#cover)"/><path d="m76 137 200-16 43 22v25l-206 17-37-24Z" fill="#eef6ff"/><path d="m76 156 37 20 206-17v12l-206 18-39-22Z" fill="#1765ea"/><path d="m118 62 126-5 7 57c-24 29-110 20-128-3Z" fill="#062257"/><path d="M66 59 220 17l136 55-148 40L66 59Z" fill="#0848aa" stroke="#428dff" stroke-width="2"/><path d="m216 63 71 18v55" stroke="#ffd456" stroke-width="4"/><path d="m282 135-5 30h20l-5-30" fill="#ffce3c"/></g></svg>`;
const ticks=items=>`<ul class="benefits">${items.map(t=>`<li><span>✓</span>${t}</li>`).join('')}</ul>`;
function practiceCard(title,description,icon,route,items,button){return `<article class="practice-card"><div class="mini-head"><span class="app-icon ${icon==='edit'?'teal':'electric'}">${dashboardIcon(icon)}</span><div><h3>${title}</h3><p>${description}</p></div></div>${ticks(items)}<a class="button" href="#${route}">${button} →</a></article>`;}
function dashboardHome(){
  const ordered=Object.entries(curriculum);
  return `<div class="dashboard"><section class="dash-hero"><div class="hero-title"><h1>Seu próximo passo<br>é a <em>aprovação.</em></h1><p>Aprenda, pratique e organize sua jornada até a universidade.</p></div>${capArt()}${collegeSearchInterface()}</section>
  <div class="dashboard-columns"><div class="main-column"><section class="panel support-panel"><h2>Conte com apoio para aprender</h2><p>Conheça os espaços de apoio planejados para o WeCan.</p><div class="support-grid"><article class="practice-card"><div class="mini-head"><span class="app-icon green">${dashboardIcon('chat')}</span><div><h3>Professores no WhatsApp</h3><p>Apoio e troca de conhecimentos.</p></div></div><a class="button" href="#professores">Ver grupo →</a></article><article class="practice-card"><div class="mini-head"><span class="app-icon orange">${dashboardIcon('trophy')}</span><div><h3>Ranking dos alunos</h3><p>Acompanhe sua evolução.</p></div></div><p class="coming">Disponível após integrar contas</p><a class="button" href="#ranking">Ver ranking →</a></article></div></section>
  <section class="panel"><h2>Pratique e evolua para o ENEM</h2><p>Simulados e redação para avançar na sua preparação.</p><div class="practice-grid">${practiceCard('Simulados','Comece com questões e confira seus acertos.','chat','simulados',['Provas do ENEM e da UNESP','Correção por questão','Resultado ao finalizar'],'Praticar agora')}${practiceCard('Redação','Organize suas ideias em um espaço para escrever.','edit','redacao',['Tema de prática','Contador de palavras','Rascunho salvo neste navegador'],'Começar a escrever')}</div></section>
  <section class="panel disciplines-panel"><div class="panel-title"><div><h2>Explore por disciplina</h2><p>Escolha uma matéria e comece a aprender.</p></div><a class="outline-link" href="#aulas">Ver todas as disciplinas →</a></div><div class="dash-disciplines">${ordered.map(([key,discipline])=>`<a class="dash-discipline" href="#area-${key}"><span class="app-icon ${discipline.tone}">${subjectIcon(discipline.icon)}</span><h3>${discipline.title}</h3><span>Explorar conteúdos →</span></a>`).join('')}</div></section></div>
  <aside class="side-column" aria-label="Organização de estudos"><section class="panel"><h2 class="side-title">${dashboardIcon('chart')}Sua jornada de estudos</h2><div class="inset streak" id="wecan-streak" aria-live="polite">
<strong>🔥 Um passo por dia</strong>
<p id="streak-message">Carregando sua sequência...</p>
<div class="streak-summary">
<span><b id="streak-current">0</b> dias seguidos</span>
<span>Recorde: <b id="streak-best">0</b></span>
</div>
<div class="week" id="streak-week" aria-label="Dias da semana">
${['S','T','Q','Q','S','S','D'].map((d,i)=>`<span data-week-day="${i}"><i></i>${d}</span>`).join('')}
</div>
</div></section>
  <section class="panel"><h2 class="side-title">${dashboardIcon('calendar')}Agenda de estudos</h2><div class="inset"><h3>Sua próxima sessão</h3><div id="agenda-list"></div><form id="agenda-form"><label for="agenda-subject">Matéria</label><select id="agenda-subject">${ordered.map(([,discipline])=>`<option>${discipline.title}</option>`).join('')}</select><label for="agenda-date">Dia e horário</label><input id="agenda-date" type="datetime-local" required><button class="primary">＋ Adicionar à agenda</button></form><p id="agenda-status" role="status"></p><small>Agenda salva apenas neste navegador.</small></div></section>
  <section class="panel"><h2 class="side-title">${dashboardIcon('target')}Desafio semanal</h2><div class="inset"><h3>Comece praticando</h3><p>Resolva o minissimulado e descubra o que você já sabe.</p><a class="button" href="#simulados">Resolver questões →</a></div></section>
  <section class="panel tip-panel"><h2 class="side-title">${dashboardIcon('bulb')}Dica da semana</h2><div class="inset"><blockquote>“A disciplina de hoje constrói a aprovação de amanhã.”</blockquote>${capArt()}</div></section></aside></div></div>`;
}
function bindDashboard(){
  carregarFoguinhoWeCan();
  const list=document.querySelector('#agenda-list');
  if(list){
    let sessions=[];try{const saved=JSON.parse(wecanStorage.getItem('wecan-agenda')||'[]');if(Array.isArray(saved))sessions=saved.filter(s=>s&&typeof s.subject==='string'&&typeof s.date==='string'&&!isNaN(new Date(s.date))).slice(0,20);}catch{}
    const draw=()=>{list.replaceChildren();if(!sessions.length){const p=document.createElement('p');p.textContent='Nenhum estudo agendado. Planeje seu primeiro horário.';list.append(p);}sessions.forEach((s,i)=>{const row=document.createElement('div');row.className='agenda-session';const text=document.createElement('span');text.textContent=`${s.subject} · ${new Date(s.date).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})}`;const remove=document.createElement('button');remove.type='button';remove.textContent='×';remove.setAttribute('aria-label',`Remover estudo de ${s.subject}`);remove.onclick=()=>{sessions.splice(i,1);persist();draw();};row.append(text,remove);list.append(row);});};
    const persist=()=>{try{wecanStorage.setItem('wecan-agenda',JSON.stringify(sessions));document.querySelector('#agenda-status').textContent='Agenda atualizada.';}catch{document.querySelector('#agenda-status').textContent='O navegador bloqueou o salvamento. Anote seu horário para não perder.';}};
    draw();document.querySelector('#agenda-form').addEventListener('submit',e=>{e.preventDefault();if(sessions.length>=20){document.querySelector('#agenda-status').textContent='Limite de 20 sessões. Remova uma para adicionar outra.';return;}sessions.push({subject:document.querySelector('#agenda-subject').value,date:document.querySelector('#agenda-date').value});sessions.sort((a,b)=>a.date.localeCompare(b.date));persist();draw();});
  }
}


async function carregarFoguinhoWeCan() {
    const cartao = document.querySelector('#wecan-streak');
    if (!cartao) return;

    const mensagem = cartao.querySelector('#streak-message');
    const atualEl = cartao.querySelector('#streak-current');
    const melhorEl = cartao.querySelector('#streak-best');
    const semana = cartao.querySelector('#streak-week');

    const usuario = wecanUser?.id;
    const db = window.wecanSupabase;

    if (!usuario || !db) {
        mensagem.textContent = 'Entre na sua conta para acompanhar sua sequência.';
        return;
    }

    try {
        const registros = [];
        const limite = 500;

        for (let pagina = 0; ; pagina++) {
            const { data, error } = await db
                .from('sessoes_estudo')
                .select('inicio,fim')
                .eq('usuario_id', usuario)
                .not('fim', 'is', null)
                .order('inicio', { ascending: true })
                .range(pagina * limite, (pagina + 1) * limite - 1);

            if (error) throw error;

            registros.push(...(data || []));

            if (!data || data.length < limite) break;
        }

        if (wecanUser?.id !== usuario) return;

        const chaveData = data => [
            data.getFullYear(),
            String(data.getMonth() + 1).padStart(2, '0'),
            String(data.getDate()).padStart(2, '0')
        ].join('-');

        const diasEstudados = new Set();

        registros.forEach(sessao => {
            const inicio = new Date(sessao.inicio);
            const fim = new Date(sessao.fim);

            if (
                Number.isFinite(inicio.getTime()) &&
                Number.isFinite(fim.getTime()) &&
                fim > inicio &&
                fim <= new Date()
            ) {
                diasEstudados.add(chaveData(inicio));
            }
        });

        const hoje = new Date();
        hoje.setHours(0, 0, 0, 0);

        const ontem = new Date(hoje);
        ontem.setDate(ontem.getDate() - 1);

        let cursor = diasEstudados.has(chaveData(hoje))
            ? new Date(hoje)
            : diasEstudados.has(chaveData(ontem))
                ? new Date(ontem)
                : null;

        let sequencia = 0;

        while (cursor && diasEstudados.has(chaveData(cursor))) {
            sequencia++;
            cursor.setDate(cursor.getDate() - 1);
        }

        let recorde = 0;
        let sequenciaHistorica = 0;
        let anterior = null;

        [...diasEstudados].sort().forEach(chave => {
            const [ano, mes, dia] = chave.split('-').map(Number);
            const data = new Date(ano, mes - 1, dia);

            if (anterior) {
                const seguinte = new Date(anterior);
                seguinte.setDate(seguinte.getDate() + 1);

                sequenciaHistorica =
                    chaveData(seguinte) === chave
                        ? sequenciaHistorica + 1
                        : 1;
            } else {
                sequenciaHistorica = 1;
            }

            recorde = Math.max(recorde, sequenciaHistorica);
            anterior = data;
        });

        atualEl.textContent = sequencia;
        melhorEl.textContent = recorde;

        const inicioSemana = new Date(hoje);
        inicioSemana.setDate(
            hoje.getDate() - ((hoje.getDay() + 6) % 7)
        );

        semana.querySelectorAll('[data-week-day]').forEach(elemento => {
            const indice = Number(elemento.dataset.weekDay);
            const dia = new Date(inicioSemana);

            dia.setDate(inicioSemana.getDate() + indice);

            const estudou = diasEstudados.has(chaveData(dia));

            elemento.classList.toggle('is-studied', estudou);

            elemento.title =
                `${dia.toLocaleDateString('pt-BR')}: ` +
                (estudou ? 'Estudo registrado' : 'Sem estudo registrado');

            elemento.setAttribute(
                'aria-label',
                `${dia.toLocaleDateString('pt-BR', { weekday: 'long' })}: ` +
                (estudou ? 'Estudou' : 'Não estudou')
            );
        });

        const estudouHoje = diasEstudados.has(chaveData(hoje));

        if (!diasEstudados.size) {
            mensagem.textContent = 'Registre seu primeiro estudo para acender o foguinho!';
        } else if (estudouHoje) {
            mensagem.textContent = 'Você estudou hoje! Continue mantendo o ritmo.';
        } else if (sequencia > 0) {
            mensagem.textContent = 'Sua sequência está ativa. Estude hoje para mantê-la!';
        } else {
            mensagem.textContent = 'Sua sequência anterior foi interrompida. Vamos começar outra!';
        }

    } catch (error) {
        console.error('Erro ao carregar foguinho WeCan:', error);
        mensagem.textContent = 'Não foi possível carregar sua sequência agora.';
    }
}



function collegeSearchInterface(){
    return `<div class="college-box">
<h2>Encontre a faculdade ideal para você</h2>

<form id="college-search" class="wecan-college-form">

    <div class="college-field">
        <label for="course">
            ${dashboardIcon('cap')} Curso desejado
        </label>

        <select id="course" required>
            <option value="">Carregando cursos...</option>
        </select>
    </div>

    <div class="college-field">
        <label for="city">
            ${dashboardIcon('pin')} Sua cidade ou CEP
        </label>

        <input id="city"
               placeholder="Ex.: São Paulo, SP ou CEP">

        <button class="location-link"
                type="button"
                id="use-location">
            Usar minha localização
        </button>

        <small>Localização opcional.</small>
    </div>

    <div class="college-field">
        <label for="college-category">
            Tipo de instituição
        </label>

        <select id="college-category">
            <option value="todas">Todas</option>
            <option value="publica">Pública</option>
            <option value="privada">Privada</option>
        </select>
    </div>

    <div class="college-field">
        <label for="college-modality">
            Modalidade
        </label>

        <select id="college-modality">
            <option value="">Todas</option>
            <option value="presencial">Presencial</option>
            <option value="ead">EAD</option>
            <option value="semipresencial">
                Semipresencial
            </option>
        </select>
    </div>

    <div class="college-field">
        <label for="college-price">
            Mensalidade máxima (R$)
        </label>

        <input id="college-price"
               type="number"
               min="0"
               step="0.01"
               placeholder="Sem limite">

        <small>Informe 0 para cursos gratuitos.</small>
    </div>

    <div class="college-field">
        <label for="college-radius">
            Distância máxima
        </label>

        <select id="college-radius">
            <option value="">Sem limite</option>
            <option value="5">5 km</option>
            <option value="10">10 km</option>
            <option value="25">25 km</option>
            <option value="50">50 km</option>
            <option value="100">100 km</option>
            <option value="200">200 km</option>
        </select>
    </div>

    <div class="college-field">
        <label for="college-priority">
            Priorizar resultados por
        </label>

        <select id="college-priority">
            <option value="distancia">Proximidade</option>
            <option value="qualidade">
                Qualidade acadêmica
            </option>
            <option value="preco">
                Menor mensalidade
            </option>
        </select>
    </div>

    <div class="college-field college-search-action">
        <button class="primary" type="submit" disabled>
            Buscar faculdades
        </button>
    </div>

</form>

<p class="college-status"
   id="college-status"
   role="status">
    Consulte cursos e instituições do estado de São Paulo.
</p>

</div>`;
}

function collegesPage(){
    return page(
        'Encontre sua faculdade',
        'Explore oportunidades de ensino superior no estado de São Paulo.',
        collegeSearchInterface()
    );
}
