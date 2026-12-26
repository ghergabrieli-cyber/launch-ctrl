import test from 'node:test';
import assert from 'node:assert/strict';
import handler from '../api/lead.js';
const valid={name:'Élodie <test>',business:'A & B',email:'qa@example.com',need:'Full Build',pages:'12',budget:'€1,000–€2,500',notes:'Line 1\n<script>test</script>',consent:'yes',company_website:''};
const origin='https://launch-ctrl-7zdf.vercel.app';
let ip=0;
function req(body=valid,headers={},method='POST',address='192.0.2.'+ ++ip){return {method,headers:{host:new URL(origin).host,origin,'content-type':'application/json',...headers},body,socket:{remoteAddress:address}}}
async function run(request){let status,body;const headers={};await handler(request,{setHeader:(k,v)=>headers[k]=v,status(s){status=s;return this},json(b){body=b;return this}});return {status,body,headers}}
test('lead security, mocked delivery only',async()=>{
 const originalFetch=globalThis.fetch,env={...process.env};let deliveries=[];
 delete process.env.VERCEL;process.env.RESEND_API_KEY='mock';process.env.LEAD_TO_EMAIL='qa@example.com';process.env.LEAD_FROM_EMAIL='mock@example.com';
 globalThis.fetch=async(url,options)=>{deliveries.push(JSON.parse(options.body));return {ok:true,status:200,json:async()=>({id:'mock-delivery-id'})}};
 try{
  let r=await run(req());assert.equal(r.status,200);assert.equal(r.headers['Cache-Control'],'no-store');assert.equal(deliveries.length,1);assert.match(deliveries[0].html,/&lt;script&gt;/);assert.match(deliveries[0].html,/A &amp; B/);assert.equal(deliveries[0].reply_to,valid.email);
  const cases=[
   [req(valid,{},'GET'),405],[req(valid,{origin:'https://other.example'}),403],[req(valid,{origin:''}),403],[req(valid,{'sec-fetch-site':'cross-site'}),403],[req(valid,{'content-type':'text/plain'}),415],[req(valid,{'content-length':'25001'}),413],[req('{broken'),400],
   [req({...valid,notes:'x'.repeat(25001)}),413],[req({...valid,notes:'x'.repeat(4001)}),400],[req({...valid,name:{x:1}}),400],[req({...valid,extra:'x'}),400],[req({...valid,consent:'no'}),400],[req({...valid,need:'anything'}),400],[req({...valid,budget:'anything'}),400],[req({...valid,pages:'201'}),400],[req({...valid,website:'javascript:alert(1)'}),400],[req({...valid,website:'https://x:y@example.com'}),400],[req({...valid,email:'a@example.com\r\nBcc: other@example.com'}),400],[req({...valid,business:'a\r\nBcc: x'}),400],[req({...valid,company_website:'spam'}),200]
  ];for(const [request,status] of cases)assert.equal((await run(request)).status,status);
  assert.equal(deliveries.length,1);
  const address='198.51.100.1';for(let i=0;i<10;i++)assert.equal((await run(req({...valid,company_website:'spam'}, {},'POST',address))).status,200);
  const limited=await run(req(valid,{},'POST',address));assert.equal(limited.status,429);assert.equal(limited.headers['Retry-After'],'60');assert.equal(deliveries.length,1);
  globalThis.fetch=async()=>({ok:true,status:200,json:async()=>({})});assert.equal((await run(req())).status,502);
  globalThis.fetch=async()=>({ok:false,status:500});assert.equal((await run(req())).status,502);
  globalThis.fetch=async()=>{throw Error('offline')};assert.equal((await run(req())).status,502);
  delete process.env.RESEND_API_KEY;assert.equal((await run(req())).status,503);
 }finally{globalThis.fetch=originalFetch;for(const k of Object.keys(process.env))if(!(k in env))delete process.env[k];Object.assign(process.env,env);}
});

test('edge identity, retry keys across instances and provider backoff (no network)',async t=>{
 const env={...process.env}, original=globalThis.fetch;
 t.after(()=>{
  globalThis.fetch=original;
  for(const key of Object.keys(process.env))if(!(key in env))delete process.env[key];
  Object.assign(process.env,env);
 });
 Object.assign(process.env,{VERCEL:'1',VERCEL_ENV:'preview',RESEND_API_KEY:'mock',LEAD_TO_EMAIL:'qa@example.com',LEAD_FROM_EMAIL:'mock@example.com'});
 const calls=[];
 let providerStatus=200;
 globalThis.fetch=async(url,options)=>{
  assert.equal(url,'https://api.resend.com/emails');
  assert.equal(options.redirect,'error');
  calls.push(options.headers['Idempotency-Key']);
  return {ok:providerStatus===200,status:providerStatus,json:async()=>({id:'mock-id'})};
 };
 const edge={'x-vercel-forwarded-for':'203.0.113.1'};
 assert.equal((await run(req())).status,503);
 assert.equal((await run(req(valid,{'x-forwarded-for':'invalid'}))).status,503);
 assert.equal(calls.length,0);
 assert.equal((await run(req(valid,edge))).status,200);
 const other=(await import('../api/lead.js?second-instance')).default;
 let status;
 await other(req(valid,{'x-forwarded-for':'2001:db8::1'}),{setHeader(){},status(s){status=s;return this},json(){}});
 assert.equal(status,200);
 assert.match(calls[0],/^lead\/[a-f0-9]{64}$/);
 assert.equal(calls[1],calls[0]);
 assert.equal((await run(req({...valid,notes:'New scope'},edge))).status,200);
 assert.notEqual(calls[2],calls[0]);
 process.env.VERCEL_ENV='production';
 assert.equal((await run(req(valid,edge))).status,200);
 assert.notEqual(calls[3],calls[0]);
 for(const code of [409,429]){
  providerStatus=code;
  const r=await run(req(valid,edge));
  assert.equal(r.status,503);
  assert.equal(r.headers['Retry-After'],'60');
 }
 for(let i=0;i<5;i++)assert.equal((await run(req({...valid,company_website:'bot'},edge))).status,200);
 assert.equal((await run(req(valid,edge))).status,429);
 assert.equal(calls.length,6);
});
