// Replay the actual water cases with live charts and observation enabled.
// Chrome control, desktop observation, mobile observation all use the same
// JS engine. No assumption of bitwise identity between Node and Chrome.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const dir=process.env.EDEN_LOG_DIR||'tests-local-25'
fs.mkdirSync(dir,{recursive:true})
function prepare({mix,watch}){
 let seed=202
 const oldRandom=Math.random
 Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 fresh([],newLab(),0,true);globes=[w];w.lifeMode=1;w.mode=3
 Object.assign(w.ctrl,{seasons:true,heatOn:true,temp:19,swing:7})
 w.env.flux={breath:0,decay:0}
 for(let j=0;j<2;j++)stock(1,waterPoint())
 for(let j=0;j<6;j++){sow(waterPoint(),0);w.plants.at(-1).flora=7}
 for(const k of [5,5,5,5,5,20,20,20,25,25,25,25,21,21,12,13,...(mix==='mixed'?[22,23,24]:[23])])addPatch(k,waterPoint())
 // Restore the browser's own source. The game must isolate rendering
 // from the simulation on its own, including in the open phase.
 if(!Number.isInteger(w.randomState))throw Error('no independent simulation cursor')
 Math.random=oldRandom
 // The standard boot has already initialized the renderer. Avoid a second
 // load-time habitat migration on the newly sown plants.
 paused=true
 if(watch){landscape();resetCam()}
 w.openPower=0;w.assistMode='off';w.closed=true;w.baseline=stats();w.minimum=w.baseline.slice();beginReview()
 duration=()=>241
 start193(false)
 window.replayData={watch,mature:0,pikeBorn:0,series:[],seen:0,views:0}
}
function runTo(day){
 const r=window.replayData
 for(let d=w.day+1;d<=day;d++){
  for(let z=0;z<40;z++){
   const t=step()
   if(t||supportPower()!==0||w.review.audit.used)throw Error('interrupted at '+w.day+' '+t)
  }
  const young=w.web.patches.filter(a=>a.k===23&&a.generation>1)
  if(young.length)r.pikeBorn||=d
  if(young.some(a=>stage214(a)==='成鱼'))r.mature||=d
  if(d%12===0)r.series.push([d,...[5,20,25,23].map(k=>+webMass(k).toFixed(3)),+w.algae.toFixed(2),+w.waste.toFixed(2),+wetOxygen().toFixed(1)])
 }
 if(r.watch){plants();hud();render(0)}
 const target=w.web.patches.find(a=>a.k===23&&a.generation>1)||w.web.patches.find(a=>a.k===23)||w.web.patches.find(a=>a.k===20)
 if(r.watch&&target&&day!==240){
  const state=w.randomState
  visit205(target)
  if(!waterView)throw Error('no lens at day '+day)
  render(0);beginFollow(target)
  for(let n=0;n<72;n++){
   following.yaw+=.023
   followPose(lastFollow+1000/60)
   if(!following||!clearEye(swim.x,swim.y,swim.z))throw Error('follow at day '+day+' frame '+n)
   r.seen++
  }
  if(w.randomState!==state)throw Error('view consumed ecology random draws')
  r.views++
  render(0)
 }
 if(day===240){
  finish193('观察结束')
  const g=w.trial193.groups[0]
  r.events=g.events;r.water=g.rows.map(x=>[x[0],...x.slice(chainBase214,chainBase214+4)])
  r.child=w.web.patches.some(p=>p.k===23&&p.generation>1&&p.b>=.04)
  review193()
 }
 return r
}
async function replay(b,phone,mix,ref){
 const p=await b.newPage({viewport:phone?{width:844,height:390}:{width:1366,height:768},hasTouch:phone,isMobile:phone})
 const label=(!ref?'unobserved':phone?'mobile':'desktop')+'-'+mix
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>localStorage.setItem('edenborn.intro209','seen'))
 const source=phone?'TapTap-Edenborn/h5/index.html':process.env.EDEN_HTML||'index.html'
 await p.goto(require('node:url').pathToFileURL(path.resolve(source)).href,{timeout:60000,waitUntil:'domcontentloaded'})
 try{
  await p.evaluate(prepare,{mix,watch:!!ref})
  let r
  for(const day of [12,24,36,60,96,133,168,204,240]){
   r=await p.evaluate(runTo,day)
   if(!ref)continue
   for(const [i,row]of r.series.entries())assert.deepEqual(row,ref.series[i],label+' day '+day+' actual '+row+' vs '+ref.series[i])
   if(day===24||day===96||day===240)await p.screenshot({path:path.join(dir,label+'-lake-'+day+'.png')})
   await p.evaluate(()=>{if(waterView)exitDive()})
  }
  if(!ref){assert.deepEqual(errors,[]);return r}
  for(const k of ['pikeBorn','mature','child','water','events'])assert.deepEqual(r[k],ref[k],label+' '+k)
  assert(r.views>=2)
  const click=s=>p.locator(s).first()[phone?'tap':'click']({timeout:5200})
  if(phone)await click('#trace193 .traceTabs button:text-is("时间线")')
  const turn=r.events.find(e=>e[1]==='turn23')
  assert(turn,label+' no record of pike spawning')
  await click('#trace193 [data-n193="'+turn[0]+'"][data-k193="'+turn[3]+'"]')
  const pos=await p.evaluate(()=>[+$('#metric193').value,Math.round(40*Number($('#values193').textContent.match(/^第 ([.\d]+) 天/)[1]))])
  assert.deepEqual(pos,[turn[3],turn[0]])
  assert.deepEqual(errors,[])
  console.log('PASS',label,'birth / maturity / day 240 / followed frames / event day',r.pikeBorn,r.mature,r.child,r.seen,turn[0]/40)
  return r
 }finally{await p.close()}
}
;(async()=>{
 const b=await chromium.launch({channel:process.env.EDEN_BROWSER||'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  for(const mix of ['base','mixed']){
   const ref=await replay(b,false,mix),first=await replay(b,false,mix,ref),second=await replay(b,true,mix,ref)
   for(const key of ['water','events'])assert.deepEqual(first[key],second[key],mix+' '+key)
   console.log('PASS aligned',first.water.length,'trace rows and',first.events.length,'flagged events')
  }
 }finally{await b.close()}
})().catch(e=>{console.error(String(e.stack).slice(0,950));process.exitCode=1})
