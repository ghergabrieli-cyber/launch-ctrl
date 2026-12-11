// Test-only Stripe Checkout. No live credentials or client-defined prices.
const plans = Object.freeze({
  quickstart: ['payment','STRIPE_TEST_PRICE_QUICKSTART'],
  crossborder: ['payment','STRIPE_TEST_PRICE_CROSS_BORDER'],
  essential: ['subscription','STRIPE_TEST_PRICE_ESSENTIAL'],
  growth: ['subscription','STRIPE_TEST_PRICE_GROWTH'],
  performance: ['subscription','STRIPE_TEST_PRICE_PERFORMANCE']
});
const locales = new Set(['en','ro','fr','de','it','ru']);
export default async function handler(req,res) {
  res.setHeader('Cache-Control','no-store');
  const fail=(status,error)=>res.status(status).json({error});
  if(req.method!=='POST'){res.setHeader('Allow','POST');return fail(405,'Method not allowed');}
  // Never enable on the production environment.
  const key=process.env.STRIPE_TEST_SECRET_KEY;
  if(process.env.VERCEL_ENV!=='preview'||process.env.STRIPE_TEST_CHECKOUT_ENABLED!=='true'||!/^sk_test_[A-Za-z0-9]+$/.test(key||''))return fail(503,'Test checkout disabled');
  const origin=process.env.STRIPE_TEST_ORIGIN;
  try {const u=new URL(origin);if(u.protocol!=='https:'||u.origin!==origin||req.headers.origin!==origin||req.headers['sec-fetch-site']==='cross-site')return fail(403,'Invalid origin');}catch{return fail(403,'Invalid origin');}
  if((req.headers['content-type']||'').split(';')[0]!=='application/json')return fail(415,'Invalid content type');
  let body=req.body;
  if(typeof body==='string'){if(body.length>1000)return fail(413,'Payload too large');try{body=JSON.parse(body)}catch{return fail(400,'Invalid input')}}
  if(!body||typeof body!=='object'||Array.isArray(body)||Object.keys(body).some(k=>!['plan','locale','attempt'].includes(k))||!Object.hasOwn(plans,body.plan)||!locales.has(body.locale)||typeof body.attempt!=='string'||!(/^[a-f0-9-]{36}$/i.test(body.attempt)))return fail(400,'Invalid selection');
  const [mode,env]=plans[body.plan],price=process.env[env];
  if(!/^price_[A-Za-z0-9]+$/.test(price||''))return fail(503,'Test price not configured');
  const data=new URLSearchParams({mode,'line_items[0][price]':price,'line_items[0][quantity]':'1',success_url:origin+'/stripe-test?result=returned',cancel_url:origin+'/stripe-test?result=cancelled',locale:body.locale,'metadata[plan]':body.plan,'metadata[environment]':'test'});
  try{
    const response=await fetch('https://api.stripe.com/v1/checkout/sessions',{method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/x-www-form-urlencoded','Idempotency-Key':'lc-test-'+body.attempt},body:data,signal:AbortSignal.timeout(10000)});
    if(!response.ok)return fail(502,'Checkout unavailable');
    const session=await response.json();
    if(session.livemode!==false||typeof session.url!=='string'||new URL(session.url).origin!=='https://checkout.stripe.com')return fail(502,'Invalid test session');
    return res.status(200).json({url:session.url});
  }catch{return fail(502,'Checkout unavailable');}
}
