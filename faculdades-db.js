window.wecanFaculdadesDB = (() => {

    function cliente() {
        const db = window.wecanSupabase;

        if (!db) {
            throw new Error(
                'Conexao com o banco de dados indisponivel.'
            );
        }

        return db;
    }

    function verificar(retorno) {
        if (retorno.error) {
            console.error(
                'WeCan - Faculdades:',
                retorno.error
            );

            throw new Error(retorno.error.message);
        }

        return retorno.data;
    }

    async function usuarioAtual() {
        const { data, error } =
            await cliente().auth.getUser();

        if (error || !data?.user) {
            throw new Error(
                'Entre na sua conta para utilizar este recurso.'
            );
        }

        return data.user.id;
    }

    return {

        async listarCursos() {

            const cursos = [];
            const limite = 200;

            for (let pagina = 0; ; pagina++) {

                const dados = verificar(
                    await cliente()
                        .from('cursos')
                        .select('id,nome,grau,area')
                        .eq('publicado', true)
                        .order('nome')
                        .order('grau')
                        .order('id')
                        .range(
                            pagina * limite,
                            (pagina + 1) * limite - 1
                        )
                );

                cursos.push(...(dados || []));

                if (!dados || dados.length < limite) {
                    break;
                }
            }

            return cursos;
        },

        async buscar(filtros = {}) {

            return verificar(
                await cliente().rpc(
                    'buscar_faculdades_wecan',
                    {
                        p_curso_id:
                            filtros.cursoId,

                        p_latitude:
                            filtros.latitude ?? null,

                        p_longitude:
                            filtros.longitude ?? null,

                        p_categoria:
                            filtros.categoria || 'todas',

                        p_modalidade:
                            filtros.modalidade || null,

                        p_mensalidade_maxima:
                            filtros.mensalidadeMaxima ?? null,

                        p_distancia_maxima:
                            filtros.distanciaMaxima ?? null,

                        p_prioridade:
                            filtros.prioridade || 'distancia',

                        p_limite:
                            filtros.limite ?? 30,

                        p_offset:
                            filtros.offset ?? 0
                    }
                )
            );
        },

        async listarFavoritos() {

            const usuario = await usuarioAtual();

            return verificar(
                await cliente()
                    .from('universidades_favoritas')
                    .select('universidade_id,criado_em,curso_universidade_id,campus_id')
                    .eq('usuario_id', usuario)
                    .order('criado_em', {
                        ascending: false
                    })
            );
        },


        async adicionarFavorito(
            universidadeId,
            vinculoId,
            campusId
        ) {

            const usuario = await usuarioAtual();

            if (!vinculoId || !campusId) {
                throw Error(
                    'Selecione um curso e campus validos.'
                );
            }

            const dados = {

                usuario_id: usuario,

                universidade_id: universidadeId,

                curso_universidade_id: vinculoId,

                campus_id: campusId

            };

            verificar(
                await cliente()
                    .from('universidades_favoritas')
                    .upsert(dados, {
                        onConflict:
                            'usuario_id,universidade_id',
                        ignoreDuplicates: true
                    })
            );

            verificar(
                await cliente()
                    .from('universidades_favoritas')
                    .update({
                        curso_universidade_id: vinculoId,
                        campus_id: campusId
                    })
                    .eq('usuario_id', usuario)
                    .eq('universidade_id', universidadeId)
                    .select('universidade_id')
                    .single()
            );

            return true;
        },

        async removerFavorito(universidadeId) {

            const usuario = await usuarioAtual();

            verificar(
                await cliente()
                    .from('universidades_favoritas')
                    .delete()
                    .eq('usuario_id', usuario)
                    .eq(
                        'universidade_id',
                        universidadeId
                    )
            );

            return true;
        },

        async carregarPreferencias() {

            const usuario = await usuarioAtual();

            return verificar(
                await cliente()
                    .from('preferencias_faculdade')
                    .select('*')
                    .eq('usuario_id', usuario)
                    .maybeSingle()
            );
        },

        async salvarPreferencias(filtros) {

            const usuario = await usuarioAtual();

            const dados = {
                usuario_id: usuario,
                curso_id: filtros.cursoId,
                categoria:
                    filtros.categoria || 'todas',

                modalidade:
                    filtros.modalidade || null,

                mensalidade_maxima:
                    filtros.mensalidadeMaxima ?? null,

                distancia_maxima_km:
                    filtros.distanciaMaxima ?? null,

                prioridade:
                    filtros.prioridade || 'distancia'
            };

            verificar(
                await cliente()
                    .from('preferencias_faculdade')
                    .upsert(dados, {
                        onConflict: 'usuario_id'
                    })
            );

            return true;
        }

    };

})();
