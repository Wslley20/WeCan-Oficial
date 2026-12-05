// Questões incorporadas ao site a partir dos cadernos fornecidos pela autora do projeto.
function nativeExamPage(id){const exam=exams.find(e=>e.id===id);if(!exam)return '<h1>Simulado não encontrado</h1>';const unesp=exam.source==='UNESP 2025';return `<section class="native-exam${unesp?' native-exam-unesp':''}"><a class="text-link" href="#simulados">← Voltar aos simulados</a><div class="native-heading"><div><h1>${exam.title}</h1><p>${unesp?'UNESP 2025 · 1ª fase · versão 1':'ENEM 2023 · 1º dia amarelo / 2º dia azul · sem a proposta de redação'}</p></div><a class="outline-button" href="#meus-simulados">Meus simulados</a></div><div class="native-controls">${!unesp&&exam.start===1?'<label for="native-language">Língua estrangeira<select id="native-language"><option value="en">Inglês</option><option value="es">Espanhol</option></select></label>':''}${exam.id==='unesp-natureza'?'<button class="outline-button" id="native-periodic-table" type="button">Consultar tabela periódica</button>':''}<span id="native-progress" role="status"></span><button class="outline-button" id="restart-native" type="button">Refazer simulado</button></div><div class="native-layout"><form class="panel native-question" id="official-exam" data-native="true" data-exam="${id}"><div id="native-question-content"></div><div class="native-question-actions"><button class="outline-button" id="native-prev" type="button">← Anterior</button><button class="primary" id="native-check" type="button">Conferir resposta</button><button class="outline-button" id="native-next" type="button">Próxima →</button></div><p id="native-feedback" role="status" aria-live="polite"></p><button class="primary finish-native" id="native-finish" type="submit" aria-describedby="native-required">Finalizar simulado e ver resultado</button><p id="native-required" role="status"></p><button type="button" class="outline-button" id="native-first-missing">Ir para a primeira questão pendente →</button><p id="native-storage-status" role="status"></p></form><aside class="panel native-navigation"><h2>Questões</h2><p>Escolha um número para navegar.</p><div id="native-question-nav"></div><p class="native-legend">Azul: respondida · Verde: correta · Vermelho: incorreta · Cinza: anulada</p></aside></div><dialog id="native-image-dialog" class="native-image-dialog"><div class="native-dialog-bar"><strong id="native-dialog-title">Questão ampliada</strong><button type="button" class="outline-button" id="native-close-image">Fechar ×</button></div><div id="native-dialog-images"></div></dialog><section class="panel native-results" id="native-results" hidden><h2>Seu resultado</h2><p id="exam-feedback" role="status"></p><p>Resultado em acertos.${!unesp&&exam.start<=164&&exam.end>=164?' A questão 164 está anulada.':''}</p><div id="exam-review"></div></section><p class="source-note">${unesp?'Fonte: UNESP 2025, prova de Conhecimentos Gerais (VNSP2404), gabarito versão 1. A numeração segue o caderno original.':'Fonte: ENEM 2023, aplicação regular, D1 caderno 2 amarelo e D2 caderno 7 azul.'}</p></section>`;}
function showNativeExamImages(title,parts){
 document.querySelector('#native-dialog-title').textContent=title;
 document.querySelector('#native-dialog-images').innerHTML=parts.map(p=>`<img src="${p.src}" alt="${title}" width="${p.width}" height="${p.height}">`).join('');
 document.querySelector('#native-image-dialog').showModal();
}
function missingAnswerNumbers(exam,answers){const missing=[];for(let n=exam.start;n<=exam.end;n++)if(examAnswer(exam,n)!=='X'&&!/^[ABCDE]$/.test(answers['q'+n]||''))missing.push(n);return missing;}

async function bindNativeExam(){
    const form = document.querySelector(
        '#official-exam[data-native="true"]'
    );

    if (!form || form.dataset.onlineBound) return;
    form.dataset.onlineBound = 'true';

    const root = form.closest('.native-exam');
    const el = id => root.querySelector('#' + id);
    const api = window.wecanSimuladosDB;

    let simulado, tentativa, questoes = [];
    let respostas = new Map();
    let selecionadas = new Map();
    let alternativas = new Map();
    let atual = 0;
    let ocupado = false;

    const status = mensagem => {
        el('native-storage-status').textContent = mensagem;
    };

    const seguro = valor => String(valor ?? '')
        .replace(/[&<>"']/g, c => ({
            '&':'&amp;', '<':'&lt;', '>':'&gt;',
            '"':'&quot;', "'":'&#39;'
        })[c]);

    const imagem = url => {
        if (!url) return '';
        try {
            const u = new URL(url, document.baseURI);
            if (!['http:', 'https:'].includes(u.protocol))
                return '';
            return seguro(u.href);
        } catch {
            return '';
        }
    };

    function travar(valor){
        ocupado = valor;
        root.querySelectorAll('button,select,input')
            .forEach(b => b.disabled = valor);
    }

    function pendentes(){
        return questoes.filter(q =>
            !q.anulada &&
            !respostas.has(q.questao_id)
        );
    }

    function carregarRespostas(lista){
        respostas = new Map(
            lista.map(r => [r.questao_id, r])
        );
    }

    async function carregar(id){
        tentativa = await api.buscarTentativa(id);

        const dados = await Promise.all([
            api.questoes(id),
            api.respostas(id)
        ]);

        questoes = dados[0];

        carregarRespostas(dados[1]);

        selecionadas.clear();
        alternativas.clear();

        if (!questoes.length)
            throw new Error('Simulado sem questoes.');

        atual = 0;

        const idioma = el('native-language');

        if (idioma)
            idioma.value = tentativa.idioma;

        el('native-results').hidden = true;

        await desenhar();

        if (tentativa.finalizado_em)
            await resultado();
    }

    async function desenhar(){
        if (!form.isConnected) return;

        const q = questoes[atual];

        if (!q) return;

        travar(true);

        try {
            if (!alternativas.has(q.questao_id)){
                alternativas.set(
                    q.questao_id,
                    await api.alternativas(q.questao_id)
                );
            }

            if (!form.isConnected) return;

            const opcoes = alternativas.get(q.questao_id);
            const r = respostas.get(q.questao_id);
            const escolha = r?.alternativa_id ??
                selecionadas.get(q.questao_id);

            const fechado = Boolean(
                tentativa.finalizado_em ||
                tentativa.cancelado_em
            );

            const imagens = (
                Array.isArray(q.imagens)
                    ? q.imagens
                    : [q.imagem_url]
            ).map(imagem).filter(Boolean);

            el('native-question-content').innerHTML = `
                <div class="native-question-title">
                    <h2>Questao ${q.numero_original}</h2>
                    <span class="badge">
                        ${seguro(simulado.area)}
                    </span>
                </div>

                ${q.anulada ? `
                    <p class="notice">
                        Questao anulada.
                        Nao entra na contagem de acertos.
                    </p>` : ''}

                <div class="native-question-images">
                    ${imagens.map(src => `
                        <figure>
                            <img src="${src}"
                                 alt="Enunciado original">
                        </figure>
                    `).join('')}
                </div>

                ${imagens.length ? `
                    <button type="button"
                        class="outline-button"
                        id="native-zoom">
                        Ampliar enunciado e figuras
                    </button>
                ` : ''}

                <details class="native-text-version"
                    ${imagens.length ? '' : 'open'}>
                    <summary>Ler versao em texto</summary>
                    <pre>${seguro(q.enunciado)}</pre>
                </details>

                <fieldset class="native-alternatives">
                    <legend>Marque sua resposta</legend>

                    ${opcoes.map(a => `
                        <label class="${
                            r?.alternativa_correta_id === a.id
                                ? 'answer-correct'
                                : r && escolha === a.id
                                    ? 'answer-wrong'
                                    : ''
                        }">

                            <input type="radio"
                                name="questao-online"
                                value="${a.id}"
                                ${escolha === a.id
                                    ? 'checked' : ''}
                                ${r || q.anulada || fechado
                                    ? 'disabled' : ''}>

                            <strong>${seguro(a.letra)}</strong>

                            <span class="native-option-content">
                                ${imagem(a.imagem_url) ? `
                                    <img class="native-option-image"
                                        src="${imagem(a.imagem_url)}"
                                        alt="${seguro(a.texto)}">
                                ` : seguro(a.texto)}
                            </span>
                        </label>
                    `).join('')}
                </fieldset>
            `;

            el('native-zoom')?.addEventListener(
                'click', () => {
                    el('native-dialog-title').textContent =
                        'Questao ' + q.numero_original;

                    el('native-dialog-images').innerHTML =
                        imagens.map(src =>
                            `<img src="${src}" alt="Questao ampliada">`
                        ).join('');

                    el('native-image-dialog').showModal();
                }
            );

            el('native-question-content')
                .querySelectorAll('input[type="radio"]')
                .forEach(input => {
                    input.addEventListener('change', () => {
                        selecionadas.set(
                            q.questao_id,
                            Number(input.value)
                        );

                        status(
                            'Alternativa selecionada. ' +
                            'Clique em Conferir resposta para salvar.'
                        );

                        el('native-check').disabled = false;
                    });
                });

            const feedback = el('native-feedback');

            feedback.className = r
                ? r.acertou ? 'is-correct' : 'is-wrong'
                : '';

            feedback.textContent = q.anulada
                ? 'Questao anulada.'
                : r
                    ? r.acertou
                        ? 'Voce acertou!'
                        : 'Resposta correta: ' + r.letra_correta
                    : '';

            if (r?.explicacao)
                feedback.textContent += ' ' + r.explicacao;

            const nav = el('native-question-nav');

            nav.innerHTML = questoes.map((item, i) => {
                const resposta = respostas.get(item.questao_id);

                const classe = item.anulada
                    ? 'annulled'
                    : resposta
                        ? resposta.acertou
                            ? 'correct' : 'wrong'
                        : selecionadas.has(item.questao_id)
                            ? 'answered' : '';

                return `
                    <button type="button"
                        class="${classe}"
                        data-indice="${i}"
                        ${i === atual
                            ? 'aria-current="true"' : ''}>
                        ${item.numero_original}
                    </button>`;
            }).join('');

            nav.querySelectorAll('button').forEach(b => {
                b.onclick = async () => {
                    if (ocupado) return;
                    atual = Number(b.dataset.indice);
                    await executar(desenhar);
                };
            });

            const faltam = pendentes().length;
            const validas = questoes.filter(q => !q.anulada).length;

            el('native-progress').textContent =
                `${validas - faltam} de ${validas} questoes validas respondidas`;

            el('native-required').textContent = fechado
                ? 'Tentativa encerrada.'
                : faltam
                    ? `Faltam ${faltam} respostas confirmadas.`
                    : 'Voce ja pode finalizar o simulado.';

            travar(false);

            el('native-prev').disabled = atual === 0;
            el('native-next').disabled =
                atual === questoes.length - 1;

            el('native-check').disabled =
                fechado || Boolean(r) || q.anulada ||
                !selecionadas.has(q.questao_id);

            el('native-finish').disabled =
                fechado || faltam > 0;

            el('native-first-missing').hidden =
                fechado || faltam === 0;

            if (el('native-language'))
                el('native-language').disabled =
                    fechado || respostas.size > 0;

            el('native-question-content')
                .querySelectorAll('input')
                .forEach(input => {
                    input.disabled =
                        fechado || Boolean(r) || q.anulada;
                });

        } catch (erro){
            travar(true);
            throw erro;
        }
    }

    
async function resultado(){
        if (!el('native-retry-result')) {
            const botao = document.createElement('button');

            botao.id = 'native-retry-result';
            botao.type = 'button';
            botao.className = 'primary';
            botao.textContent = 'Tentar novamente';
            botao.style.marginTop = '20px';

            botao.onclick = () =>
                el('restart-native').click();

            el('native-results').appendChild(botao);
        }

        const r = await api.resultado(tentativa.id);

        const validas = questoes.filter(q => !q.anulada).length;

        const percentual = validas
            ? Math.round(Number(r.acertos) / validas * 100)
            : 0;

        el('native-results').hidden = false;

        el('exam-feedback').textContent =
            `${r.acertos} acertos de ${validas} questoes validas (${percentual}%). ` +
            `${r.erros} erros.`;

        el('exam-review').innerHTML =
            '<div class="native-review-list">' +
            questoes.map((q, i) => {
                const resposta = respostas.get(q.questao_id);

                return `
                    <button type="button" data-review="${i}"
                        class="${q.anulada ? '' :
                            resposta?.acertou
                                ? 'is-correct' : 'is-wrong'}">
                        Questao ${q.numero_original} -
                        ${q.anulada ? 'Anulada' :
                            resposta?.acertou ? 'Acertou' :
                            resposta ? 'Errou' : 'Nao respondida'}
                        ${resposta?.letra_correta
                            ? ' - Correta: ' +
                                seguro(resposta.letra_correta)
                            : ''}
                    </button>`;
            }).join('') + '</div>';

        el('exam-review')
            .querySelectorAll('[data-review]')
            .forEach(b => {
                b.onclick = async () => {
                    atual = Number(b.dataset.review);
                    await executar(desenhar);
                    form.scrollIntoView({behavior:'smooth'});
                };
            });
    }

    async function executar(acao){
        if (ocupado || !form.isConnected) return;

        travar(true);

        try {
            await acao();
        } catch (erro){
            console.error('WeCan - Simulados:', erro);
            status('Erro: ' + erro.message);

            travar(true);

            const recuperar = document.createElement('button');
            recuperar.type = 'button';
            recuperar.className = 'outline-button';
            recuperar.textContent = 'Recarregar simulado';
            recuperar.onclick = () => location.reload();

            el('native-storage-status').after(recuperar);
        }
    }

    form.addEventListener('submit', event => {
        event.preventDefault();

        executar(async () => {
            if (pendentes().length)
                throw new Error('Existem questoes pendentes.');

            await api.finalizar(tentativa.id);

            tentativa = await api.buscarTentativa(tentativa.id);

            await desenhar();
            await resultado();

            status('Simulado finalizado no banco de dados.');

            el('native-results').scrollIntoView({
                behavior:'smooth'
            });
        });
    });

    el('native-check').onclick = () => executar(async () => {
        const q = questoes[atual];

        const alternativa = selecionadas.get(q.questao_id);

        if (!alternativa || respostas.has(q.questao_id)){
            await desenhar();
            return;
        }

        await api.responder(
            tentativa.id,
            q.questao_id,
            alternativa
        );

        carregarRespostas(
            await api.respostas(tentativa.id)
        );

        selecionadas.delete(q.questao_id);

        await desenhar();

        status('Resposta salva no Supabase.');
    });

    el('native-prev').onclick = () => executar(async () => {
        atual = Math.max(0, atual - 1);
        await desenhar();
    });

    el('native-next').onclick = () => executar(async () => {
        atual = Math.min(questoes.length - 1, atual + 1);
        await desenhar();
    });

    el('native-first-missing').onclick = () =>
        executar(async () => {
            const primeira = pendentes()[0];

            if (primeira)
                atual = questoes.indexOf(primeira);

            await desenhar();
        });

    el('restart-native').onclick = () => {
        if (ocupado) return;

        if (!window.confirm(
            'Deseja iniciar uma nova tentativa? ' +
            'O historico anterior sera preservado.'
        )) return;

        executar(async () => {
            const id = await api.refazer(
                simulado.id,
                tentativa.idioma
            );

            await carregar(id);
            status('Nova tentativa criada no Supabase.');
        });
    };

    if (el('native-language')){
        el('native-language').onchange = () =>
            executar(async () => {
                const idioma = el('native-language').value;

                const id = await api.iniciar(
                    simulado.id, idioma
                );

                await carregar(id);
                status('Idioma atualizado.');
            });
    }

    el('native-close-image').onclick = () =>
        el('native-image-dialog').close();

    if (el('native-periodic-table')){
        el('native-periodic-table').onclick = () =>
            showNativeExamImages(
                'Tabela periodica',
                [unespPeriodicTable]
            );
    }

    await executar(async () => {
        if (!api)
            throw new Error('Integracao nao carregada.');

        status('Carregando simulado do Supabase...');

        simulado = await api.buscarSimulado(form.dataset.exam);

        const historico = await api.historico();

        const anteriores = historico.filter(t =>
            t.simulado_id === simulado.id &&
            !t.cancelado_em
        );

        const aberta = anteriores.find(t => !t.finalizado_em);

        const anterior = aberta || anteriores[0];

        const id = anterior
            ? anterior.id
            : await api.iniciar(simulado.id);

        await carregar(id);

        status('Simulado conectado ao Supabase.');
    });
}
