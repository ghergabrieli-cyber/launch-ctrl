import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=name=>fs.readFileSync(new URL('../'+name,import.meta.url),'utf8');

test('all six homepages contain one language-service panel and no static gauge',()=>{
 for(const lang of ['','ro/','fr/','de/','it/','ru/']){
  const html=source(lang+'index.html');
  assert.equal((html.match(/data-i18n="langs.buildLabel"/g)||[]).length,1);
  assert.doesNotMatch(html,/data-i18n="langs.interfaceLabel"|class="gauge-card"/);
  assert.doesNotMatch(html,/lc-hero-ignition|Replay ignition/);
  assert.match(html,/class="hero-machine" aria-hidden="true"/);
 }
});

class El {
 constructor(tag='div'){this.tag=tag;this.children=[];this.handlers={};this.attributes={};this.textContent='';this.checked=false;this.value='';this.style={setProperty(){}};this.classList={add(){},remove(){},toggle(){}}}
 setAttribute(k,v){this.attributes[k]=String(v)}
 append(...children){this.children.push(...children)}
 replaceChildren(...children){this.children=children}
 addEventListener(type,fn){(this.handlers[type]??=[]).push(fn)}
 dispatchEvent(e){for(const fn of this.handlers[e.type]||[])fn(e)}
 focus(){this.focused=true}
}

function dyno(lang){
 const names=['pages','langs','commerce','booking','copywriting','localization','analytics','seo','accessibility','integrations','maintenance','marketAdaptation','dy2Fast'];
 const els=Object.fromEntries(names.map(k=>[k,new El()]));
 els.pages.value=6;els.langs.value=1;els.analytics.checked=true;
 const config=new El(),areas=new Map(),panel=new El('section');
 panel.querySelector=s=>{if(!areas.has(s))areas.set(s,new El());return areas.get(s)};
 config.closest=()=>({after(node){assert.equal(node,panel)}});els.configForm=config;
 const original=els.pages.dispatchEvent.bind(els.pages);els.pages.dispatchEvent=e=>{original(e);config.dispatchEvent(e)};
 const document={documentElement:{lang},head:new El(),getElementById:id=>els[id],querySelector:()=>null,
 createElement(tag){if(tag==='section')return panel;const el=new El(tag);el.querySelector=s=>el.children.find(c=>c.tag===s);return el},
 createTextNode:text=>({textContent:text})};
 const ctx={document,window:{},location:{search:''},URLSearchParams,Event,MutationObserver:class{constructor(fn){this.fn=fn}observe(){}},console};
 vm.runInNewContext(source('dyno-handoff.js'),ctx);
 return {els,config,areas,window:ctx.window};
}
test('live scope uses exact page counts and updates translated features in all locales',()=>{
 for(const lang of ['en','ro','fr','de','it','ru']){
  const {els,config,areas}=dyno(lang);
  assert.equal(Number(areas.get('.dy2-versions').textContent),6);
  assert.equal(areas.get('.dy2-features').children.length,1);
  els.pages.value=30;els.langs.value=6;els.commerce.checked=true;els.marketAdaptation.checked=true;config.dispatchEvent(new Event('input'));
  assert.equal(Number(areas.get('.dy2-versions').textContent),180);
  assert.equal(areas.get('.dy2-structure').children.reduce((n,li)=>n+Number(li.children[0].textContent),0),30);
  assert.equal(areas.get('.dy2-features').children.length,3);
  assert.equal(areas.get('.dy2-packages').children.length,5);
  areas.get('.dy2-packages').children[0].children[2].dispatchEvent(new Event('click'));
  assert.equal(Number(areas.get('.dy2-versions').textContent),1);
  assert.equal(areas.get('.dy2-structure').children.length,1);
  assert.equal(areas.get('.dy2-features').children[0].className,'dy2-empty');
 }
});
test('original sound is opt-in and shuts down on tab departure',()=>{
 const script=source('grid-pulse.js');
 assert.match(script,/let ctx=null,master=null,noise=null,[^;]*on=false/);
 assert.match(script,/beat=60\/112/);
 assert.match(script,/btn\.addEventListener\('click',\(\)=>on\|\|starting\?stop\(\):start\(\)\)/);
 assert.match(script,/visibilitychange.*document\.hidden.*stop\(true\)/);
 assert.match(script,/pagehide.*stop\(true\)/);
});

test('home intro opens once per tab, can be skipped, and respects reduced motion',()=>{
 // Exercise the standalone intro controller without the unrelated page runtime.
 const script=source('static-runtime.js').split('/* A short, cinematic one-time home entrance')[1].split('/* Native-language accessible names')[0];
 const code=script.slice(script.indexOf('(()=>{'));
 const storage=new Map();
 function setup(reduced=false,hash=''){
  const slot=new El(),dialog=new El('dialog'),parts=new Map(),button=new El('button');
  dialog.open=false;dialog.querySelector=s=>{if(!parts.has(s))parts.set(s,new El());return parts.get(s)};
  dialog.showModal=()=>{dialog.open=true};dialog.close=()=>{dialog.open=false;dialog.dispatchEvent(new Event('close'))};
  const document=new El();document.documentElement={lang:'en'};document.querySelector=()=>slot;document.body=new El();document.activeElement=document.body;document.createElement=tag=>tag==='dialog'?dialog:button;document.hidden=false;
  const motion={matches:reduced,addEventListener(){}};
  const context={document,window:new El(),matchMedia:()=>motion,location:{hash},sessionStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},MutationObserver:class{observe(){}},CustomEvent:Event,requestAnimationFrame:()=>1,cancelAnimationFrame(){},setTimeout:()=>1,clearTimeout(){},performance:{now:()=>0}};
  vm.runInNewContext(code,context);return {dialog,button,parts};
 }
 const first=setup();assert.equal(first.dialog.open,true);
 first.parts.get('.lc-intro-skip').dispatchEvent(new Event('click'));assert.equal(first.dialog.open,false);
 const again=setup();assert.equal(again.dialog.open,false);
 assert.equal(again.button.handlers.click,undefined);
 const reduced=setup(true);assert.equal(reduced.dialog.open,false);assert.equal(reduced.button.handlers.click,undefined);
 storage.clear();const deep=setup(false,'#main');assert.equal(deep.dialog.open,false);
});

test('DYNO uses grammatical singular and plural counts in all six languages',()=>{
 const samples={en:['1 page · 1 language','2 pages · 2 languages','21 pages · 5 languages'],ro:['1 pagină · 1 limbă','2 pagini · 2 limbi','21 de pagini · 5 limbi'],fr:['1 page · 1 langue','2 pages · 2 langues','21 pages · 5 langues'],de:['1 Seite · 1 Sprache','2 Seiten · 2 Sprachen','21 Seiten · 5 Sprachen'],it:['1 pagina · 1 lingua','2 pagine · 2 lingue','21 pagine · 5 lingue'],ru:['1 страница · 1 язык','2 страницы · 2 языка','21 страница · 5 языков']};
 for(const [lang,expected] of Object.entries(samples)){
  const {els,config,areas}=dyno(lang);
  for(const [i,[p,l]] of [[1,1],[2,2],[21,5]].entries()){
   els.pages.value=p;els.langs.value=l;config.dispatchEvent(new Event('input'));
   assert.equal(areas.get('.dy2-summary').textContent,expected[i],lang);
  }
  if(lang==='ru'){els.pages.value=11;els.langs.value=4;config.dispatchEvent(new Event('input'));assert.equal(areas.get('.dy2-summary').textContent,'11 страниц · 4 языка');}
 }
});
