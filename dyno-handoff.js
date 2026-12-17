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
  const words={"en":["THE DYNO 2.0","","","Home","Content pages","Shop","Booking","Contact","Recommended route","Compare packages","Choose","Quickstart","Focused site","Full Build","Custom business site","Cross-Border","Multilingual site","Shop Build","Online store","Full Spec","Advanced integrations","FAST LANE","Request priority scheduling","Subject to availability and scope; no guaranteed deadline or surcharge included.","Selected","Languages","Priority requested","Pages"],"ro":["THE DYNO 2.0","","","Acasă","Pagini de conținut","Magazin","Programări","Contact","Pachet recomandat","Compară pachetele","Alege","Start rapid","Site compact","Site complet","Site personalizat","Internațional","Site multilingv","Magazin online","Comerț electronic","Soluție complexă","Integrări avansate","FAST LANE","Solicită programare prioritară","În funcție de disponibilitate și complexitate; fără termen garantat sau supliment inclus.","Selectat","Limbi","Prioritate solicitată","Pagini"],"fr":["THE DYNO 2.0","","","Accueil","Pages de contenu","Boutique","Réservations","Contact","Offre recommandée","Comparer les offres","Choisir","Démarrage rapide","Site ciblé","Site complet","Site sur mesure","International","Site multilingue","Boutique en ligne","Commerce en ligne","Solution sur mesure","Intégrations avancées","FAST LANE","Demander une priorité","Selon disponibilité et périmètre ; aucun délai garanti ni supplément inclus.","Sélectionné","Langues","Priorité demandée","Pages"],"de":["THE DYNO 2.0","","","Startseite","Inhaltsseiten","Shop","Buchung","Kontakt","Empfohlenes Paket","Pakete vergleichen","Auswählen","Schnellstart","Kompakte Website","Komplette Website","Individuelle Website","International","Mehrsprachige Website","Onlineshop","Onlinehandel","Individuallösung","Erweiterte Integrationen","FAST LANE","Priorisierte Planung anfragen","Nach Verfügbarkeit und Umfang; keine garantierte Frist oder enthaltenen Aufpreise.","Ausgewählt","Sprachen","Priorität angefragt","Seiten"],"it":["THE DYNO 2.0","","","Home","Pagine di contenuto","Negozio","Prenotazioni","Contatti","Pacchetto consigliato","Confronta i pacchetti","Scegli","Avvio rapido","Sito essenziale","Sito completo","Sito personalizzato","Internazionale","Sito multilingue","Negozio online","Commercio online","Soluzione su misura","Integrazioni avanzate","FAST LANE","Richiedi priorità","In base alla disponibilità e all’entità del progetto; nessuna scadenza garantita né supplemento incluso.","Selezionato","Lingue","Priorità richiesta","Pagine"],"ru":["ДИНО 2.0","","","Главная","Страницы контента","Магазин","Запись","Контакты","Рекомендуемый пакет","Сравнить пакеты","Выбрать","Быстрый старт","Компактный сайт","Полноценный сайт","Индивидуальный сайт","Международный проект","Многоязычный сайт","Интернет-магазин","Электронная торговля","Индивидуальное решение","Расширенные интеграции","ФАСТ-ЛЕЙН","Запросить приоритет","Зависит от доступности и объёма работ; сроки не гарантированы, доплата не включена.","Выбрано","Языки","Запрошен приоритет","Страницы"]};
  const featureWords={"en":["E-commerce","Booking engine","Copywriting","Localization","Analytics","SEO foundations","Accessibility","Integrations","PIT CREW care","Market adaptation"],"ro":["Comerț electronic","Programări","Redactare texte","Localizare","Analiză trafic","SEO de bază","Accesibilitate","Integrări","Mentenanță PIT CREW","Adaptare comercială"],"fr":["Commerce en ligne","Réservations","Rédaction","Localisation","Analyse","Bases SEO","Accessibilité","Intégrations","Maintenance PIT CREW","Adaptation commerciale"],"de":["Onlinehandel","Buchungen","Texterstellung","Lokalisierung","Webanalyse","SEO-Grundlagen","Barrierefreiheit","Integrationen","PIT CREW-Betreuung","Marktanpassung"],"it":["Commercio online","Prenotazioni","Redazione testi","Localizzazione","Analisi","Basi SEO","Accessibilità","Integrazioni","Manutenzione PIT CREW","Adattamento commerciale"],"ru":["Электронная торговля","Запись","Подготовка текстов","Локализация","Аналитика","Основы SEO","Доступность","Интеграции","Обслуживание ПИТ-КРЮ","Адаптация для рынка"]};
  const scopeWords={
    en:['Your project scope','An indicative breakdown of your selection. Page types are agreed during the brief.','Page versions','Proposed page structure','Landing page','Selected features','No optional features selected','Page versions = base pages × languages.'],
    ro:['Configurația proiectului tău','O sinteză orientativă a selecției tale. Tipurile de pagini se stabilesc la definirea cerințelor.','Versiuni de pagini','Structură propusă','Pagină de prezentare','Funcționalități selectate','Nicio opțiune suplimentară selectată','Versiuni de pagini = pagini de bază × limbi.'],
    fr:['Configuration de votre projet','Synthèse indicative de votre sélection. Les types de pages sont définis lors de l’étude des besoins.','Versions de pages','Structure proposée','Page de présentation','Fonctionnalités sélectionnées','Aucune option supplémentaire sélectionnée','Versions de pages = pages de base × langues.'],
    de:['Deine Projektkonfiguration','Unverbindliche Übersicht deiner Auswahl. Die Seitentypen werden im Briefing festgelegt.','Seitenversionen','Vorgeschlagene Struktur','Landingpage','Gewählte Funktionen','Keine Extras ausgewählt','Seitenversionen = Basisseiten × Sprachen.'],
    it:['Configurazione del tuo progetto','Riepilogo indicativo della selezione. I tipi di pagina vengono definiti durante il brief.','Versioni delle pagine','Struttura proposta','Landing page','Funzionalità selezionate','Nessuna opzione aggiuntiva selezionata','Versioni delle pagine = pagine base × lingue.'],
    ru:['Конфигурация вашего проекта','Предварительный обзор выбора. Типы страниц согласуются при обсуждении проекта.','Версии страниц','Предлагаемая структура','Посадочная страница','Выбранные функции','Дополнительные опции не выбраны','Версии страниц = базовые страницы × языки.']
  };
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
    panel.className='dy2';panel.setAttribute('aria-labelledby','dy2ScopeTitle');
    panel.innerHTML='<header><h2 class="dy2-title" id="dy2ScopeTitle"></h2><p class="dy2-note"></p></header><div class="dy2-layout"><div class="dy2-preview"><dl class="dy2-counts"><div><dt class="dy2-pages-label"></dt><dd class="dy2-pages"></dd></div><div><dt class="dy2-langs-label"></dt><dd class="dy2-langs"></dd></div><div><dt class="dy2-versions-label"></dt><dd class="dy2-versions"></dd></div></dl><small class="dy2-count-note"></small><h3 class="dy2-structure-title"></h3><ul class="dy2-structure"></ul><h3 class="dy2-feat-title"></h3><ul class="dy2-features"></ul></div><div class="dy2-choice"><p class="dy2-recommend"></p><strong class="dy2-recname"></strong><p class="dy2-summary"></p><label class="dy2-fast"><input type="checkbox" id="dy2Fast"><span></span></label><small class="dy2-terms"></small></div></div><h3 class="dy2-compare"></h3><div class="dy2-packages"></div>';
    config.closest('.configurator').after(panel);
    const style=document.createElement('style');
    style.textContent=`
      .dy2{margin-top:2rem;padding:clamp(1rem,3vw,2rem);border:1px solid #39424b;background:#0b0e12;color:#eee}
      .dy2-title{font-size:clamp(1.7rem,3.8vw,3rem)!important;margin:0 0 .4rem!important}
      .dy2-note,.dy2-terms,.dy2-summary,.dy2-count-note{color:#aab3bc}
      .dy2-layout{display:grid;grid-template-columns:minmax(0,1.42fr) minmax(0,1fr);gap:1rem;margin:1.2rem 0}
      .dy2-preview,.dy2-choice{border:1px solid #343b44;padding:clamp(.75rem,2vw,1.2rem);min-width:0;background:#101419}
      .dy2-counts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.5rem;margin:0 0 .5rem}
      .dy2-counts>div{display:grid;gap:.45rem;align-content:space-between;border-top:2px solid #65743e;background:#171e23;padding:.75rem;min-width:0}
      .dy2-counts>div:last-child{border-top-color:#d7ff2f}
      .dy2-counts dt{font-size:.7rem;line-height:1.3;color:#b9c3cb;overflow-wrap:anywhere}
      .dy2-counts dd{margin:0;color:#d7ff2f;font:italic 900 clamp(1.6rem,3.5vw,2.9rem)/1 Impact,system-ui,sans-serif;font-variant-numeric:tabular-nums}
      .dy2-count-note{display:block;font-size:.73rem;margin:.5rem 0 1.15rem}
      .dy2-preview h3{margin:.85rem 0 .45rem;font-size:.92rem;color:#e3e7ea}
      .dy2-structure,.dy2-features{display:flex;flex-wrap:wrap;list-style:none;padding:0;margin:0;gap:.45rem}
      .dy2-structure li{display:flex;align-items:center;gap:.55rem;border:1px solid #46515b;background:#0b0e12;padding:.5rem .65rem;font-size:.8rem;min-width:0;overflow-wrap:anywhere}
      .dy2-structure b{color:#d7ff2f;font-weight:800;font-variant-numeric:tabular-nums}
      .dy2-features li{background:#1b2227;border:1px solid #3c4650;color:#cdd5dc;padding:.35rem .55rem;font-size:.74rem;overflow-wrap:anywhere}
      .dy2-features .dy2-empty{background:none;border:0;padding:0;color:#aab3bc}
      .dy2-choice{display:grid;align-content:start;gap:.65rem}
      .dy2-recname{color:#d7ff2f;font-size:1.5rem;overflow-wrap:anywhere}
      .dy2-fast{display:flex;gap:.6rem;align-items:center;font-weight:800;min-height:44px}
      .dy2-fast input{width:auto;accent-color:#d7ff2f}
      .dy2-packages{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(150px,100%),1fr));gap:.6rem}
      .dy2-package{display:grid;grid-template-rows:auto 1fr auto;gap:.5rem;padding:.8rem;border:1px solid #434c55;background:#11161b;min-width:0}
      .dy2-package[aria-current=true]{border-color:#d7ff2f}
      .dy2-package button{width:100%;min-height:44px;padding:.55rem;border:1px solid #6c762e;background:#22291a;color:#d7ff2f;cursor:pointer;font:inherit;overflow-wrap:anywhere}
      .dy2-package button:focus-visible{outline:2px solid #fff}
      .dy2-package small{color:#aab3bc}
      @media(max-width:680px){.dy2-layout{grid-template-columns:1fr}}
      @media(max-width:360px){.dy2-counts{gap:.25rem}.dy2-counts>div{padding:.45rem}}
    `;document.head.append(style);
    const q=s=>panel.querySelector(s); const put=(s,v)=>q(s).textContent=v;
    function render(){
      const w=words[document.documentElement.lang]||words.en;
      const rec=recommend();const pages=Number(byId('pages').value),langs=Number(byId('langs').value);
      const locale=document.documentElement.lang,scope=scopeWords[locale]||scopeWords.en,features=featureWords[locale]||featureWords.en;
      put('.dy2-title',scope[0]);put('.dy2-note',scope[1]);
      put('.dy2-pages-label',w[27]);put('.dy2-langs-label',w[25]);put('.dy2-versions-label',scope[2]);
      put('.dy2-pages',pages);put('.dy2-langs',langs);put('.dy2-versions',pages*langs);put('.dy2-count-note',scope[7]);
      put('.dy2-structure-title',scope[3]);put('.dy2-feat-title',scope[5]);
      put('.dy2-recommend',w[8]);put('.dy2-recname',w[11+packages.indexOf(rec)*2]);
      const counts={
        en:[['page','pages'],['language','languages']],ro:[['pagină','pagini'],['limbă','limbi']],
        fr:[['page','pages'],['langue','langues']],de:[['Seite','Seiten'],['Sprache','Sprachen']],
        it:[['pagina','pagine'],['lingua','lingue']],ru:[['страница','страницы','страниц'],['язык','языка','языков']]
      };
      const countLabel=(n,index)=>{
        const forms=(counts[locale]||counts.en)[index];
        if(locale==='ru'){const category=new Intl.PluralRules('ru').select(n);return n+' '+forms[category==='one'?0:category==='few'?1:2];}
        if(locale==='ro'&&n>=20)return n+' de '+forms[1];
        return n+' '+forms[n===1?0:1];
      };
      put('.dy2-summary',countLabel(pages,0)+' · '+countLabel(langs,1));
      put('.dy2-fast span',w[21]+' / '+w[22]);put('.dy2-terms',w[23]);put('.dy2-compare',w[9]);
      // Page structure is an example, never invents additional pages for selected features.
      const structure=pages===1?[[scope[4],1]]:[[w[3],1],...(pages>2?[[w[4],pages-2]]:[]),[w[7],1]];
      q('.dy2-structure').replaceChildren(...structure.map(([name,count])=>{const li=document.createElement('li'),b=document.createElement('b');b.textContent=count;li.append(b,document.createTextNode(name));return li;}));
      const selected=Object.keys(fmt).flatMap((key,i)=>byId(key)?.checked?[features[i]]:[]);
      q('.dy2-features').replaceChildren(...(selected.length?selected:[scope[6]]).map(name=>{const li=document.createElement('li');li.textContent=name;if(!selected.length)li.className='dy2-empty';return li;}));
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

