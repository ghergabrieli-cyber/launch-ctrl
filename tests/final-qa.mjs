// Local, isolated browser audit. No live APIs, no contact submissions, no Stripe calls.
import { createServer } from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';
const require = createRequire(import.meta.url);
const root = process.cwd(), out = path.join(root, 'final-qa-output');
await fs.mkdir(out,{recursive:true});
const config = JSON.parse(await fs.readFile('vercel.json','utf8'));
const types = {'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.webp':'image/webp','.svg':'image/svg+xml','.xml':'application/xml','.txt':'text/plain'};
const server=createServer(async(req,res)=>{
  try {
    const u=new URL(req.url,'http://127.0.0.1');
    if(u.pathname==='/api/eur-rates'){res.setHeader('content-type','application/json');return res.end(JSON.stringify({base:'EUR',date:new Date().toISOString().slice(0,10),rates:{EUR:1,USD:1.15,RON:5,GBP:.85,CHF:.95}}));}
    if(u.pathname.startsWith('/api/')){res.statusCode=503;return res.end('Isolated QA: API disabled');}
    let p=path.resolve(root,'.'+decodeURIComponent(u.pathname));
    if(p!==root&&!p.startsWith(root+path.sep)){res.statusCode=403;return res.end();}
    if(u.pathname.endsWith('/')||u.pathname==='/') p=path.join(p,'index.html');
    else if(!path.extname(p)) p+='.html';
    const body=await fs.readFile(p);
    for(const rule of config.headers||[]) if(rule.source==='/(.*)'||rule.source==='/:path*')for(const h of rule.headers)res.setHeader(h.key,h.value);
    res.setHeader('Content-Type',types[path.extname(p)]||'application/octet-stream');
    res.end(body);
  }catch{res.statusCode=404;res.end('Not found');}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port;
const sitemap=await fs.readFile('sitemap.xml','utf8');
const mobileRoutes=[...new Set([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>new URL(m[1]).pathname).concat(['/privacy.html','/checkout-test']))];
const coreRoutes=['','builds','dyno','garage','cross-border','rebuild','pit-crew','paddock','contact'];
const desktopRoutes=['','ro/','fr/','de/','it/','ru/'].flatMap(l=>coreRoutes.map(r=>'/'+l+r));
const results=[], scores=[];
const minScores={performance:95,accessibility:100,'best-practices':95,seo:95};
function belowThreshold(record){
  if(record.error||!record.scores)return true;
  return Object.entries(minScores).some(([category,min])=>!Number.isFinite(record.scores[category])||record.scores[category]<min);
}
const doAxe=!process.argv.includes('--lighthouse-only'),doLighthouse=!process.argv.includes('--axe-only');
try{
  if(doAxe){
  const browser=await chromium.launch();
  for(const [mode,targets,viewport] of [['mobile',mobileRoutes,{width:390,height:844}],['desktop',desktopRoutes,{width:1365,height:900}]]){
    const context=await browser.newContext({viewport,reducedMotion:'reduce'});
    await context.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
    const page=await context.newPage();
    for(const target of targets){
      const response=await page.goto(base+target,{waitUntil:'load'});
      if(!response.ok())throw Error('HTTP '+response.status()+' '+target);
      await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
      const result=await page.evaluate(()=>window.axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','best-practice']},rules:{'label-content-name-mismatch':{enabled:true}}}));
      const violations=result.violations.map(v=>({id:v.id,impact:v.impact,description:v.description,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}));
      results.push({route:target,mode,violations,incomplete:result.incomplete.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))});
      console.log('AXE',mode,target,violations.map(v=>v.id+'('+v.nodes.length+')').join(', ')||'PASS');
      await fs.writeFile(path.join(out,'accessibility.json'),JSON.stringify(results,null,2));
    }
    await context.close();
  }
  await browser.close();
  }
  const cases=[['home-mobile','/','mobile'],['home-desktop','/','desktop'],['builds-mobile','/builds','mobile'],['dyno-mobile','/dyno','mobile'],['contact-mobile','/contact','mobile'],['pit-crew-mobile','/pit-crew','mobile']];
  if(doLighthouse)for(const [name,route,mode] of cases){
    const dest=path.join(out,name+'.json');
    const args=['node_modules/lighthouse/cli/index.js',base+route,'--quiet','--output=json','--output-path='+dest,'--only-categories=performance,accessibility,best-practices,seo','--chrome-flags=--headless --no-sandbox --disable-dev-shm-usage','--max-wait-for-load=45000',...(mode==='desktop'?['--preset=desktop']:[])];
    const code=await new Promise((resolve,reject)=>{const child=spawn(process.execPath,args,{stdio:'inherit',env:{...process.env,CHROME_PATH:chromium.executablePath()}});child.on('error',reject);child.on('exit',resolve);});
    if(code!==0){scores.push({name,error:'Lighthouse exit '+code});continue;}
    const r=JSON.parse(await fs.readFile(dest,'utf8'));
    const record={name,route,mode,version:r.lighthouseVersion,scores:Object.fromEntries(Object.entries(r.categories).map(([k,v])=>[k,Math.round(v.score*100)])),metrics:Object.fromEntries(['first-contentful-paint','largest-contentful-paint','total-blocking-time','cumulative-layout-shift','speed-index'].map(k=>[k,r.audits[k]?.displayValue])),failed:Object.values(r.audits).filter(a=>a.score!==null&&a.score<.9&&a.scoreDisplayMode!=='informative').map(a=>a.id)};
    scores.push(record);console.log('LIGHTHOUSE',JSON.stringify(record));await fs.writeFile(path.join(out,'lighthouse-summary.json'),JSON.stringify(scores,null,2));
  }
  console.log('FINAL QA',JSON.stringify({axePages:results.length,axePagesWithViolations:results.filter(r=>r.violations.length).length, lighthouse:scores,lighthouseMinimums:minScores,lighthouseBelowMinimum:scores.filter(belowThreshold).map(r=>r.name)}));
  if((doAxe&&(results.some(r=>r.violations.length)||results.length!==mobileRoutes.length+desktopRoutes.length))||(doLighthouse&&(scores.some(belowThreshold)||scores.length!==6)))process.exitCode=1;
}finally{await new Promise(r=>server.close(r));}
