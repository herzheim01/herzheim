(()=>{
const KEY='pfotenherz_cms_v1';
const read=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){return {}}};
const data=read(), page=location.pathname.split('/').pop()||'index.html';
// Apply locally uploaded replacement images to the matching public page.
Object.entries(data.images||{}).forEach(([key,value])=>{const prefix=page+':img:';if(key.startsWith(prefix)){const index=Number(key.slice(prefix.length)),img=document.querySelectorAll('main img')[index];if(img&&value)img.src=value;}});
Object.entries(data.content||{}).forEach(([key,value])=>{if(page!=='contact.html'&&key.startsWith(page+':')){const el=document.querySelector(`[data-cms-key="${CSS.escape(key)}"]`);if(el)el.textContent=value;}});
// The page-specific dashboard also manages visible page copy that did not have an
// original CMS marker. Those fields use a stable, document-order key.
if(page!=='contact.html')document.querySelectorAll('main h1,main h2,main h3,main p,main small,main blockquote,main li').forEach((el,index)=>{
 const value=(data.content||{})[`${page}:node:${index}`];
 if(value!==undefined)el.textContent=value;
});
if(data.settings){const s=data.settings;if(s.siteName){document.querySelectorAll('.brand-copy strong').forEach(x=>x.textContent=s.siteName)}if(s.email){document.querySelectorAll('a[href^="mailto:"]').forEach(x=>{x.href='mailto:'+s.email;x.textContent=s.email})}if(s.whatsapp){document.querySelectorAll('a.whatsapp').forEach(x=>x.href='https://wa.me/'+s.whatsapp.replace(/\D/g,''))}}
if(data.slides?.length&&page==='index.html'){
 const track=document.querySelector('.hero-slider-track'),dots=document.querySelector('.hero-slider-dots');
 if(track){track.innerHTML=data.slides.map((x,i)=>`<article class="hero-slide ${i===0?'is-active':''}" data-slide="${i}"><div class="hero-slide-image"><img src="${esc(x.image)}" alt="${esc(x.alt||x.title)}"></div><div class="hero-slide-shade"></div><div class="container hero-slide-content"><p class="eyebrow"><span></span> Herzheim</p><h1>${esc(x.title)}</h1><p class="hero-lead">${esc(x.text)}</p><div class="hero-actions"><a class="btn btn-primary" href="${esc(x.link||'available-breeds.html')}">${esc(x.button||'Mehr erfahren')} <b>→</b></a></div></div></article>`).join('');if(dots)dots.innerHTML=data.slides.map((_,i)=>`<button class="hero-dot ${i===0?'is-active':''}" type="button" aria-label="Bild ${i+1} anzeigen" data-go-to="${i}"></button>`).join('');}
}
if(data.slides?.length&&page==='index.html'){
 const root=document.querySelector('.hero-slider'),track=root?.querySelector('.hero-slider-track');let active=0,timer;
 if(root&&track){const slides=()=>[...track.querySelectorAll('.hero-slide')],dots=()=>[...root.querySelectorAll('.hero-dot')];const show=i=>{const a=slides();active=(i+a.length)%a.length;a.forEach((el,n)=>{el.classList.toggle('is-active',n===active);el.setAttribute('aria-hidden',String(n!==active))});dots().forEach((el,n)=>{el.classList.toggle('is-active',n===active);el.setAttribute('aria-pressed',String(n===active))})};const restart=()=>{clearInterval(timer);timer=setInterval(()=>show(active+1),7000)};root.querySelectorAll('[data-direction]').forEach(b=>b.addEventListener('click',e=>{e.stopImmediatePropagation();show(active+(b.dataset.direction==='next'?1:-1));restart()},true));root.querySelector('.hero-slider-dots')?.addEventListener('click',e=>{const b=e.target.closest('[data-go-to]');if(b){e.stopImmediatePropagation();show(+b.dataset.goTo);restart()}},true);root.addEventListener('mouseenter',()=>clearInterval(timer));root.addEventListener('mouseleave',restart);show(0);restart();}
}
if(data.puppies?.length&&page==='index.html'){
 const main=document.querySelector('main');if(main&&!document.querySelector('#cms-puppies')){const section=document.createElement('section');section.className='section section-soft';section.id='cms-puppies';section.innerHTML=`<div class="container"><div class="section-heading"><p class="eyebrow">Aktuelle Angebote</p><h2>Unsere vorgestellten <em>Vierbeiner.</em></h2><p>Weitere Informationen erhalten Sie im persönlichen Gespräch.</p></div><div class="breed-cards">${data.puppies.map(x=>`<article class="breed-card"><img src="${esc(x.image||'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=800&q=85')}" alt="${esc(x.name)}"><div><small>${esc(x.breed||'Welpe')} · ${esc(x.age||'')}</small><h3>${esc(x.name)}</h3><p>${esc(x.description||'Weitere Informationen auf Anfrage.')}</p><a href="contact.html?subject=${encodeURIComponent('Anfrage zu '+x.name)}">${esc(x.price||'Informationen anfragen')} →</a></div></article>`).join('')}</div></div>`;const cta=main.querySelector('.cta-band');main.insertBefore(section,cta||null)}}
if(data.breeds?.length&&page==='available-breeds.html'){const wrap=document.querySelector('#available-breed-grid'),filter=document.querySelector('#breed-filter');if(wrap)data.breeds.forEach(x=>{const name=String(x.name||'').trim();if(!name||[...wrap.querySelectorAll('.available-breed-card')].some(card=>card.dataset.name===name.toLocaleLowerCase('de')))return;const slug=name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');const el=document.createElement('article');el.className='available-breed-card';el.dataset.breed=slug;el.dataset.name=name.toLocaleLowerCase('de');el.innerHTML=`<img src="${esc(x.image)}" alt="${esc(name)}" loading="lazy"><div class="available-breed-info"><span class="tag">${esc(x.tag||'Hunderasse')}</span><h2>${esc(name)}</h2><a href="breed-details.html?slug=${encodeURIComponent(slug)}">Mehr erfahren & anfragen →</a></div>`;wrap.appendChild(el);if(filter&&!filter.querySelector(`option[value="${slug}"]`)){const option=document.createElement('option');option.value=slug;option.textContent=name;filter.appendChild(option)}})}

function esc(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
window.addEventListener('storage',event=>{if(event.key===KEY)location.reload()});
try{const liveChannel=new BroadcastChannel('pfotenherz-live');liveChannel.onmessage=()=>location.reload()}catch(e){}
// Capture contact form submissions as local inbox items for the dashboard preview.
const form=document.querySelector('form');if(form&&page==='contact.html'){form.addEventListener('submit',e=>{const fd=new FormData(form),msg={id:Date.now(),name:fd.get('name')||fd.get('Name')||'Website visitor',email:fd.get('email')||'',subject:fd.get('topic')||fd.get('subject')||'Kontaktanfrage',message:fd.get('message')||fd.get('nachricht')||'',date:new Date().toISOString(),status:'Neu'};const d=read();d.messages=[msg,...(d.messages||[])];localStorage.setItem(KEY,JSON.stringify(d));});}
})();
// Live public content integration with the Herzheim backend.
(async()=>{
  const page=location.pathname.split('/').pop()||'index.html';
  const pageSlug=page==='index.html'?'home':page.replace(/\.html$/,'');
  const data=(()=>{try{return JSON.parse(localStorage.getItem('pfotenherz_cms_v1')||'{}')}catch(e){return {}}})();
  const api=window.HerzheimAPI?.baseUrl;
  if(!api)return;

  const origin=api.replace(/\/api\/?$/,'');
  const safe=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const image=v=>{
  if(!v)return '';
  if(/^https?:\/\//i.test(v))return v;
  if(v.startsWith('/uploads/'))return new URL(v,origin).href;
  return new URL(v,window.location.href).href;
};
  const get=async endpoint=>{
    const response=await fetch(api+'/public/content/'+endpoint);
    if(!response.ok)throw new Error(endpoint+' failed');
    return response.json();
  };

  try{
    const results=await Promise.allSettled([
      get('settings'),get('hero-slides'),get('puppies'),get('breeds'),get('testimonials'),
      get('pages/'+encodeURIComponent(pageSlug))
    ]);

    const value=i=>results[i].status==='fulfilled'?results[i].value:{};

    // Apply database-managed sections to the current page's matching HTML elements.
    {
      const sections=value(5).sections||[];
      sections.forEach(section=>{
        const key=String(section.section_key||'');
        // A locally published dashboard change takes precedence while working
        // with the static site / unavailable backend.
        if(page!=='contact.html' && Object.prototype.hasOwnProperty.call(data.content||{},key)) return;
        if(!key.startsWith(page+':') || section.content===null) return;
        const el=document.querySelector(`[data-cms-key="${CSS.escape(key)}"]`);
        if(el)el.textContent=section.content;
        else {
          const match=key.match(/^[^:]+:node:(\d+)$/);
          if(match){
            const nodes=[...document.querySelectorAll('main h1,main h2,main h3,main p,main small,main blockquote,main li')];
            if(nodes[Number(match[1])])nodes[Number(match[1])].textContent=section.content;
          }
        }
      });
    }

    // Apply Contact page link destinations from database fields.
    if(page==='contact.html'){
      const contact={};
      (value(5).sections||[]).forEach(section=>{
        const prefix='contact.html:managed:';
        if(String(section.section_key||'').startsWith(prefix)){
          contact[String(section.section_key).slice(prefix.length)]=section.content;
        }
      });

      const email=String(contact.email||'').trim();
      if(email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){
        document.querySelectorAll('#contact-email-link,#contact-email-footer').forEach(link=>{
          link.href='mailto:'+email;
          link.textContent=email;
        });
      }

      const phone=String(contact.phone||'').trim();
      const phoneValue=document.querySelector('#contact-phone-value');
      if(phoneValue && phone)phoneValue.textContent=phone;

      const whatsapp=String(contact.whatsapp_url||'').trim();
      if(whatsapp){
        let whatsappHref='';
        if(/^https:\/\/(wa\.me|api\.whatsapp\.com)\//i.test(whatsapp)){
          whatsappHref=whatsapp;
        }else{
          const digits=whatsapp.replace(/\D/g,'');
          if(digits.length>=8)whatsappHref='https://wa.me/'+digits;
        }
        if(whatsappHref){
          document.querySelectorAll('#contact-whatsapp-link,#contact-whatsapp-float').forEach(link=>{
            link.href=whatsappHref;
          });
        }
      }
    }

    const settings=value(0).settings||{};
    if(settings.site_name){
      document.querySelectorAll('.brand-copy strong').forEach(el=>el.textContent=settings.site_name);
    }
    if(settings.site_email){
      document.querySelectorAll('a[href^="mailto:"]').forEach(el=>{
        if(page==='contact.html' && (el.id==='contact-email-link' || el.id==='contact-email-footer'))return;
        el.href='mailto:'+settings.site_email;
        el.textContent=settings.site_email;
      });
    }
    if(page==='index.html' && typeof settings.announcement==='string'){
      const el=document.querySelector('.announcement-inner span');
      if(el){
        const textNode=[...el.childNodes].find(node=>node.nodeType===Node.TEXT_NODE);
        if(textNode)textNode.textContent=' '+settings.announcement;
        else el.append(document.createTextNode(' '+settings.announcement));
      }
    }

    const slides=value(1).slides||[];
    if(slides.length){
      document.querySelectorAll('.hero-slider-track .hero-slide').forEach((el,i)=>{
        if((data.images||{})['index.html:img:'+i]) return;
        const slide=slides[i];
        if(!slide)return;
        const img=el.querySelector('img');
        if(img){
          img.src=image(slide.image_url);
          img.alt=slide.alt_text||slide.title||'Herzheim';
        }
      });
    }

    const breeds=value(3).breeds||[];
    const breedWrap=document.querySelector('#available-breed-grid');
    if(breeds.length&&breedWrap){
      breedWrap.innerHTML=breeds.map(b=>{
        const name=String(b.name||'').trim();
        const slug=String(b.slug||name.toLowerCase().replace(/[^a-z0-9]+/g,'-'));
        return `
          <article class="available-breed-card" id="${safe(slug)}" data-breed="${safe(slug)}" data-name="${safe(name.toLocaleLowerCase('de'))}">
            <img src="${safe(image(b.image_url))}" alt="${safe(name)} – Hunderasse" loading="lazy" width="720" height="720">
            <div class="available-breed-info">
              <span class="tag">${safe(b.tag||'Hunderasse')}</span>
              <h2>${safe(name)}</h2>
              <p class="breed-card-copy">${safe(b.description||b.fact1||'Weitere Informationen auf Anfrage.')}</p>
              <a href="breed-details.html?slug=${encodeURIComponent(slug)}">Rasse entdecken & anfragen <b>→</b></a>
            </div>
          </article>`;
      }).join('');

      const filter=document.querySelector('#breed-filter');
      const options=document.querySelector('#breed-options');
      if(options)options.innerHTML=breeds.map(b=>`<option value="${safe(b.name)}">`).join('');
      if(filter)filter.dispatchEvent(new Event('input',{bubbles:true}));
    }

    const puppies=value(2).puppies||[];
    const puppyWrap=document.querySelector('#puppy-grid');
    if(puppies.length&&puppyWrap){
      puppyWrap.innerHTML=puppies.map(p=>`
        <article class="puppy-card" data-puppy-breed="${safe((p.breed||'').toLowerCase())}">
          <img src="${safe(image(p.image_url))}" alt="${safe(p.name)}">
          <div class="puppy-info">
            <span class="status-demo">Verfügbar</span>
            <h3>${safe(p.name)}</h3>
            <p>${safe(p.description||'Weitere Informationen auf Anfrage.')}</p>
            <a href="contact.html?subject=${encodeURIComponent('Anfrage zu '+(p.name||'Welpe'))}">${safe(p.price||'Informationen anfragen')} →</a>
          </div>
        </article>`).join('');

      document.querySelectorAll('.filter-chip').forEach(button=>{
        button.addEventListener('click',()=>{
          const filter=(button.dataset.filter||'all').toLowerCase();
          puppyWrap.querySelectorAll('.puppy-card').forEach(card=>{
            card.hidden=filter!=='all'&&!card.dataset.puppyBreed.includes(filter);
          });
        });
      });
    }

    const testimonials=value(4).testimonials||[];
    const reviewWrap=document.querySelector('.testimonial-grid');
    if(page==='testimonials.html'&&reviewWrap&&reviewWrap.dataset.sampleReviews&&results[4].status==='fulfilled'&&testimonials.length){
      const approvedSection=document.createElement('div');
      approvedSection.className='approved-testimonials';
      approvedSection.innerHTML=`
        <div class="section-heading center">
          <p class="eyebrow">Freigegebene Kundenstimmen</p>
          <h2>Erfahrungen unserer <em>Familien</em></h2>
          <p>Diese Rückmeldungen wurden von Kunden eingereicht und zur Veröffentlichung freigegeben.</p>
        </div>
        <div class="testimonial-grid">
          ${testimonials.map(t=>`
            <article class="testimonial-card">
              <div class="eyebrow">Freigegebene Kundenstimme</div>
              <blockquote>„${safe(t.quote)}“</blockquote>
              <div class="review-author">
                <span>${safe((t.author||'K').charAt(0))}</span>
                <div><strong>${safe(t.author)}</strong><small>${safe(t.review_date||'Kundenstimme')}</small></div>
              </div>
            </article>`).join('')}
        </div>`;
      reviewWrap.insertAdjacentElement('afterend',approvedSection);
    }

    if(page==='testimonials.html'&&reviewWrap&&!reviewWrap.dataset.sampleReviews&&results[4].status==='fulfilled'){
      reviewWrap.innerHTML=testimonials.length?testimonials.map(t=>`
        <article class="testimonial-card">
          <div class="stars">★★★★★</div>
          <blockquote>„${safe(t.quote)}“</blockquote>
          <div class="review-author">
            <span>${safe((t.author||'K').charAt(0))}</span>
            <div><strong>${safe(t.author)}</strong><small>${safe(t.review_date||'Kundenstimme')}</small></div>
          </div>
        </article>`).join(''):'<p class="empty">Aktuell sind noch keine Kundenstimmen zur Veröffentlichung freigegeben.</p>';

      const note=document.querySelector('.review-note p');
      if(note){
        note.textContent=testimonials.length
          ?'Alle hier angezeigten Kundenstimmen stammen von echten Kundinnen und Kunden und wurden zur Veröffentlichung freigegeben.'
          :'Sobald echte Kundenrückmeldungen mit ausdrücklicher Zustimmung vorliegen, werden sie hier veröffentlicht.';
      }
    }

    console.info('Herzheim public content loaded from backend.');
  }catch(error){
    console.error('Herzheim public content could not be loaded:',error);
  }
})();
