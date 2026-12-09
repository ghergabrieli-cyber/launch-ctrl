/* LAUNCH CTRL — DYNO -> CONTACT. Preserves visitor-selected build specs.
 * No tracking, no network requests; saved only in same-tab sessionStorage.
 */
(() => {
  const storageKey='launchCtrlDraftSpecV1';
  const byId=id=>document.getElementById(id);
  const fmt={
    commerce:'E-commerce',booking:'Booking engine',copywriting:'Copywriting',
    localization:'Localization',analytics:'Analytics',seo:'SEO foundations',
    accessibility:'Accessibility',integrations:'Integrations',maintenance:'PIT CREW care'
  };
  const clean=v=>String(v||'').trim();
  const buildQuote=document.querySelector('.spec-sheet a[href*="contact"]');
  if(buildQuote&&byId('configForm')){
    buildQuote.addEventListener('click',()=>{
      const count=id=>Number(byId(id)?.value)||1;
      const selected=Object.entries(fmt).filter(([id])=>byId(id)?.checked).map(([,label])=>label);
      const spec={
        pages:count('pages'),langs:count('langs'),features:selected,
        estimate:clean(byId('estimateValue')?.textContent),
        need:selected.includes('E-commerce')?'Shop Build':selected.includes('Integrations')?'Full Spec':'Full Build'
      };
      try{sessionStorage.setItem(storageKey,JSON.stringify(spec))}catch(e){}
    });
    buildQuote.setAttribute('aria-label','Request a quote with your selected DYNO specifications');
  }
  const form=byId('leadForm');
  if(!form)return;
  let draft;
  try{draft=JSON.parse(sessionStorage.getItem(storageKey)||'null')}catch(e){}
  if(!draft||!Number.isFinite(draft.pages))return;
  // Do not override URL-provided selections or the visitor's edits.
  const qs=new URLSearchParams(location.search);
  if(!qs.has('need')&&form.elements.need)form.elements.need.value=draft.need;
  if(form.elements.pages&&!form.elements.pages.value)form.elements.pages.value=draft.pages;
  if(form.elements.languages&&!form.elements.languages.value)form.elements.languages.value=String(draft.langs)+' selected';
  if(form.elements.features&&!form.elements.features.value)form.elements.features.value=draft.features.join(', ')||'Standard website';
  if(form.elements.notes&&!form.elements.notes.value){
    form.elements.notes.value='LAUNCH CTRL DYNO / requested specification\n'+
      'Pages: '+draft.pages+'\nLanguages: '+draft.langs+'\nSelected upgrades: '+(draft.features.join(', ')||'None')+
      '\nIllustrative estimate shown: '+draft.estimate+'\n\nFinal scope and pricing subject to review.';
  }
  const banner=document.createElement('p');
  banner.className='dyno-transfer-notice';
  banner.textContent='DYNO SPEC LOADED — your selected pages, languages and upgrades are included below. Review or edit them before sending.';
  form.prepend(banner);
  form.addEventListener('submit',()=>{
    // Only clear after successful delivery; app.js controls network handling.
  });
  const status=byId('leadStatus');
  if(status){
    const obs=new MutationObserver(()=>{
      if(status.textContent.includes('Build request received.')){
        try{sessionStorage.removeItem(storageKey)}catch(e){}
        obs.disconnect();
      }
    });
    obs.observe(status,{childList:true,characterData:true,subtree:true});
  }
})();
