(() => {
  const STORE = 'pfotenherz_cms_v1';
  const app = document.querySelector('#admin-app');
  if (!app) return;
  const pages = [
    {file:'index.html',label:'Startseite',icon:'⌂',admin:'home.html',note:'Hero, Einleitung, Rassen und Handlungsaufrufe'},
    {file:'about-us.html',label:'Über uns',icon:'♡',admin:'about.html',note:'Geschichte, Werte und Vorstellung'},
    {file:'available-breeds.html',label:'Available Breeds',icon:'♧',admin:'breeds.html',note:'Rassefinder, Einleitung und Katalog'},
    {file:'testimonials.html',label:'Kundenstimmen',icon:'☆',admin:'experiences.html',note:'Kundenstimmen und Feedback-Bereich'},
    {file:'services.html',label:'Unser Ablauf',icon:'→',admin:'process.html',note:'Ablauf, Schritte und Vorbereitung'},
    {file:'health-responsibility.html',label:'Gesundheit & Verantwortung',icon:'✚',admin:'health.html',note:'Gesundheit, Wohlbefinden und verantwortungsvolle Entscheidungen'},
    {file:'collection-delivery.html',label:'Abholung & Lieferung',icon:'↗',admin:'collection-delivery.html',note:'Persönliche Abholung und Lieferung Ihres Welpen'},
    {file:'so-funktionierts.html',label:'So funktioniert’s',icon:'→',admin:'so-funktionierts.html',note:'Die sechs Schritte bis zum neuen Familienmitglied'},
    {file:'faq.html',label:'Häufige Fragen',icon:'?',admin:'faq.html',note:'Fragen und Antworten'},
    {file:'contact.html',label:'Kontakt',icon:'✉',admin:'contact.html',note:'Kontakttexte und Kontaktbilder'},
    {file:'privacy-policy.html',label:'Datenschutz',icon:'◌',admin:'privacy.html',note:'Datenschutzhinweise und Rechtstexte'}
  ];
  const current = pages.find(page => page.file === app.dataset.page);
  const view = app.dataset.view || 'dashboard';
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const read = () => { try { return JSON.parse(localStorage.getItem(STORE) || '{}'); } catch { return {}; } };
  const save = data => localStorage.setItem(STORE, JSON.stringify(data));
  const navigation = () => `<div class="nav-label">SEITEN</div>${pages.map(page => `<a class="side-link ${current?.file===page.file?'active':''}" href="${page.admin}"><span>${page.icon}</span>${page.label}</a>`).join('')}<div class="nav-label">VERWALTUNG</div><a class="side-link ${view==='messages'?'active':''}" href="messages.html"><span>✉</span>Nachrichten</a><a class="side-link" href="blog.html"><span>▤</span>Blog</a><a class="side-link ${view==='settings'?'active':''}" href="settings.html"><span>⚙</span>Website-Einstellungen</a><a class="side-link" href="users.html"><span>♙</span>Benutzerverwaltung</a><a class="side-link" href="email-settings.html"><span>✉</span>E-Mail-Einstellungen</a>`;
  const broadcast = () => { try { new BroadcastChannel('pfotenherz-live').postMessage('updated'); } catch {} };

  function shell(content,title,description){
    app.innerHTML=`<header class="admin-top"><a class="admin-brand" href="dashboard.html"><span>♥</span> Herzheim <b>Admin</b></a><a href="../${current?.file||'index.html'}" target="_blank">Website ansehen ↗</a></header><div class="admin-layout"><aside class="admin-sidebar"><div class="sidebar-title"><span>WEBSITE</span><strong>Seiten bearbeiten</strong><small>Jede Seite hat ihren eigenen Editor.</small></div><nav>${navigation()}</nav></aside><main class="admin-main"><div class="page-head"><div><span class="eyebrow">HERZHEIM / WEBSITE-EDITOR</span><h1>${title}</h1><p>${description}</p></div>${current?`<a class="preview-link" href="../${current.file}" target="_blank">Vorschau öffnen ↗</a>`:''}</div>${content}</main></div>`;
  }

  function dashboard(){
    const cards=pages.map(page=>`<a class="page-card" href="${page.admin}"><span>${page.icon}</span><div><strong>${page.label}</strong><small>${page.note}</small></div><b>→</b></a>`).join('');
    shell(`<section class="dashboard-hero"><div><span>CONTENT MANAGEMENT</span><h2>Ihre Website<br><em>einfach bearbeiten.</em></h2><p>Öffnen Sie eine Seite und bearbeiten Sie dort direkt alle Überschriften, Texte und Bilder dieser Seite.</p></div><div class="hero-mark">♥</div></section><section class="page-grid">${cards}</section><section class="how-it-works"><h2>So funktioniert es</h2><div><article><b>1</b><strong>Seite auswählen</strong><span>Öffnen Sie links die Seite, die Sie ändern möchten.</span></article><article><b>2</b><strong>Inhalte bearbeiten</strong><span>Ändern Sie Texte oder wählen Sie neue Bilder von Ihrem Computer.</span></article><article><b>3</b><strong>Speichern & prüfen</strong><span>Speichern Sie und öffnen Sie die Vorschau der jeweiligen Seite.</span></article></div></section>`,'Dashboard','Ein klarer Einstieg in die Bearbeitung Ihrer öffentlichen Website.');
  }

  async function editor(){
    shell('<div class="loading">Seiteninhalte werden geladen …</div>',current.label,current.note);
    try{
      const html=await fetch(`../${current.file}`).then(response=>{if(!response.ok)throw Error();return response.text()});
      const doc=new DOMParser().parseFromString(html,'text/html');
      const textNodes=[...doc.querySelectorAll('main h1,main h2,main h3,main p,main small,main blockquote,main li')];
      const images=[...doc.querySelectorAll('main img')];
      const db=read();
      const fields=textNodes.map((element,index)=>{const key=element.dataset.cmsKey||`${current.file}:node:${index}`;return `<article class="content-field"><label for="content-${index}"><span>${element.tagName.toLowerCase()}</span>${esc(element.textContent.trim().slice(0,86))}</label><textarea id="content-${index}" data-key="${esc(key)}" rows="${/H[12]/.test(element.tagName)?2:4}">${esc((db.content||{})[key]??element.textContent.trim())}</textarea></article>`}).join('')||'<p class="empty">Auf dieser Seite gibt es keine bearbeitbaren Texte.</p>';
      const pictures=images.map((image,index)=>{const key=`${current.file}:img:${index}`,source=(db.images||{})[key]||image.getAttribute('src')||'';return `<article class="image-field"><img src="${esc(source)}" alt="${esc(image.alt||'Website-Bild')}"><div><strong>Bild ${index+1}</strong><small>${esc(image.alt||'Website-Bild')}</small><label class="file-button">Bild ersetzen<input type="file" accept="image/jpeg,image/png,image/webp" data-image-index="${index}" hidden></label><button type="button" class="text-button" data-reset-image="${index}">Original wiederherstellen</button></div></article>`}).join('')||'<p class="empty">Auf dieser Seite gibt es keine Bilder.</p>';
      const content=`<section class="editor-intro"><span>${current.icon}</span><div><strong>${current.label}</strong><p>Alle Felder unten stammen direkt aus dieser Frontend-Seite.</p></div><a class="preview-link" href="../${current.file}" target="_blank">Live-Vorschau ↗</a></section><form id="page-form"><section class="editor-section"><div class="section-heading"><div><span>TEXT</span><h2>Überschriften & Texte</h2></div><p>${textNodes.length} bearbeitbare Felder</p></div><div class="content-list">${fields}</div></section><section class="editor-section"><div class="section-heading"><div><span>BILDER</span><h2>Bilder dieser Seite</h2></div><p>${images.length} Bilder</p></div><div class="image-list">${pictures}</div></section><div class="save-bar"><span id="save-status">Noch keine Änderungen gespeichert.</span><button class="save-button" type="submit">Änderungen speichern</button></div></form>`;
      shell(content,current.label,current.note);
      const form=document.querySelector('#page-form');
      form.querySelectorAll('[data-image-index]').forEach(input=>input.addEventListener('change',()=>{const file=input.files?.[0];if(!file)return;if(!file.type.startsWith('image/'))return alert('Bitte wählen Sie eine Bilddatei aus.');const reader=new FileReader();reader.onload=()=>{input.closest('.image-field').querySelector('img').src=reader.result;input.dataset.value=reader.result};reader.readAsDataURL(file)}));
      form.querySelectorAll('[data-reset-image]').forEach(button=>button.addEventListener('click',()=>{const data=read();delete(data.images||{})[`${current.file}:img:${button.dataset.resetImage}`];save(data);editor()}));
      form.addEventListener('submit',event=>{event.preventDefault();const data=read();data.content=data.content||{};data.images=data.images||{};form.querySelectorAll('textarea[data-key]').forEach(field=>data.content[field.dataset.key]=field.value.trim());form.querySelectorAll('[data-image-index]').forEach(input=>{if(input.dataset.value)data.images[`${current.file}:img:${input.dataset.imageIndex}`]=input.dataset.value});save(data);broadcast();document.querySelector('#save-status').textContent='Gespeichert – eine offene Website-Vorschau aktualisiert sich automatisch.'});
    }catch{shell('<div class="empty">Diese Seite konnte nicht geladen werden. Öffnen Sie das Dashboard über einen lokalen oder veröffentlichten Webserver.</div>',current.label,current.note)}
  }

  async function breedsManager(){
    const api=window.HerzheimAPI?.baseUrl;
    const tokenKey='herzheim_breeds_admin_token';

    const request=async(path,options={})=>{
      const headers={...(options.headers||{})};
      if(!(options.body instanceof FormData))headers['Content-Type']='application/json';
      const token=localStorage.getItem(tokenKey);
      if(token)headers.Authorization=`Bearer ${token}`;
      const response=await fetch(api+path,{...options,headers});
      const data=await response.json().catch(()=>({}));
      if(response.status===401)localStorage.removeItem(tokenKey);
      if(!response.ok)throw Error(data.message||'Die Anfrage ist fehlgeschlagen.');
      return data;
    };

    if(!api){
      shell('<div class="empty">API-Konfiguration nicht gefunden.</div>','Available Breeds','Datenbankverwaltung der Rassen.');
      return;
    }

    function login(message=''){
      shell(`<section class="editor-section" style="max-width:520px">
        <div class="section-heading"><div><span>ADMINISTRATOR</span><h2>Anmelden</h2></div></div>
        <p>Bitte melden Sie sich an, um die Rassendatenbank zu verwalten.</p>
        <form id="breed-login" class="content-list">
          <label>Benutzername oder E-Mail<input name="identifier" required autocomplete="username" style="display:block;width:100%;padding:12px;border:1px solid var(--line);border-radius:6px;margin-top:6px"></label>
          <label>Passwort<input name="password" type="password" required autocomplete="current-password" style="display:block;width:100%;padding:12px;border:1px solid var(--line);border-radius:6px;margin-top:6px"></label>
          <p id="login-error" style="color:#b33">${esc(message)}</p>
          <button class="save-button" type="submit">Anmelden</button>
        </form>
      </section>`,'Available Breeds','Datenbankverwaltung der Rassen.');

      document.querySelector('#breed-login').addEventListener('submit',async event=>{
        event.preventDefault();
        const form=event.currentTarget;
        const button=form.querySelector('button');
        button.disabled=true;
        button.textContent='Anmeldung läuft …';
        try{
          const data=await request('/auth/login',{
            method:'POST',
            body:JSON.stringify(Object.fromEntries(new FormData(form)))
          });
          if(!data.token)throw Error('Der Server hat kein Anmeldetoken zurückgegeben.');
          localStorage.setItem(tokenKey,data.token);
          await load();
        }catch(error){
          document.querySelector('#login-error').textContent=error.message;
          button.disabled=false;
          button.textContent='Anmelden';
        }
      });
    }

    async function load(selectedId=null){
      try{
        const data=await request('/admin/breeds?page=1&limit=100');
        render(data.breeds||[],selectedId);
      }catch(error){
        if(!localStorage.getItem(tokenKey)){
          location.replace('index.html?returnTo=breeds.html');
          return;
        }
        shell(`<section class="editor-section">
          <p style="color:#b33">${esc(error.message)}</p>
          <button class="save-button" id="breed-retry">Erneut versuchen</button>
        </section>`,'Available Breeds','Datenbankverwaltung der Rassen.');
        document.querySelector('#breed-retry').addEventListener('click',()=>load(selectedId));
      }
    }

    function render(breeds,selectedId=null){
      const rows=breeds.map(b=>`<tr>
        <td>${esc(b.name)}</td><td>${esc(b.slug)}</td><td>${esc(b.status)}</td>
        <td>
          <button type="button" class="text-button" data-edit="${Number(b.id)}">Bearbeiten</button>
          <button type="button" class="text-button" data-delete="${Number(b.id)}">Löschen</button>
        </td>
      </tr>`).join('');

      const field=(label,name,value='',type='text',extra='')=>
        `<label class="content-field">${label}
          <input name="${name}" type="${type}" value="${esc(value)}" ${extra}
            style="display:block;width:100%;padding:10px;border:1px solid #d6e1e9;border-radius:6px;margin-top:7px">
        </label>`;

      const textarea=(label,name,rows=4,placeholder='')=>
        `<label class="content-field">${label}
          <textarea name="${name}" rows="${rows}" placeholder="${esc(placeholder)}"
            style="display:block;width:100%;padding:10px;border:1px solid #d6e1e9;border-radius:6px;margin-top:7px"></textarea>
        </label>`;

      const content=`
        <section class="editor-intro">
          <span>♧</span>
          <div><strong>Rassen-Datenbank</strong><p>Katalog und individuelle Rassen-Landingpages werden getrennt verwaltet und gespeichert.</p></div>
          <button class="preview-link" id="breed-logout" type="button">Abmelden</button>
        </section>

        <section class="editor-section">
          <div class="section-heading">
            <div><span>RASSEPORTRÄTS</span><h2>Gespeicherte Rassen</h2></div>
            <p>${breeds.length} Einträge</p>
          </div>
          <div style="overflow-x:auto">
            <table style="width:100%;border-collapse:collapse;text-align:left">
              <thead><tr><th style="padding:10px">Name</th><th style="padding:10px">Slug</th><th style="padding:10px">Status</th><th style="padding:10px">Aktionen</th></tr></thead>
              <tbody>${rows||'<tr><td colspan="4" class="empty">Noch keine Rassen in der Datenbank.</td></tr>'}</tbody>
            </table>
          </div>
        </section>

        <form id="breed-catalogue-form">
          <section class="editor-section">
            <div class="section-heading">
              <div><span>AVAILABLE BREEDS</span><h2 id="catalogue-form-title">Katalog – neue Rasse</h2></div>
              <p>Nur Inhalte der Katalogkarte</p>
            </div>
            <input type="hidden" name="id">
            <div class="content-list">
              ${field('Name','name')}
              ${field('Slug (z. B. golden-retriever)','slug')}
              <input type="hidden" name="image_url">
              <input type="hidden" name="media_id">
              <label class="content-field">Katalogbild hochladen
                <input name="image_file" type="file" accept="image/jpeg,image/png,image/webp" style="display:block;width:100%;margin-top:9px">
              </label>
              <div id="breed-image-preview" style="display:none;margin:12px 0 18px">
                <strong>Bildvorschau</strong>
                <img id="breed-preview-img" alt="Bildvorschau" style="display:block;width:100%;max-width:280px;height:180px;object-fit:cover;border-radius:8px;margin-top:8px">
                <button type="button" id="breed-remove-image" class="text-button">Bild entfernen</button>
              </div>
              ${field('Fakten – Zeile 1','fact1')}
              ${field('Fakten – Zeile 2','fact2')}
              ${field('Kurzer Katalog-Tag','tag')}
              ${textarea('Katalogbeschreibung','description',5)}
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
                <label class="content-field">Status
                  <select name="status" style="display:block;width:100%;padding:10px;margin-top:7px">
                    <option value="published">Veröffentlicht</option>
                    <option value="draft">Entwurf</option>
                  </select>
                </label>
                ${field('Sortierreihenfolge','sort_order','0','number','step="1"')}
              </div>
            </div>
            <p id="catalogue-message" role="status"></p>
            <div class="save-bar">
              <span>Speichert ausschließlich die Katalogdaten.</span>
              <div>
                <button type="button" class="preview-link" id="catalogue-reset">Neue Rasse</button>
                <button class="save-button" type="submit">Katalog speichern</button>
              </div>
            </div>
          </section>
        </form>

        <form id="breed-landing-form">
          <section class="editor-section">
            <div class="section-heading">
              <div><span>INDIVIDUELLE RASSENSEITE</span><h2>Breed Details – Landingpage</h2></div>
              <p>Unabhängig vom Katalog</p>
            </div>
            <p id="landing-selection-note">Bitte wählen Sie zuerst eine Rasse aus der Liste oder speichern Sie eine neue Katalog-Rasse.</p>
            <fieldset id="landing-fields" disabled style="border:0;padding:0;margin:0">
              <input type="hidden" name="breed_id">
              <div class="content-list">
                ${field('Hauptüberschrift','main_heading')}
                ${field('Unterüberschrift','sub_heading')}
                ${textarea('Ausführliche Beschreibung','description',7)}
                ${textarea('Pflegehinweise','care_information',7)}
                <h3>Vier Eigenschaften</h3>
                ${field('Eigenschaft 1','characteristic1')}
                ${field('Eigenschaft 2','characteristic2')}
                ${field('Eigenschaft 3','characteristic3')}
                ${field('Eigenschaft 4','characteristic4')}
                ${field('Welpenpreis (€)','price','','number','min="0" step="0.01"')}
                ${field('Farbe / Fellfarben','colour')}
                <h3>Galerie</h3>
                <label class="content-field">Weitere Galeriebilder hochladen
                  <input name="gallery_files" type="file" accept="image/jpeg,image/png,image/webp" multiple style="display:block;width:100%;margin-top:9px">
                </label>
                ${textarea('Galerie-Bildpfade (ein Pfad pro Zeile)','gallery_json',5,'/uploads/bild1.jpg')}
              </div>
              <p id="landing-message" role="status"></p>
              <div class="save-bar">
                <span>Speichert ausschließlich die individuelle Landingpage.</span>
                <button class="save-button" type="submit">Landingpage speichern</button>
              </div>
            </fieldset>
          </section>
        </form>`;

      shell(content,'Available Breeds','Verwalten Sie Katalog und individuelle Rassen-Landingpages getrennt.');

      const catalogueForm=document.querySelector('#breed-catalogue-form');
      const landingForm=document.querySelector('#breed-landing-form');
      const landingFields=document.querySelector('#landing-fields');
      const previewBox=document.querySelector('#breed-image-preview');
      const previewImg=document.querySelector('#breed-preview-img');
      let previewObjectUrl='';

      const showImagePreview=(url='')=>{
        if(previewObjectUrl){
          URL.revokeObjectURL(previewObjectUrl);
          previewObjectUrl='';
        }
        if(!url){
          previewBox.style.display='none';
          previewImg.removeAttribute('src');
          return;
        }
        previewImg.src=/^https?:\/\//i.test(url)?url:new URL(url,new URL(api).origin).href;
        previewBox.style.display='block';
      };

      catalogueForm.elements.image_file.addEventListener('change',()=>{
        const file=catalogueForm.elements.image_file.files[0];
        if(!file)return;
        if(previewObjectUrl)URL.revokeObjectURL(previewObjectUrl);
        previewObjectUrl=URL.createObjectURL(file);
        previewImg.src=previewObjectUrl;
        previewBox.style.display='block';
      });

      document.querySelector('#breed-remove-image').addEventListener('click',()=>{
        catalogueForm.elements.image_url.value='';
        catalogueForm.elements.media_id.value='';
        catalogueForm.elements.image_file.value='';
        showImagePreview();
      });

      const clearLanding=()=>{
        landingForm.reset();
        landingForm.elements.breed_id.value='';
        landingFields.disabled=true;
        document.querySelector('#landing-selection-note').textContent='Bitte wählen Sie zuerst eine Rasse aus der Liste oder speichern Sie eine neue Katalog-Rasse.';
        document.querySelector('#landing-message').textContent='';
      };

      const selectBreed=async id=>{
        const breed=breeds.find(item=>Number(item.id)===Number(id));
        if(!breed)return;

        catalogueForm.reset();
        Object.keys(breed).forEach(key=>{
          if(catalogueForm.elements[key])catalogueForm.elements[key].value=breed[key]??'';
        });
        catalogueForm.elements.id.value=breed.id;
        showImagePreview(breed.image_url||'');
        document.querySelector('#catalogue-form-title').textContent='Katalog bearbeiten: '+breed.name;
        document.querySelector('#catalogue-message').textContent='';

        clearLanding();
        landingForm.elements.breed_id.value=breed.id;
        landingFields.disabled=false;
        document.querySelector('#landing-selection-note').textContent='Landingpage für: '+breed.name;

        try{
          const result=await request('/admin/breeds/'+encodeURIComponent(breed.id)+'/landing-page');
          const landing=result.landingPage;
          if(landing){
            landingForm.elements.main_heading.value=landing.main_heading??'';
            landingForm.elements.sub_heading.value=landing.sub_heading??'';
            landingForm.elements.description.value=landing.description??'';
            landingForm.elements.care_information.value=landing.care_information??'';
            const characteristics=Array.isArray(landing.characteristics)?landing.characteristics:[];
            for(let i=0;i<4;i++)landingForm.elements['characteristic'+(i+1)].value=characteristics[i]??'';
            landingForm.elements.price.value=landing.price??'';
            landingForm.elements.colour.value=landing.colour??'';
            const gallery=Array.isArray(landing.gallery_json)?landing.gallery_json:[];
            landingForm.elements.gallery_json.value=gallery.join('\n');
          }
        }catch(error){
          document.querySelector('#landing-message').textContent='Landingpage konnte nicht geladen werden: '+error.message;
        }
      };

      catalogueForm.addEventListener('submit',async event=>{
        event.preventDefault();
        const button=catalogueForm.querySelector('button[type="submit"]');
        const status=document.querySelector('#catalogue-message');
        button.disabled=true;
        status.textContent='Katalogdaten werden gespeichert …';

        try{
          const values=Object.fromEntries(new FormData(catalogueForm));
          const id=values.id;
          const imageFile=values.image_file;
          delete values.id;
          delete values.image_file;
          delete values.gallery_files;
          delete values.gallery_json;
          delete values.price;
          delete values.colour;
          delete values.main_heading;
          delete values.sub_heading;
          delete values.characteristic1;
          delete values.characteristic2;
          delete values.characteristic3;
          delete values.characteristic4;

          values.sort_order=Number.parseInt(values.sort_order,10)||0;
          values.media_id=values.media_id?Number(values.media_id):null;
          values.image_url=values.image_url||null;

          if(imageFile&&imageFile.size){
            const uploadForm=new FormData();
            uploadForm.append('image',imageFile);
            uploadForm.append('alt_text',values.name||'Rassebild');
            const uploaded=await request('/admin/media/upload',{method:'POST',body:uploadForm});
            values.image_url=uploaded.media.file_path;
            values.media_id=uploaded.media.id;
          }

          const result=await request('/admin/breeds'+(id?'/'+encodeURIComponent(id):''),{
            method:id?'PUT':'POST',
            body:JSON.stringify(values)
          });

          const savedId=id||result.breed_id;
          if(!savedId)throw Error('Die Rasse wurde gespeichert, aber der Server hat keine Breed-ID zurückgegeben.');
          await load(savedId);
          document.querySelector('#catalogue-message').textContent='Katalogdaten gespeichert. Die Landingpage kann jetzt separat bearbeitet werden.';
        }catch(error){
          status.textContent=error.message;
        }finally{
          button.disabled=false;
        }
      });

      landingForm.addEventListener('submit',async event=>{
        event.preventDefault();
        const button=landingForm.querySelector('button[type="submit"]');
        const status=document.querySelector('#landing-message');
        const breedId=landingForm.elements.breed_id.value;
        if(!breedId){
          status.textContent='Bitte wählen Sie zuerst eine gespeicherte Katalog-Rasse.';
          return;
        }

        button.disabled=true;
        status.textContent='Landingpage wird gespeichert …';

        try{
          const values=Object.fromEntries(new FormData(landingForm));
          const galleryFiles=landingForm.elements.gallery_files.files;
          const galleryPaths=(values.gallery_json||'').split(/\r?\n/).map(path=>path.trim()).filter(Boolean);
          if(galleryPaths.length+galleryFiles.length>30)throw Error('Die Galerie darf höchstens 30 Bilder enthalten.');

          const characteristics=[
            values.characteristic1,
            values.characteristic2,
            values.characteristic3,
            values.characteristic4
          ].map(value=>(value||'').trim());

          if(characteristics.some(value=>!value))throw Error('Bitte füllen Sie alle vier Eigenschaften aus.');

          for(const file of galleryFiles){
            if(!file.size)continue;
            const uploadForm=new FormData();
            uploadForm.append('image',file);
            uploadForm.append('alt_text','Rassen-Landingpage – Galerie');
            const uploaded=await request('/admin/media/upload',{method:'POST',body:uploadForm});
            galleryPaths.push(uploaded.media.file_path);
          }

          const payload={
            main_heading:values.main_heading,
            sub_heading:values.sub_heading,
            description:values.description,
            care_information:values.care_information,
            characteristics,
            price:values.price===''?null:Number(values.price),
            colour:values.colour,
            gallery_json:galleryPaths
          };

          await request('/admin/breeds/'+encodeURIComponent(breedId)+'/landing-page',{
            method:'PUT',
            body:JSON.stringify(payload)
          });

          status.textContent='Landingpage erfolgreich gespeichert.';
          landingForm.elements.gallery_files.value='';
          landingForm.elements.gallery_json.value=galleryPaths.join('\n');
        }catch(error){
          status.textContent=error.message;
        }finally{
          button.disabled=false;
        }
      });

      document.querySelector('#catalogue-reset').addEventListener('click',()=>{
        catalogueForm.reset();
        catalogueForm.elements.id.value='';
        catalogueForm.elements.sort_order.value='0';
        document.querySelector('#catalogue-form-title').textContent='Katalog – neue Rasse';
        document.querySelector('#catalogue-message').textContent='';
        showImagePreview();
        clearLanding();
        catalogueForm.scrollIntoView({behavior:'smooth',block:'start'});
      });

      document.querySelectorAll('[data-edit]').forEach(button=>{
        button.addEventListener('click',async()=>{
          await selectBreed(button.dataset.edit);
          catalogueForm.scrollIntoView({behavior:'smooth',block:'start'});
        });
      });

      document.querySelectorAll('[data-delete]').forEach(button=>{
        button.addEventListener('click',async()=>{
          const breed=breeds.find(item=>Number(item.id)===Number(button.dataset.delete));
          if(!breed||!confirm(`Möchten Sie „${breed.name}“ wirklich löschen?`))return;
          try{
            await request('/admin/breeds/'+encodeURIComponent(breed.id),{method:'DELETE'});
            await load();
          }catch(error){
            alert(error.message);
          }
        });
      });

      document.querySelector('#breed-logout').addEventListener('click',async()=>{
        try{await request('/auth/logout',{method:'POST'});}catch{}
        localStorage.removeItem(tokenKey);
        location.replace('index.html');
      });

      if(selectedId!==null)selectBreed(selectedId);
    }

    if(localStorage.getItem(tokenKey))await load();
    else location.replace('index.html?returnTo=breeds.html');
  }


  async function testimonialsManager(){
    const api=window.HerzheimAPI?.baseUrl;
    const tokenKey='herzheim_breeds_admin_token';
    const pageId=4;
    const token=localStorage.getItem(tokenKey);

    const fields=[
      ['hero_eyebrow','Hero – kleine Überschrift','Kundenstimmen','input'],
      ['hero_title','Hero – Hauptüberschrift','Kundenstimmen','input'],
      ['section_heading','Überschrift der Kundenstimmen','Glückliche Familien. Wunderschöne Geschichten.','input'],
      ['intro','Einleitung','Jeder Welpe hat seine eigene Geschichte. Mit dem Einzug eines neuen vierbeinigen Familienmitglieds beginnt ein neues Kapitel voller Liebe, Freude und unvergesslicher Momente.','textarea'],
      ['disclaimer','Hinweis zu den Musterbewertungen','Musterbewertungen – ausschließlich zur Gestaltung der Webseite, keine echten Kundenbewertungen.','textarea'],
      ['sample_1_author','Bewertung 1 – Name und Hunderasse','Julia M. – Golden Retriever','input'],
      ['sample_1_quote','Bewertung 1 – Text','„Unser kleiner Milo hat so viel Freude in unser Zuhause gebracht. Es ist wunderschön zu sehen, wie unsere Kinder mit ihm aufwachsen. Wir können uns ein Familienleben ohne ihn gar nicht mehr vorstellen.“','textarea'],
      ['sample_2_author','Bewertung 2 – Name und Hunderasse','Thomas B. – Labrador Retriever','input'],
      ['sample_2_quote','Bewertung 2 – Text','„Wir haben jahrelang darüber nachgedacht, einen Hund aufzunehmen. Seit Bruno bei uns ist, fragen wir uns, warum wir so lange gewartet haben. Er ist mittlerweile mein liebster Spaziergangspartner.“','textarea'],
      ['sample_3_author','Bewertung 3 – Name und Hunderasse','Sabrina K. – Maltipoo','input'],
      ['sample_3_quote','Bewertung 3 – Text','„Da es mein erster Hund ist, hatte ich anfangs viele Fragen und Unsicherheiten. Meine kleine Luna hat meinen Alltag komplett verändert. Sie ist das Schönste, was mir seit Langem passiert ist.“','textarea'],
      ['sample_4_author','Bewertung 4 – Name und Hunderasse','Michael S. – Berner Sennenhund','input'],
      ['sample_4_quote','Bewertung 4 – Text','„Wir haben uns einen liebevollen Familienhund gewünscht. Mit Balou haben wir einen ganz besonderen Begleiter gefunden. Besonders unsere Kinder haben ihn sofort ins Herz geschlossen.“','textarea'],
      ['sample_5_author','Bewertung 5 – Name und Hunderasse','Katharina W. – Toypudel','input'],
      ['sample_5_quote','Bewertung 5 – Text','„Ich hätte niemals gedacht, dass ein so kleiner Hund so viel Freude in mein Leben bringen kann. Emma begleitet mich überallhin. Nach Hause zu kommen, ist jetzt der schönste Moment meines Tages.“','textarea'],
      ['sample_6_author','Bewertung 6 – Name und Hunderasse','Andreas H. – Zwergschnauzer','input'],
      ['sample_6_quote','Bewertung 6 – Text','„Unser kleiner Oscar ist einfach wunderbar. Er bringt uns jeden Tag zum Lachen und hat eine unglaubliche Persönlichkeit. Die Entscheidung für einen Hund war für uns genau richtig.“','textarea'],
      ['sample_7_author','Bewertung 7 – Name und Hunderasse','Melanie F. – Cavalier King Charles Spaniel','input'],
      ['sample_7_quote','Bewertung 7 – Text','„Nach dem Verlust unseres früheren Hundes wussten wir lange nicht, ob wir wieder bereit für einen neuen Begleiter waren. Unsere kleine Bella hat uns gezeigt, wie schön es ist, sein Herz erneut zu öffnen.“','textarea'],
      ['sample_8_author','Bewertung 8 – Name und Hunderasse','Stefan R. – Australian Shepherd','input'],
      ['sample_8_quote','Bewertung 8 – Text','„Wir sind eine sehr aktive Familie und haben uns einen Hund gewünscht, der unsere Abenteuer mit uns teilt. Rocky ist mittlerweile bei fast jeder Unternehmung dabei. Er gehört einfach zu uns.“','textarea'],
      ['sample_9_author','Bewertung 9 – Name und Hunderasse','Nicole L. – Zwergspitz','input'],
      ['sample_9_quote','Bewertung 9 – Text','„Unser Teddy ist zwar klein, aber seine Persönlichkeit erfüllt das ganze Haus. Mit ihm beginnt jeder Morgen mit einem Lächeln. Wir sind unglaublich glücklich, ihn bei uns zu haben.“','textarea'],
      ['sample_10_author','Bewertung 10 – Name und Hunderasse','Claudia P. – Lagotto Romagnolo','input'],
      ['sample_10_quote','Bewertung 10 – Text','„Wir haben uns monatelang über verschiedene Hunderassen informiert. Mit Nala ist so viel Wärme und Freude in unser Zuhause eingezogen. Sie ist aus unserem Alltag nicht mehr wegzudenken.“','textarea'],
      ['sample_11_author','Bewertung 11 – Name und Hunderasse','Familie Hoffmann – Dackel','input'],
      ['sample_11_quote','Bewertung 11 – Text','„Eigentlich wollten wir schon seit Jahren einen Dackel haben. Unser kleiner Emil hat uns vom ersten Moment an verzaubert. Manchmal ist er etwas stur, aber genau das macht ihn so liebenswert.“','textarea'],
      ['sample_12_author','Bewertung 12 – Name und Hunderasse','Martina und Daniel – Havaneser','input'],
      ['sample_12_quote','Bewertung 12 – Text','„Seit unsere Kinder ausgezogen sind, war es bei uns zu Hause ziemlich ruhig geworden. Mit unserer kleinen Lotti ist wieder Leben eingekehrt. Sie schenkt uns jeden Tag so viel Liebe und Freude.“','textarea'],
      ['closing_heading','Abschluss – Überschrift','Vielleicht beginnt hier auch Ihre Geschichte','input'],
      ['closing_text_1','Abschluss – Absatz 1','Jede wundervolle Freundschaft beginnt mit einem kleinen ersten Schritt.','textarea'],
      ['closing_text_2','Abschluss – Absatz 2','Entdecken Sie unsere Hunderassen und finden Sie heraus, welcher vierbeinige Begleiter am besten zu Ihnen und Ihrem Leben passt.','textarea'],
      ['closing_signature','Abschluss – Herzheim-Signatur','Herzheim – Wo Herzen ein Zuhause finden.','input'],
      ['cta_breeds','Schaltfläche – Hunderassen','Unsere Hunderassen entdecken','input'],
      ['cta_share','Schaltfläche – Erfahrungen teilen','Ihre Erfahrungen mit uns teilen','input']
    ];
    const key=name=>`testimonials.html:managed:${name}`;

    if(!api){
      shell('<p class="empty">API-Konfiguration wurde nicht geladen.</p>','Kundenstimmen','Kundenstimmen verwalten.');
      return;
    }
    if(!token){
      location.replace('index.html?returnTo=experiences.html');
      return;
    }

    let testimonials=[];
    let selectedId=null;
    let activeFilter='all';
    let pageSections=[];

    const request=async(path,options={})=>{
      const headers={...(options.headers||{}),'Authorization':`Bearer ${localStorage.getItem(tokenKey)}`};
      if(options.body && !(options.body instanceof FormData))headers['Content-Type']='application/json';
      const response=await fetch(api+path,{...options,headers});
      const data=await response.json().catch(()=>({}));
      if(!response.ok){
        if(response.status===401){
          localStorage.removeItem(tokenKey);
          location.replace('index.html?returnTo=experiences.html');
        }
        throw Error(data.message||'Die Anfrage ist fehlgeschlagen.');
      }
      return data;
    };

    const statusLabel=status=>({pending:'Ausstehend',approved:'Freigegeben',rejected:'Abgelehnt'}[status]||status);
    const statusClass=status=>({pending:'pending',approved:'approved',rejected:'rejected'}[status]||'');

    function render(){
      const byKey=new Map(pageSections.map(section=>[section.section_key,section]));
      const cards=fields.map(([name,label,defaultValue,type])=>{
        const section=byKey.get(key(name));
        const value=section?.content??defaultValue;
        const control=type==='textarea'
          ? `<textarea name="${name}" rows="3" style="display:block;width:100%;padding:10px;margin-top:7px">${esc(value)}</textarea>`
          : `<input name="${name}" value="${esc(value)}" style="display:block;width:100%;padding:10px;margin-top:7px">`;
        return `<label class="content-field">${label}${control}</label>`;
      }).join('');

      const rows=testimonials.map(item=>`
        <article class="content-field" style="margin-bottom:14px">
          <div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:center">
            <strong>${esc(item.author)}</strong>
            <span class="status ${statusClass(item.status)}">${esc(statusLabel(item.status))}</span>
          </div>
          <p style="margin:10px 0">${esc(item.quote)}</p>
          <small>${item.review_date?esc(String(item.review_date).slice(0,10)):'Kein Datum'} · Sortierung: ${esc(item.sort_order)}</small>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
            <button type="button" class="text-button" data-edit="${esc(item.id)}">Bearbeiten</button>
            ${item.status!=='approved'?`<button type="button" class="text-button" data-status="approved" data-id="${esc(item.id)}">Freigeben</button>`:''}
            ${item.status!=='rejected'?`<button type="button" class="text-button" data-status="rejected" data-id="${esc(item.id)}">Ablehnen</button>`:''}
            <button type="button" class="text-button" data-delete="${esc(item.id)}">Löschen</button>
          </div>
        </article>`).join('');

      const content=`
        <section class="editor-intro">
          <span>☆</span><div><strong>Kundenstimmen – Seiteninhalte</strong>
          <p>Bearbeiten Sie die Mustertexte und Seitentexte. Diese Inhalte sind klar als Musterbewertungen gekennzeichnet und werden getrennt von echten freigegebenen Kundenbewertungen gespeichert.</p></div>
        </section>
        <form id="testimonial-page-form">
          <section class="editor-section">
            <div class="section-heading"><div><span>ÖFFENTLICHE SEITE</span><h2>Kundenstimmen bearbeiten</h2></div><p>${fields.length} Felder</p></div>
            <div class="content-list">${cards}</div>
            <p id="testimonial-page-message" role="status"></p>
            <div class="save-bar"><span>In der zentralen Datenbank speichern</span><button class="save-button" type="submit">Seiteninhalte speichern</button></div>
          </section>
        </form>
        <section class="editor-intro">
          <span>☆</span><div><strong>Echte Kundenbewertungen</strong>
          <p>Nur echte Bewertungen, die hier freigegeben werden, erscheinen zusätzlich im separaten Bereich der öffentlichen Seite.</p></div>
        </section>
        <section class="editor-section">
          <div class="section-heading"><div><span>ÜBERSICHT</span><h2>Kundenbewertungen moderieren</h2></div><p>${testimonials.length} Einträge</p></div>
          <label for="testimonial-filter">Status filtern</label>
          <select id="testimonial-filter">
            <option value="all" ${activeFilter==='all'?'selected':''}>Alle Status</option>
            <option value="pending" ${activeFilter==='pending'?'selected':''}>Ausstehend</option>
            <option value="approved" ${activeFilter==='approved'?'selected':''}>Freigegeben</option>
            <option value="rejected" ${activeFilter==='rejected'?'selected':''}>Abgelehnt</option>
          </select>
          <div style="margin-top:18px">${rows||'<p class="empty">Keine Kundenbewertungen mit diesem Status vorhanden.</p>'}</div>
        </section>
        <section class="editor-section" id="testimonial-editor">
          <div class="section-heading"><div><span>MODERATION</span><h2 id="testimonial-form-title">${selectedId===null?'Neue Kundenbewertung':'Kundenbewertung bearbeiten'}</h2></div></div>
          <form id="testimonial-form">
            <label for="testimonial-author">Name</label>
            <input id="testimonial-author" maxlength="150" required>
            <label for="testimonial-date">Bewertungsdatum</label>
            <input id="testimonial-date" type="date">
            <label for="testimonial-quote">Text</label>
            <textarea id="testimonial-quote" rows="5" required></textarea>
            <label for="testimonial-status">Status</label>
            <select id="testimonial-status">
              <option value="pending">Ausstehend</option>
              <option value="approved">Freigegeben</option>
              <option value="rejected">Abgelehnt</option>
            </select>
            <label for="testimonial-order">Sortierreihenfolge</label>
            <input id="testimonial-order" type="number" value="0" step="1">
            <div class="save-bar">
              <span id="testimonial-message">Neue Einträge bleiben standardmäßig ausstehend.</span>
              <button class="save-button" type="submit">Speichern</button>
              <button class="text-button" type="button" id="testimonial-reset">Neuer Eintrag</button>
            </div>
          </form>
        </section>
        <div style="text-align:right;margin-top:20px"><button type="button" class="text-button" id="testimonial-logout">Abmelden</button></div>`;

      shell(content,'Kundenstimmen','Seiteninhalte bearbeiten und echte Kundenbewertungen verwalten.');

      document.querySelector('#testimonial-page-form').addEventListener('submit',savePage);
      document.querySelector('#testimonial-filter').addEventListener('change',async event=>{
        activeFilter=event.target.value;
        await load();
      });
      document.querySelector('#testimonial-form').addEventListener('submit',saveTestimonial);
      document.querySelector('#testimonial-reset').addEventListener('click',resetForm);

      document.querySelectorAll('[data-edit]').forEach(button=>{
        button.addEventListener('click',()=>{
          const item=testimonials.find(entry=>Number(entry.id)===Number(button.dataset.edit));
          if(!item)return;
          selectedId=item.id;
          document.querySelector('#testimonial-author').value=item.author||'';
          document.querySelector('#testimonial-date').value=item.review_date?String(item.review_date).slice(0,10):'';
          document.querySelector('#testimonial-quote').value=item.quote||'';
          document.querySelector('#testimonial-status').value=item.status||'pending';
          document.querySelector('#testimonial-order').value=item.sort_order??0;
          document.querySelector('#testimonial-form-title').textContent='Kundenbewertung bearbeiten';
          document.querySelector('#testimonial-editor').scrollIntoView({behavior:'smooth'});
        });
      });

      document.querySelectorAll('[data-status]').forEach(button=>{
        button.addEventListener('click',async()=>{
          try{
            await request('/admin/testimonials/'+encodeURIComponent(button.dataset.id),{
              method:'PUT',body:JSON.stringify({status:button.dataset.status})
            });
            await load();
          }catch(error){alert(error.message);}
        });
      });

      document.querySelectorAll('[data-delete]').forEach(button=>{
        button.addEventListener('click',async()=>{
          const item=testimonials.find(entry=>Number(entry.id)===Number(button.dataset.delete));
          if(!item||!confirm(`Kundenbewertung von „${item.author}“ wirklich löschen?`))return;
          try{
            await request('/admin/testimonials/'+encodeURIComponent(item.id),{method:'DELETE'});
            if(Number(selectedId)===Number(item.id))selectedId=null;
            await load();
          }catch(error){alert(error.message);}
        });
      });

      document.querySelector('#testimonial-logout').addEventListener('click',async()=>{
        try{await request('/auth/logout',{method:'POST'});}catch{}
        localStorage.removeItem(tokenKey);
        location.replace('index.html');
      });
    }

    async function savePage(event){
      event.preventDefault();
      const form=event.currentTarget;
      const button=form.querySelector('button[type="submit"]');
      const status=document.querySelector('#testimonial-page-message');
      button.disabled=true;
      button.textContent='Wird gespeichert …';
      try{
        const values=Object.fromEntries(new FormData(form));
        const byKey=new Map(pageSections.map(section=>[section.section_key,section]));
        for(let i=0;i<fields.length;i++){
          const [name,label]=fields[i];
          const section=byKey.get(key(name));
          const payload={section_title:label,content:String(values[name]??'').trim(),sort_order:300+i};
          if(section){
            await request(`/admin/pages/sections/${section.id}`,{method:'PUT',body:JSON.stringify(payload)});
          }else{
            const created=await request(`/admin/pages/${pageId}/sections`,{
              method:'POST',body:JSON.stringify({...payload,section_key:key(name)})
            });
            byKey.set(key(name),{id:created.section_id,section_key:key(name)});
          }
        }
        pageSections=[...byKey.values()];
        status.textContent='Alle Seiteninhalte wurden erfolgreich in der Datenbank gespeichert.';
        broadcast();
      }catch(error){
        status.textContent='Speichern fehlgeschlagen: '+error.message;
      }finally{
        button.disabled=false;
        button.textContent='Seiteninhalte speichern';
      }
    }

    function resetForm(){
      selectedId=null;
      const form=document.querySelector('#testimonial-form');
      if(!form)return;
      form.reset();
      document.querySelector('#testimonial-order').value='0';
      document.querySelector('#testimonial-status').value='pending';
      document.querySelector('#testimonial-form-title').textContent='Neue Kundenbewertung';
      document.querySelector('#testimonial-message').textContent='Neue Einträge bleiben standardmäßig ausstehend.';
    }

    async function saveTestimonial(event){
      event.preventDefault();
      const payload={
        author:document.querySelector('#testimonial-author').value.trim(),
        review_date:document.querySelector('#testimonial-date').value||null,
        quote:document.querySelector('#testimonial-quote').value.trim(),
        status:document.querySelector('#testimonial-status').value,
        sort_order:Number(document.querySelector('#testimonial-order').value||0)
      };
      try{
        const path=selectedId===null?'/admin/testimonials':'/admin/testimonials/'+encodeURIComponent(selectedId);
        await request(path,{method:selectedId===null?'POST':'PUT',body:JSON.stringify(payload)});
        selectedId=null;
        await load();
        resetForm();
        document.querySelector('#testimonial-message').textContent='Kundenbewertung erfolgreich gespeichert.';
      }catch(error){
        document.querySelector('#testimonial-message').textContent=error.message;
      }
    }

    async function load(){
      try{
        const query=activeFilter==='all'?'':'&status='+encodeURIComponent(activeFilter);
        const [reviewData,pageData]=await Promise.all([
          request('/admin/testimonials?page=1&limit=100'+query),
          request(`/admin/pages/${pageId}`)
        ]);
        testimonials=reviewData.testimonials||[];
        pageSections=pageData.sections||pageData.page?.sections||[];
        render();
      }catch(error){
        shell(`<p class="empty">${esc(error.message)}</p>`,'Kundenstimmen','Fehler beim Laden der Kundenstimmen.');
      }
    }

    await load();
  }

  async function settings(){
    const api=window.HerzheimAPI?.baseUrl;
    const tokenKey='herzheim_breeds_admin_token';
    const token=localStorage.getItem(tokenKey);
    const local=read();
    const localSettings=local.settings||{};
    const request=async(path,options={})=>{
      const headers={...(options.headers||{}),'Content-Type':'application/json'};
      if(token)headers.Authorization=`Bearer ${token}`;
      const response=await fetch(api+path,{...options,headers});
      const result=await response.json().catch(()=>({}));
      if(!response.ok)throw Error(result.message||'Die Anfrage ist fehlgeschlagen.');
      return result;
    };

    if(!api){
      shell('<div class="empty">API-Konfiguration nicht gefunden.</div>','Website-Einstellungen','Verwaltung der Ankündigungsleiste.');
      return;
    }

    let announcement='';
    let exists=false;

    try{
      const result=await request('/admin/settings');
      const setting=(result.settings||[]).find(item=>item.setting_key==='announcement');
      exists=Boolean(setting);
      announcement=setting?.setting_value??'Ein Hund ist Familienmitglied – wir nehmen uns Zeit für die richtige Entscheidung.';
    }catch(error){
      shell(`<section class="editor-section"><p style="color:#b33">${esc(error.message)}</p><p>Die gespeicherten Einstellungen konnten nicht geladen werden. Bitte versuchen Sie es erneut.</p><button class="save-button" id="settings-retry" type="button">Erneut versuchen</button></section>`,'Website-Einstellungen','Verwaltung der Ankündigungsleiste.');
      document.querySelector('#settings-retry').addEventListener('click',settings);
      return;
    }

    shell(`<form id="settings-form"><section class="editor-section"><div class="section-heading"><div><span>GRUNDEINSTELLUNGEN</span><h2>Website-Einstellungen</h2></div></div><div class="settings-grid"><label>Website-Name<input name="siteName" value="${esc(localSettings.siteName||'Herzheim')}"></label><label>Kontakt-E-Mail<input name="email" type="email" value="${esc(localSettings.email||'kontakt@herzhiem.de')}"></label><label>WhatsApp-Nummer<input name="whatsapp" value="${esc(localSettings.whatsapp||'4915786971847')}"></label><label class="wide">Ankündigungsleiste – nur Startseite<textarea name="announcement" rows="3">${esc(announcement)}</textarea></label></div></section><div class="save-bar"><span id="save-status">Die Ankündigungsleiste erscheint ausschließlich auf der Startseite.</span><button class="save-button" type="submit">Einstellungen speichern</button></div></form>`,'Website-Einstellungen','Bearbeiten Sie die Ankündigungsleiste der Startseite und Ihre lokalen Grundeinstellungen.');

    document.querySelector('#settings-form').addEventListener('submit',async event=>{
      event.preventDefault();
      const form=event.currentTarget;
      const button=form.querySelector('button[type="submit"]');
      const status=document.querySelector('#save-status');
      const values=Object.fromEntries(new FormData(form).entries());
      const announcementValue=values.announcement.trim();
      delete values.announcement;

      const data=read();
      data.settings={...(data.settings||{}),...values};
      save(data);
      broadcast();

      button.disabled=true;
      status.textContent='Ankündigung wird gespeichert …';

      try{
        const payload=JSON.stringify({setting_value:announcementValue});
        if(exists){
          await request('/admin/settings/announcement',{method:'PUT',body:payload});
        }else{
          await request('/admin/settings',{method:'POST',body:JSON.stringify({setting_key:'announcement',setting_value:announcementValue})});
          exists=true;
        }
        status.textContent='Ankündigung erfolgreich in der Datenbank gespeichert.';
      }catch(error){
        status.textContent='Fehler beim Speichern der Ankündigung: '+error.message;
      }finally{
        button.disabled=false;
      }
    });
  }

  async function homepageManager(){
    const api=window.HerzheimAPI?.baseUrl;
    const tokenKey='herzheim_breeds_admin_token';
    const pageId=2;
    const key=name=>`index.html:managed:${name}`;
    const groups=[
      ['KOPFZEILE & VERTRAUENSELEMENTE',[
        ['announcement_text','Hinweisleiste – Text','Ein Hund ist Familienmitglied – wir nehmen uns Zeit für die richtige Entscheidung.','textarea'],
        ['announcement_link_text','Hinweisleiste – Linktext','Persönlich beraten lassen','input'],
        ['trust_1','Vertrauenselement 1','Tierwohl zuerst','input'],
        ['trust_2','Vertrauenselement 2','Offene Kommunikation','input'],
        ['trust_3','Vertrauenselement 3','Passende Familien','input'],
        ['trust_4','Vertrauenselement 4','Begleitung mit Herz','input']
      ]],
      ['HERO-BEREICH',[
        ['hero_title','Hauptüberschrift','Herzheim – Wo Herzen ein Zuhause finden.','input'],
        ['hero_subtitle','Unterüberschrift','Ein neuer Freund. Ein neues Familienmitglied. Eine Liebe fürs Leben.','input'],
        ['hero_text_1','Einleitung – Absatz 1','Manche Begegnungen verändern unser Leben für immer. Ein liebevoller Blick, eine kleine Pfote und das wunderbare Gefühl, endlich den richtigen Begleiter gefunden zu haben.','textarea'],
        ['hero_text_2','Einleitung – Absatz 2','Bei Herzheim möchten wir Menschen und Hunde zusammenbringen, die zueinander passen. Denn ein Hund ist weit mehr als ein Haustier – er ist ein treuer Freund, ein Familienmitglied und ein Begleiter für viele unvergessliche Momente.','textarea'],
        ['hero_emphasis','Hervorgehobener Text','Entdecken Sie Ihren zukünftigen Wegbegleiter.','input']
      ]],
      ['WILLKOMMEN BEI HERZHEIM',[
        ['welcome_title','Überschrift','Herzlich willkommen bei Herzheim','input'],
        ['welcome_p1','Absatz 1','Wir sind in Deutschland ansässig und teilen eine besondere Leidenschaft für Hunde und die einzigartige Verbindung zwischen Mensch und Tier.','textarea'],
        ['welcome_p2','Absatz 2','Unser Ziel ist es, zukünftige Hundehalter auf dem Weg zu ihrem neuen Familienmitglied persönlich und verantwortungsvoll zu begleiten.','textarea'],
        ['welcome_p3','Absatz 3','Dabei stehen das Wohl der Hunde, ein liebevoller Umgang, Transparenz und die individuellen Bedürfnisse jeder Familie im Mittelpunkt.','textarea'],
        ['welcome_p4','Absatz 4','Ob Sie bereits Erfahrung mit Hunden haben oder zum ersten Mal einem Hund ein Zuhause schenken möchten – wir möchten Ihnen dabei helfen, eine bewusste und langfristig richtige Entscheidung zu treffen.','textarea']
      ]],
      ['UNSERE WERTE',[
        ['values_title','Überschrift','Was uns wichtig ist','input'],
        ['value_1_title','Wert 1 – Überschrift','Tierwohl an erster Stelle','input'],
        ['value_1_text','Wert 1 – Beschreibung','Die Gesundheit, das Wohlbefinden und die individuellen Bedürfnisse jedes Hundes stehen im Mittelpunkt einer verantwortungsvollen Vermittlung.','textarea'],
        ['value_2_title','Wert 2 – Überschrift','Liebe und Verantwortung','input'],
        ['value_2_text','Wert 2 – Beschreibung','Ein Hund verdient nicht einfach irgendein Zuhause, sondern ein Zuhause, in dem er geliebt, verstanden und respektiert wird.','textarea'],
        ['value_3_title','Wert 3 – Überschrift','Transparenz und Vertrauen','input'],
        ['value_3_text','Wert 3 – Beschreibung','Eine offene Kommunikation und nachvollziehbare Informationen über Herkunft, Gesundheitszustand und verfügbare Unterlagen sind die Grundlage für eine vertrauensvolle Entscheidung.','textarea'],
        ['value_4_title','Wert 4 – Überschrift','Persönliche Beratung','input'],
        ['value_4_text','Wert 4 – Beschreibung','Jede Familie ist anders. Deshalb ist es uns wichtig, Ihre Wünsche, Erfahrungen und Lebensumstände kennenzulernen.','textarea'],
        ['value_5_title','Wert 5 – Überschrift','Eine Entscheidung fürs Leben','input'],
        ['value_5_text','Wert 5 – Beschreibung','Die Aufnahme eines Hundes ist eine langfristige Verantwortung. Wir möchten Sie dabei unterstützen, diese Entscheidung mit einem guten Gefühl zu treffen.','textarea']
      ]],
      ['UNSERE HUNDERASSEN',[
        ['breeds_title','Überschrift','Entdecken Sie unsere Hunderassen','input'],
        ['breeds_p1','Einleitung – Absatz 1','Jeder Hund ist einzigartig. Jede Rasse bringt ihren eigenen Charakter, besondere Eigenschaften und individuelle Bedürfnisse mit.','textarea'],
        ['breeds_p2','Einleitung – Absatz 2','Vom kleinen, anhänglichen Familienbegleiter bis zum sportlichen und aktiven Vierbeiner – entdecken Sie unterschiedliche Hunderassen und erfahren Sie, welcher Hund am besten zu Ihrem Leben passen könnte.','textarea'],
        ['breeds_p3','Einleitung – Absatz 3','Lernen Sie die verschiedenen Rassen, ihre Persönlichkeiten, Bedürfnisse und Besonderheiten kennen.','textarea']
      ]],
      ['DER WEG ZUM NEUEN FAMILIENMITGLIED',[
        ['process_title','Überschrift','Ihr Weg zum neuen Familienmitglied','input'],
        ['process_intro','Einleitung','Wir begleiten Sie persönlich und verantwortungsvoll – vom ersten Interesse bis zum Einzug Ihres neuen Familienmitglieds.','textarea'],
        ['step_1_title','Schritt 1 – Überschrift','Entdecken','input'],
        ['step_1_text','Schritt 1 – Beschreibung','Lernen Sie unsere Hunderassen kennen und informieren Sie sich über aktuell verfügbare Welpen.','textarea'],
        ['step_2_title','Schritt 2 – Überschrift','Kontakt aufnehmen','input'],
        ['step_2_text','Schritt 2 – Beschreibung','Erzählen Sie uns etwas über sich, Ihre Familie, Ihre Erfahrungen mit Hunden und Ihre Vorstellungen von Ihrem zukünftigen Begleiter.','textarea'],
        ['step_3_title','Schritt 3 – Überschrift','Kennenlernen','input'],
        ['step_3_text','Schritt 3 – Beschreibung','Erhalten Sie individuelle Informationen, aktuelle Bilder und Videos des Hundes. Klären Sie offene Fragen und vereinbaren Sie nach Möglichkeit ein persönliches Kennenlernen.','textarea'],
        ['step_4_title','Schritt 4 – Überschrift','Gemeinsam entscheiden','input'],
        ['step_4_text','Schritt 4 – Beschreibung','Wenn alles passt, besprechen wir mit Ihnen die Vertragsbedingungen, die erforderlichen Unterlagen und den weiteren Ablauf.','textarea'],
        ['step_5_title','Schritt 5 – Überschrift','Willkommen zu Hause','input'],
        ['step_5_text','Schritt 5 – Beschreibung','Ein neuer Lebensabschnitt beginnt – voller gemeinsamer Abenteuer, kleiner Glücksmomente und bedingungsloser Freundschaft.','textarea']
      ]],
      ['MEHR ALS NUR EIN HUND',[
        ['more_title','Überschrift','Mehr als nur ein Hund','input'],
        ['more_p1','Absatz 1','Ein Hund bringt Leben in unser Zuhause, Freude in unseren Alltag und Wärme in unsere Herzen.','textarea'],
        ['more_p2','Absatz 2','Er begleitet uns an guten und schwierigen Tagen, schenkt uns Vertrauen und erinnert uns daran, wie wertvoll die kleinen Dinge im Leben sind.','textarea'],
        ['more_p3','Absatz 3','Bei Herzheim glauben wir, dass die schönsten Geschichten oft mit vier kleinen Pfoten beginnen.','textarea'],
        ['more_p4','Absatz 4','Denn wahre Freundschaft kennt keine Worte.','textarea']
      ]],
      ['HÄUFIG GESTELLTE FRAGEN',[
        ['home_faq_title','Überschrift','Häufig gestellte Fragen','input'],
        ['home_faq_intro','Einleitung','Hier finden Sie Antworten auf wichtige Fragen rund um Herzheim und den Weg zu Ihrem neuen Familienmitglied.','textarea'],
        ['home_faq_q1','Frage 1','Welche Hunderassen kann ich bei Herzheim entdecken?','input'],
        ['home_faq_a1','Antwort 1','Auf unserer Website finden Sie Informationen zu verschiedenen kleinen, mittelgroßen und großen Hunderassen. Die aktuelle Verfügbarkeit einzelner Welpen erfahren Sie auf den jeweiligen Seiten oder auf persönliche Anfrage.','textarea'],
        ['home_faq_q2','Frage 2','Kann ich einen Welpen vor meiner Entscheidung kennenlernen?','input'],
        ['home_faq_a2','Antwort 2','Ein persönliches Kennenlernen ist ein wichtiger Bestandteil einer verantwortungsvollen Entscheidung. Kontaktieren Sie uns, um die Möglichkeiten und den Ablauf zu besprechen.','textarea'],
        ['home_faq_q3','Frage 3','Welche Unterlagen erhalte ich?','input'],
        ['home_faq_a3','Antwort 3','Die verfügbaren Gesundheitsnachweise, Impfunterlagen, Herkunftsnachweise und weiteren Dokumente werden Ihnen für den jeweiligen Hund vor einer verbindlichen Entscheidung erläutert.','textarea'],
        ['home_faq_q4','Frage 4','Kann ich einen Welpen reservieren?','input'],
        ['home_faq_a4','Antwort 4','Die Möglichkeiten einer Reservierung sowie sämtliche Vertrags- und Zahlungsbedingungen werden vorab transparent mit Ihnen besprochen.','textarea'],
        ['home_faq_q5','Frage 5','Was passiert, wenn ich noch keine Erfahrung mit Hunden habe?','input'],
        ['home_faq_a5','Antwort 5','Auch als zukünftiger Ersthundebesitzer können Sie sich gerne an uns wenden. Wir helfen Ihnen dabei, die Bedürfnisse verschiedener Hunderassen besser zu verstehen und eine passende Entscheidung zu treffen.','textarea'],
        ['home_faq_q6','Frage 6','Wo befindet sich Herzheim?','input'],
        ['home_faq_a6','Antwort 6','Herzheim ist in Deutschland ansässig. Weitere Informationen zum jeweiligen Hund und zu den Möglichkeiten eines persönlichen Kennenlernens erhalten Sie auf Anfrage.','textarea']
      ]],
      ['ABSCHLIESSENDE EINLADUNG',[
        ['closing_title','Überschrift','Vielleicht wartet Ihr neuer bester Freund schon auf Sie.','input'],
        ['closing_p1','Absatz 1','Jede besondere Freundschaft beginnt mit einer ersten Begegnung.','textarea'],
        ['closing_p2','Absatz 2','Entdecken Sie die Vielfalt unserer Hunderassen, lernen Sie Ihren möglichen zukünftigen Begleiter kennen und beginnen Sie ein neues Kapitel voller Liebe, Vertrauen und gemeinsamer Erinnerungen.','textarea'],
        ['closing_signature','Herzheim-Signatur','Herzheim – Wo Herzen ein Zuhause finden.','input']
      ]]
    ];
    const fields=groups.flatMap(group=>group[1]);

    const request=async(path,options={})=>{
      const headers={...(options.headers||{})};
      if(!(options.body instanceof FormData))headers['Content-Type']='application/json';
      const token=localStorage.getItem(tokenKey);
      if(token)headers.Authorization=`Bearer ${token}`;
      const response=await fetch(api+path,{...options,headers});
      const data=await response.json().catch(()=>({}));
      if(response.status===401)localStorage.removeItem(tokenKey);
      if(!response.ok)throw Error(data.message||'Die Anfrage ist fehlgeschlagen.');
      return data;
    };

    if(!api){
      shell('<div class="empty">API-Konfiguration nicht gefunden.</div>','Startseite','Homepage-Verwaltung');
      return;
    }

    async function load(){
      try{
        const [pageData,slideData]=await Promise.all([
          request(`/admin/pages/${pageId}`),
          request('/admin/hero-slides?page=1&limit=100')
        ]);
        render(pageData.sections||pageData.page?.sections||[],slideData.slides||[]);
      }catch(error){
        if(!localStorage.getItem(tokenKey)){
          location.replace('index.html?returnTo=home.html');
          return;
        }
        shell(`<section class="editor-section"><p role="alert" style="color:#b33">${esc(error.message)}</p><button class="save-button" id="home-retry">Erneut versuchen</button></section>`,'Startseite','Homepage-Verwaltung');
        document.querySelector('#home-retry').addEventListener('click',load);
      }
    }

    function render(sections,slides){
      const byKey=new Map(sections.map(section=>[section.section_key,section]));
      const legacyTestimonialPlaceholder=sections.find(section=>
        Number(section.id)===22 && section.section_key==='index.html:p:19'
      );
      const legacyPlaceholderPanel=legacyTestimonialPlaceholder
        ? `<section class="editor-section"><div class="section-heading"><div><span>ALTINHALT</span><h2>Alter Kundenstimmen-Platzhalter</h2></div><p>Nur dieser Eintrag</p></div><p>Dieser veraltete Platzhalter befindet sich noch in der Startseiten-Datenbank.</p><button type="button" class="text-button" id="delete-legacy-testimonial">Platzhalter aus der Datenbank löschen</button><p id="legacy-testimonial-message" role="status"></p></section>`
        : '';
      const cards=groups.map(([heading,items])=>{
        const controls=items.map(([name,label,defaultValue,type])=>{
          const section=byKey.get(key(name));
          const value=section?.content??defaultValue;
          const control=type==='textarea'
            ? `<textarea name="${name}" rows="3" style="display:block;width:100%;padding:10px;margin-top:7px">${esc(value)}</textarea>`
            : `<input name="${name}" value="${esc(value)}" style="display:block;width:100%;padding:10px;margin-top:7px">`;
          return `<label class="content-field">${label}${control}</label>`;
        }).join('');
        return `<section class="editor-section"><div class="section-heading"><div><span>STARTSEITEN-INHALT</span><h2>${heading}</h2></div><p>${items.length} Felder</p></div><div class="content-list">${controls}</div></section>`;
      }).join('');

      const slideRows=slides.map(slide=>`<tr><td style="padding:9px">${esc(slide.title||slide.alt_text||'Bild ohne Titel')}</td><td style="padding:9px">${esc(slide.status||'')}</td><td style="padding:9px"><button type="button" class="text-button" data-slide-delete="${Number(slide.id)}">Löschen</button></td></tr>`).join('');

      const content=`<section class="editor-intro"><span>♥</span><div><strong>Startseite – Datenbankverwaltung</strong><p>Bearbeiten Sie die Texte der Startseite. Änderungen werden zentral in der bestehenden Datenbank gespeichert.</p></div><button class="preview-link" id="home-logout" type="button">Abmelden</button></section>
        <form id="home-sections">${cards}
          <section class="editor-section"><p id="section-message" role="status"></p><div class="save-bar"><span>${fields.length} bearbeitbare Textfelder in ${groups.length} Bereichen</span><button class="save-button" type="submit">Alle Startseiten-Inhalte speichern</button></div></section>
        </form>
        ${legacyPlaceholderPanel}
        <section class="editor-section"><div class="section-heading"><div><span>BILDER</span><h2>Hero-Slider</h2></div><p>${slides.length} Einträge</p></div><div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;text-align:left"><thead><tr><th style="padding:9px">Titel / Alternativtext</th><th style="padding:9px">Status</th><th style="padding:9px">Aktion</th></tr></thead><tbody>${slideRows||'<tr><td colspan="3" class="empty">Noch keine Hero-Bilder gespeichert.</td></tr>'}</tbody></table></div></section>
        <form id="home-add-slide"><section class="editor-section"><div class="section-heading"><div><span>NEUES BILD</span><h2>Hero-Bild hinzufügen</h2></div></div><div class="content-list"><label class="content-field">Bild vom Computer auswählen<input name="image_file" type="file" accept="image/jpeg,image/png,image/webp" required style="display:block;width:100%;padding:10px;margin-top:7px"></label><div id="hero-image-preview" style="margin:12px 0"></div><label class="content-field">Alternativtext<input name="alt_text" required style="display:block;width:100%;padding:10px;margin-top:7px"></label><label class="content-field">Titel<input name="title" style="display:block;width:100%;padding:10px;margin-top:7px"></label><label class="content-field">Beschreibung<textarea name="description" rows="3" style="display:block;width:100%;padding:10px;margin-top:7px"></textarea></label><label class="content-field">Button-Text<input name="button_text" style="display:block;width:100%;padding:10px;margin-top:7px"></label><label class="content-field">Button-Link<input name="button_link" style="display:block;width:100%;padding:10px;margin-top:7px"></label><label class="content-field">Sortierreihenfolge<input name="sort_order" type="number" value="${slides.length}" required style="display:block;width:100%;padding:10px;margin-top:7px"></label><label class="content-field">Status<select name="status" style="display:block;width:100%;padding:10px;margin-top:7px"><option value="active">Aktiv</option><option value="inactive">Inaktiv</option></select></label></div><p id="slide-message" role="status"></p><button class="save-button" type="submit">Hero-Bild speichern</button></section></form>`;

      shell(content,'Startseite','Homepage-Inhalte und Hero-Slider direkt in der Datenbank verwalten.');

      document.querySelector('#home-logout').addEventListener('click',()=>{
        localStorage.removeItem(tokenKey);
        location.replace('index.html');
      });

      const deleteLegacyTestimonial=document.querySelector('#delete-legacy-testimonial');
      if(deleteLegacyTestimonial){
        deleteLegacyTestimonial.addEventListener('click',async()=>{
          if(!confirm('Nur den alten Kundenstimmen-Platzhalter (Datenbank-ID 22) endgültig löschen?'))return;
          deleteLegacyTestimonial.disabled=true;
          const status=document.querySelector('#legacy-testimonial-message');
          status.textContent='Platzhalter wird gelöscht …';
          try{
            await request(`/admin/pages/sections/${legacyTestimonialPlaceholder.id}`,{method:'DELETE'});
            status.textContent='Der alte Kundenstimmen-Platzhalter wurde gelöscht.';
            await load();
          }catch(error){
            status.textContent='Löschen fehlgeschlagen: '+error.message;
            deleteLegacyTestimonial.disabled=false;
          }
        });
      }

      document.querySelector('#home-add-slide [name="image_file"]').addEventListener('change',event=>{
        const file=event.currentTarget.files[0];
        const preview=document.querySelector('#hero-image-preview');
        if(!file){preview.innerHTML='';return;}
        const imageUrl=URL.createObjectURL(file);
        preview.innerHTML=`<img src="${imageUrl}" alt="Bildvorschau" style="display:block;max-width:100%;max-height:240px;border-radius:8px;object-fit:contain">`;
      });

      document.querySelector('#home-sections').addEventListener('submit',async event=>{
        event.preventDefault();
        const form=event.currentTarget;
        const button=form.querySelector('button[type="submit"]');
        const status=document.querySelector('#section-message');
        button.disabled=true;
        button.textContent='Wird gespeichert …';
        try{
          const values=Object.fromEntries(new FormData(form));
          for(let i=0;i<fields.length;i++){
            const [name,label]=fields[i];
            const section=byKey.get(key(name));
            const payload={
              section_title:label,
              content:String(values[name]??'').trim(),
              sort_order:200+i
            };
            if(section){
              await request(`/admin/pages/sections/${section.id}`,{
                method:'PUT',
                body:JSON.stringify(payload)
              });
            }else{
              const created=await request(`/admin/pages/${pageId}/sections`,{
                method:'POST',
                body:JSON.stringify({...payload,section_key:key(name)})
              });
              byKey.set(key(name),{id:created.section_id,section_key:key(name)});
            }
          }
          status.textContent='Alle Startseiten-Inhalte wurden erfolgreich in der Datenbank gespeichert.';
          broadcast();
        }catch(error){
          status.textContent='Speichern fehlgeschlagen: '+error.message;
        }finally{
          button.disabled=false;
          button.textContent='Alle Startseiten-Inhalte speichern';
        }
      });

      document.querySelector('#home-add-slide').addEventListener('submit',async event=>{
        event.preventDefault();
        const form=event.currentTarget,status=document.querySelector('#slide-message');
        const button=form.querySelector('button[type="submit"]');
        button.disabled=true;
        try{
          const values=Object.fromEntries(new FormData(form));
          const imageFile=values.image_file;
          delete values.image_file;
          if(!imageFile || !imageFile.size)throw Error('Bitte wählen Sie zuerst ein Bild aus.');
          const uploadForm=new FormData();
          uploadForm.append('image',imageFile);
          uploadForm.append('alt_text',values.alt_text||values.title||'Hero-Bild');
          const uploaded=await request('/admin/media/upload',{method:'POST',body:uploadForm});
          values.media_id=uploaded.media.id;
          values.image_url=uploaded.media.file_path;
          await request('/admin/hero-slides',{method:'POST',body:JSON.stringify({...values,sort_order:Number(values.sort_order)})});
          await load();
        }catch(error){
          status.textContent=error.message;
        }finally{
          button.disabled=false;
        }
      });

      document.querySelectorAll('[data-slide-delete]').forEach(button=>button.addEventListener('click',async()=>{
        if(!confirm('Dieses Hero-Bild wirklich löschen?'))return;
        try{
          await request(`/admin/hero-slides/${button.dataset.slideDelete}`,{method:'DELETE'});
          await load();
        }catch(error){
          alert(error.message);
        }
      }));
    }

    await load();
  }

  async function contactManager(){
    const api=window.HerzheimAPI?.baseUrl;
    const tokenKey='herzheim_breeds_admin_token';
    const pageId=6;
    const fields=[
      ['hero_eyebrow','Kleine Überschrift oben','Kontaktieren Sie uns','input'],
      ['hero_title','Hauptüberschrift','Jede schöne Geschichte beginnt mit einem Gespräch','input'],
      ['intro_1','Einleitung – Absatz 1','Sie haben bereits Ihre Lieblingsrasse entdeckt oder sind noch auf der Suche nach dem passenden vierbeinigen Begleiter?','textarea'],
      ['intro_2','Einleitung – Absatz 2','Vielleicht haben Sie Fragen zur aktuellen Verfügbarkeit, zur Gesundheit, zur Reservierung oder zur Abholung Ihres zukünftigen Welpen.','textarea'],
      ['intro_3','Einleitung – Absatz 3','Ganz gleich, welche Fragen Sie beschäftigen – wir freuen uns darauf, von Ihnen zu hören und Sie auf diesem besonderen Weg persönlich zu begleiten.','textarea'],
      ['contact_heading','Kleine Überschrift Kontaktdaten','So erreichen Sie uns','input'],
      ['contact_card_title','Überschrift Kontaktkarte','Wir sind gerne für Sie da','input'],
      ['email','E-Mail-Adresse','kontakt@herzhiem.de','input'],
      ['phone','Telefonnummer','[Telefonnummer einfügen]','input'],
      ['location','Standort','Deutschland','input'],
      ['whatsapp_heading','WhatsApp-Überschrift','Lieber direkt über WhatsApp?','input'],
      ['whatsapp_text','WhatsApp-Beschreibung','Sie können uns auch bequem über WhatsApp kontaktieren. Wir freuen uns auf Ihre Nachricht und beantworten gerne Ihre Fragen.','textarea'],
      ['whatsapp_button','WhatsApp-Schaltfläche','Über WhatsApp kontaktieren','input'],
      ['whatsapp_url','WhatsApp-Link (z. B. https://wa.me/491701234567)','https://wa.me/4915786971847','input'],
      ['form_eyebrow','Kontaktformular – kleine Überschrift','Schreiben Sie uns','input'],
      ['form_heading','Kontaktformular – Überschrift','Wir freuen uns auf Ihre Nachricht','input'],
      ['form_intro','Kontaktformular – Beschreibung','Teilen Sie uns Ihre Wünsche, Fragen und Vorstellungen mit. Wir werden uns so bald wie möglich persönlich bei Ihnen melden.','textarea'],
      ['closing_heading','Abschluss – Überschrift','Wir freuen uns darauf, Sie kennenzulernen','input'],
      ['closing_text_1','Abschluss – Absatz 1','Manchmal beginnt eine lebenslange Freundschaft mit einer einfachen Nachricht.','textarea'],
      ['closing_text_2','Abschluss – Absatz 2','Vielleicht ist Ihre Nachricht der erste Schritt zu vielen wunderschönen gemeinsamen Erinnerungen.','textarea'],
      ['closing_signature','Abschluss – Herzheim-Signatur','Herzheim – Wo Herzen ein Zuhause finden.','input']
    ];
    const key=name=>`contact.html:managed:${name}`;
    const request=async(path,options={})=>{
      const headers={...(options.headers||{})};
      if(!(options.body instanceof FormData))headers['Content-Type']='application/json';
      const token=localStorage.getItem(tokenKey);
      if(token)headers.Authorization=`Bearer ${token}`;
      const response=await fetch(api+path,{...options,headers});
      const data=await response.json().catch(()=>({}));
      if(response.status===401)localStorage.removeItem(tokenKey);
      if(!response.ok)throw Error(data.message||'Die Anfrage ist fehlgeschlagen.');
      return data;
    };

    if(!api){
      shell('<div class="empty">API-Konfiguration nicht gefunden.</div>','Kontakt','Kontaktseite in der Datenbank verwalten.');
      return;
    }

    function login(message=''){
      shell(`<section class="editor-section" style="max-width:520px">
        <div class="section-heading"><div><span>ADMINISTRATOR</span><h2>Anmelden</h2></div></div>
        <p>Bitte melden Sie sich an, um die Kontaktseite zu bearbeiten.</p>
        <form id="contact-login" class="content-list">
          <label>Benutzername oder E-Mail<input name="identifier" required autocomplete="username" style="display:block;width:100%;padding:12px;border:1px solid var(--line);border-radius:6px;margin-top:6px"></label>
          <label>Passwort<input name="password" type="password" required autocomplete="current-password" style="display:block;width:100%;padding:12px;border:1px solid var(--line);border-radius:6px;margin-top:6px"></label>
          <p id="contact-login-error" role="alert" style="color:#b33">${esc(message)}</p>
          <button class="save-button" type="submit">Anmelden</button>
        </form>
      </section>`,'Kontakt','Kontaktseite in der Datenbank verwalten.');
      document.querySelector('#contact-login').addEventListener('submit',async event=>{
        event.preventDefault();
        const form=event.currentTarget,button=form.querySelector('button');
        button.disabled=true;button.textContent='Anmeldung läuft …';
        try{
          const result=await request('/auth/login',{method:'POST',body:JSON.stringify(Object.fromEntries(new FormData(form)))});
          if(!result.token)throw Error('Kein Anmeldetoken erhalten.');
          localStorage.setItem(tokenKey,result.token);
          await load();
        }catch(error){
          document.querySelector('#contact-login-error').textContent=error.message;
          button.disabled=false;button.textContent='Anmelden';
        }
      });
    }

    async function load(){
      try{
        const result=await request(`/admin/pages/${pageId}`);
        const sections=result.sections||result.page?.sections||[];
        render(sections);
      }catch(error){
        if(!localStorage.getItem(tokenKey)){location.replace('index.html?returnTo=contact.html');return;}
        shell(`<section class="editor-section"><p role="alert" style="color:#b33">${esc(error.message)}</p><button class="save-button" id="contact-retry">Erneut versuchen</button></section>`,'Kontakt','Kontaktseite in der Datenbank verwalten.');
        document.querySelector('#contact-retry').addEventListener('click',load);
      }
    }

    function render(sections){
      const byKey=new Map(sections.map(section=>[section.section_key,section]));
      const cards=fields.map(([name,label,defaultValue,type])=>{
        const section=byKey.get(key(name));
        const value=section?.content??defaultValue;
        const control=type==='textarea'
          ? `<textarea name="${name}" rows="3" style="display:block;width:100%;padding:10px;margin-top:7px">${esc(value)}</textarea>`
          : `<input name="${name}" value="${esc(value)}" style="display:block;width:100%;padding:10px;margin-top:7px">`;
        return `<label class="content-field">${label}${control}</label>`;
      }).join('');
      const content=`<section class="editor-intro"><span>✉</span><div><strong>Kontaktseite – Datenbankverwaltung</strong><p>Änderungen werden zentral gespeichert und anschließend auf der öffentlichen Kontaktseite angezeigt.</p></div><button class="preview-link" id="contact-logout" type="button">Abmelden</button></section>
        <form id="contact-sections">
          <section class="editor-section"><div class="section-heading"><div><span>KONTAKTINHALTE</span><h2>Texte und Kontaktdaten</h2></div><p>${fields.length} Felder</p></div>
          <div class="content-list">${cards}</div>
          <p id="contact-save-message" role="status"></p>
          <div class="save-bar"><span>In der zentralen Datenbank speichern</span><button class="save-button" type="submit">Änderungen speichern</button></div></section>
        </form>`;
      shell(content,'Kontakt','Kontakttexte, Kontaktdaten und WhatsApp-Verknüpfung bearbeiten.');
      document.querySelector('#contact-logout').addEventListener('click',()=>{
        localStorage.removeItem(tokenKey);
        location.replace('index.html');
      });
      document.querySelector('#contact-sections').addEventListener('submit',async event=>{
        event.preventDefault();
        const form=event.currentTarget,button=form.querySelector('button[type="submit"]');
        const status=document.querySelector('#contact-save-message');
        button.disabled=true;button.textContent='Wird gespeichert …';
        try{
          const values=Object.fromEntries(new FormData(form));
          for(let i=0;i<fields.length;i++){
            const [name,label]=fields[i];
            const section=byKey.get(key(name));
            const payload={
              section_title:label,
              content:String(values[name]??'').trim(),
              sort_order:200+i
            };
            if(section){
              await request(`/admin/pages/sections/${section.id}`,{method:'PUT',body:JSON.stringify(payload)});
            }else{
              const created=await request(`/admin/pages/${pageId}/sections`,{
                method:'POST',
                body:JSON.stringify({...payload,section_key:key(name)})
              });
              byKey.set(key(name),{id:created.section_id,section_key:key(name)});
            }
          }
          status.textContent='Alle Kontaktangaben wurden erfolgreich in der Datenbank gespeichert.';
          broadcast();
        }catch(error){
          status.textContent='Speichern fehlgeschlagen: '+error.message;
        }finally{
          button.disabled=false;button.textContent='Änderungen speichern';
        }
      });
    }

    await load();
  }


  async function processManager(){
    const api=window.HerzheimAPI?.baseUrl;
    const tokenKey='herzheim_breeds_admin_token';
    const groups=[
      ['HERO-BEREICH',[
        ['hero_eyebrow','Kleine Überschrift','Persönlich & transparent','input'],
        ['hero_title','Hauptüberschrift','Unser gemeinsamer Weg zum neuen Zuhause','input'],
        ['hero_intro','Einleitung','Hier können Sie Ihre Einführung für die Seite bearbeiten.','textarea']
      ]],
      ['PERSÖNLICHE ABHOLUNG',[
        ['pickup_heading','Überschrift','Persönliche Abholung','input'],
        ['pickup_intro','Einleitung','Informationen zur persönlichen Abholung Ihres Welpen.','textarea'],
        ['pickup_text','Weitere Informationen','Beschreiben Sie hier den Ablauf der persönlichen Übergabe.','textarea']
      ]],
      ['LIEFERUNG INNERHALB DEUTSCHLANDS',[
        ['delivery_heading','Überschrift','Lieferung innerhalb Deutschlands','input'],
        ['delivery_intro','Einleitung','Informationen zu möglichen Lieferungen innerhalb Deutschlands.','textarea'],
        ['delivery_text','Weitere Informationen','Beschreiben Sie hier Transportmöglichkeiten, Kosten und Terminvereinbarung.','textarea']
      ]],
      ['WOHL DES WELPEN',[
        ['welfare_heading','Überschrift','Das Wohl Ihres Welpen steht im Mittelpunkt','input'],
        ['welfare_intro','Einleitung','Informationen zum Wohlbefinden Ihres Welpen.','textarea'],
        ['welfare_text','Weitere Informationen','Beschreiben Sie hier die Voraussetzungen für eine sichere und angemessene Übergabe.','textarea']
      ]],
      ['VORBEREITUNG AUF DAS NEUE ZUHAUSE',[
        ['prep_heading','Überschrift','Bereiten Sie Ihr Zuhause vor','input'],
        ['checklist_1','Vorbereitungspunkt 1','Ein gemütlicher Schlafplatz','input'],
        ['checklist_2','Vorbereitungspunkt 2','Geeignete Futter- und Wassernäpfe','input'],
        ['checklist_3','Vorbereitungspunkt 3','Altersgerechtes Welpenfutter','input'],
        ['checklist_4','Vorbereitungspunkt 4','Ein passendes Geschirr und eine Leine','input'],
        ['checklist_5','Vorbereitungspunkt 5','Geeignetes Welpenspielzeug','input'],
        ['checklist_6','Vorbereitungspunkt 6','Eine sichere und ruhige Umgebung','input'],
        ['prep_closing','Abschließender Text','Zeit, Geduld und Liebe sind besonders wichtig.','textarea']
      ]],
      ['ABSCHLUSS UND KONTAKTAUFRUF',[
        ['cta_eyebrow','Kleine Überschrift','Der erste Schritt','input'],
        ['cta_heading','Abschlussüberschrift','Bald beginnt Ihre gemeinsame Geschichte','input'],
        ['cta_text','Abschlusstext','Hier können Sie Ihren abschließenden Text bearbeiten.','textarea'],
        ['cta_signature','Herzheim-Signatur','Herzheim – Wo Herzen ein Zuhause finden.','input']
      ]]
    ];
    const fields=groups.flatMap(group=>group[1]);
    const key=name=>`services.html:managed:${name}`;
    const request=async(path,options={})=>{
      const headers={...(options.headers||{})};
      if(!(options.body instanceof FormData))headers['Content-Type']='application/json';
      const token=localStorage.getItem(tokenKey);
      if(token)headers.Authorization=`Bearer ${token}`;
      const response=await fetch(api+path,{...options,headers});
      const data=await response.json().catch(()=>({}));
      if(response.status===401)localStorage.removeItem(tokenKey);
      if(!response.ok)throw Error(data.message||'Die Anfrage ist fehlgeschlagen.');
      return data;
    };

    if(!api){
      shell('<div class="empty">API-Konfiguration nicht gefunden.</div>','Unser Ablauf','Ablaufseite in der Datenbank verwalten.');
      return;
    }

    async function load(){
      if(!localStorage.getItem(tokenKey)){
        location.replace('index.html?returnTo=process.html');
        return;
      }
      try{
        const listing=await request('/admin/pages?search=services&page=1&limit=100');
        const page=(listing.pages||[]).find(item=>String(item.slug||'').toLowerCase()==='services');
        if(!page)throw Error('Die bestehende Seite mit dem Slug „services“ wurde nicht gefunden. Es wurde keine neue Seite angelegt.');
        const result=await request(`/admin/pages/${page.id}`);
        render(page,result.sections||[]);
      }catch(error){
        if(!localStorage.getItem(tokenKey)){
          location.replace('index.html?returnTo=process.html');
          return;
        }
        shell(`<section class="editor-section"><p role="alert" style="color:#b33">${esc(error.message)}</p><button class="save-button" id="process-retry">Erneut versuchen</button></section>`,'Unser Ablauf','Ablaufseite in der Datenbank verwalten.');
        document.querySelector('#process-retry').addEventListener('click',load);
      }
    }

    function render(page,sections){
      const byKey=new Map(sections.map(section=>[section.section_key,section]));
      const cards=groups.map(([heading,items])=>{
        const controls=items.map(([name,label,defaultValue,type])=>{
          const section=byKey.get(key(name));
          const value=section?.content??defaultValue;
          const control=type==='textarea'
            ? `<textarea name="${name}" rows="3" style="display:block;width:100%;padding:10px;margin-top:7px">${esc(value)}</textarea>`
            : `<input name="${name}" value="${esc(value)}" style="display:block;width:100%;padding:10px;margin-top:7px">`;
          return `<label class="content-field">${label}${control}</label>`;
        }).join('');
        return `<section class="editor-section"><div class="section-heading"><div><span>SEITENINHALT</span><h2>${heading}</h2></div><p>${items.length} Felder</p></div><div class="content-list">${controls}</div></section>`;
      }).join('');

      const content=`<section class="editor-intro"><span>→</span><div><strong>Unser Ablauf – Datenbankverwaltung</strong><p>Bearbeiten Sie die Inhalte der bestehenden öffentlichen Seite. Änderungen werden zentral gespeichert.</p></div><button class="preview-link" id="process-logout" type="button">Abmelden</button></section>
        <form id="process-sections">${cards}
          <section class="editor-section"><p id="process-save-message" role="status"></p><div class="save-bar"><span>Seite: ${esc(page.title||'Unser Ablauf')} · ${fields.length} bearbeitbare Felder</span><button class="save-button" type="submit">Änderungen speichern</button></div></section>
        </form>`;
      shell(content,'Unser Ablauf','Texte und Inhalte der Ablaufseite bearbeiten.');

      document.querySelector('#process-logout').addEventListener('click',()=>{
        localStorage.removeItem(tokenKey);
        location.replace('index.html');
      });

      document.querySelector('#process-sections').addEventListener('submit',async event=>{
        event.preventDefault();
        const form=event.currentTarget;
        const button=form.querySelector('button[type="submit"]');
        const status=document.querySelector('#process-save-message');
        button.disabled=true;
        button.textContent='Wird gespeichert …';
        try{
          const values=Object.fromEntries(new FormData(form));
          for(let i=0;i<fields.length;i++){
            const [name,label]=fields[i];
            const section=byKey.get(key(name));
            const payload={
              section_title:label,
              content:String(values[name]??'').trim(),
              sort_order:200+i
            };
            if(section){
              await request(`/admin/pages/sections/${section.id}`,{method:'PUT',body:JSON.stringify(payload)});
            }else{
              const created=await request(`/admin/pages/${page.id}/sections`,{
                method:'POST',
                body:JSON.stringify({...payload,section_key:key(name)})
              });
              byKey.set(key(name),{id:created.section_id,section_key:key(name)});
            }
          }
          status.textContent='Alle Inhalte wurden erfolgreich in der Datenbank gespeichert.';
          broadcast();
        }catch(error){
          status.textContent='Speichern fehlgeschlagen: '+error.message;
        }finally{
          button.disabled=false;
          button.textContent='Änderungen speichern';
        }
      });
    }

    await load();
  }


  async function faqManager(){
    const api=window.HerzheimAPI?.baseUrl;
    const tokenKey='herzheim_breeds_admin_token';
    const fields=[
      ['hero_title','Hauptüberschrift','Häufig gestellte Fragen (FAQ)','input'],
      ['hero_subtitle','Unterüberschrift','Ihre Fragen – unsere Antworten','input'],
      ['hero_intro','Einleitung','Die Entscheidung für einen Welpen ist etwas ganz Besonderes. Dabei entstehen natürlich viele Fragen. Hier finden Sie Antworten auf die wichtigsten Fragen rund um Ihren zukünftigen vierbeinigen Begleiter.','textarea'],
      ['q1','Frage 1','Welche Hunderassen bieten Sie an?','input'],
      ['a1','Antwort 1','Bei Herzheim finden Sie eine vielfältige Auswahl an Hunderassen. Entdecken Sie unsere Rassenseiten und erfahren Sie mehr über die Eigenschaften, Preise und Bedürfnisse Ihrer Wunschrasse.','textarea'],
      ['q2','Frage 2','Wo befindet sich Herzheim?','input'],
      ['a2','Antwort 2','Herzheim hat seinen Sitz in Deutschland. Informationen zum konkreten Standort Ihres gewünschten Welpen und zu persönlichen Besuchsmöglichkeiten erhalten Sie gerne auf Anfrage.','textarea'],
      ['q3','Frage 3','Wie erfahre ich, welche Welpen aktuell verfügbar sind?','input'],
      ['a3','Antwort 3','Senden Sie uns einfach eine unverbindliche Anfrage über die jeweilige Rassenseite. Wir informieren Sie persönlich über die aktuelle Verfügbarkeit.','textarea'],
      ['q4','Frage 4','Kann ich Geschlecht und Farbe meines Welpen auswählen?','input'],
      ['a4','Antwort 4','Gerne können Sie uns Ihre Wünsche bezüglich Geschlecht und Fellfarbe mitteilen. Je nach Verfügbarkeit helfen wir Ihnen dabei, einen passenden Welpen zu finden.','textarea'],
      ['q5','Frage 5','Kann ich aktuelle Fotos und Videos meines Wunschwelpen erhalten?','input'],
      ['a5','Antwort 5','Ja. Sobald ein passender Welpe verfügbar ist, stellen wir Ihnen gerne individuelle Informationen sowie aktuelle Fotos und Videos des jeweiligen Welpen zur Verfügung. Die Gruppenbilder auf unseren Rassenseiten dienen der Vorstellung der jeweiligen Hunderasse und zeigen nicht zwangsläufig Welpen, die aktuell verfügbar sind.','textarea'],
      ['q6','Frage 6','Kann ich meinen Welpen persönlich kennenlernen?','input'],
      ['a6','Antwort 6','Ja. Ein persönliches Kennenlernen ist ein wichtiger Bestandteil einer verantwortungsvollen Entscheidung. Gerne besprechen wir mit Ihnen die Besuchsmöglichkeiten und vereinbaren einen Termin.','textarea'],
      ['q7','Frage 7','Wie viel kostet ein Welpe?','input'],
      ['a7','Antwort 7','Die jeweiligen Preise finden Sie auf unseren Rassenseiten. Über den endgültigen Kaufpreis und mögliche zusätzliche Kosten informieren wir Sie transparent, bevor Sie den Vertrag unterzeichnen.','textarea'],
      ['q8','Frage 8','Sind die Welpen geimpft und entwurmt?','input'],
      ['a8','Antwort 8','Der individuelle Impf- und Entwurmungsstatus hängt vom Alter des jeweiligen Welpen und den tierärztlichen Empfehlungen ab. Die entsprechenden Informationen und Unterlagen können Sie vor Ihrer Kaufentscheidung einsehen.','textarea'],
      ['q9','Frage 9','Sind die Welpen gechippt?','input'],
      ['a9','Antwort 9','Informationen zur Kennzeichnung und zum Mikrochip erhalten Sie individuell für Ihren ausgewählten Welpen. Relevante Nachweise stellen wir Ihnen, sofern vorhanden, zur Einsicht zur Verfügung.','textarea'],
      ['q10','Frage 10','Welche Unterlagen erhalte ich?','input'],
      ['a10','Antwort 10','Vor dem Kauf informieren wir Sie über die Gesundheitsunterlagen, tierärztlichen Bescheinigungen und weitere Dokumente, die für Ihren Wunschwelpen vorliegen. Die vereinbarten Unterlagen und Leistungen werden im Kaufvertrag festgehalten.','textarea'],
      ['q11','Frage 11','Ab welchem Alter darf mein Welpe bei mir einziehen?','input'],
      ['a11','Antwort 11','Welpen sollten grundsätzlich frühestens im Alter von acht Wochen von ihrer Mutter getrennt werden. Abhängig von Entwicklung, Gesundheitszustand und den geltenden Vorschriften kann ein späterer Zeitpunkt erforderlich sein.','textarea'],
      ['q12','Frage 12','Wie kann ich einen Welpen reservieren?','input'],
      ['a12','Antwort 12','Sobald Sie Ihren Wunschwelpen kennengelernt und alle wichtigen Informationen geprüft haben, können wir eine Reservierung besprechen. Die Reservierungsbedingungen, der Kaufpreis und die Zahlungsmodalitäten werden schriftlich festgehalten.','textarea'],
      ['q13','Frage 13','Welche Zahlungsmöglichkeiten gibt es?','input'],
      ['a13','Antwort 13','Die verfügbaren Zahlungsmöglichkeiten teilen wir Ihnen vor Vertragsabschluss mit. Alle Zahlungsbedingungen werden in der schriftlichen Reservierungs- und Kaufvereinbarung festgehalten.','textarea'],
      ['q14','Frage 14','Kann ich meinen Welpen persönlich abholen?','input'],
      ['a14','Antwort 14','Ja. Eine persönliche Abholung ist nach vorheriger Terminvereinbarung möglich.','textarea'],
      ['q15','Frage 15','Ist eine Lieferung innerhalb Deutschlands möglich?','input'],
      ['a15','Antwort 15','Bitte fragen Sie uns nach den verfügbaren Liefermöglichkeiten. Sofern eine tiergerechte Lieferung möglich ist, werden Kosten, Bedingungen und Liefertermin im Voraus gemeinsam vereinbart.','textarea'],
      ['q16','Frage 16','Was passiert, wenn mein Wunschwelpe gerade nicht verfügbar ist?','input'],
      ['a16','Antwort 16','Teilen Sie uns gerne Ihre Wünsche mit. Sobald ein passender Welpe verfügbar ist, können wir Sie auf Wunsch darüber informieren.','textarea'],
      ['q17','Frage 17','Kann ich auch als Hundeanfänger einen Welpen bei Herzheim finden?','input'],
      ['a17','Antwort 17','Natürlich freuen wir uns auch über Ihre Anfrage, wenn Sie bisher noch keinen eigenen Hund hatten. Wichtig ist, dass Sie sich ausreichend über die Bedürfnisse Ihrer Wunschrasse informieren und bereit sind, Ihrem neuen Familienmitglied Zeit, Liebe und Aufmerksamkeit zu schenken.','textarea'],
      ['q18','Frage 18','Kann ich Herzheim auch nach der Übergabe noch kontaktieren?','input'],
      ['a18','Antwort 18','Auch nachdem Ihr Welpe bei Ihnen eingezogen ist, können Sie sich bei Fragen gerne an uns wenden. Schließlich beginnt mit der Ankunft Ihres Welpen ein ganz neuer Lebensabschnitt.','textarea'],
      ['cta_heading','Abschlussüberschrift','Haben Sie noch weitere Fragen?','input'],
      ['cta_text','Abschlusstext','Jede Familie ist einzigartig, und nicht alle Fragen lassen sich auf einer Website beantworten. Zögern Sie nicht, uns persönlich zu kontaktieren. Wir freuen uns darauf, Sie kennenzulernen und Sie auf Ihrem Weg zu einem neuen Familienmitglied zu begleiten.','textarea'],
      ['cta_signature','Herzheim-Signatur','Herzheim – Wo Herzen ein Zuhause finden.','input']
    ];
    const key=name=>`faq.html:managed:${name}`;
    const request=async(path,options={})=>{
      const headers={...(options.headers||{})};
      if(!(options.body instanceof FormData))headers['Content-Type']='application/json';
      const token=localStorage.getItem(tokenKey);
      if(token)headers.Authorization=`Bearer ${token}`;
      const response=await fetch(api+path,{...options,headers});
      const data=await response.json().catch(()=>({}));
      if(response.status===401)localStorage.removeItem(tokenKey);
      if(!response.ok)throw Error(data.message||'Die Anfrage ist fehlgeschlagen.');
      return data;
    };
    if(!api){
      shell('<div class="empty">API-Konfiguration nicht gefunden.</div>','Häufige Fragen','FAQ-Seite in der Datenbank verwalten.');
      return;
    }
    async function load(){
      if(!localStorage.getItem(tokenKey)){
        location.replace('index.html?returnTo=faq.html');
        return;
      }
      try{
        const listing=await request('/admin/pages?search=faq&page=1&limit=100');
        const page=(listing.pages||[]).find(item=>String(item.slug||'').toLowerCase()==='faq');
        if(!page)throw Error('Die FAQ-Seite mit dem Slug „faq“ wurde nicht gefunden.');
        const result=await request(`/admin/pages/${page.id}`);
        render(page,result.sections||[]);
      }catch(error){
        if(!localStorage.getItem(tokenKey)){
          location.replace('index.html?returnTo=faq.html');
          return;
        }
        shell(`<section class="editor-section"><p role="alert" style="color:#b33">${esc(error.message)}</p><button class="save-button" id="faq-retry">Erneut versuchen</button></section>`,'Häufige Fragen','FAQ-Seite in der Datenbank verwalten.');
        document.querySelector('#faq-retry').addEventListener('click',load);
      }
    }
    function render(page,sections){
      const byKey=new Map(sections.map(section=>[section.section_key,section]));
      const controls=fields.map(([name,label,defaultValue,type])=>{
        const section=byKey.get(key(name));
        const value=section?.content??defaultValue;
        const control=type==='textarea'
          ? `<textarea name="${name}" rows="3" style="display:block;width:100%;padding:10px;margin-top:7px">${esc(value)}</textarea>`
          : `<input name="${name}" value="${esc(value)}" style="display:block;width:100%;padding:10px;margin-top:7px">`;
        return `<label class="content-field">${label}${control}</label>`;
      }).join('');
      const content=`<section class="editor-intro"><span>?</span><div><strong>Häufig gestellte Fragen – Datenbankverwaltung</strong><p>Bearbeiten Sie die Einleitung, alle 18 Fragen und Antworten sowie den abschließenden Kontaktbereich.</p></div><button class="preview-link" id="faq-logout" type="button">Abmelden</button></section>
        <form id="faq-sections"><section class="editor-section"><div class="section-heading"><div><span>SEITENINHALT</span><h2>FAQ und Kontaktbereich</h2></div><p>${fields.length} Felder</p></div><div class="content-list">${controls}</div></section>
        <section class="editor-section"><p id="faq-save-message" role="status"></p><div class="save-bar"><span>Seite: ${esc(page.title||'Häufig gestellte Fragen')} · ${fields.length} bearbeitbare Felder</span><button class="save-button" type="submit">Änderungen speichern</button></div></section></form>`;
      shell(content,'Häufig gestellte Fragen','Fragen und Antworten der FAQ-Seite bearbeiten.');
      document.querySelector('#faq-logout').addEventListener('click',()=>{
        localStorage.removeItem(tokenKey);
        location.replace('index.html');
      });
      document.querySelector('#faq-sections').addEventListener('submit',async event=>{
        event.preventDefault();
        const form=event.currentTarget;
        const button=form.querySelector('button[type="submit"]');
        const status=document.querySelector('#faq-save-message');
        button.disabled=true;
        button.textContent='Wird gespeichert …';
        try{
          const values=Object.fromEntries(new FormData(form));
          for(let i=0;i<fields.length;i++){
            const [name,label]=fields[i];
            const section=byKey.get(key(name));
            const payload={section_title:label,content:String(values[name]??'').trim(),sort_order:300+i};
            if(section){
              await request(`/admin/pages/sections/${section.id}`,{method:'PUT',body:JSON.stringify(payload)});
            }else{
              const created=await request(`/admin/pages/${page.id}/sections`,{method:'POST',body:JSON.stringify({...payload,section_key:key(name)})});
              byKey.set(key(name),{id:created.section_id,section_key:key(name)});
            }
          }
          status.textContent='Alle FAQ-Inhalte wurden erfolgreich in der Datenbank gespeichert.';
          broadcast();
        }catch(error){
          status.textContent='Speichern fehlgeschlagen: '+error.message;
        }finally{
          button.disabled=false;
          button.textContent='Änderungen speichern';
        }
      });
    }
    await load();
  }


  async function healthManager(){
    const api=window.HerzheimAPI?.baseUrl;
    const tokenKey='herzheim_breeds_admin_token';
    const groups=[
      ['HERO-BEREICH',[
        ['hero_title','Hauptüberschrift','Gesundheit & Verantwortung','input'],
        ['hero_subtitle','Unterüberschrift','Weil jedes kleine Leben zählt','input'],
        ['hero_intro_1','Einleitung 1','Bei Herzheim glauben wir, dass jeder Welpe einen gesunden Start ins Leben, ein liebevolles Umfeld und eine Familie verdient, die ihn ein Leben lang umsorgt und liebt.','textarea'],
        ['hero_intro_2','Einleitung 2','Einen Welpen in sein Zuhause aufzunehmen, ist ein wunderschönes Erlebnis, das jedoch auch mit Verantwortung verbunden ist. Diese Verantwortung beginnt lange bevor Ihr Welpe bei Ihnen einzieht.','textarea']
      ]],
      ['GESUNDHEIT STEHT AN ERSTER STELLE',[
        ['health_heading','Überschrift','Gesundheit steht an erster Stelle','input'],
        ['health_p1','Absatz 1','Die Gesundheit und das Wohlbefinden eines Welpen sollten immer Vorrang vor Aussehen, Farbe oder Größe haben.','textarea'],
        ['health_p2','Absatz 2','Wir legen großen Wert auf die Bedeutung tierärztlicher Untersuchungen, altersgerechter Impfungen, Entwurmungen und einer nachvollziehbaren Gesundheitsdokumentation.','textarea'],
        ['health_p3','Absatz 3','Bevor Sie Ihren Welpen in Ihrem Zuhause willkommen heißen, sollten Sie die Möglichkeit haben, seine individuellen Gesundheitsunterlagen einzusehen und alle Fragen zu seiner Pflege und Entwicklung zu klären.','textarea']
      ]],
      ['EIN LIEBEVOLLER START INS LEBEN',[
        ['start_heading','Überschrift','Ein liebevoller Start ins Leben','input'],
        ['start_p1','Absatz 1','Die ersten Lebenswochen eines Welpen sind entscheidend für seine weitere Entwicklung.','textarea'],
        ['start_p2','Absatz 2','Liebevoller Kontakt zu Menschen, artgerechte Ernährung, eine saubere Umgebung, ausreichend Ruhe und frühzeitige Sozialisierung schaffen die Grundlage für einen selbstbewussten und glücklichen Begleiter.','textarea'],
        ['start_p3','Absatz 3','Jeder Welpe verdient Geduld, Aufmerksamkeit und Geborgenheit, während er die Welt um sich herum entdeckt.','textarea']
      ]],
      ['VERANTWORTUNGSVOLLE HUNDEZUCHT',[
        ['breeding_heading','Überschrift','Verantwortungsvolle Hundezucht','input'],
        ['breeding_p1','Absatz 1','Wir glauben, dass verantwortungsvolle Hundezucht mit dem Respekt vor der Gesundheit und dem Wohlbefinden der Welpen und ihrer Elterntiere beginnt.','textarea'],
        ['breeding_p2','Absatz 2','Gesundheit, Charakter und Lebensqualität sollten stets wichtiger sein als das äußere Erscheinungsbild. Informationen zur Gesundheit der Elterntiere sowie rassetypische Gesundheitsaspekte gehören zu einer verantwortungsvollen Kaufentscheidung.','textarea']
      ]],
      ['DAS RICHTIGE ZUHAUSE FINDEN',[
        ['home_heading','Überschrift','Das richtige Zuhause finden','input'],
        ['home_p1','Absatz 1','Für uns geht es nicht einfach darum, einen Welpen zu vermitteln. Es geht darum, die richtige Familie für ihn zu finden.','textarea'],
        ['home_p2','Absatz 2','Deshalb interessieren wir uns für Ihren Lebensstil, Ihre Erfahrungen mit Hunden und Ihre persönlichen Vorstellungen.','textarea'],
        ['home_p3','Absatz 3','Wir möchten, dass jede zukünftige Familie die Bedürfnisse ihrer gewählten Hunderasse versteht und sich der Verantwortung bewusst ist, die ein neues Familienmitglied mit sich bringt.','textarea']
      ]],
      ['EHRLICHKEIT UND TRANSPARENZ',[
        ['transparency_heading','Überschrift','Ehrlichkeit und Transparenz','input'],
        ['transparency_p1','Absatz 1','Vertrauen beginnt mit ehrlicher Kommunikation.','textarea'],
        ['transparency_p2','Absatz 2','Wir ermutigen Sie, Fragen zu stellen, sich über Ihren Wunschwelpen zu informieren, relevante Gesundheitsunterlagen einzusehen und einen persönlichen Kennenlerntermin zu vereinbaren.','textarea'],
        ['transparency_p3','Absatz 3','Die Entscheidung für einen Welpen sollte ein freudiges Erlebnis sein, begleitet von Vertrauen, Sicherheit und einem guten Gefühl.','textarea']
      ]],
      ['ABSCHLUSS UND KONTAKTAUFRUF',[
        ['cta_heading','Abschlussüberschrift','Eine Verantwortung fürs Leben','input'],
        ['cta_p1','Abschlusstext 1','Ein Welpe mag nur ein Teil Ihrer Welt sein, doch für diesen Welpen werden Sie seine ganze Welt sein.','textarea'],
        ['cta_p2','Abschlusstext 2','Die Liebe, Fürsorge und Aufmerksamkeit, die Sie ihm schenken, werden sein Leben über viele Jahre hinweg prägen.','textarea'],
        ['cta_p3','Abschlusstext 3','Bei Herzheim glauben wir, dass jede wundervolle Freundschaft einen verantwortungsvollen Anfang verdient.','textarea'],
        ['cta_signature','Herzheim-Signatur','Herzheim – Wo Herzen ein Zuhause finden.','input']
      ]]
    ];
    const fields=groups.flatMap(group=>group[1]);
    const key=name=>`health-responsibility.html:managed:${name}`;
    const request=async(path,options={})=>{
      const headers={...(options.headers||{})};
      if(!(options.body instanceof FormData))headers['Content-Type']='application/json';
      const token=localStorage.getItem(tokenKey);
      if(token)headers.Authorization=`Bearer ${token}`;
      const response=await fetch(api+path,{...options,headers});
      const data=await response.json().catch(()=>({}));
      if(response.status===401)localStorage.removeItem(tokenKey);
      if(!response.ok)throw Error(data.message||'Die Anfrage ist fehlgeschlagen.');
      return data;
    };

    if(!api){
      shell('<div class="empty">API-Konfiguration nicht gefunden.</div>','Gesundheit & Verantwortung','Gesundheit und Verantwortung verwalten.');
      return;
    }

    async function load(){
      if(!localStorage.getItem(tokenKey)){
        location.replace('index.html?returnTo=health.html');
        return;
      }
      try{
        const listing=await request('/admin/pages?search=health-responsibility&page=1&limit=100');
        const page=(listing.pages||[]).find(item=>String(item.slug||'').toLowerCase()==='health-responsibility');
        if(!page){
          shell(`<section class="editor-section">
            <h2>Seite noch nicht in der Datenbank vorhanden</h2>
            <p>Die öffentliche Seite ist bereits im Frontend vorhanden. Klicken Sie erst dann auf die Schaltfläche, wenn Sie den Datenbankeintrag für den Editor anlegen möchten.</p>
            <p id="health-create-status" role="status"></p>
            <button class="save-button" id="health-create-page" type="button">Seite jetzt erstellen</button>
          </section>`,'Gesundheit & Verantwortung','Gesundheit und Verantwortung verwalten.');
          document.querySelector('#health-create-page').addEventListener('click',createPage);
          return;
        }
        const result=await request(`/admin/pages/${page.id}`);
        render(page,result.sections||[]);
      }catch(error){
        if(!localStorage.getItem(tokenKey)){
          location.replace('index.html?returnTo=health.html');
          return;
        }
        shell(`<section class="editor-section"><p role="alert" style="color:#b33">${esc(error.message)}</p><button class="save-button" id="health-retry" type="button">Erneut versuchen</button></section>`,'Gesundheit & Verantwortung','Gesundheit und Verantwortung verwalten.');
        document.querySelector('#health-retry').addEventListener('click',load);
      }
    }

    async function createPage(){
      const button=document.querySelector('#health-create-page');
      const status=document.querySelector('#health-create-status');
      button.disabled=true;
      button.textContent='Seite wird erstellt …';
      try{
        const created=await request('/admin/pages',{
          method:'POST',
          body:JSON.stringify({
            title:'Gesundheit & Verantwortung',
            slug:'health-responsibility',
            meta_description:'Informationen zu Welpengesundheit, verantwortungsvoller Hundezucht und einem liebevollen Start ins neue Zuhause.',
            status:'published',
            sort_order:6
          })
        });
        const page=created.page;
        if(!page?.id)throw Error('Die Seite wurde angelegt, aber die Seiten-ID konnte nicht gelesen werden.');
        const result=await request(`/admin/pages/${page.id}`);
        render(page,result.sections||[]);
      }catch(error){
        status.textContent='Erstellen fehlgeschlagen: '+error.message;
        button.disabled=false;
        button.textContent='Erneut versuchen';
      }
    }

    function render(page,sections){
      const byKey=new Map(sections.map(section=>[section.section_key,section]));
      const cards=groups.map(([heading,items])=>{
        const controls=items.map(([name,label,defaultValue,type])=>{
          const section=byKey.get(key(name));
          const value=section?.content??defaultValue;
          const control=type==='textarea'
            ? `<textarea name="${name}" rows="3" style="display:block;width:100%;padding:10px;margin-top:7px">${esc(value)}</textarea>`
            : `<input name="${name}" value="${esc(value)}" style="display:block;width:100%;padding:10px;margin-top:7px">`;
          return `<label class="content-field">${label}${control}</label>`;
        }).join('');
        return `<section class="editor-section"><div class="section-heading"><div><span>SEITENINHALT</span><h2>${heading}</h2></div><p>${items.length} Felder</p></div><div class="content-list">${controls}</div></section>`;
      }).join('');

      const content=`<section class="editor-intro"><span>✚</span><div><strong>Gesundheit & Verantwortung – Datenbankverwaltung</strong><p>Bearbeiten Sie die Inhalte der öffentlichen Seite. Änderungen werden zentral gespeichert.</p></div><button class="preview-link" id="health-logout" type="button">Abmelden</button></section>
        <form id="health-sections">${cards}
          <section class="editor-section"><p id="health-save-message" role="status"></p><div class="save-bar"><span>Seite: ${esc(page.title||'Gesundheit & Verantwortung')} · ${fields.length} bearbeitbare Felder</span><button class="save-button" type="submit">Änderungen speichern</button></div></section>
        </form>`;
      shell(content,'Gesundheit & Verantwortung','Texte und Inhalte der Gesundheitsseite bearbeiten.');

      document.querySelector('#health-logout').addEventListener('click',()=>{
        localStorage.removeItem(tokenKey);
        location.replace('index.html');
      });

      document.querySelector('#health-sections').addEventListener('submit',async event=>{
        event.preventDefault();
        const form=event.currentTarget;
        const button=form.querySelector('button[type="submit"]');
        const status=document.querySelector('#health-save-message');
        button.disabled=true;
        button.textContent='Wird gespeichert …';
        try{
          const values=Object.fromEntries(new FormData(form));
          for(let i=0;i<fields.length;i++){
            const [name,label]=fields[i];
            const section=byKey.get(key(name));
            const payload={
              section_title:label,
              content:String(values[name]??'').trim(),
              sort_order:200+i
            };
            if(section){
              await request(`/admin/pages/sections/${section.id}`,{method:'PUT',body:JSON.stringify(payload)});
            }else{
              const created=await request(`/admin/pages/${page.id}/sections`,{
                method:'POST',
                body:JSON.stringify({...payload,section_key:key(name)})
              });
              byKey.set(key(name),{id:created.section_id,section_key:key(name)});
            }
          }
          status.textContent='Alle Inhalte wurden erfolgreich in der Datenbank gespeichert.';
          broadcast();
        }catch(error){
          status.textContent='Speichern fehlgeschlagen: '+error.message;
        }finally{
          button.disabled=false;
          button.textContent='Änderungen speichern';
        }
      });
    }

    await load();
  }


  async function collectionDeliveryManager(){
    const api=window.HerzheimAPI?.baseUrl;
    const tokenKey='herzheim_breeds_admin_token';
    const groups=[
      ['DER SCHÖNSTE WEG FÜHRT NACH HAUSE',[
        ['hero_title','Hauptüberschrift','Der schönste Weg führt nach Hause','input'],
        ['hero_intro_1','Einleitung 1','Der Tag, an dem Ihr Welpe bei Ihnen einzieht, ist der Beginn einer ganz besonderen Freundschaft. Ein Moment voller Vorfreude, Glück und unvergesslicher Emotionen.','textarea'],
        ['hero_intro_2','Einleitung 2','Bei Herzheim möchten wir diesen besonderen Moment für Sie und Ihren neuen vierbeinigen Begleiter so angenehm wie möglich gestalten.','textarea']
      ]],
      ['PERSÖNLICHE ABHOLUNG',[
        ['pickup_heading','Überschrift','Persönliche Abholung','input'],
        ['pickup_p1','Absatz 1','Sie möchten Ihren Welpen persönlich abholen?','textarea'],
        ['pickup_p2','Absatz 2','Gerne vereinbaren wir mit Ihnen einen passenden Termin. Bei der persönlichen Übergabe haben Sie die Möglichkeit, offene Fragen zu klären, die vereinbarten Unterlagen entgegenzunehmen und sich über die ersten Tage mit Ihrem neuen Familienmitglied zu informieren.','textarea']
      ]],
      ['LIEFERUNG INNERHALB DEUTSCHLANDS',[
        ['delivery_heading','Überschrift','Lieferung innerhalb Deutschlands','input'],
        ['delivery_p1','Absatz 1','Nicht jede Familie hat die Möglichkeit, eine längere Reise zur Abholung ihres Welpen zu unternehmen.','textarea'],
        ['delivery_p2','Absatz 2','Deshalb können Sie uns gerne auf eine mögliche Lieferung innerhalb Deutschlands ansprechen.','textarea'],
        ['delivery_p3','Absatz 3','Dabei stehen das Wohlbefinden, die Sicherheit und der Komfort Ihres Welpen an erster Stelle. Die Transportmöglichkeiten, Lieferkosten und der Übergabetermin werden vorab mit Ihnen abgestimmt.','textarea']
      ]],
      ['DAS WOHL IHRES WELPEN STEHT IM MITTELPUNKT',[
        ['welfare_heading','Überschrift','Das Wohl Ihres Welpen steht im Mittelpunkt','input'],
        ['welfare_p1','Absatz 1','Eine Reise in ein neues Zuhause ist für einen kleinen Welpen ein großes Erlebnis.','textarea'],
        ['welfare_p2','Absatz 2','Deshalb sind eine geeignete Transportumgebung, ausreichend Ruhe, angemessene Versorgung und ein möglichst stressarmer Transport besonders wichtig.','textarea'],
        ['welfare_p3','Absatz 3','Eine Übergabe erfolgt erst, wenn das Alter, der Gesundheitszustand und die Entwicklung des Welpen dies erlauben.','textarea']
      ]],
      ['BEREITEN SIE IHREM WELPEN EIN LIEBEVOLLES ZUHAUSE VOR',[
        ['preparation_heading','Überschrift','Bereiten Sie Ihrem Welpen ein liebevolles Zuhause vor','input'],
        ['preparation_intro','Einleitung','Damit sich Ihr neues Familienmitglied von Anfang an wohlfühlt, empfehlen wir Ihnen, einige Dinge vorzubereiten:','textarea'],
        ['preparation_item_1','Checklistenpunkt 1','Einen gemütlichen Schlafplatz','input'],
        ['preparation_item_2','Checklistenpunkt 2','Geeignete Futter- und Wassernäpfe','input'],
        ['preparation_item_3','Checklistenpunkt 3','Altersgerechtes Welpenfutter','input'],
        ['preparation_item_4','Checklistenpunkt 4','Ein passendes Geschirr und eine Leine','input'],
        ['preparation_item_5','Checklistenpunkt 5','Geeignetes Welpenspielzeug','input'],
        ['preparation_item_6','Checklistenpunkt 6','Eine sichere und ruhige Umgebung','input'],
        ['preparation_closing','Abschlusstext','Doch das Wichtigste, was Ihr Welpe braucht, sind Ihre Zeit, Ihre Geduld und Ihre Liebe.','textarea']
      ]],
      ['BALD BEGINNT IHRE GEMEINSAME GESCHICHTE',[
        ['closing_heading','Überschrift','Bald beginnt Ihre gemeinsame Geschichte','input'],
        ['closing_p1','Absatz 1','Die schönsten Erinnerungen beginnen manchmal mit vier kleinen Pfoten, die zum ersten Mal Ihr Zuhause betreten.','textarea'],
        ['closing_p2','Absatz 2','Wir freuen uns darauf, Sie auf diesem besonderen Weg zu begleiten.','textarea'],
        ['closing_signature','Herzheim-Signatur','Herzheim – Wo Herzen ein Zuhause finden.','input']
      ]]
    ];
    const fields=groups.flatMap(group=>group[1]);
    const key=name=>`collection-delivery.html:managed:${name}`;
    const request=async(path,options={})=>{
      const headers={...(options.headers||{})};
      if(!(options.body instanceof FormData))headers['Content-Type']='application/json';
      const token=localStorage.getItem(tokenKey);
      if(token)headers.Authorization=`Bearer ${token}`;
      const response=await fetch(api+path,{...options,headers});
      const data=await response.json().catch(()=>({}));
      if(response.status===401)localStorage.removeItem(tokenKey);
      if(!response.ok)throw Error(data.message||'Die Anfrage ist fehlgeschlagen.');
      return data;
    };

    if(!api){
      shell('<div class="empty">API-Konfiguration nicht gefunden.</div>','Abholung & Lieferung','Inhalte der Abholungs- und Lieferseite verwalten.');
      return;
    }

    async function load(){
      if(!localStorage.getItem(tokenKey)){
        location.replace('index.html?returnTo=collection-delivery.html');
        return;
      }
      try{
        const listing=await request('/admin/pages?search=collection-delivery&page=1&limit=100');
        const page=(listing.pages||[]).find(item=>String(item.slug||'').toLowerCase()==='collection-delivery');
        if(!page){
          shell(`<section class="editor-section">
            <h2>Seite noch nicht in der Datenbank vorhanden</h2>
            <p>Die öffentliche Seite ist bereits im Frontend vorhanden. Erstellen Sie jetzt den Datenbankeintrag, um die Inhalte anschließend bearbeiten zu können.</p>
            <p id="collection-create-status" role="status"></p>
            <button class="save-button" id="collection-create-page" type="button">Seite jetzt erstellen</button>
          </section>`,'Abholung & Lieferung','Inhalte der Abholungs- und Lieferseite verwalten.');
          document.querySelector('#collection-create-page').addEventListener('click',createPage);
          return;
        }
        const result=await request(`/admin/pages/${page.id}`);
        render(page,result.sections||[]);
      }catch(error){
        if(!localStorage.getItem(tokenKey)){
          location.replace('index.html?returnTo=collection-delivery.html');
          return;
        }
        shell(`<section class="editor-section"><p role="alert" style="color:#b33">${esc(error.message)}</p><button class="save-button" id="collection-retry" type="button">Erneut versuchen</button></section>`,'Abholung & Lieferung','Inhalte der Abholungs- und Lieferseite verwalten.');
        document.querySelector('#collection-retry').addEventListener('click',load);
      }
    }

    async function createPage(){
      const button=document.querySelector('#collection-create-page');
      const status=document.querySelector('#collection-create-status');
      button.disabled=true;
      button.textContent='Seite wird erstellt …';
      try{
        const created=await request('/admin/pages',{
          method:'POST',
          body:JSON.stringify({
            title:'Abholung & Lieferung',
            slug:'collection-delivery',
            meta_description:'Informationen zur persönlichen Abholung und möglichen Lieferung Ihres Welpen sowie zur Vorbereitung auf den Einzug.',
            status:'published',
            sort_order:7
          })
        });
        const page=created.page;
        if(!page?.id)throw Error('Die Seite wurde angelegt, aber die Seiten-ID konnte nicht gelesen werden.');
        const result=await request(`/admin/pages/${page.id}`);
        render(page,result.sections||[]);
      }catch(error){
        status.textContent='Erstellen fehlgeschlagen: '+error.message;
        button.disabled=false;
        button.textContent='Erneut versuchen';
      }
    }

    function render(page,sections){
      const byKey=new Map(sections.map(section=>[section.section_key,section]));
      const cards=groups.map(([heading,items])=>{
        const controls=items.map(([name,label,defaultValue,type])=>{
          const section=byKey.get(key(name));
          const value=section?.content??defaultValue;
          const control=type==='textarea'
            ? `<textarea name="${name}" rows="3" style="display:block;width:100%;padding:10px;margin-top:7px">${esc(value)}</textarea>`
            : `<input name="${name}" value="${esc(value)}" style="display:block;width:100%;padding:10px;margin-top:7px">`;
          return `<label class="content-field">${label}${control}</label>`;
        }).join('');
        return `<section class="editor-section"><div class="section-heading"><div><span>SEITENINHALT</span><h2>${heading}</h2></div><p>${items.length} Felder</p></div><div class="content-list">${controls}</div></section>`;
      }).join('');

      const content=`<section class="editor-intro"><span>↗</span><div><strong>Abholung & Lieferung – Datenbankverwaltung</strong><p>Bearbeiten Sie die Inhalte der öffentlichen Seite. Änderungen werden zentral gespeichert.</p></div><button class="preview-link" id="collection-logout" type="button">Abmelden</button></section>
        <form id="collection-sections">${cards}
          <section class="editor-section"><p id="collection-save-message" role="status"></p><div class="save-bar"><span>Seite: ${esc(page.title||'Abholung & Lieferung')} · ${fields.length} bearbeitbare Felder</span><button class="save-button" type="submit">Änderungen speichern</button></div></section>
        </form>`;
      shell(content,'Abholung & Lieferung','Texte und Inhalte der Abholungs- und Lieferseite bearbeiten.');

      document.querySelector('#collection-logout').addEventListener('click',()=>{
        localStorage.removeItem(tokenKey);
        location.replace('index.html');
      });

      document.querySelector('#collection-sections').addEventListener('submit',async event=>{
        event.preventDefault();
        const form=event.currentTarget;
        const button=form.querySelector('button[type="submit"]');
        const status=document.querySelector('#collection-save-message');
        button.disabled=true;
        button.textContent='Wird gespeichert …';
        try{
          const values=Object.fromEntries(new FormData(form));
          for(let i=0;i<fields.length;i++){
            const [name,label]=fields[i];
            const section=byKey.get(key(name));
            const payload={
              section_title:label,
              content:String(values[name]??'').trim(),
              sort_order:200+i
            };
            if(section){
              await request(`/admin/pages/sections/${section.id}`,{method:'PUT',body:JSON.stringify(payload)});
            }else{
              const created=await request(`/admin/pages/${page.id}/sections`,{
                method:'POST',
                body:JSON.stringify({...payload,section_key:key(name)})
              });
              byKey.set(key(name),{id:created.section_id,section_key:key(name)});
            }
          }
          status.textContent='Alle Inhalte wurden erfolgreich in der Datenbank gespeichert.';
          broadcast();
        }catch(error){
          status.textContent='Speichern fehlgeschlagen: '+error.message;
        }finally{
          button.disabled=false;
          button.textContent='Änderungen speichern';
        }
      });
    }

    await load();
  }

  async function howItWorksManager(){
    const api=window.HerzheimAPI?.baseUrl;
    const tokenKey='herzheim_breeds_admin_token';
    const groups=[
      ['SO FUNKTIONIERT’S',[
        ['hero_title','Hauptüberschrift','So funktioniert’s','input'],
        ['hero_subtitle','Unterüberschrift','In wenigen Schritten zu Ihrem neuen Familienmitglied','input'],
        ['intro_1','Einleitung 1','Ein Welpe ist nicht einfach nur ein Hund. Er ist ein neuer Freund, ein treuer Begleiter und ein Familienmitglied, mit dem Sie viele wunderschöne Erinnerungen schaffen werden.','textarea'],
        ['intro_2','Einleitung 2','Bei Herzheim möchten wir Sie auf diesem besonderen Weg persönlich begleiten und Ihnen dabei helfen, eine bewusste und glückliche Entscheidung zu treffen.','textarea']
      ]],
      ['1. ENTDECKEN SIE IHRE LIEBLINGSRASSE',[
        ['step1_heading','Überschrift','1. Entdecken Sie Ihre Lieblingsrasse','input'],
        ['step1_p1','Absatz 1','Stöbern Sie durch unsere Hunderassen und entdecken Sie, welcher vierbeinige Begleiter am besten zu Ihnen, Ihrer Familie und Ihrem Lebensstil passt.','textarea']
      ]],
      ['2. TEILEN SIE UNS IHRE WÜNSCHE MIT',[
        ['step2_heading','Überschrift','2. Teilen Sie uns Ihre Wünsche mit','input'],
        ['step2_p1','Absatz 1','Haben Sie bereits eine bestimmte Vorstellung von Ihrem zukünftigen Welpen?','textarea'],
        ['step2_p2','Absatz 2','Teilen Sie uns über unser Anfrageformular Ihre Wünsche bezüglich Geschlecht, Farbe und gegebenenfalls weiterer Eigenschaften mit. Gerne erfahren wir auch etwas über Sie und das zukünftige Zuhause Ihres Welpen.','textarea']
      ]],
      ['3. LERNEN SIE IHREN WUNSCHWELPEN KENNEN',[
        ['step3_heading','Überschrift','3. Lernen Sie Ihren Wunschwelpen kennen','input'],
        ['step3_p1','Absatz 1','Nach Ihrer Anfrage informieren wir Sie persönlich über die aktuelle Verfügbarkeit.','textarea'],
        ['step3_p2','Absatz 2','Sollte ein passender Welpe verfügbar sein, erhalten Sie individuelle Informationen, aktuelle Bilder und Videos. Gerne beantworten wir Ihre Fragen, besprechen die Gesundheitsunterlagen und vereinbaren einen persönlichen Kennenlerntermin.','textarea']
      ]],
      ['4. RESERVIEREN SIE IHREN WELPEN',[
        ['step4_heading','Überschrift','4. Reservieren Sie Ihren Welpen','input'],
        ['step4_p1','Absatz 1','Wenn Sie sich sicher sind, dass der Welpe zu Ihnen und Ihrer Familie passt, besprechen wir gemeinsam die nächsten Schritte.','textarea'],
        ['step4_p2','Absatz 2','Sie erhalten einen schriftlichen Reservierungs- und Kaufvertrag mit allen wichtigen Informationen, dem vereinbarten Kaufpreis sowie den Zahlungs- und Übergabebedingungen.','textarea'],
        ['step4_p3','Absatz 3','Nehmen Sie sich ausreichend Zeit, um alle Informationen und Unterlagen zu prüfen, bevor Sie eine verbindliche Entscheidung treffen.','textarea']
      ]],
      ['5. ABHOLUNG ODER LIEFERUNG',[
        ['step5_heading','Überschrift','5. Abholung oder Lieferung','input'],
        ['step5_p1','Absatz 1','Gemeinsam vereinbaren wir einen passenden Termin für die Übergabe Ihres neuen Familienmitglieds.','textarea'],
        ['step5_p2','Absatz 2','Sie können Ihren Welpen nach Absprache persönlich abholen oder sich über eine mögliche tiergerechte Lieferung informieren. Die jeweiligen Möglichkeiten, Kosten und Bedingungen werden vorab transparent besprochen.','textarea']
      ]],
      ['6. WILLKOMMEN IN IHREM NEUEN ZUHAUSE',[
        ['step6_heading','Überschrift','6. Willkommen in Ihrem neuen Zuhause','input'],
        ['step6_p1','Absatz 1','Endlich beginnt ein neues Kapitel voller Liebe, Freude und unvergesslicher Momente.','textarea'],
        ['step6_p2','Absatz 2','Die ersten Tage in einem neuen Zuhause sind für einen Welpen besonders wichtig. Geben Sie Ihrem kleinen Begleiter ausreichend Zeit, Ruhe und Geborgenheit, damit er sich an seine neue Umgebung gewöhnen kann.','textarea'],
        ['step6_p3','Absatz 3','Auch nach der Übergabe können Sie sich bei Fragen gerne an uns wenden.','textarea']
      ]],
      ['IHR GLÜCK BEGINNT MIT VIER KLEINEN PFOTEN',[
        ['closing_heading','Abschlussüberschrift','Ihr Glück beginnt mit vier kleinen Pfoten','input'],
        ['closing_p1','Absatz 1','Jede große Freundschaft beginnt mit einem kleinen ersten Schritt.','textarea'],
        ['closing_p2','Absatz 2','Vielleicht ist jetzt der richtige Zeitpunkt, um Ihre ganz persönliche Geschichte zu beginnen.','textarea'],
        ['closing_signature','Herzheim-Signatur','Herzheim – Wo Herzen ein Zuhause finden.','input']
      ]]
    ];
    const fields=groups.flatMap(group=>group[1]);
    const key=name=>`so-funktionierts.html:managed:${name}`;
    const request=async(path,options={})=>{
      const headers={...(options.headers||{})};
      if(!(options.body instanceof FormData))headers['Content-Type']='application/json';
      const token=localStorage.getItem(tokenKey);
      if(token)headers.Authorization=`Bearer ${token}`;
      const response=await fetch(api+path,{...options,headers});
      const data=await response.json().catch(()=>({}));
      if(response.status===401)localStorage.removeItem(tokenKey);
      if(!response.ok)throw Error(data.message||'Die Anfrage ist fehlgeschlagen.');
      return data;
    };

    if(!api){
      shell('<div class="empty">API-Konfiguration nicht gefunden.</div>','So funktioniert’s','Inhalte der Ablaufseite verwalten.');
      return;
    }

    async function load(){
      if(!localStorage.getItem(tokenKey)){
        location.replace('index.html?returnTo=so-funktionierts.html');
        return;
      }
      try{
        const listing=await request('/admin/pages?search=so-funktionierts&page=1&limit=100');
        const page=(listing.pages||[]).find(item=>String(item.slug||'').toLowerCase()==='so-funktionierts');
        if(!page){
          shell(`<section class="editor-section">
            <h2>Seite noch nicht in der Datenbank vorhanden</h2>
            <p>Die öffentliche Seite ist bereits im Frontend vorhanden. Erstellen Sie jetzt den Datenbankeintrag, um die Inhalte anschließend bearbeiten zu können.</p>
            <p id="collection-create-status" role="status"></p>
            <button class="save-button" id="collection-create-page" type="button">Seite jetzt erstellen</button>
          </section>`,'So funktioniert’s','Inhalte der Ablaufseite verwalten.');
          document.querySelector('#collection-create-page').addEventListener('click',createPage);
          return;
        }
        const result=await request(`/admin/pages/${page.id}`);
        render(page,result.sections||[]);
      }catch(error){
        if(!localStorage.getItem(tokenKey)){
          location.replace('index.html?returnTo=so-funktionierts.html');
          return;
        }
        shell(`<section class="editor-section"><p role="alert" style="color:#b33">${esc(error.message)}</p><button class="save-button" id="collection-retry" type="button">Erneut versuchen</button></section>`,'So funktioniert’s','Inhalte der Ablaufseite verwalten.');
        document.querySelector('#collection-retry').addEventListener('click',load);
      }
    }

    async function createPage(){
      const button=document.querySelector('#collection-create-page');
      const status=document.querySelector('#collection-create-status');
      button.disabled=true;
      button.textContent='Seite wird erstellt …';
      try{
        const created=await request('/admin/pages',{
          method:'POST',
          body:JSON.stringify({
            title:'So funktioniert’s',
            slug:'so-funktionierts',
            meta_description:'Erfahren Sie, wie Sie in wenigen Schritten Ihr neues Familienmitglied bei Herzheim finden.',
            status:'published',
            sort_order:8
          })
        });
        const page=created.page;
        if(!page?.id)throw Error('Die Seite wurde angelegt, aber die Seiten-ID konnte nicht gelesen werden.');
        const result=await request(`/admin/pages/${page.id}`);
        render(page,result.sections||[]);
      }catch(error){
        status.textContent='Erstellen fehlgeschlagen: '+error.message;
        button.disabled=false;
        button.textContent='Erneut versuchen';
      }
    }

    function render(page,sections){
      const byKey=new Map(sections.map(section=>[section.section_key,section]));
      const cards=groups.map(([heading,items])=>{
        const controls=items.map(([name,label,defaultValue,type])=>{
          const section=byKey.get(key(name));
          const value=section?.content??defaultValue;
          const control=type==='textarea'
            ? `<textarea name="${name}" rows="3" style="display:block;width:100%;padding:10px;margin-top:7px">${esc(value)}</textarea>`
            : `<input name="${name}" value="${esc(value)}" style="display:block;width:100%;padding:10px;margin-top:7px">`;
          return `<label class="content-field">${label}${control}</label>`;
        }).join('');
        return `<section class="editor-section"><div class="section-heading"><div><span>SEITENINHALT</span><h2>${heading}</h2></div><p>${items.length} Felder</p></div><div class="content-list">${controls}</div></section>`;
      }).join('');

      const content=`<section class="editor-intro"><span>↗</span><div><strong>So funktioniert’s – Datenbankverwaltung</strong><p>Bearbeiten Sie die Inhalte der öffentlichen Seite. Änderungen werden zentral gespeichert.</p></div><button class="preview-link" id="collection-logout" type="button">Abmelden</button></section>
        <form id="collection-sections">${cards}
          <section class="editor-section"><p id="collection-save-message" role="status"></p><div class="save-bar"><span>Seite: ${esc(page.title||'So funktioniert’s')} · ${fields.length} bearbeitbare Felder</span><button class="save-button" type="submit">Änderungen speichern</button></div></section>
        </form>`;
      shell(content,'So funktioniert’s','Texte und Inhalte der Ablaufseite bearbeiten.');

      document.querySelector('#collection-logout').addEventListener('click',()=>{
        localStorage.removeItem(tokenKey);
        location.replace('index.html');
      });

      document.querySelector('#collection-sections').addEventListener('submit',async event=>{
        event.preventDefault();
        const form=event.currentTarget;
        const button=form.querySelector('button[type="submit"]');
        const status=document.querySelector('#collection-save-message');
        button.disabled=true;
        button.textContent='Wird gespeichert …';
        try{
          const values=Object.fromEntries(new FormData(form));
          for(let i=0;i<fields.length;i++){
            const [name,label]=fields[i];
            const section=byKey.get(key(name));
            const payload={
              section_title:label,
              content:String(values[name]??'').trim(),
              sort_order:500+i
            };
            if(section){
              await request(`/admin/pages/sections/${section.id}`,{method:'PUT',body:JSON.stringify(payload)});
            }else{
              const created=await request(`/admin/pages/${page.id}/sections`,{
                method:'POST',
                body:JSON.stringify({...payload,section_key:key(name)})
              });
              byKey.set(key(name),{id:created.section_id,section_key:key(name)});
            }
          }
          status.textContent='Alle Inhalte wurden erfolgreich in der Datenbank gespeichert.';
          broadcast();
        }catch(error){
          status.textContent='Speichern fehlgeschlagen: '+error.message;
        }finally{
          button.disabled=false;
          button.textContent='Änderungen speichern';
        }
      });
    }

    await load();
  }

  if(current?.file==='index.html') homepageManager(); else if(current?.file==='available-breeds.html') breedsManager(); else if(current?.file==='testimonials.html') testimonialsManager(); else if(current?.file==='contact.html') contactManager(); else if(current?.file==='services.html') processManager(); else if(current?.file==='faq.html') faqManager(); else if(current?.file==='health-responsibility.html') healthManager(); else if(current?.file==='collection-delivery.html') collectionDeliveryManager(); else if(current?.file==='so-funktionierts.html') howItWorksManager(); else if(current) editor(); else if(view==='settings') settings(); else dashboard();
})();
