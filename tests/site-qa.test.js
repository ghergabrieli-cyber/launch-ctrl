import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('../',import.meta.url));
const host='https://launch-ctrl-7zdf.vercel.app';
const languages=['en','ro','fr','de','it','ru'];
const walk=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(entry=>entry.isDirectory()&&!['node_modules','.git'].includes(entry.name)?walk(path.join(dir,entry.name)):entry.isFile()&&entry.name.endsWith('.html')?[path.relative(root,path.join(dir,entry.name)).replaceAll(path.sep,'/')]:[]);
const pages=walk(root).sort();
const html=Object.fromEntries(pages.map(page=>[page,fs.readFileSync(path.join(root,page),'utf8')]));
const route=file=>file==='index.html'?'/':file.endsWith('/index.html')?'/'+file.slice(0,-10):'/'+file.slice(0,-5);
const resolvePage=urlPath=>{
 const p=decodeURIComponent(urlPath).replace(/^\//,'').replace(/\/$/,'');
 return [p||'index.html',p+'/index.html',p+'.html'].find(f=>Object.hasOwn(html,f));
};
const tags=(s,name)=>[...s.matchAll(new RegExp('<'+name+'\\b([^>]*?)>','gi'))].map(m=>Object.fromEntries([...m[1].matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)].map(a=>[a[1].toLowerCase(),a[2]??a[3]??a[4]])));
const unescape=s=>s.replaceAll('&amp;','&');
const localeOf=file=>languages.slice(1).includes(file.split('/')[0])?file.split('/')[0]:'en';
const noindex=s=>tags(s,'meta').some(m=>m.name==='robots'&&m.content?.includes('noindex'));

test('every page declares its language, viewport and unique HTML ids',()=>{
 for(const page of pages){
  const s=html[page];assert.equal(tags(s,'html')[0]?.lang,localeOf(page),page);
  assert.ok(tags(s,'meta').some(m=>m.name==='viewport'&&m.content?.includes('width=device-width')),page);
  const ids=[...s.matchAll(/\bid=["']([^"']+)["']/g)].map(m=>m[1]);
  assert.equal(new Set(ids).size,ids.length,page+' duplicate id');
 }
});
test('all static internal navigation targets and anchors resolve',()=>{
 for(const page of pages){
  for(const a of tags(html[page],'a')){
   if(!a.href||/^(?:mailto:|tel:|javascript:|data:)/i.test(a.href))continue;
   const dest=new URL(unescape(a.href),host+route(page));
   if(dest.origin!==host)continue;
   if(/\.(?:png|webp|svg|pdf|css|js|xml|txt|ico)$/i.test(dest.pathname))continue;
   const target=resolvePage(dest.pathname);
   assert.ok(target,page+' -> '+a.href);
   if(dest.hash){const hash=decodeURIComponent(dest.hash.slice(1));assert.ok([...html[target].matchAll(/\b(?:id|name)=["']([^"']+)["']/g)].some(m=>m[1]===hash),page+' -> '+a.href);}
  }
 }
});
test('sitemap lists every indexable page once; canonical and alternate targets resolve',()=>{
 const sitemap=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
 const urls=[...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>new URL(m[1]));
 const mapped=urls.map(u=>{assert.equal(u.origin,host);const f=resolvePage(u.pathname);assert.ok(f,u.href);assert.ok(!noindex(html[f]),f);return f;});
 assert.equal(mapped.length,new Set(mapped).size,'duplicate sitemap routes');
 assert.deepEqual([...mapped].sort(),pages.filter(f=>!noindex(html[f])).sort());
 const uniq=new Set();
 for(const page of pages){
  const s=html[page],links=tags(s,'link'),canonical=links.find(l=>l.rel==='canonical');
  if(!noindex(s)){
   assert.ok(canonical,page+' has no canonical');assert.ok(tags(s,'meta').some(m=>m.name==='description'&&m.content),page+' has no description');
   assert.ok(!uniq.has(canonical.href),'duplicate canonical '+canonical.href);uniq.add(canonical.href);
  }
  if(canonical)assert.equal(resolvePage(new URL(canonical.href).pathname),page,page+' canonical');
  for(const alt of links.filter(l=>l.rel==='alternate'&&l.hreflang)){
   const target=resolvePage(new URL(alt.href).pathname);assert.ok(target,page+' alternate '+alt.hreflang);
   if(alt.hreflang!=='x-default')assert.equal(localeOf(target),alt.hreflang,page+' wrong alternate locale');
  }
 }
});
test('all six navigation menus preserve the current route across localized equivalents',()=>{
 for(const page of pages){
  const base=page.replace(/^(ro|fr|de|it|ru)\//,'');
  // Legal, retired portfolio and sandbox pages have their own isolated templates.
  if(!languages.every(l=>Object.hasOwn(html,(l==='en'?'':l+'/')+base)))continue;
  const links=tags(html[page],'a').filter(a=>a.class?.split(/\s+/).includes('lang')&&a['data-lang']);
  assert.equal(links.length,6,page+' incomplete selector');
  for(const link of links){
   const target=resolvePage(new URL(unescape(link.href),host+route(page)).pathname);
   const expected=(link['data-lang']==='en'?'':link['data-lang']+'/')+base;
   assert.equal(target,expected,page+' wrong language target '+link['data-lang']);
  }
 }
});

test('studio SEO descriptions in structured data follow the selected language',()=>{
 for(const lang of languages.slice(1)){
  const page=lang+'/index.html',s=html[page];
  const schema=JSON.parse(s.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  assert.equal(schema.description,tags(s,'meta').find(m=>m.name==='description').content,page);
  assert.notEqual(schema.description,JSON.parse(html['index.html'].match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]).description,page);
 }
});
test('unfinished privacy information is explicitly not indexable',()=>{
 assert.ok(noindex(html['privacy.html']));
 assert.doesNotMatch(html['privacy.html'],/literal-i18n\.js|app\.js/);
 assert.equal((html['privacy.html'].match(/data-privacy-paragraph=/g)||[]).length,3);
 assert.match(html['privacy.html'],/Preliminary privacy information/);
});
