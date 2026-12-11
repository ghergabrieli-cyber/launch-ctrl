/* Preserve state only for an intentional language navigation in this tab. */
(()=> {
 const config=document.getElementById('configForm'), lead=document.getElementById('leadForm');
 if(!config&&!lead)return;
 const key='lcLocaleHandoffV1', page=config?'dyno':'contact', edited=new Set();
 const controls=config?[...config.querySelectorAll('input'),document.getElementById('dy2Fast')].filter(Boolean):[...lead.elements].filter(e=>e.name&&!['company_website','consent'].includes(e.name)&&['INPUT','SELECT','TEXTAREA'].includes(e.tagName));
 const name=e=>config?e.id:e.name;
 const read=e=>e.type==='checkbox'?e.checked:e.value;
 const apply=(e,v)=>{if(e.type==='checkbox')e.checked=!!v;else e.value=String(v);};
 let snapshot;
 try{snapshot=JSON.parse(sessionStorage.getItem(key)||'null');sessionStorage.removeItem(key);}catch(_){}
 if(snapshot?.page===page&&snapshot.target===document.documentElement.lang&&snapshot.query===location.search&&Date.now()-snapshot.time<60000){
  for(const e of controls)if(Object.hasOwn(snapshot.values||{},name(e))){apply(e,snapshot.values[name(e)]);edited.add(name(e));}
  if(config){config.querySelector('input')?.dispatchEvent(new Event('input',{bubbles:true}));window.lcRestoreDynoSelection?.(snapshot.chosen);}
 }
 if(lead){lead.addEventListener('input',e=>{if(controls.includes(e.target))edited.add(name(e.target));});lead.addEventListener('change',e=>{if(controls.includes(e.target))edited.add(name(e.target));});lead.addEventListener('reset',()=>edited.clear());}
 for(const a of document.querySelectorAll('a.lang[data-lang]')){
  const url=new URL(a.href,location.href);url.search=location.search;url.hash=location.hash;a.href=url.href;
  a.addEventListener('click',e=>{
   if(e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||a.dataset.lang===document.documentElement.lang)return;
   const values=Object.fromEntries(controls.filter(el=>config||edited.has(name(el))).map(el=>[name(el),read(el)]));
   try{sessionStorage.setItem(key,JSON.stringify({page,target:a.dataset.lang,query:location.search,time:Date.now(),values,chosen:config?window.lcDynoSelection?.():null}));}catch(_){}
  });
 }
})();
