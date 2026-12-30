// Run against the built file, or --source. Optional --shots writes to a local directory.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const shots=process.argv.includes('--shots')?'tests-local-211':null
if(shots)fs.mkdirSync(shots,{recursive:true})
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']})
 try{
  const p=await b.newPage({viewport:{width:1340,height:810}}),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(12000)
  await p.addInitScript(()=>localStorage.setItem('edenborn.intro209','seen'))
  await p.goto(require('url').pathToFileURL(path.resolve(process.argv.includes('--source')?'index.html':'Edenborn.html')).href)
  await p.click('#pause')
  await p.evaluate(()=>{
   let seed=321
   Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
   fresh([],newLab(),0,true);globes=[w];init();paused=true
   Object.assign(w.env,{lake:123,sun:.92});w.hasPond=true;w.ctrl.seasons=false;w.day=.5;w.hideGear=true
   w.env.cloud=0
   w.plants=w.plants.filter(a=>!a.k||a.z<-1)
   landscape();plants();hud()
   const c=w.cells.slice().sort((a,b)=>robotFloor(a.x,a.z)-robotFloor(b.x,b.z))[0]
   for(let i=0;i<4;i++){
    const a=addPatch(22+i,{x:c.x+[-.62,.46,-.04,.17][i],z:c.z+[-.15,-.12,-.42,.54][i]},1.06)
    a.dir20=i%2?-.67:.65
   }
   panX=c.x;panZ=c.z;az=.1;el=.8;zoom=6.2;fit();render(.72)
   soundscape205.start()
  })
  if(shots){
   await p.evaluate(()=>{setScenic(true);render(.72)})
   await p.screenshot({path:shots+'/lake.png',clip:{x:108,y:0,width:1010,height:742}})
   await p.evaluate(()=>setScenic(false))
  }
  await p.waitForFunction(()=>fxContext204?.state==='running')
  const counts=await p.evaluate(()=>{
   const sizes=new Map()
   for(const m of Object.values(life.parts))for(let i=0;i<m.count;i++){
    const a=m.userData.targets[i]
    if(!a||a.k<22)continue
    const mat=new T.Matrix4();m.getMatrixAt(i,mat)
    if(!mat.elements.every(Number.isFinite))throw Error('invalid transform')
    sizes.set(a.k,(sizes.get(a.k)||0)+1)
   }
   return [22,23,24,25].map(k=>sizes.get(k)||0)
  })
  console.log('Model parts',counts)
  assert(counts.every(n=>n>=3))
  const names=['欧亚水獭','白斑狗鱼','普通翠鸟','青鳉']
  for(let i=0;i<4;i++){
   await p.evaluate(k=>speciesPage('t'+k),22+i)
   const t=await p.locator('dialog').innerText()
   assert(t.includes(names[i])&&!t.includes('undefined'))
   if(shots)await p.locator('dialog').screenshot({path:shots+'/species'+i+'.png'})
   await p.evaluate(()=>dlg.close())
  }
  await p.evaluate(()=>library(1))
  for(const name of names){
   await p.fill('#searchSpecies',name)
   assert((await p.locator('dialog').innerText()).includes(name))
  }
  await p.evaluate(()=>dlg.close())
  for(let j=0;j<5;j++){
   const t=await p.evaluate(j=>{foodPanel(j);return dlg.innerText},j)
   assert(!/undefined|NaN/.test(t))
   if(j===1)for(const name of names)assert(t.includes(name))
   await p.evaluate(()=>dlg.close())
  }
  const loaded=await p.evaluate(()=>{
   const ids=()=>w.web.patches.filter(a=>a.k>=22).map(a=>[a.k,a.id,a.b])
   const before=ids()
   if(!save('manual'))throw Error('save failed')
   w.web.patches=[]
   if(!loadSave('manual'))throw Error('load failed')
   paused=true;render(.85)
   return [before,ids()]
  })
  assert.equal(loaded[0].length,4);assert.deepEqual(...loaded)
  console.log('PASS 4 model pages, searches, food web and save round-trip')
  const fx=await p.evaluate(()=>{
   const a=w.animals.find(a=>a.k===0),old=w,fx=lifeFX211,audio=soundscape205
   const calls=()=>audio.animalCount
   paused=false;fx.reset();render(1)
   const before=calls()
   fx.eat(a);fx.advance(.22);render(1)
   const bite=fx.bite(a)
   fx.die(a);render(1);const outside=calls()-before
   fx.reset()
   visit205(a)
   const entered=waterView
   Object.assign(swim,{x:a.x,y:robotFloor(a.x,a.z)+.17,z:a.z+.18})
   paused=false
   w={...old};fx.eat(a);fx.die(a);w=old
   const phantom=calls()-before
   render(1)
   fx.eat(a);fx.advance(.25);render(1)
   const chewing=fx.bite(a)>0&&fx.strike(a)>0
   w.lifeMode=1;a.age=10000
   moveAnimals(.025);fx.advance(.18);render(1)
   const fading=fx.fading
   const gone=!w.animals.includes(a)
   const active=audio.animalActive,inside=calls()-before
   exitDive()
   const tail=audio.animalActive
   fx.advance(1.4);render(1)
   const ended=fx.fading
   paused=true
   return {entered,bite,chewing,outside,phantom,fading,gone,active,inside,tail,ended}
  })
  console.log('Feed and death',fx)
  assert(fx.entered&&fx.bite>0&&fx.chewing&&fx.gone&&fx.fading>0)
  assert.equal(fx.outside+fx.phantom+fx.tail+fx.ended,0)
  assert.equal(fx.inside,2);assert.equal(fx.active,2)
  const checks=await p.evaluate(()=>{
   const a=w.web.patches.find(a=>a.k===25),audio=soundscape205,fx=lifeFX211
   visit205(a);paused=false;fx.reset()
   const original=audio.animalCount
   Object.assign(swim,{x:a.x+8,z:a.z});fx.eat(a)
   Object.assign(swim,{x:a.x,y:0,z:a.z})
   audio.setLevel(0);fx.advance(2);fx.eat(a);fx.die(a)
   const silent=audio.animalCount-original
   audio.setLevel(.5);fx.reset()
   for(let i=0;i<25;i++)audio.animal(a,'gulp')
   audio.animal(a,'sink',true)
   const busy=audio.animalCount-original
   audio.setLevel(0);const muted=audio.animalActive
   exitDive();paused=true;return [silent,busy,muted]
  })
  assert.deepEqual(checks,[0,2,0])
  if(process.argv.includes('--stress')){
   const metrics=await p.evaluate(()=>{
    // Run the ordinary CPU scene path without GPU submission. Compare identical
    // movement with and without a saturated burst of feed/death notifications.
    const draw=renderer.render,actors=w.animals,fx=lifeFX211
    try{
     renderer.render=(scene,c)=>c.updateMatrixWorld(true)
     for(let i=0;i<72;i++)add(i%8===0?1:0,point())
     for(let i=0;i<32;i++)addPatch(22+i%4,waterPoint())
     az=0;el=.75;zoom=1.5;fit();render(1)
     const timings=[[],[]]
     let maxFades=0
     for(let round=0;round<12;round++){
      const busy=round%2
      fx.reset()
      for(let j=0;j<30;j++){
       const start=performance.now()
       if(busy&&j===1){
        for(const a of [...actors,...w.web.patches])fx.eat(a)
        for(const a of actors.slice(0,30))fx.die(a)
       }
       fx.advance(1/50);render(1+j/50)
       if(round>=2)timings[busy].push(performance.now()-start)
       maxFades=Math.max(maxFades,fx.fading)
      }
     }
     const ms=timings.map(sample=>{
      sample.sort((a,b)=>a-b)
      return [sample[Math.floor(sample.length/2)],sample[Math.floor(sample.length*.95)]].map(n=>+n.toFixed(2))
     })
     return {actors:actors.length+w.pond.length+w.web.patches.length,maxFades,ms}
    }finally{renderer.render=draw}
   })
   console.log('CPU render, median / P95 ms, idle vs dense events',metrics)
   assert(metrics.maxFades===8)
  }
  assert.deepEqual(errors,[])
  console.log('PASS no calls outside, in background simulation, out of range or muted. Bounded playback, exit cleanup.')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
