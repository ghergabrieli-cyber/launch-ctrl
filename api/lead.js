import { createHash } from 'node:crypto';
import { isIP } from 'node:net';

// Server-side validation and abuse controls. No customer data is written to logs.
const fields = {name:120,business:180,email:254,country:100,industry:160,website:2048,need:40,pages:3,languages:160,features:1500,deadline:160,budget:40,notes:4000};
const services = new Set(['Quickstart','Full Build','Cross-Border','Rebuild','Shop Build','Full Spec','Pit Crew']);
const budgets = new Set(['','€500–€1,000','€1,000–€2,500','€2,500–€5,000','€5,000–€10,000','€10,000+']);
const accepted = new Set([...Object.keys(fields),'consent','company_website']);
const buckets = new Map();
const WINDOW = 60000, LIMIT = 10, MAX_BUCKETS = 2048;
function limited(key, now = Date.now()) {
  // Best-effort per warm instance; edge WAF is required for distributed enforcement.
  if (!key) return false;
  for (const [k,v] of buckets) if (now >= v.until) buckets.delete(k);
  let b = buckets.get(key);
  if (!b) {
    if (buckets.size >= MAX_BUCKETS) return true;
    buckets.set(key,{count:1,until:now+WINDOW}); return false;
  }
  return ++b.count > LIMIT;
}
function header(req,key) { const v=req.headers?.[key]; return typeof v==='string'?v:''; }
function sameOrigin(req) {
  const origin=header(req,'origin'), host=header(req,'host');
  if (!origin || !host || header(req,'sec-fetch-site')==='cross-site') return false;
  try {const u=new URL(origin);return u.origin===origin && u.host===host && (u.protocol==='https:' || (!process.env.VERCEL && u.protocol==='http:' && ['localhost','127.0.0.1'].includes(u.hostname)));} catch {return false;}
}
function escapeHtml(v) {return v.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function validate(body) {
  if (!body || typeof body!=='object' || Array.isArray(body) || Object.keys(body).some(k=>!accepted.has(k))) return null;
  if (Object.values(body).some(v=>typeof v!=='string')) return null;
  if (body.consent!=='yes') return null;
  const data={};
  for (const [key,max] of Object.entries(fields)) {
    const value=(body[key]||'').trim();
    if(value.length>max || /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(value) || (key!=='notes' && /[\r\n]/.test(value))) return null;
    data[key]=value;
  }
  if (!data.name || !data.business || !services.has(data.need) || !budgets.has(data.budget))return null;
  if (!/^[^\s@<>(),;:"\\]+@[^\s@<>(),;:"\\]+\.[^\s@<>(),;:"\\]+$/.test(data.email))return null;
  if (data.pages && (!/^\d+$/.test(data.pages)||Number(data.pages)<1||Number(data.pages)>200))return null;
  if (data.website) {try{const u=new URL(data.website);if(!['http:','https:'].includes(u.protocol)||u.username||u.password)return null;}catch{return null;}}
  return data;
}
export default async function handler(req,res) {
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  const fail=(status,error)=>res.status(status).json({error});
  if(req.method!=='POST'){res.setHeader('Allow','POST');return fail(405,'Method not allowed.');}
  if(!sameOrigin(req))return fail(403,'Request not allowed.');
  if(header(req,'content-type').split(';')[0].trim().toLowerCase()!=='application/json')return fail(415,'Unsupported content type.');
  const length=header(req,'content-length');
  if(length && (!/^\d+$/.test(length)||Number(length)>25000))return fail(413,'Payload too large.');
  // Only trust platform headers behind the Vercel edge.
  const ip=process.env.VERCEL
    ? (header(req,'x-vercel-forwarded-for') || header(req,'x-forwarded-for')).split(',')[0].trim()
    : req.socket?.remoteAddress;
  if(!ip || !isIP(ip))return fail(503,'Request verification unavailable.');
  if(limited(ip)){res.setHeader('Retry-After','60');return fail(429,'Too many requests. Please try again later.');}
  let body=req.body;
  if(typeof body==='string'){if(Buffer.byteLength(body,'utf8')>25000)return fail(413,'Payload too large.');try{body=JSON.parse(body);}catch{return fail(400,'Invalid JSON payload.');}}
  if(!body||typeof body!=='object'||Array.isArray(body))return fail(400,'Invalid payload.');
  try{if(Buffer.byteLength(JSON.stringify(body),'utf8')>25000)return fail(413,'Payload too large.');}catch{return fail(400,'Invalid payload.');}
  if(typeof body.company_website==='string' && body.company_website.trim())return res.status(200).json({ok:true});
  const data=validate(body);
  if(!data)return fail(400,'Please check the project fields.');
  const apiKey=process.env.RESEND_API_KEY,to=process.env.LEAD_TO_EMAIL,from=process.env.LEAD_FROM_EMAIL||'LAUNCH CTRL <onboarding@resend.dev>';
  if(!apiKey||!to)return fail(503,'Lead intake is being configured. Please try again shortly.');
  const rows=Object.keys(fields).map(key=>`<tr><td style="padding:6px 12px 6px 0;color:#777;text-transform:uppercase;font-size:12px">${key}</td><td style="padding:6px 0;white-space:pre-wrap">${escapeHtml(data[key]||'—')}</td></tr>`).join('');
  try{
    const payload=JSON.stringify({from,to:[to],reply_to:data.email,subject:`LAUNCH CTRL lead — ${data.business} / ${data.need}`,html:`<div style="font-family:Arial,sans-serif"><h1>New LAUNCH CTRL build request</h1><table>${rows}</table></div>`});
    // Resend deduplicates identical retries across instances for 24 hours.
    // Scope to the deployment environment and never send raw form fields as a key.
    const digest=createHash('sha256').update(process.env.VERCEL_ENV || 'local').update('\0').update(payload).digest('hex');
    const response=await fetch('https://api.resend.com/emails',{
      method:'POST',redirect:'error',headers:{'Idempotency-Key':`lead/${digest}`,Authorization:`Bearer ${apiKey}`,'Content-Type':'application/json'},
      signal:AbortSignal.timeout(10000),
      body:payload
    });
    if(response.status===429 || response.status===409){
      res.setHeader('Retry-After','60');
      return fail(503,'Delivery temporarily unavailable. Please try again later.');
    }
    if(!response.ok){console.error('Lead delivery failed',response.status);return fail(502,'The brief could not be delivered. Please try again.');}
    // A successful HTTP status alone does not establish that the provider accepted the message.
    const receipt=await response.json();
    if(typeof receipt?.id!=='string'||!receipt.id.trim())return fail(502,'Delivery acknowledgement unavailable. Please try again.');
  }catch{return fail(502,'Delivery unavailable. Please try again.');}
  return res.status(200).json({ok:true});
}
