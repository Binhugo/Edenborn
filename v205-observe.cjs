const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:1366,height:830}})
 const err=[];page.on('console',m=>{if(m.type()==='error')err.push(m.text())});page.on('pageerror',e=>{err.push(e.message);console.log(e.message)})
 page.setDefaultTimeout(30000)
 const ev=f=>page.evaluate(f),click=s=>page.click(s)
 const load=require('url').pathToFileURL(require('path').resolve('Edenborn.html')).href
 await page.goto(load)
 await click('#pause')
 await ev(()=>{
  let seed=67;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  fresh([],newLab(),0,true);globes=[w];init();paused=true
  for(let i=0;i<24;i++)step()
  for(let i=0;i<25;i++){sow(point(),0);w.plants.at(-1).flora=10}
  const a=addPatch(14,{x:-1.55,z:1.2});a.dir20=0
  // Additional catchments for approach and underwater tests.
  addPatch(15,point());addPatch(18,point());addPatch(19,waterPoint());addPatch(20,waterPoint())
  plants(true);hud();render(0)
  learned20('view');window.checkpoint205=packStation();window.focus205=a
  inspectPatch(a)
 })
 await page.getByRole('button',{name:'进入近观'}).click()
 await page.waitForFunction(()=>waterView&&aimed===window.focus205&&!finder204.hidden)
 assert.match(await page.innerText('#finder204'),/松鼠/)
 await page.keyboard.press('f')
 assert.ok(await ev(()=>following?.a===window.focus205))
 await ev(()=>{
  const last=following.yaw
  lookDive({movementX:42,movementY:-19})
  if(following.yaw===last)throw Error('locked orbit')
  render(0)
  setScenic(true);render(0)
  if(!finder204.hidden||arms.visible||getComputedStyle($('#botState')).display!=='none')throw Error('scenic')
  setScenic(false);render(0)
 })
 await page.keyboard.press('Escape')
 assert.ok(await ev(()=>!following&&waterView))
 await ev(()=>{
  exitDive()
  for(const a of w.plants){
   if(a.k||a.flora!==10)continue
   visit205(a);render(0)
   if(waterView&&aimed===a&&wildlife205.reachable(a))return
   exitDive()
  }
  throw Error('no flower')
 })
 assert.match(await page.innerText('#finder204'),/光照/)
 await page.dispatchEvent('#view','contextmenu',{button:2})
 await page.waitForFunction(()=>waterView&&$('#finder204').innerText.includes('轻颤'))
 assert.ok(await ev(()=>waterView&&nature205.reaching>=0))
 await page.dispatchEvent('#view','pointerdown',{button:0})
 await page.waitForSelector('dialog[open]')
 await ev(()=>{
  dlg.close();zoomBy(1.25);$('#home').click()
  if(!waterView||subCam.fov!==72||divePitch!==0)throw Error('recenter')
  exitDive()
  if(!finder204.hidden||checkpoint205!==packStation()){
   const after=packStation()
   let i=0;while(i<after.length&&after[i]===checkpoint205[i])i++
   throw Error('observation changed save '+i+' before '+checkpoint205.slice(Math.max(0,i-32),i+72)+' after '+after.slice(Math.max(0,i-32),i+72))
  }
 })
 console.log('Context actions, orbit, touch, return and non-interference PASS')
 console.log('Near encounters',await ev(()=>{
  const prev=performance.now.bind(performance);let time=prev()
  const a=w.animals.find(a=>a.k===0)
  let pos
  for(let x=-2.5;x<2.5&&!pos;x+=.12)for(let z=-2;z<2;z+=.12){
   if(![-.41,-.18,0,.24,.4,.61,.85].every(q=>land(x,z+q)&&Math.abs(robotFloor(x,z+q)-robotFloor(x,z))<.11&&!blocked(x,robotFloor(x,z+q)+.14,z+q,.045)))continue
   const clear=Array.from({length:18},(_,j)=>{
    const dz=.86-.026*j,h=robotFloor(x,z+dz)+eyeHeight
    return [.055,.24].every(raise=>visiblePart({x:0,y:robotFloor(x,z)+raise-h,z:-dz,t:1},{x,y:h,z:z+dz}))
   })
   if(clear.some(v=>!v))continue
   pos={x,z};break
  }
  if(!pos)throw Error('No transect')
  const {x,z}=pos,y=robotFloor(x,z)
  const before=packStation()
  try{
   performance.now=()=>time
   waterView=true
   function approach(animal,quiet){
    wildlife205.reset();setPrecision(quiet)
    let alert=0,dodge=0,offset=0,curl=0
    for(let j=0;j<26;j++){
     const u=z+.86-.026*Math.min(17,j)
     time+=40;swim.set(x,robotFloor(x,u)+eyeHeight,u)
     nature205.tick(0,1)
     const m=wildlife205.observe(animal,x,y,z,0,1,!animal.dna)
     if(!m)continue
     alert=Math.max(alert,m.alert);dodge=Math.max(dodge,m.dodge)
     offset=Math.max(offset,Math.hypot(m.dx,m.dz));curl=Math.max(curl,m.tuck)
     if(!land(m.x,m.z))throw Error('left land')
    }
    return {alert,dodge,offset,curl}
   }
   const slow=approach(a,true),fast=approach(a,false)
   const hedgehog=approach(w.web.patches.find(a=>a.k===15),false)
   if(fast.dodge<.5||fast.offset<.04||slow.dodge!==0||fast.alert<=slow.alert||hedgehog.curl<.4)throw Error('startle '+JSON.stringify([slow,fast,hedgehog]))
   if(packStation()!==before)throw Error('transient state serialized')
   return {slow,fast,hedgehog}
  }finally{performance.now=prev;exitDive();nature205.tick(0,1)}
 }))
 await ev(()=>{
  if(!soundscape205.context||soundscape205.context!==subAudio.ctx||subAudio.ctx!==fxContext204)throw Error('multiple audio contexts')
  const deep=w.cells.reduce((a,b)=>robotFloor(a.x,a.z)>robotFloor(b.x,b.z)?b:a)
  const p=w.pond.find(a=>a.k===0)
  Object.assign(p,{x:deep.x,z:deep.z});poses=new WeakMap();render(0)
  visit205(p);render(0)
  if(!waterView||!afloat||!dived||!waves.visible||!motes.visible)throw Error('not underwater')
  if(!nature205.rings.some(q=>q.w>0))throw Error('no wakes')
  const n=soundscape205.count
  soundscape205.touch(true)
  if(soundscape205.count===n)throw Error('no touch sound')
 })
 await page.waitForFunction(()=>subAudio.filter.frequency.value<600&&subAudio.gain.gain.value>.001)
 await ev(()=>{exitDive();render(0)})
 await page.waitForFunction(()=>subAudio.filter.frequency.value>19000&&subAudio.gain.gain.value<.002)
 await click('#music')
 await ev(()=>{
  const slider=$('#ambient205'),v=track.volume,fx=fxAmount204
  slider.value='0';slider.dispatchEvent(new Event('input'))
  const n=soundscape205.count
  soundscape205.touch(false)
  if(n!==soundscape205.count||soundscape205.volume!==0||track.volume!==v||fxAmount204!==fx)throw Error('mute')
  for(const k of ['leaf','water','step']){
   fxLast204=-Infinity;dropAudio204(k)
   const b=buffers204.get(k).getChannelData(0)
   if(!b.every(n=>Number.isFinite(n)&&Math.abs(n)<1)||!b.some(n=>Math.abs(n)>.01))throw Error('audio '+k)
  }
  fxLast204=-Infinity;fxAmount204=0;dropAudio204('water')
  if(fxLast204!==-Infinity)throw Error('placement mute')
  dlg.close()
 })
 await page.waitForFunction(()=>soundscape205.active===0&&soundscape205.output.gain.value<.001)
 await page.reload()
 assert.equal(await ev(()=>soundscape205.volume),0)
 console.log('Water, depth filter, mute persistence, playback cleanup PASS')
 // Exercise real touchscreen taps and drags, not emulated mouse clicks.
 const mobile=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1})
 mobile.on('pageerror',e=>{err.push(e.message);console.error(e.message)})
 await mobile.goto(load)
 await mobile.evaluate(()=>{
  let seed=67;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  fresh([],newLab(),0,true);globes=[w];init();paused=true
  for(let i=0;i<24;i++)step()
  const a=addPatch(14,{x:-1.55,z:1.2});a.dir20=0
  for(let i=0;i<18;i++){sow(point(),0);w.plants.at(-1).flora=10}
  plants(true);hud();render(0);visit205(a);render(0)
 })
 await mobile.waitForFunction(()=>!$('#act205').hidden&&$('#act205').textContent==='跟随')
 if(process.env.PREVIEWS)await mobile.screenshot({path:'tests-local-205/phone-field.png'})
 await mobile.locator('#act205').tap()
 await mobile.waitForFunction(()=>!!following)
 await mobile.locator('#leaveFish').tap()
 await mobile.waitForFunction(()=>!following&&!dlg.open&&waterView)
 const yaw=await mobile.evaluate(()=>diveYaw)
 const session=await mobile.context().newCDPSession(mobile)
 const gesture=(type,x=0)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y:440,id:0}]:[]})
 await gesture('touchStart',170);await gesture('touchMove',195);await gesture('touchMove',222);await gesture('touchEnd')
 await mobile.waitForFunction(y=>!dlg.open&&Math.abs(diveYaw-y)>.085,yaw)
 await mobile.evaluate(()=>{stopSwim();exitDive();render(0);visit205(w.web.patches.find(a=>a.k===14));render(0)})
 await mobile.touchscreen.tap(190,420)
 await mobile.waitForSelector('dialog[open]')
 await mobile.evaluate(()=>dlg.close())
 await mobile.setViewportSize({width:844,height:390})
 await mobile.waitForFunction(()=>!dlg.open&&waterView)
 if(process.env.PREVIEWS)await mobile.screenshot({path:'tests-local-205/phone-wide.png'})
 await mobile.evaluate(()=>{
  for(const b of [$('#swimBack'),$('#swimAhead'),$('#rise205'),$('#waterView')]){
   const r=b.getBoundingClientRect()
   if(r.width<32||r.left<0||r.right>innerWidth||r.bottom>innerHeight)throw Error('unreachable '+b.id)
  }
 })
 await mobile.locator('#waterView').tap()
 await mobile.waitForFunction(()=>!waterView)
 console.log('Touch: tap, drag, follow, release, responsive controls PASS')
 await mobile.close()
 assert.deepEqual(err,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
