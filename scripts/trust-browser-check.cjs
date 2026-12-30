const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const pn='https://www.pixelnation.co', rf='https://www.getrepairforge.com';
(async()=>{
 for(let i=0;i<20;i++){const resp=await fetch(pn+'/why-choose-pixelnation',{cache:'no-store'});if((await resp.text()).includes('Sending a device from outside Emporia?'))break;if(i===19)throw Error('Production trust page not released');await new Promise(r=>setTimeout(r,6000));}
 const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox']});
 let checks=0;
 const check=(value,label)=>{assert.ok(value,label);checks++;console.log('PASS',label);};
 for(const width of [320,390,412,768,1024,1440]){
  const context=await browser.newContext({viewport:{width,height:900},hasTouch:width<768,isMobile:width<768,deviceScaleFactor:1,extraHTTPHeaders:{'DNT':'1','Sec-GPC':'1'}});
  await context.route('**/api/repair-events',r=>r.fulfill({status:204}));
  const page=await context.newPage();
  let res=await page.goto(pn+'/why-choose-pixelnation',{waitUntil:'networkidle',timeout:45000});
  check(res.status()===200,width+' trust page HTTP 200');
  await page.getByRole('heading',{name:'PS5 HDMI connector replacement',exact:true}).waitFor();
  await page.getByRole('heading',{name:'Sending a device from outside Emporia?'}).waitFor();
  check(await page.locator('#repair-evidence img').count()===2,width+' documented photo pair');
  for(const pic of await page.locator('#repair-evidence img').all()){await pic.scrollIntoViewIfNeeded();await pic.evaluate(el=>el.decode());check(await pic.evaluate(el=>el.naturalWidth>0),width+' gallery image loaded');}
  check(await page.getByRole('link',{name:'Read reviews on Google',exact:true}).getAttribute('href').then(s=>s.includes('query_place_id=ChIJ')),width+' Google profile destination');
  check(await page.getByRole('link',{name:'Leave a review',exact:true}).getAttribute('href').then(s=>s.includes('writereview?placeid=')),width+' neutral Google request destination');
  check(await page.getByRole('link',{name:'Start a mail-in request',exact:true}).getAttribute('href')==='/mail-in-repair',width+' mail-in CTA');
  check(await page.getByRole('link',{name:'Track existing repair',exact:true}).getAttribute('href')==='/track-repair',width+' tracker CTA');
  await page.evaluate(()=>document.fonts.ready);
  check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),width+' no horizontal overflow');
  await page.goto(pn+'/#reviews',{waitUntil:'networkidle',timeout:45000});
  check(await page.locator('#reviews').getByRole('link',{name:'Read reviews on Google'}).isVisible(),width+' homepage reviews');
  check(await page.locator('#reviews').getByRole('link',{name:'See repair photos and our repair process'}).getAttribute('href')==='/why-choose-pixelnation#repair-evidence',width+' homepage trust CTA');
  await page.goto(rf+'/reports/pixelnation/trust',{waitUntil:'domcontentloaded',timeout:45000});
  check(new URL(page.url()).pathname==='/login',width+' signed-out report denied');
  check(await page.getByText('Draft a repair case',{exact:true}).count()===0,width+' no private drafts exposed');
  await context.close();
 }
 const r=await fetch(rf+'/api/integrations/pixelnation',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({op:'trust_showcases'})});
 check(r.status===401,'unsigned bridge denied'); 
 await browser.close();
 console.log(checks+' live browser checks passed; no ticket, case, review, analytics event or message submitted.');
})().catch(e=>{console.error(e);process.exit(1)});
