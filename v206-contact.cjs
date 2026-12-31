// Fixed scenes with trees, uneven banks, grass, mixed herds and stationary litters.
// Measure the submitted models, not the simulation coordinates.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const old=process.argv.includes('--old')
  const p=await b.newPage({viewport:{width:1280,height:800}})
  const errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  await p.addInitScript(()=>localStorage.setItem('edenborn.intro209','seen'))
  await p.goto(require('url').pathToFileURL(require('path').resolve(old?'Edenborn-V2.0.5.html':'Edenborn.html')).href)
  await p.click('#pause')
  const totals={}
  const seeds=process.argv.includes('--matrix')?[907,11,39,1025,572,801,2541,94]:[Number(process.env.SEED||907)]
  for(const testSeed of seeds){
   const stats=await p.evaluate(seed=>{
   let now=performance.now()
   Object.defineProperty(performance,"now",{configurable:true,value:()=>now})
   Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
   const counts={bodies:0,ground:0,trunks:0,overlap:0,water:0,feet:0,high:0,miss:0,barrier:0,submerged:0,under:0}
   const matrix=new T.Matrix4(),pt=new T.Vector3(),saved=renderer.render
   renderer.render=(s,c)=>c.updateMatrixWorld()
   const samples=[]
   for(const type of [0,2,3,4]){
    fresh([],newLab(),type,true);globes=[w];init();paused=true
    w.evo.divider=true;buildHabitats()
    for(let i=0;i<8;i++){
     const loc=point();stock(2,loc);stock(1,waterPoint())
     add(i%5===0?1:0,loc)
    }
    plants()
    const timber=w.plants.filter(a=>a.k===1)
    const trees=[]
    for(const m of [flora.parts.log]){
     for(let i=0;i<m.count;i++){
      const a=m.userData.targets[i]
      if(!a.k)continue
      matrix.fromArray(m.instanceMatrix.array,i*16)
      trees.push({x:a.x,z:a.z,r:new T.Vector3().setFromMatrixScale(matrix).x})
     }
    }
    const actors=[...w.animals,...w.pond.filter(a=>a.k!==0)]
    for(const a of actors){a.pace=0;a.action="休息";posture205.delete(a)}
    const slopes=Array.from({length:520},point).sort((a,b)=>{
     const steep=q=>Math.abs(robotFloor(q.x-.15,q.z)-robotFloor(q.x+.15,q.z))+Math.abs(robotFloor(q.x,q.z-.15)-robotFloor(q.x,q.z+.15))
     return steep(b)-steep(a)
    })
    const rim=w.cells.filter(a=>wet(a.x,a.z)).sort((a,b)=>robotFloor(b.x,b.z)-robotFloor(a.x,a.z))
    // Preparing the terrain points consumes the globe's own random stream.
    // Compare the snapshot after setup, immediately before the first render.
    const before=packStation()
    for(let trial=0;trial<13;trial++){
     if(trial>0){
      for(let i=0;i<actors.length;i++){
       const a=actors[i],k=kind(a)
       let q=k===3?rim[(trial+i*3)%rim.length]:trial<=4&&i<6?timber[(i+trial)%timber.length]:trial%2===0?slopes[(trial*91+i*11)%120]:point()
       if(!q)continue
       a.x=q.x;a.z=q.z;a.dir=R()*6.28;a.pace=0;a.action=trial%3?'休息':'吃草'
      }
     }
     now+=380;render(trial*.38)
     const bodies=[],seen=new Set(),trunkHits=new Set(),soilHits=new Set(),duckHits=new Set()
     for(const key of ['cube','rock']){
      const m=life.parts[key],a=m.instanceMatrix.array
      for(let i=0;i<m.count;i++){
       const subject=m.userData.targets[i]
       if(!subject?.dna||kind(subject)===2)continue
       const k=kind(subject),s=subject.dna[0]*(k?1.14:.92)/scaleWorld()
       if(k===3&&key!=='rock')continue
       matrix.fromArray(a,i*16)
       const [x,y,z]=[a[i*16+12],a[i*16+13],a[i*16+14]]
       if(!seen.has(subject)){
        seen.add(subject)
        const r=s*[.115,.145,0,.15,.18][k]
        if(k!==3)for(const tree of trees)if(Math.hypot(x-tree.x,z-tree.z)<tree.r+r-.012)trunkHits.add(subject)
        if(k===3){counts.submerged++;if(robotFloor(x,z)>y-.10*s)counts.under++}
        if(!sameSide(subject,{x}))counts.barrier++
        for(const b of bodies)if(Math.abs(y-b.y)<r+b.r&&Math.hypot(x-b.x,z-b.z)<(r+b.r)*.76)counts.overlap++
        bodies.push({x,y,z,r})
        counts.bodies++
       }
       const length=Math.hypot(a[i*16],a[i*16+1],a[i*16+2])/s
       const foot=key==='cube'&&(Math.abs(length-.07)<.0001||Math.abs(length-.055)<.0001)
       if(foot){
        pt.set(0,-.5,0).applyMatrix4(matrix)
        const diff=pt.y-robotFloor(pt.x,pt.z)
        counts.feet++
        if(Math.abs(diff)>.018)counts.miss++
        if(diff>.018)counts.high++
       }
       if(foot||length<.084)continue
       if(key==='cube'){
        for(const u of [-.5,.5])for(const v of [-.5,.5])for(const h of [-.5,.5]){
         pt.set(u,v,h).applyMatrix4(matrix)
         const bury=robotFloor(pt.x,pt.z)-pt.y
         if(bury>.024*s){
          soilHits.add(subject)
          if(samples.length<12)samples.push([type,k,trial,+length.toFixed(2),+bury.toFixed(3)])
         }
        }
       }
       if(k===3&&key==='rock'&&robotFloor(x,z)>y-.049*s)duckHits.add(subject)
      }
     }
     counts.trunks+=trunkHits.size;counts.ground+=soilHits.size;counts.water+=duckHits.size
     if(trial===0&&before!==packStation())throw Error('render changed save')
    }
   }
   delete performance.now
   renderer.render=saved
   return {counts,samples}
  },testSeed)
  if(seeds.length===1||process.env.DIAG)console.log(testSeed,JSON.stringify(stats))
  assert.deepEqual(errors,[])
  const c=stats.counts
  for(const [k,v] of Object.entries(c))totals[k]=(totals[k]||0)+v
  assert.ok(c.bodies>1400)
  if(!old){
   assert.equal(c.miss+c.high,0)
   assert.ok(c.water+c.barrier+c.under<=3,JSON.stringify(c))
   assert.ok(c.trunks<=4&&c.ground<=6&&c.overlap<=12,JSON.stringify(c))
  }
  }
  if(seeds.length>1)console.log(JSON.stringify(totals))
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

