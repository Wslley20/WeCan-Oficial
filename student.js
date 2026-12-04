// Dados de estudo locais, disponíveis também para visitantes.
let agendaWeekOffset=0;
const studentRoutes=new Set(['painel','perfil','agenda','meus-simulados','minhas-redacoes','progresso','configuracoes','ranking']);
const studentMenu=[['painel','⌂','Visão geral'],['perfil','♙','Meu perfil'],['agenda','▦','Minha agenda'],['meus-simulados','▤','Meus simulados'],['minhas-redacoes','✎','Minhas redações'],['progresso','▥','Meu progresso'],['configuracoes','⚙','Configurações']];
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
function localStats(){const sessions=readList('wecan-exam-sessions').filter(s=>exams.some(e=>e.id===s.exam));const completed=sessions.filter(s=>s.completed&&s.result);const agenda=readList('wecan-agenda').filter(s=>s.done);const minutes=agenda.reduce((n,s)=>n+(Number(s.duration)||60),0);const answered=sessions.reduce((n,s)=>n+Object.keys(s.answers||{}).length,0);const hits=completed.reduce((n,s)=>n+(Number(s.result.hits)||0),0),valid=completed.reduce((n,s)=>n+(Number(s.result.valid)||0),0);return{sessions,completed,minutes,answered,hits,valid,essays:savedEssays()};}
function statCards(stats){return `<div class="student-stats">${stats.map(([label,value])=>`<article class="panel"><span>${label}</span><strong>${value}</strong></article>`).join('')}</div>`;}
function studentFrame(route,title,subtitle,content){const p=profileData(),name=studentName();return `<div class="student-shell"><aside class="student-sidebar"><div class="student-identity"><span class="avatar">${esc(name.charAt(0).toUpperCase())}</span><div><strong>${esc(name)} ${esc(p.surname||'')}</strong><small>${activeLocalAccount()?'Perfil de estudante':'Visitante'}</small></div></div><nav aria-label="Menu do estudante">${studentMenu.map(([r,i,t])=>`<a href="#${r}" ${r===route?'aria-current="page"':''}><span aria-hidden="true">${i}</span>${t}</a>`).join('')}<a href="#inicio">↩ Voltar ao início</a>${activeLocalAccount()?`<a href="#estudante" onclick="return sairContaEstudanteWeCan(event)">↪ Sair da conta</a>`:`<a href="#estudante">♙ Tela de login</a>`}</nav></aside><section class="student-content"><p class="breadcrumb"><a href="#inicio">Início</a> / <a href="#painel">Área do estudante</a> / ${title}</p><div class="student-title"><div><h1>${title}</h1><p>${subtitle}</p></div></div>${content}<p class="local-note">A conta utiliza autenticacao online. Os registros de estudo ainda ficam neste navegador.</p></section></div>`;}
function studentPage(route){const stats=localStats(),p=profileData();
 if(route==='ranking')return rankingPage();
 let title='',subtitle='',body='';
 if(route==='painel'){title=`Olá, ${esc(studentName())}!`;subtitle='Seu futuro começa com o que você aprende hoje.';body=statCards([['Tempo de estudo concluído',`${Math.floor(stats.minutes/60)}h ${stats.minutes%60}min`],['Questões respondidas',stats.answered],['Simulados concluídos',stats.completed.length],['Redações salvas',stats.essays.length]])+(!stats.answered&&!stats.minutes&&!stats.essays.length?emptyState('Sua jornada começa agora!','Você ainda não registrou atividades. Escolha uma disciplina, faça seu primeiro simulado ou escreva uma redação.'): `<section class="panel"><h2>Continue evoluindo</h2><p>Cada atividade ajuda você a descobrir o que revisar.</p><a class="button" href="#meus-simulados">Ver meus simulados →</a></section>`)+`<div class="student-two"><section class="panel"><h2>Sua agenda</h2>${agendaSummary()}<a class="button" href="#agenda">Abrir minha agenda →</a></section><section class="panel"><h2>Precisa de apoio?</h2><p>Organize suas dúvidas e dê o próximo passo.</p><a class="button" href="#professores">Ver grupo de professores →</a></section></div>`;}
 if(route==='perfil'){title='Meu perfil';subtitle='Mantenha seus dados e objetivos de estudo atualizados.';body=`<form id="profile-form" class="panel"><div class="profile-avatar"><span class="avatar large">${esc(studentName().charAt(0).toUpperCase())}</span><div><h2>Seu perfil no WeCan</h2><p>Personalize seus objetivos de estudo.</p></div></div><h2>Dados pessoais</h2><div class="field-grid">${[['name','Nome','text'],['surname','Sobrenome','text'],['email','E-mail do perfil','email'],['city','Cidade / Estado','text'],['course','Curso de interesse','text']].map(([key,label,type])=>`<div><label for="profile-${key}">${label}</label><input id="profile-${key}" name="${key}" type="${type}" value="${esc(p[key]||'')}" ${key==='name'?'required':''}></div>`).join('')}<div><label for="profile-goal">Meta semanal de estudo (horas)</label><input id="profile-goal" name="goal" type="number" min="1" max="80" value="${Number(p.goal)||5}" required></div></div><div class="form-actions"><button type="reset" class="outline-button">Cancelar</button><button class="primary">Salvar alterações</button></div><p id="student-status" role="status"></p></form>`;}
 if(route==='agenda'){title='Minha agenda';subtitle='Escolha os dias, horários e a duração dos seus estudos.';body=agendaPage();}
 if(route==='meus-simulados'){title='Meus simulados';subtitle='Continue suas provas e acompanhe seus resultados.';body=statCards([['Concluídos',stats.completed.length],['Em andamento',stats.sessions.filter(s=>!s.completed).length],['Questões respondidas',stats.answered]])+`<div class="student-actions"><a class="button" href="#simulados">＋ Fazer novo simulado</a></div>`+(stats.sessions.length?`<div class="student-results">${stats.sessions.map(s=>{const e=exams.find(e=>e.id===s.exam),n=Object.keys(s.answers||{}).length,total=e.end-e.start+1;return `<article class="panel"><span class="badge">${s.completed?'Concluído':'Em andamento'}</span><h2>${e.title}</h2><p>${n} de ${total} questões respondidas</p><progress max="${total}" value="${n}"></progress>${s.completed?`<p>${s.result.hits} de ${s.result.valid} acertos · ${dateLabel(s.updated)}</p>`:''}<a class="button" href="#prova-${e.id}">${s.completed?'Rever respostas':'Continuar simulado'} →</a></article>`;}).join('')}</div>`:emptyState('Seu primeiro simulado está esperando','Você ainda não começou uma prova. Escolha uma área e teste seus conhecimentos.','simulados','Escolher simulado'));}
 if(route==='minhas-redacoes'){title='Minhas redações';subtitle='Continue seus textos e revise suas ideias.';body=statCards([['Rascunhos',stats.essays.length],['Em análise',0],['Corrigidas',0]])+`<div class="student-actions"><a class="button" href="#redacao">＋ Escrever nova redação</a></div>`+(stats.essays.length?`<div class="student-results">${stats.essays.map(d=>`<article class="panel"><span class="badge">Rascunho</span><h2>${esc(essayTitle(d.theme))}</h2><p>Salvo em ${dateLabel(d.updated)}</p><a class="button" href="#texto-${esc(d.id)}">Abrir texto →</a></article>`).join('')}</div>`:emptyState('Suas ideias merecem espaço','Você ainda não salvou uma redação. Escolha um tema e comece seu primeiro rascunho.','redacao','Escrever redação'))+`<p class="notice">A correção por IA ainda será integrada. Nenhum texto aparece como corrigido sem avaliação.</p>`;}
 if(route==='progresso'){title='Meu progresso';subtitle='Acompanhe sua evolução e descubra o que revisar.';body=statCards([['Tempo concluído',`${Math.floor(stats.minutes/60)}h ${stats.minutes%60}min`],['Estudos concluídos',readList('wecan-agenda').filter(s=>s.done).length],['Acertos nos simulados',stats.valid?`${Math.round(stats.hits/stats.valid*100)}%`:'—'],['Redações salvas',stats.essays.length]])+(!stats.answered&&!stats.minutes?emptyState('Vamos dar o primeiro passo?','Quando você fizer um simulado ou concluir um estudo na agenda, seu progresso aparecerá aqui.'): `<div class="student-two"><section class="panel"><h2>Desempenho por área</h2>${exams.filter(e=>e.id!=='enem').map(e=>{const s=stats.completed.find(s=>s.exam===e.id);return `<div class="performance-row"><span>${e.title.replace('Simulado de ','')}</span>${s?`<progress max="${s.result.valid}" value="${s.result.hits}"></progress><strong>${Math.round(s.result.hits/s.result.valid*100)}%</strong>`:'<small>Ainda não realizado</small>'}</div>`;}).join('')}</section><section class="panel"><h2>Sua meta semanal</h2><p>${Number(p.goal)||5} horas de estudo planejadas por semana.</p><a class="button" href="#agenda">Organizar meus estudos →</a><p>O tempo registrado considera sessões marcadas como concluídas na agenda.</p></section></div>`);}
 if(route==='configuracoes'){title='Configurações';subtitle='Personalize sua experiência de estudo.';const prefs=localRead('wecan-preferences',{});body=`<form id="preferences-form"><div class="student-two"><section class="panel"><h2>☼ Aparência</h2><label>Tema do site</label><div class="setting-options">${[['light','☼ Claro'],['dark','☾ Escuro'],['system','▣ Sistema']].map(([v,t])=>`<label><input type="radio" name="theme" value="${v}" ${(localStorageSafe('wecan-theme')||'dark')===v?'checked':''}>${t}</label>`).join('')}</div><label for="text-size">Tamanho do texto</label><select name="font" id="text-size"><option value="small" ${prefs?.font==='small'?'selected':''}>Pequena</option><option value="medium" ${!['small','large'].includes(prefs?.font)?'selected':''}>Média</option><option value="large" ${prefs?.font==='large'?'selected':''}>Grande</option></select></section><section class="panel"><h2>Privacidade e preferências</h2><label class="check-row"><input type="checkbox" name="ranking" ${prefs?.ranking?'checked':''}>Participar do ranking quando estiver disponível</label><p>A classificação entre estudantes depende de contas conectadas. Esta opção guarda sua preferência local.</p><a class="text-link" href="#privacidade">Informações de privacidade →</a></section></div><div class="form-actions"><button class="primary">Salvar preferências</button></div><p id="student-status" role="status"></p></form>${accountSettings()}`;}
 if(route.startsWith('texto-')){const draft=stats.essays.find(d=>String(d.id)===route.slice(6));title='Minha redação';subtitle='Seu rascunho salvo.';body=draft?`<section class="panel"><h2>${esc(essayTitle(draft.theme))}</h2><pre class="saved-essay">${esc(draft.text||'')}</pre><a class="button" href="${esc(essayDraftRoute(draft.id))}">Continuar escrevendo →</a></section>`:emptyState('Texto não encontrado','Escolha um dos seus rascunhos salvos.','minhas-redacoes','Ver minhas redações');}
 return studentFrame(route,title,subtitle,body);
}
function localStorageSafe(key){try{return wecanStorage.getItem(key);}catch{return null;}}
function agendaSummary(){const a=readList('wecan-agenda').filter(s=>!s.done).sort((a,b)=>String(a.date).localeCompare(String(b.date))).slice(0,3);return a.length?a.map(s=>`<p><strong>${esc(s.subject||'Estudo')}</strong> · ${dateLabel(s.date)}</p>`).join(''):'<p>Nenhum estudo agendado. Reserve um horário para começar.</p>';}
function agendaPage(){const sessions=readList('wecan-agenda').sort((a,b)=>String(a.date).localeCompare(String(b.date)));return `<div class="agenda-layout"><section class="panel"><h2>Seus estudos</h2>${agendaCalendar(sessions)}${sessions.length?sessions.map((s,i)=>`<article class="session-card"><div><h3>${esc(s.subject||'Estudo')}</h3><p>${esc(s.content||'')} · ${dateLabel(s.date)}</p><small>${Number(s.duration)||60} minutos ${s.done?'· Concluído':''}</small></div><div class="session-actions"><button class="outline-button" data-edit-session="${i}">Editar</button><button class="outline-button" data-done-session="${i}">${s.done?'Desmarcar':'Concluir'}</button><button class="outline-button" data-remove-session="${i}" aria-label="Excluir estudo de ${esc(s.subject||'Estudo')}">×</button></div></article>`).join(''):'<p>Você ainda não organizou seus horários. Adicione seu primeiro estudo ao lado.</p>'}</section><form id="student-agenda" class="panel"><h2 id="agenda-form-title">Novo estudo</h2><input type="hidden" name="index" value=""><label for="session-subject">Matéria</label><select name="subject" id="session-subject">${['Português','Inglês','História','Geografia','Biologia','Física','Química','Matemática','Redação','Revisão'].map(s=>`<option>${s}</option>`).join('')}</select><label for="session-content">Conteúdo</label><input name="content" id="session-content" placeholder="Ex.: Função do 2º grau"><label for="session-date">Data e início</label><input name="date" id="session-date" type="datetime-local" required><label for="session-duration">Duração em minutos</label><input name="duration" id="session-duration" type="number" min="10" max="480" step="5" value="60" required><label for="session-notes">Observações</label><textarea name="notes" id="session-notes" rows="3"></textarea><button class="primary">Salvar estudo</button><button type="reset" class="outline-button">Apagar</button><p id="student-status" role="status"></p></form></div>`;}
function rankingPage(){return `<section class="ranking-page"><p class="breadcrumb"><a href="#inicio">Início</a> / Ranking</p><h1>Ranking dos alunos</h1><p>Cada atividade é um passo a mais na sua preparação.</p><div class="ranking-layout"><div><section class="panel rank-summary">${statCards([['Sua posição','—'],['Seus acertos locais',localStats().hits],['Classificação','Ainda não disponível']])}</section><section class="panel">${emptyState('Uma nova jornada começa aqui','Ainda não há classificação entre alunos. Comece seus estudos; o ranking será conectado às contas reais.','simulados','Praticar agora')}</section></div><aside class="panel"><h2>Continue evoluindo</h2><p>Resolva questões, revise seus erros e mantenha uma rotina possível.</p>${ticks(['Pratique com simulados','Escreva e revise seus textos','Organize sua agenda'])}<a class="button" href="#progresso">Ver meu progresso →</a><p class="local-note">Nenhum nome, pontuação ou posição de outro aluno foi inventado.</p></aside></div></section>`;}
function applyStudentPreferences(){const p=localRead('wecan-preferences',{});document.documentElement.dataset.textSize=['small','large'].includes(p?.font)?p.font:'medium';}
applyStudentPreferences();
function bindStudent(route){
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
 const sortedAgenda=()=>readList('wecan-agenda').sort((a,b)=>String(a.date).localeCompare(String(b.date)));
 const refresh=()=>{render();main.focus();};
 document.querySelector('#student-agenda')?.addEventListener('submit',e=>{e.preventDefault();const form=e.currentTarget,v=Object.fromEntries(new FormData(form)),sessions=sortedAgenda();const record={subject:v.subject,content:v.content,date:v.date,duration:Number(v.duration),notes:v.notes,done:false};if(v.index!==''){const index=Number(v.index);record.done=Boolean(sessions[index]?.done);sessions[index]=record;}else sessions.push(record);if(localWrite('wecan-agenda',sessions))refresh();else document.querySelector('#student-status').textContent='Não foi possível salvar seu estudo.';});
 document.querySelectorAll('[data-edit-session]').forEach(button=>button.addEventListener('click',()=>{const i=Number(button.dataset.editSession),s=sortedAgenda()[i],form=document.querySelector('#student-agenda');for(const k of ['subject','content','date','duration','notes'])form.elements[k].value=s[k]??(k==='duration'?60:'');form.elements.index.value=i;document.querySelector('#agenda-form-title').textContent='Editar estudo';form.scrollIntoView({behavior:'smooth',block:'center'});form.elements.content.focus();}));
 document.querySelectorAll('[data-done-session],[data-remove-session]').forEach(button=>button.addEventListener('click',()=>{const sessions=sortedAgenda();if(button.dataset.doneSession!==undefined){const i=Number(button.dataset.doneSession);sessions[i].done=!sessions[i].done;}else sessions.splice(Number(button.dataset.removeSession),1);if(localWrite('wecan-agenda',sessions))refresh();}));
 document.querySelector('#preferences-form')?.addEventListener('submit',e=>{e.preventDefault();const v=new FormData(e.currentTarget),theme=v.get('theme')||'dark';const themeSaved=changeTheme(theme);const ok=localWrite('wecan-preferences',{font:v.get('font'),ranking:v.get('ranking')==='on'});applyStudentPreferences();document.querySelector('#student-status').textContent=ok&&themeSaved?'Preferências salvas.':'Não foi possível salvar todas as preferências neste navegador.';});
 document.querySelectorAll('#preferences-form input[name="theme"]').forEach(input=>input.addEventListener('change',()=>{
   const saved=changeTheme(input.value);
   document.querySelector('#student-status').textContent=saved?'Tema atualizado.':'Tema atualizado para esta visita.';
 }));
 document.querySelector('#text-size')?.addEventListener('change',event=>{document.documentElement.dataset.textSize=event.currentTarget.value;});
 bindAccountSettings();
 const examForm=document.querySelector('#official-exam');if(examForm&&examForm.dataset.native!=='true'){const id=examForm.dataset.exam;const s=readList('wecan-exam-sessions').find(s=>s.exam===id);if(s){Object.entries(s.answers||{}).forEach(([key,value])=>{if(/^q\d+$/.test(key)&&/^[ABCDE]$/.test(value)){const input=examForm.querySelector(`input[name="${key}"][value="${value}"]`);if(input)input.checked=true;}});const lang=document.querySelector('#exam-language');if(lang)lang.value=s.language==='es'?'es':'en';}const saveExam=completed=>{const answers=Object.fromEntries(new FormData(examForm)),language=document.querySelector('#exam-language')?.value||'en',exam=exams.find(e=>e.id===id),list=readList('wecan-exam-sessions').filter(s=>s.exam!==id);list.push({exam:id,answers,language,completed,updated:new Date().toISOString(),result:completed?gradeExam(exam,answers,language):null});localWrite('wecan-exam-sessions',list);};examForm.addEventListener('change',()=>saveExam(false));document.querySelector('#exam-language')?.addEventListener('change',()=>saveExam(false));examForm.addEventListener('submit',()=>saveExam(true));}
}
function agendaCalendar(sessions){const start=new Date();start.setHours(0,0,0,0);start.setDate(start.getDate()-((start.getDay()+6)%7)+agendaWeekOffset*7);const days=Array.from({length:7},(_,i)=>{const d=new Date(start);d.setDate(d.getDate()+i);return d;});const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;return `<div class="week-toolbar"><button class="outline-button" id="previous-week" aria-label="Semana anterior">←</button><h3>${days[0].toLocaleDateString('pt-BR')} – ${days[6].toLocaleDateString('pt-BR')}</h3><button class="outline-button" id="next-week" aria-label="Próxima semana">→</button></div><div class="calendar-scroll"><div class="calendar-week">${days.map(d=>`<div class="calendar-day"><b>${d.toLocaleDateString('pt-BR',{weekday:'short',day:'2-digit',month:'2-digit'})}</b>${sessions.map((s,i)=>String(s.date).startsWith(iso(d))?`<button class="calendar-event" data-edit-session="${i}"><span>${esc(String(s.date).slice(11,16))} · ${Number(s.duration)||60}min</span><strong>${esc(s.subject||'Estudo')}</strong>${s.done?'✓ Concluído':''}</button>`:'').join('')}<button class="calendar-add" data-new-session-date="${iso(d)}" aria-label="Adicionar estudo em ${iso(d)}">＋</button></div>`).join('')}</div></div>`;}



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
