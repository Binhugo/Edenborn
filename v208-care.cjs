// Replay short contacts while the simulation is paused. Test against rendered
// triangles/poses, including shrinking habitat units after expansion.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const page=await b.newPage({viewport:{width:1366,height:810}}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.addInitScript(()=>localStorage.setItem('edenborn.intro209','seen'))
  await page.goto(require('url').pathToFileURL(require('path').resolve(process.argv.includes('--source')?'index.html':'Edenborn.html')).href)
  await page.click('#pause')
  const seeds=process.argv.includes('--matrix')?[67,47,152,348,960,2118]:[67]
  for(const seed of seeds){
   if(seed!==seeds[0]){await page.reload();await page.click('#pause')}
   const result=await page.evaluate(initialSeed=>{
   let now=performance.now(),seed=initialSeed
   const stats={sight:0,blocked:0,mismatch:0,fingers:0,ground:0,obstacle:0,inside:0,cross:0,hearts:0,plants:0,visits:0,contact:{},bad:[]}
   Object.defineProperty(performance,'now',{configurable:true,value:()=>now})
   Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
   const draw=renderer.render
   renderer.render=(scene,c)=>c.updateMatrixWorld(true)
   const advance=(n=1)=>{for(let i=0;i<n;i++){now+=1000/30;render(1)}}
   const r=new T.Raycaster(),o=new T.Vector3(),dir=new T.Vector3(),d=new T.Vector3(),probe=new T.Vector3(),q=new T.Vector3(),m=new T.Matrix4()
   for(const size of [0,4,8]){
    fresh([],newLab(),0,true);globes=[w];init();paused=true
    for(let i=0;i<23;i++)step()
    if(size){enlarge(size,'scale');refreshExpansion()}
    for(const k of [14,15,16,17,18,19,20,21])addPatch(k,aquaticTaxon(k)?waterPoint():point())
    stock(2,point());stock(1,waterPoint())
    plants(true);hud();advance(2)
    // Compare a segment between two points inside the footprint with the
    // pre-2.0.8 full mesh raycast, both upwards and downwards.
    for(let i=0;i<450;i++){
     const a=point(),g=point()
     o.set(a.x,robotFloor(a.x,a.z)+.07+Math.random()*.79,a.z)
     d.set(g.x,robotFloor(g.x,g.z)+Math.random()*1.02-.43,g.z)
     r.set(o,dir.subVectors(d,o).normalize());r.far=d.distanceTo(o)
     const mesh=!!r.intersectObject(ground,false).length,fast=bankBetween208(o,dir,r.far)
     stats.sight++;stats.blocked+=+fast;if(mesh!==fast)stats.mismatch++
    }
    const saved=packStation()
    for(const a of [...w.animals.slice(0,6),...w.animals.filter(a=>a.k===1),...w.pond,...w.web.patches,...w.plants.slice(0,5)]){
     if(!wildlife205.verb(a))continue
     visit205(a);advance(3)
     if(aimed!==a)throw Error('Failed visit '+a.id)
     const plant=w.plants.includes(a),key=a.dna?'a'+kind(a):plant?'plant':'t'+a.k
     stats.visits++
     if(plant)stats.plants++
     const counts=stats.contact[key]??=[0,0]
     counts[0]++
     const original=hands206[1].hand.position.clone()
     view.dispatchEvent(new MouseEvent('contextmenu',{button:2,cancelable:true}))
     let happy=false,moved=0
     for(let i=0;i<67;i++){
      advance()
      const cur=care208.current
      moved=Math.max(moved,hands206[1].hand.position.distanceTo(original))
      if(care208.heart.visible){
       if(plant||!cur?.pet||cur?.a!==a||!cur.show)throw Error('Stray heart '+key)
       happy=true
      }
      for(const f of hands206[1].fingers){
       probe.set(0,0,-.0225).applyMatrix4(f.matrixWorld)
       stats.fingers++
       if(probe.y<robotFloor(probe.x,probe.z)-.001)stats.ground++
       if(blocked(probe.x,probe.y,probe.z,0))stats.obstacle++
       if(!cur||plant)continue
       for(const kind of ['cube','rock']){
        const inst=life.parts[kind],buf=inst.instanceMatrix.array
        for(let j=0;j<inst.count;j++){
         const subject=inst.userData.targets[j],idx=j*16
         if(!subject||Math.abs(probe.x-buf[idx+12])>.6||Math.abs(probe.z-buf[idx+14])>.6)continue
         q.copy(probe).applyMatrix4(m.fromArray(buf,idx).invert())
         if(kind==='cube'?Math.max(Math.abs(q.x),Math.abs(q.y),Math.abs(q.z))<.495:q.lengthSq()<.74){
          if(subject===a)stats.inside++;else stats.cross++
          if(stats.bad.length<8)stats.bad.push([size,key,i,subject===a])
         }
        }
       }
      }
     }
     if(plant&&moved<.01)throw Error('Missing brush')
     if(happy){counts[1]++;stats.hearts++}
     if(care208.heart.visible||care208.current)throw Error('Effect did not expire')
     if(key==='a0'&&counts[0]===1){
      wildlife205.gesture(a);advance(3);exitDive()
      if(care208.heart.visible||care208.current)throw Error('Effect left behind')
     }
     if(waterView)exitDive()
     advance()
    }
    if(saved!==packStation())throw Error('Record changed')
   }
   delete performance.now;renderer.render=draw
   return stats
  },seed)
  console.log(JSON.stringify({seed,...result}))
  assert.deepEqual(errors,[])
  assert.equal(result.ground+result.obstacle+result.mismatch+result.inside+result.cross,0)
  assert.ok(result.hearts>0&&result.contact.a0[1]>0&&result.blocked>300)
  for(const k of ['a2','a3','t15','t18','t19','t20','t21','plant'])assert.equal(result.contact[k][1],0,k)
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
