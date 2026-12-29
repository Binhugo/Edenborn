const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1366,height:830}})
 const err=[];p.on('console',m=>{if(m.type()==='error')err.push(m.text())});p.on('pageerror',e=>{err.push(e.message);console.log(e.message)})
 p.setDefaultTimeout(45000)
 const ev=f=>p.evaluate(f),click=s=>p.click(s)
 await p.goto(require('url').pathToFileURL(require('path').resolve(process.argv.includes('--old')?'Edenborn-V2.0.4.html':'Edenborn.html')).href)
 await click('#pause')
 p.setDefaultTimeout(10000)

console.log(await ev(async()=>{
 let seed=74;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 fresh([],newLab(),0,true);globes=[w];init();paused=true;enlarge(6,'scale');refreshExpansion()
 while(w.plants.length<360)sow(point(),0)
 while(w.animals.length<50)add(0,point())
 for(const k of [1,1,1,2,3,4,14,15,16,17,18])addPatch(k,point())
 const out=[],gl=renderer.getContext(),pixel=new Uint8Array(4)
 for(let i=0;i<12;i++){
  const times=[]
  for(let j=0;j<40;j++){
   const t=performance.now()
   for(let n=0;n<40;n++)step()
   times.push(performance.now()-t)
   if(j%5===4){plants(true);hud();render(i*40+j)}
  }
  gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
  if(gl.getError()!==gl.NO_ERROR)throw Error('WebGL')
  times.sort((x,y)=>x-y)
  validateStation(JSON.parse(packStation()))
  out.push([Math.round(w.day),w.plants.length,w.animals.length,times[20],times[37],renderer.info.memory.geometries,renderer.info.memory.textures,renderer.info.programs.length])
 }
 if(out.some(row=>row.slice(5).some((n,j)=>n>out[0][5+j]+2)))throw Error('Growing WebGL resources')
 return JSON.stringify(out)
}))
assert.deepEqual(err,[])}finally{await b.close()}})()
