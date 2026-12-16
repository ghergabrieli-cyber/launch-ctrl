import { createHmac, timingSafeEqual } from 'node:crypto';

// Sandbox diagnostic only: no order fulfillment, email sending or billing mutations.
export const EVENTS = new Set([
  'checkout.session.completed','checkout.session.async_payment_succeeded',
  'checkout.session.async_payment_failed','checkout.session.expired',
  'invoice.paid','invoice.payment_failed','invoice.finalization_failed',
  'customer.subscription.created','customer.subscription.updated','customer.subscription.deleted',
  'charge.dispute.created','charge.refunded','radar.early_fraud_warning.created'
]);
const MAX = 1024 * 1024;
function signed(body, signature, secret, now) {
  if(typeof signature !== 'string' || signature.length > 4096) return false;
  const parts = signature.split(',').map(p=>p.trim().split('='));
  const stamps = parts.filter(([k])=>k==='t');
  if(stamps.length!==1 || !/^\d+$/.test(stamps[0][1]||'')) return false;
  const t = stamps[0][1], seconds = Number(t);
  if(!Number.isSafeInteger(seconds) || Math.abs(now/1000-seconds)>300) return false;
  const expected=createHmac('sha256', secret).update(t+'.').update(body).digest();
  return parts.some(([k,v])=>k==='v1' && /^[a-f0-9]{64}$/i.test(v||'') && timingSafeEqual(expected,Buffer.from(v,'hex')));
}
async function raw(req) {
  if(Buffer.isBuffer(req.rawBody)){if(req.rawBody.length>MAX)throw Error('size');return req.rawBody;}
  const chunks=[];let size=0;
  for await (const chunk of req){const b=Buffer.from(chunk);size+=b.length;if(size>MAX)throw Error('size');chunks.push(b);}
  return Buffer.concat(chunks);
}
export function createWebhookHandler({env=process.env,clock=Date.now,log=console.info}={}) {
  return async function handler(req,res) {
    res.setHeader('Cache-Control','no-store');
    const result=(status,data)=>res.status(status).json(data);
    if(req.method!=='POST'){res.setHeader('Allow','POST');return result(405,{error:'method'});}
    const secret=env.STRIPE_TEST_WEBHOOK_SECRET;
    if((env.VERCEL && env.VERCEL_ENV!=='preview')||env.STRIPE_TEST_ENABLED!=='true'||!/^rk_test_[A-Za-z0-9_]+$/.test(env.STRIPE_TEST_SECRET_KEY||'')||!/^whsec_[A-Za-z0-9]+$/.test(secret||''))return result(503,{error:'disabled'});
    let body;try{body=await raw(req);}catch{return result(400,{error:'body'});}
    if(!signed(body,req.headers?.['stripe-signature'],secret,clock()))return result(400,{error:'signature'});
    let event;try{event=JSON.parse(body.toString('utf8'));}catch{return result(400,{error:'json'});}
    if(event?.object!=='event'||event.livemode!==false||!/^evt_[A-Za-z0-9]+$/.test(event.id||'')||typeof event.type!=='string')return result(400,{error:'event'});
    if(!EVENTS.has(event.type))return result(200,{received:true,ignored:true});
    // Diagnostic event IDs/types only; intentionally no customer details or full payload.
    // Replayed events may be logged again; no fulfillment or other non-idempotent side effects.
    log('stripe_sandbox_event', {id:event.id,type:event.type});
    return result(200,{received:true});
  };
}
export default createWebhookHandler();
