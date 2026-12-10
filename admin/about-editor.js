(()=>{
'use strict';
const root=document.querySelector('#about-management');
const api=window.HerzheimAPI?.baseUrl;
const tokenKey='herzheim_breeds_admin_token';
const fields=[{"key": "about-us.html:managed:hero_eyebrow", "tag": "p", "content": "Unsere Geschichte und unsere Haltung"}, {"key": "about-us.html:managed:hero_title", "tag": "h1", "content": "Das Herz hinter Herzheim"}, {"key": "about-us.html:managed:hero_intro", "tag": "p", "content": "Weil jedes Herz ein Zuhause verdient. Entdecken Sie, was uns antreibt und warum bei Herzheim das Wohl der Hunde immer an erster Stelle steht."}, {"key": "about-us.html:managed:intro_eyebrow", "tag": "p", "content": "Was uns verbindet"}, {"key": "about-us.html:managed:intro_title", "tag": "h2", "content": "Ein Zuhause voller Liebe beginnt mit Verantwortung."}, {"key": "about-us.html:managed:intro_text_1", "tag": "p", "content": "Herzheim hat seinen Ursprung in einer einfachen Überzeugung: Hunde sind nicht einfach Haustiere. Sie sind Familienmitglieder, treue Begleiter und Freunde, die unser Leben auf eine ganz besondere Weise bereichern. Ihre Liebe ist ehrlich, ihre Nähe tröstend und ihre Freude an den kleinen Dingen ansteckend."}, {"key": "about-us.html:managed:intro_text_2", "tag": "p", "content": "Von Deutschland aus möchten wir Menschen dabei unterstützen, den Weg zu einem passenden vierbeinigen Familienmitglied mit Herz, Sorgfalt und einem guten Gefühl zu gehen. Denn eine Verbindung, die ein ganzes Hundeleben begleiten soll, verdient Zeit, Aufmerksamkeit und eine verantwortungsvolle Entscheidung."}, {"key": "about-us.html:managed:story_eyebrow", "tag": "p", "content": "Eine Begegnung fürs Leben"}, {"key": "about-us.html:managed:story_title", "tag": "h2", "content": "Eine Geschichte, die unser Herz berührt."}, {"key": "about-us.html:managed:story_text_1", "tag": "p", "content": "Stellen wir uns ein kleines Mädchen vor, das eines Tages einem Welpen begegnet. Anfangs ist er tapsig, neugierig und voller Entdeckerlust. Gemeinsam erleben die beiden ihre ersten Spaziergänge, kleine Abenteuer und viele Momente, die für andere vielleicht unscheinbar sind, für sie aber unvergesslich werden."}, {"key": "about-us.html:managed:story_text_2", "tag": "p", "content": "Die Jahre vergehen. Das Mädchen wird erwachsen, der Hund wird ruhiger. Doch wenn sie nach Hause kommt, ist da noch immer dieser vertraute Blick und die Freude über das Wiedersehen. Der Hund begleitet sie durch schöne Tage und schwierige Zeiten. Er ist dabei, wenn sie lacht, wenn sie Trost braucht und wenn sich ihr Leben verändert."}, {"key": "about-us.html:managed:story_text_3", "tag": "p", "content": "Irgendwann werden seine Schritte langsamer und seine Schnauze grau. Was bleibt, ist eine gemeinsame Geschichte voller Vertrauen, Geborgenheit und bedingungsloser Zuneigung. Diese Geschichte ist ein Beispiel dafür, was eine Mensch-Hund-Beziehung sein kann: eine Verbindung, die mit einer verantwortungsvollen Entscheidung beginnt und ein Leben lang Bedeutung hat."}, {"key": "about-us.html:managed:name_eyebrow", "tag": "p", "content": "Zwei Worte, eine Überzeugung"}, {"key": "about-us.html:managed:name_title", "tag": "h2", "content": "Was unser Name bedeutet."}, {"key": "about-us.html:managed:name_intro", "tag": "p", "content": "Unser Name erzählt, wofür wir stehen und was wir jedem Hund wünschen."}, {"key": "about-us.html:managed:name_heart_title", "tag": "h3", "content": "Herz"}, {"key": "about-us.html:managed:name_heart_text", "tag": "p", "content": "Es steht für Liebe, Mitgefühl, Vertrauen und die besondere Verbindung zwischen Mensch und Tier."}, {"key": "about-us.html:managed:name_home_title", "tag": "h3", "content": "Heim"}, {"key": "about-us.html:managed:name_home_text", "tag": "p", "content": "Es steht für Geborgenheit, Sicherheit und einen Ort, an dem ein Hund wirklich dazugehört."}, {"key": "about-us.html:managed:mission_eyebrow", "tag": "p", "content": "Wofür wir uns einsetzen"}, {"key": "about-us.html:managed:mission_title", "tag": "h2", "content": "Unsere Mission."}, {"key": "about-us.html:managed:mission_text", "tag": "p", "content": "Unsere Mission ist es, Menschen auf dem Weg zu einem passenden Hund zu begleiten und Orientierung zu geben. Wir möchten verantwortungsvolle Begegnungen fördern, hilfreiche Informationen zugänglich machen und dazu ermutigen, Fragen zu stellen und Entscheidungen ohne Zeitdruck zu treffen. Das Wohl des Hundes steht dabei immer im Mittelpunkt."}, {"key": "about-us.html:managed:values_eyebrow", "tag": "p", "content": "Was uns wichtig ist"}, {"key": "about-us.html:managed:values_title", "tag": "h2", "content": "Unsere Werte – unser Versprechen an das Tierwohl."}, {"key": "about-us.html:managed:value_love_title", "tag": "h3", "content": "Liebe und Mitgefühl"}, {"key": "about-us.html:managed:value_love_text", "tag": "p", "content": "Jeder Hund verdient Geduld, Zuwendung und einen respektvollen Umgang. Seine Bedürfnisse und sein Wohlbefinden stehen an erster Stelle."}, {"key": "about-us.html:managed:value_responsibility_title", "tag": "h3", "content": "Verantwortung"}, {"key": "about-us.html:managed:value_responsibility_text", "tag": "p", "content": "Ein Hund bedeutet Verantwortung für viele Jahre. Wir möchten zu gut überlegten Entscheidungen und einer fürsorglichen Haltung ermutigen."}, {"key": "about-us.html:managed:value_honesty_title", "tag": "h3", "content": "Ehrlichkeit und Transparenz"}, {"key": "about-us.html:managed:value_honesty_text", "tag": "p", "content": "Offene Kommunikation und nachvollziehbare Informationen sind wichtig. Fragen sollen willkommen sein und Angaben sorgfältig geprüft werden."}, {"key": "about-us.html:managed:value_individuality_title", "tag": "h3", "content": "Individualität"}, {"key": "about-us.html:managed:value_individuality_text", "tag": "p", "content": "Jeder Hund hat seinen eigenen Charakter. Ebenso unterschiedlich sind die Menschen und ihre Lebenssituationen. Entscheidend ist, dass beides zusammenpasst."}, {"key": "about-us.html:managed:value_family_title", "tag": "h3", "content": "Familie"}, {"key": "about-us.html:managed:value_family_text", "tag": "p", "content": "Ein Hund soll nicht nur einziehen, sondern dazugehören. Wir glauben an ein liebevolles Zuhause, in dem er seinen festen Platz findet."}, {"key": "about-us.html:managed:approach_eyebrow", "tag": "p", "content": "Mensch und Hund im Mittelpunkt"}, {"key": "about-us.html:managed:approach_title", "tag": "h2", "content": "Ein persönlicher Weg."}, {"key": "about-us.html:managed:approach_text_1", "tag": "p", "content": "Jede Suche nach einem Hund ist anders. Deshalb möchten wir nicht einfach schnelle Lösungen anbieten, sondern dabei helfen, die richtigen Fragen zu stellen: Passt die Rasse zum Alltag? Sind genügend Zeit und Geduld vorhanden? Welche Bedürfnisse hat der Hund? Und welche Informationen sollten vor einer Entscheidung geklärt werden?"}, {"key": "about-us.html:managed:approach_text_2", "tag": "p", "content": "Herzheim versteht sich als Netzwerk und Orientierungshilfe. Angaben zu Züchtern, Gesundheit, Haltung und Verfügbarkeit sollten Interessenten immer direkt und sorgfältig mit dem jeweiligen Ansprechpartner prüfen. Eine gute Entscheidung braucht Vertrauen – und dieses Vertrauen beginnt mit Offenheit."}, {"key": "about-us.html:managed:vision_eyebrow", "tag": "p", "content": "Woran wir glauben"}, {"key": "about-us.html:managed:vision_title", "tag": "h2", "content": "Unsere Vision."}, {"key": "about-us.html:managed:vision_text", "tag": "p", "content": "Wir wünschen uns eine Welt, in der jeder Hund mit Respekt behandelt wird und ein liebevolles, dauerhaftes Zuhause finden kann. Eine Welt, in der Menschen gut informiert entscheiden, Verantwortung selbstverständlich ist und die Verbindung zwischen Mensch und Hund geschätzt und geschützt wird. Dazu möchten wir mit Herz und Überzeugung beitragen."}, {"key": "about-us.html:managed:closing_eyebrow", "tag": "p", "content": "Von unserem Herzen in Ihr Zuhause"}, {"key": "about-us.html:managed:closing_title", "tag": "h2", "content": "Herzheim – Wo Herzen ein Zuhause finden."}, {"key": "about-us.html:managed:closing_text", "tag": "p", "content": "Mit Herz. Mit Verantwortung. Ein Leben lang. Wir freuen uns, Sie auf dem Weg zu Ihrem passenden vierbeinigen Familienmitglied zu begleiten."}];
let pageId=null, saved=[], busy=false;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const label=key=>key.split(':').pop().replace(/_/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
async function request(path,opt={}){
 if(!api) throw Error('API-Adresse nicht verfügbar. Bitte js/api.js prüfen.');
 const form=opt.body instanceof FormData;
 const res=await fetch(api+path,{...opt,headers:{
  Authorization:'Bearer '+(localStorage.getItem(tokenKey)||''),
  ...(form?{}:{'Content-Type':'application/json'}),
  ...(opt.headers||{})
 }});
 const data=await res.json().catch(()=>({}));
 if(!res.ok) throw Error(data.message||`Anfrage fehlgeschlagen (${res.status}).`);
 return data;
}
function render(message=''){
 root.innerHTML=`<style>
 #about-management{max-width:1120px;margin:28px auto;padding:0 22px;color:#28352d}
 #about-management .about-head{display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap;margin-bottom:22px}
 #about-management h1{font-size:27px;margin:0 0 7px;color:#26372c}
 #about-management .sub{color:#69766c;margin:0}
 #about-management .about-actions{display:flex;gap:10px;align-items:center}
 #about-management button{border:0;border-radius:7px;padding:12px 19px;background:#355b43;color:white;font-weight:600;cursor:pointer}
 #about-management button:disabled{opacity:.55;cursor:wait}
 #about-management .about-status{padding:12px 15px;background:#f1f5ef;border-radius:7px;margin:14px 0;color:#405646}
 #about-management .about-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:15px}
 #about-management .about-field{background:white;border:1px solid #e1e7e0;border-radius:9px;padding:15px}
 #about-management label{display:block;font-weight:650;font-size:14px;margin-bottom:8px;color:#35483a}
 #about-management textarea,#about-management input{box-sizing:border-box;width:100%;border:1px solid #d8dfd8;border-radius:6px;padding:11px;font:inherit;color:#26352b;background:#fff}
 #about-management textarea{min-height:105px;resize:vertical;line-height:1.5}
 #about-management .about-key{display:block;color:#8a958b;font-size:11px;margin-top:7px;overflow-wrap:anywhere}
 @media(max-width:700px){#about-management .about-grid{grid-template-columns:1fr}#about-management{padding:0 13px}}
 </style>
 <div class="about-head"><div><h1>Über uns bearbeiten</h1><p class="sub">Bearbeiten Sie die Texte der Herzheim-Über-uns-Seite.</p></div><div class="about-actions"><button id="about-save" ${busy?'disabled':''}>Änderungen speichern</button></div></div>
 ${message?`<div class="about-status" role="status">${esc(message)}</div>`:''}
 <div class="about-grid">${fields.map((f,i)=>`<div class="about-field"><label for="about-field-${i}">${esc(label(f.key))}</label>${f.content.length>125||f.tag==='p'?`<textarea id="about-field-${i}" data-key="${esc(f.key)}" data-title="${esc(label(f.key))}">${esc(valueFor(f.key))}</textarea>`:`<input id="about-field-${i}" data-key="${esc(f.key)}" data-title="${esc(label(f.key))}" value="${esc(valueFor(f.key))}">`}<span class="about-key">${esc(f.key)}</span></div>`).join('')}</div>`;
 const btn=root.querySelector('#about-save');
 if(btn)btn.addEventListener('click',saveAll);
}
function valueFor(key){const row=saved.find(x=>x.section_key===key);return row?String(row.content??''):(fields.find(x=>x.key===key)?.content||'');}
async function load(){
 try{
  render('Lade Inhalte aus der Datenbank …');
  const list=await request('/admin/pages?limit=100');
  const pages=list.pages||list.data?.pages||[];
  const page=pages.find(x=>x.slug==='about-us');
  if(!page)throw Error('Die Seite mit dem Slug „about-us“ wurde nicht gefunden. Bitte prüfen, ob sie im Admin-Bereich angelegt ist.');
  pageId=page.id;
  const detail=await request('/admin/pages/'+pageId);
  saved=detail.sections||detail.page?.sections||[];
  render();
 }catch(e){render('Fehler beim Laden: '+e.message);}
}
async function saveAll(){
 if(busy||!pageId)return;
 busy=true;
 const btn=root.querySelector('#about-save');
 if(btn)btn.disabled=true;
 try{
  for(const input of root.querySelectorAll('[data-key]')){
   const key=input.dataset.key, content=input.value;
   const old=saved.find(x=>x.section_key===key);
   if(old&&String(old.content??'')===content)continue;
   const payload={section_title:input.dataset.title,content};
   if(old)await request('/admin/pages/sections/'+old.id,{method:'PUT',body:JSON.stringify(payload)});
   else await request('/admin/pages/'+pageId+'/sections',{method:'POST',body:JSON.stringify({...payload,section_key:key,sort_order:saved.length})});
  }
  const detail=await request('/admin/pages/'+pageId);
  saved=detail.sections||detail.page?.sections||[];
  busy=false;
  render('Alle Änderungen wurden in der Datenbank gespeichert.');
 }catch(e){
  busy=false;
  render('Speichern fehlgeschlagen: '+e.message);
 }
}
load();
})();