const legacyEssayTitles = [
  'Crise climática e seus impactos na sociedade brasileira',
  'Desinformação nas redes sociais',
  'Desigualdade social e os direitos das mulheres',
  'Saúde mental entre os jovens',
  'Violência no ambiente escolar'
];

function essayTopic(id) {
  return essayTopics.find(topic => topic.id === id);
}

function essayTitle(key) {
  return essayTopic(key)?.title ?? (Number.isInteger(key) ? legacyEssayTitles[key] : null) ?? 'Minha redação';
}


function savedEssays() {
    return [];
}

function essayCategoryIcon(tone) {
  const icons = {
    pink: '<path d="M20.8 8.6c0 4.8-8.8 10.9-8.8 10.9S3.2 13.4 3.2 8.6A4.6 4.6 0 0 1 12 6.7a4.6 4.6 0 0 1 8.8 1.9Z"/><path d="M4 11h4l1.4-2.6 2.2 5.3 1.6-2.7h6.9"/>',
    green: '<circle cx="9" cy="7" r="3"/><path d="M3 20v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3m1-16a3 3 0 0 1 0 6m1 3a4 4 0 0 1 4 4v3"/>',
    cyan: '<path d="M3 4h18v16H3zM7 4v16M17 4v16M3 9h4m-4 6h4m10-6h4m-4 6h4"/>',
    violet: '<path d="M12 3v17m-4 1h8M5 6h14M3 13l2-7 2 7H3Zm14 0 2-7 2 7h-4Z"/>',
    blue: '<rect x="4" y="4" width="16" height="12" rx="2"/><path d="M4 16l-2 4h20l-2-4"/>',
    orange: '<path d="m2 9 10-5 10 5-10 5-10-5Zm4 2v5c3 3 9 3 12 0v-5m4-2v8"/>'
  };
  return `<span class="essay-icon ${tone}"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[tone]}</svg></span>`;
}

function essayCatalog() {
  return `<div class="essay-catalog"><section class="essay-page">
    <div class="essay-catalog-heading">
      <div><h1>Temas de redação</h1><p>Escolha um tema para começar a escrever.</p></div>
      <a class="text-link" href="#redacao-textos">Meus textos →</a>
    </div>
    <div class="essay-topic-grid">${essayTopics.map(topic => `
      <a class="essay-topic-card" href="#redacao-tema-${topic.id}" aria-labelledby="essay-title-${topic.id}">
        <span class="essay-topic-category">${essayCategoryIcon(topic.tone)}${esc(topic.category)}</span>
        <h2 id="essay-title-${topic.id}">${esc(topic.title)}</h2>
        <span class="essay-topic-action">Escolher tema <span aria-hidden="true">→</span></span>
      </a>`).join('')}</div>
  </section></div>`;
}

function essayMaterials(topic) {
  const draft = null;
  return `<section class="essay-page essay-detail">
    <a class="text-link" href="#redacao">← Voltar aos temas</a>
    <div class="essay-topic-category">${essayCategoryIcon(topic.tone)}${esc(topic.category)}${topic.edition ? ` <span>· ${esc(topic.edition)}</span>` : ''}</div>
    <h1>${esc(topic.title)}</h1>
    <h2>Textos de apoio</h2>
    <p>Leia os três textos antes de começar. Use as ideias como ponto de partida para construir seus próprios argumentos.</p>
    <div class="essay-materials">${topic.texts.map(([title, body], index) => `
      <article class="panel">
        <h3><span class="essay-text-number">Texto ${index + 1}</span>${esc(title)}</h3>
        <p>${esc(body)}</p>
      </article>`).join('')}</div>
    <p class="essay-material-note">Textos de apoio autorais do WeCan, elaborados para prática.</p>
    <a class="button essay-start" href="#redacao-escrever-${topic.id}">Escrever redação →</a>
  </section>`;
}

function essayDraftRoute(id) {
  return '#redacao-rascunho-' + encodeURIComponent(String(id));
}

function essayEditor(topic, draft) {
  return `<section class="essay-page">
    <div class="essay-editor-links"><a class="text-link" href="#redacao">← Voltar aos temas</a>
      ${topic ? `<a class="text-link" href="#redacao-tema-${topic.id}">Reler textos de apoio</a>` : ''}
      <a class="text-link" href="#redacao-textos">Meus textos</a>
    </div>
    <h1>${esc(topic?.title ?? essayTitle(draft.theme))}</h1>
    <div class="essay-layout">
      <section class="panel essay-workspace">
        <div class="learn-heading"><h2>Escreva sua redação</h2><span id="essay-counter">0 palavras</span></div>
        <div class="editor-shell">
          <div class="editor-toolbar"><span>Texto da redação</span></div>
          <label class="visually-hidden" for="essay-editor">Sua redação</label>
          <textarea id="essay-editor" placeholder="Comece a escrever sua redação aqui…">${draft ? '\n'+esc(draft.text) : ''}</textarea>
        </div>
        
<div class="student-actions"
     style="display:flex;gap:12px;flex-wrap:wrap;margin-top:16px">

    <button type="button"
            class="primary"
            id="save-essay-new">
        Salvar redação
    </button>

    <a class="outline-button"
       href="#redacao-textos">
        Meus textos
    </a>

</div>

<p id="essay-feedback"
   role="status"
   aria-live="polite"></p>

<small>
    Suas redações salvas ficam vinculadas à sua conta.
</small>

      </section>
      <aside class="essay-sidebar"><section class="panel">
        <h2>Estrutura da redação</h2>
        <details><summary>Introdução</summary><p>Apresente o tema e sua tese.</p></details>
        <details><summary>Desenvolvimento</summary><p>Explique seus argumentos e relacione-os ao tema.</p></details>
        <details><summary>Conclusão</summary><p>Retome sua tese e apresente uma proposta de intervenção que respeite os direitos humanos.</p></details>
        <button class="primary" id="essay-correct" type="button">Enviar para correção com IA</button>
        <p id="correction-status" role="status"></p>
        <small>A correção por IA ainda será integrada.</small>
      </section></aside>
    </div>
  </section>`;
}



// WECAN - REDACOES NA NUVEM

const wecanTemasRedacao = Object.freeze({
    'sus': 1,
    'envelhecimento': 2,
    'heranca-africana': 3,
    'trabalho-de-cuidado': 4,
    'povos-tradicionais': 5,
    'registro-civil': 6,
    'estigma-saude-mental': 7,
    'desigualdades-regionais': 8,
    'cinema': 9,
    'dados-na-internet': 10,
    'educacao-de-surdos': 11,
    'intolerancia-religiosa': 12
});

function wecanTemaPorId(id) {

    return Object.keys(wecanTemasRedacao).find(
        tema => wecanTemasRedacao[tema] === Number(id)
    );

}

function wecanRedacaoPlaceholder() {

    return `
        <div id="wecan-redacoes-online">
            <p role="status">Carregando redações...</p>
        </div>
    `;

}

function essayPage(route) {

    if (
        route === 'redacao' ||
        route === 'redacao-temas'
    ) return essayCatalog();

    if (route === 'redacao-textos') {

        return `
            <section class="essay-page essay-detail">
                <a class="text-link" href="#redacao">
                    Voltar aos temas
                </a>

                <h1>Meus textos</h1>

                ${wecanRedacaoPlaceholder()}
            </section>
        `;

    }

    if (route.startsWith('redacao-tema-')) {

        const topic = essayTopic(
            route.slice('redacao-tema-'.length)
        );

        if (topic) return essayMaterials(topic);

    }

    if (
        route.startsWith('redacao-escrever-') ||
        route.startsWith('redacao-rascunho-')
    ) return wecanRedacaoPlaceholder();

    return `
        <section class="essay-page">
            <h1>Página de redação não encontrada</h1>
            <a class="text-link" href="#redacao">
                Voltar aos temas
            </a>
        </section>
    `;

}

async function bindEssay(route) {

    const host = document.querySelector(
        '#wecan-redacoes-online'
    );

    if (!host || host.dataset.integrado) return;

    host.dataset.integrado = 'true';

    const db = window.wecanRedacoesDB;
    const supabase = window.wecanSupabase;

    function el(tag, texto, classe) {

        const item = document.createElement(tag);

        if (texto !== undefined)
            item.textContent = texto;

        if (classe)
            item.className = classe;

        return item;

    }

    function link(titulo, destino, classe = 'button') {

        const item = el('a', titulo, classe);

        item.href = destino;

        return item;

    }

    try {

        const { data, error } =
            await supabase.auth.getUser();

        const usuarioId = data?.user?.id;

        if (!host.isConnected) return;

        if (!usuarioId) {

            host.replaceChildren(
                el('p',
                    'Entre na sua conta para escrever e acessar suas redações.'
                ),
                link('Entrar na minha conta', '#estudante')
            );

            return;

        }

        if (error) throw error;

        const registros = await db.listarRedacoes();

        async function mesmaConta() {

            const atual = await supabase.auth.getUser();

            return !atual.error &&
                atual.data?.user?.id === usuarioId;

        }

        if (!await mesmaConta() || !host.isConnected)
            return;

        // LISTAGEM DE REDACOES

        if (
            route === 'redacao-textos' ||
            route === 'minhas-redacoes'
        ) {

            let itens = registros;

            function renderizarLista() {

                if (!host.isConnected) return;

                host.replaceChildren();

                const stats = el(
                    'div',
                    undefined,
                    'student-stats'
                );

                for (const [titulo, total] of [

                    ['Rascunhos', itens.filter(
                        r => r.status === 'rascunho'
                    ).length],

                    ['Total de redações', itens.length]

                ]) {

                    const card = el(
                        'article', undefined, 'panel'
                    );

                    card.append(
                        el('span', titulo),
                        el('strong', String(total))
                    );

                    stats.append(card);

                }

                host.append(stats);

                const acoes = el(
                    'div',
                    undefined,
                    'student-actions'
                );

                acoes.append(
                    link('Escrever nova redação', '#redacao')
                );

                host.append(acoes);

                if (!itens.length) {

                    host.append(el(
                        'p',
                        'Você ainda não salvou nenhuma redação na sua conta.'
                    ));

                    return;

                }

                const lista = el(
                    'div',
                    undefined,
                    'essay-materials'
                );

                for (const registro of itens) {

                    const tema = wecanTemaPorId(
                        registro.tema_id
                    );

                    const card = el(
                        'article',
                        undefined,
                        'panel'
                    );

                    card.append(
                        el(
                            'h2',
                            essayTitle(tema)
                        ),

                        el(
                            'p',
                            'Salvo em ' +
                            dateLabel(registro.atualizado_em)
                        ),

                        

                        el(
                            'small',
                            'Status: ' + registro.status
                        )
                    );

                    const botoes = el(
                        'div',
                        undefined,
                        'student-actions'
                    );

                    botoes.style.cssText =
                        'display:flex;gap:12px;flex-wrap:wrap;';

                    botoes.append(link(
                        registro.status === 'rascunho'
                            ? 'Continuar escrevendo'
                            : 'Visualizar redação',
                        essayDraftRoute(registro.id)
                    ));

                    if (registro.status === 'rascunho') {

                        const excluir = el(
                            'button',
                            'Excluir redação',
                            'outline-button'
                        );

                        excluir.type = 'button';

                        excluir.onclick = async () => {

                            if (!window.confirm(
                                'Deseja excluir esta redação definitivamente?'
                            )) return;

                            excluir.disabled = true;

                            try {

                                if (!await mesmaConta()) {
                                    throw Error('A conta foi alterada.');
                                }

                                await db.excluirRedacao(
                                    registro.id
                                );

                                itens = itens.filter(
                                    r => r.id !== registro.id
                                );

                                renderizarLista();

                            } catch (erro) {

                                excluir.disabled = false;

                                window.alert(
                                    'Não foi possível excluir a redação.'
                                );

                                console.error(erro);

                            }

                        };

                        botoes.append(excluir);

                    }

                    card.append(botoes);

                    lista.append(card);

                }

                host.append(lista);

            }

            renderizarLista();

            return;

        }

        // ABERTURA DO EDITOR

        let tema;
        let registro = null;

        if (
            route.startsWith('redacao-rascunho-') ||
            route.startsWith('texto-')
        ) {

            const prefixo = route.startsWith('texto-')
                ? 'texto-'
                : 'redacao-rascunho-';

            const id = decodeURIComponent(
                route.slice(prefixo.length)
            );

            registro = registros.find(
                r => String(r.id) === id
            );

            if (!registro) {

                host.replaceChildren(
                    el('p', 'Redação não encontrada na sua conta.'),
                    link('Meus textos', '#redacao-textos')
                );

                return;

            }

            tema = wecanTemaPorId(registro.tema_id);

        } else {

            tema = route.slice(
                'redacao-escrever-'.length
            );

            registro = registros.find(
                r =>
                    Number(r.tema_id) === wecanTemasRedacao[tema]
                    && r.status === 'rascunho'
            ) || null;

        }

        const topic = essayTopic(tema);

        if (!topic || !wecanTemasRedacao[tema]) {
            throw Error('Tema indisponivel.');
        }

        host.innerHTML = essayEditor(

            topic,

            registro ? {
                id: registro.id,
                theme: tema,
                text: registro.texto,
                updated: registro.atualizado_em
            } : null

        );

        const editor = host.querySelector(
            '#essay-editor'
        );

        const salvar = host.querySelector(
            '#save-essay-new'
        );

        const feedback = host.querySelector(
            '#essay-feedback'
        );

        const contador = host.querySelector(
            '#essay-counter'
        );

        let redacaoId = registro?.id ?? null;

        function atualizarContagem() {

            const total = editor.value
                .trim()
                .split(/\s+/)
                .filter(Boolean).length;

            contador.textContent =
                total + (
                    total === 1 ? ' palavra' : ' palavras'
                );

        }

        atualizarContagem();

        editor.addEventListener(
            'input',
            atualizarContagem
        );

        if (
            registro &&
            registro.status !== 'rascunho'
        ) {

            editor.readOnly = true;
            salvar.disabled = true;

            feedback.textContent =
                'Esta redação está disponível apenas para leitura.';

        }

        salvar.onclick = async () => {

            if (!editor.value.trim()) {

                feedback.textContent =
                    'Escreva sua redação antes de salvar.';

                return;

            }

            salvar.disabled = true;

            editor.readOnly = true;

            feedback.textContent =
                'Salvando sua redação...';

            try {

                if (!await mesmaConta()) {
                    throw Error('A conta foi alterada.');
                }

                const salvo = await db.salvarRedacao(

                    wecanTemasRedacao[tema],

                    editor.value,

                    redacaoId

                );

                redacaoId = salvo.id;

                feedback.style.color = '#16a34a';

                feedback.textContent =
                    'Redação salva com sucesso! Acesse Meus textos.';

            } catch (erro) {

                feedback.style.color = '';

                feedback.textContent =
                    'Não foi possível salvar. Seu texto continua no editor. Tente novamente.';

                console.error(
                    'WeCan - Erro ao salvar redacao:',
                    erro
                );

            } finally {

                salvar.disabled = false;

                editor.readOnly = false;

            }

        };

        host.querySelector('#essay-correct').onclick = () => {

            host.querySelector(
                '#correction-status'
            ).textContent =
                'A correção por IA ainda está em desenvolvimento. Use Salvar redação para guardar seu texto na conta.';

        };

    } catch (erro) {

        if (host.isConnected) {

            host.replaceChildren(
                el('p', 'Não foi possível carregar suas redações.'),
                link('Voltar aos temas', '#redacao')
            );

        }

        console.error(
            'WeCan - Redacoes:',
            erro
        );

    }

}


// WECAN - CONTADORES DE REDACOES

async function atualizarContadoresRedacoesWeCan() {

    const campos = document.querySelectorAll(
        '[data-wecan-redacoes-total]'
    );

    if (!campos.length) return;

    try {

        const supabase = window.wecanSupabase;

        const { data, error } =
            await supabase.auth.getUser();

        if (!data?.user) {

            for (const campo of campos) {
                campo.textContent = '0';
            }

            return;

        }

        if (error) throw error;

        const usuarioId = data.user.id;

        const resultado = await supabase
            .from('redacoes')
            .select('id', {
                count: 'exact',
                head: true
            })
            .eq('usuario_id', usuarioId);

        if (resultado.error)
            throw resultado.error;

        const atual = await supabase.auth.getUser();

        if (
            atual.error ||
            atual.data?.user?.id !== usuarioId
        ) return;

        for (const campo of campos) {

            if (campo.isConnected) {

                campo.textContent =
                    String(resultado.count ?? 0);

            }

        }

    } catch (erro) {

        for (const campo of campos) {

            if (campo.isConnected) {
                campo.textContent = 'Indisponivel';
            }

        }

        console.error(
            'WeCan - Contador de redacoes:',
            erro
        );

    }

}
