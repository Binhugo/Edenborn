const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1366,height:830}})
 const err=[];p.on('console',m=>{if(m.type()==='error')err.push(m.text())});p.on('pageerror',e=>{err.push(e.message);console.log(e.message)})
 p.setDefaultTimeout(15000)
 const ev=f=>p.evaluate(f),click=s=>p.click(s)
 await p.goto(require('url').pathToFileURL(require('path').resolve('Edenborn.html')).href)
 await click('#pause')
 p.setDefaultTimeout(10000)

 await ev(()=>{
 let seed=67;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 fresh([],newLab(),0,true);globes=[w];init();paused=true
 for(let i=0;i<24;i++)step()
 const a=addPatch(14,{x:-1.55,z:1.2});a.dir20=0
 for(let i=0;i<18;i++){sow(point(),0);w.plants.at(-1).flora=10}
 plants(true);hud();render(0);startDive(0,0)
 if(!waterView)throw Error('robot not deployed')
 window.centerOn=(a,kind)=>{
 const x=a.x,z=a.z
 let y=robotFloor(x,z)+(kind==='tree'?.35:.13)
 if(kind==='patch'){const pose=patchPose(a,0);y=pose.y+.062}
 for(let i=0;i<35;i++){
  const angle=2.25+i*.57,d=kind==='tree'?.86:i<17?1.07:.61
  const u=x-d*Math.sin(angle),v=z-d*Math.cos(angle)
  if(!land(u,v))continue
  const h=robotFloor(u,v)+eyeHeight
  if(!clearEye(u,h,v))continue
  swim.set(u,h,v);afloat=dived=false
  diveYaw=angle;divePitch=Math.atan2(y-h,d)
  manualTarget=null;lastScan=-Infinity;previous204=null
  render(0)
  if(aimed===a&&!finder204.hidden)return true
 }
 return false
 }
 if(!centerOn(a,'patch'))throw Error('Unable to target squirrel')
 })
 await p.waitForFunction(()=>getComputedStyle(document.getElementById('waterView')).backgroundColor==='rgb(20, 89, 85)')
 await p.screenshot({path:'v204-observe.png'})
 assert.match(await p.innerText('#finder204'),/松鼠/)
 await p.keyboard.press('f')
 assert.ok(await ev(()=>following?.a.k===14))
 await ev(()=>{render(0);setScenic(true);render(0);if(!finder204.hidden)throw Error('scenic');setScenic(false);render(0)})
 await p.keyboard.press('f')
 assert.ok(await ev(()=>!following))
 await ev(()=>{if(!w.plants.some(a=>a.k&&centerOn(a,'tree')))throw Error('Missing plant')})
 assert.match(await p.innerText('#finder204'),/光照/)
 await p.mouse.click(683,415)
 await p.waitForSelector('dialog[open]')
 await ev(()=>{dlg.close();zoomBy(1.25);$('#home').click()
 if(!waterView||subCam.fov!==72||divePitch!==0)throw Error('recenter')
 exitDive();if(!finder204.hidden)throw Error('overlay')
 for(const k of ['leaf','water','step']){fxLast204=-Infinity;dropAudio204(k)
 const buf=buffers204.get(k).getChannelData(0)
 if(!buf.every(n=>Number.isFinite(n)&&Math.abs(n)<1)||!buf.some(n=>Math.abs(n)>.01))throw Error('audio '+k)
 }
 fxLast204=-Infinity;fxAmount204=0;dropAudio204('water');if(fxLast204!==-Infinity)throw Error('mute')
 })
 assert.deepEqual(err,[]);console.log('Observation, controls & placement sounds PASS')
 }finally{await b.close()}
})()
