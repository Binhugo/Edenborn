// Collision and camera motion checks. The frame times and movement inputs are
// scripted, so a slow software GPU does not turn this into an FPS test.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({viewport:{width:1100,height:710}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.addInitScript(()=>localStorage.setItem('edenborn.intro209','seen'))
  await p.goto(require('url').pathToFileURL(require('path').resolve('Edenborn.html')).href)
  await p.click('#pause')
  const result=await p.evaluate(()=>{
   let seed=1186
   Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
   const n={samples:0,body:0,lens:0,flight:0,ground:0,shore:0,tips:0,maxStep:0,high:0,armFloor:0,armWood:0,belowWater:0,swim:0,wall:0}
   const tip=new T.Vector3(),cut=renderer.render
   renderer.render=(s,c)=>c.updateMatrixWorld()
   let at=performance.now()
   Object.defineProperty(performance,'now',{configurable:true,value:()=>at})
   for(const type of [0,1,2,3,4]){
    fresh([],newLab(),type,true);globes=[w];init();paused=true
    for(let i=0;i<57;i++)sow(point(),1)
    plants();hud();render(0)
    const previous=packStation()
    const trees=w.plants.filter(a=>a.k===1&&!a.flora)
    for(let route=0;route<24;route++){
     const tree=trees[(route*7)%trees.length],q=route%3===1?waterPoint():route%3===2?point():tree
     if(!findLanding(q.x,q.z))throw Error('no room')
     const h=Math.atan2(tree.x-swim.x,tree.z-swim.z)
     deploy205(h,route%3===1?-.78:-.24)
     swimKeys.add('KeyW')
     for(let step=0;step<125;step++){
      if(step===57)swimKeys.add(route%2?'KeyD':'KeyA')
      if(step===14&&route%4===1)swimKey({preventDefault(){},code:'Space'})
      if(step===45)swimKeys.delete('Space')
      if(step===86)swimKeys.add('Space')
      turnX+=step>59?.009:0;turnY+=step>60?.016:-.003
      const prev=swim.clone(),was=afloat
      swimFrame(1/30);n.samples++
      const {x,y,z}=swim,floor=robotFloor(x,z)
      if(was!==afloat)n.shore++
      if(y<waterline)n.belowWater++
      if(afloat)n.swim++
      if(jumping)n.flight++
      if(!clearEye(x,y,z))n.lens++
      if(bodyBlocked206(x,y,z,floor))n.body++
      if(y<floor+.046)n.ground++
      if(x*x+z*z>=19.05)n.wall++
      if(!jumping&&!afloat&&y>floor+eyeHeight+.025)n.high++
      if(!Number.isFinite(x+y+z+diveYaw+divePitch))throw Error('invalid pose')
      n.maxStep=Math.max(n.maxStep,Math.hypot(x-prev.x,z-prev.z))
      // Sweep both a walking arm and a reaching arm through the same walls.
      if(step===12||step===73)nature205.brush(tree)
      at+=1000/30
      nature205.tick(step/30,1)
      if(step%5===0){
       subCam.position.copy(swim)
       subCam.lookAt(x+Math.sin(diveYaw),y+Math.tan(divePitch),z+Math.cos(diveYaw))
       fitArms();subCam.updateMatrixWorld(true)
       for(const {fingers} of hands206)for(const f of fingers){
        tip.set(0,0,-.0225).applyMatrix4(f.matrixWorld)
        n.tips++
        if(tip.y<robotFloor(tip.x,tip.z)-.001)n.armFloor++
        if(blocked(tip.x,tip.y,tip.z,0))n.armWood++
       }
      }
     }
     exitDive()
    }
    if(packStation()!==previous)throw Error('walk changed simulation')
   }
   delete performance.now
   renderer.render=cut
   return n
  })
  console.log(JSON.stringify(result))
  assert.deepEqual(errors,[])
  assert.ok(result.swim&&result.flight&&result.belowWater&&result.shore&&result.samples===15000)
  assert.equal(result.body+result.lens+result.ground+result.wall,0)
  assert.ok(result.tips>10000)
  assert.equal(result.armWood+result.armFloor+result.high,0)
  assert.ok(result.maxStep<.036)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

