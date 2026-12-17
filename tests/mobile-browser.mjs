/* Browser QA against the checked-out site, not Vercel production.
 * Network is isolated to localhost, rates mocked and all other API calls blocked.
 * Run with: npm install --no-save --package-lock=false playwright@1.62.1
 *           npx playwright install chromium && node tests/mobile-browser.mjs
 */
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import assert from 'node:assert/strict';

const root = process.cwd();
const deploymentConfig=JSON.parse(await readFile(resolve(root,'vercel.json'),'utf8'));
const securityHeaders=(deploymentConfig.headers||[]).filter(rule=>rule.source==='/(.*)'||rule.source==='/:path*').flatMap(rule=>rule.headers);
const candidateCsp=securityHeaders.find(h=>h.key.toLowerCase()==='content-security-policy-report-only')?.value;
assert(candidateCsp,'Missing CSP candidate in deployment configuration');
function applySecurityHeaders(res){
  // Exercise the stricter candidate on localhost only. Production headers are unchanged.
  for(const h of securityHeaders)if(!['content-security-policy','content-security-policy-report-only','strict-transport-security'].includes(h.key.toLowerCase()))res.setHeader(h.key,h.value);
  res.setHeader('Content-Security-Policy',candidateCsp);
}
const output = resolve(root, 'qa-output');
await mkdir(output, { recursive: true });
const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2','.mp3':'audio/mpeg','.wav':'audio/wav'};
const server = createServer(async (req, res) => {
  try {
    const pathname = new URL(req.url, 'http://localhost').pathname;
    if(pathname.startsWith('/api/')) {
      if(pathname === '/api/eur-rates' && req.method === 'GET') {
        res.writeHead(200, {'Content-Type':'application/json'});
        return res.end(JSON.stringify({ date: new Date().toISOString().slice(0,10), rates:{ USD:1.07, RON:5.09, GBP:.86 } }));
      }
      res.writeHead(418); return res.end('No real API requests in browser QA');
    }
    if(req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
    const candidate = resolve(root, '.' + decodeURIComponent(pathname));
    if(candidate !== root && !candidate.startsWith(root + sep)) { res.writeHead(403); return res.end(); }
    for(const file of [candidate, candidate + '.html', resolve(candidate, 'index.html')]) {
      if((await stat(file).catch(()=>null))?.isFile()) {
        applySecurityHeaders(res);
        res.writeHead(200, {'Content-Type':types[extname(file)] || 'application/octet-stream'});
        return res.end(req.method === 'HEAD' ? undefined : await readFile(file));
      }
    }
    res.writeHead(404); res.end('Not found');
  } catch { res.writeHead(500); res.end('Local QA server error'); }
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin = 'http://127.0.0.1:' + server.address().port;
const browser = await chromium.launch({ headless:true });
const results = [];
const failures = [];
const langs = ['', 'ro', 'fr', 'de', 'it', 'ru'];
const routes = ['', 'builds', 'dyno', 'garage', 'cross-border', 'rebuild', 'pit-crew', 'paddock', 'contact'];
const sizes = [{width:320,height:568},{width:390,height:844},{width:430,height:932},{width:768,height:1024},{width:1024,height:768}];
const url = (lang, route) => origin + '/' + [lang,route].filter(Boolean).join('/') + (route ? '' : lang ? '/' : '');
const context = async (viewport, motion='reduce') => {
  const c = await browser.newContext({ viewport, deviceScaleFactor:1, isMobile:true, hasTouch:true, reducedMotion:motion });
  await c.addInitScript(()=>{
    window.__lcPolicyViolations=[];
    document.addEventListener('securitypolicyviolation',e=>{
      window.__lcPolicyViolations.push({directive:e.violatedDirective,blocked:e.blockedURI});
    });
  });
  await c.route('**/*', route => {
    const u = new URL(route.request().url());
    return u.origin === origin && (!u.pathname.startsWith('/api/') || u.pathname === '/api/eur-rates') ? route.continue() : route.abort();
  });
  return c;
};
async function layout(page) {
  return page.evaluate(()=>{
    const w=document.documentElement.clientWidth;
    const rects = [...document.querySelectorAll('main h1, main h2, main h3, main button, main select, main input:not([type="hidden"]), main textarea, main a.button, .lang-switcher, .header-top .brand, .lc-audio-toggle')];
    const outside=rects.filter(el=>{
      if(el.closest('.hp-field,[hidden],[aria-hidden=true]'))return false;
      const r=el.getBoundingClientRect(),s=getComputedStyle(el);
      return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'&&(r.left < -2 || r.right > w+2);
    }).map(el=>({tag:el.tagName,id:el.id,text:el.innerText?.trim().slice(0,80),left:Math.round(el.getBoundingClientRect().left),right:Math.round(el.getBoundingClientRect().right)}));
    return {width:w,documentWidth:document.documentElement.scrollWidth,bodyWidth:document.body.scrollWidth,outside};
  });
}
async function inspect(page, viewport, lang, route) {
  const target=url(lang,route);
  const errors=[];
  const onError=e=>errors.push(e.message);
  page.on('pageerror',onError);
  try {
    const response=await page.goto(target,{waitUntil:'load'});
    assert.equal(response.status(),200);
    assert.equal(await page.locator('html').getAttribute('lang'),lang||'en');
    assert(await page.locator('main h1').first().isVisible(),'Missing visible H1');
    assert.equal(await page.locator('.lang-switcher a.lang').count(),6);
    assert.equal(await page.locator('.site-tabs a').count(),9);
    const measurement=await layout(page);
    const record={viewport:viewport.width,lang:lang||'en',route:route||'home',...measurement,errors};
    results.push(record);
    assert(Math.abs(measurement.width-viewport.width)<=2,'Unexpected CSS viewport width');
    if(measurement.documentWidth>measurement.width+2 || measurement.bodyWidth>measurement.width+2) {
      const details=await page.evaluate(()=>{
        const width=document.documentElement.clientWidth;
        return [...document.querySelectorAll('body *')].map(e=>{
          const r=e.getBoundingClientRect();
          return {tag:e.tagName,cls:typeof e.className==='string'?e.className:'',id:e.id,left:Math.round(r.left),right:Math.round(r.right),scroll:e.scrollWidth,client:e.clientWidth};
        }).filter(e=>e.client>0&&(e.right>width+2||e.scroll>e.client+2)).filter(e=>!['.site-tabs','.site-tabs a'].includes(e.cls)).slice(0,20);
      });
      throw Error('Horizontal page overflow: '+JSON.stringify(measurement)+'; diagnostics: '+JSON.stringify(details));
    }
    assert.equal(measurement.outside.length,0,'Controls or headings outside viewport: '+JSON.stringify(measurement.outside));
    assert.equal(errors.length,0,'JavaScript exceptions: '+errors.join('; '));
    const violations=await page.evaluate(()=>window.__lcPolicyViolations||[]);
    assert.equal(violations.length,0,'Candidate CSP blocked page resources: '+JSON.stringify(violations));
    if((viewport.width===390||viewport.width===768)&&['','dyno','contact','pit-crew'].includes(route)&&(!lang||lang==='ro')) {
      await page.screenshot({path:resolve(output,viewport.width+'-'+(lang||'en')+'-'+(route||'home')+'.png'),fullPage:true,animations:'disabled'});
    }
  } catch(e) {
    failures.push({viewport:viewport.width,lang:lang||'en',route:route||'home',error:e.message});
  } finally { page.off('pageerror',onError); }
}
async function flow(label, viewport, test) {
  const c=await context(viewport,'no-preference');
  const p=await c.newPage();
  try {
    await test(p);
    const violations=await p.evaluate(()=>window.__lcPolicyViolations||[]);
    assert.equal(violations.length,0,'Candidate CSP blocked interaction resources: '+JSON.stringify(violations));
    console.log('PASS',label);
  } catch(e) {
    failures.push({flow:label,error:e.message});
    await p.screenshot({path:resolve(output,'failure-'+label+'.png'),fullPage:true}).catch(()=>{});
  } finally { await c.close(); }
}

try {
  for(const viewport of sizes) {
    const c=await context(viewport);
    const page=await c.newPage();
    for(const lang of langs) for(const route of routes) await inspect(page,viewport,lang,route);
    await c.close();
    console.log('Checked',viewport.width, 'px:',langs.length*routes.length,'pages');
  }
  for(const viewport of [sizes[0],sizes[1],sizes[3],{width:844,height:390}]) {
    const tag=viewport.width+'x'+viewport.height;
    await flow('ignition-'+tag,viewport,async page=>{
      await page.goto(url('',''),{waitUntil:'domcontentloaded'});
      const dialog=page.locator('.lc-ignition-intro[open]');
      await dialog.waitFor({state:'visible',timeout:2000});
      const dial=await dialog.locator('.lc-intro-dial').boundingBox();
      const digits=await dialog.locator('.lc-intro-reading strong').boundingBox();
      assert(dial&&digits&&digits.x>=dial.x-1&&digits.x+digits.width<=dial.x+dial.width+1,'Ignition reading extends outside dial');
      const skip=dialog.locator('.lc-intro-skip');
      const b=await skip.boundingBox();
      assert(b && b.x>=0&&b.y>=0&&b.x+b.width<=viewport.width+1&&b.y+b.height<=viewport.height+1,'Skip button outside screen');
      await page.screenshot({path:resolve(output,'ignition-'+tag+'.png')});
      await skip.tap();
      await dialog.waitFor({state:'hidden',timeout:3000});
      await page.reload({waitUntil:'load'});
      assert.equal(await dialog.count(),0,'Ignition repeated in same tab');
      assert.equal(await page.locator('.lc-replay').count(),0,'Unexpected replay button');
      assert.equal(await page.locator('.lc-audio-toggle').getAttribute('aria-pressed'),'false','Sound should start off');
    });
  }
  await flow('auto-finish',sizes[1],async page=>{
    await page.goto(url('',''),{waitUntil:'domcontentloaded'});
    await page.locator('.lc-ignition-intro[open]').waitFor({state:'visible'});
    await page.locator('.lc-ignition-intro[open]').waitFor({state:'hidden',timeout:5000});
    assert(await page.locator('main h1').isVisible());
  });
  await flow('dyno-contact',sizes[0],async page=>{
    await page.goto(url('','dyno'));
    const initial=await page.locator('#estimateValue').textContent();
    await page.locator('#langs').focus();
    await page.keyboard.press('ArrowRight');
    await page.locator('#booking').check();
    assert.equal(await page.locator('.dy2-versions').textContent(),'12');
    assert.notEqual(await page.locator('#estimateValue').textContent(),initial);
    await page.locator('#lcCurrency').selectOption('USD');
    await page.locator('.lc-currency-equivalent:not([hidden])').first().waitFor({state:'visible'});
    await page.locator('.spec-sheet a[href*="contact"]').tap();
    await page.waitForURL('**/contact?source=dyno');
    assert.equal(await page.locator('[name=pages]').inputValue(),'6');
    assert.equal(await page.locator('[name=languages]').inputValue(),'2');
    assert.match(await page.locator('[name=features]').inputValue(),/Booking/i);
    assert.equal(await page.locator('[name=need]').inputValue(),'Cross-Border');
    assert.equal(await page.locator('#leadForm').evaluate(f=>f.checkValidity()),false);
    await page.locator('.lang[data-lang="ro"]').tap();
    await page.waitForURL('**/ro/contact?source=dyno');
    assert.equal(await page.locator('[name=languages]').inputValue(),'2');
    assert.equal(await page.locator('html').getAttribute('lang'),'ro');
  });
  await flow('rebuild-contact',sizes[1],async page=>{
    await page.goto(url('','rebuild'));
    await page.locator('#auditUrl').fill('https://example.com');
    for(const radio of await page.locator('#auditForm input[value=issue]').all())await radio.check();
    await page.locator('#auditForm button[type=submit]').tap();
    await page.locator('#auditContact').waitFor({state:'visible'});
    await page.locator('#auditContact').tap();
    await page.waitForURL('**/contact?need=Rebuild*');
    assert.equal(await page.locator('[name=need]').inputValue(),'Rebuild');
    assert.equal(await page.locator('[name=website]').inputValue(),'https://example.com/');
    assert.match(await page.locator('[name=notes]').inputValue(),/Self-assessment summary/);
  });
  // Privacy language navigation and Contact server-response copy are tested with synthetic data.
  // Intercept the request inside Playwright; this never reaches Vercel, Resend or Stripe.
  const privacyTitles={en:'Privacy',ro:'Confidențialitate',fr:'Confidentialité',de:'Datenschutz',it:'Informativa sulla privacy',ru:'Конфиденциальность'};
  const contactFeedback={
    en:['The request could not be sent. Please try again.','Your project request has been received.'],
    ro:['Solicitarea nu a putut fi trimisă. Te rugăm să încerci din nou.','Am primit solicitarea'],
    fr:['Impossible d’envoyer votre demande. Veuillez réessayer.','Votre demande a bien été reçue.'],
    de:['Die Anfrage konnte nicht gesendet werden. Bitte versuche es erneut.','Deine Projektanfrage ist eingegangen.'],
    it:['Impossibile inviare la richiesta. Riprova.','Abbiamo ricevuto la tua richiesta.'],
    ru:['Не удалось отправить заявку. Попробуйте ещё раз.','Ваша заявка получена.']
  };
  for(const lang of langs){
    const locale=lang||'en';
    await flow('locale-contact-privacy-'+locale,sizes[1],async page=>{
      await page.goto(url(lang,'contact'));
      await page.locator('#leadForm a[href*="privacy.html"]').click();
      await page.waitForURL('**/privacy.html?lang='+locale);
      assert.equal(await page.locator('html').getAttribute('lang'),locale);
      assert.equal(await page.locator('#privacyTitle').textContent(),privacyTitles[locale]);
      assert.equal(await page.title(),privacyTitles[locale]+' | LAUNCH CTRL');
      assert.equal(await page.locator('[data-privacy-paragraph]').count(),3);
      assert.equal(await page.locator('.lang[aria-pressed=true]').getAttribute('data-lang'),locale);
      for(const [code,title] of Object.entries(privacyTitles)){
        await page.locator('.lang[data-lang="'+code+'"]').click();
        assert.equal(await page.locator('html').getAttribute('lang'),code);
        assert.equal(await page.locator('#privacyTitle').textContent(),title);
        const area=await layout(page);
        assert(area.documentWidth<=area.width+2&&area.outside.length===0,'Privacy overflow '+code);
      }
      await page.locator('.lang[data-lang="'+locale+'"]').click();
      await page.locator('.site-tabs a').last().click();
      await page.waitForURL(url(lang,'contact'));
      let attempts=0;
      await page.route(origin+'/api/lead',async route=>{
        attempts++;
        const body=route.request().postDataJSON();assert.equal(body.need,'Full Build');assert.equal(body.consent,'yes');
        await route.fulfill({status:attempts===1?503:200,contentType:'application/json',body:JSON.stringify({ok:attempts>1})});
      });
      await page.locator('[name=name]').fill('Synthetic QA');
      await page.locator('[name=business]').fill('Example');
      await page.locator('[name=email]').fill('qa@example.com');
      await page.locator('[name=need]').selectOption('Full Build');
      await page.locator('[name=consent]').check();
      await page.locator('#leadForm button[type=submit]').click();
      await page.waitForFunction(msg=>document.querySelector('#leadStatus').textContent===msg,contactFeedback[locale][0]);
      assert.equal(await page.locator('[name=email]').inputValue(),'qa@example.com');
      await page.locator('#leadForm button[type=submit]').click();
      await page.waitForFunction(msg=>document.querySelector('#leadStatus').textContent.includes(msg),contactFeedback[locale][1]);
      assert.equal(await page.locator('[name=email]').inputValue(),'');
      assert.equal(attempts,2);
    });
  }
  await flow('touch-navigation',sizes[0],async page=>{
    await page.goto(url('','builds'));
    const link=page.locator('.site-tabs a[href="/contact"]');
    await link.scrollIntoViewIfNeeded();
    await link.tap();
    await page.waitForURL('**/contact');
    assert(await page.locator('#leadForm').isVisible());
  });
} finally {
  await browser.close();
  await new Promise(r=>server.close(r));
  await writeFile(resolve(output,'report.json'),JSON.stringify({ pages:results.length,failures,results },null,2));
  console.log(JSON.stringify({pages:results.length,failures},null,2));
}
if(failures.length) process.exitCode=1;
