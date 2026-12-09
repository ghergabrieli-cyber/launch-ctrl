/* LAUNCH CTRL — accessible native-name language menu.
 * Keeps original 6 button controls in the DOM for existing translation engines.
 */
(() => {
 const names={en:'English',ro:'Română',fr:'Français',de:'Deutsch',it:'Italiano',ru:'Русский'};
 const saved=localStorage.getItem('launchCtrlLang')||document.documentElement.lang||'en';
 for(const host of document.querySelectorAll('.lang-switcher')){
   if(host.querySelector('.lc-language-select'))continue;
   const sel=document.createElement('select');
   sel.className='lc-language-select';
   sel.setAttribute('aria-label','Website language / Limba website-ului');
   sel.title='Select website language';
   for(const [code,name] of Object.entries(names)){
     const option=document.createElement('option');
     option.value=code;option.textContent=name;sel.appendChild(option);
   }
   sel.value=names[saved]?saved:'en';
   sel.addEventListener('change',()=>{
     const btn=host.querySelector('.lang[data-lang="'+sel.value+'"]');
     if(btn)btn.click();
   });
   host.classList.add('lc-language-enhanced');
   host.appendChild(sel);
 }
})();
