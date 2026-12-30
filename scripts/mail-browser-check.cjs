// Time-limited, isolated Chrome check. The only live writes allowed are
// a synthetic visit and local repair click under this run's test campaign.
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const campaign='qa-bcakiipmjdnaehgpfpbmagma'
const base='https://www.pixelnation.co'
async function main(){
 if(Date.now()>Date.parse('2026-12-30T02:30:00Z'))return
 const browser=await chromium.launch({headless:true,channel:'chrome'})
 try{
  const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'})
  const page=await ctx.newPage()
  const results=[]
  await ctx.route('**/*', async route=>{
    const r=route.request()
    if(r.method()==='GET' && new URL(r.url()).origin===base)return route.continue()
    if(r.url()===base+'/api/repair-events' && r.method()==='POST'){
      const body=r.postDataJSON()
      if(body.campaign===campaign && body.source==='TikTok' && body.entry==='Home' && ['visit','local_click'].includes(body.event) && Object.keys(body).length===6 && !results.includes(body.event)){
        results.push(body.event)
        return route.continue()
      }
    }
    return route.abort()
  })
  const event=ev=>page.waitForResponse(r=>r.url()===base+'/api/repair-events' && r.request().postDataJSON()?.event===ev,{timeout:15000})
  const opened=event('visit')
  await page.goto(base+'/?utm_source=tiktok&utm_campaign='+campaign,{waitUntil:'load'})
  const first=await opened
  console.log('Measured synthetic mobile visit',first.status())
  assert.equal(first.status(),204)
  const click=event('local_click')
  await page.locator('main').getByRole('link',{name:/^Start Local Repair/i}).first().tap()
  const second=await click
  console.log('Measured synthetic repair tap',second.status())
  assert.equal(second.status(),204)
  assert.deepEqual(results,['visit','local_click'])
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})