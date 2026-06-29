const fmtData = d => new Date(d).toLocaleDateString('pt-BR', { day:'2-digit', month:'2-digit', year:'numeric' });

function showAlert(msg, type = 'error', containerId = 'alert-global') {
  document.getElementById(containerId).innerHTML =
    `<div class="alert alert-${type}">${msg}</div>`;
}

function clearAlert(containerId = 'alert-global') {
  document.getElementById(containerId).innerHTML = '';
}

async function carregarUsuarios() {
  const container = document.getElementById('usuarios-container');
  container.innerHTML = `<div class="empty-state"><span class="spinner spinner-dark"></span></div>`;

  const res = await authFetch(`${API}/api/admin/usuarios`);
  if (!res) return;

  if (!res.ok) {
    container.innerHTML = `<div class="alert alert-error" style="margin:16px">Erro ao carregar usuários.</div>`;
    return;
  }

  const usuarios = await res.json();

  if (usuarios.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg></div>
        <div class="empty-title">Nenhum usuário encontrado</div>
      </div>`;
    return;
  }

  const rows = usuarios.map(u => {
    let statusBadge, statusLabel;
    if (u.isAdmin) {
      statusBadge = 'badge-navy'; statusLabel = 'Admin';
    } else if (u.ativo) {
      statusBadge = 'badge-success'; statusLabel = 'Ativo';
    } else {
      statusBadge = 'badge-warning'; statusLabel = 'Aguardando';
    }

    const toggleBtn = u.isAdmin ? '' : `
      <button class="btn btn-sm ${u.ativo ? 'btn-secondary' : 'btn-success'}"
        onclick="confirmarToggle(${u.id}, '${u.nome}', ${u.ativo})">
        ${u.ativo ? 'Bloquear' : 'Liberar'}
      </button>`;

    const deleteBtn = u.isAdmin ? '' : `
      <button class="btn btn-sm btn-danger" onclick="confirmarExcluir(${u.id}, '${u.nome}')">
        Excluir
      </button>`;

    return `<tr>
      <td>${u.nome}</td>
      <td>${u.email}</td>
      <td><span class="badge ${statusBadge}">${statusLabel}</span></td>
      <td>${fmtData(u.criadoEm)}</td>
      <td>
        <div class="flex gap-8">${toggleBtn}${deleteBtn}</div>
      </td>
    </tr>`;
  }).join('');

  container.innerHTML = `
    <div class="table-wrapper" style="border-radius:0 0 16px 16px;border:none;border-top:1px solid var(--border)">
      <table>
        <thead>
          <tr>
            <th>Nome</th>
            <th>E-mail</th>
            <th>Status</th>
            <th>Cadastro</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`;
}

let pendingAction = null;

function abrirModal(titulo, msg, btnLabel, acao) {
  document.getElementById('modal-title').textContent = titulo;
  document.getElementById('modal-msg').textContent   = msg;
  document.getElementById('modal-confirm').textContent = btnLabel;
  pendingAction = acao;
  document.getElementById('modal-overlay').classList.remove('hidden');
  document.getElementById('modal-overlay').style.display = 'flex';
}

function fecharModal() {
  document.getElementById('modal-overlay').classList.add('hidden');
  pendingAction = null;
}

document.getElementById('modal-confirm').addEventListener('click', async () => {
  if (pendingAction) {
    fecharModal();
    await pendingAction();
  }
});

document.getElementById('modal-overlay').addEventListener('click', e => {
  if (e.target === e.currentTarget) fecharModal();
});

function confirmarToggle(id, nome, ativo) {
  const acao = ativo ? 'bloquear' : 'liberar';
  abrirModal(
    `${ativo ? 'Bloquear' : 'Liberar'} acesso`,
    `Deseja ${acao} o acesso de "${nome}"?`,
    ativo ? 'Bloquear' : 'Liberar',
    () => toggleUsuario(id)
  );
}

function confirmarExcluir(id, nome) {
  abrirModal(
    'Excluir usuário',
    `Deseja excluir permanentemente a conta de "${nome}"? Esta ação não pode ser desfeita.`,
    'Excluir',
    () => excluirUsuario(id)
  );
}

async function toggleUsuario(id) {
  clearAlert();
  const res = await authFetch(`${API}/api/admin/usuarios/${id}/toggle`, { method: 'PUT' });
  if (!res) return;
  const d = await res.json();
  if (res.ok) {
    showAlert(d.mensagem, 'success');
    await carregarUsuarios();
  } else {
    showAlert(d.erro || 'Erro ao alterar status.');
  }
}

async function excluirUsuario(id) {
  clearAlert();
  const res = await authFetch(`${API}/api/admin/usuarios/${id}`, { method: 'DELETE' });
  if (!res) return;
  const d = await res.json();
  if (res.ok) {
    showAlert(d.mensagem, 'success');
    await carregarUsuarios();
  } else {
    showAlert(d.erro || 'Erro ao excluir usuário.');
  }
}

async function salvarConta(e) {
  e.preventDefault();
  clearAlert('alert-conta');
  const email = document.getElementById('conta-email').value.trim();
  const senha = document.getElementById('conta-senha').value;

  if (!email && !senha) {
    showAlert('Informe um novo e-mail ou senha para alterar.', 'warning', 'alert-conta');
    return;
  }

  const btn = document.getElementById('btn-conta');
  btn.innerHTML = '<span class="spinner"></span> Salvando…';
  btn.disabled = true;

  try {
    const res = await authFetch(`${API}/api/admin/minha-conta`, {
      method: 'PUT',
      body: JSON.stringify({ email: email || null, senha: senha || null })
    });
    if (!res) return;
    const d = await res.json();
    if (res.ok) {
      showAlert(d.mensagem, 'success', 'alert-conta');
      if (email) {
        localStorage.setItem('rs_nome', email);
        initSidebar();
      }
      document.getElementById('conta-email').value = '';
      document.getElementById('conta-senha').value = '';
    } else {
      showAlert(d.erro || 'Erro ao salvar.', 'error', 'alert-conta');
    }
  } catch {
    showAlert('Não foi possível conectar ao servidor.', 'error', 'alert-conta');
  } finally {
    btn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="14" height="14"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg> Salvar alterações`;
    btn.disabled = false;
  }
}
