// Fluxo visual de acesso. A autenticação real será conectada a um serviço seguro.
// Não armazene senhas ou uma variável "logado=true" para proteger dados reais.
const previewMode = new URLSearchParams(location.search).get('preview')==='1';
const authRoutes = new Set(['estudante','cadastro','recuperar']);
// Todas as atividades estão abertas nesta etapa do projeto.
function guardRoute(route){
  if(route === 'admin' && wecanAdmin !== true){
    return 'admin-verificacao';
  }
  return route;
}
const authSvg = name => {
  const shapes={mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 6 9 7 9-7"/>',lock:'<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V6a4 4 0 0 1 8 0v4m-4 5v2"/>',eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',user:'<circle cx="12" cy="7" r="4"/><path d="M4 22v-3a8 8 0 0 1 16 0v3"/>'};
  return `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shapes[name]}</svg>`;
};
const authBrand=()=>`<a class="auth-brand" href="#inicio" aria-label="WeCan, voltar ao início"><span class="auth-logo">W</span><span>We<em>Can</em><small>Estude hoje, conquiste amanhã.</small></span></a>`;
function authInput(id,label,type,placeholder,icon,autocomplete){return `<label for="${id}">${label}</label><div class="auth-input">${authSvg(icon)}<input id="${id}" name="${id}" type="${type}" placeholder="${placeholder}" autocomplete="${autocomplete}" required ${type==='password'?'minlength="8"':''}>${type==='password'?`<button type="button" class="password-eye" data-password="${id}" aria-label="Mostrar senha" aria-pressed="false">${authSvg('eye')}</button>`:''}</div>`;}
function authPage(route){
  const register=route==='cadastro',recover=route==='recuperar';
  const title=register?'Crie sua conta':recover?'Entrar com código de acesso':'Entrar na sua conta';
  const subtitle=register?'Crie sua conta gratuita e comece a estudar.':recover?'Use o codigo de acesso para recuperar sua conta.':'Acesse sua conta WeCan para continuar.';
  const privacy = `<fieldset class="auth-privacy">
    <legend>Privacidade e LGPD</legend>
    <p>O WeCan armazena seus dados de cadastro, como nome e e-mail, no banco de dados. Sua senha e gerenciada com seguranca pelo servico de autenticacao do Supabase.</p>
    <a class="text-link" href="#privacidade">Ler o aviso de privacidade</a>
    <label><input type="radio" name="consent" value="yes" required> Concordo com o uso desses dados para minha conta local</label>
    <label><input type="radio" name="consent" value="no"> Não concordo</label>
  </fieldset>`;
  // WECAN_RANKING_CADASTRO
  const rankingChoice = `<fieldset class="auth-privacy auth-ranking">
    <legend>Ranking dos estudantes</legend>
    <label>
      <input type="checkbox" name="participar_ranking" value="true">
      Quero participar do ranking dos estudantes.
    </label>
    <p>Seu nome e tempo de estudo aparecerao na classificacao somente depois que voce acumular tempo. Voce podera alterar essa escolha nas configuracoes.</p>
  </fieldset>`;
  const email=authInput('email','E-mail','email','Digite seu e-mail','mail','email');
  const content=recover
    ? `${email}${authInput('access-code','Código de acesso','text','Digite o código completo','lock','one-time-code')}<button class="auth-submit" type="submit">Entrar com código →</button>`
    : `${register?authInput('name','Nome','text','Como você se chama?','user','name'):''}${email}${authInput('password','Senha','password',register?'No mínimo 8 caracteres':'Digite sua senha','lock',register?'new-password':'current-password')}${register?authInput('confirm-password','Confirmar senha','password','Repita sua senha','lock','new-password')+rankingChoice+privacy:'<a class="forgot-link" href="#recuperar">Entrar com código de acesso</a>'}<button class="auth-submit" type="submit">${register?'Criar conta':'Entrar'} →</button>`;
  return `<section class="auth-layout"><aside class="auth-story">${authBrand()}<div class="auth-story-copy"><h1>Tudo para<br>a sua jornada<br><em>no ENEM.</em></h1><p>Resumos, simulados, exercícios e uma comunidade para você estudar com mais confiança.</p><div class="auth-rule"></div><div class="auth-benefit"><span>${subjectIcon('book')}</span><div><strong>Conteúdos organizados</strong><small>Estude no seu ritmo</small></div></div><div class="auth-benefit"><span>${dashboardIcon('chart')}</span><div><strong>Prática para o ENEM</strong><small>Treine seus conhecimentos</small></div></div><div class="auth-benefit"><span>${authSvg('user')}</span><div><strong>Aprendizado em comunidade</strong><small>Um espaço para trocar conhecimentos</small></div></div></div></aside><div class="auth-form-side"><a class="auth-back" href="#inicio">← Voltar ao início</a><div class="auth-form-inner">${authBrand()}<h2>${title}</h2><p class="auth-subtitle">${subtitle}</p><form id="account-form" data-mode="${route}">${content}<p class="auth-feedback" id="auth-feedback" role="status" aria-live="polite"></p></form>${false?'<div class="social-login"><button class="google-login" id="google-login" type="button" aria-controls="auth-feedback"><svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#4285F4" d="M46 24.5c0-1.5-.1-3-.4-4.5H24v8.5h12.3a10.6 10.6 0 0 1-4.6 7v5.8h7.4c4.4-4 6.9-9.9 6.9-16.8Z"/><path fill="#34A853" d="M24 47c6.2 0 11.4-2 15.1-5.7l-7.4-5.8a13.8 13.8 0 0 1-20.6-7.2H3.5v6A23 23 0 0 0 24 47Z"/><path fill="#FBBC05" d="M11.1 28.3a13.8 13.8 0 0 1 0-8.6v-6H3.5a23 23 0 0 0 0 20.6l7.6-6Z"/><path fill="#EA4335" d="M24 10.1c3.4 0 6.4 1.2 8.8 3.4l6.6-6.6A22.1 22.1 0 0 0 24 1 23 23 0 0 0 3.5 13.7l7.6 6A13.8 13.8 0 0 1 24 10.1Z"/></svg>Entrar com Google</button></div>':''}<div class="auth-links"><a class="text-link" href="#painel">Explorar área do estudante →</a> ${register?'':'<a class="text-link" href="#privacidade">Privacidade e LGPD</a>'}</div><p class="auth-switch">${register?'Já tem uma conta? <a href="#estudante">Entre</a>':recover?'<a href="#estudante">Voltar para o login</a>':'Não tem uma conta? <a href="#cadastro">Cadastre-se</a>'}</p><p class="auth-setup">Autenticacao WeCan em fase de testes.</p></div></div></section>`;
}

// WECAN_SUPABASE_AUTH
function bindAuth(){
  const feedback = document.querySelector('#auth-feedback');
  const form = document.querySelector('#account-form');
  if (!form) return;

  // Os olhinhos desta rotina pertencem somente ao login e cadastro.
  form.querySelectorAll('[data-password]').forEach(button => {
    button.addEventListener('click', () => {
      const input = document.getElementById(button.dataset.password);
      if (!input) return;

      const visible = input.type === 'password';
      input.type = visible ? 'text' : 'password';
      button.setAttribute('aria-label', visible ? 'Ocultar senha' : 'Mostrar senha');
      button.setAttribute('aria-pressed', String(visible));
    });
  });

  form.addEventListener('submit', async event => {
    event.preventDefault();

    const button = form.querySelector('[type=submit]');
    if (button.disabled) return;

    button.disabled = true;
    feedback.textContent = 'Aguarde...';

    try {
      if (!window.wecanSupabase) {
        throw new Error('Conexao com o Supabase indisponivel.');
      }

      const values = new FormData(form);
      const email = String(values.get('email') || '').trim().toLowerCase();
      const mode = form.dataset.mode;

      if (mode === 'cadastro') {
        const nome = String(values.get('name') || '').trim();
        const senha = String(values.get('password') || '');
        const confirmacao = String(values.get('confirm-password') || '');

        if (!nome) throw new Error('Informe seu nome.');
        if (senha.length < 8) throw new Error('A senha precisa ter pelo menos 8 caracteres.');
        if (senha !== confirmacao) throw new Error('As senhas nao coincidem.');
        if (values.get('consent') !== 'yes') {
          throw new Error('Voce precisa concordar com a politica de privacidade.');
        }

        const { data, error } = await window.wecanSupabase.auth.signUp({
          email,
          password: senha,
          options: {
            data: { nome: nome, participar_ranking: values.get('participar_ranking') === 'true' }
          }
        });

        if (error) throw error;

        form.reset();

        if (data.session && data.user) {
          wecanUser = data.user;
          await carregarPermissaoWeCan();
          await carregarPerfilWeCan();
          feedback.textContent = 'Conta criada com sucesso!';
          location.hash = 'painel';
        } else {
          feedback.textContent =
            'Cadastro recebido! Verifique seu e-mail para confirmar a conta antes de entrar.';
        }

        return;
      }

      if (mode !== 'estudante') {
        feedback.textContent = 'A recuperacao por codigo ainda precisa ser integrada.';
        return;
      }

      const { data, error } = await window.wecanSupabase.auth.signInWithPassword({
        email,
        password: values.get('password')
      });

      if (error) throw error;

      wecanUser = data.user;
      form.reset();

      await carregarPermissaoWeCan();
      await carregarPerfilWeCan();

      location.hash = wecanAdmin === true ? 'admin' : 'painel';

    } catch (error) {
      console.error('Erro na autenticacao WeCan:', error);

      const mensagem = error.message || '';

      if (mensagem.includes('already registered')) {
        feedback.textContent = 'Este e-mail ja possui uma conta.';
      } else if (mensagem.includes('Invalid login credentials')) {
        feedback.textContent = 'E-mail ou senha invalidos.';
      } else if (mensagem.includes('Database error')) {
        feedback.textContent = 'Erro ao registrar os dados da conta no banco. Verifique o Supabase.';
      } else {
        feedback.textContent = mensagem || 'Nao foi possivel concluir a operacao.';
      }
    } finally {
      button.disabled = false;
    }
  });
}