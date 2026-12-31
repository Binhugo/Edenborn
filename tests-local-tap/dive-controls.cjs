// node tests-local-tap/dive-controls.cjs [TapTap-Edenborn/h5/index.html]
// A private browser profile, seeded meadow, no live accounts or network traffic.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const path=require('node:path')
const url=require('node:url').pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'../TapTap-Edenborn/h5/index.html'))).href
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 const errors=[]
 let stage='entry'
 try{
  const page=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'no-preference'})
  await page.route(/^https?:/,route=>route.abort())
  page.on('pageerror',e=>errors.push(e.stack))
  page.setDefaultTimeout(9000)
  await page.addInitScript(()=>localStorage.setItem('edenborn.intro209','seen'))
  await page.goto(url,{waitUntil:'domcontentloaded',timeout:45000})
  const ev=fn=>page.evaluate(fn)
  const wait=(fn,arg)=>page.waitForFunction(fn,arg,{polling:40})
  const tap=id=>page.locator('#'+id).tap()
  const cd=await page.context().newCDPSession(page)
  const fingers=(type,...points)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y],i)=>({x,y,id:i+1}))})
  const down=(...pts)=>fingers('touchStart',...pts),move=(...pts)=>fingers('touchMove',...pts)
  const up=()=>fingers('touchEnd'),cancel=()=>fingers('touchCancel')
  const middle=async id=>{
   const r=await page.locator('#'+id).boundingBox()
   assert(r,id+' not visible')
   return [r.x+r.width/2,r.y+r.height/2]
  }
  const check=async required=>{
   await page.screenshot({path:path.join(__dirname,'roam-'+stage.replace(/[^a-z0-9]/gi,'-')+'.png')})
   const bad=await page.evaluate(required=>{
    const found=[],bad=[]
    for(const b of document.querySelectorAll('button,#tapStick')){
     const r=b.getBoundingClientRect(),s=getComputedStyle(b)
     if(!r.width||!r.height||s.visibility!=='visible'||s.opacity==='0'||s.pointerEvents==='none'||b.disabled)continue
     const x=r.left+r.width/2,y=r.top+r.height/2
     found.push(b.id)
     if(r.left<-.5||r.top<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5)bad.push([b.id,'clipped'])
     if(x>innerWidth-100&&y<55)bad.push([b.id,'TapTap capsule'])
     const hit=document.elementFromPoint(x,y)
     if(!b.contains(hit))bad.push([b.id,'covered by',hit?.id||hit?.className])
    }
    for(const id of required)if(!found.includes(id))bad.push([id,'missing',found])
    return bad
   },required)
   assert.deepEqual(bad,[],stage)
  }
  const clean=()=>wait(()=>waterView&&!dlg.open&&!precision&&!swimKeys.size&&!finger205)
  await ev(()=>{
   let seed=67
   Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
   fresh([],newLab(),0,true);globes=[w];init();paused=true
   for(let i=0;i<23;i++)step()
   plants(true);hud();render(0)
  })
  await tap('waterView')
  await wait(()=>pendingDive)
  await page.touchscreen.tap(422,195);await wait(()=>waterView)
  await check(['tapStick','tapAim','rise205','waterView'])
  stage='move and look'
  const [x,y]=await middle('tapStick'),forward=[x,y-28],look=[540,142]
  const start=await ev(()=>[diveYaw,divePitch,swim.x,swim.z])
  await down(forward)
  await wait(()=>swimKeys.has('KeyW'))
  await down(forward,look)
  for(let i=1;i<=5;i++)await move(forward,[look[0]+12*i,look[1]+5*i])
  await wait(([yaw,pitch,x,z])=>Math.abs(yaw-diveYaw)>.05&&Math.abs(pitch-divePitch)>.02&&Math.hypot(swim.x-x,swim.z-z)>.006,start)
  assert(await ev(()=>swimKeys.has('KeyW')&&!dlg.open))
  await up();await clean()
  stage='analog drive, dead zone, continuous pan'
  await down([x+2,y-2]);assert.deepEqual(await ev(()=>[roamPhone.walking,roamPhone.forward,roamPhone.right]),[true,0,0])
  await move([x,y-15])
  assert(await ev(()=>roamPhone.forward>.1&&roamPhone.forward<.6))
  await move([x+55,y-55])
  assert(await ev(()=>Math.abs(Math.hypot(roamPhone.forward,roamPhone.right)-1)<1e-4))
  await up();await clean()
  await ev(()=>{
   window.panReport={samples:[],nodes:document.querySelectorAll('*').length}
   // Latency from the touch event to the next frame on this test machine.
   document.addEventListener('pointermove',()=>{const t=performance.now();requestAnimationFrame(()=>panReport.samples.push(performance.now()-t))},true)
  })
  await down(forward);await down(forward,look)
  for(let i=1;i<=72;i++)await move([x+Math.sin(i*.1)*9,y-28],[540+Math.sin(i*.18)*76,142+Math.sin(i*.24)*31])
  await up();await clean()
  const perf=await ev(()=>{const s=panReport.samples.sort((a,b)=>a-b);return {n:s.length,p95:s[Math.floor(.95*s.length)],max:s.at(-1),extraNodes:document.querySelectorAll('*').length-panReport.nodes}})
  assert(perf.n>=50&&perf.extraNodes<10)
  console.log('pan',perf)
  stage='jump or rise while moving'
  const jump=await middle('rise205')
  await down(forward);await down(forward,jump)
  await wait(()=>swimKeys.has('KeyW')&&swimKeys.has('Space'))
  await cancel();await clean()
  stage='precision, lost focus and re-entry'
  const aim=await middle('tapAim')
  await down(forward);await down(forward,aim)
  await wait(()=>precision&&swimKeys.has('KeyW'))
  await ev(()=>window.dispatchEvent(new Event('blur')))
  await clean();await cancel()
  await down(aim);await wait(()=>precision);await up();await clean()
  await down(forward);await wait(()=>swimKeys.has('KeyW'));await up();await clean()
  await tap('waterView');await wait(()=>!waterView)
  // Put a real target under the reticle. All gestures below use actual touch events.
  const rabbit=async()=>{
   const ok=await ev(()=>{
    if(waterView)exitDive()
    render(0)
    for(const a of w.animals.filter(a=>kind(a)===0)){
     visit205(a);render(0)
     if(aimed===a&&!signal207.hidden&&swim.distanceTo(raySpot206)<1.13)return true
     if(waterView)exitDive()
     render(0)
    }
    return false
   })
   assert(ok,'no reachable rabbit fixture')
  }
  stage='rabbit fixture';await rabbit()
  for(const [width,height] of [[568,320],[667,375],[932,430],[844,390]]){
   stage='action hit areas '+width+'×'+height
   await page.setViewportSize({width,height});await page.waitForTimeout(150)
   await check(['tapStick','tapAim','act205','signal207','waterView','rise205','roamInfo'])
  }
  stage='off-centre tap and drag across action'
  await page.touchscreen.tap(...look)
  assert(await ev(()=>!dlg.open&&!following&&!care208.current))
  const pet=await middle('signal207')
  await down(pet);await move([pet[0]-112,pet[1]-33]);await up()
  assert(await ev(()=>!dlg.open&&!following&&!care208.current),'sliding away activated petting')
  await down(look);await move(jump);await up();await clean()
  assert(await ev(()=>!jumping&&!following&&!care208.current),'camera swipe triggered a button')
  stage='rabbit pet'
  await rabbit()
  await tap('signal207')
  await wait(()=>care208.current?.pet&&care208.current.a===aimed)
  stage='start follow'
  await tap('act205');await wait(()=>!!following)
  stage='follow controls'
  await check(['leaveFish','waterView'])
  const yaw=await ev(()=>following.yaw)
  stage='orbit target'
  await down(look);await move([look[0]+21,look[1]+5]);await move([look[0]+45,look[1]+10]);await up()
  await wait(y=>!!following&&Math.abs(following.yaw-y)>.02,yaw)
  stage='stop following after swipe'
  await tap('leaveFish');await wait(()=>!following&&!dlg.open&&waterView)
  stage='inspect and return'
  await rabbit();await tap('roamInfo');await wait(()=>dlg.open)
  await page.locator('#actions button').last().tap();await clean()
  stage='reticle direct tap'
  await rabbit();await page.touchscreen.tap(422,195);await wait(()=>dlg.open)
  await page.locator('#actions button').last().tap();await clean()
  stage='plant touch'
  assert(await ev(()=>{
   exitDive();render(0)
   for(const a of w.plants.slice(0,24)){
    visit205(a);render(0)
    if(aimed===a&&wildlife205.reachable(a))return true
    exitDive();render(0)
   }
   return false
  }),'no reachable plant fixture')
  await tap('act205')
  await wait(()=>care208.current?.plant&&care208.current.a===aimed&&!following)
  stage='water surface and ascent'
  assert(await ev(()=>{
   exitDive();render(0)
   for(const a of w.pond){
    visit205(a);render(0)
    if(afloat&&aimed===a)return true
    exitDive();render(0)
   }
   return false
  }),'no aquatic fixture')
  await check(['tapStick','tapAim','rise205','waterView'])
  await down(await middle('rise205'));await wait(()=>swimKeys.has('Space'))
  await up();await clean()
  stage='exit dive'
  await tap('waterView');await wait(()=>!waterView)
  assert(await ev(()=>!precision&&!swimKeys.size&&!following&&!finger205&&!$('#tapStick').offsetWidth))
  assert.deepEqual(errors,[])
  console.log('PASS 4 landscape sizes, dual-touch movement/look, jump, cancel/blur, precision, drag guard, pet, follow, inspect, plant contact, water and exit')
 }catch(e){console.error('FAILED at',stage,errors,e.message);process.exitCode=1}
 finally{await browser.close()}
})()
