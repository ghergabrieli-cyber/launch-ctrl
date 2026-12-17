/* Reference currency display: EUR remains the canonical quotation and checkout currency. */
(() => {
  const anchors=[...document.querySelectorAll('[data-eur-price],#estimateValue')];
  const hero=document.querySelector('.page-hero');
  if(!hero||!anchors.length)return;
  const lang=document.documentElement.lang;
  const copy={
    en:['Display currency','Currency equivalents are indicative. Estimates and offers remain in EUR.','ECB reference rate','Rates temporarily unavailable; EUR prices remain valid.'],
    ro:['Monedă de afișare','Echivalentele valutare sunt orientative. Estimările și ofertele rămân exprimate în EUR.','Curs de referință BCE','Cursul nu este disponibil momentan; prețurile în EUR rămân valabile.'],
    fr:['Devise d’affichage','Les conversions sont indicatives. Les estimations et les offres restent exprimées en EUR.','Taux de référence BCE','Taux momentanément indisponibles ; les prix en EUR restent valables.'],
    de:['Anzeigewährung','Währungsumrechnungen sind unverbindlich. Schätzungen und Angebote bleiben in EUR.','EZB-Referenzkurs','Wechselkurse vorübergehend nicht verfügbar; die EUR-Preise bleiben gültig.'],
    it:['Valuta di visualizzazione','Le conversioni sono indicative. Le stime e le offerte restano espresse in EUR.','Tasso di riferimento BCE','Tassi momentaneamente non disponibili; restano validi i prezzi in EUR.'],
    ru:['Валюта отображения','Пересчёт носит справочный характер. Оценки и предложения остаются в евро.','Справочный курс ЕЦБ','Курсы временно недоступны; цены в евро остаются действительными.']
  }[lang]||['Display currency','Currency equivalents are indicative. Estimates and offers remain in EUR.','ECB reference rate','Rates temporarily unavailable; EUR prices remain valid.'];
  const currencies=['EUR','RON','USD','GBP'];
  const bar=document.createElement('div');bar.className='lc-currency';
  const label=document.createElement('label');label.htmlFor='lcCurrency';label.textContent=copy[0];
  const select=document.createElement('select');select.id='lcCurrency';
  for(const currency of currencies){const opt=document.createElement('option');opt.value=currency;opt.textContent=currency;select.append(opt);}
  const status=document.createElement('p');status.className='lc-currency-note';status.id='lcCurrencyStatus';status.setAttribute('role','status');status.textContent=copy[1];
  select.setAttribute('aria-describedby',status.id);
  bar.append(label,select,status);hero.append(bar);
  const items=anchors.map(el=>{
    const alt=document.createElement('small');alt.className='lc-currency-equivalent';alt.hidden=true;(el.closest('.pit-plan-price')||el).after(alt);return {el,alt};
  });
  let preferred='EUR';
  try{const saved=localStorage.getItem('lcDisplayCurrency');if(currencies.includes(saved))preferred=saved;}catch(_){}
  select.value=preferred;
  let reference=null,pending=null;
  function show(){
    const currency=select.value;
    status.textContent=copy[1]+(currency!=='EUR'&&reference?' '+copy[2]+': '+reference.date+'.':'');
    const fmt=new Intl.NumberFormat(lang,{style:'currency',currency,maximumFractionDigits:0});
    for(const {el,alt} of items){
      const bounds=el.id==='estimateValue'?window.lcDynoEstimate:[Number(el.dataset.eurPrice),Number(el.dataset.eurPrice)];
      alt.hidden=true;
      if(currency==='EUR'||!reference||!Array.isArray(bounds)||bounds.length!==2||!bounds.every(Number.isFinite))continue;
      const rate=reference.rates[currency];
      const values=bounds.map(v=>fmt.format(v*rate));
      alt.textContent='≈ '+(values[0]===values[1]?values[0]:values.join(' – '));alt.hidden=false;
    }
  }
  async function getReference(){
    if(reference)return reference;
    if(!pending)pending=fetch('/api/eur-rates',{headers:{Accept:'application/json'}}).then(async response=>{
      if(!response.ok)throw Error('Unavailable');
      const data=await response.json();
      const timestamp=Date.parse(data.date+'T00:00:00Z');
      if(!/^\d{4}-\d{2}-\d{2}$/.test(data.date)||!Number.isFinite(timestamp)||Date.now()-timestamp>7*86400000||timestamp>Date.now()+86400000||!['RON','USD','GBP'].every(c=>Number.isFinite(data.rates?.[c])&&data.rates[c]>0&&data.rates[c]<=100))throw Error('Invalid rates');
      reference=data;return data;
    }).finally(()=>{pending=null;});
    return pending;
  }
  async function update(){
    show();
    if(select.value==='EUR')return;
    try{await getReference();show();}
    catch{if(select.value!=='EUR'){select.value='EUR';try{localStorage.setItem('lcDisplayCurrency','EUR');}catch(_){}show();status.textContent=copy[3];}}
  }
  select.addEventListener('change',()=>{try{localStorage.setItem('lcDisplayCurrency',select.value);}catch(_){}update();});
  window.addEventListener('lc:estimate',show);
  update();
})();
