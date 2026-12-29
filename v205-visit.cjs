const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1366,height:830}})
 const err=[];p.on('console',m=>{if(m.type()==='error')(err.push(m.text()),console.log(m.text().slice(-1400)))});p.on('pageerror',e=>{err.push(e.message);console.log(e.message)})
 p.setDefaultTimeout(60000)
 const click=s=>p.click(s)
 await p.goto(require('url').pathToFileURL(require('path').resolve('Edenborn.html')).href)
 await click('#pause')
 p.setDefaultTimeout(40000)

 for(const [initial,expand] of [[67,0],[271,4],[432,8],[511,0]]){
 const summary=await p.evaluate(([initial,expand])=>{
  let seed=initial;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  fresh([],newLab(),0,true);globes=[w];init();paused=true
  for(let i=0;i<24;i++)step()
  const s=addPatch(14,{x:-1.55,z:1.2});s.dir20=0
  for(let j=0;j<18;j++){sow(point(),0);w.plants.at(-1).flora=10}
  for(const k of [0,8,15,16,17,18])addPatch(k,point())
  for(const k of [5,6,19,20,21])addPatch(k,waterPoint())
  if(expand){enlarge(expand,expand===4?'land':'scale');refreshExpansion()}
  plants(true);hud();render(0)
  const before=packStation(),misses=[]
  let tested=0,entered=0,correct=0,touchable=0,totalPlants=0
  for(const a of [...w.animals,...w.pond,...w.plants.filter((a,i)=>i<18||!(i%6)),...w.web.patches]){
   const kind205=a.dna?'a'+kind(a):w.plants.includes(a)?'plant':'tiny'
   tested++
   if(kind205==='plant')totalPlants++
   visit205(a)
   if(waterView){
    entered++;render(0)
    if(aimed===a){
     correct++
     if(kind205==='plant'&&wildlife205.reachable(a))touchable++
    }else misses.push([kind205,a.id,aimed?.id])
    if(!clearEye(swim.x,swim.y,swim.z))throw Error('blocked landing')
    if(!Number.isFinite(divePitch+diveYaw+swim.x+swim.y+swim.z))throw Error('invalid camera')
    exitDive()
   }else misses.push([kind205,a.id,'obstructed'])
  }
  if(packStation()!==before)throw Error('visit changed the saved ecosystem')
  return {initial,expand,tested,entered,correct,misses,touchable,totalPlants}
 },[initial,expand])
 console.log(JSON.stringify(summary))
 assert.ok(summary.entered>=.9*summary.tested,'no clear landing')
 assert.ok(summary.correct>=.9*summary.entered,'wrong subject')
 assert.ok(summary.touchable>=.8*summary.totalPlants,'plants out of reach')
 }
 assert.deepEqual(err,[]);console.log('Close-up inspection PASS')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
