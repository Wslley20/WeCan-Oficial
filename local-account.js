const localAccountKey = 'wecan-local-account';
const localSessionKey = 'wecan-local-session';
const privacyNoticeVersion = 1;

function accountRecord() {
  return localRead(localAccountKey, null);
}


// WECAN_SUPABASE_SESSION

// WECAN_PERFIL_ONLINE
let wecanUser = null;
let wecanProfile = null;

async function carregarPerfilWeCan() {
  const id = wecanUser?.id;
  if (!id) return;

  const { data, error } = await window.wecanSupabase
    .from('perfis')
    .select('id,nome,avatar_url')
    .eq('id', id)
    .single();

  if (wecanUser?.id !== id) return;

  if (error) {
    console.warn('Nao foi possivel carregar o perfil:', error.message);
    return;
  }

  wecanProfile = data;
  if (typeof render === 'function') render();
}


function activeLocalAccount() {
  if (!wecanUser) return null;

  return {
    id: wecanUser.id,
    email: wecanUser.email,
    name: wecanProfile?.nome || wecanUser.user_metadata?.nome ||
          wecanUser.user_metadata?.full_name ||
          'Estudante'
  };
}

window.wecanSupabase?.auth.onAuthStateChange((event, session) => {
  const anterior = wecanUser?.id;
  wecanUser = session?.user || null;
  if (anterior !== wecanUser?.id || event === 'INITIAL_SESSION') {
    wecanAdmin = null;
    setTimeout(() => carregarPermissaoWeCan().catch(console.warn), 0);
  }
  if (anterior !== wecanUser?.id) wecanProfile = null;

  if (wecanUser && (anterior !== wecanUser.id || event === 'INITIAL_SESSION')) {
    setTimeout(() => carregarPerfilWeCan().catch(console.warn), 0);
  }

  if (anterior !== wecanUser?.id || event === 'INITIAL_SESSION') {
    setTimeout(() => {
      if (typeof render === 'function') render();
    }, 0);
  }
});

function randomAccountToken() {
  return toHex(crypto.getRandomValues(new Uint8Array(16)));
}

function toHex(bytes) {
  return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
}

async function credentialDigest(value, salt) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', encoder.encode(value), 'PBKDF2', false, ['deriveBits']);
  const digest = await crypto.subtle.deriveBits({
    name: 'PBKDF2', hash: 'SHA-256', salt: encoder.encode(salt), iterations: 600000
  }, key, 256);
  return toHex(new Uint8Array(digest));
}

async function createCredential(value) {
  const salt = randomAccountToken();
  return { salt, digest: await credentialDigest(value, salt) };
}

async function matchesCredential(value, credential) {
  return Boolean(credential && await credentialDigest(value, credential.salt) === credential.digest);
}

function saveAccount(account, previous) {
  if (JSON.stringify(accountRecord()) !== JSON.stringify(previous)) {
    throw new Error('A conta foi alterada em outra aba. Recarregue e tente novamente.');
  }
  if (!localWrite(localAccountKey, account)) throw new Error('O navegador não conseguiu salvar a conta.');
}

function accountFailure(error) {
  return error instanceof DOMException
    ? 'Não foi possível acessar os dados locais. Abra o site pelo Live Server e permita o armazenamento no navegador.'
    : error.message;
}


function accountSettings() {
  const account = activeLocalAccount();

  if (!account) {
    return `<section class="panel account-settings">
      <h2>Minha conta</h2>
      <p>Entre na sua conta WeCan.</p>
      <a class="text-link" href="#estudante">Ir para o login</a>
    </section>`;
  }

  return `<section class="panel account-settings">
    <h2>Minha conta WeCan</h2>

    <p>Nome: <strong>${esc(account.name)}</strong></p>

    <div class="panel" style="margin:16px 0">
      <h3>Endere&ccedil;o de e-mail</h3>
      <p>${esc(account.email || '')}</p>

      <button class="outline-button" type="button"
        id="wecan-change-email">
        Alterar e-mail
      </button>

      <form id="wecan-email-form" hidden style="margin-top:16px">
        <label>Novo e-mail
          <input name="email" type="email"
            autocomplete="email" required style="width:100%">
        </label>

        <button class="primary" type="submit">
          Salvar e-mail
        </button>

        <button class="outline-button" type="button"
          data-cancel-account>Cancelar</button>
      </form>
    </div>

    <div class="panel" style="margin:16px 0">
      <h3>Senha e seguran&ccedil;a</h3>
      <p>Gerencie sua senha de acesso.</p>

      <button class="outline-button" type="button"
        id="wecan-change-password">
        Alterar senha
      </button>

      <form id="wecan-password-form" hidden style="margin-top:16px">
        <label>Senha atual
          <div class="auth-input"><input id="account-password-atual" name="atual" type="password" autocomplete="current-password" required style="width:100%"><button type="button" class="password-eye" data-password="account-password-atual" aria-label="Mostrar senha" aria-pressed="false"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg></button></div>
        </label>

        <label>Nova senha
          <div class="auth-input"><input id="account-password-nova" name="nova" type="password" autocomplete="new-password" minlength="8" required style="width:100%"><button type="button" class="password-eye" data-password="account-password-nova" aria-label="Mostrar senha" aria-pressed="false"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg></button></div>
        </label>

        <label>Confirmar nova senha
          <div class="auth-input"><input id="account-password-confirmacao" name="confirmacao" type="password" autocomplete="new-password" minlength="8" required style="width:100%"><button type="button" class="password-eye" data-password="account-password-confirmacao" aria-label="Mostrar senha" aria-pressed="false"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg></button></div>
        </label>

        <p>Utilize pelo menos 8 caracteres.</p>

        <button class="primary" type="submit">
          Salvar senha
        </button>

        <button class="outline-button" type="button"
          data-cancel-account>Cancelar</button>
      </form>
    </div>

    <div class="panel" style="margin:16px 0">
      <h3>M&eacute;todos de acesso</h3>
      <p>E-mail e senha</p>
      <p>Conta Google: ${
        wecanUser?.identities?.some(i=>i.provider==='google')
          ? 'Vinculada'
          : 'Ainda nao vinculada'
      }</p>
    </div>

    <p id="account-action-status" role="status"></p>

    <button class="outline-button" id="sign-out-local"
      type="button" style="color:#f87171">
      Sair da conta
    </button>
  </section>`;
}

function avisoContaWeCan(mensagem, sucesso=true){
  document.querySelector('#wecan-account-toast')?.remove();

  const aviso = document.createElement('div');

  aviso.id = 'wecan-account-toast';
  aviso.setAttribute('role','status');

  aviso.style.cssText = `
    position:fixed;
    top:85px;
    right:20px;
    z-index:99999;
    padding:18px 22px;
    max-width:calc(100vw - 40px);
    border-radius:12px;
    color:white;
    background:${sucesso?'#123c2c':'#702525'};
    border:1px solid ${sucesso?'#36b879':'#ef4444'};
    box-shadow:0 8px 24px #0005;
  `;

  aviso.textContent = mensagem;
  document.body.appendChild(aviso);

  setTimeout(()=>aviso.remove(),8000);
}

function bindAccountSettings() {
  const db = window.wecanSupabase;
  const emailForm = document.querySelector('#wecan-email-form');
  const senhaForm = document.querySelector('#wecan-password-form');
  const painel = document.querySelector('.account-settings');

  if (!painel) return;

  // Mostrar e ocultar senhas por delegacao de eventos
  if (painel.dataset.passwordEyesBound !== 'true') {
    painel.dataset.passwordEyesBound = 'true';

    painel.addEventListener('click', event => {
      const botao = event.target.closest('[data-password]');

      if (!botao || !painel.contains(botao)) return;

      const campo = document.getElementById(botao.dataset.password);

      if (!campo) return;

      const visivel = campo.type === 'password';

      campo.type = visivel ? 'text' : 'password';

      botao.setAttribute(
        'aria-label',
        visivel ? 'Ocultar senha' : 'Mostrar senha'
      );

      botao.setAttribute('aria-pressed', String(visivel));
    });
  }
  if (!db || !wecanUser) return;
  const usuarioId = wecanUser.id;
  let ocupado = false;

  function fechar(form){
    if(!form) return;
    form.reset();
    form.hidden = true;
  }

  function bloquear(valor){
    ocupado = valor;
    painel.querySelectorAll('button,input').forEach(
      elemento=>elemento.disabled = valor
    );
  }

  document.querySelector('#wecan-change-email')
    ?.addEventListener('click',()=>{
      if(ocupado) return;
      fechar(senhaForm);
      emailForm.hidden = !emailForm.hidden;
    });

  document.querySelector('#wecan-change-password')
    ?.addEventListener('click',()=>{
      if(ocupado) return;
      fechar(emailForm);
      senhaForm.hidden = !senhaForm.hidden;
    });

  painel.querySelectorAll('[data-cancel-account]')
    .forEach(botao=>{
      botao.onclick = ()=>fechar(botao.closest('form'));
    });

  emailForm?.addEventListener('submit',async event=>{
    event.preventDefault();

    if(ocupado || wecanUser?.id !== usuarioId) return;

    const novo = emailForm.elements.email.value
      .trim().toLowerCase();

    const atual = String(wecanUser.email || '')
      .trim().toLowerCase();

    if(novo === atual){
      avisoContaWeCan(
        'Informe um e-mail diferente do atual.',false
      );
      return;
    }

    bloquear(true);

    try{
      const {data,error} = await db.auth.updateUser({
        email:novo
      });

      if(error) throw error;

      if(data.user?.id === usuarioId){
        wecanUser = data.user;
      }

      fechar(emailForm);

      if(data.user?.email?.toLowerCase() === novo){
        avisoContaWeCan('E-mail atualizado com sucesso!');
        render();
      }else{
        avisoContaWeCan(
          'Solicitacao enviada. Confira os e-mails de confirmacao.'
        );
      }

    }catch(error){
      avisoContaWeCan(
        'Nao foi possivel alterar o e-mail: ' +
        error.message,false
      );

    }finally{
      bloquear(false);
    }
  });

  senhaForm?.addEventListener('submit',async event=>{
    event.preventDefault();

    if(ocupado || wecanUser?.id !== usuarioId) return;

    const atual = senhaForm.elements.atual.value;
    const nova = senhaForm.elements.nova.value;
    const confirmacao = senhaForm.elements.confirmacao.value;

    if(nova.length < 8){
      avisoContaWeCan(
        'A senha precisa ter pelo menos 8 caracteres.',false
      );
      return;
    }

    if(nova !== confirmacao){
      avisoContaWeCan('As senhas nao coincidem.',false);
      return;
    }

    if(nova === atual){
      avisoContaWeCan(
        'Escolha uma senha diferente da atual.',false
      );
      return;
    }

    bloquear(true);

    try{
      const verificacao = await db.auth.signInWithPassword({
        email:wecanUser.email,
        password:atual
      });

      if(verificacao.error){
        throw new Error(
          'Nao foi possivel verificar a senha atual.'
        );
      }

      if(verificacao.data.user?.id !== usuarioId){
        throw new Error('Sessao alterada.');
      }

      const {error} = await db.auth.updateUser({
        password:nova
      });

      if(error) throw error;

      fechar(senhaForm);

      avisoContaWeCan('Senha alterada com sucesso!');

    }catch(error){
      avisoContaWeCan(error.message,false);

    }finally{
      senhaForm.elements.atual.value = '';
      bloquear(false);
    }
  });

  document.querySelector('#sign-out-local')
    ?.addEventListener('click',async()=>{
      if(ocupado) return;

      bloquear(true);

      try{
        const {error} = await db.auth.signOut();

        if(error) throw error;

        wecanUser = null;
        location.hash = '#estudante';
        render();

      }catch(error){
        avisoContaWeCan(
          'Nao foi possivel sair da conta.',false
        );

      }finally{
        bloquear(false);
      }
    });
}