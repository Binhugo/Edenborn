const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1366,height:830}})
 const err=[];p.on('console',m=>{if(m.type()==='error')err.push(m.text())});p.on('pageerror',e=>{err.push(e.message);console.log(e.message)})
 p.setDefaultTimeout(4000)
 const ev=f=>p.evaluate(f),click=s=>p.click(s)
 await p.goto(require('url').pathToFileURL(require('path').resolve(process.argv.includes('--old')?'Edenborn-V2.0.html':'Edenborn.html')).href)
 await click('#pause')
 p.setDefaultTimeout(10000)

console.log(await ev(async()=>{
 let seed=74;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 fresh([],newLab(),0,true);globes=[w];init();paused=true;enlarge(6,'scale');refreshExpansion()
 while(w.plants.length<540)sow(point(),0)
 while(w.animals.length<90)add(0,point())
 while(w.pond.length<55)stock(0,waterPoint())
 plants()
 const times=[],tri=[],gl=renderer.getContext(),pixel=new Uint8Array(4)
 for(let i=0;i<66;i++){
 const t=performance.now();az+=.012;camera();if(i%6===0)plants(true);render(i/20)
 gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
 if(gl.getError()!==gl.NO_ERROR)throw Error('WebGL');if(i>=6){times.push(performance.now()-t);tri.push(renderer.info.render.triangles)}
 }
 times.sort((x,y)=>x-y);return [times[30],times[57],Math.round(tri.reduce((a,b)=>a+b)/60)]
}))
assert.deepEqual(err,[])}finally{await b.close()}})()
