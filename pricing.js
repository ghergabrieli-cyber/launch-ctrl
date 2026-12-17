/* LAUNCH CTRL — commercial reference model in EUR. No payment or tax calculation. */
(() => {
  'use strict';
  const starts = Object.freeze({Quickstart:890,'Full Build':1490,'Cross-Border':390,Rebuild:1290,'Shop Build':2490,'Full Spec':4990});
  const care = Object.freeze({Essential:Object.freeze({eur:99,credits:4}),Growth:Object.freeze({eur:249,credits:12}),Performance:Object.freeze({eur:499,credits:24})});
  const extraCredit = 25;
  const roundHigh = n => Math.ceil(n / 50) * 50;
  function packageFor({pages=1,langs=1,commerce=false,integrations=false}={}) {
    return integrations?'Full Spec':commerce?'Shop Build':langs>1?'Cross-Border':pages>1?'Full Build':'Quickstart';
  }
  function estimate(spec={}) {
    const {pages=1,langs=1,commerce=false,booking=false,copywriting=false,localization=false,analytics=false,seo=false,accessibility=false,integrations=false,marketAdaptation=false}=spec;
    if(!Number.isInteger(pages)||pages<1||pages>30||!Number.isInteger(langs)||langs<1||langs>6)throw new RangeError('Configuration out of range');
    const base=pages===1?starts.Quickstart:Math.max(starts['Full Build'],starts.Quickstart+(pages-1)*150);
    const buildBase=integrations?Math.max(base+900,starts['Full Spec']):base;
    let low=buildBase+(langs-1)*(starts['Cross-Border']+(pages-1)*60);
    let high=buildBase+(langs-1)*(580+(pages-1)*95);
    // Additional language is technical architecture and supplied content; optional localization is copy adaptation.
    const add=(on,l,h)=>{if(on){low+=l;high+=h;}};
    add(commerce,1600,2600); add(booking,280,650); add(copywriting,600,950);
    add(localization&&langs>1,(langs-1)*190,(langs-1)*460);
    add(analytics,80,180); add(seo,160,420); add(accessibility,140,380);
    add(marketAdaptation,650,1100);
    if(pages>15){low+=650;high+=1100;}
    const packageName=packageFor(spec);
    if(commerce)low=Math.max(low,starts['Shop Build']);
    const exact=pages===1&&langs===1&&!commerce&&!booking&&!copywriting&&!analytics&&!seo&&!accessibility&&!integrations&&!marketAdaptation;
    if(exact)return {low:starts.Quickstart,high:starts.Quickstart,packageName};
    return {low,high:roundHigh(Math.max(high,low*1.35)),packageName};
  }
  globalThis.lcPricing=Object.freeze({starts,care,extraCredit,estimate,packageFor});
})();
