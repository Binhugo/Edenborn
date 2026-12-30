// Rendering microbench. No GPU submission or screen readbacks inside timed sections.
// Same deterministic world in both builds. This reports CPU costs, never simulated FPS.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const comparison=process.argv.includes('--compare')
  const files=comparison?[process.env.BASELINE||'Edenborn-V2.0.7.html','Edenborn.html']:['Edenborn.html']
  const results={}
  for(const file of files){
   const p=await b.newPage({viewport:{width:1280,height:800}})
   const errors=[]
   p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
   await p.addInitScript(()=>localStorage.setItem('edenborn.intro209','seen'))
   await p.goto(require('url').pathToFileURL(require('path').resolve(file)).href)
   await p.click('#pause')
   results[file]=await p.evaluate(()=>{
    const seedWorld=()=>{
     let seed=973
     Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
     fresh([],newLab(),0,true);globes=[w];init();paused=true
     enlarge(7,'scale');refreshExpansion()
     while(w.plants.length<480)sow(point(),w.plants.length%7?0:1)
     while(w.animals.length<70)add(0,point())
     for(let i=0;i<2;i++)for(const k of [0,1,2,3,4,5,6,9,10,12,14,15,16,17,18,19,20,21])addPatch(k,aquaticTaxon(k)?waterPoint():point())
     quality='fast';fit();plants();hud();render(0)
    }
    seedWorld()
    const world=[w.plants.length,w.animals.length,w.pond.length,w.web.patches.length],draw=renderer.render
    let t=0
    function bench(fn,n,batch=1){
     const times=[]
     for(let i=-12;i<n;i++){
      const start=performance.now()
      for(let j=0;j<batch;j++)fn(i,j)
      if(i>=0)times.push((performance.now()-start)/batch)
     }
     times.sort((a,b)=>a-b)
     const ms=x=>+x.toFixed(3)
     return {median:ms(times[n>>1]),p95:ms(times[Math.floor(n*.95)]),mean:ms(times.reduce((a,b)=>a+b)/n)}
    }
    const check=packStation()
    renderer.render=(s,c)=>c.updateMatrixWorld()
    const move=()=>{t+=1/60;render(t)}
    const island=bench(move,100,4)
    // A moving trial recomputes contacts, orientations and footing. Reuse
    // simulation positions and interpolate a short stride with a small turn.
    snapshotMotion()
    for(const a of [...w.animals,...w.pond]){
     const p=poses.get(a)
     p.x-=.038*Math.sin(p.dir);p.z-=.038*Math.cos(p.dir);p.dir-=.17
    }
    let frame=0
    const step=()=>{blend=.5+.5*Math.sin(++frame*.13);move()}
    const walking=bench(step,100,4)
    blend=1
    const updates=bench(()=>plants(true),64,2)
    const hudOnly=bench(()=>hud(),56)
    const stringify=bench(()=>packStation(),48)
    const subject=w.animals.find(a=>a.k===1)
    visit205(subject)
    if(!waterView)throw Error('visit failed')
    const robot=bench(()=>{diveYaw+=.018;move()},100,4)
    const tracking=bench(()=>{diveYaw+=.018;step()},100,4)
    blend=1
    const scan=bench(()=>{diveYaw+=.039;subCam.rotation.y+=.039;subCam.updateMatrixWorld();reticleTarget()},80,5)
    // Real WebGL counts sampled outside of timing. Camera is stationary
    // through a uniform turn, avoiding any camera placement differences.
    renderer.render=draw
    const sceneCounts=[]
    let spot
    for(let i=0;i<120;i++){
     const x=.28*Math.sqrt(i)*Math.sin(i*2.4),z=.28*Math.sqrt(i)*Math.cos(i*2.4)
     if(land(x,z)&&clearEye(x,robotFloor(x,z)+.28,z)){spot={x,z};break}
    }
    if(!spot)throw Error('Missing free viewpoint')
    swim.set(spot.x,robotFloor(spot.x,spot.z)+.28,spot.z)
    divePitch=-.08
    for(let i=0;i<12;i++){
     diveYaw=i*Math.PI/6;move()
     const {triangles,calls}=renderer.info.render
     if(!calls||triangles<1)throw Error('Empty scene')
     sceneCounts.push({triangles,calls})
    }
    const avg=k=>Math.round(sceneCounts.reduce((s,r)=>s+r[k],0)/sceneCounts.length)
    const submitted={triangles:avg('triangles'),drawCalls:avg('calls')}
    exitDive()
    if(check!==packStation())throw Error('Render side effect')
    renderer.render=draw;render(t)
    return {world,island,walking,updates,hudOnly,stringify,robot,tracking,scan,submitted}
   })
   assert.deepEqual(errors,[])
   console.log(file,JSON.stringify(results[file]))
   await p.close()
  }
  if(comparison)assert.deepEqual(...Object.values(results).map(r=>r.world))
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

