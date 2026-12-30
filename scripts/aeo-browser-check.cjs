const {chromium}=require('playwright');const assert=require('node:assert/strict');
const pn='https://www.pixelnation.co',rf='https://www.getrepairforge.com',jarvis='https://jarvis-personal-mobile.vercel.app',devices='https://pixelnation-jarvis-devices.vercel.app';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 let checks=0;const check=(x,label)=>{assert.ok(x,label);checks++;console.log('PASS',label)};
 for(let i=0;i<48;i++){try{const [a,b,c]=await Promise.all([fetch(pn+'/repair-answers',{cache:'no-store'}),fetch(jarvis+'/command-center.js',{cache:'no-store'}),fetch(rf+'/reports/pixelnation/ai-visibility',{redirect:'manual'})]);if(a.ok&&(await a.text()).includes('Electronics repair questions, answered.')&&b.ok&&(await b.text()).includes('PixelNation · AI search readiness')&&[302,303,307,308].includes(c.status))break;}catch{}if(i===47)throw Error('Release not yet visible');await sleep(5000);}
 const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox']});
 await Promise.all([320,390,1440].map(async width=>{
  const context=await browser.newContext({viewport:{width,height:900},isMobile:width<768,hasTouch:width<768,deviceScaleFactor:1,extraHTTPHeaders:{DNT:'1','Sec-GPC':'1'}});
  await context.route('**/api/**',r=>r.request().method()==='GET'?r.continue():r.fulfill({status:204}));
  const page=await context.newPage();let res=await page.goto(pn+'/repair-answers',{waitUntil:'domcontentloaded'});
  check(res.status()===200,width+' answer center 200');
  check(await page.locator('link[rel=canonical]').getAttribute('href')===pn+'/repair-answers',width+' canonical');
  check(await page.locator('main article article[id]').count()===18,width+' 18 answers');
  check(await page.locator('#ps5-price').innerText().then(s=>s.includes('$149.99')),width+' current price');
  check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),width+' answer center no overflow');
  await page.locator('#ps5-price').getByRole('link',{name:'Request service'}).click();await page.waitForURL('**/contact?repair=ps5-hdmi-repair#contact-form');check(await page.locator('#contact-form').isVisible(),width+' local intake');
  await page.goto(pn+'/repair-answers',{waitUntil:'domcontentloaded'});await page.locator('#nationwide-mail').getByRole('link',{name:'Request service'}).click();await page.waitForURL('**/mail-in-repair?repair=ps5-hdmi-repair#mail-in-request');
  check(await page.getByText('Requested service:',{exact:false}).innerText().then(s=>s.includes('PS5 HDMI port repair')),width+' mail-in intake preselected');
  await page.goto(pn+'/mail-in-repair/ps5-hdmi-repair',{waitUntil:'domcontentloaded'});check(await page.locator('#ps5-price').isVisible(),width+' national direct answer');
  await page.goto(pn+'/phone-repair',{waitUntil:'domcontentloaded'});check(await page.locator('#phone-charge').isVisible(),width+' phone direct answer');
  await page.goto(rf+'/reports/pixelnation/ai-visibility',{waitUntil:'domcontentloaded'});check(new URL(page.url()).pathname==='/login',width+' owner report signed-out protection');
  check(await page.getByText('Save today’s observation',{exact:true}).count()===0,width+' no owner form exposed');
  await page.goto(jarvis+'/#autonomous',{waitUntil:'domcontentloaded'});check(await page.locator('#autonomousPanel').count()===1,width+' Jarvis dashboard shell');
  await context.close();
 }));
 // Simulate traffic without a privacy signal and intercept ALL writes before navigation.
 const context=await browser.newContext({viewport:{width:390,height:850}});let tags=[];
 await context.route('**/api/**',r=>{if(r.request().method()!=='GET'){if(r.request().url().endsWith('/api/repair-events'))tags.push(r.request().postDataJSON());return r.fulfill({status:204});}return r.continue()});
 const page=await context.newPage();
 await page.goto(pn+'/repair-answers?utm_source=chatgpt.com',{waitUntil:'networkidle'});
 check(tags.some(t=>t.source==='Referral'&&t.campaign==='ai-tag-chatgpt'&&t.entry==='Other repair page'),'explicit AI tag captured, no production event');
 await page.evaluate(()=>sessionStorage.clear());tags=[];
 await page.goto(pn+'/repair-answers',{referer:'https://www.perplexity.ai/',waitUntil:'networkidle'});
 check(tags.some(t=>t.source==='Referral'&&t.campaign==='ai-ref-perplexity'),'recognized AI referrer captured, no production event');
 await context.close();
 const robots=await (await fetch(pn+'/robots.txt')).text();check(robots.includes('OAI-SearchBot')&&robots.includes('PerplexityBot')&&robots.includes('Disallow: /account'),'search agents and private exclusions');
 const sitemap=await (await fetch(pn+'/sitemap.xml')).text();check(sitemap.includes(pn+'/repair-answers</loc>'),'answer center in sitemap');
 for(const host of [jarvis,devices]){const r=await fetch(host+'/command-center.js');check(r.ok&&(await r.text()).includes('PixelNation · AI search readiness'),host+' deployed script');}
 const priv=await fetch(jarvis+'/api/business-monitor',{method:'POST',headers:{origin:jarvis,'content-type':'application/json'},body:JSON.stringify({op:'read'})});check(priv.status===403,'Jarvis unsigned private monitor denied');
 const bridge=await fetch(rf+'/api/integrations/pixelnation',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({op:'trust_showcases'})});check(bridge.status===401,'unsigned RepairForge bridge denied');
 await browser.close();console.log(checks+' production assertions passed; no repair or analytics event submitted.');
})().catch(e=>{console.error(e);process.exit(1)});
