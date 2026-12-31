const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const url=require('node:url').pathToFileURL(path.resolve('TapTap-Edenborn/h5/index.html')).href
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true})
 p.setDefaultTimeout(10000)
 p.on('pageerror',e=>console.error(e))
 const tap=s=>p.locator(s).first().tap()
 const snap=async name=>{await p.waitForTimeout(160); await p.screenshot({path:path.join(__dirname,'phone-'+name+'.png')})}
 await p.goto(url,{timeout:30000,waitUntil:'domcontentloaded'})
 await snap('intro');await tap('#skip209');await tap('[data-path25="skip"]');await tap('#pause')
 await p.evaluate(()=>{$('#toast').hidden=true})
 const size=async (width,height)=>{
  await p.setViewportSize({width,height})
  await p.waitForTimeout(220)
  await snap(width)
  const covered=await p.evaluate(()=>[...document.querySelectorAll('body.tapPhone button')].filter(n=>n.clientWidth>0&&getComputedStyle(n).visibility==='visible').filter(n=>{
   const r=n.getBoundingClientRect()
   return !n.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
  }).map(n=>n.id||n.dataset.group))
  assert.deepEqual(covered,[],'covered at '+width+': '+covered);console.log('PASS '+width)
 }
 await size(844,390)
 for(const id of ['monitor','task']){
  await tap('#fold-'+id);await snap(id);await tap('#'+id+' .tapTitle button[aria-label="关闭面板"]')
 }
 await tap('[data-group="0"]');await snap('plants');await tap('#trayX')
 for(const r of [[800,360],[932,430],[667,375],[568,320],[390,844],[844,390]])await size(...r)
 await tap('#library');await p.waitForSelector('[data-lesson25="0"]');await snap('guide')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})