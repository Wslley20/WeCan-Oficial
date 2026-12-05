window.wecanSimuladosDB = (() => {

    const db = window.wecanSupabase;

    function verificar(retorno) {
        if (retorno.error) {
            throw new Error(retorno.error.message);
        }
        return retorno.data;
    }

    return {

        async buscarSimulado(slug) {
            return verificar(await db
                .from('simulados')
                .select('*')
                .eq('slug', slug)
                .eq('publicado', true)
                .single());
        },

        async iniciar(simuladoId, idioma) {
            const parametros = {
                p_simulado_id: simuladoId
            };

            if (idioma) {
                parametros.p_idioma = idioma;
            }

            return verificar(await db.rpc(
                'iniciar_simulado',
                parametros
            ));
        },

        async buscarTentativa(tentativaId) {
            return verificar(await db
                .from('tentativas_simulado')
                .select('*')
                .eq('id', tentativaId)
                .single());
        },

        async questoes(tentativaId) {
            return verificar(await db.rpc(
                'listar_questoes_simulado',
                {
                    p_tentativa_id: tentativaId
                }
            ));
        },

        async alternativas(questaoId) {
            return verificar(await db
                .from('alternativas')
                .select('id,questao_id,letra,texto,imagem_url')
                .eq('questao_id', questaoId)
                .order('letra'));
        },

        async responder(tentativaId, questaoId, alternativaId) {
            const dados = verificar(await db.rpc(
                'responder_questao',
                {
                    p_tentativa_id: tentativaId,
                    p_questao_id: questaoId,
                    p_alternativa_id: alternativaId
                }
            ));

            return dados[0];
        },

        async respostas(tentativaId) {
            return verificar(await db.rpc(
                'listar_respostas_simulado',
                {
                    p_tentativa_id: tentativaId
                }
            ));
        },

        async finalizar(tentativaId) {
            return verificar(await db.rpc(
                'finalizar_simulado',
                {
                    p_tentativa_id: tentativaId
                }
            ));
        },

        async resultado(tentativaId) {
            const dados = verificar(await db.rpc(
                'resultado_simulado',
                {
                    p_tentativa_id: tentativaId
                }
            ));

            return dados[0];
        },

        async refazer(simuladoId, idioma = 'en') {
            return verificar(await db.rpc(
                'refazer_simulado',
                {
                    p_simulado_id: simuladoId,
                    p_idioma: idioma
                }
            ));
        },

        async historico() {
            const { data: auth, error } =
                await db.auth.getUser();

            if (error || !auth.user) {
                throw new Error('Login necessario');
            }

            return verificar(await db
                .from('tentativas_simulado')
                .select('*')
                .eq('usuario_id', auth.user.id)
                .order('iniciado_em', {
                    ascending: false
                }));
        }
    };

})();
