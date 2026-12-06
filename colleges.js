// Fontes: BrasilAPI (CEP), IBGE (municípios e malhas) e OpenStreetMap/Overpass (instituições).
const collegeServices={cep:'https://brasilapi.com.br/api/cep/v2/',cities:'https://servicodados.ibge.gov.br/api/v1/localidades/municipios',shapes:'https://servicodados.ibge.gov.br/api/v3/malhas/municipios/',overpass:'https://overpass-api.de/api/interpreter'};
const collegeCache=new Map();let collegePosition=null;let collegeBusy=false;
function distanceKm(a,b){const rad=x=>x*Math.PI/180,dlat=rad(b.lat-a.lat),dlon=rad(b.lon-a.lon);const h=Math.sin(dlat/2)**2+Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(dlon/2)**2;return 6371*2*Math.atan2(Math.sqrt(h),Math.sqrt(Math.max(0,1-h)));}
function boundsCenter(geometry){let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;function walk(v){if(Array.isArray(v)&&typeof v[0]==='number'&&typeof v[1]==='number'){minX=Math.min(minX,v[0]);maxX=Math.max(maxX,v[0]);minY=Math.min(minY,v[1]);maxY=Math.max(maxY,v[1]);}else if(Array.isArray(v))v.forEach(walk);}walk(geometry.coordinates);if(!isFinite(minX)||!isFinite(minY))throw Error('A referência geográfica não está disponível.');return{lat:(minY+maxY)/2,lon:(minX+maxX)/2};}
async function collegeFetch(url,options={}){const key=url+String(options.body||'');if(collegeCache.has(key))return collegeCache.get(key);const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),30000);try{const response=await fetch(url,{...options,signal:controller.signal});if(!response.ok)throw Error('O serviço de localização ou de instituições está indisponível. Tente novamente mais tarde.');const data=await response.json();collegeCache.set(key,data);return data;}finally{clearTimeout(timer);}}
async function resolveCollegeLocation(query){const postal=query.replace(/\D/g,'');if(/^\d{5}-?\d{3}$/.test(query.trim())){const address=await collegeFetch(collegeServices.cep+postal);if(address.errors||address.type)throw Error('CEP não encontrado. Confira o número ou informe cidade e UF.');const coords=address.location?.coordinates;const lat=Number(coords?.latitude),lon=Number(coords?.longitude);if(coords?.latitude&&coords?.longitude&&Number.isFinite(lat)&&Number.isFinite(lon))return{lat,lon,label:`${address.city}, ${address.state} · referência do CEP`};return resolveCollegeLocation(`${address.city}, ${address.state}`);}
 const normalize=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();let term=query.trim(),uf='';const suffix=term.match(/(?:,|\/|-|\s)\s*([A-Za-z]{2})$/);if(suffix){uf=suffix[1].toUpperCase();term=term.slice(0,suffix.index).trim();}
 const cities=await collegeFetch(collegeServices.cities);if(!Array.isArray(cities))throw Error('Não foi possível consultar as cidades.');const getUF=c=>c.microrregiao?.mesorregiao?.UF?.sigla||c['regiao-imediata']?.['regiao-intermediaria']?.UF?.sigla;const matches=cities.filter(c=>normalize(c.nome)===normalize(term)&&(!uf||getUF(c)===uf));if(matches.length!==1)throw Error(matches.length?'Há cidades com esse nome em mais de um estado. Digite também a UF, por exemplo: São Paulo, SP.':'Cidade não encontrada. Use o nome completo e a UF, ou informe um CEP.');const city=matches[0],shape=await collegeFetch(collegeServices.shapes+city.id+'?formato=application/vnd.geo+json&qualidade=minima');const geometry=shape.features?.[0]?.geometry||shape.geometry;return{...boundsCenter(geometry||{}),label:`${city.nome}, ${getUF(city)||''} · centro geográfico aproximado do município`};}

function bindColleges() {

    const form = document.querySelector('#college-search');

    if (!form || form.dataset.integrado) return;

    form.dataset.integrado = 'true';

    const db = window.wecanFaculdadesDB;
    const course = form.querySelector('#course');
    const city = form.querySelector('#city');
    const status = document.querySelector('#college-status');
    const button = form.querySelector('button.primary');

    const category = form.querySelector('#college-category');
    const modality = form.querySelector('#college-modality');
    const price = form.querySelector('#college-price');
    const radius = form.querySelector('#college-radius');
    const priority = form.querySelector('#college-priority');

    const locationButton =
        form.querySelector('#use-location');

    const resultBox = document.createElement('section');

    resultBox.className = 'college-results panel';
    resultBox.hidden = true;

    resultBox.setAttribute(
        'aria-label',
        'Resultados de faculdades'
    );

    form.closest('.college-box').after(resultBox);

    let position = null;
    let busy = false;
    let filtrosAtuais = null;
    let paginaAtual = 0;
    let origemAtual = null;


    const limite = 30;

    let favoritos = new Set();
    let usuarioFaculdades = null;

    async function atualizarFavoritos() {

        favoritos.clear();
        usuarioFaculdades = null;

        const { data, error } =
            await window.wecanSupabase.auth.getUser();

        if (error || !data?.user) return;

        const usuario = data.user.id;

        const registros = await db.listarFavoritos();

        if (!form.isConnected) return;

        usuarioFaculdades = usuario;

        favoritos = new Set(
            registros.map(
                r => String(r.universidade_id)
            )
        );
    }

    async function alternarFavorito(r, botao) {

        botao.disabled = true;

        try {

            const { data, error } =
                await window.wecanSupabase.auth.getUser();

            if (error || !data?.user) {
                throw Error(
                    'Entre na sua conta para salvar favoritos.'
                );
            }

            if (usuarioFaculdades !== data.user.id) {
                await atualizarFavoritos();
            }

            const id = String(r.universidade_id);

            if (favoritos.has(id)) {

                await db.removerFavorito(r.universidade_id);

                favoritos.delete(id);

            } else {

                await db.adicionarFavorito(
                    r.universidade_id,
                    r.vinculo_id,
                    r.campus_id
                );

                favoritos.add(id);

            }

            form.parentElement.parentElement
                .querySelectorAll('[data-favorito-id]')
                .forEach(el => {

                    if (el.dataset.favoritoId !== id) return;

                    el.textContent = favoritos.has(id)
                        ? 'Remover dos favoritos'
                        : 'Salvar nos favoritos';

                    el.setAttribute(
                        'aria-pressed',
                        String(favoritos.has(id))
                    );

                });

            status.textContent = favoritos.has(id)
                ? 'Instituição salva nos favoritos.'
                : 'Instituição removida dos favoritos.';

        } catch (erro) {

            status.textContent = erro.message;

        } finally {

            botao.disabled = false;

        }
    }

    function preferenciasFormulario() {

        if (!course.value) {
            throw Error('Selecione um curso.');
        }

        if (!form.reportValidity()) {
            throw Error('Confira os filtros informados.');
        }

        return {

            cursoId: Number(course.value),

            categoria: category.value,

            modalidade: modality.value || null,

            mensalidadeMaxima: price.value === ''
                ? null : Number(price.value),

            distanciaMaxima: radius.value === ''
                ? null : Number(radius.value),

            prioridade: priority.value

        };
    }

    async function restaurarPreferencias() {

        const { data, error } =
            await window.wecanSupabase.auth.getUser();

        if (error || !data?.user) return;

        const p = await db.carregarPreferencias();

        if (!p || !form.isConnected) return;

        course.value = String(p.curso_id);
        course.dispatchEvent(
            new Event('change', { bubbles: true })
        );


        category.value = p.categoria || 'todas';

        modality.value = p.modalidade || '';

        price.value = p.mensalidade_maxima ?? '';

        radius.value = p.distancia_maxima_km ?? '';

        priority.value = p.prioridade || 'distancia';
    }


    const graus = {
        bacharelado: 'Bacharelado',
        licenciatura: 'Licenciatura',
        tecnologo: 'Tecnólogo'
    };

    const categorias = {
        publica: 'Pública',
        privada: 'Privada'
    };

    const modalidades = {
        presencial: 'Presencial',
        ead: 'EAD',
        semipresencial: 'Semipresencial'
    };

    const metodos = {
        cep_rua_numero: 'Referência de rua e número',
        cep_rua: 'Referência aproximada da rua',
        cep_aproximado: 'Referência aproximada do CEP',
        indisponivel: 'Localização indisponível'
    };

    function elemento(tag, texto, classe) {

        const el = document.createElement(tag);

        if (texto !== undefined) {
            el.textContent = texto;
        }

        if (classe) {
            el.className = classe;
        }

        return el;
    }

    function moeda(valor) {

        return Number(valor).toLocaleString(
            'pt-BR',
            {
                style: 'currency',
                currency: 'BRL'
            }
        );
    }

    function formatarMensalidade(r) {

        if (r.mensalidade == null) {
            return 'Consultar instituição';
        }

        const menor = Number(r.mensalidade);

        const maior = Number(
            r.mensalidade_maxima_conhecida
            ?? menor
        );

        let valor;

        if (menor === maior) {

            valor = menor === 0
                ? 'Gratuito'
                : moeda(menor);

        } else {

            valor =
                moeda(menor) + ' a ' + moeda(maior);

        }

        if (r.possui_valor_desconhecido) {
            valor += ' (outros turnos: consultar)';
        }

        return valor;
    }

    async function carregarCursos() {

        try {

            if (!db) {
                throw Error('Módulo indisponível.');
            }

            const cursos = await db.listarCursos();

            if (!form.isConnected) return;



            const grupos = new Map();

            course.replaceChildren(
                new Option('Selecione um curso', '')
            );

            const rotulos = new Map();

            for (const c of cursos) {

                const nomeArea =
                    c.area?.trim() || 'Outras áreas';

                if (!grupos.has(nomeArea)) {
                    grupos.set(nomeArea, []);
                }

                grupos.get(nomeArea).push(c);

                const nome = c.nome
                    .toLocaleLowerCase('pt-BR')
                    .replace(
                        /(^|\s)\S/g,
                        letra => letra.toUpperCase()
                    );

                const rotulo = nome + ' — ' +
                    (graus[c.grau] || c.grau);

                rotulos.set(String(c.id), rotulo);

                course.append(
                    new Option(rotulo, String(c.id))
                );
            }

            course.hidden = true;
            course.required = false;

            const seletor = elemento(
                'details', undefined,
                'college-custom-picker'
            );

            const resumo = elemento(
                'summary', 'Selecione seu curso',
                'college-picker-summary'
            );

            const painel = elemento(
                'div', undefined,
                'college-picker-panel'
            );

            const filtro = elemento(
                'input', undefined,
                'college-picker-search'
            );

            filtro.type = 'search';
            filtro.placeholder = 'Pesquisar curso pelo nome...';

            filtro.setAttribute(
                'aria-label', 'Pesquisar curso'
            );

            const lista = elemento(
                'div', undefined,
                'college-picker-list'
            );

            const normalizar = valor =>
                String(valor)
                    .normalize('NFD')
                    .replace(/[\u0300-\u036f]/g, '')
                    .toLowerCase()
                    .trim();

            function atualizarSelecao() {
                resumo.textContent =
                    rotulos.get(course.value)
                    || 'Selecione seu curso';
            }

            course.addEventListener(
                'change', atualizarSelecao
            );

            function desenharCategorias() {

                lista.replaceChildren();

                const busca = normalizar(filtro.value);

                let total = 0;

                const areas = [...grupos.keys()].sort(
                    (a,b) => a.localeCompare(b, 'pt-BR')
                );

                for (const nomeArea of areas) {

                    const encontrados = grupos
                        .get(nomeArea)
                        .filter(c =>
                            normalizar(
                                rotulos.get(String(c.id))
                            ).includes(busca)
                        );

                    if (!encontrados.length) continue;

                    total += encontrados.length;

                    const grupo = elemento(
                        'details', undefined,
                        'college-picker-group'
                    );

                    grupo.open = Boolean(busca);

                    const titulo = elemento(
                        'summary',
                        nomeArea + ' (' +
                        encontrados.length + ')'
                    );

                    grupo.append(titulo);

                    for (const c of encontrados) {

                        const opcao = elemento(
                            'button',
                            rotulos.get(String(c.id)),
                            'college-picker-option'
                        );

                        opcao.type = 'button';

                        opcao.onclick = () => {

                            course.value = String(c.id);

                            course.dispatchEvent(
                                new Event('change', {
                                    bubbles: true
                                })
                            );

                            seletor.open = false;
                            resumo.focus();
                        };

                        grupo.append(opcao);
                    }

                    lista.append(grupo);
                }

                if (!total) {
                    lista.append(
                        elemento(
                            'p',
                            'Nenhum curso encontrado.'
                        )
                    );
                }
            }

            filtro.addEventListener(
                'input', desenharCategorias
            );

            filtro.addEventListener('keydown', e => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                }
            });

            seletor.addEventListener('keydown', e => {

                if (e.key === 'Escape') {
                    seletor.open = false;
                    resumo.focus();
                }
            });

            seletor.addEventListener('toggle', () => {

                if (seletor.open) {
                    filtro.value = '';
                    desenharCategorias();
                    filtro.focus();
                }
            });

            painel.append(filtro, lista);
            seletor.append(resumo, painel);
            course.before(seletor);

            desenharCategorias();
            atualizarSelecao();

            button.disabled = cursos.length === 0;

            status.textContent = cursos.length
                ? `${cursos.length} cursos disponíveis em São Paulo.`
                : 'O catálogo de faculdades ainda não está disponível.';

            console.log(
                'WeCan - Cursos carregados:',
                cursos.length
            );

        } catch (erro) {

            console.error('WeCan - Cursos:', erro);

            status.textContent =
                'Não foi possível carregar os cursos.';

            button.disabled = true;
        }
    }

    function renderResultados(resultados) {

        resultBox.replaceChildren();

        if (!resultados.length) {

            resultBox.append(
                elemento(
                    'h2',
                    'Nenhum resultado encontrado'
                ),
                elemento(
                    'p',
                    'Tente alterar os filtros da pesquisa.'
                )
            );

            resultBox.hidden = false;

            return;
        }

        const total = Number(
            resultados[0].total_resultados || 0
        );

        resultBox.append(
            elemento(
                'h2',
                `${total} resultados encontrados`
            )
        );

        const referencia = origemAtual
            ? `Distâncias estimadas em linha reta a partir de ${origemAtual.label}.`
            : 'Pesquisa realizada sem localização.';

        resultBox.append(
            elemento('p', referencia)
        );

        for (const r of resultados) {

            const card = elemento(
                'article',
                undefined,
                'college-result'
            );


            const cabecalho = elemento(
                'div', undefined, 'college-card-header'
            );

            cabecalho.append(
                elemento(
                    'span',
                    'ENSINO SUPERIOR - SÃO PAULO',
                    'college-eyebrow'
                ),

                elemento(
                    'h3',
                    r.universidade,
                    'college-university-title'
                ),

                elemento(
                    'p',
                    r.curso + ' - ' + (graus[r.grau] || r.grau),
                    'college-course-title'
                )
            );

            const etiquetas = elemento(
                'div', undefined, 'college-tags'
            );

            etiquetas.append(
                elemento(
                    'span',
                    categorias[r.categoria] || r.categoria,
                    'badge'
                ),
                elemento(
                    'span',
                    modalidades[r.modalidade] || r.modalidade,
                    'badge'
                )
            );

            cabecalho.append(etiquetas);

            function indicador(titulo, valor, descricao, classe) {

                const caixa = elemento(
                    'div', undefined, 'college-metric'
                );

                caixa.append(
                    elemento('small', titulo),
                    elemento('strong', valor, classe),
                    elemento('small', descricao)
                );

                return caixa;
            }

            const destaque = elemento(
                'div', undefined, 'college-metrics'
            );

            const distancia = r.distancia_km == null
                ? 'Indisponível'
                : Number(r.distancia_km).toLocaleString(
                    'pt-BR',
                    {maximumFractionDigits: 2}
                ) + ' km';

            destaque.append(
                indicador(
                    'DISTÂNCIA ESTIMADA',
                    distancia,
                    'Em linha reta',
                    'college-distance-value'
                ),

                indicador(
                    'MENSALIDADE',
                    formatarMensalidade(r),
                    r.mensalidade == null
                        ? 'Valor não informado na base'
                        : 'Valor registrado na base',
                    r.mensalidade != null &&
                    Number(r.mensalidade) === 0
                        ? 'college-free-value'
                        : 'college-price-value'
                )
            );

            const qualidade = elemento(
                'div', undefined, 'college-metrics'
            );

            qualidade.append(
                indicador(
                    'IGC - INSTITUIÇÃO',
                    r.igc == null ? 'Não disponível' : r.igc + ' / 5',
                    r.ano_igc
                        ? 'Referência: ' + r.ano_igc
                        : 'Avaliação institucional',
                    'college-score-value'
                ),

                indicador(
                    'CPC - CURSO',
                    r.cpc == null ? 'Não disponível' : r.cpc + ' / 5',
                    r.ano_cpc
                        ? 'Referência: ' + r.ano_cpc
                        : 'Avaliação do curso',
                    'college-score-value'
                )
            );

            const localizacao = elemento(
                'div', undefined, 'college-location'
            );

            localizacao.append(
                elemento('h4', 'Localização'),
                elemento('strong', r.campus),
                elemento('p', r.cidade + ' - ' + r.uf),
                elemento('p', r.endereco || 'Endereço não informado')
            );

            const destino = [
                r.universidade,
                r.campus,
                r.endereco,
                r.cidade,
                r.uf,
                r.cep,
                'Brasil'
            ].filter(Boolean).join(', ');

            const mapa = elemento(
                'a',
                'Ver no Google Maps',
                'primary college-map-link'
            );

            mapa.href =
                'https://www.google.com/maps/search/?api=1&query=' +
                encodeURIComponent(destino);

            mapa.target = '_blank';
            mapa.rel = 'noopener noreferrer';

            const rota = elemento(
                'a',
                'Consultar rota',
                'outline-button college-map-link'
            );

            rota.href =
                'https://www.google.com/maps/dir/?api=1&destination=' +
                encodeURIComponent(destino);

            rota.target = '_blank';
            rota.rel = 'noopener noreferrer';

            const links = elemento(
                'div', undefined, 'college-map-actions'
            );


            links.append(mapa, rota);

            if (
                r.mensalidade == null ||
                r.possui_valor_desconhecido
            ) {

                const consultar = elemento(
                    'a',
                    'Consultar mensalidade',
                    'outline-button college-map-link'
                );

                consultar.href =
                    'https://www.google.com/search?q=' +
                    encodeURIComponent(
                        [
                            r.universidade,
                            r.campus,
                            r.cidade,
                            r.curso,
                            'mensalidade'
                        ].filter(Boolean).join(' ')
                    );

                consultar.target = '_blank';
                consultar.rel = 'noopener noreferrer';

                links.append(consultar);
            }

            localizacao.append(links);

            card.append(
                cabecalho,
                destaque,
                elemento('h4', 'Qualidade acadêmica'),
                qualidade,
                localizacao
            );

            const details =
                document.createElement('details');

            details.append(
                elemento(
                    'summary',
                    'Ver mais informações'
                ),

                elemento(
                    'p',
                    'Endereço: ' +
                    (r.endereco || 'Não informado')
                ),

                elemento(
                    'p',
                    'CEP: ' + (r.cep || 'Não informado')
                ),

                elemento(
                    'p',
                    'Turnos: ' +
                    (
                        Array.isArray(r.turnos)
                        ? r.turnos.join(', ')
                        : 'Não informado'
                    )
                ),

                elemento(
                    'p',
                    'Duração: ' +
                    (
                        r.duracao_semestres
                        ? r.duracao_semestres + ' semestres'
                        : 'Não informada'
                    )
                ),

                elemento(
                    'p',
                    'CPC: ' +
                    (
                        r.cpc == null
                        ? 'Não disponível'
                        : r.cpc + '/5 (' + r.ano_cpc + ')'
                    )
                ),

                elemento(
                    'p',
                    'IGC: ' +
                    (
                        r.igc == null
                        ? 'Não disponível'
                        : r.igc + '/5 (' + r.ano_igc + ')'
                    )
                ),

                elemento(
                    'p',
                    'Precisão geográfica: ' +
                    (
                        metodos[r.metodo_geolocalizacao]
                        || 'Não informada'
                    )
                )
            );


            card.append(details);

            const favorito = elemento(
                'button',

                favoritos.has(String(r.universidade_id))
                    ? 'Remover dos favoritos'
                    : 'Salvar nos favoritos',

                'outline-button college-favorite'
            );

            favorito.type = 'button';

            favorito.dataset.favoritoId =
                String(r.universidade_id);

            favorito.setAttribute(
                'aria-pressed',
                String(
                    favoritos.has(String(r.universidade_id))
                )
            );

            favorito.onclick = () =>
                alternarFavorito(r, favorito);

            card.append(favorito);


            resultBox.append(card);
        }

        const navegacao = elemento(
            'div',
            undefined,
            'college-pagination'
        );

        const anterior = elemento(
            'button',
            'Página anterior',
            'outline-button'
        );

        anterior.type = 'button';
        anterior.disabled = paginaAtual === 0;

        anterior.onclick = () => {
            consultarPagina(paginaAtual - 1);
        };

        const proxima = elemento(
            'button',
            'Próxima página',
            'outline-button'
        );

        proxima.type = 'button';

        proxima.disabled =
            (paginaAtual + 1) * limite >= total;

        proxima.onclick = () => {
            consultarPagina(paginaAtual + 1);
        };

        navegacao.append(
            anterior,

            elemento(
                'span',
                `Página ${paginaAtual + 1} de ${Math.ceil(total / limite)}`
            ),

            proxima
        );

        resultBox.append(navegacao);

        resultBox.append(
            elemento(
                'p',
                'Fontes: Censo da Educação Superior, indicadores do Inep e IBGE/CNEFE 2022. Confirme as condições atuais diretamente com a instituição.',
                'source-note'
            )
        );

        resultBox.hidden = false;

        resultBox.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }

    async function consultarPagina(pagina) {

        if (busy || !filtrosAtuais || pagina < 0) {
            return;
        }

        busy = true;
        button.disabled = true;

        status.textContent = 'Buscando faculdades...';

        try {

            const resultados = await db.buscar({
                ...filtrosAtuais,
                limite,
                offset: pagina * limite
            });

            if (!form.isConnected) return;


            try {

                await atualizarFavoritos();

            } catch (erro) {

                console.warn(
                    'WeCan - Favoritos:',
                    erro.message
                );

            }

            if (!form.isConnected) return;

            paginaAtual = pagina;


            renderResultados(resultados || []);

            status.textContent =
                'Pesquisa concluída. Confira os resultados.';

        } catch (erro) {

            console.error('WeCan - Busca:', erro);

            status.textContent =
                'Não foi possível concluir a pesquisa: ' +
                erro.message;

        } finally {

            busy = false;
            button.disabled = false;

        }
    }

    city.addEventListener('input', () => {

        position = null;

    });

    locationButton?.addEventListener('click', () => {

        if (!navigator.geolocation) {

            status.textContent =
                'Digite uma cidade ou CEP.';

            return;
        }

        status.textContent =
            'Aguardando autorização de localização...';

        navigator.geolocation.getCurrentPosition(

            dados => {

                if (!form.isConnected) return;

                position = {
                    lat: dados.coords.latitude,
                    lon: dados.coords.longitude,
                    label: 'sua localização autorizada'
                };

                city.value = 'Minha localização';

                status.textContent =
                    'Localização obtida.';

            },

            () => {

                status.textContent =
                    'Localização indisponível. Você pode pesquisar sem ela.';

            },

            {
                timeout: 15000,
                maximumAge: 60000
            }

        );

    });

    form.addEventListener('submit', async evento => {

        evento.preventDefault();


        if (busy) return;

        if (!course.value) {

            status.textContent =
                'Selecione um curso antes de pesquisar.';

            const seletor =
                form.querySelector('.college-custom-picker');

            if (seletor) seletor.open = true;

            return;
        }


        busy = true;
        button.disabled = true;

        status.textContent =
            'Preparando a pesquisa...';

        try {

            const local = city.value.trim();

            const origem = position || (
                local
                ? await resolveCollegeLocation(local)
                : null
            );

            if (radius.value && !origem) {

                throw Error(
                    'Informe uma localização para filtrar por distância.'
                );

            }

            if (!form.isConnected) return;

            origemAtual = origem;

            filtrosAtuais = {

                cursoId: Number(course.value),

                latitude: origem?.lat ?? null,

                longitude: origem?.lon ?? null,

                categoria: category.value,

                modalidade: modality.value || null,

                mensalidadeMaxima: price.value === ''
                    ? null
                    : Number(price.value),

                distanciaMaxima: radius.value === ''
                    ? null
                    : Number(radius.value),

                prioridade:
                    !origem && priority.value === 'distancia'
                    ? 'qualidade'
                    : priority.value
            };

            busy = false;

            await consultarPagina(0);

        } catch (erro) {

            console.error('WeCan - Pesquisa:', erro);

            status.textContent = erro.message;

        } finally {

            busy = false;
            button.disabled = false;

        }

    });


    const salvarPreferencias = elemento(
        'button',
        'Salvar minhas preferências',
        'outline-button'
    );

    salvarPreferencias.type = 'button';

    salvarPreferencias.onclick = async () => {

        salvarPreferencias.disabled = true;

        try {

            await db.salvarPreferencias(
                preferenciasFormulario()
            );

            status.textContent =
                'Preferências salvas na sua conta.';

        } catch (erro) {

            status.textContent = erro.message;

        } finally {

            salvarPreferencias.disabled = false;

        }
    };

    const verFavoritos = elemento(
        'button',
        'Meus favoritos',
        'outline-button'
    );

    verFavoritos.type = 'button';

    verFavoritos.onclick = async () => {

        if (busy) return;

        busy = true;
        verFavoritos.disabled = true;

        try {

            await atualizarFavoritos();

            if (!usuarioFaculdades) {

                throw Error(
                    'Entre na sua conta para ver seus favoritos.'
                );

            }

            const registros = [];

            const ids = [...favoritos];

            for (let i = 0; i < ids.length; i += 100) {

                const { data, error } =
                    await window.wecanSupabase
                        .from('universidades')
                        .select('id,nome,sigla,categoria')
                        .eq('publicado', true)
                        .in('id', ids.slice(i, i + 100));

                if (error) throw error;

                registros.push(...(data || []));

            }

            if (!form.isConnected) return;

            resultBox.replaceChildren();

            resultBox.append(
                elemento('h2', 'Minhas faculdades favoritas')
            );

            if (!registros.length) {

                resultBox.append(
                    elemento(
                        'p',
                        'Nenhuma instituição favorita disponível.'
                    )
                );

            }

            for (const r of registros) {

                const card = elemento(
                    'article',
                    undefined,
                    'college-result'
                );

                card.append(
                    elemento('h3', r.nome),

                    elemento(
                        'p',
                        categorias[r.categoria] || r.categoria
                    )
                );

                const remover = elemento(
                    'button',
                    'Remover dos favoritos',
                    'outline-button'
                );

                remover.type = 'button';

                remover.onclick = async () => {

                    remover.disabled = true;

                    try {

                        await db.removerFavorito(r.id);

                        favoritos.delete(String(r.id));

                        card.remove();

                        status.textContent =
                            'Instituição removida dos favoritos.';

                    } catch (erro) {

                        status.textContent = erro.message;

                        remover.disabled = false;

                    }

                };

                card.append(remover);
                resultBox.append(card);

            }

            resultBox.hidden = false;

            resultBox.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });

        } catch (erro) {

            status.textContent = erro.message;

        } finally {

            busy = false;
            verFavoritos.disabled = false;

        }

    };

    const acoes = elemento(
        'div',
        undefined,
        'college-personal-actions'
    );

    acoes.append(
        salvarPreferencias,
        verFavoritos
    );

    form.after(acoes);

    carregarCursos().then(async () => {

        try {

            await restaurarPreferencias();

        } catch (erro) {

            console.warn(
                'WeCan - Preferências:',
                erro.message
            );

        }

    });


}



// WECAN - AREA DE FACULDADES FAVORITAS

async function atualizarContadorFavoritosWeCan() {

    const links = document.querySelectorAll(
        'a[href="#minhas-faculdades"]'
    );

    if (!links.length) return;

    try {

        const { data, error } =
            await window.wecanSupabase.auth.getUser();

        const favoritos = !error && data?.user
            ? await window.wecanFaculdadesDB.listarFavoritos()
            : [];

        for (const link of links) {

            if (!link.isConnected) continue;

            let contador = link.querySelector(
                '.wecan-favorite-counter'
            );

            if (!contador) {

                contador = document.createElement('span');

                contador.className =
                    'wecan-favorite-counter';

                contador.style.cssText =
                    'margin-left:auto;padding:3px 9px;' +
                    'border-radius:20px;background:rgba(59,130,246,.18);' +
                    'color:#60a5fa;font-size:12px;font-weight:700;';

                link.append(contador);

            }

            contador.textContent = favoritos.length;

            contador.setAttribute(
                'aria-label',
                favoritos.length + ' faculdades favoritas'
            );

        }

    } catch (erro) {

        console.error(
            'WeCan - Contador de favoritos:',
            erro
        );

    }

}


async function carregarFaculdadesFavoritasWeCan() {

    const lista = document.querySelector(
        '#wecan-favorite-list'
    );

    const status = document.querySelector(
        '#wecan-favorite-status'
    );

    const busca = document.querySelector(
        '#wecan-favorite-search'
    );

    if (!lista || !status || !busca) return;

    const supabase = window.wecanSupabase;
    const db = window.wecanFaculdadesDB;

    function el(tag, texto, classe) {

        const elemento = document.createElement(tag);

        if (texto !== undefined)
            elemento.textContent = texto;

        if (classe)
            elemento.className = classe;

        return elemento;

    }

    function normalizar(valor) {

        return String(valor || '')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase();

    }

    function verificar(resposta) {

        if (resposta.error) throw resposta.error;

        return resposta.data;

    }

    function moeda(valor) {

        return Number(valor).toLocaleString(
            'pt-BR',
            {
                style: 'currency',
                currency: 'BRL'
            }
        );

    }

    function metrica(titulo, valor) {

        const item = el(
            'div',
            undefined,
            'college-metric'
        );

        item.append(
            el('small', titulo),
            el('strong', valor)
        );

        return item;

    }

    function linkExterno(titulo, url) {

        const link = el(
            'a',
            titulo,
            'outline-button'
        );

        link.href = url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';

        return link;

    }

    try {

        const { data, error } =
            await supabase.auth.getUser();

        if (error || !data?.user) {

            status.textContent =
                'Entre na sua conta para acessar seus favoritos.';

            const login = el(
                'a',
                'Entrar na minha conta',
                'button'
            );

            login.href = '#estudante';

            lista.replaceChildren(login);

            return;

        }

        const usuarioId = data.user.id;

        const favoritos = await db.listarFavoritos();

        const registros = await Promise.all(

            favoritos.map(async favorito => {

                const universidade = verificar(

                    await supabase
                        .from('universidades')
                        .select('id,nome,sigla,categoria,site_url')
                        .eq('id', favorito.universidade_id)
                        .eq('publicado', true)
                        .maybeSingle()

                );

                if (!universidade) return null;

                const igc = verificar(

                    await supabase
                        .from('indices_institucionais')
                        .select('faixa,ano')
                        .eq('universidade_id', universidade.id)
                        .eq('indicador', 'IGC')
                        .order('ano', { ascending: false })
                        .limit(1)
                        .maybeSingle()

                );

                let vinculo = null;
                let campus = null;
                let curso = null;
                let cpc = null;
                let ofertas = [];

                if (
                    favorito.curso_universidade_id
                    && favorito.campus_id
                ) {

                    const respostas = await Promise.all([

                        supabase
                            .from('cursos_universidades')
                            .select('id,curso_id,modalidade,duracao_semestres')
                            .eq('id', favorito.curso_universidade_id)
                            .eq('publicado', true)
                            .maybeSingle(),

                        supabase
                            .from('campus')
                            .select('id,nome,endereco,cidade,uf,cep')
                            .eq('id', favorito.campus_id)
                            .eq('publicado', true)
                            .maybeSingle(),

                        supabase
                            .from('avaliacoes')
                            .select('faixa,ano')
                            .eq('curso_universidade_id',
                                favorito.curso_universidade_id)
                            .eq('indicador', 'CPC')
                            .order('ano', { ascending: false })
                            .limit(1)
                            .maybeSingle(),

                        supabase
                            .from('ofertas')
                            .select('turno,mensalidade')
                            .eq('curso_universidade_id',
                                favorito.curso_universidade_id)
                            .eq('campus_id', favorito.campus_id)
                            .eq('publicado', true)

                    ]);

                    vinculo = verificar(respostas[0]);
                    campus = verificar(respostas[1]);
                    cpc = verificar(respostas[2]);
                    ofertas = verificar(respostas[3]) || [];

                    if (vinculo) {

                        curso = verificar(

                            await supabase
                                .from('cursos')
                                .select('nome,grau')
                                .eq('id', vinculo.curso_id)
                                .eq('publicado', true)
                                .maybeSingle()

                        );

                    }

                }

                return {
                    favorito,
                    universidade,
                    curso,
                    vinculo,
                    campus,
                    igc,
                    cpc,
                    ofertas
                };

            })

        );

        const sessao =
            await supabase.auth.getUser();

        if (
            !lista.isConnected ||
            sessao.data?.user?.id !== usuarioId
        ) return;

        let itens = registros.filter(Boolean);

        function atualizarEstatisticas() {

            document.querySelector(
                '#wecan-favorite-total'
            ).textContent = itens.length;

            document.querySelector(
                '#wecan-favorite-public'
            ).textContent = itens.filter(
                r => r.universidade.categoria === 'publica'
            ).length;

            document.querySelector(
                '#wecan-favorite-private'
            ).textContent = itens.filter(
                r => r.universidade.categoria === 'privada'
            ).length;

        }

        function renderizar() {

            if (!lista.isConnected) return;

            lista.replaceChildren();

            atualizarEstatisticas();

            const termo = normalizar(busca.value);

            const filtrados = itens.filter(r =>

                normalizar([
                    r.universidade.nome,
                    r.universidade.sigla,
                    r.curso?.nome,
                    r.campus?.cidade
                ].join(' ')).includes(termo)

            );

            status.textContent =
                filtrados.length + ' de ' +
                itens.length + ' faculdades favoritas.';

            if (!filtrados.length) {

                lista.append(el(
                    'p',
                    itens.length
                        ? 'Nenhuma faculdade encontrada nesta pesquisa.'
                        : 'Você ainda não possui faculdades favoritas.'
                ));

                return;

            }

            for (const r of filtrados) {

                const u = r.universidade;

                const card = el(
                    'article',
                    undefined,
                    'panel college-result-card'
                );

                card.style.marginBottom = '14px';

                card.append(

                    el('small', 'FACULDADE FAVORITA'),

                    el('h2', u.nome),

                    el(
                        'p',
                        u.categoria === 'publica'
                            ? 'Instituição pública'
                            : 'Instituição privada'
                    )

                );

                if (r.curso) {

                    card.append(el(
                        'p',
                        r.curso.nome + ' - ' +
                        r.curso.grau
                    ));

                } else {

                    card.append(el(
                        'p',
                        'Curso de interesse ainda não associado.'
                    ));

                }

                const valores = r.ofertas
                    .filter(o => o.mensalidade !== null)
                    .map(o => Number(o.mensalidade));

                let mensalidade = 'Consultar instituição';

                if (valores.length) {

                    const minimo = Math.min(...valores);
                    const maximo = Math.max(...valores);

                    mensalidade = maximo === 0
                        ? 'Gratuito'
                        : minimo === maximo
                            ? moeda(minimo)
                            : moeda(minimo) + ' a ' + moeda(maximo);

                    if (
                        r.ofertas.some(
                            o => o.mensalidade === null
                        )
                    ) {
                        mensalidade += ' (valores conhecidos)';
                    }

                }

                const metricas = el(
                    'div',
                    undefined,
                    'college-metrics'
                );

                metricas.append(

                    metrica(
                        'IGC',
                        r.igc?.faixa != null
                            ? r.igc.faixa + '/5 (' + r.igc.ano + ')'
                            : 'Não informado'
                    ),

                    metrica(
                        'CPC',
                        r.cpc?.faixa != null
                            ? r.cpc.faixa + '/5 (' + r.cpc.ano + ')'
                            : 'Não informado'
                    ),

                    metrica(
                        'Mensalidade',
                        mensalidade
                    )

                );

                card.append(metricas);

                if (r.campus) {

                    card.append(

                        el('h3', r.campus.nome),

                        el(
                            'p',
                            [
                                r.campus.endereco,
                                r.campus.cidade,
                                r.campus.uf
                            ].filter(Boolean).join(', ')
                        )

                    );

                }

                if (r.vinculo) {

                    card.append(el(
                        'p',
                        'Modalidade: ' +
                        r.vinculo.modalidade
                    ));

                    if (r.vinculo.duracao_semestres) {

                        card.append(el(
                            'p',
                            'Duração: ' +
                            r.vinculo.duracao_semestres +
                            ' semestres'
                        ));

                    }

                }

                if (r.ofertas.length) {

                    card.append(el(
                        'p',
                        'Turnos: ' +
                        [...new Set(
                            r.ofertas.map(o => o.turno)
                        )].join(', ')
                    ));

                }

                const destino = [
                    u.nome,
                    r.campus?.nome,
                    r.campus?.endereco,
                    r.campus?.cidade,
                    'SP',
                    'Brasil'
                ].filter(Boolean).join(', ');

                const acoes = el(
                    'div',
                    undefined,
                    'student-actions'
                );

                acoes.style.cssText =
                    'display:flex;gap:8px;flex-wrap:wrap;';

                acoes.append(

                    linkExterno(
                        'Google Maps',
                        'https://www.google.com/maps/search/?api=1&query=' +
                        encodeURIComponent(destino)
                    )

                );

                if (r.campus) {

                    acoes.append(linkExterno(
                        'Como chegar',
                        'https://www.google.com/maps/dir/?api=1&destination=' +
                        encodeURIComponent(destino)
                    ));

                }

                if (/^https?:\/\//i.test(u.site_url || '')) {

                    acoes.append(linkExterno(
                        'Site oficial',
                        u.site_url
                    ));

                }

                const remover = el(
                    'button',
                    'Remover dos favoritos',
                    'outline-button'
                );

                remover.type = 'button';

                remover.onclick = async () => {

                    remover.disabled = true;

                    try {

                        const atual =
                            await supabase.auth.getUser();

                        if (
                            atual.data?.user?.id !== usuarioId
                        ) {
                            throw Error('A conta foi alterada.');
                        }

                        await db.removerFavorito(u.id);

                        itens = itens.filter(
                            item => item.universidade.id !== u.id
                        );

                        renderizar();

                        await atualizarContadorFavoritosWeCan();

                    } catch (erro) {

                        status.textContent =
                            'Não foi possível remover o favorito.';

                        remover.disabled = false;

                        console.error(erro);

                    }

                };

                acoes.append(remover);

                card.append(acoes);

                lista.append(card);

            }

        }

        busca.oninput = renderizar;

        renderizar();

        await atualizarContadorFavoritosWeCan();

    } catch (erro) {

        if (status.isConnected) {

            status.textContent =
                'Não foi possível carregar suas faculdades favoritas.';

        }

        console.error(
            'WeCan - Erro ao carregar favoritos:',
            erro
        );

    }

}
