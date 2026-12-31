// Run with node tests-local-tap/new-mobile-flow.cjs after building the H5 folder.
// Fresh browser contexts, no login or remote requests. All controls use touch.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const path=require('node:path')
const url=require('node:url').pathToFileURL(path.resolve(__dirname,'../TapTap-Edenborn/h5/index.html')).href

async function run(browser,width,height){
 const context=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,serviceWorkers:'block'})
 const errors=[]
 let step='startup'
 try{
  await context.route(/^https?:\/\//,route=>route.abort())
  const page=await context.newPage()
  page.on('pageerror',e=>errors.push(e.message))
  page.setDefaultTimeout(8500)
  const cd=await context.newCDPSession(page)
  const fingers=(type,...pairs)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints:pairs.map(([x,y],i)=>({id:i+1,x,y}))})
  const tap=async selector=>{
   step='tap '+selector
   const button=page.locator(selector)
   await button.tap()
  }
  const wait=condition=>page.waitForFunction(condition,null,{polling:60})
  const shot=async name=>{
   if(process.env.SHOW_TAP_FLOW==='1'){
    const jpeg=await page.screenshot({type:'jpeg',quality:70})
    console.log('SCREEN '+width+' '+name+' '+jpeg.toString('base64'))
   }
  }
  const mid=width/2
  const drag=async()=>{
   await fingers('touchStart',[mid-142,69])
   for(let i=1;i<=5;i++)await fingers('touchMove',[mid-142+57*i,69+39*i])
   await fingers('touchEnd')
  }
  const checkHud=async()=>{
   step='main HUD visibility'
   const result=await page.evaluate(()=>{
    const visible=id=>{
     const el=document.getElementById(id)
     if(!el)return false
     const r=el.getBoundingClientRect(),s=getComputedStyle(el)
     return s.visibility==='visible'&&s.opacity!=='0'&&r.width>0&&r.height>0&&r.left<innerWidth&&r.bottom>0&&r.right>0&&r.top<innerHeight
    }
    const blocked=['harvest','storeRoom','waterView'].filter(id=>{
     const b=document.getElementById(id)
     if(!visible(id)||b.disabled)return true
     const r=b.getBoundingClientRect()
     return r.left<0||r.right>innerWidth||r.top<0||r.bottom>innerHeight||
      !b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
    })
    return {panels:['monitor','task'].filter(visible),blocked}
   })
   assert.deepEqual(result,{panels:[],blocked:[]})
  }
  const checkNet=async()=>{
   const unexpected=await page.evaluate(()=>{
    const buttons=document.querySelectorAll('header button, nav button,#base button,#fold-base,.tapKeys button,#corner button')
    return Array.from(buttons).filter(b=>b.getBoundingClientRect().width&&getComputedStyle(b).visibility==='visible').map(b=>b.id||b.textContent)
   })
   if(unexpected.length){
    console.error('Unhidden controls behind net',width,unexpected)
    process.exitCode=1
   }
  }
  await page.goto(url,{waitUntil:'domcontentloaded',timeout:45000})
  if(process.env.DEBUG_TAP_FLOW){
   page.on('console',m=>{if(m.text().startsWith('HANDLER'))console.log(m.text())})
   await page.evaluate(()=>{
    for(const type of ['pointerdown','pointerup','touchstart','touchend','click'])document.addEventListener(type,e=>{
     console.log('HANDLER',type,e.target.id,e.target.parentElement?.id,Math.round(performance.now()))
    },true)
   })
  }
  await tap('#skip209')
  await tap('[data-path25="skip"]')
  // The only fixture change: populate an editable globe and freeze simulation time.
  await page.evaluate(()=>{
   let seed=15
   Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
   fresh([],newLab(),0,true);globes=[w];init();w.mode=3;paused=true;hud()
  })
  await page.waitForTimeout(380)
  await shot('hud')
  await checkHud()
  await tap('#waterView')
  await wait(()=>pendingDive)
  step='landing and joystick'
  await page.touchscreen.tap(mid,height*.5)
  await wait(()=>waterView)
  await shot('dive')
  const rect=await page.locator('#tapStick').boundingBox()
  assert(rect,'joystick is not visible')
  const x=rect.x+rect.width/2,y=rect.y+rect.height/2
  await fingers('touchStart',[x,y-22])
  await fingers('touchStart',[x,y-22],[mid+100,157])
  await fingers('touchMove',[x+10,y-31],[mid+122,161])
  await wait(()=>swimKeys.has('KeyW'))
  await fingers('touchEnd')
  await wait(()=>!swimKeys.size&&!dlg.open)
  await tap('#waterView')
  await wait(()=>!waterView)
  await checkHud()
  await tap('#harvest')
  await tap('dialog[open] #checkAll')
  await shot('filter')
  await tap('dialog[open] #actions button:text-matches("^开始拉网")')
  step='drag-select and collect'
  await wait(()=>harvest207.active&&!dlg.open)
  await drag()
  await wait(()=>netMode?.selected?.size>0)
  await shot('collection')
  await checkNet()
  const selected=await page.evaluate(()=>netMode.selected.size)
  await tap('#confirmNet')
  await wait(()=>w.lab.hold?.length>0&&harvest207.active&&netMode.selected.size===0)
  const batches=await page.evaluate(()=>w.lab.hold.length)
  await tap('#netGuide207 button')
  await wait(()=>!netMode)
  if(!process.env.FAST_TAP_FLOW)await page.waitForTimeout(550)
  await checkHud()
  await tap('#storeRoom')
  if(process.env.DEBUG_TAP_FLOW){
   console.log(await page.evaluate(()=>[dlg.open,dlg.innerText.slice(0,95),w.lab.hold?.length]))
  }
  await wait(()=>dlg.open&&!!document.querySelector('.crate'))
  await shot('storage')
  const grass=page.locator('dialog[open] .crate').filter({hasText:'草丛'}).locator('button[data-drop]')
  assert.equal(await grass.innerText(),'批量投放')
  await grass.tap()
  step='open batch from storage'
  await wait(()=>netMode?.batch&&!dlg.open)
  step='pinch to zoom'
  const before=await page.evaluate(()=>({zoom,plants:w.plants.length,count:netMode.lot.items.length}))
  await fingers('touchStart',[mid-50,155],[mid+50,155])
  await fingers('touchMove',[mid-80,158],[mid+80,148])
  await fingers('touchEnd')
  const enlarged=await page.evaluate(()=>zoom)
  assert(enlarged>before.zoom&&await page.evaluate(()=>!netMode.drag&&!netMode.count),'pinching must not deploy a net')
  step='batch release drag'
  await drag()
  await wait(()=>netMode?.count>0&&!netMode.drag)
  await shot('release')
  await checkNet()
  const released=await page.evaluate(()=>netMode.count)
  await tap('#confirmNet')
  await wait(()=>!netMode)
  const after=await page.evaluate(()=>({plants:w.plants.length,left:w.lab.hold.filter(g=>g.base==='p0').reduce((n,g)=>n+g.items.length,0)}))
  assert.equal(after.plants-before.plants,released)
  assert.equal(after.left,before.count-released)
  await checkHud()
  assert.deepEqual(errors,[])
  console.log('PASS',width+'×'+height,{selected,batches,zoom:enlarged.toFixed(2),released,left:after.left})
 }catch(error){
  console.error('FAIL',width+'×'+height,step,errors,error.message)
  process.exitCode=1
 }finally{await context.close()}
}

;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{for(const [width,height] of [[844,390],[667,375]])await run(browser,width,height)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
