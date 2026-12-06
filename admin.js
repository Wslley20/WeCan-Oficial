

let wecanAdmin = null;
let adminRequest = 0;
let adminPending = null;
let adminPendingUser = null;
let adminError = false;

function carregarPermissaoWeCan(){
  const id = wecanUser?.id || null;

  if(adminPending && adminPendingUser === id){
    return adminPending;
  }

  const request = ++adminRequest;
  wecanAdmin = null;
  adminError = false;

  if(!id){
    adminPending = null;
    adminPendingUser = null;
    wecanAdmin = false;
    if(typeof render === 'function') render();
    return Promise.resolve(false);
  }

  adminPendingUser = id;

  adminPending = (async()=>{
    const controller = new AbortController();
    const timeout = setTimeout(()=>{
      controller.abort();
    },8000);

    try{
      const {data,error} = await window.wecanSupabase
        .from('papeis_usuario')
        .select('papel')
        .eq('usuario_id',id)
        .abortSignal(controller.signal)
        .single();

      if(request !== adminRequest || wecanUser?.id !== id){
        return false;
      }

      if(error) throw error;

      wecanAdmin = data?.papel === 'administrador';
      return wecanAdmin;

    }catch(error){
      if(request === adminRequest && wecanUser?.id === id){
        wecanAdmin = false;
        adminError = true;
        console.warn('Erro na verificacao:',error);
      }

      return false;

    }finally{
      clearTimeout(timeout);

      if(request === adminRequest){
        adminPending = null;
        adminPendingUser = null;

        if(typeof render === 'function'){
          render();
        }
      }
    }
  })();

  return adminPending;
}

function adminVerificationPage(){
  if(wecanAdmin === null){
    return page(
      'Verificando acesso',
      'Aguarde a verifica&ccedil;&atilde;o das permiss&otilde;es.',
      ''
    );
  }

  if(adminError){
    return page(
      'N&atilde;o foi poss&iacute;vel verificar o acesso',
      'Verifique sua conex&atilde;o e tente novamente.',
      '<button class="primary" id="admin-retry">Tentar novamente</button>'
    );
  }

  return page(
    'Acesso restrito',
    'Esta &aacute;rea &eacute; exclusiva de administradores.',
    '<a class="button" href="#painel">Voltar ao painel</a>'
  );
}


let adminSection = 'overview';

const adminModules = [
  ['overview','Visão geral'],
  ['students','Estudantes'],
  ['subjects','Disciplinas'],
  ['lessons','Videoaulas'],
  ['exams','Simulados'],
  ['colleges','Universidades'],
  ['essays','Redações']
];

function adminPage(){
  if(wecanAdmin !== true) return adminVerificationPage();

  const title = adminModules.find(
    item => item[0] === adminSection
  )?.[1] || 'Visão geral';

  return `
    <div class="student-shell wecan-admin-shell">
      <aside class="student-sidebar">
        <div class="student-identity">
          <span class="avatar">A</span>
          <div>
            <strong>Administrador WeCan</strong>
            <small>Gestão da plataforma</small>
          </div>
        </div>

        <nav aria-label="Menu administrativo">
          ${adminModules.map(([id,label])=>`
            <a href="#admin"
               data-admin-section="${id}"
               ${adminSection===id?'aria-current="page"':''}>
              ${label}
            </a>
          `).join('')}

          <a href="#inicio">Voltar ao site</a>
        </nav>

        <button class="outline-button"
                id="admin-logout"
                style="margin-top:24px;width:100%">
          Sair da conta
        </button>

        <p id="admin-status" role="status"></p>
      </aside>

      <section class="student-content">
        <p class="breadcrumb">Administração / ${title}</p>

        <div class="student-title">
          <div>
            <h1>${title}</h1>
            <p>Central de gerenciamento do WeCan</p>
          </div>
        </div>

        ${adminSection==='overview'?`
          <div class="student-actions">
            <button class="outline-button" id="admin-refresh">
              Atualizar indicadores
            </button>
          </div>

          <div id="admin-metrics" aria-live="polite">
            <p>Carregando indicadores...</p>
          </div>

          <section class="panel">
            <h2>Informações da plataforma</h2>
            <p>Os indicadores representam os registros
            existentes no banco de dados PostgreSQL.</p>
            <p>Os conteúdos locais serão integrados
            gradualmente.</p>
          </section>
        `:`
          <section class="panel">
            <h2>${title}</h2>
            ${adminSection==='students'?`
      <p>Acompanhe os estudantes cadastrados no WeCan.</p>

      <input type="search"
             id="admin-student-search"
             placeholder="Pesquisar estudante por nome..."
             aria-label="Pesquisar estudante"
             style="width:100%;margin:16px 0;padding:12px">

      <button class="outline-button"
              id="admin-student-refresh">
        Atualizar estudantes
      </button>

      <p id="admin-student-count" role="status"></p>

      <div id="admin-student-list" aria-live="polite">
        Carregando estudantes...
      </div>
    `:`${adminSection==='subjects'?`
  <p>Selecione uma disciplina e um topico para gerenciar suas aulas.</p>



  <button class="outline-button" id="admin-refresh-subjects">
    Atualizar
  </button>

  <div id="admin-subject-form"></div>

  <input type="search"
         id="admin-subject-search"
         placeholder="Pesquisar disciplina..."
         aria-label="Pesquisar disciplina"
         style="width:100%;margin:16px 0;padding:12px">

  <p id="admin-subject-status" role="status"></p>

  <div id="admin-subject-list"></div>

`:`${adminSection==='lessons'?`
  <p>Gerencie as aulas cadastradas em cada tópico.</p>
  <label>Selecionar tópico
    <select id="admin-lesson-topic" style="width:100%">
      <option value="">Carregando tópicos...</option>
    </select>
  </label>
  <button class="primary" id="admin-new-lesson" disabled>+ Nova aula</button>
  <button class="outline-button" id="admin-refresh-lessons">Atualizar</button>
  <div id="admin-lesson-form"></div>
  <input type="search" id="admin-lesson-search"
         placeholder="Pesquisar aula..." style="width:100%;margin:16px 0">
  <p id="admin-lesson-status" role="status"></p>
  <div id="admin-lesson-list"></div>
`: `<p>Este módulo aguarda integração.</p>`}`}`}
          </section>
        `}
      </section>
    </div>
  `;
}

let adminMetricsRequest = 0;

async function loadAdminMetrics(){
  const target = document.querySelector('#admin-metrics');

  if(!target || wecanAdmin !== true) return;

  const request = ++adminMetricsRequest;
  const userId = wecanUser?.id;

  target.textContent = 'Carregando indicadores...';

  const controller = new AbortController();
  const timer = setTimeout(()=>controller.abort(),8000);

  try{
    const {data,error} = await window.wecanSupabase
      .rpc('painel_admin_resumo')
      .abortSignal(controller.signal);

    if(error) throw error;

    if(request !== adminMetricsRequest ||
       wecanAdmin !== true ||
       wecanUser?.id !== userId ||
       !target.isConnected) return;

    const labels = {
      estudantes:'Estudantes',
      administradores:'Administradores',
      disciplinas:'Disciplinas',
      topicos:'Tópicos',
      aulas:'Aulas cadastradas',
      aulas_publicadas:'Aulas publicadas',
      materiais:'Materiais didáticos',
      questoes:'Questões',
      simulados:'Simulados',
      universidades:'Universidades',
      cursos:'Cursos',
      avaliacoes_pendentes:'Avaliações pendentes',
      alteracoes_administrativas:'Alterações administrativas'
    };

    target.replaceChildren();

    const grid = document.createElement('div');
    grid.className = 'student-stats';

    for(const [key,label] of Object.entries(labels)){
      if(!Object.prototype.hasOwnProperty.call(data || {},key)){
        continue;
      }

      const card = document.createElement('article');
      card.className = 'panel';

      const name = document.createElement('span');
      name.textContent = label;

      const value = document.createElement('strong');
      value.textContent = String(data[key] ?? '—');

      card.append(name,value);
      grid.append(card);
    }

    target.append(grid);

    const status = document.createElement('p');
    status.className = 'local-note';
    status.textContent = 'Atualizado em ' +
      new Date().toLocaleString('pt-BR');

    target.append(status);

  }catch(error){
    if(request === adminMetricsRequest &&
       target.isConnected &&
       wecanUser?.id === userId){
      target.textContent =
        'Não foi possível carregar os indicadores. Tente novamente.';
      console.warn('Indicadores administrativos:',error);
    }
  }finally{
    clearTimeout(timer);
  }
}


let adminStudentsRequest = 0;

async function loadAdminStudents(){
  const target = document.querySelector('#admin-student-list');
  const search = document.querySelector('#admin-student-search');
  const count = document.querySelector('#admin-student-count');

  if(!target || !search || wecanAdmin !== true) return;

  const request = ++adminStudentsRequest;
  const userId = wecanUser?.id;

  target.textContent = 'Carregando estudantes...';
  if(count) count.textContent = '';

  const controller = new AbortController();
  const timer = setTimeout(()=>controller.abort(),8000);

  function valid(){
    return request === adminStudentsRequest &&
      wecanAdmin === true &&
      wecanUser?.id === userId &&
      target.isConnected;
  }

  try{
    const {data,error} = await window.wecanSupabase
      .rpc('admin_listar_estudantes')
      .abortSignal(controller.signal);

    if(error) throw error;
    if(!valid()) return;


    const {data:redacoes,error:erroRedacoes} =
      await window.wecanSupabase
        .rpc('admin_contar_redacoes_estudantes')
        .abortSignal(controller.signal);

    if(!valid()) return;

    if(erroRedacoes){
      console.warn('Contador de redacoes:',erroRedacoes);
    }

    const mapaRedacoes = new Map(
      (redacoes || []).map(item => [
        item.usuario_id,
        Number(item.quantidade_redacoes)
      ])
    );

    const students = (Array.isArray(data) ? data : [])
      .map(student => ({
        ...student,
        quantidade_redacoes: erroRedacoes
          ? null
          : (mapaRedacoes.get(student.usuario_id) ?? 0)
      }));



    function normalize(value){
      return String(value ?? '')
        .trim()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
    }

    function draw(){
      if(!valid()) return;

      const term = normalize(search.value.trim());

      const filtered = students.filter(student=>
        normalize(student.nome).includes(term)
      );

      target.replaceChildren();

      if(count){
        count.textContent = filtered.length +
          ' de ' + students.length + ' estudante(s)';
      }

      if(!filtered.length){
        target.textContent = 'Nenhum estudante encontrado.';
        return;
      }

      for(const student of filtered){
        const card = document.createElement('article');
        card.className = 'panel';
        card.style.marginTop = '16px';

        const name = document.createElement('h3');
        name.textContent = student.nome || 'Estudante';

        const date = document.createElement('p');
        date.textContent = 'Cadastro: ' +
          (student.criado_em
            ? new Date(student.criado_em)
                .toLocaleDateString('pt-BR')
            : 'Não informado');

        const grid = document.createElement('div');
        grid.className = 'student-stats';

        const metrics = [
          ['Tempo de estudo', formatarTempoAdminWeCan(student.horas_estudadas), ''],
          ['Aulas concluídas',
            student.aulas_concluidas,''],
          ['Atividades concluídas',
            student.atividades_concluidas,''],
          ['Simulados concluídos',
            student.simulados_concluidos,''],
          ['Redações registradas',
            student.quantidade_redacoes,''],
          ['Evolução',
            student.percentual_evolucao,'%']
        ];

        for(const [label,value,suffix] of metrics){
          const item = document.createElement('div');
          item.className = 'panel';

          const title = document.createElement('span');
          title.textContent = label;

          const number = document.createElement('strong');
          number.textContent = value == null
            ? '—'
            : (typeof value === 'string' && label === 'Tempo de estudo'
                ? value
                : Number(value).toLocaleString('pt-BR') + suffix);

          item.append(title,number);
          grid.append(item);
        }

        card.append(name,date,grid);
        target.append(card);
      }
    }

    search.oninput = draw;
    draw();

  }catch(error){
    if(valid()){
      target.textContent =
        'Não foi possível carregar os estudantes. Tente novamente.';
      console.warn('Consulta administrativa:',error);
    }
  }finally{
    clearTimeout(timer);
  }
}


function applyAdminMenuStyle(){
  document.querySelectorAll('[data-admin-section]')
    .forEach(link=>{
      const active =
        link.dataset.adminSection === adminSection;

      if(active){
        link.setAttribute('aria-current','page');
      }else{
        link.removeAttribute('aria-current');

        link.style.setProperty(
          'background','transparent','important'
        );

        link.style.setProperty(
          'border-left-color','transparent','important'
        );

        link.style.setProperty(
          'color','inherit','important'
        );

        link.style.setProperty(
          'font-weight','normal','important'
        );

        link.style.setProperty(
          'box-shadow','none','important'
        );
      }
    });
}


let adminSubjectsRequest = 0;

async function loadAdminSubjects(){
  const target = document.querySelector('#admin-subject-list');
  const search = document.querySelector('#admin-subject-search');

  if(!target || !search || wecanAdmin !== true) return;

  const request = ++adminSubjectsRequest;
  const userId = wecanUser?.id;

  function valid(){
    return target.isConnected &&
      wecanAdmin === true &&
      wecanUser?.id === userId &&
      request === adminSubjectsRequest;
  }

  target.textContent = 'Carregando disciplinas...';

  try{
    const {data,error} = await window.wecanSupabase
      .from('disciplinas')
      .select('id,nome,slug,descricao,ordem,publicado')
      .order('ordem')
      .order('nome');

    if(error) throw error;
    if(!valid()) return;

    const subjects = data || [];

    function draw(){
      if(!valid()) return;

      const normalize = value => String(value ?? '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g,'');

      const term = normalize(search.value.trim());

      const filtered = subjects.filter(item =>
        normalize(item.nome).includes(term)
      );

      target.replaceChildren();

      if(!filtered.length){
        target.textContent = 'Nenhuma disciplina encontrada.';
        return;
      }

      for(const subject of filtered){
        const card = document.createElement('article');
        card.className = 'panel';
        card.style.marginTop = '12px';

        const title = document.createElement('h3');
        title.textContent = subject.nome;

        const description = document.createElement('p');
        description.textContent =
          subject.descricao || 'Sem descrição cadastrada.';

        const status = document.createElement('p');
        status.textContent = subject.publicado
          ? 'Status: Publicada'
          : 'Status: Não publicada';

        const edit = document.createElement('button');
        edit.className = 'outline-button';
        edit.textContent = 'Editar disciplina';

        edit.onclick = ()=>{
          if(valid()) openAdminSubjectForm(subject);
        };


        const topics = document.createElement('button');
        topics.className = 'outline-button';
        topics.textContent = 'Gerenciar tópicos';
        topics.style.marginLeft = '8px';

        const topicArea = document.createElement('div');
        topicArea.style.marginTop = '16px';
        topicArea.hidden = true;

        topics.onclick = ()=>{
          if(!valid()) return;
          topicArea.hidden = !topicArea.hidden;

          topics.textContent = topicArea.hidden
            ? 'Gerenciar tópicos'
            : 'Fechar tópicos';

          if(!topicArea.hidden){
            loadAdminTopics(subject,topicArea);
          }
        };

        card.append(
          title,description,status,topics,topicArea
        );

        target.append(card);
      }
    }

    search.oninput = draw;
    draw();

  }catch(error){
    if(valid()){
      target.textContent = 'Erro ao carregar disciplinas.';
      console.warn(error);
    }
  }
}

function openAdminSubjectForm(subject = null){
  const target = document.querySelector('#admin-subject-form');

  if(!target || wecanAdmin !== true) return;

  const userId = wecanUser?.id;

  target.innerHTML = `
    <section class="panel" style="margin-top:16px">
      <h2 id="admin-subject-form-title"></h2>

      <form id="admin-subject-editor"
            style="display:grid;gap:12px">

        <label>Nome da disciplina
          <input name="nome" required maxlength="100"
                 style="width:100%">
        </label>

        <label>Descrição
          <textarea name="descricao" rows="3"
                    style="width:100%"></textarea>
        </label>

        <label>Ordem de exibição
          <input name="ordem" type="number"
                 min="0" max="2147483647"
                 step="1" required>
        </label>

        <label>
          <input name="publicado" type="checkbox">
          Publicada
        </label>

        <button class="primary" type="submit">
          Salvar disciplina
        </button>

        <button class="outline-button" type="button"
                id="admin-cancel-subject">
          Cancelar
        </button>

        <p id="admin-subject-feedback" role="status"></p>
      </form>
    </section>
  `;

  const form = target.querySelector('form');

  target.querySelector('h2').textContent =
    subject ? 'Editar disciplina' : 'Nova disciplina';

  form.elements.nome.value = subject?.nome || '';
  form.elements.descricao.value = subject?.descricao || '';
  form.elements.ordem.value = subject?.ordem ?? 0;
  form.elements.publicado.checked = subject?.publicado ?? false;

  target.querySelector('#admin-cancel-subject').onclick =
    ()=>target.replaceChildren();

  form.onsubmit = async event=>{
    event.preventDefault();

    if(wecanAdmin !== true || wecanUser?.id !== userId) return;

    const feedback = form.querySelector('#admin-subject-feedback');
    const button = form.querySelector('[type="submit"]');

    const nome = form.elements.nome.value.trim();

    const slug = nome.toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g,'')
      .replace(/[^a-z0-9]+/g,'-')
      .replace(/^-+|-+$/g,'');

    if(!nome || !slug){
      feedback.textContent = 'Informe um nome válido.';
      return;
    }

    const record = {
      nome,
      descricao:form.elements.descricao.value.trim() || null,
      ordem:Number(form.elements.ordem.value),
      publicado:form.elements.publicado.checked
    };

    if(!subject) record.slug = slug;

    button.disabled = true;
    feedback.textContent = 'Salvando...';

    try{
      const query = window.wecanSupabase.from('disciplinas');

      const {data,error} = subject
        ? await query.update(record).eq('id',subject.id).select('id').single()
        : await query.insert(record).select('id').single();

      if(error) throw error;
      if(!data) throw new Error('Registro não confirmado.');

      if(!target.isConnected ||
         wecanAdmin !== true ||
         wecanUser?.id !== userId) return;

      target.replaceChildren();

      const status = document.querySelector('#admin-subject-status');

      if(status){
        status.textContent = 'Disciplina salva com sucesso!';
      }

      loadAdminSubjects();

    }catch(error){
      feedback.textContent = error.code === '23505'
        ? 'Já existe uma disciplina com esse nome ou identificador.'
        : 'Não foi possível salvar a disciplina.';

      console.warn(error);

    }finally{
      button.disabled = false;
    }
  };
}



async function loadAdminTopics(subject,target){
  if(wecanAdmin !== true || !target.isConnected) return;

  const userId = wecanUser?.id;
  const request = Symbol();
  target.topicRequest = request;

  function valid(){
    return target.isConnected &&
      target.topicRequest === request &&
      wecanAdmin === true &&
      wecanUser?.id === userId;
  }

  target.textContent = 'Carregando tópicos...';

  try{
    const {data,error} = await window.wecanSupabase
      .from('topicos')
      .select('id,disciplina_id,nome,slug,descricao,ordem,publicado')
      .eq('disciplina_id',subject.id)
      .order('ordem')
      .order('nome');

    if(error) throw error;
    if(!valid()) return;

    target.replaceChildren();

    const heading = document.createElement('h3');
    heading.textContent = 'Tópicos de ' + subject.nome;

    const add = document.createElement('button');
    add.className = 'primary';
    add.textContent = '+ Novo tópico';

    const editor = document.createElement('div');
    const list = document.createElement('div');
    const search = document.createElement('input');

    search.type = 'search';
    search.placeholder = 'Pesquisar tópico...';
    search.setAttribute('aria-label','Pesquisar tópico');
    search.style.width = '100%';
    search.style.margin = '16px 0';

    add.onclick = ()=>{
      if(valid()) openAdminTopicForm(subject,target,editor);
    };

    target.append(heading,search,list);

    const rows = data || [];

    const normalize = value => String(value ?? '')
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g,'');

    function draw(){
      if(!valid()) return;

      list.replaceChildren();

      const filtered = rows.filter(topic=>
        normalize(topic.nome).includes(normalize(search.value))
      );

      if(!filtered.length){
        list.textContent = rows.length
          ? 'Nenhum tópico encontrado.'
          : 'Nenhum tópico cadastrado nesta disciplina.';
        return;
      }

      for(const topic of filtered){
        const card = document.createElement('article');
        card.className = 'panel';
        card.style.marginTop = '12px';

        const name = document.createElement('h4');
        name.textContent = topic.nome;

        const description = document.createElement('p');
        description.textContent =
          topic.descricao || 'Sem descrição cadastrada.';

        const status = document.createElement('p');
        status.textContent =
          (topic.publicado ? 'Publicado' : 'Não publicado') +
          ' | Ordem: ' + topic.ordem;

        const edit = document.createElement('button');
        edit.className = 'outline-button';
        edit.textContent = 'Editar tópico';

        edit.onclick = ()=>{
          if(valid()){
            openAdminTopicForm(subject,target,editor,topic);
          }
        };


        const aulas = document.createElement('button');

        aulas.type = 'button';
        aulas.className = 'outline-button';
        aulas.textContent = 'Gerenciar aulas';

        aulas.onclick = () => {
          if(!valid()) return;

          window.wecanAdminTopicoSelecionado = String(topic.id);

          adminSection = 'lessons';

          render();
        };

        card.append(name,description,status,aulas);

        list.append(card);
      }
    }

    search.oninput = draw;
    draw();

  }catch(error){
    if(valid()){
      target.textContent = 'Não foi possível carregar os tópicos.';
      console.warn(error);
    }
  }
}

function openAdminTopicForm(subject,target,editor,topic=null){
  if(wecanAdmin !== true || !editor.isConnected) return;

  const userId = wecanUser?.id;

  editor.innerHTML = `
    <section class="panel" style="margin-top:16px">
      <h3></h3>

      <form style="display:grid;gap:12px">
        <label>Nome do tópico
          <input name="nome" required maxlength="150"
                 style="width:100%">
        </label>

        <label>Descrição
          <textarea name="descricao" rows="3"
                    style="width:100%"></textarea>
        </label>

        <label>Ordem de exibição
          <input name="ordem" type="number"
                 min="0" max="2147483647"
                 step="1" required>
        </label>

        <label>
          <input name="publicado" type="checkbox">
          Publicado
        </label>

        <button class="primary" type="submit">
          Salvar tópico
        </button>

        <button class="outline-button" type="button"
                data-cancel-topic>
          Cancelar
        </button>

        <p role="status"></p>
      </form>
    </section>
  `;

  editor.querySelector('h3').textContent =
    topic ? 'Editar tópico' : 'Novo tópico';

  const form = editor.querySelector('form');

  form.elements.nome.value = topic?.nome || '';
  form.elements.descricao.value = topic?.descricao || '';
  form.elements.ordem.value = topic?.ordem ?? 0;
  form.elements.publicado.checked = topic?.publicado ?? false;

  const cancel = form.querySelector('[data-cancel-topic]');
  cancel.onclick = ()=>editor.replaceChildren();

  form.onsubmit = async event=>{
    event.preventDefault();

    if(wecanAdmin !== true ||
       wecanUser?.id !== userId ||
       !form.isConnected) return;

    const feedback = form.querySelector('[role="status"]');
    const button = form.querySelector('[type="submit"]');

    if(button.disabled) return;

    const nome = form.elements.nome.value.trim();

    const slug = nome.toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g,'')
      .replace(/[^a-z0-9]+/g,'-')
      .replace(/^-+|-+$/g,'');

    if(!nome || !slug){
      feedback.textContent = 'Informe um nome válido.';
      return;
    }

    const record = {
      nome,
      descricao:form.elements.descricao.value.trim() || null,
      ordem:Number(form.elements.ordem.value),
      publicado:form.elements.publicado.checked
    };

    if(!topic){
      record.disciplina_id = subject.id;
      record.slug = slug;
    }

    button.disabled = true;
    cancel.disabled = true;
    feedback.textContent = 'Salvando...';

    try{
      const query = window.wecanSupabase.from('topicos');

      const {data,error} = topic
        ? await query.update(record)
            .eq('id',topic.id)
            .eq('disciplina_id',subject.id)
            .select('id').single()
        : await query.insert(record)
            .select('id').single();

      if(error) throw error;
      if(!data) throw new Error('Registro não confirmado.');

      if(!form.isConnected ||
         wecanAdmin !== true ||
         wecanUser?.id !== userId) return;

      await loadAdminTopics(subject,target);

      if(target.isConnected &&
         wecanAdmin === true &&
         wecanUser?.id === userId){
        const message = document.createElement('p');
        message.setAttribute('role','status');
        message.textContent = 'Tópico salvo com sucesso!';
        target.prepend(message);
      }

    }catch(error){
      feedback.textContent = error.code === '23505'
        ? 'Já existe um tópico com esse nome ou identificador nesta disciplina.'
        : 'Não foi possível salvar o tópico.';

      console.warn(error);

    }finally{
      button.disabled = false;
      cancel.disabled = false;
    }
  };
}


let adminLessonsRequest = 0;

async function loadAdminLessonTopics(){
  const select = document.querySelector('#admin-lesson-topic');
  const add = document.querySelector('#admin-new-lesson');

  if(!select || wecanAdmin !== true) return;

  const userId = wecanUser?.id;
  select.innerHTML = '<option value="">Carregando...</option>';

  try{
    const {data,error} = await window.wecanSupabase
      .from('topicos')
      .select('id,nome,disciplina_id')
      .order('nome');

    if(error) throw error;
    if(!select.isConnected || wecanUser?.id !== userId) return;

    select.replaceChildren();

    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = 'Selecione um tópico';
    select.append(placeholder);

    for(const topic of data || []){
      const option = document.createElement('option');
      option.value = topic.id;
      option.textContent = topic.nome;
      select.append(option);
    }

    if(add) add.disabled = !(data || []).length;

    if(data?.length){
      select.value = String(data[0].id);
      await loadAdminLessons();
    }else{
      select.options[0].textContent = 'Nenhum tópico cadastrado';
    }

  }catch(error){
    select.innerHTML = '<option value="">Erro ao carregar tópicos</option>';
    console.warn('Tópicos das aulas:',error);
  }
}

async function loadAdminLessons(){
  const select = document.querySelector('#admin-lesson-topic');
  const target = document.querySelector('#admin-lesson-list');
  const search = document.querySelector('#admin-lesson-search');

  if(!select || !target || !search || wecanAdmin !== true) return;

  const topicId = select.value;
  const userId = wecanUser?.id;
  const request = ++adminLessonsRequest;

  function valid(){
    return request === adminLessonsRequest &&
      target.isConnected &&
      wecanAdmin === true &&
      wecanUser?.id === userId;
  }

  target.textContent = 'Carregando aulas...';

  if(!topicId){
    target.textContent = 'Selecione um tópico.';
    return;
  }

  try{
    const {data,error} = await window.wecanSupabase
      .from('aulas')
      .select('id,topico_id,titulo,descricao,ordem,publicado')
      .eq('topico_id',topicId)
      .order('ordem')
      .order('titulo');

    if(error) throw error;
    if(!valid()) return;

    const lessons = data || [];

    function draw(){
      if(!valid()) return;

      const term = search.value.trim().toLowerCase();
      const filtered = lessons.filter(item =>
        item.titulo.toLowerCase().includes(term)
      );

      target.replaceChildren();

      if(!filtered.length){
        target.textContent = lessons.length
          ? 'Nenhuma aula encontrada.'
          : 'Nenhuma aula cadastrada neste tópico.';
        return;
      }

      for(const lesson of filtered){
        const card = document.createElement('article');
        card.className = 'panel';
        card.style.marginTop = '12px';

        const title = document.createElement('h3');
        title.textContent = lesson.titulo;

        const description = document.createElement('p');
        description.textContent = lesson.descricao || 'Sem descrição.';

        const status = document.createElement('p');
        status.textContent =
          (lesson.publicado ? 'Publicada' : 'Não publicada') +
          ' | Ordem: ' + lesson.ordem;

        const edit = document.createElement('button');
        edit.className = 'outline-button';
        edit.textContent = 'Editar aula';
        edit.onclick = () => {
          if(valid()) openAdminLessonForm(lesson);
        };


        const excluir = document.createElement('button');

        excluir.type = 'button';
        excluir.className = 'outline-button';

        excluir.textContent = lesson.publicado
          ? 'Despublicar aula'
          : 'Restaurar aula';

        excluir.style.marginLeft = '8px';

        if(lesson.publicado){
          excluir.style.color = '#f87171';
        }

        excluir.onclick = async()=>{

          if(!valid()) return;

          const publicar = !lesson.publicado;

          const mensagem = publicar
            ? 'Restaurar esta aula?'
            : 'Retirar esta aula do site dos estudantes? Os materiais e o progresso serao preservados.';

          if(!confirm(mensagem)) return;

          excluir.disabled = true;

          try{

            const {data,error} = await window.wecanSupabase
              .from('aulas')
              .update({publicado:publicar})
              .eq('id',lesson.id)
              .select('id,publicado')
              .single();

            if(error) throw error;

            if(!data || data.publicado !== publicar){
              throw new Error('Alteracao nao confirmada.');
            }

            if(!valid()) return;

            await loadAdminLessons();

          }catch(error){

            if(!valid()) return;

            console.error(error);

            alert('Nao foi possivel alterar a aula: ' + error.message);

            excluir.disabled = false;

          }

        };


        card.append(title,description,status,edit,excluir);

        if(!lesson.publicado){

          const definitivo = document.createElement('button');

          definitivo.type = 'button';
          definitivo.className = 'outline-button';
          definitivo.textContent = 'Excluir definitivamente';
          definitivo.style.color = '#f87171';
          definitivo.style.borderColor = '#ef4444';
          definitivo.style.marginLeft = '8px';

          definitivo.onclick = async()=>{

            if(!valid()) return;

            const confirmar = prompt(
              'Esta acao apagara permanentemente a aula, seus materiais cadastrados e o progresso associado. Digite EXCLUIR para confirmar.'
            );

            if(confirmar !== 'EXCLUIR') return;

            definitivo.disabled = true;
            excluir.disabled = true;
            edit.disabled = true;

            try{

              const {data,error} = await window.wecanSupabase
                .rpc('admin_excluir_aula_definitivamente',{
                  p_aula_id:lesson.id
                });

              if(error) throw error;

              if(data?.sucesso !== true){
                throw new Error('Exclusao nao confirmada.');
              }

              if(!valid()) return;

              alert('Aula excluida definitivamente.');

              await loadAdminLessons();

            }catch(error){

              if(!valid()) return;

              alert('Erro ao excluir: ' + error.message);

              definitivo.disabled = false;
              excluir.disabled = false;
              edit.disabled = false;

            }

          };

          card.appendChild(definitivo);

        }


        target.append(card);
      }
    }

    search.oninput = draw;
    draw();

  }catch(error){
    if(valid()){
      target.textContent = 'Não foi possível carregar as aulas.';
      console.warn(error);
    }
  }
}

function mostrarAvisoAdminWeCan(titulo,descricao){
  document.querySelector('#wecan-admin-aviso')?.remove();

  const aviso = document.createElement('div');
  aviso.id = 'wecan-admin-aviso';
  aviso.setAttribute('role','status');

  aviso.style.cssText = `
    position:fixed;
    top:85px;
    right:20px;
    z-index:99999;
    background:#123c2c;
    color:#ffffff;
    border:1px solid #36b879;
    border-radius:12px;
    padding:18px 22px;
    max-width:calc(100vw - 40px);
    box-shadow:0 8px 24px #0005;
  `;

  const heading = document.createElement('strong');
  heading.textContent = titulo;

  const texto = document.createElement('p');
  texto.textContent = descricao;
  texto.style.margin = '6px 0 0';

  aviso.append(heading,texto);
  document.body.appendChild(aviso);

  setTimeout(()=>aviso.remove(),5000);
}

async function carregarMateriaisExistentesWeCan(form,aulaId){
  const db = window.wecanSupabase;
  const lista = form.querySelector('#wa-existentes');

  if(!lista || !aulaId || wecanAdmin !== true) return;

  lista.textContent = 'Carregando materiais...';

  const {data,error} = await db.from('materiais_aula')
    .select('id,aula_id,titulo,tipo,url,conteudo,ordem')
    .eq('aula_id',aulaId)
    .order('ordem')
    .order('id');

  if(!lista.isConnected) return;

  if(error){
    lista.textContent = 'Erro: ' + error.message;
    return;
  }

  lista.replaceChildren();

  const heading = document.createElement('h4');
  heading.textContent = 'Materiais cadastrados (' + data.length + ')';
  lista.appendChild(heading);

  if(!data.length){
    const vazio = document.createElement('p');
    vazio.textContent = 'Nenhum material cadastrado.';
    lista.appendChild(vazio);
    return;
  }

  const nomes = {
    video:'Videoaula por link',
    video_arquivo:'Videoaula da galeria',
    imagem:'Imagem',
    mapa_mental:'Mapa mental',
    resumo:'Resumo',
    pdf:'Apostila PDF',
    link:'Link complementar'
  };

  function urlSegura(valor){
    try{
      const url = new URL(valor);
      return url.protocol === 'https:' ? url.href : null;
    }catch{
      return null;
    }
  }

  for(const material of data){
    const card = document.createElement('section');
    card.className = 'panel';
    card.style.margin = '12px 0';

    const titulo = document.createElement('h4');
    titulo.textContent = material.titulo;

    const tipo = document.createElement('p');
    tipo.textContent = nomes[material.tipo] || material.tipo;

    card.append(titulo,tipo);

    const endereco = urlSegura(material.url);

    if(endereco &&
       ['imagem','mapa_mental'].includes(material.tipo)){
      const imagem = document.createElement('img');

      imagem.src = endereco;
      imagem.alt = material.titulo;
      imagem.loading = 'lazy';
      imagem.style.cssText =
        'max-width:100%;max-height:220px;object-fit:contain;border-radius:8px';

      card.appendChild(imagem);
    }

    if(material.tipo === 'resumo'){
      const resumo = document.createElement('p');
      resumo.textContent = material.conteudo;
      resumo.style.whiteSpace = 'pre-wrap';
      card.appendChild(resumo);
    }

    if(endereco){
      const abrir = document.createElement('a');
      abrir.href = endereco;
      abrir.target = '_blank';
      abrir.rel = 'noopener noreferrer';
      abrir.textContent = 'Abrir material';
      abrir.style.display = 'block';
      abrir.style.margin = '10px 0';
      card.appendChild(abrir);
    }

    const editar = document.createElement('button');
    editar.type = 'button';
    editar.className = 'outline-button';
    editar.textContent = 'Editar material';

    const excluir = document.createElement('button');
    excluir.type = 'button';
    excluir.className = 'outline-button';
    excluir.textContent = 'Excluir material';
    excluir.style.marginLeft = '8px';
    excluir.style.color = '#f87171';

    const mensagem = document.createElement('p');
    mensagem.setAttribute('role','status');

    card.append(editar,excluir,mensagem);

    const editor = document.createElement('div');
    card.appendChild(editor);

    editar.onclick = ()=>{
      if(editor.children.length){
        editor.replaceChildren();
        return;
      }

      editor.innerHTML = `
        <label>Titulo do material
          <input data-titulo maxlength="200"
            style="width:100%">
        </label>

        <div data-campo></div>

        <button type="button" class="primary" data-salvar>
          Salvar material
        </button>

        <button type="button" class="outline-button"
          data-cancelar>Cancelar</button>
      `;

      const input = editor.querySelector('[data-titulo]');
      input.value = material.titulo;

      const campo = editor.querySelector('[data-campo]');
      const arquivoTipo = ['imagem','mapa_mental','pdf']
        .includes(material.tipo);

      if(material.tipo === 'resumo'){
        campo.innerHTML = `
          <label>Conteudo
            <textarea data-conteudo
              style="width:100%;height:140px"></textarea>
          </label>
        `;
        campo.querySelector('textarea').value =
          material.conteudo || '';

      }else if(arquivoTipo){
        campo.innerHTML = `
          <label>Substituir arquivo (opcional)
            <input type="file" data-arquivo>
          </label>
          <p>Limite: 5 MB.</p>
        `;

        campo.querySelector('input').accept =
          material.tipo === 'pdf'
          ? 'application/pdf'
          : 'image/jpeg,image/png,image/webp';

      }else{
        campo.innerHTML = `
          <label>Endereco do material
            <input type="url" data-url style="width:100%">
          </label>
        `;
        campo.querySelector('input').value =
          material.url || '';
      }

      editor.querySelector('[data-cancelar]').onclick =
        ()=>editor.replaceChildren();

      editor.querySelector('[data-salvar]').onclick = async()=>{
        if(wecanAdmin !== true || !form.isConnected) return;

        const registro = {titulo:input.value.trim()};

        if(!registro.titulo){
          mensagem.textContent = 'Informe um titulo.';
          return;
        }

        const controles = Array.from(form.elements);
        const estados = controles.map(c=>c.disabled);
        controles.forEach(c=>c.disabled = true);

        let caminho = null;
        let gravado = false;

        try{
          mensagem.textContent = 'Salvando material...';

          if(material.tipo === 'resumo'){
            registro.conteudo = campo
              .querySelector('textarea').value.trim();

            if(!registro.conteudo){
              throw new Error('Preencha o resumo.');
            }

          }else if(arquivoTipo){
            const arquivo = campo.querySelector('input').files[0];

            if(arquivo){
              const extensoes = {
                'image/jpeg':'jpg',
                'image/png':'png',
                'image/webp':'webp',
                'application/pdf':'pdf',
                'video/mp4':'mp4',
                'video/webm':'webm',
                'video/quicktime':'mov'
              };

              const permitidos = material.tipo === 'pdf'
                ? ['application/pdf']
                : ['image/jpeg','image/png','image/webp'];

              if(!permitidos.includes(arquivo.type)){
                throw new Error('Formato invalido.');
              }

              if(!arquivo.size || arquivo.size > 5242880){
                throw new Error('Arquivo vazio ou maior que 5 MB.');
              }

              const destino = 'aulas/' + aulaId + '/' +
                crypto.randomUUID() + '.' +
                extensoes[arquivo.type];

              const {error:upload} = await db.storage
                .from('wecan-materiais')
                .upload(destino,arquivo,{
                  upsert:false,
                  contentType:arquivo.type
                });

              if(upload) throw upload;

              caminho = destino;

              registro.url = db.storage
                .from('wecan-materiais')
                .getPublicUrl(caminho).data.publicUrl;
            }

          }else{
            registro.url = urlSegura(
              campo.querySelector('input').value
            );

            if(!registro.url){
              throw new Error('Informe um link HTTPS valido.');
            }
          }

          const {error} = await db.from('materiais_aula')
            .update(registro)
            .eq('id',material.id)
            .eq('aula_id',aulaId)
            .select('id').single();

          if(error) throw error;

          gravado = true;

          mostrarAvisoAdminWeCan(
            'Material atualizado!',
            'As alteracoes foram salvas.'
          );

          await carregarMateriaisExistentesWeCan(form,aulaId);

        }catch(error){
          if(caminho && !gravado){
            const {error:limpeza} = await db.storage
              .from('wecan-materiais').remove([caminho]);

            if(limpeza) console.warn(limpeza);
          }

          mensagem.textContent = 'Erro: ' + error.message;

        }finally{
          controles.forEach((c,i)=>c.disabled = estados[i]);
        }
      };
    };

    excluir.onclick = async()=>{
      if(wecanAdmin !== true || !form.isConnected) return;

      if(!confirm('Excluir o material "' + material.titulo + '"?')){
        return;
      }

      const controles = Array.from(form.elements);
      const estados = controles.map(c=>c.disabled);
      controles.forEach(c=>c.disabled = true);

      try{
        const {error} = await db.from('materiais_aula')
          .delete()
          .eq('id',material.id)
          .eq('aula_id',aulaId)
          .select('id').single();

        if(error) throw error;

        mostrarAvisoAdminWeCan(
          'Material excluido!',
          'O material foi removido da aula.'
        );

        await carregarMateriaisExistentesWeCan(form,aulaId);

      }catch(error){
        mensagem.textContent = 'Erro: ' + error.message;

      }finally{
        controles.forEach((c,i)=>c.disabled = estados[i]);
      }
    };

    lista.appendChild(card);
  }
}

function openAdminLessonForm(lesson = null){
  const target = document.querySelector('#admin-lesson-form');
  const select = document.querySelector('#admin-lesson-topic');

  if(!target || !select || wecanAdmin !== true) return;

  const userId = wecanUser?.id;
  const topicId = select.value;

  target.innerHTML = `
    <section class="panel" style="margin-top:16px">
      <h3></h3>
      <form style="display:grid;gap:12px">
        <label>Título da aula
          <input name="titulo" required maxlength="200" style="width:100%">
        </label>

        <label>Descrição
          <textarea name="descricao" rows="3" style="width:100%;height:110px;min-height:110px"></textarea>
        </label>

        <label>Ordem de exibição
          <input name="ordem" type="number" min="0" step="1" required>
        </label>

        <label>
          <input name="publicado" type="checkbox">
          Publicada
        </label>

        <section class="panel" style="margin:12px 0">
  <h3>Materiais da aula</h3>

  <p>Adicione os conteudos que farao parte desta aula.</p>

  <div id="wa-existentes"></div>
<div id="wa-materiais"></div>

  <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px">
    <button type="button" class="outline-button" data-wa-tipo="video_arquivo">
      + Video da galeria
    </button>

    <button type="button" class="outline-button" data-wa-tipo="video">
      + Videoaula
    </button>

    <button type="button" class="outline-button" data-wa-tipo="imagem">
      + Imagem
    </button>

    <button type="button" class="outline-button" data-wa-tipo="mapa_mental">
      + Mapa mental
    </button>

    <button type="button" class="outline-button" data-wa-tipo="resumo">
      + Resumo
    </button>

    <button type="button" class="outline-button" data-wa-tipo="pdf">
      + Apostila PDF
    </button>

    <button type="button" class="outline-button" data-wa-tipo="link">
      + Link
    </button>
  </div>
</section>

<button class="primary" type="submit">Salvar aula e materiais</button>
        <button class="outline-button" type="button" id="admin-cancel-lesson">Cancelar</button>
        <p role="status"></p>
      </form>
    </section>
  `;

  target.querySelector('h3').textContent =
    lesson ? 'Editar aula' : 'Nova aula';

  const form = target.querySelector('form');
  const feedback = form.querySelector('[role="status"]');
  const submit = form.querySelector('[type="submit"]');

  form.elements.titulo.value = lesson?.titulo || '';
  form.elements.descricao.value = lesson?.descricao || '';
  form.elements.ordem.value = lesson?.ordem ?? 0;
  form.elements.publicado.checked = lesson?.publicado ?? false;

  target.querySelector('#admin-cancel-lesson').onclick =
    () => target.replaceChildren();

  const listaMateriais = form.querySelector('#wa-materiais');
  if(lesson?.id) carregarMateriaisExistentesWeCan(form,lesson.id);

  const nomesMateriais = {
    video:'Videoaula por link',
    video_arquivo:'Videoaula da galeria',
    imagem:'Imagem',
    mapa_mental:'Mapa mental',
    resumo:'Resumo',
    pdf:'Apostila PDF',
    link:'Link complementar'
  };

  form.querySelectorAll('[data-wa-tipo]').forEach(button=>{
    button.addEventListener('click',()=>{
      const tipo = button.dataset.waTipo;
      const card = document.createElement('section');

      card.className = 'panel';
      card.dataset.materialTipo = tipo;
      card.style.marginTop = '12px';

      let campo = '';

      if(tipo === 'resumo'){
        campo = `
          <label>Conteudo
            <textarea data-wa-conteudo rows="5"
              style="width:100%;height:140px" required></textarea>
          </label>
        `;
      }else if(['imagem','mapa_mental','pdf','video_arquivo'].includes(tipo)){
        const accept = tipo === 'video_arquivo'
          ? 'video/mp4,video/webm,video/quicktime'
          : tipo === 'pdf'
          ? 'application/pdf'
          : 'image/jpeg,image/png,image/webp';

        campo = `
          <label>Selecionar arquivo
            <input type="file" data-wa-arquivo
              accept="${accept}" required>
          </label>
          <p>Limite: ${tipo === 'video_arquivo' ? '50' : '5'} MB por arquivo.</p>
        `;
      }else{
        campo = `
          <label>Endereco do material
            <input type="url" data-wa-url
              placeholder="https://..."
              style="width:100%" required>
          </label>
        `;
      }

      card.innerHTML = `
        <h4>${nomesMateriais[tipo]}</h4>

        <label>Titulo do material
          <input data-wa-titulo required maxlength="200"
            style="width:100%">
        </label>

        ${campo}

        <button type="button" class="outline-button"
          data-wa-remover>Remover material</button>
      `;

      card.querySelector('[data-wa-remover]').onclick =
        ()=>card.remove();


        if(tipo === 'video_arquivo'){

          const enviar = document.createElement('button');

          enviar.type = 'button';
          enviar.className = 'primary';
          enviar.textContent = 'Enviar e salvar video';

          enviar.style.margin = '12px 8px 12px 0';

          const aviso = document.createElement('p');

          aviso.setAttribute('role','status');
          aviso.setAttribute('aria-live','polite');

          const arquivo = card.querySelector('[data-wa-arquivo]');
          const titulo = card.querySelector('[data-wa-titulo]');

          arquivo.addEventListener('change',()=>{

            const video = arquivo.files[0];

            if(!video){
              aviso.textContent = '';
              return;
            }

            const tamanho = (video.size / 1048576).toFixed(2);

            aviso.textContent =
              'Video selecionado: ' + video.name +
              ' | ' + tamanho + ' MB';

          });

          enviar.onclick = ()=>{

            if(wecanAdmin !== true ||
               wecanUser?.id !== userId ||
               !form.isConnected) return;

            if(!titulo.value.trim()){

              aviso.textContent = 'Informe o titulo do video.';
              titulo.focus();
              return;

            }

            if(!arquivo.files[0]){

              aviso.textContent = 'Selecione um video.';
              arquivo.click();
              return;

            }

            if(arquivo.files[0].size > 52428800){

              aviso.textContent = 'O video ultrapassa 50 MB.';
              return;

            }

            if(!form.reportValidity()) return;

            aviso.textContent =
              'Salvando aula e enviando materiais. Nao feche a pagina.';

            form.requestSubmit(submit);

            if(feedback.isConnected){
              feedback.scrollIntoView({
                behavior:'smooth',
                block:'center'
              });
            }

          };

          card.append(enviar,aviso);

        }

        listaMateriais.appendChild(card);

    });
  });

  form.onsubmit = async event => {
    event.preventDefault();

    if(submit.disabled || wecanAdmin !== true ||
       wecanUser?.id !== userId || !form.isConnected) return;

    const materiais = [];

    try{
      for(const card of listaMateriais.children){
        const tipo = card.dataset.materialTipo;
        const titulo = card.querySelector('[data-wa-titulo]').value.trim();

        if(!titulo) throw new Error('Informe o titulo do material.');

        const material = {
          tipo,
          titulo,
          ordem:materiais.length,
          url:null,
          conteudo:null
        };

        if(tipo === 'resumo'){
          material.conteudo = card.querySelector(
            '[data-wa-conteudo]'
          ).value.trim();

          if(!material.conteudo){
            throw new Error('Preencha o resumo.');
          }

        }else if(['imagem','mapa_mental','pdf','video_arquivo'].includes(tipo)){
          const arquivo = card.querySelector(
            '[data-wa-arquivo]'
          ).files[0];

          if(!arquivo || !arquivo.size){
            throw new Error('Selecione um arquivo.');
          }

          if(arquivo.size > (tipo === 'video_arquivo' ? 52428800 : 5242880)){
            throw new Error('O arquivo ultrapassa o limite permitido.');
          }

          const permitidos = tipo === 'video_arquivo'
            ? ['video/mp4','video/webm','video/quicktime']
            : tipo === 'pdf'
            ? ['application/pdf']
            : ['image/jpeg','image/png','image/webp'];

          if(!permitidos.includes(arquivo.type)){
            throw new Error('Formato de arquivo invalido.');
          }

          material.arquivo = arquivo;

        }else{
          const url = new URL(
            card.querySelector('[data-wa-url]').value
          );

          if(url.protocol !== 'https:'){
            throw new Error('Utilize um link HTTPS.');
          }

          material.url = url.href;
        }

        materiais.push({card,material});
      }
    }catch(error){
      feedback.textContent = error.message;
      return;
    }
    const titulo = form.elements.titulo.value.trim();
    const ordem = Number(form.elements.ordem.value);

    if(!titulo || !Number.isInteger(ordem) || ordem < 0){
      feedback.textContent = 'Confira o título e a ordem da aula.';
      return;
    }

    const record = {
      titulo,
      descricao:form.elements.descricao.value.trim() || null,
      ordem,
      publicado:form.elements.publicado.checked
    };

    if(!lesson) record.topico_id = Number(topicId);

    const controles = Array.from(form.elements);
    const estados = controles.map(c=>c.disabled);

    controles.forEach(c=>c.disabled = true);
    submit.textContent = 'Salvando...';
    feedback.textContent = 'Salvando aula...';

    try{
      const query = window.wecanSupabase.from('aulas');

      const {data,error} = lesson
        ? await query.update(record)
            .eq('id',lesson.id)
            .eq('topico_id',topicId)
            .select('id').single()
        : await query.insert(record)
            .select('id').single();

      if(error) throw error;
      if(!data) throw new Error('A gravação não foi confirmada.');

      lesson = {...record,id:data.id};

      for(const item of materiais){
        const {card,material} = item;
        const {arquivo,...registro} = material;

        if(registro.tipo === 'video_arquivo'){
          registro.tipo = 'video';
        }

        registro.aula_id = data.id;

        let caminho = null;

        try{
          if(arquivo){
            const extensoes = {
              'image/jpeg':'jpg',
              'image/png':'png',
              'image/webp':'webp',
              'application/pdf':'pdf',
                'video/mp4':'mp4',
                'video/webm':'webm',
                'video/quicktime':'mov'
            };

            caminho = 'aulas/' + data.id + '/' +
              crypto.randomUUID() + '.' +
              extensoes[arquivo.type];

            const {error:erroUpload} =
              await window.wecanSupabase.storage
                .from('wecan-materiais')
                .upload(caminho,arquivo,{
                  upsert:false,
                  contentType:arquivo.type
                });

            if(erroUpload){
              caminho = null;
              throw erroUpload;
            }

            registro.url = window.wecanSupabase.storage
              .from('wecan-materiais')
              .getPublicUrl(caminho).data.publicUrl;
          }

          const {error:erroMaterial} =
            await window.wecanSupabase
              .from('materiais_aula')
              .insert(registro);

          if(erroMaterial) throw erroMaterial;

          card.remove();

        }catch(error){
          if(caminho){
            const {error:limpeza} =
              await window.wecanSupabase.storage
                .from('wecan-materiais')
                .remove([caminho]);

            if(limpeza) console.warn(limpeza);
          }

          throw new Error(
            'A aula foi salva, mas um material falhou: ' +
            error.message
          );
        }
      }

      if(!form.isConnected || wecanUser?.id !== userId ||
         wecanAdmin !== true) return;

      target.replaceChildren();

      const status = document.querySelector('#admin-lesson-status');
      if(status) status.textContent = 'Aula salva com sucesso!';

      mostrarAvisoAdminWeCan(
        'Aula salva com sucesso!',
        'Os dados foram atualizados.'
      );

      await loadAdminLessons();

    }catch(error){
      feedback.textContent = error.code === '23505'
        ? 'Já existe uma aula com esse título neste tópico.'
        : error.message || 'Nao foi possivel salvar.';
      console.warn('Cadastro de aula:',error);

    }finally{
      controles.forEach((c,i)=>c.disabled = estados[i]);
      submit.textContent = 'Salvar aula e materiais';
    }
  };
}


async function iniciarAdminMateriaisWeCan(){
  if(wecanAdmin !== true || adminSection !== 'materials') return;

  const panel = document.querySelector('.student-content > .panel');
  if(!panel) return;

  panel.innerHTML = `
    <h2>Materiais did&aacute;ticos</h2>
    <p>Gerencie os conte&uacute;dos de cada aula.</p>

    <label>Selecionar disciplina
      <select id="wm-disciplina" style="width:100%">
        <option value="">Selecione uma disciplina</option>
      </select>
    </label>

    <label>Selecionar t&oacute;pico
      <select id="wm-topico" style="width:100%" disabled>
        <option value="">Selecione um t&oacute;pico</option>
      </select>
    </label>

    <label>Selecionar aula
      <select id="wm-aula" style="width:100%" disabled>
        <option value="">Selecione uma aula</option>
      </select>
    </label>

    <button class="primary" id="wm-novo" disabled>
      + Novo material
    </button>

    <div id="wm-form"></div>
    <p id="wm-status" role="status"></p>
    <div id="wm-lista"></div>
  `;

  const db = window.wecanSupabase;
  const disciplina = panel.querySelector('#wm-disciplina');
  const topico = panel.querySelector('#wm-topico');
  const aula = panel.querySelector('#wm-aula');
  const novo = panel.querySelector('#wm-novo');
  const status = panel.querySelector('#wm-status');

  function preencher(select, registros, campo, mensagem){
    select.replaceChildren(new Option(mensagem,''));

    for(const item of registros){
      select.add(new Option(item[campo],item.id));
    }

    select.disabled = registros.length === 0;
  }

  let versao = 0;

  try{
    const {data,error} = await db.from('disciplinas')
      .select('id,nome')
      .order('nome');

    if(error) throw error;
    if(!panel.isConnected) return;

    preencher(disciplina,data,'nome','Selecione uma disciplina');

  }catch(error){
    status.textContent = error.message;
  }

  disciplina.onchange = async()=>{
    const atual = ++versao;

    preencher(topico,[],'nome','Selecione um topico');
    preencher(aula,[],'titulo','Selecione uma aula');
    novo.disabled = true;
    status.textContent = '';

    if(!disciplina.value) return;

    const {data,error} = await db.from('topicos')
      .select('id,nome')
      .eq('disciplina_id',disciplina.value)
      .order('ordem');

    if(atual !== versao || !panel.isConnected) return;
    if(error){
      status.textContent = error.message;
      return;
    }

    preencher(topico,data,'nome','Selecione um topico');
  };

  topico.onchange = async()=>{
    const atual = ++versao;

    preencher(aula,[],'titulo','Selecione uma aula');
    novo.disabled = true;
    status.textContent = '';

    if(!topico.value) return;

    const {data,error} = await db.from('aulas')
      .select('id,titulo')
      .eq('topico_id',topico.value)
      .order('ordem');

    if(atual !== versao || !panel.isConnected) return;
    if(error){
      status.textContent = error.message;
      return;
    }

    preencher(aula,data,'titulo','Selecione uma aula');

    if(!data.length){
      status.textContent = 'Nenhuma aula cadastrada neste topico.';
    }
  };

  aula.onchange = ()=>{
    novo.disabled = !aula.value;
    status.textContent = '';
  };

  novo.onclick = ()=>{
    status.textContent = 'Selecao confirmada. Formulario em integracao.';
  };
}

function bindAdmin(){
  iniciarAdminMateriaisWeCan();
  void iniciarAdminCatalogosWeCan();
  if(wecanAdmin === true){
    const topicSelect = document.querySelector('#admin-lesson-topic');

    topicSelect?.addEventListener('change',()=>{
      const add = document.querySelector('#admin-new-lesson');
      if(add) add.disabled = !topicSelect.value;
      loadAdminLessons();
    });

    document.querySelector('#admin-new-lesson')
      ?.addEventListener('click',()=>openAdminLessonForm());

    document.querySelector('#admin-refresh-lessons')
      ?.addEventListener('click',loadAdminLessons);

    if(topicSelect){

      Promise.resolve(loadAdminLessonTopics()).then(()=>{

        if(!topicSelect.isConnected || wecanAdmin !== true) return;

        const escolhido = window.wecanAdminTopicoSelecionado;

        if(escolhido){

          delete window.wecanAdminTopicoSelecionado;

          topicSelect.value = escolhido;

          topicSelect.dispatchEvent(new Event('change'));

        }

      });

    }
  }

  if(wecanAdmin === true){
    document.querySelector('#admin-new-subject')
      ?.addEventListener('click',()=>openAdminSubjectForm());

    document.querySelector('#admin-refresh-subjects')
      ?.addEventListener('click',loadAdminSubjects);

    if(document.querySelector('#admin-subject-list')){
      loadAdminSubjects();
    }
  }

  if(wecanAdmin === true){
    applyAdminMenuStyle();

    document.querySelector('#admin-student-refresh')
      ?.addEventListener('click',loadAdminStudents);

    if(document.querySelector('#admin-student-list')){
      loadAdminStudents();
    }
  }

  if(wecanAdmin === true){
    document.querySelectorAll('[data-admin-section]')
      .forEach(link=>{
        link.addEventListener('click',event=>{
          event.preventDefault();
          adminSection = link.dataset.adminSection;
          render();
        });
      });

    document.querySelector('#admin-refresh')
      ?.addEventListener('click',loadAdminMetrics);

    if(document.querySelector('#admin-metrics')){
      loadAdminMetrics();
    }
  }

  document.querySelector('#admin-retry')?.addEventListener('click',()=>{
    carregarPermissaoWeCan();
    render();
  });
  document.querySelector('#admin-logout')?.addEventListener('click',async()=>{
    const {error} = await window.wecanSupabase.auth.signOut();
    if(error){
      const status = document.querySelector('#admin-status');
      if(status) status.textContent = 'Nao foi possivel sair.';
      return;
    }
    wecanAdmin = false;
    wecanUser = null;
    wecanProfile = null;
    location.hash = 'estudante';
  });
}


function formatarTempoAdminWeCan(horas) {

    const segundos = Math.max(
        0,
        Math.round((Number(horas) || 0) * 3600)
    );

    const h = Math.floor(segundos / 3600);
    const m = Math.floor((segundos % 3600) / 60);
    const s = segundos % 60;

    return `${h}h ${m}min ${s}s`;

}



async function iniciarAdminCatalogosWeCan(){

    if(wecanAdmin !== true) return;

    const configuracoes = {

        exams:{
            modulo:'simulados',
            titulo:'Simulados',
            descricao:'Consulte os simulados e questões cadastradas.',
            busca:'Pesquisar simulado...',
            metricas:{
                simulados:'Simulados cadastrados',
                publicados:'Simulados publicados',
                questoes:'Questões cadastradas',
                alternativas:'Alternativas',
                gabaritos:'Gabaritos',
                conclusoes:'Tentativas concluídas'
            }
        },

        colleges:{
            modulo:'universidades',
            titulo:'Universidades',
            descricao:'Consulte o catálogo de instituições de ensino.',
            busca:'Pesquisar universidade ou sigla...',
            metricas:{
                universidades:'Universidades',
                cursos:'Cursos',
                campi:'Campi e polos',
                ofertas:'Ofertas acadêmicas',
                favoritos:'Universidades favoritas',
                publicadas:'Instituições publicadas'
            }
        },

        essays:{
            modulo:'redacoes',
            titulo:'Redações',
            descricao:'Acompanhe os temas e as estatísticas de redação.',
            busca:'Pesquisar tema de redação...',
            metricas:{
                temas:'Temas cadastrados',
                temas_publicados:'Temas publicados',
                redacoes:'Redações registradas',
                rascunhos:'Rascunhos',
                estudantes:'Estudantes com redações'
            }
        }

    };

    const secao = adminSection;
    const config = configuracoes[secao];

    if(!config) return;

    const db = window.wecanSupabase;

    const panel = document.querySelector(
        '.student-content > .panel'
    );

    if(!panel || !db) return;

    panel.replaceChildren();

    function criar(tag,texto,classe){

        const elemento = document.createElement(tag);

        if(texto !== undefined){
            elemento.textContent = texto;
        }

        if(classe){
            elemento.className = classe;
        }

        return elemento;

    }

    const titulo = criar('h2',config.titulo);
    const descricao = criar('p',config.descricao);

    const metricas = criar('div');

    metricas.style.display = 'grid';

    metricas.style.gridTemplateColumns =
        'repeat(auto-fit,minmax(180px,1fr))';

    metricas.style.gap = '12px';
    metricas.style.margin = '20px 0';

    const pesquisa = criar('input');

    pesquisa.type = 'search';
    pesquisa.placeholder = config.busca;
    pesquisa.maxLength = 150;
    pesquisa.style.width = '100%';

    const atualizar = criar(
        'button','Atualizar','outline-button'
    );

    atualizar.type = 'button';
    atualizar.style.margin = '12px 0';

    const feedback = criar('p');

    feedback.setAttribute('role','status');

    const lista = criar('div');

    lista.style.display = 'grid';
    lista.style.gap = '12px';

    const navegacao = criar('div');

    navegacao.style.display = 'flex';
    navegacao.style.flexWrap = 'wrap';
    navegacao.style.alignItems = 'center';
    navegacao.style.gap = '12px';
    navegacao.style.marginTop = '20px';

    const anterior = criar(
        'button','Anterior','outline-button'
    );

    const proxima = criar(
        'button','Próxima','outline-button'
    );

    anterior.type = 'button';
    proxima.type = 'button';

    const indicador = criar('span');

    navegacao.append(anterior,indicador,proxima);


    panel.append(titulo,descricao,metricas);




    if(secao === 'essays'){

        const ia = criar('section',undefined,'panel');

        ia.style.marginBottom = '20px';

        ia.append(
            criar('h3','Correção por inteligência artificial'),
            criar('p','Em desenvolvimento')
        );

        panel.appendChild(ia);

    }

    panel.append(
        pesquisa,atualizar,feedback,lista,navegacao
    );

    let pagina = 1;
    let paginas = 1;
    let requisicao = 0;
    let temporizador;

    const formatar = valor =>
        Number(valor || 0).toLocaleString('pt-BR');

    async function carregar(){

        const atual = ++requisicao;

        feedback.textContent = 'Carregando dados...';

        anterior.disabled = true;
        proxima.disabled = true;

        try{

            const {data,error} = await db.rpc(
                'admin_catalogos_wecan',
                {
                    p_modulo:config.modulo,
                    p_busca:pesquisa.value.trim(),
                    p_pagina:pagina
                }
            );

            if(error) throw error;

            if(
                atual !== requisicao ||
                !panel.isConnected ||
                adminSection !== secao
            ) return;

            if(!data){
                throw new Error('Resposta do banco indisponível.');
            }

            metricas.replaceChildren();
            lista.replaceChildren();

            for(const [chave,rotulo] of
                Object.entries(config.metricas)){

                const card = criar(
                    'section',undefined,'panel'
                );

                const numero = criar(
                    'h2',formatar(data.resumo?.[chave])
                );

                card.append(criar('p',rotulo),numero);

                metricas.appendChild(card);

            }

            const registros = data.registros || [];

            for(const registro of registros){

                const card = criar(
                    'section',undefined,'panel'
                );

                card.appendChild(
                    criar(
                        'h3',
                        registro.titulo || registro.nome
                    )
                );

                const detalhes = [];

                if(secao === 'exams'){

                    detalhes.push(
                        'Ano: ' + (registro.ano ?? '-'),
                        'Área: ' + (registro.area || '-'),
                        'Tipo: ' + (registro.tipo || '-'),
                        'Questões: ' +
                            formatar(registro.quantidade_questoes),
                        'Tentativas concluídas: ' +
                            formatar(registro.tentativas_concluidas)
                    );

                }

                if(secao === 'colleges'){

                    detalhes.push(
                        'Sigla: ' + (registro.sigla || '-'),
                        'Categoria: ' + (registro.categoria || '-'),
                        'Código e-MEC: ' +
                            (registro.codigo_emec ?? '-'),
                        'Cursos: ' +
                            formatar(registro.quantidade_cursos),
                        'Campi e polos: ' +
                            formatar(registro.quantidade_campi),
                        'Ofertas: ' +
                            formatar(registro.quantidade_ofertas)
                    );

                }

                if(secao === 'essays'){

                    detalhes.push(
                        'Ano: ' + (registro.ano ?? '-'),
                        'Redações registradas: ' +
                            formatar(registro.quantidade_redacoes)
                    );

                }

                for(const detalhe of detalhes){
                    card.appendChild(criar('p',detalhe));
                }

                const status = criar(
                    'p',
                    registro.publicado
                        ? 'Publicado'
                        : 'Não publicado'
                );

                status.style.fontWeight = '600';

                status.style.color = registro.publicado
                    ? '#4ade80'
                    : '#eab54f';


                card.appendChild(status);




                lista.appendChild(card);

            }

            if(!registros.length){

                lista.appendChild(
                    criar('p','Nenhum registro encontrado.')
                );

            }

            paginas = Math.max(
                1,
                Math.ceil(
                    Number(data.total || 0) /
                    Number(data.por_pagina || 20)
                )
            );

            feedback.textContent =
                formatar(data.total) +
                ' registro(s) encontrado(s).';

            indicador.textContent =
                'Página ' + pagina + ' de ' + paginas;

            anterior.disabled = pagina <= 1;
            proxima.disabled = pagina >= paginas;

        }catch(error){

            if(
                atual !== requisicao ||
                !panel.isConnected ||
                adminSection !== secao
            ) return;

            feedback.textContent =
                'Erro ao carregar: ' + error.message;

            console.error('Catalogo administrativo:',error);

        }

    }

    pesquisa.addEventListener('input',()=>{

        clearTimeout(temporizador);

        pagina = 1;

        temporizador = setTimeout(carregar,350);

    });

    atualizar.onclick = ()=>carregar();

    anterior.onclick = ()=>{

        if(pagina > 1){
            pagina--;
            carregar();
        }

    };

    proxima.onclick = ()=>{

        if(pagina < paginas){
            pagina++;
            carregar();
        }

    };

    await carregar();

}
