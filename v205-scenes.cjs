const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:1024,height:630}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500))})
  await page.goto(require('url').pathToFileURL(require('node:path').resolve('Edenborn.html')).href)
  await page.click('#pause')
  const report=await page.evaluate(()=>{
   let seed=973
   Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
   fresh([],newLab(),0,true);globes=[w];init();paused=true
   enlarge(7,'scale');refreshExpansion()
   while(w.plants.length<480)sow(point(),w.plants.length%7?0:1)
   while(w.animals.length<70)add(0,point())
   for(let i=0;i<2;i++)for(const k of [0,1,2,3,4,5,6,9,10,12,14,15,16,17,18,19,20,21])
    addPatch(k,aquaticTaxon(k)?waterPoint():point())
   quality='fast';fit();plants();hud();render(0)
   const deep=w.cells.reduce((a,b)=>robotFloor(a.x,a.z)>robotFloor(b.x,b.z)?b:a)
   const fish=w.pond.find(a=>a.k===0)
   Object.assign(fish,{x:deep.x,z:deep.z});poses=new WeakMap()
   const gl=renderer.getContext(),pixel=new Uint8Array(4)
   const cycles=[],island=[w.plants.length,w.animals.length,w.pond.length,w.web.patches.length]
   const before=packStation()
   let frames=0,scanTime=0,calls=0,triangles=0
   function shot(t){
    render(t);frames++
    if(waterView){
     if(!clearEye(swim.x,swim.y,swim.z))throw Error('intersecting camera')
     const start=performance.now()
     reticleTarget()
     scanTime+=performance.now()-start
    }
    const {calls:n,triangles:m}=renderer.info.render
    calls=Math.max(n,calls);triangles=Math.max(m,triangles)
   }
   for(let i=0;i<8;i++){
    // Alternate bird's-eye, robot, moving follow and underwater shader passes.
    // Warm both paths, then keep switching to catch allocations on each toggle.
    quality=i%2?'auto':'fast';fit()
    landscape();plants()
    az+=.18;camera();shot(i)
    for(const a of [w.animals.find(a=>a.k===1),fish]){
     visit205(a)
     if(!waterView)throw Error('no landing')
     for(let j=0;j<5;j++){
      if(j===1)beginFollow(a)
      if(j===2)lookDive({movementX:8,movementY:3})
      if(j===4)endFollow()
      swimFrame(.032);shot(i+j*.04)
      if(a===fish&&j===0&&!waves.visible)throw Error('not submerged')
     }
     exitDive();shot(i+.2)
    }
    gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
    if(gl.getError()!==gl.NO_ERROR)throw Error('GL error')
    cycles.push([renderer.info.memory.geometries,renderer.info.memory.textures,renderer.info.programs.length])
   }
   if(before!==packStation())throw Error('observer changed world')
   if(cycles.slice(2).some(row=>row.some((n,j)=>n>Math.max(cycles[0][j],cycles[1][j]))))throw Error('GPU objects grew '+JSON.stringify(cycles))
   return {island,frames,aimMs:+(scanTime/80).toFixed(3),maxCalls:calls,maxTriangles:triangles,cycles}
  })
  console.log(JSON.stringify(report))
  assert.deepEqual(errors,[]);console.log('Scene switches and observation resources PASS')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

