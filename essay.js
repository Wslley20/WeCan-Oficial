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
  const essays = readList('wecan-essays');
  const draft = localRead('wecan-draft-v2', null);
  if (!draft || typeof draft.text !== 'string' || !draft.text.trim()) return essays;
  const id = String(draft.id || localStorageSafe('wecan-active-essay') || 'rascunho-anterior');
  return essays.some(essay => String(essay.id) === id) ? essays : [{ ...draft, id }, ...essays];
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
  const draft = savedEssays().find(essay => essay.theme === topic.id);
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
    <a class="button essay-start" href="#redacao-escrever-${topic.id}">${draft ? 'Continuar redação' : 'Começar redação'} →</a>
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
          <div class="editor-toolbar"><span>Texto da redação</span><button type="button" id="save-essay-new">Salvar rascunho</button></div>
          <label class="visually-hidden" for="essay-editor">Sua redação</label>
          <textarea id="essay-editor" placeholder="Comece a escrever sua redação aqui…">${draft ? '\n'+esc(draft.text) : ''}</textarea>
        </div>
        <p id="essay-feedback" role="status"></p>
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

function essayRouteInfo(route) {
  if (route.startsWith('redacao-rascunho-')) {
    const draft = savedEssays().find(essay => essayDraftRoute(essay.id) === '#' + route);
    return { draft, topic: essayTopic(draft?.theme) };
  }
  const topic = essayTopic(route.slice('redacao-escrever-'.length));
  return { topic, draft: topic && savedEssays().find(essay => essay.theme === topic.id) };
}

function essayPage(route) {
  if (route === 'redacao' || route === 'redacao-temas') return essayCatalog();
  if (route === 'redacao-textos') {
    const essays = savedEssays();
    return `<section class="essay-page essay-detail"><a class="text-link" href="#redacao">← Voltar aos temas</a>
      <h1>Meus textos</h1>
      <div class="essay-materials">${essays.map(essay => `<article class="panel">
        <h2>${esc(essayTitle(essay.theme))}</h2>
        <p>Salvo em ${esc(dateLabel(essay.updated))}</p>
        <a class="text-link" href="${esc(essayDraftRoute(essay.id))}">Continuar escrevendo →</a>
      </article>`).join('') || '<p>Você ainda não salvou um rascunho neste navegador.</p>'}</div></section>`;
  }
  if (route.startsWith('redacao-tema-')) {
    const topic = essayTopic(route.slice('redacao-tema-'.length));
    if (topic) return essayMaterials(topic);
  }
  if (route.startsWith('redacao-escrever-') || route.startsWith('redacao-rascunho-')) {
    const { topic, draft } = essayRouteInfo(route);
    if (topic || draft) return essayEditor(topic, draft);
  }
  return '<section class="essay-page"><h1>Página de redação não encontrada</h1><a class="text-link" href="#redacao">← Voltar aos temas</a></section>';
}

function bindEssay(route) {
  const editor = document.querySelector('#essay-editor');
  if (!editor) return;
  const { topic, draft } = essayRouteInfo(route);
  const updateCount = () => {
    const count = editor.value.trim().split(/\s+/).filter(Boolean).length;
    document.querySelector('#essay-counter').textContent = count + (count === 1 ? ' palavra' : ' palavras');
  };
  updateCount();
  editor.addEventListener('input', updateCount);
  document.querySelector('#save-essay-new').addEventListener('click', () => {
    const feedback = document.querySelector('#essay-feedback');
    if (!editor.value.trim()) {
      feedback.textContent = 'Escreva um trecho antes de salvar o rascunho.';
      return;
    }
    const essays = readList('wecan-essays');
    const id = String(draft?.id ?? 'tema-' + topic.id);
    const record = { id, theme: topic?.id ?? draft.theme, text: editor.value, updated: new Date().toISOString() };
    const next = [record, ...essays.filter(essay => String(essay.id) !== id)];
    feedback.textContent = localWrite('wecan-essays', next)
      ? 'Rascunho salvo neste navegador. Veja em Meus textos.'
      : 'Não foi possível salvar. Copie seu texto para um arquivo.';
  });
  document.querySelector('#essay-correct').addEventListener('click', () => {
    document.querySelector('#correction-status').textContent = 'A correção com IA ainda está em desenvolvimento. Seu texto permanece neste navegador.';
  });
}
