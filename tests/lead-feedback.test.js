import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const runtime=readFileSync(new URL('../static-runtime.js',import.meta.url),'utf8');
const source=runtime.slice(runtime.indexOf('const leadFeedback'),runtime.indexOf('const rebuildSlider'));
test('temporary failures preserve form entries and allow retry in all six languages',async()=>{
 const messages=new Set();
 for(const lang of ['en','ro','fr','de','it','ru']){
  let submit,resets=0,code=429;
  const status={},button={disabled:false};
  const form={addEventListener:(name,cb)=>{if(name==='submit')submit=cb},querySelector:()=>button,reset:()=>resets++};
  runInNewContext(source,{
   $:id=>id==='#leadForm'?form:status,
   document:{documentElement:{lang}},window:{location:{search:''}},URLSearchParams,
   FormData:class{entries(){return []}},
   fetch:async()=>({status:code,headers:{get:()=> '60'},ok:code===200,json:async()=>({ok:true})})
  });
  for(code of [429,503,200]){
   await submit({preventDefault(){},currentTarget:form});
   assert.equal(button.disabled,false);
   assert.equal(resets,code===200?1:0);
   if(code!==200){assert.ok(status.textContent);messages.add(status.textContent)}
  }
 }
 assert.equal(messages.size,6);
});
