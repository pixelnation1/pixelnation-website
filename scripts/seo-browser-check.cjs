const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const pn='https://www.pixelnation.co', rf='https://www.getrepairforge.com';
const items=[['ps5-hdmi-repair','PS5 HDMI port repair','Console Repair'],['xbox-repair','Xbox Series X/S repair','Console Repair'],['board-repair','Board repair','Board Repair'],['data-recovery','Data recovery','Data Recovery']];
(async()=>{
 for(let i=0;i<60;i++){const resp=await fetch(pn+'/mail-in-repair/ps5-hdmi-repair',{cache:'no-store'});if(resp.ok && (await resp.text()).includes('PS5 HDMI port mail-in repair'))break;if(i===59)throw Error('Production SEO release not visible');await new Promise(r=>setTimeout(r,6000));}
 let checks=0;const check=(v,l)=>{assert.ok(v,l);checks++;console.log('PASS',l)};
 const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox']});
 await Promise.all([320,390,1440].map(async width=>{
  const c=await browser.newContext({viewport:{width,height:900},hasTouch:width<768,isMobile:width<768,deviceScaleFactor:1,extraHTTPHeaders:{DNT:'1','Sec-GPC':'1'}});
  await c.route('**/api/**',r=>r.request().method()==='GET'?r.continue():r.fulfill({status:204}));
  const p=await c.newPage();
  for(const [slug,label,service] of items){
   const path='/mail-in-repair/'+slug;
   const resp=await p.goto(pn+path,{waitUntil:'domcontentloaded',timeout:45000});
   check(resp.status()===200,width+' '+slug+' status');
   check(await p.locator('link[rel=canonical]').getAttribute('href')===pn+path,width+' '+slug+' canonical');
   check(await p.locator('meta[name=robots]').getAttribute('content')==='index, follow',width+' '+slug+' indexable');
   const schemas=await p.locator('script[type="application/ld+json"]').evaluateAll(els=>els.flatMap(e=>{try{const j=JSON.parse(e.textContent);return j['@graph']||[j]}catch{return []}}));
   check(schemas.filter(x=>x['@type']==='LocalBusiness').length===1,width+' '+slug+' one location');
   check(schemas.some(x=>x['@type']==='Service'&&x.areaServed?.name==='United States'),width+' '+slug+' national schema');
   check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),width+' '+slug+' no overflow');
   const target=p.getByRole('link',{name:'Request a mail-in repair',exact:true}).first();
   check(await target.getAttribute('href')==='/mail-in-repair?repair='+slug+'#mail-in-request',width+' '+slug+' intake URL');
   await target.click(); await p.waitForURL('**/mail-in-repair?repair='+slug+'#mail-in-request');
   await p.getByText('Requested service:',{exact:false}).waitFor();
   check(await p.getByText('Requested service:',{exact:false}).innerText().then(t=>t.includes(label)),width+' '+slug+' selection label');
   check(await p.locator('#mail-in-request select').evaluateAll((els, expected)=>els.some(e=>e.value===expected), service),width+' '+slug+' service preselection');
  }
  await p.goto(pn+'/locations/wichita/ps5-hdmi-repair',{waitUntil:'domcontentloaded'});
  check(await p.locator('meta[name=robots]').getAttribute('content')==='noindex, follow',width+' regional noindex follow');
  check(await p.getByText('There is no PixelNation branch in Wichita.',{exact:false}).isVisible(),width+' transparent service area');
  check(await p.getByRole('link',{name:'Start a Mail-in Request',exact:true}).first().getAttribute('href')==='/mail-in-repair?repair=ps5-hdmi-repair#mail-in-request',width+' regional intake');
  await p.goto(pn+'/locations/emporia/ps5-hdmi-repair',{waitUntil:'domcontentloaded'});check(await p.locator('meta[name=robots]').getAttribute('content')==='index, follow',width+' primary page indexed');
  check(await p.getByRole('link',{name:'Request a Repair Estimate',exact:true}).first().getAttribute('href')==='/contact?repair=ps5-hdmi-repair#contact-form',width+' local intake');
  await p.getByRole('link',{name:'Request a Repair Estimate',exact:true}).first().click();await p.waitForURL('**/contact?repair=ps5-hdmi-repair#contact-form');
  check(await p.locator('#contact-form').isVisible(),width+' local form loads');
  await p.goto(rf+'/reports/pixelnation/trust',{waitUntil:'domcontentloaded'});check(new URL(p.url()).pathname==='/login',width+' RepairForge private report denied');
  await c.close();
 }));
 for(const path of ['/locations/invalid-city','/locations/constructor','/locations/emporia/invalid-service','/services/invalid-service','/mail-in-repair/not-a-service']){const r=await fetch(pn+path);check(r.status===404,path+' not found');}
 const sitemap=await (await fetch(pn+'/sitemap.xml')).text();
 const urls=[...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(x=>x[1]);
 check(urls.length===new Set(urls).size,'sitemap unique');check(items.every(([slug])=>urls.includes(pn+'/mail-in-repair/'+slug)),'four guides in sitemap');
 check(urls.filter(x=>/\/locations\/[^/]+\/[^/]+$/.test(x)).length===10,'only ten Emporia city-service pages in sitemap');
 const res=await fetch(rf+'/api/integrations/pixelnation',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({op:'trust_showcases'})});
 check(res.status===401,'unsigned RepairForge bridge denied');
 await browser.close(); console.log(checks+' browser and HTTP assertions passed. No repair submitted.');
})().catch(e=>{console.error(e);process.exit(1)});
