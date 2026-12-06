
// WECAN - REDACOES INTEGRADAS AO SUPABASE

window.wecanRedacoesDB = (() => {

    function cliente() {

        if (!window.wecanSupabase) {
            throw Error('Supabase indisponivel.');
        }

        return window.wecanSupabase;

    }

    function verificar(resposta) {

        if (resposta.error) throw resposta.error;

        return resposta.data;

    }

    async function usuarioAtual() {

        const dados = verificar(
            await cliente().auth.getUser()
        );

        if (!dados?.user) {
            throw Error('Entre na sua conta para salvar redacoes.');
        }

        return dados.user.id;

    }

    return {

        async listarTemas() {

            return verificar(

                await cliente()
                    .from('temas_redacao')
                    .select('id,titulo,publicado')
                    .eq('publicado', true)
                    .order('id')

            ) || [];

        },

        async listarRedacoes() {

            const usuario = await usuarioAtual();

            const registros = [];
            const limite = 100;

            for (let inicio = 0; ; inicio += limite) {

                const pagina = verificar(

                    await cliente()
                        .from('redacoes')
                        .select(
                            'id,usuario_id,tema_id,texto,status,' +
                            'criado_em,atualizado_em'
                        )
                        .eq('usuario_id', usuario)
                        .order('atualizado_em', {
                            ascending: false
                        })
                        .order('id', {
                            ascending: false
                        })
                        .range(inicio, inicio + limite - 1)

                ) || [];

                registros.push(...pagina);

                if (pagina.length < limite) break;

            }

            return registros;

        },

        async salvarRedacao(temaId, texto, redacaoId = null) {

            const usuario = await usuarioAtual();

            if (typeof texto !== 'string' || !texto.trim()) {
                throw Error('Escreva sua redacao antes de salvar.');
            }

            if (!temaId) {
                throw Error('Tema de redacao invalido.');
            }

            const dados = {
                texto: texto,
                atualizado_em: new Date().toISOString()
            };

            if (redacaoId !== null) {

                return verificar(

                    await cliente()
                        .from('redacoes')
                        .update(dados)
                        .eq('id', redacaoId)
                        .eq('usuario_id', usuario)
                        .eq('tema_id', temaId)
                        .eq('status', 'rascunho')
                        .select()
                        .single()

                );

            }

            return verificar(

                await cliente()
                    .from('redacoes')
                    .insert({
                        ...dados,
                        usuario_id: usuario,
                        tema_id: temaId,
                        status: 'rascunho'
                    })
                    .select()
                    .single()

            );

        },

        async excluirRedacao(redacaoId) {

            const usuario = await usuarioAtual();

            return verificar(

                await cliente()
                    .from('redacoes')
                    .delete()
                    .eq('id', redacaoId)
                    .eq('usuario_id', usuario)
                    .eq('status', 'rascunho')
                    .select('id')
                    .single()

            );

        }

    };

})();
