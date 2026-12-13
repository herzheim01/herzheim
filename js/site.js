const toggle=document.querySelector('.menu-toggle');
const nav=document.querySelector('.nav-links');
if(toggle&&nav){
  toggle.addEventListener('click',()=>{
    const open=nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded',String(open));
    toggle.setAttribute('aria-label',open?'Menü schließen':'Menü öffnen');
  });
  nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{
    nav.classList.remove('open');
    toggle.setAttribute('aria-expanded','false');
    const more=nav.querySelector('.nav-more');
    if(more){
      more.classList.remove('open');
      more.querySelector('.nav-more-toggle').setAttribute('aria-expanded','false');
    }
  }));
}
document.querySelectorAll('.nav-more').forEach(more=>{
  const button=more.querySelector('.nav-more-toggle');
  const menu=more.querySelector('.nav-more-menu');
  if(!button||!menu)return;
  button.addEventListener('click',()=>{
    const open=more.classList.toggle('open');
    button.setAttribute('aria-expanded',String(open));
  });
  document.addEventListener('click',event=>{
    if(!more.contains(event.target)){
      more.classList.remove('open');
      button.setAttribute('aria-expanded','false');
    }
  });
  more.addEventListener('keydown',event=>{
    if(event.key==='Escape'){
      more.classList.remove('open');
      button.setAttribute('aria-expanded','false');
      button.focus();
    }
  });
});document.querySelectorAll('[data-year]').forEach(el=>el.textContent=new Date().getFullYear());const translateBtn=document.querySelector('.translate');const translatePanel=document.querySelector('.translate-panel');if(translateBtn&&translatePanel){
  const setPanel=(open)=>{translatePanel.classList.toggle('open',open);translatePanel.setAttribute('aria-hidden',String(!open));translateBtn.setAttribute('aria-expanded',String(open));if(open)translatePanel.querySelector('.language-options button')?.focus({preventScroll:true})};
  translateBtn.addEventListener('click',()=>setPanel(!translatePanel.classList.contains('open')));
  document.addEventListener('click',e=>{if(!translatePanel.contains(e.target)&&!translateBtn.contains(e.target))setPanel(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')setPanel(false)});
  translatePanel.querySelectorAll('[data-language]').forEach(button=>button.addEventListener('click',()=>{const language=button.dataset.language;if(language==='de'){document.cookie='googtrans=/de/de;path=/';location.reload();return}const value='/de/'+language;document.cookie='googtrans='+value+';path=/';translatePanel.querySelectorAll('[data-language]').forEach(option=>option.classList.toggle('is-active',option===button));translateBtn.setAttribute('aria-label',language==='de'?'Deutsch auswählen':language==='en'?'Sprache: English':'Langue: Français');const googleSelect=document.querySelector('.goog-te-combo');if(googleSelect){googleSelect.value=language==='de'?'de':language;googleSelect.dispatchEvent(new Event('change',{bubbles:true}))}else if(language==='de'){location.reload()}setPanel(false)}));
  const selectedLanguage=(document.cookie.match(/(?:^|; )googtrans=\/[^/]+\/([a-z]+)/)||[,'de'])[1];translatePanel.querySelectorAll('[data-language]').forEach(button=>button.classList.toggle('is-active',button.dataset.language===selectedLanguage));
}const search=document.querySelector('#breed-search');if(search){const cards=[...document.querySelectorAll('.breed-detail')];const empty=document.querySelector('#no-results');search.addEventListener('input',()=>{const q=search.value.trim().toLocaleLowerCase('de');let count=0;cards.forEach(card=>{const match=(card.dataset.breed+' '+card.innerText).toLocaleLowerCase('de').includes(q);card.hidden=!match;if(match)count++});if(empty)empty.hidden=count>0})}const form=document.querySelector('#contact-form');
if(form){
  const params=new URLSearchParams(location.search);
  const subjectParam=params.get('subject')||params.get('breed')||'';
  const breedParam=params.get('breed')||'';
  const topicField=form.querySelector('[name="topic"]');
  const messageField=form.querySelector('[name="message"]');
  const breedField=form.querySelector('[name="breed"]');
  const subjectField=form.querySelector('[name="subject"]');

  if(breedParam&&breedField)breedField.value=breedParam;
  if(breedParam&&topicField)topicField.value='Frage zu einer Hunderasse';
  if(subjectParam&&messageField)messageField.value='Ich interessiere mich für: '+subjectParam+'\n\n';
  if(subjectParam&&subjectField)subjectField.value='Anfrage zu '+subjectParam;

  form.addEventListener('submit',async e=>{
    e.preventDefault();

    const data=new FormData(form);
    const topic=data.get('topic')||'Allgemeine Anfrage';
    const messageType=topic.includes('Hunderasse')?'breed_enquiry':topic.includes('Welpen')?'puppy_enquiry':'contact';
    const phone=String(data.get('phone')||'').trim();
    const location=String(data.get('location')||'').trim();
    const breed=String(data.get('breed')||'').trim();
    const subject=String(data.get('subject')||'').trim();
    const originalMessage=String(data.get('message')||'').trim();
    const message=[
      phone?'Telefonnummer / WhatsApp: '+phone:'',
      location?'Wohnort / Postleitzahl: '+location:'',
      breed?'Gewünschte Hunderasse: '+breed:'',
      subject?'Betreff: '+subject:'',
      'Nachricht:\n'+originalMessage
    ].filter(Boolean).join('\n\n');

    const hint=form.querySelector('.form-hint');
    const button=form.querySelector('button[type="submit"]');

    if(!form.elements.consent_given.checked){
      if(hint)hint.textContent='Bitte bestätigen Sie zuerst die Datenschutzerklärung.';
      return;
    }

    const originalButton=button.innerHTML;
    button.disabled=true;
    button.textContent='Wird gesendet ...';
    if(hint)hint.textContent='Ihre Nachricht wird übermittelt ...';

    try{
      const response=await fetch(window.HerzheimAPI.baseUrl+'/public/messages',{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({
          sender_name:data.get('name'),
          sender_email:data.get('email'),
          subject:'Website-Anfrage: '+subject,
          topic:topic,
          message:message,
          message_type:messageType,
          consent_given:true,
          website_url:form.elements.website_url?.value||''
        })
      });

      const result=await response.json();
      if(!response.ok||!result.success)throw new Error(result.message||'Die Nachricht konnte nicht gesendet werden.');

      form.reset();
      if(hint)hint.textContent='Vielen Dank! Ihre Nachricht wurde erfolgreich übermittelt. Wir melden uns so bald wie möglich persönlich bei Ihnen.';
    }catch(error){
      if(hint)hint.textContent=error.message||'Ein Fehler ist aufgetreten. Bitte versuchen Sie es erneut.';
    }finally{
      button.disabled=false;
      button.innerHTML=originalButton;
    }
  });
}
const puppyFilters=document.querySelectorAll('.filter-chip');if(puppyFilters.length){const puppyCards=document.querySelectorAll('.puppy-card');puppyFilters.forEach(button=>button.addEventListener('click',()=>{puppyFilters.forEach(b=>b.classList.remove('active'));button.classList.add('active');const filter=button.dataset.filter;puppyCards.forEach(card=>{card.hidden=filter!=='all'&&card.dataset.puppyBreed!==filter})}))}


// Accessible homepage hero carousel: autoplay, arrows, dots and reduced-motion support.
const heroSlider=document.querySelector('.hero-slider');
if(heroSlider){
  const slides=[...heroSlider.querySelectorAll('.hero-slide')];
  const dots=[...heroSlider.querySelectorAll('.hero-dot')];
  const prev=heroSlider.querySelector('[data-direction="prev"]');
  const next=heroSlider.querySelector('[data-direction="next"]');
  const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let active=0, timer=null;
  const showSlide=(index)=>{
    active=(index+slides.length)%slides.length;
    slides.forEach((slide,i)=>{
      const selected=i===active;
      slide.classList.toggle('is-active',selected);
      slide.setAttribute('aria-hidden',String(!selected));
      slide.querySelectorAll('a').forEach(link=>link.setAttribute('tabindex',selected?'0':'-1'));
    });
    dots.forEach((dot,i)=>{
      const selected=i===active;
      dot.classList.toggle('is-active',selected);
      dot.setAttribute('aria-pressed',String(selected));
    });
  };
  const stopAutoplay=()=>{if(timer){clearInterval(timer);timer=null;}};
  const startAutoplay=()=>{if(!reduceMotion){stopAutoplay();timer=setInterval(()=>showSlide(active+1),7000);}};
  if(prev)prev.addEventListener('click',()=>{showSlide(active-1);startAutoplay();});
  if(next)next.addEventListener('click',()=>{showSlide(active+1);startAutoplay();});
  dots.forEach(dot=>dot.addEventListener('click',()=>{showSlide(Number(dot.dataset.goTo));startAutoplay();}));
  heroSlider.addEventListener('mouseenter',stopAutoplay);
  heroSlider.addEventListener('mouseleave',startAutoplay);
  heroSlider.addEventListener('focusin',stopAutoplay);
  heroSlider.addEventListener('focusout',e=>{if(!heroSlider.contains(e.relatedTarget))startAutoplay();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAutoplay();else startAutoplay();});
  showSlide(0);
  startAutoplay();
}

const breedFilter=document.querySelector('#breed-filter');if(breedFilter){
  const getCards=()=>[...document.querySelectorAll('.available-breed-card')];
  const empty=document.querySelector('#breed-empty');const count=document.querySelector('#breed-results-count');const clear=document.querySelector('#breed-filter-clear');
  const categoryButtons=[...document.querySelectorAll('[data-category]')];let activeCategory='all';
  const categories={
    family:new Set(['labrador-retriever','golden-retriever','franzoesische-bulldogge','cavalier-king-charles-spaniel','havaneser','shetland-sheepdog-sheltie','englischer-cocker-spaniel']),
    small:new Set(['franzoesische-bulldogge','toypudel','dackel','maltipoo','cavalier-king-charles-spaniel','zwergschnauzer','biewer-terrier','yorkshire-terrier','havaneser','west-highland-white-terrier-westie','basset-hound']),
    active:new Set(['labrador-retriever','golden-retriever','lagotto-romagnolo','australian-shepherd','rhodesian-ridgeback','englischer-cocker-spaniel','samojede','epagneul-breton-brittany','nova-scotia-duck-tolling-retriever']),
    'low-shed':new Set(['toypudel','maltipoo','lagotto-romagnolo','zwergschnauzer','biewer-terrier','yorkshire-terrier','havaneser'])
  };
  const normalize=value=>String(value||'').toLocaleLowerCase('de').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
  const apply=()=>{const query=normalize(breedFilter.value);let shown=0;getCards().forEach(card=>{const name=normalize(card.dataset.name||card.querySelector('h2')?.textContent);const slug=normalize(card.dataset.breed);const matchesQuery=!query||name.includes(query)||slug.includes(query);const matchesCategory=activeCategory==='all'||categories[activeCategory]?.has(card.dataset.breed);const match=matchesQuery&&matchesCategory;card.hidden=!match;if(match)shown++});if(empty)empty.hidden=shown>0;if(count)count.textContent=shown===1?'1 Rasse wird angezeigt':`${shown} Rassen werden angezeigt`;};
  const selectCategory=category=>{activeCategory=category;categoryButtons.forEach(button=>button.classList.toggle('is-active',button.dataset.category===category));apply();};
  const params=new URLSearchParams(window.location.search);const requested=params.get('breed');if(requested){const match=getCards().find(card=>normalize(card.dataset.breed)===normalize(requested)||normalize(card.dataset.name)===normalize(requested));if(match)breedFilter.value=match.querySelector('h2')?.textContent||'';}
  breedFilter.addEventListener('input',()=>{if(breedFilter.value)selectCategory('all');else apply();});
  breedFilter.addEventListener('change',()=>{apply();const url=new URL(window.location.href);const match=getCards().find(card=>normalize(card.dataset.name)===normalize(breedFilter.value));if(match)url.searchParams.set('breed',match.dataset.breed);else url.searchParams.delete('breed');window.history.replaceState({},'',url)});
  categoryButtons.forEach(button=>button.addEventListener('click',()=>{breedFilter.value='';selectCategory(button.dataset.category)}));
  if(clear)clear.addEventListener('click',()=>{breedFilter.value='';selectCategory('all');const url=new URL(window.location.href);url.searchParams.delete('breed');window.history.replaceState({},'',url);breedFilter.focus()});apply();}
