(() => {
  const app = document.querySelector('#admin-app');
  const api = window.HerzheimAPI?.baseUrl;
  const tokenKey = 'herzheim_breeds_admin_token';
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const statuses = {new:'Neu',read:'Gelesen',replied:'Beantwortet',archived:'Archiviert'};
  const types = {contact:'Kontakt',puppy_enquiry:'Welpen-Anfrage',breed_enquiry:'Rasse-Anfrage'};

  const request = async (path, options = {}) => {
    const headers = {...(options.headers || {}), 'Content-Type':'application/json'};
    const token = localStorage.getItem(tokenKey);
    if (token) headers.Authorization = `Bearer ${token}`;
    const response = await fetch(api + path, {...options, headers});
    const data = await response.json().catch(() => ({}));
    if (response.status === 401) {
      localStorage.removeItem(tokenKey);
      location.replace('index.html');
      throw Error('Sitzung abgelaufen. Bitte erneut anmelden.');
    }
    if (!response.ok) throw Error(data.message || 'Die Anfrage ist fehlgeschlagen.');
    return data;
  };

  let page = 1;
  let filters = {search:'',status:'',message_type:''};

  function shell(content, title='Nachrichten') {
    app.innerHTML = `
      <header class="admin-top">
        <a class="admin-brand" href="dashboard.html"><span>♥</span> Herzheim <b>Admin</b></a>
        <a href="../index.html" target="_blank">Website ansehen ↗</a>
      </header>
      <div class="admin-layout">
        <aside class="admin-sidebar">
          <div class="sidebar-title"><span>WEBSITE</span><strong>Seiten bearbeiten</strong><small>Jede Seite hat ihren eigenen Editor.</small></div>
          <nav>
            <div class="nav-label">SEITEN</div>
            <a class="side-link" href="home.html"><span>⌂</span>Startseite</a>
            <a class="side-link" href="about.html"><span>♡</span>Über uns</a>
            <a class="side-link" href="breeds.html"><span>♧</span>Available Breeds</a>
            <a class="side-link" href="experiences.html"><span>☆</span>Kundenstimmen</a>
            <a class="side-link" href="process.html"><span>→</span>Unser Ablauf</a>
            <a class="side-link" href="contact.html"><span>✉</span>Kontakt</a>
            <a class="side-link" href="privacy.html"><span>◌</span>Datenschutz</a>
            <div class="nav-label">VERWALTUNG</div>
            <a class="side-link active" href="messages.html"><span>✉</span>Nachrichten</a>
            <a class="side-link" href="settings.html"><span>⚙</span>Website-Einstellungen</a>
            <a class="side-link" href="email-settings.html"><span>✉</span>E-Mail-Einstellungen</a>
          </nav>
        </aside>
        <main class="admin-main">
          <div class="page-head"><div><span class="eyebrow">HERZHEIM / VERWALTUNG</span><h1>${title}</h1><p>Kontaktanfragen und Anfragen zu Welpen und Rassen verwalten.</p></div></div>
          ${content}
        </main>
      </div>`;
  }

  async function listMessages() {
    shell('<div class="loading">Nachrichten werden geladen …</div>');
    try {
      const params = new URLSearchParams({page:String(page),limit:'20'});
      Object.entries(filters).forEach(([key,value]) => {if(value) params.set(key,value);});
      const data = await request('/admin/messages?' + params);
      const messages = data.messages || [];
      const pagination = data.pagination || {};
      const rows = messages.map(m => `
        <tr>
          <td><strong>${esc(m.sender_name)}</strong><small style="display:block">${esc(m.sender_email)}</small></td>
          <td>${esc(m.subject || 'Ohne Betreff')}<small style="display:block;color:var(--muted)">${esc((m.message || '').slice(0,85))}</small></td>
          <td>${esc(types[m.message_type] || m.message_type)}</td>
          <td>${esc(statuses[m.status] || m.status)}</td>
          <td>${esc(m.created_at ? new Date(m.created_at).toLocaleString('de-DE') : '—')}</td>
          <td><button class="preview-link" data-open="${Number(m.id)}" type="button">Öffnen</button></td>
        </tr>`).join('');

      shell(`
        <section class="editor-section">
          <div class="section-heading"><div><span>POSTEINGANG</span><h2>${Number(pagination.total || 0)} Nachrichten</h2></div><button class="preview-link" id="refresh">Aktualisieren ↻</button></div>
          <form id="filters" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin:16px 0">
            <input name="search" placeholder="Name, E-Mail oder Text suchen" value="${esc(filters.search)}" style="padding:10px;border:1px solid var(--line);border-radius:6px">
            <select name="status" style="padding:10px;border:1px solid var(--line);border-radius:6px">
              <option value="">Alle Status</option>${Object.entries(statuses).map(([k,v])=>`<option value="${k}" ${filters.status===k?'selected':''}>${v}</option>`).join('')}
            </select>
            <select name="message_type" style="padding:10px;border:1px solid var(--line);border-radius:6px">
              <option value="">Alle Anfragetypen</option>${Object.entries(types).map(([k,v])=>`<option value="${k}" ${filters.message_type===k?'selected':''}>${v}</option>`).join('')}
            </select>
            <button class="save-button">Filtern</button>
          </form>
          <div style="overflow-x:auto">
            <table style="width:100%;min-width:720px;border-collapse:collapse;text-align:left">
              <thead><tr>${['Absender','Betreff / Nachricht','Typ','Status','Eingegangen','Aktion'].map(x=>`<th style="padding:10px;border-bottom:1px solid var(--line)">${x}</th>`).join('')}</tr></thead>
              <tbody>${rows || '<tr><td colspan="6" class="empty">Keine Nachrichten gefunden.</td></tr>'}</tbody>
            </table>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:18px">
            <span>Seite ${page} von ${Math.max(1,Number(pagination.total_pages || 1))}</span>
            <div><button class="preview-link" id="prev" ${page<=1?'disabled':''}>← Zurück</button> <button class="preview-link" id="next" ${page>=Number(pagination.total_pages || 1)?'disabled':''}>Weiter →</button></div>
          </div>
          <p id="feedback" role="status"></p>
        </section>`);
      document.querySelector('#refresh').onclick = listMessages;
      document.querySelector('#filters').onsubmit = e => {
        e.preventDefault();
        filters = Object.fromEntries(new FormData(e.currentTarget));
        page = 1;
        listMessages();
      };
      document.querySelectorAll('[data-open]').forEach(b => b.onclick = () => openMessage(b.dataset.open));
      document.querySelector('#prev').onclick = () => {if(page>1){page--;listMessages();}};
      document.querySelector('#next').onclick = () => {if(page<Number(pagination.total_pages || 1)){page++;listMessages();}};
    } catch (error) {
      shell(`<section class="editor-section"><p role="alert">${esc(error.message)}</p><button class="save-button" id="retry">Erneut versuchen</button></section>`);
      document.querySelector('#retry').onclick = listMessages;
    }
  }

  async function openMessage(id) {
    shell('<div class="loading">Nachricht wird geladen …</div>', 'Nachricht');
    try {
      const data = await request('/admin/messages/' + encodeURIComponent(id));
      const m = data.message;
      if (!m) throw Error('Nachricht nicht gefunden.');
      const replies = (data.replies || []).map(r => `
        <article class="content-field">
          <strong>Antwort · ${esc(r.delivery_status || 'gespeichert')}</strong>
          <small>${esc(r.created_at || r.sent_at || '')}</small>
          <p style="white-space:pre-wrap">${esc(r.reply_text)}</p>
        </article>`).join('');

      shell(`
        <button class="preview-link" id="back">← Zurück zum Posteingang</button>
        <section class="editor-section" style="margin-top:16px">
          <div class="section-heading"><div><span>${esc(types[m.message_type] || 'ANFRAGE')}</span><h2>${esc(m.subject || 'Ohne Betreff')}</h2></div></div>
          <div class="content-list">
            <div class="content-field"><strong>${esc(m.sender_name)}</strong><p><a href="mailto:${esc(m.sender_email)}">${esc(m.sender_email)}</a></p><small>${esc(m.created_at || '')}</small></div>
            <div class="content-field"><strong>Nachricht</strong><p style="white-space:pre-wrap;line-height:1.7">${esc(m.message)}</p></div>
          </div>
          <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:16px">
            <label for="status">Status</label>
            <select id="status" style="padding:9px;border:1px solid var(--line);border-radius:6px">${Object.entries(statuses).map(([k,v])=>`<option value="${k}" ${m.status===k?'selected':''}>${v}</option>`).join('')}</select>
            <button class="preview-link" id="save-status">Status speichern</button>
            <button class="preview-link" id="delete" style="color:#a33">Nachricht löschen</button>
          </div>
        </section>
        <section class="editor-section">
          <div class="section-heading"><div><span>KOMMUNIKATION</span><h2>Bisherige Antworten</h2></div></div>
          <div class="content-list">${replies || '<p class="empty">Noch keine Antwort vorhanden.</p>'}</div>
          <form id="reply-form" style="margin-top:20px">
            <label for="reply_text">Neue Antwort</label>
            <textarea id="reply_text" name="reply_text" rows="7" maxlength="10000" required style="display:block;width:100%;padding:12px;margin-top:8px;border:1px solid var(--line);border-radius:7px"></textarea>
            <p id="reply-feedback" role="status"></p>
            <div class="save-bar"><span>Antwort speichern und per E-Mail versenden.</span><button class="save-button">Antwort senden</button></div>
          </form>
        </section>`, 'Nachricht');

      document.querySelector('#back').onclick = listMessages;
      document.querySelector('#save-status').onclick = async () => {
        try {
          await request(`/admin/messages/${id}/status`, {method:'PUT',body:JSON.stringify({status:document.querySelector('#status').value})});
          openMessage(id);
        } catch (error) { alert(error.message); }
      };
      document.querySelector('#delete').onclick = async () => {
        if (!confirm('Diese Nachricht und alle Antworten endgültig löschen?')) return;
        try { await request(`/admin/messages/${id}`,{method:'DELETE'}); listMessages(); }
        catch (error) { alert(error.message); }
      };
      document.querySelector('#reply-form').onsubmit = async e => {
        e.preventDefault();
        const button = e.currentTarget.querySelector('button[type="submit"]');
        const feedback = document.querySelector('#reply-feedback');
        button.disabled = true;
        feedback.textContent = 'Antwort wird gespeichert …';
        try {
          const reply_text = new FormData(e.currentTarget).get('reply_text');
          const result = await request(`/admin/messages/${id}/replies`,{method:'POST',body:JSON.stringify({reply_text})});
          feedback.textContent = result.delivery_status === 'sent'
            ? 'Antwort gespeichert und E-Mail versendet.'
            : 'Antwort gespeichert, aber E-Mail-Versand fehlgeschlagen.';
          openMessage(id);
        } catch (error) {
          feedback.textContent = error.message;
          button.disabled = false;
        }
      };
    } catch (error) {
      shell(`<section class="editor-section"><p role="alert">${esc(error.message)}</p><button class="preview-link" id="back">← Zurück</button></section>`, 'Nachricht');
      document.querySelector('#back').onclick = listMessages;
    }
  }

  if (!api) {
    shell('<p class="empty">API-Konfiguration fehlt. Bitte prüfen Sie js/api.js.</p>');
    return;
  }
  listMessages();
})();
