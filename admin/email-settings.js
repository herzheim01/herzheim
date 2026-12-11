(() => {
  const app = document.getElementById('admin-app');
  const apiBase = window.HerzheimAPI?.baseUrl;
  const tokenKey = 'herzheim_breeds_admin_token';
  let savedSettings = null;

  const escapeHtml = value => String(value).replace(/[&<>"']/g, c =>
    ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])
  );

  async function request(path, options = {}) {
    const response = await fetch(`${apiBase}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem(tokenKey) || ''}`,
        ...(options.headers || {})
      }
    });
    const data = await response.json().catch(() => ({}));

    if (response.status === 401) {
      localStorage.removeItem(tokenKey);
      location.replace('index.html');
      throw new Error('Bitte erneut anmelden.');
    }
    if (!response.ok || data.success === false) {
      throw new Error(data.message || 'Die Anfrage ist fehlgeschlagen.');
    }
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
          <div class="sidebar-title">
            <span>VERWALTUNG</span>
            <strong>Administration</strong>
            <small>E-Mail-Versand und Website verwalten.</small>
          </div>
          <nav>
            <div class="nav-label">ÜBERSICHT</div>
            <a class="side-link" href="dashboard.html"><span>⌂</span>Dashboard</a>
            <div class="nav-label">VERWALTUNG</div>
            <a class="side-link" href="messages.html"><span>✉</span>Nachrichten</a>
            <a class="side-link" href="blog.html"><span>▤</span>Blog</a>
            <a class="side-link" href="settings.html"><span>⚙</span>Website-Einstellungen</a>
            <a class="side-link" href="users.html"><span>♙</span>Benutzerverwaltung</a>
            <a class="side-link active" href="email-settings.html"><span>✉</span>E-Mail-Einstellungen</a>
          </nav>
        </aside>
        <main class="admin-main">
          <div class="page-head">
            <div>
              <span class="eyebrow">HERZHEIM / ADMINISTRATION</span>
              <h1>E-Mail-Einstellungen</h1>
              <p>Namecheap SMTP konfigurieren und den E-Mail-Versand testen.</p>
            </div>
          </div>
          ${content}
        </main>
      </div>`;
  }

  function render(settings = {}) {
    savedSettings = settings;
    shell(`
      <section class="editor-section">
        <div class="section-heading"><h2>Namecheap SMTP konfigurieren</h2></div>
        <p>Das Passwort wird verschlüsselt auf dem Server gespeichert und niemals wieder angezeigt.</p>
        <form id="email-settings-form" class="blog-form">
          <label>SMTP-Host
            <input name="smtp_host" required value="${escapeHtml(settings.smtp_host || 'herzhiem.de')}">
          </label>
          <label>SMTP-Port
            <input name="smtp_port" type="number" min="1" max="65535" required value="${escapeHtml(settings.smtp_port ?? '465')}">
          </label>
          <label>SMTP-Benutzername
            <input name="smtp_username" type="email" required value="${escapeHtml(settings.smtp_username || 'kontakt@herzhiem.de')}">
          </label>
          <label>SMTP-Passwort
            <input name="smtp_password" type="password" autocomplete="new-password"
              placeholder="${settings.password_configured ? 'Gespeichert – nur zum Ändern neu eingeben' : 'Namecheap-Postfachpasswort'}"
              ${settings.password_configured ? '' : 'required'}>
          </label>
          <label>Verschlüsselung
            <select name="encryption">
              <option value="ssl" ${settings.encryption === 'ssl' || !settings.encryption ? 'selected' : ''}>SSL (Port 465)</option>
              <option value="tls" ${settings.encryption === 'tls' ? 'selected' : ''}>TLS (Port 587)</option>
              <option value="none" ${settings.encryption === 'none' ? 'selected' : ''}>Keine</option>
            </select>
          </label>
          <label>Absender-E-Mail
            <input name="sender_email" type="email" required value="${escapeHtml(settings.sender_email || 'kontakt@herzhiem.de')}">
          </label>
          <label>Absendername
            <input name="sender_name" required value="${escapeHtml(settings.sender_name || 'Herzheim')}">
          </label>
          <label><input name="is_active" type="checkbox"
            ${settings.is_active === undefined || Number(settings.is_active) === 1 ? 'checked' : ''}>
            E-Mail-Versand aktivieren
          </label>
          <button class="save-button" type="submit">Einstellungen speichern</button>
          <p id="save-status" role="status" aria-live="polite"></p>
        </form>
      </section>
      <section class="editor-section">
        <div class="section-heading"><h2>Test-E-Mail senden</h2></div>
        <p>Speichere zuerst die SMTP-Einstellungen und sende danach eine Testnachricht.</p>
        <form id="email-test-form" class="blog-form">
          <label>Empfänger
            <input name="recipient" type="email" required value="kontakt@herzhiem.de" placeholder="kontakt@herzhiem.de">
          </label>
          <button class="save-button" type="submit">Test-E-Mail senden</button>
          <p id="test-status" role="status" aria-live="polite"></p>
        </form>
      </section>`);

    document.getElementById('email-settings-form').addEventListener('submit', saveSettings);
    document.getElementById('email-test-form').addEventListener('submit', sendTest);
  }

  async function load() {
    try {
      if (!apiBase) throw new Error('Die API-Adresse ist nicht konfiguriert.');
      const data = await request('/admin/email-settings');
      render({
        ...(data.settings || {}),
        password_configured: data.password_configured === true
      });
    } catch (error) {
      shell(`<section class="editor-section">
        <h2>E-Mail-Einstellungen konnten nicht geladen werden</h2>
        <p role="alert">${escapeHtml(error.message)}</p>
      </section>`);
    }
  }

  async function saveSettings(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const status = document.getElementById('save-status');
    const values = new FormData(form);
    const password = values.get('smtp_password');

    if (!savedSettings?.password_configured && !password) {
      status.textContent = 'Bitte gib das SMTP-Passwort ein.';
      return;
    }

    const payload = {
      smtp_host: values.get('smtp_host').trim(),
      smtp_port: Number(values.get('smtp_port')),
      smtp_username: values.get('smtp_username').trim(),
      encryption: values.get('encryption'),
      sender_email: values.get('sender_email').trim(),
      sender_name: values.get('sender_name').trim(),
      is_active: form.elements.is_active.checked ? 1 : 0
    };
    if (password) payload.smtp_password = password;

    status.textContent = 'Wird gespeichert …';
    try {
      await request('/admin/email-settings', {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
      form.elements.smtp_password.value = '';
      savedSettings = {...savedSettings, ...payload, password_configured: true};
      status.textContent = 'SMTP-Einstellungen wurden gespeichert.';
    } catch (error) {
      status.textContent = error.message;
    }
  }

  async function sendTest(event) {
    event.preventDefault();
    const status = document.getElementById('test-status');
    const recipient = new FormData(event.currentTarget).get('recipient').trim();
    status.textContent = 'Test-E-Mail wird gesendet …';

    try {
      const result = await request('/admin/email-settings/test', {
        method: 'POST',
        body: JSON.stringify({recipient})
      });
      status.textContent = result.message || 'Test-E-Mail wurde gesendet.';
    } catch (error) {
      status.textContent = error.message;
    }
  }

  load();
})();
