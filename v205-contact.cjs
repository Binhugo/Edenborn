const {chromium}=require('playwright'),assert=require('node:assert/strict')
const old=process.argv.includes('--old')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({viewport:{width:820,height:540}}),errors=[]
  p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,360))})
  await p.addInitScript(()=>localStorage.setItem('edenborn.intro209','seen'))
  await p.goto(require('url').pathToFileURL(require('path').resolve(old?'Edenborn-V2.0.4.html':process.argv.includes('--source')?'index.html':'Edenborn.html')).href)
  await p.click('#pause')
  const result=await p.evaluate(()=>{
   const rows=[]
   let stamp=performance.now()
   Object.defineProperty(performance,'now',{configurable:true,value:()=>stamp})
   for(const [s,n,style] of [[51,0,'land'],[71,4,'land'],[96,7,'scale'],[125,10,'land']]){
    let seed=s;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    fresh([],newLab(),0,true);globes=[w];init();paused=true
    if(n){enlarge(n,style);refreshExpansion()}
    while(w.pond.length<32)stock(0,waterPoint())
    plants();hud()
    const positions=w.cells.filter(a=>wet(a.x,a.z)).sort((a,b)=>robotFloor(b.x,b.z)-robotFloor(a.x,a.z))
    if(!positions.length)throw Error('no cells')
    const mat=new T.Matrix4(),v=new T.Vector3()
    let bodies=0,bad=0,above=0,maxDepth=0,surface=0,vertices=0
    for(let j=0;j<32;j++){
     stamp+=[16.667,33.33,50,8.33][j%4]
     const sample=w.pond.filter(a=>a.k===0)
     for(let i=0;i<sample.length;i++){
      const a=sample[i],pos=positions[Math.floor((i+.5)/sample.length*positions.length*(j%2?.28:1))]
      Object.assign(a,{x:pos.x,z:pos.z,dir:Math.PI*2*i/11+j*.87,action:j%3?'底栖觅食':'游动'})
     }
     poses=new WeakMap();render(j*.27)
     const failures=new Set(),high=new Set()
     for(const m of Object.values(life.parts)){
      const attr=m.geometry.attributes.position
      for(let i=0;i<m.count;i++){
       const a=m.userData.targets[i]
       if(!a?.wild||a.k!==0||a.shine)continue
       m.getMatrixAt(i,mat)
       for(let k=0;k<attr.count;k++){
        v.fromBufferAttribute(attr,k).applyMatrix4(mat)
        const err=robotFloor(v.x,v.z)-v.y
        if(err>.003)failures.add(a)
        if(v.y>.085)high.add(a)
        maxDepth=Math.max(maxDepth,err);surface=Math.max(surface,v.y-.08);vertices++
       }
      }
     }
     bad+=failures.size;above+=high.size;bodies+=sample.filter(a=>!a.shine).length
    }
    rows.push({n,style,bodies,vertices,bad,above,maxDepth:+maxDepth.toFixed(5),surface:+surface.toFixed(5)})
   }
   delete performance.now;return rows
  })
  console.log(JSON.stringify(result))
  assert.deepEqual(errors,[])
  for(const row of result){
   assert.ok(row.bodies>150&&row.vertices>row.bodies*24)
   if(!old)assert.equal(row.bad+row.above,0,'shore contacts')
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
