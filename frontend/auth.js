function getToken()  { return localStorage.getItem('rs_token'); }
function getNome()   { return localStorage.getItem('rs_nome'); }
function getIsAdmin(){ return localStorage.getItem('rs_isAdmin') === 'true'; }

function logout() {
  localStorage.removeItem('rs_token');
  localStorage.removeItem('rs_nome');
  localStorage.removeItem('rs_isAdmin');
  window.location.href = 'login.html';
}

function requireAuth() {
  if (!getToken()) window.location.href = 'login.html';
}

function requireAdmin() {
  requireAuth();
  if (!getIsAdmin()) window.location.href = 'index.html';
}

async function authFetch(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${getToken()}`,
      ...(options.headers || {})
    }
  });
  if (res.status === 401) { logout(); return null; }
  return res;
}

function initSidebar() {
  const nome = getNome() || '';
  const admin = getIsAdmin();
  const initial = nome.charAt(0).toUpperCase();

  const avatarEl = document.getElementById('sidebar-avatar');
  const nomeEl   = document.getElementById('sidebar-nome');
  const roleEl   = document.getElementById('sidebar-role');
  const badgeEl  = document.getElementById('sidebar-badge');
  const adminNav = document.getElementById('nav-admin');

  if (avatarEl) avatarEl.textContent = initial;
  if (nomeEl)   nomeEl.textContent   = nome;
  if (roleEl)   roleEl.textContent   = admin ? 'Administrador' : 'Contador';
  if (badgeEl)  badgeEl.classList.toggle('hidden', !admin);
  if (adminNav) adminNav.classList.toggle('hidden', !admin);
}
