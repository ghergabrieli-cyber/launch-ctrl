import { timingSafeEqual, createHash } from 'node:crypto';

// Deliberately test-only. Never accept a live or restricted live API key.
export const CATALOG = Object.freeze({
  quickstart: Object.freeze({ amount:89000, mode:'payment', priceEnv:'STRIPE_TEST_PRICE_QUICKSTART' }),
  essential: Object.freeze({ amount:9900, mode:'subscription', priceEnv:'STRIPE_TEST_PRICE_ESSENTIAL' }),
  growth: Object.freeze({ amount:24900, mode:'subscription', priceEnv:'STRIPE_TEST_PRICE_GROWTH' }),
  performance: Object.freeze({ amount:49900, mode:'subscription', priceEnv:'STRIPE_TEST_PRICE_PERFORMANCE' }),
});
const locales = new Set(['en','ro','fr','de','it','ru']);
const buckets = new Map();
const hash = value => createHash('sha256').update(value).digest();
const header = (req,name) => typeof req.headers?.[name] === 'string' ? req.headers[name] : '';
function config(env) {
  if ((env.VERCEL && env.VERCEL_ENV !== 'preview') || env.STRIPE_TEST_ENABLED !== 'true' || !/^rk_test_[A-Za-z0-9_]+$/.test(env.STRIPE_TEST_SECRET_KEY || '') || (env.STRIPE_TEST_ACCESS_TOKEN || '').length < 32) return null;
  try { const u = new URL(env.STRIPE_TEST_ORIGIN); if (u.protocol !== 'https:' || u.origin !== env.STRIPE_TEST_ORIGIN || u.username || u.password) return null; return {origin:u.origin,key:env.STRIPE_TEST_SECRET_KEY,token:env.STRIPE_TEST_ACCESS_TOKEN}; } catch {return null;}
}
function limited(key, now=Date.now()) {
  for(const [k,v] of buckets) if(v.until<=now)buckets.delete(k);
  let b=buckets.get(key); if(!b){if(buckets.size>=2048)return true;buckets.set(key,{count:1,until:now+60000});return false;}return ++b.count>12;
}
function jsonBody(req) {
  let b=req.body; if(typeof b==='string'){if(Buffer.byteLength(b)>4096)return null;try{b=JSON.parse(b);}catch{return null;}}
  if(!b || typeof b!=='object' || Array.isArray(b))return null;
  try {if(Buffer.byteLength(JSON.stringify(b))>4096)return null;}catch{return null;}return b;
}
function only(b,keys){return Object.keys(b).every(k=>keys.includes(k));}
async function stripe(c,path,params,fetcher,idem) {
  const headers={Authorization:`Bearer ${c.key}`, 'Stripe-Version':'2026-11-18.endive'};
  if(params)headers['Content-Type']='application/x-www-form-urlencoded';
  if(idem) headers['Idempotency-Key']=idem;
  const r=await fetcher('https://api.stripe.com/v1/'+path,{method:params?'POST':'GET',headers,body:params?new URLSearchParams(params):undefined,signal:AbortSignal.timeout(10000)});
  if(!r.ok)throw new Error('Stripe unavailable');return r.json();
}
function validPrice(p,offer,id) {
  return p?.id===id && p.object==='price' && p.livemode===false && p.active===true && p.currency==='eur' && p.unit_amount===offer.amount && p.billing_scheme==='per_unit' && (offer.mode==='payment'?p.type==='one_time'&&!p.recurring:p.type==='recurring'&&p.recurring?.interval==='month'&&p.recurring?.interval_count===1&&p.recurring?.usage_type==='licensed');
}
function approvedSession(s,id) {
  const plan=s?.metadata?.lc_plan,offer=Object.hasOwn(CATALOG,plan||'')?CATALOG[plan]:null;
  return s?.id===id && s.object==='checkout.session' && s.livemode===false && s.metadata?.lc_environment==='test' && s.metadata?.lc_application==='launch-ctrl' && offer && s.currency==='eur' && s.mode===offer.mode && s.amount_total===offer.amount ? offer:null;
}
function stripeUrl(value,host){try{const u=new URL(value);return u.protocol==='https:'&&u.hostname===host&&!u.username&&!u.password?u.href:null;}catch{return null;}}
export function createHandler({env=process.env,fetcher=globalThis.fetch}={}) {
  return async function handler(req,res) {
    res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
    const fail=(status,error)=>res.status(status).json({error});
    if(req.method!=='POST'){res.setHeader('Allow','POST');return fail(405,'method');}
    const c=config(env);if(!c)return fail(503,'disabled');
    if(header(req,'origin')!==c.origin||header(req,'sec-fetch-site')==='cross-site')return fail(403,'origin');
    if(header(req,'content-type').split(';')[0].trim().toLowerCase()!=='application/json')return fail(415,'content');
    const length=header(req,'content-length');if(length&&(!/^\d+$/.test(length)||Number(length)>4096))return fail(413,'size');
    const key=env.VERCEL?header(req,'x-forwarded-for').split(',')[0].trim():req.socket?.remoteAddress;
    if(key&&key.length<=64&&limited(key)){res.setHeader('Retry-After','60');return fail(429,'rate');}
    const token=header(req,'x-lc-test-token');if(token.length>512||!timingSafeEqual(hash(token),hash(c.token)))return fail(403,'access');
    const b=jsonBody(req);if(!b)return fail(400,'request');
    try {
      if(b.action==='create'){
        if(!only(b,['action','plan','locale','requestId'])||typeof b.plan!=='string'||!Object.hasOwn(CATALOG,b.plan)||!locales.has(b.locale)||typeof b.requestId!=='string'||!/^[a-f0-9-]{36}$/i.test(b.requestId))return fail(400,'request');
        const offer=CATALOG[b.plan],id=env[offer.priceEnv];if(!/^price_[A-Za-z0-9]+$/.test(id||''))return fail(503,'catalog');
        const price=await stripe(c,'prices/'+id,null,fetcher);if(!validPrice(price,offer,id))return fail(503,'catalog');
        const base=c.origin+'/checkout-test?lang='+b.locale;
        const params={mode:offer.mode,'line_items[0][price]':id,'line_items[0][quantity]':'1',integration_identifier:'launch-ctrl-sandbox-kqmtvpxa',locale:b.locale,billing_address_collection:'required','tax_id_collection[enabled]':'true',success_url:base+'&session_id={CHECKOUT_SESSION_ID}',cancel_url:base+'&cancelled=1','metadata[lc_environment]':'test','metadata[lc_application]':'launch-ctrl','metadata[lc_plan]':b.plan};
        if(offer.mode==='payment'){params.customer_creation='always';params['invoice_creation[enabled]']='true';params['invoice_creation[invoice_data][metadata][lc_environment]']='test';params['invoice_creation[invoice_data][metadata][lc_application]']='launch-ctrl';params['invoice_creation[invoice_data][metadata][lc_plan]']=b.plan;}
        if(offer.mode==='subscription'){params['subscription_data[metadata][lc_environment]']='test';params['subscription_data[metadata][lc_application]']='launch-ctrl';params['subscription_data[metadata][lc_plan]']=b.plan;}
        const session=await stripe(c,'checkout/sessions',params,fetcher,`lc-test-${b.plan}-${b.locale}-${b.requestId}`);
        const url=stripeUrl(session?.url,'checkout.stripe.com');if(session?.livemode!==false||!/^cs_test_[A-Za-z0-9]+$/.test(session?.id||'')||!url)return fail(502,'stripe');
        return res.status(200).json({url});
      }
      if(b.action==='status'||b.action==='portal'){
        if(!only(b,['action','sessionId','locale'])||typeof b.sessionId!=='string'||!/^cs_test_[A-Za-z0-9]{10,250}$/.test(b.sessionId)||!locales.has(b.locale))return fail(400,'request');
        const s=await stripe(c,'checkout/sessions/'+b.sessionId,null,fetcher),offer=approvedSession(s,b.sessionId);if(!offer)return fail(404,'session');
        if(b.action==='status')return res.status(200).json({state:s.status==='complete'&&s.payment_status==='paid'?'paid':s.status==='expired'?'expired':'pending',plan:s.metadata.lc_plan,subscription:offer.mode==='subscription',amount:offer.amount});
        if(offer.mode!=='subscription'||s.status!=='complete'||s.payment_status!=='paid'||!/^cus_[A-Za-z0-9]+$/.test(s.customer||''))return fail(400,'session');
        // The shared tester token authorizes sandbox-only access. Live portal must use authenticated customer ownership.
        const portal=await stripe(c,'billing_portal/sessions',{customer:s.customer,return_url:c.origin+'/checkout-test?lang='+b.locale+'&session_id='+b.sessionId},fetcher);
        const url=stripeUrl(portal?.url,'billing.stripe.com');if(portal?.livemode!==false||!url)return fail(502,'stripe');
        return res.status(200).json({url});
      }
      return fail(400,'request');
    } catch {return fail(502,'stripe');}
  };
}
export default createHandler();
