import test from 'node:test';
import assert from 'node:assert/strict';
import {createHmac} from 'node:crypto';
import {createWebhookHandler,EVENTS} from '../api/stripe-test-webhook.js';
const now=1700000000000, secret='whsec_testing123';
const env={STRIPE_TEST_ENABLED:'true',STRIPE_TEST_SECRET_KEY:'rk_test_fake',STRIPE_TEST_WEBHOOK_SECRET:secret};
const event={object:'event',id:'evt_test123',type:'invoice.paid',livemode:false,data:{object:{customer_email:'private@example.invalid'}}};
function sign(b,t=now/1000){return 't='+t+',v1='+createHmac('sha256',secret).update(t+'.').update(b).digest('hex');}
async function call({body=Buffer.from(JSON.stringify(event)),signature,method='POST',config=env}={}){
 let response, logs=[];const req={method,headers:{'stripe-signature':signature??sign(body)},async *[Symbol.asyncIterator](){yield body;}};
 const res={setHeader(){},status(s){this.code=s;return this;},json(data){response={status:this.code,data};}};
 await createWebhookHandler({env:config,clock:()=>now,log:(...x)=>logs.push(x)})(req,res);return {...response,logs};
}
for(const type of EVENTS)test('accept signed '+type,async()=>{const r=await call({body:Buffer.from(JSON.stringify({...event,type}))});assert.equal(r.status,200);assert.deepEqual(r.logs,[['stripe_sandbox_event',{id:event.id,type}]]);});
test('reject invalid signature',async()=>assert.equal((await call({signature:'t='+now/1000+',v1='+'0'.repeat(64)})).status,400));
test('reject stale signature',async()=>{const body=Buffer.from(JSON.stringify(event));assert.equal((await call({body,signature:sign(body,now/1000-301)})).status,400);});
test('reject modified raw content',async()=>{const body=Buffer.from(JSON.stringify(event));assert.equal((await call({body:Buffer.concat([body,Buffer.from(' ')]),signature:sign(body)})).status,400);});
test('reject live event',async()=>assert.equal((await call({body:Buffer.from(JSON.stringify({...event,livemode:true}))})).status,400));
test('reject live configuration',async()=>assert.equal((await call({config:{...env,STRIPE_TEST_SECRET_KEY:'sk_live_fake'}})).status,503));
test('reject oversized body',async()=>assert.equal((await call({body:Buffer.alloc(1024*1024+1)})).status,400));
test('ignore unknown event',async()=>{const r=await call({body:Buffer.from(JSON.stringify({...event,type:'customer.created'}))});assert.equal(r.status,200);assert.equal(r.logs.length,0);});
test('never log payload or personal data',async()=>{const r=await call();assert.ok(!JSON.stringify(r.logs).includes('private@example.invalid'));});

test('reject production deployment',async()=>assert.equal((await call({config:{...env,VERCEL:'1',VERCEL_ENV:'production'}})).status,503));
test('reject unrestricted sandbox key',async()=>assert.equal((await call({config:{...env,STRIPE_TEST_SECRET_KEY:'sk_test_fake'}})).status,503));
