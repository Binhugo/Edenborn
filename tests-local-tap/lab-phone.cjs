const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const url=require('node:url').pathToFileURL(path.resolve(process.argv[2]||'TapTap-Edenborn/h5/index.html')).href
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true})
 const errors=[]
 p.setDefaultTimeout(6500)
 p.on('pageerror',e=>{console.error(e);errors.push(e.message)})
 await p.route(/^https?:/,route=>route.abort())
 if(process.env.LAB_CURRENT)await p.route(/\/lab-phone\.(css|js)$/,route=>route.fulfill({path:path.resolve('TapTap-Edenborn/src/'+route.request().url().split('/').pop())}))
 await p.addInitScript(()=>localStorage.setItem('edenborn.intro209','seen'))
 await p.goto(url,{waitUntil:'domcontentloaded'})
 if(await p.evaluate(()=>typeof labPhone==='undefined')){
  for(const file of ['dialog-phone','lab-phone'])await p.addStyleTag({path:'TapTap-Edenborn/src/'+file+'.css'})
  await p.addScriptTag({path:'TapTap-Edenborn/src/lab-phone.js'})
  await p.evaluate(()=>new MutationObserver(()=>{if(dlg.open)labPhone.adapt($('#content'),dlg)}).observe($('#content'),{childList:true}))
 }
 await p.evaluate(()=>{fresh([],newLab(),0,true);globes=[w];init();paused=true;research()})
 const check=async id=>{
  await p.waitForSelector('#content .labp')
  let data=await p.evaluate(()=>{
   const r=$('#content')
   labPhone.adapt(r,dlg)
   const hidden=[...r.querySelectorAll('button,select,input')].filter(n=>n.clientWidth>0).filter(n=>{
    const b=n.getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2
    return y<r.getBoundingClientRect().bottom&&!n.contains(document.elementFromPoint(x,y))
   }).map(b=>b.textContent)
   return [r.firstElementChild.className,r.scrollWidth-r.clientWidth,r.scrollHeight-r.clientHeight,hidden]
  })
  console.log(id,...data)
  assert.equal(data[1],0)
  assert.deepEqual(data[3],[])
  if(process.env.LAB_SCREEN===id)console.log('SCREEN '+(await p.screenshot({type:'jpeg'})).toString('base64'))
 }
 const page=async i=>p.locator('.labp-tabs button').nth(i).tap()
 for(const [width,height] of [[844,390],[640,320]]){
  await p.setViewportSize({width,height})
  console.log(width,height)
  await p.evaluate(()=>research());await check('research')
  for(let i=1;i<4;i++){await page(i);await check('research'+i)}
  await p.evaluate(()=>tree());await check('tree')
  await page(2);await check('tech2')
  await p.evaluate(()=>{labPhone.reset();if([...document.querySelectorAll('.branches section')].some(n=>n.hidden))throw Error('hidden tech'); proposal(true)})
  await check('free')
  await p.evaluate(()=>proposal());await check('offers')
  await p.locator('[data-offer]').first().tap()
  assert.equal(await p.evaluate(()=>dlg.open),false)
  await p.waitForSelector('[data-track-phone]')
  await p.locator('#proposal').tap();await check('task')
  await page(1);await check('setup')
  await page(0)
  await p.evaluate(()=>runTask('pair'))
  await p.locator('.labp-tabs button[data-track-phone]').tap()
  await p.waitForSelector('#pairApply.guided')
  await check('guided')
  await p.evaluate(()=>{sharedProjects()});await check('projects')
  await p.evaluate(()=>{fresh([],newLab(),0,true);globes=[w];init();paused=true;forecastPanel()})
  await p.waitForSelector('.labp-forecast')
  await check('forecast')
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
