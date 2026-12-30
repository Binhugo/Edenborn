// Place small swimmers at the edge of real water cells. Inspect transformed
// vertices of the displayed models in four worlds. The simulation must not move.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const old=process.argv.includes('--old')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:1366,height:880}})
  const errors=[]
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  await page.addInitScript(()=>localStorage.setItem('edenborn.intro209','seen'))
  await page.goto(require('url').pathToFileURL(require('path').resolve(old?'Edenborn-V2.0.5.html':'Edenborn.html')).href)
  await page.click('#pause')
  const results=await page.evaluate(()=>{
   let state=3457
   Math.random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
   const matrix=new T.Matrix4(),p=new T.Vector3(),out={}
   const draw=renderer.render;renderer.render=(s,c)=>c.updateMatrixWorld()
   for(const n of [0,1,4,8]){
    fresh([],newLab(),0,true);globes=[w];init();paused=true
    if(n){enlarge(n,n===4?'land':'scale');refreshExpansion()}
    const rim=w.cells.filter(p=>inWater(p.x,p.z)&&robotFloor(p.x,p.z)<.045)
     .sort((a,b)=>robotFloor(b.x,b.z)-robotFloor(a.x,a.z))
    assertRim(rim)
    function assertRim(r){if(r.length<24)throw Error('Missing shallow water')}
    const list=[5,7,11,20].map(k=>addPatch(k,rim[0]))
    plants()
    for(let i=0;i<60;i++){
     const pt=rim[i%rim.length]
     for(const a of list){a.x=pt.x;a.z=pt.z;a.b=.5+(i%5)*.28;a.dir20=i*.483;delete a.prev20}
     render(i*.17)
     const seen=new Set(),low=new Set(),high=new Set()
     for(const m of Object.values(life.parts)){
      const pos=m.geometry.attributes.position
      for(let j=0;j<m.count;j++){
       const target=m.userData.targets[j]
       if(!list.includes(target))continue
       const o=out[target.k]??={samples:0,vertices:0,low:0,high:0,worst:0}
       seen.add(target)
       matrix.fromArray(m.instanceMatrix.array,j*16)
       for(let v=0;v<pos.count;v++){
        p.fromBufferAttribute(pos,v).applyMatrix4(matrix)
        const buried=robotFloor(p.x,p.z)-p.y
        o.worst=Math.max(o.worst,+buried.toFixed(4))
        if(buried>.006)low.add(target)
        if(p.y>.086)high.add(target)
        o.vertices++
       }
      }
     }
     for(const target of seen){
      const o=out[target.k]
      o.samples++;o.low+=Number(low.has(target));o.high+=Number(high.has(target))
      if(typeof contact206!=='undefined'){
       const pose=contact206.pose(target)
       o.minimumScale=Math.min(o.minimumScale??1,+(pose.s/pose.size).toFixed(3))
       o.peakOffset=Math.max(o.peakOffset||0,+Math.hypot(pose.x-target.x,pose.z-target.z).toFixed(3))
      }
      if(target.x!==pt.x||target.z!==pt.z)throw Error('Visual changed stock')
     }
    }
   }
   renderer.render=draw
   return out
  })
  console.log(JSON.stringify(results))
  assert.deepEqual(errors,[])
  for(const k of [5,7,11,20]){
   const r=results[k]
   assert.equal(r.samples,240)
   if(!old){
    assert.equal(r.low+r.high,0,'shore '+k)
    assert.ok(r.minimumScale>=.60&&r.peakOffset<.50,'displacement '+k)
   }
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
