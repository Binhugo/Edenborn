// Chrome animation regression. CPU pose and simulation checks, not a GPU benchmark.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({viewport:{width:1270,height:756}})
  const errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  p.on('console',e=>{if(e.type()==='error')console.error(e.text())})
  await p.addInitScript(()=>localStorage.setItem('edenborn.intro209','seen'))
  await p.goto(require('node:url').pathToFileURL(require('node:path').resolve('index.html')).href)
  await p.click('#pause',{timeout:7500})
  const stats=await p.evaluate(()=>{
   const ok=(b,s)=>{if(!b)throw Error(s)}
   let seed=42
   Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
   let now=performance.now()
   Object.defineProperty(performance,"now",{configurable:true,value:()=>now})
   renderer.render=(s,c)=>c.updateMatrixWorld()
   fresh([],newLab(),0,true);globes=[w];init();paused=true
   w.lifeMode=1;w.mode=3;w.env.sun=.35;w.garden.haze=0;w.env.flux={breath:0,decay:0}
   w.pond=[];w.web.patches=[];w.animals=[];w.plants=[];w.env.temp=20
   landscape();plants(true);hud()
   const pairs=[[1,2],[2,18],[3,8],[9,8],[10,18],[14,-1],[15,-1],[16,-1],[17,-1],[18,-1],
    [5,11],[6,19],[7,11],[11,24],[12,19],[20,22],[21,22],[25,23]]
   const out={}
   for(const [prey,hunter] of pairs){
    const water=aquaticTaxon(prey)
    w.web.patches=[];w.animals=[]
    const p=water?{x:-.08,z:0}:{x:-2,z:-1},q=water?{x:.08,z:0}:{x:-2.18,z:-1}
    const a=addPatch(prey,p)
    const b=hunter===-1?add(1,q):addPatch(hunter,q)
    if(hunter<0){b.age=14;b.e=1}
    w.day=.5;blend=0
    render(0)
    const t=patchPose(a,0)
    ok(water?lakeAlert213(a):landAlert213(a),'trigger '+prey+' vs '+hunter)
    const start=patchPose(a,0)
    ok(Math.hypot(t.x-start.x,t.z-start.z)<.0001,'teleport '+prey)
    const snapshot=JSON.stringify(a)
    let last=start,high=0
    for(let i=0;i<=100;i++){
     blend=i%10/10;w.day=.5+Math.floor(i/10)*.025
     now+=20;render(i/50)
     const pose=patchPose(a,i/50)
     ok(Number.isFinite(pose.y),'vertical '+prey)
     const step=Math.hypot(pose.x-last.x,pose.z-last.z)
     high=Math.max(high,step)
     ok(step<.027,'step '+step+' prey '+prey)
     if(i===50){
      ok(wildlife205.state(a)===a.reaction213,'tooltip '+prey)
      a.reason=a.reaction213;ok(wildlife205.state(a)==='','duplicate '+prey);a.reason='适应中'
     }
     last=pose
    }
    ok(snapshot===JSON.stringify(a),'mutation of ecology '+prey)
    out[prey]=[a.reaction213,+high.toFixed(4)]
   }
   return out
  })
  assert.deepEqual(errors,[])
  console.log(stats)
 }finally{await b.close()}
})()
