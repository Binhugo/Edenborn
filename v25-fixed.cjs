// Stress the real frame scheduler with a scripted clock. Soak tests cover WebGL.
const {chromium}=require('playwright'),path=require('node:path'),assert=require('node:assert/strict')
function exercise({speed,slow}){
 // All runs start from the same paired experiment and independent background globe.
 let seed=142
 Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 fresh([],newLab(),0,true);globes=[w];init();paused=true;w.lifeMode=2;w.mode=3
 const q=makeQuestion(10,2,'a1');q.uid=++w.lab.projectSeq;q.confirmed=true
 w.lab.projects.push(q);w.lab.tracked=q.uid;w.study.active=q
 w.ctrl.seasons=false;w.openPower=0;w.assistMode='off'
 w.randomState=311
 changeSeal()
 const experiment=w
 if(!w.study.twin)throw Error('expected control')
 const twin=w.study.twin;twin.randomState=1234
 fresh(w.papers,w.lab,0,true);globes.push(w);init();paused=true;w.randomState=707
 const background=w
 jumpGlobe(0);init();paused=true;w=experiment;background.running=true
 let ticks=0,end='',snapshots=[],iterations=0,stages=[]
 const real=step
 step=()=>{
  const main=w===experiment,r=real()
  if(main){
   ticks++
   if(Math.round(w.day*40)!==ticks)throw Error('skipped or duplicate tick '+ticks)
   if(ticks%100===0)snapshots.push([ticks,ledger(),stats(),w.funds,twin.day,w.web.patches.length,w.succ.novel?.length,w.evo.nodes.length])
   if(r)end=r
  }
  return r
 }
 // No further native paint callbacks while running the fixed-clock loop.
 window.requestAnimationFrame=()=>0
 render=()=>{};plants=()=>{};redraw=false
 rate=slow?1:speed;paused=false
 let at=last
 const advance=ms=>{
  at+=ms;frame(at)
  const a=adaptive25,v=[a.detail,+autoScale.toFixed(2),a.cap]
  if(String(stages.at(-1))!==String(v))stages.push(v)
  if(a.cap<rate&&!end&&!$('[data-rate="8"]').hasAttribute('data-paced'))throw Error('cap not visible')
 }
 while(!end&&iterations++<13000){
  // About 16 s at 1x drives visual adaptation. The player then requests
  // 8x under sustained load and gets several seconds at a reduced rate.
  if(slow&&iterations===170)rate=speed
  advance(slow&&iterations<=210?98:1000/60)
  if(ticks>=800&&!end)throw Error('experiment did not end')
  if(dlg.open&&!end)throw Error('unexpected dialog '+$('h2').textContent)
 }
 if(slow){
  const j=stages.findIndex(x=>x[2]<8)
  if(j<2||stages[j][0]!==2||stages.at(-1)[2]!==8)throw Error('wrong backpressure order '+JSON.stringify(stages))
 }
 if(!end||ticks!==800||twin.day!==20||background.day!==20||!w.win)throw Error('bad clock '+JSON.stringify([ticks,w.day,twin.day,background.day,end,w.study.failure]))
 const snapshot=g=>[g.day,g.log,g.resources20,g.history,g.plants.map(p=>[p.id,p.b,p.flora]),g.animals.map(a=>[a.id,a.k,a.energy,a.age]),g.web.patches.map(p=>[p.id,p.k,p.b]),g.env.oxygen,g.algae,g.randomState]
 // H5 additionally stores leaderboard streak and gas fields. Compare
 // the entire simulation audit, keeping the optional platform data separate.
 const {edenGas,edenRun,...audit}=w.review.audit
 if(edenRun!=null&&(edenRun!==0||edenGas!==w.env.exhaust&&edenGas!==(w.env.exhaust||0)))throw Error('unexpected platform credit')
 const report=w.report
 const state={snapshots,main:snapshot(w),twin:snapshot(twin),background:snapshot(background),result:[end,w.trial193.status,report.score,report.grade,report.length,report.min,report.end],events:w.trial193.groups.map(g=>[g.events,g.species25,g.rows]),ledger:ledger(),review:audit}
 return {stages,iterations,ticks,state:JSON.parse(JSON.stringify(state))}
}
;(async()=>{
 const b=await chromium.launch({channel:process.env.EDEN_BROWSER||'chrome',args:['--enable-unsafe-swiftshader']})
 let ref
 try{
  for(const phone of [false,true])for(const [speed,slow] of [[1,false],[8,false],[8,true]]){
   const p=await b.newPage({viewport:phone?{width:844,height:390}:{width:1456,height:820},isMobile:phone,hasTouch:phone})
   await p.addInitScript(()=>localStorage.setItem('edenborn.intro209','seen'))
   const f=phone?'TapTap-Edenborn/h5/index.html':process.env.EDEN_HTML||'index.html'
   await p.goto(require('node:url').pathToFileURL(path.resolve(f)).href,{waitUntil:'domcontentloaded',timeout:60000})
   const r=await p.evaluate(exercise,{speed,slow})
   console.log(phone?'H5':'PC',speed,slow?'stressed':'normal',r.ticks,'ticks',r.iterations,'frames',JSON.stringify(r.stages),r.state.result.slice(0,5))
   if(!ref)ref=r.state
   for(const [k,val] of Object.entries(r.state)){
    if(JSON.stringify(ref[k])!==JSON.stringify(val)){
     const a=JSON.stringify(ref[k]),b=JSON.stringify(val)
     let i=0;while(a[i]===b[i]&&i<a.length)i++
     const at=Math.max(0,i-44)
     throw Error(k+' diverged at '+i+': '+a.slice(at,i+70)+' / '+b.slice(at,i+70))
    }
   }
   await p.close()
  }
  console.log('PASS 6 runs, two 20-day groups and a background globe. Resources, census events, grades and observations match.')
 }finally{await b.close()}
})().catch(e=>{console.error(String(e.stack).slice(0,1000));process.exitCode=1})

