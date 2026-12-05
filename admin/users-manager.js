(() => {
  const app = document.querySelector('#admin-app');
  const api = window.HerzheimAPI?.baseUrl;
  const tokenKey = 'herzheim_breeds_admin_token';
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[c]));

  async function request(path, options = {}) {
    const headers = {...(options.headers || {})};
    if (!(options.body instanceof FormData)) headers['Content-Type'] = 'application/json';
    const token = localStorage.getItem(tokenKey);
    if (token) headers.Authorization = `Bearer ${token}`;
    const response = await fetch(api + path, {...options, headers});
    const data = await response.json().catch(() => ({}));
    if (response.status === 401) {
      localStorage.removeItem(tokenKey);
      location.replace('index.html');
      throw Error('Ihre Sitzung ist abgelaufen. Bitte melden Sie sich erneut an.');
    }
    if (!response.ok) throw Error(data.message || `Anfrage fehlgeschlagen (${response.status}).`);
    return data;
  }

  function shell(content) {
    app.innerHTML = `
      <header class="admin-top">
        <a class="admin-brand" href="dashboard.html"><span>♥</span> Herzheim <b>Admin</b></a>
        <a href="../index.html" target="_blank">Website ansehen ↗</a>
      </header>
      <div class="admin-layout">
        <aside class="admin-sidebar">
          <div class="sidebar-title"><span>VERWALTUNG</span><strong>Administration</strong><small>Benutzer und Website verwalten.</small></div>
          <nav>
            <div class="nav-label">ÜBERSICHT</div>
            <a class="side-link" href="dashboard.html"><span>⌂</span>Dashboard</a>
            <div class="nav-label">VERWALTUNG</div>
            <a class="side-link" href="messages.html"><span>✉</span>Nachrichten</a>
            <a class="side-link" href="blog.html"><span>▤</span>Blog</a>
            <a class="side-link" href="settings.html"><span>⚙</span>Website-Einstellungen</a>
            <a class="side-link active" href="users.html"><span>♙</span>Benutzerverwaltung</a>
            <a class="side-link" href="email-settings.html"><span>✉</span>E-Mail-Einstellungen</a>
          </nav>
        </aside>
        <main class="admin-main">
          <div class="page-head">
            <div><span class="eyebrow">HERZHEIM / ADMINISTRATION</span><h1>Benutzerverwaltung</h1><p>Administratoren und Redakteure einladen und verwalten.</p></div>
          </div>
          ${content}
        </main>
      </div>`;
  }

  function message(text, error = false) {
    const box = document.querySelector('#feedback');
    if (!box) return;
    box.textContent = text;
    box.style.color = error ? '#b33' : '#496e50';
  }

  function status(item) {
    if (item.accepted_at) return '<span class="user-status accepted">Angenommen</span>';
    if (item.revoked_at) return '<span class="user-status revoked">Widerrufen</span>';
    if (item.expires_at && new Date(item.expires_at) < new Date()) return '<span class="user-status expired">Abgelaufen</span>';
    return '<span class="user-status pending">Ausstehend</span>';
  }

  function date(value) {
    if (!value) return '–';
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? '–' : parsed.toLocaleString('de-DE');
  }

  function render(invitations) {
    const rows = invitations.map(item => {
      const pending = !item.accepted_at && !item.revoked_at &&
        (!item.expires_at || new Date(item.expires_at) >= new Date());
      return `<tr>
        <td><strong>${esc(item.full_name)}</strong><small>${esc(item.username)}</small></td>
        <td>${esc(item.email)}</td>
        <td>${esc(item.role || (Number(item.role_id) === 2 ? 'Administrator' : 'Editor'))}</td>
        <td>${status(item)}</td>
        <td>${date(item.expires_at)}</td>
        <td>${pending ? `<button class="text-button" type="button" data-revoke="${esc(item.id)}">Einladung widerrufen</button>` : '–'}</td>
      </tr>`;
    }).join('');

    shell(`
      <section class="editor-section">
        <div class="section-heading"><div><span>NEUES TEAMMITGLIED</span><h2>Administrator oder Redakteur einladen</h2></div></div>
        <p style="color:var(--muted);line-height:1.7">Die eingeladene Person erhält eine E-Mail mit einem Link. Der Link ist 48 Stunden gültig. Einladungen werden erst nach erfolgreicher Annahme zu Benutzerkonten.</p>
        <form id="invite-form" class="blog-form">
          <label>Vollständiger Name<input name="full_name" required maxlength="150" autocomplete="name"></label>
          <label>Benutzername<input name="username" required minlength="3" maxlength="100" pattern="[A-Za-z0-9_.-]+" autocomplete="username"></label>
          <label>E-Mail-Adresse<input name="email" type="email" required maxlength="190" autocomplete="email"></label>
          <label>Rolle<select name="role_id" required><option value="3">Editor / Redakteur</option><option value="2">Administrator</option></select></label>
          <p id="feedback" role="status"></p>
          <div><button class="save-button" type="submit">Einladung senden</button></div>
        </form>
      </section>
      <section class="editor-section">
        <div class="section-heading"><div><span>TEAM</span><h2>Einladungen</h2></div><button class="preview-link" id="refresh-users" type="button">Aktualisieren ↻</button></div>
        <div style="overflow-x:auto">
          <table class="users-table">
            <thead><tr><th>Name / Benutzername</th><th>E-Mail</th><th>Rolle</th><th>Status</th><th>Gültig bis</th><th>Aktion</th></tr></thead>
            <tbody>${rows || '<tr><td colspan="6">Noch keine Einladungen vorhanden.</td></tr>'}</tbody>
          </table>
        </div>
      </section>`);

    document.querySelector('#invite-form').addEventListener('submit', createInvitation);
    document.querySelector('#refresh-users').addEventListener('click', load);
    document.querySelectorAll('[data-revoke]').forEach(button => {
      button.addEventListener('click', () => revoke(button.dataset.revoke, button));
    });
  }

  async function load() {
    if (!api) {
      shell('<section class="editor-section"><p class="empty">API-Konfiguration nicht gefunden.</p></section>');
      return;
    }
    shell('<section class="editor-section"><div class="loading">Einladungen werden geladen …</div></section>');
    try {
      const data = await request('/admin/invitations');
      render(data.invitations || []);
    } catch (error) {
      shell(`<section class="editor-section"><p style="color:#b33">${esc(error.message)}</p><button class="save-button" id="retry-users">Erneut versuchen</button></section>`);
      document.querySelector('#retry-users')?.addEventListener('click', load);
    }
  }

  async function createInvitation(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const button = form.querySelector('button[type="submit"]');
    const payload = Object.fromEntries(new FormData(form));
    payload.role_id = Number(payload.role_id);
    button.disabled = true;
    button.textContent = 'Einladung wird gesendet …';
    try {
      const data = await request('/admin/invitations', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      await load();
      message(data.message || 'Einladung wurde erfolgreich versendet.');
    } catch (error) {
      message(error.message, true);
      button.disabled = false;
      button.textContent = 'Einladung senden';
    }
  }

  async function revoke(id, button) {
    if (!confirm('Möchten Sie diese Einladung wirklich widerrufen?')) return;
    button.disabled = true;
    try {
      await request(`/admin/invitations/${encodeURIComponent(id)}/revoke`, {method:'POST'});
      await load();
    } catch (error) {
      alert(error.message);
      button.disabled = false;
    }
  }

  load();
})();
