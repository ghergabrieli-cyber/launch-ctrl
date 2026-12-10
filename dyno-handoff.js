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
  const config=byId('configForm');
  const words={"en":["THE DYNO 2.0","Live website preview","Illustrative layout — not a finished design.","Home","Content pages","Shop","Booking","Contact","Recommended route","Compare packages","Choose","Quickstart","Focused site","Full Build","Custom business site","Cross-Border","Multilingual site","Shop Build","Online store","Full Spec","Advanced integrations","FAST LANE","Request priority scheduling","Subject to availability and scope; no guaranteed deadline or surcharge included.","Selected","Languages","Priority requested","Pages"],"ro":["THE DYNO 2.0","Previzualizare live","Structură orientativă — nu un design final.","Acasă","Pagini de conținut","Magazin","Programări","Contact","Pachet recomandat","Compară pachetele","Alege","Start rapid","Site compact","Site complet","Site personalizat","Internațional","Site multilingv","Magazin online","Comerț electronic","Soluție complexă","Integrări avansate","FAST LANE","Solicită programare prioritară","În funcție de disponibilitate și complexitate; fără termen garantat sau supliment inclus.","Selectat","Limbi","Prioritate solicitată","Pagini"],"fr":["THE DYNO 2.0","Aperçu en direct","Structure indicative — ce n’est pas le design final.","Accueil","Pages de contenu","Boutique","Réservations","Contact","Offre recommandée","Comparer les offres","Choisir","Démarrage rapide","Site ciblé","Site complet","Site sur mesure","International","Site multilingue","Boutique en ligne","Commerce en ligne","Solution sur mesure","Intégrations avancées","FAST LANE","Demander une priorité","Selon disponibilité et périmètre ; aucun délai garanti ni supplément inclus.","Sélectionné","Langues","Priorité demandée","Pages"],"de":["THE DYNO 2.0","Live-Vorschau","Beispielstruktur — kein fertiges Design.","Startseite","Inhaltsseiten","Shop","Buchung","Kontakt","Empfohlenes Paket","Pakete vergleichen","Auswählen","Schnellstart","Kompakte Website","Komplette Website","Individuelle Website","International","Mehrsprachige Website","Onlineshop","Onlinehandel","Individuallösung","Erweiterte Integrationen","FAST LANE","Priorisierte Planung anfragen","Nach Verfügbarkeit und Umfang; keine garantierte Frist oder enthaltenen Aufpreise.","Ausgewählt","Sprachen","Priorität angefragt","Seiten"],"it":["THE DYNO 2.0","Anteprima dal vivo","Struttura indicativa — non è il design finale.","Home","Pagine di contenuto","Negozio","Prenotazioni","Contatti","Pacchetto consigliato","Confronta i pacchetti","Scegli","Avvio rapido","Sito essenziale","Sito completo","Sito personalizzato","Internazionale","Sito multilingue","Negozio online","Commercio online","Soluzione su misura","Integrazioni avanzate","FAST LANE","Richiedi priorità","Secondo disponibilità e portata; nessuna scadenza garantita o supplemento incluso.","Selezionato","Lingue","Priorità richiesta","Pagine"],"ru":["ДИНО 2.0","Предпросмотр сайта","Пример структуры — не окончательный дизайн.","Главная","Страницы контента","Магазин","Запись","Контакты","Рекомендуемый пакет","Сравнить пакеты","Выбрать","Быстрый старт","Компактный сайт","Полноценный сайт","Индивидуальный сайт","Международный проект","Многоязычный сайт","Интернет-магазин","Электронная торговля","Индивидуальное решение","Расширенные интеграции","ФАСТ-ЛЕЙН","Запросить приоритет","Зависит от доступности и объема работ; сроки не гарантированы, доплата не включена.","Выбрано","Языки","Запрошен приоритет","Страницы"]};
  const packages=['Quickstart','Full Build','Cross-Border','Shop Build','Full Spec'];
  const recommend=()=>byId('integrations')?.checked?'Full Spec':byId('commerce')?.checked?'Shop Build':Number(byId('langs')?.value)>1?'Cross-Border':Number(byId('pages')?.value)<=3&&!byId('booking')?.checked?'Quickstart':'Full Build';
  let chosen=null;
  if(config){
    const preset=new URLSearchParams(location.search).get('package');
    if(packages.includes(preset)){const initial={'Quickstart':[3,1],'Full Build':[6,1],'Cross-Border':[6,2],'Shop Build':[6,1],'Full Spec':[10,1]}[preset];byId('pages').value=initial[0];byId('langs').value=initial[1];if(preset==='Shop Build')byId('commerce').checked=true;if(preset==='Full Spec')byId('integrations').checked=true;config.dispatchEvent(new Event('input',{bubbles:true}));byId('pages').dispatchEvent(new Event('input',{bubbles:true}));chosen=preset;}

    const panel=document.createElement('section');
    panel.className='dy2';panel.setAttribute('aria-label','THE DYNO 2.0');
    panel.innerHTML='<header><span class="dy2-kicker"></span><h2 class="dy2-title"></h2><p class="dy2-note"></p></header><div class="dy2-layout"><div class="dy2-preview"><div class="dy2-browser"><i></i><i></i><i></i><span>LAUNCH CTRL</span></div><div class="dy2-screen"><div class="dy2-nav"></div><div class="dy2-hero"><strong>LAUNCH CTRL</strong><span></span><i></i></div><div class="dy2-blocks"></div></div></div><div class="dy2-choice"><p class="dy2-recommend"></p><strong class="dy2-recname"></strong><p class="dy2-summary"></p><label class="dy2-fast"><input type="checkbox" id="dy2Fast"><span></span></label><small class="dy2-terms"></small></div></div><h3 class="dy2-compare"></h3><div class="dy2-packages"></div>';
    config.closest('.configurator').after(panel);
    const style=document.createElement('style');style.textContent='.dy2{margin-top:2rem;padding:clamp(1rem,3vw,2rem);border:1px solid #39424b;background:#0b0e12;color:#eee}.dy2-kicker{color:#d7ff2f;font-weight:900;letter-spacing:.15em;font-size:.75rem}.dy2-title{font-size:clamp(2rem,4vw,3rem)!important;margin: .5rem 0!important}.dy2-note,.dy2-terms,.dy2-summary{color:#aab3bc}.dy2-layout{display:grid;grid-template-columns:1.2fr 1fr;gap:1rem;margin:1.2rem 0}.dy2-preview,.dy2-choice{border:1px solid #343b44;padding:1rem;min-width:0}.dy2-browser{display:flex;align-items:center;gap:.35rem;margin-bottom:.6rem;font-size:.65rem}.dy2-browser i{width:.5rem;height:.5rem;background:#d7ff2f;border-radius:50%}.dy2-browser span{margin-left:auto}.dy2-screen{background:#151a20;padding:.8rem;border:1px solid #333}.dy2-nav{display:flex;flex-wrap:wrap;gap:.35rem}.dy2-nav span,.dy2-blocks span{padding:.35rem .5rem;border:1px solid #46515b;font-size:.7rem;overflow-wrap:anywhere}.dy2-hero{min-height:90px;display:grid;align-content:center;gap:.5rem;padding:1rem;background:linear-gradient(125deg,#232c34,#101418);margin:.7rem 0}.dy2-hero strong{font-size:1.25rem}.dy2-hero span{height:5px;width:70%;background:#68717a}.dy2-hero i{width:50px;height:7px;background:#d7ff2f}.dy2-blocks{display:flex;flex-wrap:wrap;gap:.3rem}.dy2-choice{display:grid;align-content:start;gap:.6rem}.dy2-recname{color:#d7ff2f;font-size:1.5rem}.dy2-fast{display:flex;gap:.6rem;align-items:center;font-weight:800}.dy2-fast input{width:auto;accent-color:#d7ff2f}.dy2-packages{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(150px,100%),1fr));gap:.6rem}.dy2-package{display:grid;gap:.5rem;padding:.8rem;border:1px solid #434c55;background:#11161b}.dy2-package[aria-current=true]{border-color:#d7ff2f}.dy2-package button{width:100%;padding:.55rem;border:1px solid #6c762e;background:#22291a;color:#d7ff2f;cursor:pointer;font:inherit}.dy2-package button:focus-visible{outline:2px solid #fff}.dy2-package small{color:#aab3bc}@media(max-width:680px){.dy2-layout{grid-template-columns:1fr}}';document.head.append(style);
    const q=s=>panel.querySelector(s); const put=(s,v)=>q(s).textContent=v;
    function render(){
      const w=words[document.documentElement.lang]||words.en;
      const rec=recommend();const pages=Number(byId('pages').value),langs=Number(byId('langs').value);
      put('.dy2-kicker',w[0]);put('.dy2-title',w[1]);put('.dy2-note',w[2]);put('.dy2-recommend',w[8]);put('.dy2-recname',w[11+packages.indexOf(rec)*2]);put('.dy2-summary',pages+' '+(pages===1?({en:'page',ro:'pagină',fr:'page',de:'Seite',it:'pagina',ru:'страница'}[document.documentElement.lang]||w[27]):w[27])+' · '+langs+' '+(langs===1?({en:'language',ro:'limbă',fr:'langue',de:'Sprache',it:'lingua',ru:'язык'}[document.documentElement.lang]||w[25]):w[25]));put('.dy2-fast span',w[21]+' / '+w[22]);put('.dy2-terms',w[23]);put('.dy2-compare',w[9]);
      const fill=(selector,items)=>{const area=q(selector);area.replaceChildren(...items.map(t=>{const el=document.createElement('span');el.textContent=t;return el;}));};
      fill('.dy2-nav',[w[3],...(pages>2?[w[4]]:[]),...(byId('commerce').checked?[w[5]]:[]),...(byId('booking').checked?[w[6]]:[]),...(pages>1?[w[7]]:[])]);
      fill('.dy2-blocks',[w[3],...(pages>2?[w[4]+' × '+(pages-2)]:[]),...(byId('commerce').checked?[w[5]]:[]),...(byId('booking').checked?[w[6]]:[]),...(pages>1?[w[7]]:[])]);
      q('.dy2-packages').replaceChildren(...packages.map((p,i)=>{const card=document.createElement('article');card.className='dy2-package';card.setAttribute('aria-current',String(p===(chosen||rec)));const name=document.createElement('strong');name.textContent=w[11+i*2];const detail=document.createElement('small');detail.textContent=w[12+i*2];const button=document.createElement('button');button.type='button';button.textContent=p===(chosen||rec)?w[24]:w[10];button.setAttribute('aria-pressed',String(p===(chosen||rec)));button.addEventListener('click',()=>{chosen=p;render();});card.append(name,detail,button);return card;}));
    }
    config.addEventListener('input',()=>{chosen=null;render();});new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});render();
  }
  const buildQuote=document.querySelector('.spec-sheet a[href*="contact"]');
  if(buildQuote&&byId('configForm')){
    buildQuote.addEventListener('click',()=>{
      const count=id=>Number(byId(id)?.value)||1;
      const selected=Object.entries(fmt).filter(([id])=>byId(id)?.checked).map(([,label])=>label);
      const spec={
        pages:count('pages'),langs:count('langs'),features:selected,
        estimate:clean(byId('estimateValue')?.textContent),
        need:chosen||recommend(),fastLane:!!byId('dy2Fast')?.checked
      };
      try{sessionStorage.setItem(storageKey,JSON.stringify(spec))}catch(e){}
    });
    buildQuote.href='./contact.html?source=dyno';
  }
  const form=byId('leadForm');
  if(!form)return;
  const careQuery=new URLSearchParams(location.search);
  const care=careQuery.get('care');
  // An explicitly requested service must not inherit stale DYNO selections.
  if(careQuery.has('need') && careQuery.get('need')!=='Pit Crew')return;
  if(careQuery.get('need')==='Pit Crew'&&!care)return;
  if(careQuery.get('need')==='Pit Crew' && ['Essential','Growth','Performance'].includes(care)){
    const labels={en:'Requested PIT CREW monthly plan',ro:'Plan lunar PIT CREW solicitat',fr:'Forfait mensuel PIT CREW demandé',de:'Gewünschtes monatliches PIT CREW-Paket',it:'Piano mensile PIT CREW richiesto',ru:'Запрошенный ежемесячный план PIT CREW'};
    if(form.elements.need)form.elements.need.value='Pit Crew';
    if(form.elements.notes&&!form.elements.notes.value)form.elements.notes.value=(labels[document.documentElement.lang]||labels.en)+': '+care;
    return;
  }
  if(careQuery.get('source')!=='dyno')return;
  let draft;
  try{draft=JSON.parse(sessionStorage.getItem(storageKey)||'null')}catch(e){}
  if(!draft||!Number.isFinite(draft.pages)||!Array.isArray(draft.features)||!packages.includes(draft.need))return;
  // Do not override URL-provided selections or the visitor's edits.
  const qs=new URLSearchParams(location.search);
  if(!qs.has('need')&&form.elements.need)form.elements.need.value=draft.need;
  if(form.elements.pages&&!form.elements.pages.value)form.elements.pages.value=draft.pages;
  if(form.elements.languages&&!form.elements.languages.value)form.elements.languages.value=String(draft.langs)+' selected';
  if(form.elements.features&&!form.elements.features.value)form.elements.features.value=draft.features.join(', ')||'Standard website';
  if(form.elements.notes&&!form.elements.notes.value){
    form.elements.notes.value='LAUNCH CTRL DYNO / requested specification\n'+
      'Pages: '+draft.pages+'\nLanguages: '+draft.langs+'\nSelected upgrades: '+(draft.features.join(', ')||'None')+
      '\nIllustrative estimate shown: '+draft.estimate+(draft.fastLane?'\nFAST LANE: priority scheduling requested (subject to availability).':'')+'\n\nFinal scope and pricing subject to review.';
  }
  const banner=document.createElement('p');
  banner.className='dyno-transfer-notice';
  const notice = {"en":"DYNO SPEC LOADED — your selected pages, languages and upgrades are included below. Review or edit them before sending.","ro":"CONFIGURAȚIE DYNO ÎNCĂRCATĂ — paginile, limbile și opțiunile selectate sunt incluse mai jos. Verifică sau modifică detaliile înainte de trimitere.","fr":"CONFIGURATION DYNO CHARGÉE — les pages, langues et options sélectionnées figurent ci-dessous. Vérifiez ou modifiez les détails avant l’envoi.","de":"DYNO-KONFIGURATION GELADEN — die ausgewählten Seiten, Sprachen und Funktionen sind unten eingetragen. Prüfe oder bearbeite sie vor dem Absenden.","it":"CONFIGURAZIONE DYNO CARICATA — le pagine, le lingue e le funzionalità selezionate sono riportate qui sotto. Verifica o modifica i dettagli prima dell’invio.","ru":"КОНФИГУРАЦИЯ DYNO ЗАГРУЖЕНА — выбранные страницы, языки и функции указаны ниже. Проверьте или измените данные перед отправкой."};
  const renderNotice=()=>{banner.textContent=notice[document.documentElement.lang]||notice.en;};
  renderNotice();
  new MutationObserver(renderNotice).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  form.prepend(banner);
  // app.js resets the form only after the server accepts the lead.
  // Use that event instead of matching an English status message.
  form.addEventListener('reset',()=>{
    try{sessionStorage.removeItem(storageKey)}catch(e){}
    banner.remove();
  });
})();
