// Use the same simulated stick axes on both platforms. Raw multitouch is
// covered separately by tests-local-tap/dive-controls.cjs.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
function route(){
 const old=Math.random
 let seed=67
 Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 fresh([],newLab(),0,true);globes=[w];init();paused=true
 const output=[]
 // The original grid is still needed by the line of sight test. Check that
 // sub-binning the foot contacts preserves the exact same surface.
 const checkFloor=(x,z)=>{
  const value=robotFloor(x,z)
  let ref=height(x,z)
  for(const t of floorGrid.get(cellAt(x,z))||[]){
   const u=((x-t.X)*t.vz-(z-t.Z)*t.vx)/t.det,v=((z-t.Z)*t.ux-(x-t.X)*t.uz)/t.det
   if(u>=-1e-6&&v>=-1e-6&&u+v<=1.000001){ref=t.y+t.du*u+t.dv*v;break}
  }
  if(value!==ref)throw Error('different ground at '+[x,z,value,ref])
 }
 for(const level of [0,4,8]){
  if(level!==w.growth){enlarge(level-w.growth,'scale');refreshExpansion()}
  plants();hud();render(0)
  let s=931
  const rand=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)
  for(let j=0;j<64000;j++)checkFloor(rand()*9-4.5,rand()*9-4.5)
  for(let u=-36;u<=36;u++)for(let v=-36;v<=36;v++){
   for(const e of [0,-1e-7,1e-7])checkFloor(u/8+e,v/8-e)
  }
  const vertices=ground.geometry.attributes.position.array
  for(let j=0;j<24*88*18;j+=3)checkFloor(vertices[j],vertices[j+2])
  const size=scaleWorld(),zoomMax=maxZoom202()*diam/baseDiameter202
  // Pick a continuous path into the deep section of the lake. A track may
  // pass a tree but must never require crossing one.
  let best=null
  for(let n=0;n<120;n++){
   const angle=n*Math.PI/60,s=Math.sin(angle),c=Math.cos(angle)
   const x=.55+2.94*s,z=.35+2.94*c
   if(!land(x,z)||x*x+z*z>=18)continue
   let edge=-1,peak=-1,low=1,ok=true
   for(let j=0;j<=118;j++){
    const d=j*.025,u=x-s*d,v=z-c*d,h=robotFloor(u,v),wet=inWater(u,v)
    const y=wet?Math.max(h+eyeHeight,floatEye):h+eyeHeight
    if(bodyBlocked206(u,y,v,h)||edge>=0&&!wet){ok=false;break}
    if(wet&&edge<0)edge=d
    peak=Math.max(h,peak);low=Math.min(h,low)
   }
   if(!ok||edge<.85||edge>2.25||low>-.30)continue
   const trees=w.plants.filter(p=>p.k&&Math.abs((p.x-x)*c-(p.z-z)*s)<.75&&Math.hypot(p.x-x,p.z-z)<1.7).length
   const score=peak+.15*trees
   if(!best||score>best.score)best={x,z,angle,edge,score,trees}
  }
  if(!best)throw Error('no forest-shore route at '+level)
  const before=packStation()
  if(!findLanding(best.x,best.z))throw Error('landing')
  deploy205(best.angle+Math.PI,0)
  const points=[]
  let entered=-1,sub=-1,surf=-1,landed=-1,bad=0,jerk=0,gap=0,depth=0,returned=0
  const move=(i,dt=1/60)=>{
   const prior=swim.clone()
   swimFrame(dt)
   const h=robotFloor(swim.x,swim.z)
   if(!clearEye(swim.x,swim.y,swim.z)||bodyBlocked206(swim.x,swim.y,swim.z,h))bad++
   if(!afloat)gap=Math.max(gap,Math.abs(swim.y-h-eyeHeight))
   depth=Math.max(depth,waterline-swim.y);jerk=Math.max(jerk,prior.distanceTo(swim))
   if(i%20===0){robotMix();points.push([swim.x,swim.y,swim.z,lastMix].map(x=>+x.toFixed(5)))}
  }
  swimKeys.add('KeyW')
  for(let j=0;j<470;j++){
   if(entered>=0)divePitch=-.73
   move(j)
   if(afloat&&entered<0){entered=j;if(swim.y<waterline)throw Error('instant dive')}
   if(entered>=0&&j-entered<=18&&dived)throw Error('missing surface buffer')
   if(entered>=0&&swim.y<waterline-.20){sub=j;break}
  }
  stopSwim();swimKeys.add('Space')
  for(let j=0;j<120;j++){
   move(500+j)
   if(!dived&&afloat&&swim.y>=floatEye-.001){surf=j;break}
  }
  stopSwim();divePitch=0;diveYaw=best.angle;swimKeys.add('KeyW')
  for(let j=0;j<490;j++){
   move(630+j)
   if(!afloat&&landed<0)landed=j
   if(landed>=0&&Math.hypot(swim.x-best.x,swim.z-best.z)<.04){returned=1;break}
  }
  const mix=Array.from({length:681},(_,i)=>immersion25(i/1000))
  if(mix[0]!==0||mix.at(-1)!==1||mix.some((q,i)=>i&&(q<mix[i-1]||q-mix[i-1]>.011)))throw Error('discontinuous water mix')
  stopSwim();exitDive()
  if(packStation()!==before)throw Error('walking changed the world')
  if(entered<0||sub<0||surf<0||landed<0||!returned||bad||jerk>.09||gap>.001)throw Error('route '+JSON.stringify({best,level,entered,sub,surf,landed,returned,bad,jerk,gap,depth}))
  output.push({level,trees:best.trees,zoom:+(zoomMax/size).toFixed(4),depth:+depth.toFixed(3),jerk:+jerk.toFixed(4),bad,gap,entered,sub,surf,landed,points})
 }
 Math.random=old
 return output
}
;(async()=>{
 const b=await chromium.launch({channel:process.env.EDEN_BROWSER||'chrome',args:['--enable-unsafe-swiftshader']})
 let first
 try{
  for(const phone of [false,true]){
   const p=await b.newPage({viewport:phone?{width:844,height:390}:{width:1366,height:768},hasTouch:phone,isMobile:phone})
   const errors=[];p.on('pageerror',e=>errors.push(e.message))
   await p.addInitScript(()=>localStorage.setItem('edenborn.intro209','seen'))
   await p.goto(require('node:url').pathToFileURL(path.resolve(phone?'TapTap-Edenborn/h5/index.html':process.env.EDEN_HTML||'index.html')).href,{waitUntil:'domcontentloaded',timeout:60000})
   const r=await p.evaluate(route)
   console.log(phone?'H5':'PC',r.map(({points,...s})=>[s.level,s.trees,s.zoom,s.depth,s.jerk,s.bad,s.gap,points.length]))
   assert(r.every(x=>x.zoom===r[0].zoom))
   if(!first)first=r
   else assert.deepEqual(first,r)
   assert.deepEqual(errors,[])
   await p.close()
  }
  console.log('PASS same route, surface delay, dive, ascend, shore return, expansion zoom, depth crossfade')
 }finally{await b.close()}
})().catch(e=>{console.error(String(e.stack).slice(0,750));process.exitCode=1})
