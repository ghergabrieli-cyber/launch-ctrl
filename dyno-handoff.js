/* LAUNCH CTRL — DYNO -> CONTACT. Preserves visitor-selected build specs.
 * No tracking, no network requests; saved only in same-tab sessionStorage.
 */
(() => {
  const storageKey='launchCtrlDraftSpecV1';
  const byId=id=>document.getElementById(id);
  const fmt={
    commerce:'E-commerce',booking:'Booking engine',copywriting:'Copywriting',
    localization:'Localization',analytics:'Analytics',seo:'SEO foundations',
    accessibility:'Accessibility',integrations:'Integrations',maintenance:'PIT CREW care',marketAdaptation:'Market adaptation'
  };
  const clean=v=>String(v||'').trim();
  const config=byId('configForm');
  const words={"en":["THE DYNO 2.0","Live website preview","Illustrative layout — not a finished design.","Home","Content pages","Shop","Booking","Contact","Recommended route","Compare packages","Choose","Quickstart","Focused site","Full Build","Custom business site","Cross-Border","Multilingual site","Shop Build","Online store","Full Spec","Advanced integrations","FAST LANE","Request priority scheduling","Subject to availability and scope; no guaranteed deadline or surcharge included.","Selected","Languages","Priority requested","Pages"],"ro":["THE DYNO 2.0","Previzualizare live","Structură orientativă — nu un design final.","Acasă","Pagini de conținut","Magazin","Programări","Contact","Pachet recomandat","Compară pachetele","Alege","Start rapid","Site compact","Site complet","Site personalizat","Internațional","Site multilingv","Magazin online","Comerț electronic","Soluție complexă","Integrări avansate","FAST LANE","Solicită programare prioritară","În funcție de disponibilitate și complexitate; fără termen garantat sau supliment inclus.","Selectat","Limbi","Prioritate solicitată","Pagini"],"fr":["THE DYNO 2.0","Aperçu en direct","Structure indicative — ce n’est pas le design final.","Accueil","Pages de contenu","Boutique","Réservations","Contact","Offre recommandée","Comparer les offres","Choisir","Démarrage rapide","Site ciblé","Site complet","Site sur mesure","International","Site multilingue","Boutique en ligne","Commerce en ligne","Solution sur mesure","Intégrations avancées","FAST LANE","Demander une priorité","Selon disponibilité et périmètre ; aucun délai garanti ni supplément inclus.","Sélectionné","Langues","Priorité demandée","Pages"],"de":["THE DYNO 2.0","Live-Vorschau","Beispielstruktur — kein fertiges Design.","Startseite","Inhaltsseiten","Shop","Buchung","Kontakt","Empfohlenes Paket","Pakete vergleichen","Auswählen","Schnellstart","Kompakte Website","Komplette Website","Individuelle Website","International","Mehrsprachige Website","Onlineshop","Onlinehandel","Individuallösung","Erweiterte Integrationen","FAST LANE","Priorisierte Planung anfragen","Nach Verfügbarkeit und Umfang; keine garantierte Frist oder enthaltenen Aufpreise.","Ausgewählt","Sprachen","Priorität angefragt","Seiten"],"it":["THE DYNO 2.0","Anteprima dal vivo","Struttura indicativa — non è il design finale.","Home","Pagine di contenuto","Negozio","Prenotazioni","Contatti","Pacchetto consigliato","Confronta i pacchetti","Scegli","Avvio rapido","Sito essenziale","Sito completo","Sito personalizzato","Internazionale","Sito multilingue","Negozio online","Commercio online","Soluzione su misura","Integrazioni avanzate","FAST LANE","Richiedi priorità","Secondo disponibilità e portata; nessuna scadenza garantita o supplemento incluso.","Selezionato","Lingue","Priorità richiesta","Pagine"],"ru":["ДИНО 2.0","Предпросмотр сайта","Пример структуры — не окончательный дизайн.","Главная","Страницы контента","Магазин","Запись","Контакты","Рекомендуемый пакет","Сравнить пакеты","Выбрать","Быстрый старт","Компактный сайт","Полноценный сайт","Индивидуальный сайт","Международный проект","Многоязычный сайт","Интернет-магазин","Электронная торговля","Индивидуальное решение","Расширенные интеграции","ФАСТ-ЛЕЙН","Запросить приоритет","Зависит от доступности и объема работ; сроки не гарантированы, доплата не включена.","Выбрано","Языки","Запрошен приоритет","Страницы"]};
  const packages=['Quickstart','Full Build','Cross-Border','Shop Build','Full Spec'];
  const recommend=()=>byId('integrations')?.checked?'Full Spec':byId('commerce')?.checked?'Shop Build':Number(byId('langs')?.value)>1?'Cross-Border':Number(byId('pages')?.value)===1?'Quickstart':'Full Build';
  let chosen=null; window.lcDynoSelection=()=>chosen;
  if(config){
    const applyPreset=(p)=>{
      const initial={'Quickstart':[1,1],'Full Build':[6,1],'Cross-Border':[6,2],'Shop Build':[6,1],'Full Spec':[10,1]}[p];
      if(!initial)return;
      byId('pages').value=initial[0];byId('langs').value=initial[1];
      for(const id of Object.keys(fmt))byId(id).checked=false;
      byId('commerce').checked=p==='Shop Build';byId('integrations').checked=p==='Full Spec';
      byId('pages').dispatchEvent(new Event('input',{bubbles:true}));
      chosen=p;
    };
    const preset=new URLSearchParams(location.search).get('package');
    if(packages.includes(preset))applyPreset(preset);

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
      q('.dy2-packages').replaceChildren(...packages.map((p,i)=>{const card=document.createElement('article');card.className='dy2-package';card.setAttribute('aria-current',String(p===(chosen||rec)));const name=document.createElement('strong');name.textContent=w[11+i*2];const detail=document.createElement('small');detail.textContent=w[12+i*2];const button=document.createElement('button');button.type='button';button.textContent=p===(chosen||rec)?w[24]:w[10];button.setAttribute('aria-pressed',String(p===(chosen||rec)));button.setAttribute('aria-label',button.textContent+' — '+name.textContent);button.addEventListener('click',()=>{applyPreset(p);render();q('.dy2-packages').children[i]?.querySelector('button')?.focus({preventScroll:true});});card.append(name,detail,button);return card;}));
    }
    window.lcRestoreDynoSelection=(p)=>{chosen=packages.includes(p)?p:null;render();}; config.addEventListener('input',()=>{chosen=null;render();});new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});render();
  }
  const buildQuote=document.querySelector('.spec-sheet a[href*="contact"]');
  if(buildQuote&&byId('configForm')){
    buildQuote.addEventListener('click',()=>{
      const count=id=>Number(byId(id)?.value)||1;
      const selected=Object.entries(fmt).filter(([id])=>byId(id)?.checked).map(([,label])=>label);
      const spec={
        pages:count('pages'),langs:count('langs'),features:selected,
        estimate:clean(byId('estimateValue')?.textContent),estimateBounds:window.lcDynoEstimate?.slice(),
        need:chosen||recommend(),fastLane:!!byId('dy2Fast')?.checked
      };
      try{sessionStorage.setItem(storageKey,JSON.stringify(spec))}catch(e){}
    });
    buildQuote.href=((document.documentElement.lang==='en'?'':'/'+document.documentElement.lang)+'/contact')+'?source=dyno';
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
  const transferWords={"en":["Requested specification","Pages","Languages","Selected features","None","Indicative estimate","Priority scheduling requested (subject to availability).","Final scope and pricing subject to review.","Privacy Policy","English, Romanian, French, German, Italian and Russian are available for client projects. Where required, commercial copy is reviewed by a proficient speaker before publication."],"ro":["Configurație solicitată","Pagini","Limbi","Funcționalități selectate","Niciuna","Estimare orientativă","Programare prioritară solicitată (în funcție de disponibilitate).","Oferta finală se stabilește după analiza proiectului.","Politica de confidențialitate","Realizăm proiecte în engleză, română, franceză, germană, italiană și rusă. La nevoie, textele comerciale sunt verificate de un vorbitor competent înainte de publicare."],"fr":["Configuration demandée","Pages","Langues","Fonctionnalités sélectionnées","Aucune","Estimation indicative","Priorité demandée (selon disponibilité).","Le périmètre et le tarif définitifs sont établis après analyse.","Politique de confidentialité","Nous réalisons des projets en anglais, roumain, français, allemand, italien et russe. Si nécessaire, les textes commerciaux sont relus par une personne maîtrisant la langue avant publication."],"de":["Angefragte Konfiguration","Seiten","Sprachen","Gewählte Funktionen","Keine","Unverbindliche Kostenschätzung","Priorisierte Planung angefragt (nach Verfügbarkeit).","Endgültiger Umfang und Preis nach Projektprüfung.","Datenschutzhinweise","Wir realisieren Projekte auf Englisch, Rumänisch, Französisch, Deutsch, Italienisch und Russisch. Bei Bedarf werden die Texte vor Veröffentlichung sprachlich geprüft."],"it":["Configurazione richiesta","Pagine","Lingue","Funzionalità selezionate","Nessuna","Stima indicativa","Priorità richiesta (secondo disponibilità).","Ambito e prezzo definitivi dopo l’analisi.","Informativa sulla privacy","Realizziamo progetti in inglese, rumeno, francese, tedesco, italiano e russo. Se necessario, i testi commerciali vengono verificati da chi padroneggia la lingua prima della pubblicazione."],"ru":["Запрошенная конфигурация","Страницы","Языки","Выбранные функции","Нет","Предварительная оценка","Запрошен приоритет (при наличии возможности).","Итоговый объём и стоимость определяются после анализа проекта.","Политика конфиденциальности","Мы создаём проекты на английском, румынском, французском, немецком, итальянском и русском языках. При необходимости тексты проверяет специалист, владеющий языком, до публикации."]};
  const featureWords={"en":["E-commerce","Booking engine","Copywriting","Localization","Analytics","SEO foundations","Accessibility","Integrations","PIT CREW care","Market adaptation"],"ro":["Comerț electronic","Programări","Redactare texte","Localizare","Analiză trafic","SEO de bază","Accesibilitate","Integrări","Mentenanță PIT CREW","Adaptare comercială"],"fr":["Commerce en ligne","Réservations","Rédaction","Localisation","Analyse","Bases SEO","Accessibilité","Intégrations","Maintenance PIT CREW","Adaptation commerciale"],"de":["Onlinehandel","Buchungen","Texterstellung","Lokalisierung","Webanalyse","SEO-Grundlagen","Barrierefreiheit","Integrationen","PIT CREW-Betreuung","Marktanpassung"],"it":["Commercio online","Prenotazioni","Redazione testi","Localizzazione","Analisi","Basi SEO","Accessibilità","Integrazioni","Manutenzione PIT CREW","Adattamento commerciale"],"ru":["Электронная торговля","Запись","Подготовка текстов","Локализация","Аналитика","Основы SEO","Доступность","Интеграции","Обслуживание ПИТ-КРЮ","Адаптация для рынка"]};
  let rendered={}, draftActive=true;
  function renderDraft(){if(!draftActive)return;const lang=document.documentElement.lang;const t=transferWords[lang]||transferWords.en;const f=featureWords[lang]||featureWords.en;const selected=draft.features.map(x=>f[featureWords.en.indexOf(x)]||x).join(', ')||t[4];
    const fields={languages:String(draft.langs),features:selected,notes:'LAUNCH CTRL / '+(lang==='ru'?'ДИНО':'DYNO')+' — '+t[0]+'\n'+t[1]+': '+draft.pages+'\n'+t[2]+': '+draft.langs+'\n'+t[3]+': '+selected+'\n'+t[5]+': '+(Array.isArray(draft.estimateBounds)&&draft.estimateBounds.length===2&&draft.estimateBounds.every(Number.isFinite)&&typeof window.lcFormatEuroRange==='function'?window.lcFormatEuroRange(...draft.estimateBounds):draft.estimate)+(draft.fastLane?'\n'+(lang==='ru'?'ФАСТ-ЛЕЙН':'FAST LANE')+': '+t[6]:'')+'\n\n'+t[7]};
    for(const [key,value] of Object.entries(fields)){const el=form.elements[key];if(el&&(!el.value||el.value===rendered[key])){el.value=value;rendered[key]=value;}}
  }
  renderDraft();new MutationObserver(renderDraft).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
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
    draftActive=false;
    banner.remove();
  });
})();

