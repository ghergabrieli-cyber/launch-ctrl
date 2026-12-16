/* LAUNCH CTRL — lightweight runtime for prelocalized static pages. */
const $ = s=>document.querySelector(s);
const locale=document.documentElement.dataset.staticLocale;
if(locale){try{localStorage.setItem('launchCtrlLang',locale);}catch(_){}}
// Localized euro formatting, shared by estimates and the contact handoff.
const lcEuroLocales={en:'en-IE',ro:'ro-RO',fr:'fr-FR',de:'de-DE',it:'it-IT',ru:'ru-RU'};
window.lcFormatEuroRange=(low,high)=>{const fmt=new Intl.NumberFormat(lcEuroLocales[document.documentElement.lang]||'en-IE',{style:'currency',currency:'EUR',maximumFractionDigits:0});return low===high?fmt.format(low):fmt.format(low)+' – '+fmt.format(high);};
if(!document.querySelector('link[rel="icon"]')){const icon=document.createElement('link');icon.rel='icon';icon.type='image/svg+xml';icon.href='/favicon.svg';document.head.append(icon);}
// Display localized prices without changing the form's canonical submitted values.
for(const el of document.querySelectorAll('.pit-plan-price strong,.build-meta strong')){const m=el.textContent.trim().match(/^(?:€\s*)?(\d+)\s*€?$/);if(m&&el.textContent.includes('€'))el.textContent=window.lcFormatEuroRange(Number(m[1]),Number(m[1]));}
for(const opt of document.querySelectorAll('select[name="budget"] option')){const values=opt.value.match(/\d[\d,]*/g);if(values&&opt.value.includes('€')){const nums=values.map(v=>Number(v.replaceAll(',','')));opt.textContent=nums.length===2?window.lcFormatEuroRange(...nums):window.lcFormatEuroRange(nums[0],nums[0])+'+';}}
const configForm = $('#configForm');
if (configForm) {
  const controls = {
    pages: $('#pages'), langs: $('#langs'), commerce: $('#commerce'), booking: $('#booking'),
    copywriting: $('#copywriting'), localization: $('#localization'), analytics: $('#analytics'),
    seo: $('#seo'), accessibility: $('#accessibility'), integrations: $('#integrations'), maintenance: $('#maintenance')
  };

  const quickNote=document.createElement('p');quickNote.className='micro-note';quickNote.hidden=true;$('#estimateValue').parentElement.after(quickNote);
  const scopeNotes={en:'Quickstart base: one landing page, one language, responsive design and contact form (€890). Selected upgrades are additional.',ro:'Quickstart de bază: o pagină de prezentare, o limbă, design adaptiv și formular de contact (890 €). Opțiunile selectate se adaugă la preț.',fr:'Quickstart de base : une page de présentation, une langue, un design adaptatif et un formulaire de contact (890 €). Les options sélectionnées s’ajoutent au tarif.',de:'Quickstart-Basis: eine Landingpage, eine Sprache, responsives Design und Kontaktformular (890 €). Gewählte Extras kommen hinzu.',it:'Quickstart di base: una landing page, una lingua, design responsive e modulo di contatto (890 €). Le opzioni selezionate hanno un costo aggiuntivo.',ru:'Базовый пакет Quickstart: одна посадочная страница, один язык, адаптивный дизайн и форма связи (890 €). Дополнительные опции оплачиваются отдельно.'};
  const estimate = () => {
    const pages = Number(controls.pages.value);
    const langs = Number(controls.langs.value);
    quickNote.hidden=!(pages===1&&langs===1);quickNote.textContent=scopeNotes[document.documentElement.lang]||scopeNotes.en;
    let low = 620 + pages * 105;
    let high = 880 + pages * 165;
    if(pages===1&&langs===1){low=890;high=890;}
    const add = (on, l, h) => { if (on) { low += l; high += h; } };
    if (langs > 1) { low += (langs - 1) * (240 + pages * 18); high += (langs - 1) * (420 + pages * 30); }
    add(controls.commerce.checked, 850, 1800);
    add(controls.booking.checked, 280, 650);
    add(controls.copywriting.checked, 350, 950);
    add(controls.localization.checked, Math.max(0, langs - 1) * 190, Math.max(0, langs - 1) * 460);
    add(controls.analytics.checked, 80, 180);
    add(controls.seo.checked, 160, 420);
    add(controls.accessibility.checked, 140, 380);
    add(controls.integrations.checked, 420, 1400);
    if (pages > 15) { low += 650; high += 1100; }

    $('#pagesOut').value = pages; $('#langsOut').value = langs;
    for(const [id,value] of [['pagesOut',pages],['langsOut',langs]]){const output=document.getElementById(id);const control=id==='pagesOut'?controls.pages:controls.langs;output.setAttribute('aria-label',(control.getAttribute('aria-label')||control.id)+' '+value);}
    $('#specPages').textContent = pages; $('#specLangs').textContent = langs;
    const stateLabels = {en:['OFF','ON'],ro:['NU','DA'],fr:['NON','OUI'],de:['AUS','AN'],it:['NO','SÌ'],ru:['ВЫКЛ.','ВКЛ.']};
    const states = stateLabels[document.documentElement.lang] || stateLabels.en;
    $('#specBooking').textContent = states[Number(controls.booking.checked)];
    $('#specCommerce').textContent = states[Number(controls.commerce.checked)];
    $('#specCare').textContent = states[Number(controls.maintenance.checked)];
    const rounded=n=>n===890?890:Math.round(n/50)*50;
    window.lcDynoEstimate=[rounded(low),rounded(high)];
    $('#estimateValue').textContent=window.lcFormatEuroRange(...window.lcDynoEstimate);

    const featureCount = ['commerce','booking','copywriting','localization','analytics','seo','accessibility','integrations','maintenance']
      .filter(key => controls[key].checked).length;
    const complexity = Math.min(100, Math.round(12 + pages * 1.6 + featureCount * 5 + Math.max(0, langs - 1) * 3));
    const reach = Math.min(100, Math.round(8 + langs * 13 + (controls.localization.checked ? 12 : 0) + (controls.commerce.checked ? 5 : 0)));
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
 ru:{sending:'Отправляем заявку…',success:'Ваша заявка получена. Мы свяжемся с вами по поводу дальнейших шагов.',error:'Не удалось отправить заявку. Попробуйте еще раз.'}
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
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || 'Could not send the project brief.');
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
if(document.body.dataset.page==='home'&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){try{if(!sessionStorage.getItem('lcIgnitionSeen')){sessionStorage.setItem('lcIgnitionSeen','1');document.body.classList.add('lc-ignition');}}catch(_){}}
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

/* Visible gauge ignition: animate the actual needle and RPM, not the entire hero. */
(()=>{const hero=document.querySelector('body[data-page="home"] .hero-machine');if(!hero)return;
const gauge=hero.querySelector('.gauge-ring'),needle=hero.querySelector('.gauge-needle'),rpm=hero.querySelector('.gauge-center strong');if(!gauge||!needle||!rpm)return;
const button=document.createElement('button');button.type='button';button.className='lc-replay';hero.querySelector('.gauge-card').append(button);
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const text={en:['Replay ignition','Animations disabled by device'],ro:['Repornește animația','Animații dezactivate pe dispozitiv'],fr:['Relancer l’animation','Animations désactivées sur l’appareil'],de:['Animation wiederholen','Animationen am Gerät deaktiviert'],it:['Riproduci animazione','Animazioni disattivate sul dispositivo'],ru:['Повторить анимацию','Анимации отключены на устройстве']};
let frame=0,observer;const idle=.9;
const draw=value=>{needle.style.transform='rotate('+(-145+203*value/7.2)+'deg)';rpm.textContent=value.toFixed(1);};
const reset=()=>{if(frame)cancelAnimationFrame(frame);frame=0;hero.classList.remove('lc-ignition-active');draw(idle);};
const label=()=>{button.textContent=(text[document.documentElement.lang]||text.en)[motion.matches?1:0];button.disabled=motion.matches;if(motion.matches)reset();};reset();label();motion.addEventListener?.('change',label);new MutationObserver(label).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
const replay=()=>{if(motion.matches||document.hidden)return;observer?.disconnect();reset();let start=null;
hero.classList.add('lc-ignition-active');document.dispatchEvent(new CustomEvent('lc:ignition'));
const points=[[0,0],[.10,.35],[.24,1.1],[.48,7.8],[.58,6.3],[.77,1.8],[1,idle]];
const render=now=>{if(motion.matches||document.hidden){reset();return;}if(start===null)start=now;const t=Math.min(1,(now-start)/2800);
let i=1;while(i<points.length-1&&t>points[i][0])i++;const [a,x]=points[i-1],[b,y]=points[i];const f=(t-a)/(b-a),ease=f*f*(3-2*f);draw(x+(y-x)*ease);
if(t<1)frame=requestAnimationFrame(render);else reset();};frame=requestAnimationFrame(render);};
button.addEventListener('click',replay);
document.addEventListener('visibilitychange',()=>{if(document.hidden)reset()});
window.addEventListener('pagehide',reset);
if('IntersectionObserver' in window){observer=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)&&!motion.matches)replay()},{threshold:.6});observer.observe(gauge);}
})();

/* Native-language accessible names; keep focused navigation visible. */
(()=>{const names={en:'English',ro:'Română',fr:'Français',de:'Deutsch',it:'Italiano',ru:'Русский'};for(const link of document.querySelectorAll('.lang[data-lang]')){const name=names[link.dataset.lang];if(name)link.setAttribute('aria-label',name);}
const tabs=document.querySelector('.site-tabs');if(tabs)tabs.addEventListener('focusin',e=>{const link=e.target.closest('a');if(!link)return;const a=link.getBoundingClientRect(),b=tabs.getBoundingClientRect();if(a.left<b.left)tabs.scrollLeft+=a.left-b.left;else if(a.right>b.right)tabs.scrollLeft+=a.right-b.right;});
const main=document.getElementById('main');if(main){main.setAttribute('tabindex','-1');document.querySelector('.skip-link')?.addEventListener('click',()=>{requestAnimationFrame(()=>main.focus({preventScroll:true}));});}
})();
