// Exercise actual JSON downloads and file chooser confirmations in disposable
// browser contexts. The fixture simulates a loss at a known observation tick.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const file=p=>require('node:url').pathToFileURL(path.resolve(p)).href
const errors=[]
async function profile(b,phone){
 const p=await b.newPage({viewport:phone?{width:844,height:390}:{width:1366,height:768},isMobile:phone,hasTouch:phone,acceptDownloads:true})
 p.setDefaultTimeout(6400)
 await p.route(/^https?:/,r=>r.abort())
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(phone=>{
  localStorage.setItem('edenborn.intro209','seen')
  localStorage.setItem('habitat.quality',phone?'fast':'high')
 },phone)
 await p.goto(file(phone?'TapTap-Edenborn/h5/index.html':process.env.EDEN_HTML||'Edenborn.html'),{waitUntil:'domcontentloaded',timeout:60000})
 await p.evaluate(()=>{paused=true;hud()})
 const click=s=>p.locator(s).first()[phone?'tap':'click']()
 const act=t=>click('#actions button:text-is("'+t+'")')
 const saves=async()=>{
  await click('#library')
  await click('[data-book="3"]')
  await p.waitForSelector('#downloadSave')
 }
 async function download(){
  await saves()
  const [d]=await Promise.all([p.waitForEvent('download'),click('#downloadSave')])
  const chunks=[]
  for await(const c of await d.createReadStream())chunks.push(c)
  const buf=Buffer.concat(chunks),obj=JSON.parse(buf)
  assert.equal(obj.format,'biosphere-1')
  assert(!buf.includes('edenborn.school.v21'))
  assert(!buf.includes('教学球 · '))
  await act('返回')
  return buf
 }
 async function stage(buf){
  const [box]=await Promise.all([p.waitForEvent('filechooser'),click('#uploadSave')])
  await box.setFiles({name:'exchange.json',mimeType:'application/json',buffer:buf})
 }
 async function load(buf){
  await saves()
  const before=await p.evaluate(()=>packStation())
  await stage(buf.subarray(0,200))
  await p.waitForSelector('#importStatus:has-text("当前进度未改变")')
  assert.equal(await p.evaluate(v=>packStation()===v,before),true)
  await stage(buf)
  await p.waitForSelector('dialog[open] h2:has-text("确认载入")')
  assert.equal(await p.evaluate(v=>packStation()===v,before),true)
  await act('确认载入')
  assert.equal(await p.evaluate(v=>localStorage.getItem('habitat.10.backup')===v,before),true)
 }
 return {p,click,act,download,load,saves}
}
function experiment(){
 let seed=142
 Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 fresh([],newLab(),0,true);globes=[w];init();paused=true;w.lifeMode=2;w.mode=3
 w.name='紫杉湖 · Ⅰ'
 const q=makeQuestion(10,2,'a1')
 q.uid=++w.lab.projectSeq;q.confirmed=true;w.lab.projects.push(q);w.lab.tracked=q.uid;w.study.active=q
 w.ctrl.seasons=false;w.openPower=0;w.assistMode='off';changeSeal()
 for(let i=0;i<479;i++)if(step())throw Error('premature stop')
 w.animals=w.animals.filter(a=>rootType(a)!==1)
 if(w.study.run.steps!==479)throw Error('fixture not ready')
 paused=true;acc=0;hud()
}
;(async()=>{
 const b=await chromium.launch({channel:process.env.EDEN_BROWSER||'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const pc=await profile(b,false),touch=await profile(b,true)
  await pc.p.evaluate(experiment)
  // The real frame loop, not the fixture, must catch the loss on the next tick.
  await pc.click('[data-rate="8"]')
  await pc.p.waitForSelector('.choice25')
  assert.deepEqual(await pc.p.evaluate(()=>[rate,w.day,w.wait25.tick,w.study.twin.day]),[8,12,480,12])
  await pc.p.reload({waitUntil:'domcontentloaded',timeout:60000})
  await pc.p.waitForSelector('.choice25')
  assert.deepEqual(await pc.p.evaluate(()=>[w.day,w.wait25.phase,w.study.twin.day]),[12,'choose',12])
  await pc.act('返回')
  const raw=await pc.download()
  await touch.click('#library')
  await touch.click('[data-lesson25="6"]')
  await touch.click('[data-journal25="0"]')
  await touch.act('确认模拟投稿')
  await touch.act('回到正式球站')
  await touch.p.evaluate(()=>{paused=true;hud()})
  const progress=await touch.p.evaluate(()=>localStorage.getItem('edenborn.school.v21'))
  assert(JSON.parse(progress).done.includes(6))
  await touch.load(raw)
  await touch.p.waitForSelector('.choice25')
  assert.equal(await touch.p.evaluate(()=>quality),'fast')
  assert.deepEqual(await touch.p.evaluate(()=>[w.name,w.streak,w.study.twin.day,w.wait25.tick,w.wait25.phase,localStorage.getItem('edenborn.school.v21')]),['紫杉湖 · Ⅰ',12,12,480,'choose',progress])
  await touch.act('观察至第 20 天')
  await touch.p.evaluate(()=>{
   paused=true
   while(w.streak<15)if(step())throw Error('lost observation')
   hud();save('auto')
  })
  const resumed=await touch.download()
  await pc.load(resumed)
  assert.equal(await pc.p.evaluate(()=>quality),'high')
  const checks=await pc.p.evaluate(()=>{
   paused=true
   const r=[w.streak,w.study.twin.day,w.wait25.tick,w.wait25.phase,localStorage.getItem('edenborn.school.v21')]
   for(let i=0;i<220;i++){
    const res=step()
    if(res==='observed'){
     syncProjects();hud();validateStation(JSON.parse(packStation()))
     return [...r,w.day,w.trial193.missed25.tick,w.trial193.status,w.papers.length,w.lab.rep]
    }
    if(res)throw Error('unexpected '+res)
   }
  })
  assert.deepEqual(checks,[15,15,480,'observe',null,20,480,'观察结束',0,0])
  await pc.saves()
  await pc.click('#restoreImport')
  await pc.act('确认载入')
  await pc.p.waitForSelector('.choice25')
  assert.deepEqual(await pc.p.evaluate(()=>[w.wait25.tick,w.wait25.phase,w.day,w.study.twin.day]),[480,'choose',12,12])
  assert.deepEqual(errors,[])
  console.log('PASS PC → H5 → PC. 8x pause, reload, per-device quality, paired day 12 decision, day 15 observation, day 20 review, malformed file, import backup, local lesson history.')
 }finally{await b.close()}
})().catch(e=>{console.error(String(e.stack).slice(0,920));process.exitCode=1})
