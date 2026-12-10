(()=>{'use strict';const root=document.querySelector('#homepage-management'),api=window.HerzheimAPI?.baseUrl,tokenKey='herzheim_breeds_admin_token',pageId=2,esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const STORE='pfotenherz_cms_v1',readLocal=()=>{try{return JSON.parse(localStorage.getItem(STORE)||'{}')}catch{return{}}},writeLocal=data=>{localStorage.setItem(STORE,JSON.stringify(data));try{new BroadcastChannel('pfotenherz-live').postMessage('updated')}catch{}};
const images=[['Hero-Bild 1',0,'../img/hero/pedigree-1.jpg'],['Hero-Bild 2',1,'../img/hero/pedigree-2.jpg'],['Hero-Bild 3',2,'../img/hero/pedigree-3.jpg'],['Werte-Bereich',3,'../img/hero/pedigree-3.jpg'],['Rassekarte 1',4,'../img/breeds/Franzoesische-Bulldogge.webp'],['Rassekarte 2',5,'../img/breeds/Dackel.webp'],['Rassekarte 3',6,'../img/breeds/Labrador-Retriever.webp']];let local=readLocal(),pendingImages={};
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
const ids=['announcement', 'hero', 'welcome', 'values', 'breeds', 'journey', 'more', 'faq', 'closing'],labels=['Hinweisleiste', 'Hero', 'Willkommen', 'Unsere Werte', 'Hunderassen', 'Ablauf', 'Mehr als nur ein Hund', 'Häufige Fragen', 'Abschluss'],icons=['ⓘ', '✦', '♡', '♥', '◈', '→', '∞', '?', '♥'];
const sections=groups.map((g,i)=>[ids[i],labels[i],icons[i],g[0],'Bearbeiten Sie die Texte dieses Startseitenbereichs.',g[1].map(f=>['index.html:managed:'+f[0],f[1],f[2],f[3]])]);;let saved=[],slides=[],active='hero',preview;if(!root||!api)return;
async function request(path,opt={}){let form=opt.body instanceof FormData,res=await fetch(api+path,{...opt,headers:{Authorization:'Bearer '+(localStorage.getItem(tokenKey)||''),...(form?{}:{'Content-Type':'application/json'}),...(opt.headers||{})}}),data=await res.json().catch(()=>({}));if(!res.ok)throw Error(data.message||`Anfrage fehlgeschlagen (${res.status}).`);return data}const db=k=>saved.find(x=>x.section_key===k),fid=k=>'field-'+k.replace(/[^a-z0-9]/gi,'-');
function field([key,label,fallback],n){let r=db(key),value=local.content?.[key]??r?.content??fallback,rows=/h[123]:/.test(key)?2:value.length>115?5:3;return `<label class="content-field"><span class="field-number">${String(n+1).padStart(2,'0')}</span><span class="field-label">${esc(label)}</span><textarea id="${fid(key)}" data-key="${esc(key)}" data-title="${esc(label)}" rows="${rows}">${esc(value)}</textarea><small>${esc(key)}</small></label>`}
function render(){let cur=sections.find(x=>x[0]===active)||sections[0],[id,nav,icon,title,description,fields]=cur;root.innerHTML=`<header class="topbar"><a class="brand" href="index.html"><span>♥</span><strong>Herzheim</strong><small>WEBSITE STUDIO</small></a><div class="top-actions"><span class="save-state" id="save-state"><i></i> Bereit zum Bearbeiten</span><a class="outline-button" href="../index.html" target="_blank">Website öffnen ↗</a><button class="primary-button" id="save-all">Änderungen veröffentlichen</button></div></header><div class="workspace"><aside class="sidebar"><div class="sidebar-intro"><span>STARTSEITE</span><strong>Inhalte verwalten</strong><p>Bearbeiten Sie jeden sichtbaren Text und jedes Bild an einem Ort.</p></div><nav><p class="nav-title">SEITENBEREICHE</p>${sections.map(s=>`<button class="nav-item ${s[0]===id?'is-active':''}" data-section="${s[0]}"><b>${s[2]}</b>${s[1]}<span>${s[5].length}</span></button>`).join('')}<p class="nav-title media-title">MEDIEN</p><button class="nav-item ${active==='media'?'is-active':''}" data-section="media"><b>▧</b>Alle Bilder<span>${images.length}</span></button></nav><div class="sidebar-footer"><a href="index.html">← Zur Admin-Übersicht</a></div></aside><main class="editor"><div class="page-summary"><div><p class="eyebrow">HERZHEIM / STARTSEITE</p><h1>${active==='media'?'Alle Homepage-Bilder':esc(title)}</h1><p>${active==='media'?'Ersetzen oder entfernen Sie jedes Bild, das auf der Startseite angezeigt wird.':esc(description)}</p></div><div class="completion"><strong>${saved.filter(x=>x.content?.trim()).length}</strong><span>gespeicherte<br>Inhaltsfelder</span></div></div><div class="editor-toolbar"><span>${active==='media'?'BILDVERWALTUNG':fields.length+' EDITIERBARE FELDER'}</span><button class="text-button" id="refresh-preview">Vorschau aktualisieren ↻</button></div>${active==='media'?mediaPanel():`<section class="content-card"><div class="card-heading"><div class="card-icon">${icon}</div><div><h2>${esc(title)}</h2><p>Ihre Änderungen werden erst mit „Änderungen veröffentlichen“ live geschaltet.</p></div></div><div class="field-list">${fields.map(field).join('')}</div></section>`}</main><aside class="preview-panel"><div class="preview-head"><div><span>LIVE-VORSCHAU</span><strong>Startseite</strong></div><a href="../index.html" target="_blank">↗</a></div><iframe id="site-preview" title="Vorschau der Startseite" src="../index.html?cmsPreview=1"></iframe><p>Vorschau zeigt die veröffentlichte Startseite.</p></aside></div><div class="toast" id="toast" role="status"></div>`;preview=root.querySelector('#site-preview');root.querySelectorAll('[data-section]').forEach(b=>b.onclick=()=>{active=b.dataset.section;render()});root.querySelector('#save-all').onclick=saveAll;root.querySelector('#refresh-preview').onclick=refreshPreview;root.querySelectorAll('textarea,input,select').forEach(i=>i.oninput=markDirty);bindMedia()}
const sinput=(s,k,l,t='text')=>`<label>${l}<input type="${t}" value="${esc(s[k]??'')}" data-slide-id="${s.id}" data-slide-field="${k}"></label>`,sarea=(s,k,l)=>`<label>${l}<textarea rows="3" data-slide-id="${s.id}" data-slide-field="${k}">${esc(s[k]??'')}</textarea></label>`,mediaUrl=p=>p?new URL(p,api.replace(/\/api\/?$/,'/')).href:'../img/hero/pedigree-1.jpg';
function mediaPanel(){let localCards=images.map(([name,index,original])=>`<article class="media-card"><div class="media-image"><img src="${esc(pendingImages[index]||local.images?.['index.html:img:'+index]||original)}" alt="${esc(name)}"><label class="replace-image">Bild hochladen<input type="file" accept="image/jpeg,image/png,image/webp" data-local-image="${index}" hidden></label><span>${esc(name)}</span></div><div class="media-form"><div class="media-card-title"><strong>${esc(name)}</strong><small>Startseite</small></div><p class="image-help">Laden Sie ein neues JPG, PNG oder WebP hoch. „Bild entfernen“ stellt das Originalbild wieder her.</p><button class="delete-image" type="button" data-reset-image="${index}">Bild entfernen / Original wiederherstellen</button></div></article>`).join('');let slideCards=slides.map((s,n)=>`<article class="media-card"><div class="media-image"><img src="${esc(mediaUrl(s.image_url))}" alt="${esc(s.alt_text||s.title||'Hero-Bild')}"><label class="replace-image">Bild ersetzen<input type="file" accept="image/jpeg,image/png,image/webp" data-image-upload="${s.id}" hidden></label><span>Slider-Bild ${n+1}</span></div><div class="media-form"><div class="media-card-title"><strong>Slider-Bild ${n+1}</strong><small>${esc(s.status==='inactive'?'Inaktiv':'Aktiv')}</small></div>${sinput(s,'title','Interner Titel')}${sinput(s,'alt_text','Bildbeschreibung (Alt-Text)')}${sarea(s,'description','Beschreibung')}<div class="two-inputs">${sinput(s,'button_text','Button-Text')}${sinput(s,'button_link','Button-Link')}</div><div class="two-inputs">${sinput(s,'sort_order','Reihenfolge','number')}<label>Status<select data-slide-id="${s.id}" data-slide-field="status"><option value="active" ${s.status==='active'?'selected':''}>Aktiv</option><option value="inactive" ${s.status==='inactive'?'selected':''}>Inaktiv</option></select></label></div></div></article>`).join('');return `<section class="media-grid">${localCards}${slideCards}</section>`}
function bindMedia(){root.querySelectorAll('[data-image-upload]').forEach(i=>i.onchange=e=>{let f=e.target.files?.[0];if(f){e.target.closest('.media-card').querySelector('img').src=URL.createObjectURL(f);markDirty()}});root.querySelectorAll('[data-local-image]').forEach(i=>i.onchange=e=>{let f=e.target.files?.[0];if(!f)return;let reader=new FileReader();reader.onload=()=>{pendingImages[e.target.dataset.localImage]=reader.result;e.target.closest('.media-card').querySelector('img').src=reader.result;markDirty()};reader.readAsDataURL(f)});root.querySelectorAll('[data-reset-image]').forEach(b=>b.onclick=()=>{delete pendingImages[b.dataset.resetImage];delete(local.images||{})['index.html:img:'+b.dataset.resetImage];writeLocal(local);notify('Das Originalbild wurde wiederhergestellt.','success');render()})}function markDirty(){let s=root.querySelector('#save-state');s.className='save-state is-dirty';s.innerHTML='<i></i> Ungespeicherte Änderungen'}function state(msg,type=''){let s=root.querySelector('#save-state');s.className='save-state '+type;s.innerHTML=`<i></i> ${esc(msg)}`}function notify(msg,type=''){let t=root.querySelector('#toast');t.textContent=msg;t.className='toast is-visible '+type;setTimeout(()=>t.className='toast',3600)}function refreshPreview(){if(preview)preview.src='../index.html?cmsPreview=1&refresh='+Date.now()}
async function saveAll(){let b=root.querySelector('#save-all');b.disabled=true;b.textContent='Wird veröffentlicht …';state('Änderungen werden veröffentlicht','is-saving');local.content=local.content||{};local.images=local.images||{};root.querySelectorAll('[data-key]').forEach(input=>local.content[input.dataset.key]=input.value);Object.entries(pendingImages).forEach(([index,value])=>local.images['index.html:img:'+index]=value);writeLocal(local);pendingImages={};try{for(let input of root.querySelectorAll('[data-key]')){let old=db(input.dataset.key);if(old&&old.content===input.value)continue;let payload={section_title:input.dataset.title,content:input.value};if(old)await request('/admin/pages/sections/'+old.id,{method:'PUT',body:JSON.stringify(payload)});else await request('/admin/pages/'+pageId+'/sections',{method:'POST',body:JSON.stringify({...payload,section_key:input.dataset.key,sort_order:saved.length})})}let ids=[...new Set([...root.querySelectorAll('[data-slide-id]')].map(x=>x.dataset.slideId))];for(let id of ids){let old=slides.find(x=>String(x.id)===id),payload={};root.querySelectorAll(`[data-slide-id="${id}"]`).forEach(x=>payload[x.dataset.slideField]=x.value);let up=root.querySelector(`[data-image-upload="${id}"]`);if(up?.files?.[0]){let form=new FormData();form.append('image',up.files[0]);form.append('alt_text',payload.alt_text||payload.title||'Hero-Bild');let uploaded=await request('/admin/media/upload',{method:'POST',body:form});payload.image_url=uploaded.media.file_path;payload.media_id=uploaded.media.id}if(old&&Object.keys(payload).some(k=>String(payload[k]??'')!==String(old[k]??'')))await request('/admin/hero-slides/'+id,{method:'PUT',body:JSON.stringify(payload)})}await load();notify('Startseite erfolgreich veröffentlicht.','success');refreshPreview()}catch(e){state('Lokal veröffentlicht','is-dirty');notify('Veröffentlicht. Der Datenbank-Abgleich ist nicht erreichbar: '+e.message,'success');refreshPreview()}finally{b.disabled=false;b.textContent='Änderungen veröffentlichen'}}
async function load(){try{let [page,slide]=await Promise.all([request('/admin/pages/'+pageId),request('/admin/hero-slides?page=1&limit=100')]);saved=page.sections||page.page?.sections||[];slides=slide.slides||[];render()}catch(e){saved=[];slides=[];render();setTimeout(()=>notify('Lokaler Bearbeitungsmodus: Änderungen können veröffentlicht werden. Datenbank nicht erreichbar.','success'),120)}}load()})();

/* Add workflow for additional hero slides.  It deliberately uses the same
   local CMS format that index.html already understands, leaving API calls intact. */
(()=>{
  const root=document.querySelector('#homepage-management'),key='pfotenherz_cms_v1';
  const read=()=>{try{return JSON.parse(localStorage.getItem(key)||'{}')}catch{return{}}};
  const write=data=>{localStorage.setItem(key,JSON.stringify(data));try{new BroadcastChannel('pfotenherz-live').postMessage('updated')}catch{}};
  const defaults=[
    {image:'img/hero/pedigree-1.jpg',alt:'Golden Retriever',title:'Der richtige Hund. Das richtige Zuhause.',text:'Entdecken Sie besondere Hunderassen und finden Sie einen Begleiter, der zu Ihrer Familie passt.',button:'Hunderassen entdecken',link:'available-breeds.html'},
    {image:'img/hero/pedigree-2.jpg',alt:'Französische Bulldogge',title:'Mit Herz vermittelt.',text:'Persönliche Beratung für Mensch und Hund.',button:'Jetzt anfragen',link:'contact.html'},
    {image:'img/hero/pedigree-3.jpg',alt:'Hunde in der Natur',title:'Ein guter Start für Mensch und Hund.',text:'Wir begleiten Sie auf dem Weg zum neuen Familienmitglied.',button:'Mehr erfahren',link:'about-us.html'}
  ];
  function addForm(){
    const grid=root?.querySelector('.media-grid');
    if(!grid||grid.querySelector('#add-hero-slide'))return;
    grid.insertAdjacentHTML('afterbegin',`<article class="media-card add-slide-card" id="add-hero-slide"><div class="media-image add-media-mark"><span>+</span></div><div class="media-form"><div class="media-card-title"><strong>Neues Hero-Bild hinzufügen</strong><small>NEU</small></div><label>Bild hochladen<input type="file" accept="image/jpeg,image/png,image/webp" id="new-slide-image"></label><label>Überschrift<input id="new-slide-title" placeholder="Ihre Überschrift"></label><label>Beschreibung<textarea rows="3" id="new-slide-text" placeholder="Kurzer Einführungstext"></textarea></label><div class="two-inputs"><label>Button-Text<input id="new-slide-button" value="Mehr erfahren"></label><label>Button-Link<input id="new-slide-link" value="contact.html"></label></div><button class="primary-button" type="button" id="create-hero-slide">Hero-Bild hinzufügen</button></div></article>`);
    grid.querySelector('#create-hero-slide').onclick=()=>{
      const file=grid.querySelector('#new-slide-image').files?.[0];
      if(!file){alert('Bitte wählen Sie zuerst ein Bild aus.');return;}
      const reader=new FileReader();
      reader.onload=()=>{
        const data=read();
        data.slides=data.slides?.length?data.slides:defaults;
        data.slides.push({image:reader.result,alt:grid.querySelector('#new-slide-title').value||'Hero-Bild',title:grid.querySelector('#new-slide-title').value||'Willkommen bei Herzheim',text:grid.querySelector('#new-slide-text').value,button:grid.querySelector('#new-slide-button').value||'Mehr erfahren',link:grid.querySelector('#new-slide-link').value||'contact.html'});
        write(data); alert('Das neue Hero-Bild wurde hinzugefügt und veröffentlicht.');
      };
      reader.readAsDataURL(file);
    };
  }
  new MutationObserver(addForm).observe(root,{childList:true,subtree:true});
  addForm();
})();
