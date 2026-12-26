import test from 'node:test';
import assert from 'node:assert/strict';
import handler,{parseReferenceRates} from '../api/eur-rates.js';
const xml=(date='2026-12-16',usd='1.1')=>`<gesmes:Envelope><Cube><Cube time='${date}'><Cube currency='USD' rate='${usd}'/><Cube currency='GBP' rate='0.83'/><Cube currency='RON' rate='5.3'/></Cube></Cube></gesmes:Envelope>`;
test('extracts all reference rates and source date from ECB feed',()=>{
 assert.deepEqual(parseReferenceRates(xml(),new Date('2026-12-17T12:00:00Z')),{date:'2026-12-16',rates:{EUR:1,RON:5.3,USD:1.1,GBP:0.83},source:'ECB'});
});
test('rejects invalid date, stale feed and invalid or missing rates',()=>{
 const now=new Date('2026-12-17T12:00:00Z');
 for(const input of [xml('2026-11-01'),xml('2027-01-01'),xml('2026-02-31'),xml('2026-12-16','0'),xml().replace("currency='RON'","currency='JPY'"),'invalid'])assert.throws(()=>parseReferenceRates(input,now));
});
test('GET only, cached reference data, graceful failure and no live requests in tests',async()=>{
 const real=globalThis.fetch;let calls=0;
 try{
  const date=new Date().toISOString().slice(0,10);
  globalThis.fetch=async (url,options)=>{calls++;assert.equal(url,'https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml');assert.equal(options.redirect,'error');return {ok:true,text:async()=>xml(date)};};
  async function request(method){const out={headers:{}};await handler({method},{setHeader(k,v){out.headers[k]=v;},status(n){out.status=n;return this;},json(v){out.data=v;}});return out;}
  assert.equal((await request('POST')).status,405);assert.equal(calls,0);
  const a=await request('GET');assert.equal(a.status,200);assert.equal(a.data.date,date);assert.match(a.headers['Cache-Control'],/s-maxage/);
  globalThis.fetch=async()=>{throw Error('offline');};
  const b=await request('GET');assert.equal(b.status,503);assert.equal(b.headers['Cache-Control'],'no-store');
 }finally{globalThis.fetch=real;}
});
