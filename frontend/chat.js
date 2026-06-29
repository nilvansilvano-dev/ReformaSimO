/* ── ReformaSim Chat IA ──────────────────────────────────────────────────── */

(function () {
  /* ── Inject CSS ── */
  const style = document.createElement('style');
  style.textContent = `
    #rs-chat-btn {
      position: fixed; bottom: 28px; right: 28px; z-index: 1000;
      width: 56px; height: 56px; border-radius: 50%;
      background: #10B981; border: none; cursor: pointer;
      box-shadow: 0 4px 20px rgba(16,185,129,.45);
      display: flex; align-items: center; justify-content: center;
      transition: transform .2s, box-shadow .2s;
    }
    #rs-chat-btn:hover { transform: scale(1.08); box-shadow: 0 6px 28px rgba(16,185,129,.55); }
    #rs-chat-btn svg   { width: 24px; height: 24px; color: white; }

    #rs-chat-panel {
      position: fixed; bottom: 96px; right: 28px; z-index: 1000;
      width: 360px; max-width: calc(100vw - 32px);
      background: var(--surface, #fff);
      border: 1px solid var(--border, #E2E8F0);
      border-radius: 18px;
      box-shadow: 0 16px 48px rgba(15,23,42,.18);
      display: flex; flex-direction: column;
      overflow: hidden;
      transition: opacity .2s, transform .2s;
    }
    #rs-chat-panel.rs-hidden {
      opacity: 0; pointer-events: none; transform: translateY(12px);
    }

    .rs-chat-header {
      background: #0F172A; color: white;
      padding: 14px 18px;
      display: flex; align-items: center; justify-content: space-between;
      flex-shrink: 0;
    }
    .rs-chat-header-info { display: flex; align-items: center; gap: 10px; }
    .rs-chat-dot {
      width: 8px; height: 8px; border-radius: 50%;
      background: #10B981;
      box-shadow: 0 0 6px #10B981;
    }
    .rs-chat-title { font-family: 'Poppins', sans-serif; font-weight: 600; font-size: .9rem; }
    .rs-chat-sub   { font-size: .7rem; color: rgba(255,255,255,.45); margin-top: 1px; }
    .rs-chat-close {
      background: none; border: none; color: rgba(255,255,255,.5);
      cursor: pointer; font-size: 1.25rem; line-height: 1;
      padding: 2px 4px; border-radius: 4px; transition: color .15s;
    }
    .rs-chat-close:hover { color: white; }

    .rs-chat-messages {
      flex: 1; overflow-y: auto; padding: 16px;
      display: flex; flex-direction: column; gap: 10px;
      min-height: 240px; max-height: 360px;
      scrollbar-width: thin;
    }

    .rs-msg {
      max-width: 85%; padding: 10px 14px;
      border-radius: 14px; font-size: .8625rem; line-height: 1.55;
      word-break: break-word;
    }
    .rs-msg-user {
      background: #2563EB; color: white;
      align-self: flex-end; border-bottom-right-radius: 4px;
    }
    .rs-msg-ia {
      background: var(--background, #F8FAFC);
      color: var(--text, #0F172A);
      border: 1px solid var(--border, #E2E8F0);
      align-self: flex-start; border-bottom-left-radius: 4px;
    }
    [data-theme="dark"] .rs-msg-ia {
      background: #1E293B; border-color: #334155; color: #E2E8F0;
    }

    .rs-typing {
      display: flex; align-items: center; gap: 5px;
      padding: 10px 14px;
      background: var(--background, #F8FAFC);
      border: 1px solid var(--border, #E2E8F0);
      border-radius: 14px; border-bottom-left-radius: 4px;
      align-self: flex-start;
    }
    [data-theme="dark"] .rs-typing { background: #1E293B; border-color: #334155; }
    .rs-typing span {
      width: 6px; height: 6px; border-radius: 50%;
      background: #94A3B8; animation: rs-bounce .9s infinite;
    }
    .rs-typing span:nth-child(2) { animation-delay: .15s; }
    .rs-typing span:nth-child(3) { animation-delay: .30s; }
    @keyframes rs-bounce {
      0%,60%,100% { transform: translateY(0); }
      30%          { transform: translateY(-5px); }
    }

    .rs-chat-footer {
      padding: 12px; border-top: 1px solid var(--border, #E2E8F0);
      display: flex; gap: 8px; flex-shrink: 0;
      background: var(--surface, #fff);
    }
    [data-theme="dark"] .rs-chat-footer { background: var(--surface); }
    .rs-chat-input {
      flex: 1; padding: 9px 14px; border-radius: 22px;
      border: 1px solid var(--border, #E2E8F0);
      background: var(--background, #F8FAFC);
      color: var(--text, #0F172A);
      font-family: 'Inter', sans-serif; font-size: .875rem;
      outline: none; transition: border-color .15s;
    }
    .rs-chat-input:focus { border-color: #2563EB; }
    [data-theme="dark"] .rs-chat-input {
      background: #1E293B; border-color: #334155; color: #E2E8F0;
    }
    .rs-chat-send {
      width: 38px; height: 38px; border-radius: 50%;
      background: #2563EB; border: none; cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0; transition: background .15s;
    }
    .rs-chat-send:hover   { background: #1D4ED8; }
    .rs-chat-send:disabled{ background: #94A3B8; cursor: not-allowed; }
    .rs-chat-send svg { width: 16px; height: 16px; color: white; }

    @media (max-width: 420px) {
      #rs-chat-panel { right: 12px; bottom: 88px; width: calc(100vw - 24px); }
      #rs-chat-btn   { bottom: 20px; right: 16px; }
    }
  `;
  document.head.appendChild(style);

  /* ── Build HTML ── */
  const btn = document.createElement('button');
  btn.id = 'rs-chat-btn';
  btn.title = 'Assistente IA';
  btn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
  </svg>`;

  const panel = document.createElement('div');
  panel.id = 'rs-chat-panel';
  panel.classList.add('rs-hidden');
  panel.innerHTML = `
    <div class="rs-chat-header">
      <div class="rs-chat-header-info">
        <div class="rs-chat-dot"></div>
        <div>
          <div class="rs-chat-title">Assistente ReformaSim</div>
          <div class="rs-chat-sub">IA especialista em LC 214/2025</div>
        </div>
      </div>
      <button class="rs-chat-close" id="rs-chat-close" title="Fechar">✕</button>
    </div>
    <div class="rs-chat-messages" id="rs-chat-messages"></div>
    <div class="rs-chat-footer">
      <input class="rs-chat-input" id="rs-chat-input"
        type="text" placeholder="Pergunte sobre a reforma…" autocomplete="off">
      <button class="rs-chat-send" id="rs-chat-send" title="Enviar">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
        </svg>
      </button>
    </div>
  `;

  document.body.appendChild(btn);
  document.body.appendChild(panel);

  /* ── State & refs ── */
  const msgBox  = document.getElementById('rs-chat-messages');
  const input   = document.getElementById('rs-chat-input');
  const sendBtn = document.getElementById('rs-chat-send');
  let open = false;

  /* ── Welcome message ── */
  addMsg('ia', 'Olá! Sou o assistente tributário do <strong>ReformaSim</strong>. Pode me perguntar sobre a LC 214/2025, CBS, IBS, split payment, cronograma de transição ou sobre os regimes fiscais. 💡');

  /* ── Toggle panel ── */
  btn.addEventListener('click', () => toggle(true));
  document.getElementById('rs-chat-close').addEventListener('click', () => toggle(false));

  function toggle(show) {
    open = show;
    panel.classList.toggle('rs-hidden', !show);
    if (show) { input.focus(); scrollBottom(); }
  }

  /* ── Send ── */
  sendBtn.addEventListener('click', send);
  input.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) send(); });

  async function send() {
    const text = input.value.trim();
    if (!text || sendBtn.disabled) return;

    input.value = '';
    addMsg('user', escapeHtml(text));
    sendBtn.disabled = true;

    const typing = addTyping();

    try {
      const res = await authFetch(`${API}/api/chat`, {
        method: 'POST',
        body: JSON.stringify({ mensagem: text })
      });
      typing.remove();

      if (!res || !res.ok) {
        const err = await res?.json().catch(() => ({}));
        addMsg('ia', '⚠️ ' + (err?.erro || 'Erro ao consultar a IA.'));
        return;
      }

      const data = await res.json();
      addMsg('ia', formatText(data.resposta || 'Sem resposta.'));
    } catch {
      typing.remove();
      addMsg('ia', '⚠️ Não foi possível conectar ao servidor.');
    } finally {
      sendBtn.disabled = false;
      input.focus();
    }
  }

  /* ── Helpers ── */
  function addMsg(tipo, html) {
    const div = document.createElement('div');
    div.className = `rs-msg rs-msg-${tipo}`;
    div.innerHTML = html;
    msgBox.appendChild(div);
    scrollBottom();
    return div;
  }

  function addTyping() {
    const div = document.createElement('div');
    div.className = 'rs-typing';
    div.innerHTML = '<span></span><span></span><span></span>';
    msgBox.appendChild(div);
    scrollBottom();
    return div;
  }

  function scrollBottom() {
    msgBox.scrollTop = msgBox.scrollHeight;
  }

  function escapeHtml(s) {
    return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }

  function formatText(s) {
    return escapeHtml(s)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/\n/g, '<br>');
  }
})();
