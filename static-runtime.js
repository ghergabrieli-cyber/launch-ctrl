/* LAUNCH CTRL — lightweight runtime for prelocalized static pages. */
const $ = s=>document.querySelector(s);
const locale=document.documentElement.dataset.staticLocale;
if(locale){try{localStorage.setItem('launchCtrlLang',locale);}catch(_){}for(const link of document.querySelectorAll('a[href="/privacy.html"]'))link.href='/privacy.html?lang='+encodeURIComponent(locale);}
// Localized euro formatting, shared by estimates and the contact handoff.
const lcEuroLocales={en:'en-IE',ro:'ro-RO',fr:'fr-FR',de:'de-DE',it:'it-IT',ru:'ru-RU'};
window.lcFormatEuroRange=(low,high)=>{const fmt=new Intl.NumberFormat(lcEuroLocales[document.documentElement.lang]||'en-IE',{style:'currency',currency:'EUR',maximumFractionDigits:0});return low===high?fmt.format(low):fmt.format(low)+' – '+fmt.format(high);};
if(!document.querySelector('link[rel="icon"]')){const icon=document.createElement('link');icon.rel='icon';icon.type='image/svg+xml';icon.href='/favicon.svg';document.head.append(icon);}
// Display localized prices without changing the form's canonical submitted values.
for(const el of document.querySelectorAll('[data-eur-price],.pit-plan-price strong,.build-meta strong')){const m=el.textContent.trim().match(/^(?:€\s*)?(\d+)\s*€?$/);const amount=el.dataset.eurPrice?Number(el.dataset.eurPrice):m&&el.textContent.includes('€')?Number(m[1]):NaN;if(Number.isFinite(amount)&&amount>0)el.textContent=window.lcFormatEuroRange(amount,amount);}
for(const opt of document.querySelectorAll('select[name="budget"] option')){const values=opt.value.match(/\d[\d,]*/g);if(values&&opt.value.includes('€')){const nums=values.map(v=>Number(v.replaceAll(',','')));opt.textContent=nums.length===2?window.lcFormatEuroRange(...nums):window.lcFormatEuroRange(nums[0],nums[0])+'+';}}
const configForm = $('#configForm');
if (configForm) {
  const controls = {
    pages: $('#pages'), langs: $('#langs'), commerce: $('#commerce'), booking: $('#booking'),
    copywriting: $('#copywriting'), localization: $('#localization'), analytics: $('#analytics'),
    seo: $('#seo'), accessibility: $('#accessibility'), integrations: $('#integrations'), maintenance: $('#maintenance'), marketAdaptation: $('#marketAdaptation')
  };

  const quickNote=document.createElement('p');quickNote.className='micro-note';quickNote.hidden=true;$('#estimateValue').parentElement.after(quickNote);
  const scopeNotes={en:'Quickstart base: one landing page, one language, responsive design and contact form (€890). Selected upgrades are additional.',ro:'Quickstart de bază: o pagină de prezentare, o limbă, design adaptiv și formular de contact (890 €). Opțiunile selectate se adaugă la preț.',fr:'Quickstart de base : une page de présentation, une langue, un design adaptatif et un formulaire de contact (890 €). Les options sélectionnées s’ajoutent au tarif.',de:'Quickstart-Basis: eine Landingpage, eine Sprache, responsives Design und Kontaktformular (890 €). Gewählte Extras kommen hinzu.',it:'Quickstart di base: una landing page, una lingua, design responsive e modulo di contatto (890 €). Le opzioni selezionate hanno un costo aggiuntivo.',ru:'Базовый пакет Quickstart: одна посадочная страница, один язык, адаптивный дизайн и форма связи (890 €). Дополнительные опции оплачиваются отдельно.'};
  const estimate = () => {
    const pages = Number(controls.pages.value);
    const langs = Number(controls.langs.value);
    quickNote.hidden=!(pages===1&&langs===1);quickNote.textContent=scopeNotes[document.documentElement.lang]||scopeNotes.en;
    controls.localization.disabled=langs===1;
    if(langs===1)controls.localization.checked=false;
    const spec={pages,langs};
    for(const [key,control] of Object.entries(controls))if(control.type==='checkbox')spec[key]=control.checked;
    const {low,high}=window.lcPricing.estimate(spec);

    $('#pagesOut').value = pages; $('#langsOut').value = langs;
    for(const [id,value] of [['pagesOut',pages],['langsOut',langs]]){const output=document.getElementById(id);const control=id==='pagesOut'?controls.pages:controls.langs;output.setAttribute('aria-label',(control.getAttribute('aria-label')||control.id)+' '+value);}
    $('#specPages').textContent = pages; $('#specLangs').textContent = langs;
    const stateLabels = {en:['OFF','ON'],ro:['NU','DA'],fr:['NON','OUI'],de:['AUS','AN'],it:['NO','SÌ'],ru:['ВЫКЛ.','ВКЛ.']};
    const states = stateLabels[document.documentElement.lang] || stateLabels.en;
    $('#specBooking').textContent = states[Number(controls.booking.checked)];
    $('#specCommerce').textContent = states[Number(controls.commerce.checked)];
    $('#specCare').textContent = states[Number(controls.maintenance.checked)];
    window.lcDynoEstimate=[low,high];
    $('#estimateValue').textContent=window.lcFormatEuroRange(low,high);
    window.dispatchEvent(new Event('lc:estimate'));

    const featureCount = ['commerce','booking','copywriting','localization','analytics','seo','accessibility','integrations','maintenance','marketAdaptation']
      .filter(key => controls[key].checked).length;
    const complexity = Math.min(100, Math.round(12 + pages * 1.6 + featureCount * 5 + Math.max(0, langs - 1) * 3));
    const reach = Math.min(100, Math.round(8 + langs * 13 + (controls.localization.checked ? 12 : 0) + (controls.commerce.checked ? 5 : 0) + (controls.marketAdaptation.checked ? 12 : 0)));
    const load = Math.min(100, Math.round(10 + pages * 1.1 + featureCount * 4 + (controls.commerce.checked ? 12 : 0) + (controls.integrations.checked ? 16 : 0)));
    [['complexity',complexity],['reach',reach],['load',load]].forEach(([name,value]) => {
      const out = $('#' + name + 'Out');
      const bar = $('#' + name + 'Bar');
      if (out) out.textContent = value;
      if (bar) bar.style.width = value + '%';
    });
  };
  Object.values(controls).filter(Boolean).forEach(el => el.addEventListener('input', estimate));
  estimate();
  new MutationObserver(estimate).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
}

const diagnosisForm = $('#diagnosisForm');
if (diagnosisForm) {
  diagnosisForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const url = $('#diagnosisUrl')?.value.trim() || '';
    const params = new URLSearchParams({need:'Rebuild'});
    if (url) params.set('website', url);
    window.location.href = ((document.documentElement.lang==='en'?'':'/'+document.documentElement.lang)+'/contact')+'?'+params.toString();
  });
}


/* Human-readable form feedback in the selected interface language. */
const leadFeedback = {
 en:{sending:'Sending your request…',success:'Your project request has been received. We will be in touch about the next step.',error:'The request could not be sent. Please try again.'},
 ro:{sending:'Trimitem solicitarea…',success:'Am primit solicitarea pentru proiectul tău. Revenim cu detaliile pasului următor.',error:'Solicitarea nu a putut fi trimisă. Te rugăm să încerci din nou.'},
 fr:{sending:'Envoi de votre demande…',success:'Votre demande a bien été reçue. Nous vous contacterons pour la prochaine étape.',error:'Impossible d’envoyer votre demande. Veuillez réessayer.'},
 de:{sending:'Deine Anfrage wird gesendet…',success:'Deine Projektanfrage ist eingegangen. Wir melden uns zu den nächsten Schritten.',error:'Die Anfrage konnte nicht gesendet werden. Bitte versuche es erneut.'},
 it:{sending:'Invio della richiesta…',success:'Abbiamo ricevuto la tua richiesta. Ti contatteremo per il prossimo passo.',error:'Impossibile inviare la richiesta. Riprova.'},
 ru:{sending:'Отправляем заявку…',success:'Ваша заявка получена. Мы свяжемся с вами по поводу дальнейших шагов.',error:'Не удалось отправить заявку. Попробуйте ещё раз.'}
};

const leadWait = {
  en:'Please wait a minute before trying again. Your entries are still in the form.',
  ro:'Așteaptă un minut înainte să încerci din nou. Datele tale au rămas în formular.',
  fr:'Patientez une minute avant de réessayer. Vos réponses restent dans le formulaire.',
  de:'Bitte warte eine Minute und versuche es erneut. Deine Angaben bleiben im Formular.',
  it:'Attendi un minuto prima di riprovare. I dati inseriti restano nel modulo.',
  ru:'Подождите минуту и попробуйте ещё раз. Введённые данные остались в форме.'
};

const leadForm = $('#leadForm');
if (leadForm) {
  const params = new URLSearchParams(window.location.search);
  const website = params.get('website');
  const need = params.get('need');
  if (website && leadForm.elements.website) leadForm.elements.website.value = website;
  if (need && leadForm.elements.need) leadForm.elements.need.value = need;

  leadForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const status = $('#leadStatus');
    const submittedForm = e.currentTarget;
    const button = submittedForm.querySelector('button[type="submit"]');
    if(button.disabled)return;
    status.textContent = (leadFeedback[document.documentElement.lang] || leadFeedback.en).sending; button.disabled = true;
    const data = Object.fromEntries(new FormData(submittedForm).entries());
    try {
      const res = await fetch('/api/lead', {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(data)});
      if (res.status === 429 || (res.status === 503 && res.headers?.get('Retry-After') === '60')) {
        status.textContent = leadWait[document.documentElement.lang] || leadWait.en;
        return;
      }
      const json = await res.json().catch(() => ({}));
      if (!res.ok || json.ok !== true) throw new Error('Could not send the project brief.');
      status.textContent = (leadFeedback[document.documentElement.lang] || leadFeedback.en).success;
      submittedForm.reset();
    } catch (err) {
      status.textContent = (leadFeedback[document.documentElement.lang] || leadFeedback.en).error;
    } finally { button.disabled = false; }
  });
}

const rebuildSlider = $('#rebuildSlider');
if (rebuildSlider) {
  const updateRebuild = () => {
    const value = Number(rebuildSlider.value);
    const after = $('#rebuildAfter');
    const divider = $('#rebuildDivider');
    const percent = $('#rebuildPercent');
    if (after) after.style.clipPath = `inset(0 0 0 ${100 - value}%)`;
    if (divider) divider.style.left = value + '%';
    if (percent) percent.textContent = value + '%';
  };
  rebuildSlider.addEventListener('input', updateRebuild);
  updateRebuild();
}

const year = $('#year');
if (year) year.textContent = new Date().getFullYear();

/* Keep the selected tab visible without moving the document vertically. */
(()=>{const tabs=document.querySelector('.site-tabs');if(tabs){const show=()=>{const active=tabs.querySelector('[aria-current="page"]');if(!active)return;const a=active.getBoundingClientRect(),b=tabs.getBoundingClientRect();if(a.left<b.left||a.right>b.right)tabs.scrollLeft+=a.left-b.left-(b.width-a.width)/2;};requestAnimationFrame(show);new MutationObserver(()=>requestAnimationFrame(show)).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});}

})();

/* Entrance motion runs on each navigation, including touch devices. */
(()=>{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
document.body.classList.add('lc-motion-ready');
const target=document.querySelector('.page-hero .page-code,.hero-machine');
if(target){target.classList.add('lc-sweep');setTimeout(()=>target.classList.remove('lc-sweep'),1500);}
if(!('IntersectionObserver' in window))return;
const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){entry.target.classList.add('lc-card-arrival');observer.unobserve(entry.target);}}},{threshold:.12});
document.querySelectorAll('.build-card,.portfolio-tile,.mini-build,.paddock-article,.cross-spec-grid article,.pit-service-grid article,.run-step').forEach(el=>observer.observe(el));
})();

/* A short, cinematic one-time home entrance.
 * Native modal keeps keyboard focus inside; skip, Escape, reduced motion and tab hiding all close it.
 * No storage beyond a same-tab session flag; no network or audio autoplay. */
(()=>{
 if(!document.querySelector('body[data-page="home"] .hero-machine'))return;
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const words={
 en:['Skip intro','Ignition'],
 ro:['Omite introducerea','Pornire'],
 fr:['Passer l’intro','Démarrage'],
 de:['Intro überspringen','Startsequenz'],
 it:['Salta l’introduzione','Accensione'],
 ru:['Пропустить вступление','Запуск']
 };
 const t=()=>words[document.documentElement.lang]||words.en;
 const intro=document.createElement('dialog');
 intro.className='lc-ignition-intro';intro.setAttribute('aria-labelledby','lc-intro-title');
 intro.innerHTML='<div class="lc-intro-track" aria-hidden="true"></div><div class="lc-intro-body"><p id="lc-intro-title"></p><div class="lc-intro-dial" aria-hidden="true"><div class="lc-intro-ticks"></div><div class="lc-intro-rim"></div><div class="lc-intro-needle"></div><div class="lc-intro-reading"><strong>0.0</strong><small>RPM × 1000</small></div></div><div class="lc-intro-wordmark" aria-hidden="true">LAUNCH CTRL</div><div class="lc-intro-progress" aria-hidden="true"><i></i></div></div><button type="button" class="lc-intro-skip" autofocus></button>';
 document.body.append(intro);
 const skip=intro.querySelector('.lc-intro-skip'), needle=intro.querySelector('.lc-intro-needle'), reading=intro.querySelector('.lc-intro-reading strong'), bar=intro.querySelector('.lc-intro-progress i');
 let frame=0,timer=0,closeTimer=0,returnFocus=null;
 const duration=2350;
 const draw=(value,progress)=>{reading.textContent=value.toFixed(1);needle.style.transform='rotate('+(138+276*value/8)+'deg)';bar.style.transform='scaleX('+progress+')';intro.style.setProperty('--lc-sweep',progress);};
 const clear=()=>{cancelAnimationFrame(frame);clearTimeout(timer);clearTimeout(closeTimer);frame=0;timer=0;closeTimer=0;};
 const finish=(immediate=false)=>{clear();if(!intro.open)return;if(immediate){intro.close();return;}intro.classList.add('lc-intro-exit');closeTimer=setTimeout(()=>{if(intro.open)intro.close()},220);};
 const label=()=>{const w=t();skip.textContent=w[0];intro.querySelector('#lc-intro-title').textContent=w[1];if(motion.matches)finish(true);};
 function play(){
  if(motion.matches||document.hidden||intro.open||typeof intro.showModal!=='function')return;
  clear();intro.classList.remove('lc-intro-exit');returnFocus=document.activeElement;
  draw(0,0);try{intro.showModal()}catch(_){return;}
  document.dispatchEvent(new CustomEvent('lc:ignition'));
  const start=performance.now(),points=[[0,0],[.18,.9],[.43,7.8],[.56,6.6],[.7,7.9],[1,.9]];
  const animate=now=>{if(!intro.open||motion.matches||document.hidden){finish(true);return;}const f=Math.max(0,Math.min(1,(now-start)/duration));let i=1;while(i<points.length-1&&f>points[i][0])i++;const [a,x]=points[i-1],[b,y]=points[i],v=(f-a)/(b-a),ease=v*v*(3-2*v);draw(x+(y-x)*ease,f);if(f<1)frame=requestAnimationFrame(animate);else finish();};
  frame=requestAnimationFrame(animate);timer=setTimeout(()=>finish(),duration+150);
 }
 intro.addEventListener('close',()=>{clear();intro.classList.remove('lc-intro-exit');if(returnFocus&&returnFocus!==document.body&&returnFocus.isConnected)returnFocus.focus({preventScroll:true});returnFocus=null;});
 intro.addEventListener('cancel',e=>{e.preventDefault();finish(true)});
 skip.addEventListener('click',()=>finish(true));
 document.addEventListener('visibilitychange',()=>{if(document.hidden)finish(true)});
 window.addEventListener('pagehide',()=>finish(true));
 motion.addEventListener?.('change',label);new MutationObserver(label).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});label();
 // Deep links and reduced-motion devices never get an automatic interruption.
 if(motion.matches||location.hash||document.hidden)return;
 try{const key='lcIgnitionIntroSeenV2';if(!sessionStorage.getItem(key)){sessionStorage.setItem(key,'1');play();}}catch(_){/* Do not force a repeat intro when storage is disabled. */}
})();

/* Native-language accessible names; keep focused navigation visible. */
(()=>{const names={en:'English',ro:'Română',fr:'Français',de:'Deutsch',it:'Italiano',ru:'Русский'};for(const link of document.querySelectorAll('.lang[data-lang]')){const name=names[link.dataset.lang];if(name)link.setAttribute('aria-label',link.textContent.trim()+' — '+name);}
const brand=document.querySelector('.header-top a.brand');if(brand){
  // Let the link's actual visible text provide its accessible name; retain the full name on mobile.
  const label=brand.getAttribute('aria-label');if(label)brand.title=label;
  brand.removeAttribute('aria-label');
  const mark=brand.querySelector('.brand-mark');if(mark)mark.after(document.createTextNode(' '));
}
const tabs=document.querySelector('.site-tabs');if(tabs)tabs.addEventListener('focusin',e=>{const link=e.target.closest('a');if(!link)return;const a=link.getBoundingClientRect(),b=tabs.getBoundingClientRect();if(a.left<b.left)tabs.scrollLeft+=a.left-b.left;else if(a.right>b.right)tabs.scrollLeft+=a.right-b.right;});
const main=document.getElementById('main');if(main){main.setAttribute('tabindex','-1');document.querySelector('.skip-link')?.addEventListener('click',()=>{requestAnimationFrame(()=>main.focus({preventScroll:true}));});}
})();

