// Wall-clock test using shipped files in temporary, offline Chrome profiles.
// node v25-soak.cjs 3600 desktop:1 desktop:8 phone:1 phone:8
// EDEN_SIZE=normal runs the unexpanded globe. EDEN_CPU=4 throttles the renderer CPU only.
// EDEN_QUALITY=fast or high loads that device setting in the disposable profile.
// Install Playwright and Chrome. Nothing is sent to TapTap.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const seconds=+(process.argv[2]||45),out=process.env.EDEN_LOG_DIR||'tests-local-25'
const normal=process.env.EDEN_SIZE==='normal',cpu=Number(process.env.EDEN_CPU||1)
assert(Number.isFinite(cpu)&&cpu>=1&&cpu<=12)
const preset=process.env.EDEN_QUALITY||'auto'
assert(['auto','fast','high'].includes(preset))
const cases=process.argv.length>3?process.argv.slice(3):['desktop:1','desktop:8','phone:1','phone:8']
fs.mkdirSync(out,{recursive:true})
function start({speed,device,normal,cpu}){
 let seed=420
 const originalRandom=Math.random
 Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 try{fresh([],newLab(),0,true)}finally{Math.random=originalRandom}
 if(!Number.isSafeInteger(w.randomState))throw Error('missing globe random state')
 globes=[w];init();paused=true
 w.lifeMode=1;w.mode=3
 if(!normal){
 enlarge(4,'scale');refreshExpansion()
 for(let i=0;i<240;i++)sow(point(),i%6===0?1:0)
 for(let i=0;i<28;i++)add(+(i%8===0),point())
 for(let i=0;i<28;i++)stock(+(i%7===0),waterPoint())
 for(let i=0;i<130;i++){const k=i%26;addPatch(k,aquaticTaxon(k)?waterPoint():point())}
 }
 w.env.initial=ledger();w.history=[];record();plants();hud()
 const initial=ledger(),initialDay=w.day
 const gl=renderer.getContext()
 const counts=()=>[w.plants.length,w.animals.length+w.pond.length,w.web.patches.length]
 let ticks=0,lost=0,hidden=0,drift=0,seconds=0,blocked=''
 const original=step,hashes=[]
 step=()=>{
  const r=original()
  ticks++
  if(ticks%200===0&&ticks<=18000)hashes.push([ticks,...counts(),...ledger().map(v=>+v.toFixed(7)),+oxygen().toFixed(5),+w.algae.toFixed(5),w.evo.nodes.length,w.succ.branches.length,w.randomState])
  return r
 }
 const round=x=>Math.round(x*100)/100
 const interval=[],input=[],raw=[],rtts=[],capTime=Array(9).fill(0)
 let last=0,begin=0,slow=0,max=0,peak=0
 const pct=(a,q)=>a.length?round(a.slice().sort((x,y)=>x-y)[Math.min(a.length-1,Math.floor(a.length*q))]):0
 function sample(t){
  if(last){
   const dt=t-last
   if(dt>0){
    interval.push(dt);capTime[Math.min(speed,adaptive25.cap)]+=dt;raw.push(dt)
    if(dt>100)slow++
    max=Math.max(max,dt);peak=Math.max(peak,dt)
   }
  }else begin=t
  if(dlg.open||paused)blocked=$('h2').textContent||'paused'
  last=t;seconds=(t-begin)/1000
  requestAnimationFrame(sample)
 }
 function report(end=false){
  const driftNow=Math.max(...ledger().map((v,i)=>Math.abs(v-initial[i])))
  drift=Math.max(driftNow,drift)
  const row={seconds:round(seconds),ticks,days:round(w.day-initialDay),count:counts(),frames:interval.length,
   frameP95:pct(interval,.95),maxDt:round(peak),events:input.length,controlP95:pct(input,.95),level:adaptive25.detail,scale:autoScale,cap:adaptive25.cap,
   heapMB:round(performance.memory.usedJSHeapSize/1048576),nodes:document.getElementsByTagName('*').length,
   gpu:[renderer.info.memory.geometries,renderer.info.memory.textures],drift,lost,hidden,blocked}
  input.length=interval.length=peak=0
  if(!end)return row
  validateStation(JSON.parse(packStation()))
  return {...row,glError:gl.getError(),contextLost:gl.isContextLost(),version:document.title,
   fps:round(raw.length/seconds),frameP95:pct(raw,.95),frameP99:pct(raw,.99),slow,max:round(max),
   controlCount:rtts.length,controlP95:pct(rtts,.95),controlMedian:pct(rtts,.50),capSeconds:capTime.map(t=>round(t/1000)),hashes}
 }
 view.addEventListener('webglcontextlost',()=>lost++)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)hidden++})
 view.addEventListener('pointerdown',e=>{
  const at=e.timeStamp
  requestAnimationFrame(()=>{const took=performance.now()-at;input.push(took);rtts.push(took)})
 },true)
 window.report25=report
 requestAnimationFrame(sample)
 document.querySelector('[data-rate="'+speed+'"]').click()
 return {device,speed,normal,cpu,seed,randomState:w.randomState,count:counts(),initial,dim:[innerWidth,innerHeight,devicePixelRatio],phone:adaptive25.phone,
  driver:gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL||gl.RENDERER)}
}
async function single(key){
 const [device,rate]=key.split(':'),phone=device==='phone',speed=+rate
 const browser=await chromium.launch({channel:process.env.EDEN_BROWSER||'chrome',args:['--enable-unsafe-swiftshader','--enable-precise-memory-info','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']})
 const file=path.join(out,'soak-'+device+'-'+speed+'-'+seconds+(normal?'-normal':'')+(cpu>1?'-cpu'+cpu:'')+(preset==='auto'?'':'-'+preset)+'.jsonl')
 const log=row=>fs.appendFileSync(file,JSON.stringify(row)+'\n')
 fs.writeFileSync(file,'')
 try{
  const dim=phone?{width:844,height:390}:{width:1920,height:1080}
  const p=await browser.newPage({viewport:dim,deviceScaleFactor:phone?2:1,isMobile:phone,hasTouch:phone,serviceWorkers:'block'})
  const errors=[]
  p.on('pageerror',e=>{if(errors.length<20)errors.push(e.message);log({error:e.message})})
  await p.route(/^https?:/,route=>route.abort())
  await p.addInitScript(q=>{
   localStorage.setItem('edenborn.intro209','seen')
   if(q!=='auto')localStorage.setItem('habitat.quality',q)
  },preset)
  const url=require('node:url').pathToFileURL(path.resolve(phone?'TapTap-Edenborn/h5/index.html':process.env.EDEN_HTML||'Edenborn.html'))
  await p.goto(url.href,{timeout:60000,waitUntil:'domcontentloaded'})
  const cdp=await p.context().newCDPSession(p)
  if(cpu>1)await cdp.send('Emulation.setCPUThrottlingRate',{rate:cpu})
  assert.equal(await p.evaluate(()=>quality),preset)
  const init=await p.evaluate(start,{speed,device,normal,cpu})
  if(preset!=='auto')init.quality=preset
  log(init);console.log(key,'init',JSON.stringify(init))
  assert.equal(init.phone,phone)
  const begin=Date.now()
  let signal=0,check=0,n=0
  while(true){
   const elapsed=(Date.now()-begin)/1000
   if(elapsed>=signal){
    const dir=n++%2?1:-1,x=Math.round(dim.width*.49),y=Math.round(dim.height*.54)
    if(phone){
     for(const step of [0,1,2,3])await cdp.send('Input.dispatchTouchEvent',{type:!step?'touchStart':step===3?'touchEnd':'touchMove',
      touchPoints:step===3?[]:[{x:x+dir*step*15,y,id:1}]})
    }else{
     await p.mouse.move(x,y);await p.mouse.down()
     await p.mouse.move(x+dir*30,y,{steps:2});await p.mouse.up()
    }
    signal=elapsed+(seconds>300?12:2)
   }
   if(elapsed>=check){
    const row=await p.evaluate(()=>window.report25())
    log(row)
    if(row.seconds>=seconds)break
    assert.equal(row.lost+row.hidden,0)
    assert.equal(row.blocked,'')
    assert.equal(errors.length,0,errors[0])
    assert(row.drift<1e-5)
    assert(elapsed<seconds+35,'rendering stalled')
    check=Math.min(seconds,elapsed+(seconds>=300?60:5))
   }
   await p.waitForTimeout(Math.max(60,Math.min(3000,(Math.min(signal,check)-elapsed)*1000)))
  }
  await cdp.send('HeapProfiler.collectGarbage')
  const r=await p.evaluate(()=>window.report25(true))
  log(r)
  console.log(key,JSON.stringify({...r,hashes:r.hashes.length}))
  assert.equal(r.lost+r.glError+r.hidden,0)
  assert(!r.blocked&&!r.contextLost&&r.drift<1e-5)
  assert(r.controlCount>0)
  assert(Math.abs(r.ticks-40*r.days)<1)
  assert.deepEqual(errors,[])
  return r
 }finally{await browser.close()}
}
;(async()=>{
 let prior
 for(const name of cases){
  const current=await single(name)
  if(prior){
   const n=Math.min(prior.hashes.length,current.hashes.length)
   assert.deepEqual(prior.hashes.slice(0,n),current.hashes.slice(0,n))
   console.log('matched snapshots until tick',n*200)
  }
  prior=current
 }
})().catch(e=>{console.error(e);process.exitCode=1})

