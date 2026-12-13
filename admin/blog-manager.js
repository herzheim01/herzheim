(() => {
  const app = document.querySelector('#admin-app');
  const api = window.HerzheimAPI?.baseUrl;
  const tokenKey = 'herzheim_breeds_admin_token';
  const statuses = {draft:'Entwurf',published:'Veröffentlicht',unpublished:'Nicht veröffentlicht'};
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const imageUrl = path => path ? api.replace(/\/api\/?$/, '') + (String(path).startsWith('/') ? path : '/' + path) : '';
  let page = 1;
  let filters = {search:'',status:''};

  async function request(path, options = {}) {
    const headers = {...(options.headers || {})};
    if (!(options.body instanceof FormData)) headers['Content-Type'] = 'application/json';
    const token = localStorage.getItem(tokenKey);
    if (token) headers.Authorization = `Bearer ${token}`;
    const response = await fetch(api + path, {...options,headers});
    const data = await response.json().catch(() => ({}));
    if (response.status === 401) {
      localStorage.removeItem(tokenKey);
      location.replace('index.html');
      throw Error('Sitzung abgelaufen. Bitte erneut anmelden.');
    }
    if (!response.ok) throw Error(data.message || 'Die Anfrage ist fehlgeschlagen.');
    return data;
  }

  function shell(content, title='Blog verwalten') {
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
            <a class="side-link" href="messages.html"><span>✉</span>Nachrichten</a>
            <a class="side-link active" href="blog.html"><span>▤</span>Blog</a>
            <a class="side-link" href="settings.html"><span>⚙</span>Website-Einstellungen</a>
            <a class="side-link" href="email-settings.html"><span>✉</span>E-Mail-Einstellungen</a>
          </nav>
        </aside>
        <main class="admin-main">
          <div class="page-head"><div><span class="eyebrow">HERZHEIM / VERWALTUNG</span><h1>${title}</h1><p>Beiträge erstellen, bearbeiten und veröffentlichen.</p></div></div>
          ${content}
        </main>
      </div>`;
  }

  function slugify(value) {
    return String(value || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
      .replace(/ß/g,'ss').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,240);
  }

  async function listPosts() {
    shell('<div class="loading">Blogbeiträge werden geladen …</div>');
    try {
      const params = new URLSearchParams({page:String(page),limit:'20'});
      Object.entries(filters).forEach(([key,value]) => {if(value) params.set(key,value);});
      const data = await request('/admin/blog?' + params);
      const posts = data.posts || data.blog_posts || [];
      const pagination = data.pagination || {};
      const rows = posts.map(post => `
        <tr>
          <td>${post.file_path || post.image_url ? `<img src="${esc(imageUrl(post.file_path || post.image_url))}" alt="" style="width:58px;height:48px;object-fit:cover;border-radius:5px">` : '—'}</td>
          <td><strong>${esc(post.title)}</strong><small style="display:block;color:var(--muted)">/${esc(post.slug)}</small></td>
          <td>${esc(statuses[post.status] || post.status)}</td>
          <td>${esc(post.author_name || post.author || '—')}</td>
          <td>${esc(post.published_at ? new Date(post.published_at).toLocaleDateString('de-DE') : '—')}</td>
          <td><button class="preview-link" type="button" data-edit="${Number(post.id)}">Bearbeiten</button></td>
        </tr>`).join('');

      shell(`
        <section class="editor-section">
          <div class="section-heading">
            <div><span>INHALTE</span><h2>${Number(pagination.total ?? posts.length)} Beiträge</h2></div>
            <button class="save-button" id="new-post" type="button">+ Neuer Beitrag</button>
          </div>
          <form id="filters" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin:16px 0">
            <input name="search" placeholder="Beiträge suchen" value="${esc(filters.search)}" style="padding:10px;border:1px solid var(--line);border-radius:6px">
            <select name="status" style="padding:10px;border:1px solid var(--line);border-radius:6px">
              <option value="">Alle Status</option>
              ${Object.entries(statuses).map(([key,label])=>`<option value="${key}" ${filters.status===key?'selected':''}>${label}</option>`).join('')}
            </select>
            <button class="preview-link" type="submit">Filtern</button>
          </form>
          <div style="overflow-x:auto">
            <table style="width:100%;min-width:700px;border-collapse:collapse;text-align:left">
              <thead><tr>${['Bild','Beitrag','Status','Autor','Veröffentlicht','Aktion'].map(label=>`<th style="padding:10px;border-bottom:1px solid var(--line)">${label}</th>`).join('')}</tr></thead>
              <tbody>${rows || '<tr><td colspan="6" class="empty">Noch keine Blogbeiträge vorhanden.</td></tr>'}</tbody>
            </table>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:18px">
            <span>Seite ${page} von ${Math.max(1,Number(pagination.total_pages || 1))}</span>
            <div><button class="preview-link" id="prev" ${page<=1?'disabled':''}>← Zurück</button> <button class="preview-link" id="next" ${page>=Number(pagination.total_pages||1)?'disabled':''}>Weiter →</button></div>
          </div>
        </section>`);
      document.querySelector('#new-post').onclick = () => editPost();
      document.querySelector('#filters').onsubmit = event => {
        event.preventDefault();
        filters = Object.fromEntries(new FormData(event.currentTarget));
        page = 1;
        listPosts();
      };
      document.querySelectorAll('[data-edit]').forEach(button => {
        button.onclick = () => editPost(button.dataset.edit);
      });
      document.querySelector('#prev').onclick = () => {if(page>1){page--;listPosts();}};
      document.querySelector('#next').onclick = () => {if(page<Number(pagination.total_pages||1)){page++;listPosts();}};
    } catch (error) {
      shell(`<section class="editor-section"><p role="alert">${esc(error.message)}</p><button class="save-button" id="retry">Erneut versuchen</button></section>`);
      document.querySelector('#retry').onclick = listPosts;
    }
  }

  async function editPost(id=null) {
    shell('<div class="loading">Editor wird geladen …</div>',id?'Beitrag bearbeiten':'Neuer Beitrag');
    try {
      const [postData,mediaData] = await Promise.all([
        id ? request('/admin/blog/' + encodeURIComponent(id)) : Promise.resolve({post:{}}),
        request('/admin/media?limit=100')
      ]);
      const post = postData.post || {};
      const media = mediaData.media || [];
      const mediaOptions = media.map(item => `<option value="${Number(item.id)}" ${Number(post.media_id)===Number(item.id)?'selected':''}>${esc(item.original_filename || item.filename)}${item.alt_text?' — '+esc(item.alt_text):''}</option>`).join('');
      const selectedMedia = media.find(item => Number(item.id)===Number(post.media_id));
      const preview = selectedMedia?.file_path ? imageUrl(selectedMedia.file_path) : '';
      shell(`
        <section class="editor-section">
          <div class="section-heading"><div><span>ARTIKEL</span><h2>${id?'Beitrag bearbeiten':'Beitrag verfassen'}</h2></div><button class="preview-link" id="back" type="button">← Zurück zur Übersicht</button></div>
          <form id="post-form" class="blog-form">
            <label for="title">Titel *</label>
            <input id="title" name="title" maxlength="255" required value="${esc(post.title)}" placeholder="Titel des Beitrags">
            <label for="slug">URL-Adresse (Slug) *</label>
            <input id="slug" name="slug" maxlength="255" required pattern="[a-z0-9]+(-[a-z0-9]+)*" value="${esc(post.slug)}" placeholder="beispiel-beitrag">
            <label for="excerpt">Kurzbeschreibung</label>
            <textarea id="excerpt" name="excerpt" rows="3" placeholder="Kurzer Text für die Blogübersicht">${esc(post.excerpt)}</textarea>
            <label for="content">Artikelinhalt *</label>
            <textarea id="content" name="content" rows="14" required placeholder="Schreiben Sie hier den vollständigen Artikel …">${esc(post.content)}</textarea>
            <label for="media_id">Beitragsbild aus der Mediathek</label>
            <select id="media_id" name="media_id"><option value="">Kein Beitragsbild</option>${mediaOptions}</select>
            <div id="image-preview">${preview?`<img src="${esc(preview)}" alt="" style="max-width:220px;max-height:150px;object-fit:cover;border-radius:7px;margin-top:10px">`:''}</div>
            <label for="image-upload">Neues Bild hochladen</label>
            <input id="image-upload" type="file" accept="image/jpeg,image/png,image/webp">
            <label for="meta_title">SEO-Titel</label>
            <input id="meta_title" name="meta_title" maxlength="255" value="${esc(post.meta_title)}">
            <label for="meta_description">SEO-Beschreibung</label>
            <textarea id="meta_description" name="meta_description" rows="3" maxlength="320">${esc(post.meta_description)}</textarea>
            <label for="status">Veröffentlichungsstatus</label>
            <select id="status" name="status">${Object.entries(statuses).map(([key,label])=>`<option value="${key}" ${((post.status||'draft')===key)?'selected':''}>${label}</option>`).join('')}</select>
            <p id="feedback" role="status"></p>
            <div class="save-bar">
              <button class="save-button" type="submit">Beitrag speichern</button>
              ${id?'<button class="preview-link" id="delete-post" type="button" style="color:#a33">Beitrag löschen</button>':''}
            </div>
          </form>
        </section>`);
      const form = document.querySelector('#post-form');
      const titleInput = form.elements.title;
      const slugInput = form.elements.slug;
      let slugEdited = Boolean(post.slug);
      slugInput.addEventListener('input',()=>{slugEdited=true;});
      titleInput.addEventListener('input',()=>{if(!slugEdited)slugInput.value=slugify(titleInput.value);});
      document.querySelector('#back').onclick = listPosts;
      document.querySelector('#media_id').onchange = event => {
        const selected = media.find(item=>Number(item.id)===Number(event.target.value));
        document.querySelector('#image-preview').innerHTML = selected?.file_path
          ? `<img src="${esc(imageUrl(selected.file_path))}" alt="" style="max-width:220px;max-height:150px;object-fit:cover;border-radius:7px;margin-top:10px">` : '';
      };
      document.querySelector('#image-upload').onchange = async event => {
        const file = event.target.files?.[0];
        if(!file)return;
        const feedback = document.querySelector('#feedback');
        feedback.textContent = 'Bild wird hochgeladen …';
        try {
          const body = new FormData();
          body.append('image',file);
          const result = await request('/admin/media/upload',{method:'POST',body});
          if(!result.media)throw Error('Upload-Antwort enthält keine Mediendaten.');
          const item = result.media;
          media.unshift(item);
          const option = new Option(item.original_filename || item.filename,String(item.id),true,true);
          document.querySelector('#media_id').add(option);
          document.querySelector('#image-preview').innerHTML = `<img src="${esc(imageUrl(item.file_path))}" alt="" style="max-width:220px;max-height:150px;object-fit:cover;border-radius:7px;margin-top:10px">`;
          feedback.textContent = 'Bild erfolgreich hochgeladen und ausgewählt.';
        } catch(error) {feedback.textContent=error.message;}
      };
      form.onsubmit = async event => {
        event.preventDefault();
        const feedback = document.querySelector('#feedback');
        const button = form.querySelector('button[type="submit"]');
        button.disabled = true;
        feedback.textContent = 'Beitrag wird gespeichert …';
        const payload = Object.fromEntries(new FormData(form));
        payload.media_id = payload.media_id ? Number(payload.media_id) : null;
        try {
          await request(id?'/admin/blog/'+encodeURIComponent(id):'/admin/blog',{
            method:id?'PUT':'POST',body:JSON.stringify(payload)
          });
          feedback.textContent = 'Beitrag erfolgreich gespeichert.';
          setTimeout(listPosts,700);
        } catch(error) {
          feedback.textContent = error.message;
          button.disabled = false;
        }
      };
      if(id)document.querySelector('#delete-post').onclick = async () => {
        if(!confirm('Diesen Blogbeitrag endgültig löschen?'))return;
        try {
          await request('/admin/blog/'+encodeURIComponent(id),{method:'DELETE'});
          listPosts();
        } catch(error) {alert(error.message);}
      };
    } catch(error) {
      shell(`<section class="editor-section"><p role="alert">${esc(error.message)}</p><button class="preview-link" id="back">← Zurück</button></section>`);
      document.querySelector('#back').onclick = listPosts;
    }
  }

  if(!api) {
    shell('<p class="empty">API-Konfiguration fehlt. Bitte prüfen Sie js/api.js.</p>');
    return;
  }
  listPosts();
})();
