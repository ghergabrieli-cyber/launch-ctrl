import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import '../pricing.js';
const {starts,care,extraCredit,estimate,packageFor}=globalThis.lcPricing;
test('approved EUR floors and monthly credits',()=>{
 assert.deepEqual(starts,{Quickstart:890,'Full Build':1490,'Cross-Border':390,Rebuild:1290,'Shop Build':2490,'Full Spec':4990});
 assert.deepEqual(care,{Essential:{eur:99,credits:4},Growth:{eur:249,credits:12},Performance:{eur:499,credits:24}});
 assert.equal(extraCredit,25);
});
test('Quickstart scope is exactly 890 EUR in all markets',()=>{
 for(const country of ['RO','FR','DE','US','GB'])assert.deepEqual(estimate({pages:1,langs:1,country}),{low:890,high:890,packageName:'Quickstart'});
});
test('all supported configurations remain within floors and valid bounds',()=>{
 for(let pages=1;pages<=30;pages++)for(let langs=1;langs<=6;langs++)for(const commerce of [false,true])for(const integrations of [false,true]){
  const spec={pages,langs,commerce,integrations},a=estimate(spec);
  assert.equal(a.packageName,packageFor(spec));assert.ok(a.low>=starts[a.packageName]);assert.ok(a.high>=a.low);
  for(const key of ['commerce','booking','copywriting','analytics','seo','accessibility','integrations','marketAdaptation']){
   if(spec[key])continue;
   const b=estimate({...spec,[key]:true});
   assert.ok(b.low>=a.low,key);assert.ok(b.high>=a.high,key);
  }
  if(langs<6)assert.ok(estimate({...spec,langs:langs+1}).low>a.low);
  if(pages<30)assert.ok(estimate({...spec,pages:pages+1}).low>=a.low);
 }
});
test('display-only currency and monthly maintenance never change build price',()=>{
 const a=estimate({pages:8,langs:2});
 assert.deepEqual(a,estimate({pages:8,langs:2,maintenance:true,currency:'USD'}));
 assert.equal(estimate({pages:8,langs:2,marketAdaptation:true}).low-a.low,650);
});
test('static fallback and approved prices align in every language',()=>{
 const locales=['','ro/','fr/','de/','it/','ru/'];
 const a=estimate({pages:6,langs:1,analytics:true,seo:true,accessibility:true});
 for(const locale of locales){
  const read=p=>fs.readFileSync(new URL('../'+locale+p,import.meta.url),'utf8');
  const builds=read('builds.html'),pit=read('pit-crew.html'),dyno=read('dyno.html');
  for(const n of Object.values(starts))assert.match(builds,new RegExp('data-eur-price="'+n+'"'));
  for(const n of [99,249,499,25])assert.match(pit,new RegExp('data-eur-price="'+n+'"'));
  assert.match(pit,/lc-credit-guide/);
  assert.doesNotMatch(pit,/(?:1 hour|3 hours|6 hours|1 heure|3 heures|6 heures|1 Stunde|3 Stunden|6 Stunden|1 ora|3 ore|6 ore|1 часа?|3 час[аов]*|6 час[аов]*|o oră)/);
  assert.match(dyno,new RegExp('id="estimateValue">'+a.low+'–'+a.high+' €'));
  assert.match(dyno,/id="marketAdaptation"/);assert.match(dyno,/pricing\.js[^"]*" defer/);
 }
});
test('invalid configurations are rejected',()=>{
 for(const spec of [{pages:0,langs:1},{pages:31},{langs:7},{pages:1.5}])assert.throws(()=>estimate(spec),RangeError);
});

test('standalone localization and multilingual builds have distinct routes and prices',()=>{
 const base=estimate({pages:1,langs:1});
 const bilingual=estimate({pages:1,langs:2});
 assert.equal(bilingual.low-base.low,390);
 assert.equal(estimate({pages:1,langs:2,localization:true}).low-bilingual.low,190);
 assert.equal(estimate({pages:1,langs:3,localization:true}).low-estimate({pages:1,langs:3}).low,380);
 assert.deepEqual(estimate({pages:1,langs:1,localization:true}),base);
 for(const locale of ['','ro/','fr/','de/','it/','ru/']){
  const read=name=>fs.readFileSync(new URL('../'+locale+name+'.html',import.meta.url),'utf8');
  const dyno=read('dyno'),cross=read('cross-border');
  assert.ok(read('builds').split('data-eur-price="390"')[1].split('</a>')[0].includes('href="/'+locale+'cross-border"'));
  assert.ok(cross.includes('href="/'+locale+'dyno?package=Cross-Border#setup"'));
  assert.ok(cross.includes('data-eur-price="390"'));
  for(const price of [190,390,650])assert.ok(dyno.includes('data-eur-price="'+price+'"'));
  for(const id of ['scope-0','scope-1','scope-2']){
   assert.ok(dyno.includes('aria-describedby="'+id+'"'));
   assert.ok(dyno.includes('id="'+id+'"'));
  }
 }
});
