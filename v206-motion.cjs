// Moving poses follow a short stride across slopes and through dense herds.
// Keep the renderer clock fixed and count large inter-frame jumps separately.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({viewport:{width:1280,height:800}})
  const errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  await p.addInitScript(()=>localStorage.setItem('edenborn.intro209','seen'))
  await p.goto(require('url').pathToFileURL(require('path').resolve('Edenborn.html')).href)
  await p.click('#pause')
  const totals={frames:0,over:0,overlap:0,penetrations:0,lateral:0,peak:0}
  const seeds=process.argv.includes('--matrix')?[907,11,39,1025,572,801,2541,94]:[Number(process.env.SEED||907)]
  for(const testSeed of seeds){
   const stats=await p.evaluate(seed=>{
   let now=performance.now()
   Object.defineProperty(performance,"now",{configurable:true,value:()=>now})
   Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
   const draw=renderer.render
   renderer.render=(s,c)=>c.updateMatrixWorld()
   const data={frames:0,over:0,fast:0,peak:0,lateral:0,penetrations:0,overlap:0}
   const times=[]
   for(const type of [0,2,3,4]){
    fresh([],newLab(),type,true);globes=[w];init();paused=true
    const animals=w.animals.slice()
    for(let i=0;i<7;i++)animals.push(stock(2,point()))
    const start=animals.map(a=>[a.x,a.z,a.dir]);plants(true)
    const previous=new WeakMap()
    for(let step=0;step<170;step++){
     now+=16.667
     for(let i=0;i<animals.length;i++){
      const [x,z,dir]=start[i],a=animals[i]
      const d=.18*Math.sin(step*.027)
      const X=x+Math.sin(dir)*d,Z=z+Math.cos(dir)*d
      if(land(X,Z)&&robotFloor(X,Z)>.13){
       a.x=X;a.z=Z;a.pace=.7;a.dir=dir+.31*Math.cos(step*.03);a.action='探索'
      }
     }
     if(step%15===0)plants(true)
     render(step/60)
     const shown=[]
     for(const a of animals){
      const p=contact206.pose(a),last=previous.get(a)
      if(!p)throw Error('no pose')
      if(last){
       const d=Math.hypot(p.x-last.x,p.z-last.z)
       if(d>.025)data.fast++
       if(d>.072)data.over++
       data.peak=Math.max(d,data.peak)
       times.push(d)
       data.frames++
      }
      const body={x:p.x,z:p.z}
      previous.set(a,body)
      for(const q of shown)if(Math.abs(p.y-q.y)<.8*(p.radius+q.radius)&&Math.hypot(p.bx-q.bx,p.bz-q.bz)<.66*(p.radius+q.radius))data.overlap++
      shown.push(p)
      if(blocked(p.bx,p.y,p.bz,0))data.penetrations++
      if(blocked(p.bx,p.y,p.bz,p.radius*.2))data.lateral++
     }
    }
   }
   renderer.render=draw;delete performance.now
   times.sort((a,b)=>a-b)
   return {...data,p99:times[Math.floor(times.length*.99)],p999:times[Math.floor(times.length*.999)]}
  },testSeed)
   if(process.argv.includes('--verbose'))console.log(testSeed,JSON.stringify(stats))
   for(const key of Object.keys(totals)){
    if(key==='peak')totals.peak=Math.max(stats.peak,totals.peak)
    else totals[key]+=stats[key]
   }
   assert.ok(Number.isFinite(stats.peak)&&stats.p99<.035&&stats.peak<.1,JSON.stringify(stats))
   assert.deepEqual(errors,[])
  }
  console.log(JSON.stringify(totals))
  assert.ok(totals.penetrations/totals.frames<.0005&&totals.overlap/totals.frames<.0005)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
