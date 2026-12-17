/* Indicative conversions only; no payment, tracking, credentials or user inputs. */
const SOURCE='https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml';
export function parseReferenceRates(xml, now=new Date()){
  if(typeof xml!=='string'||xml.length>50000)throw new Error('Invalid feed');
  const date=xml.match(/<Cube\s+time=['"](\d{4}-\d{2}-\d{2})['"]\s*>/)?.[1];
  const timestamp=Date.parse(date+'T00:00:00Z');
  if(!date||!Number.isFinite(timestamp)||new Date(timestamp).toISOString().slice(0,10)!==date||timestamp>now.getTime()+86400000||now.getTime()-timestamp>7*86400000)throw new Error('Stale or invalid date');
  const rates={EUR:1};
  for(const currency of ['RON','USD','GBP']){
    const value=Number(xml.match(new RegExp("<Cube\\s+currency=['\"]"+currency+"['\"]\\s+rate=['\"]([0-9.]+)['\"]\\s*\\/?>"))?.[1]);
    if(!Number.isFinite(value)||value<=0||value>100)throw new Error('Invalid rate');
    rates[currency]=value;
  }
  return {date,rates,source:'ECB'};
}
export default async function handler(req,res){
  res.setHeader('X-Content-Type-Options','nosniff');
  if(req.method!=='GET'){res.setHeader('Allow','GET');return res.status(405).json({error:'Method not allowed'});}
  try{
    const response=await fetch(SOURCE,{signal:AbortSignal.timeout(6000),redirect:'error'});
    if(!response.ok)throw new Error('Reference feed unavailable');
    const data=parseReferenceRates(await response.text());
    res.setHeader('Cache-Control','public, max-age=300, s-maxage=3600');
    return res.status(200).json(data);
  }catch{
    res.setHeader('Cache-Control','no-store');
    return res.status(503).json({error:'Reference rates unavailable'});
  }
}
