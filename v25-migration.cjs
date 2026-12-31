// npm i -D playwright; pass a standalone V2.0.15 HTML or its directory.
// All storage, including simulated TapTap achievements, belongs to disposable contexts.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const file=s=>require('node:url').pathToFileURL(path.resolve(s)).href
const legacy=process.argv[2]||'tests-local-25/base/Edenborn.html'
async function capture(b){
 const url=file(fs.statSync(legacy).isDirectory()?path.join(legacy,'Edenborn.html'):legacy)
  const p=await b.newPage({viewport:{width:1366,height:800}})
  p.setDefaultTimeout(20000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  const click=s=>p.locator(s).first().click(),ev=fn=>p.evaluate(fn),key=k=>p.keyboard.press(k)
  const snap=async name=>{if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,name+'.png')})}
  const expectStep=async n=>p.waitForFunction(n=>document.querySelector('#nextGo.train209 small')?.textContent.includes('　'+n+' / '),n)
  await p.goto(url)
  await click('#pause209')
  await click('#prologue209 #gentle195')
  assert.ok(await ev(()=>gentle195))
  for(let i=0;i<6;i++){
   if(i)await key('ArrowRight')
   assert.equal(await ev(()=>+$('#prologue209').dataset.reel),i)
   assert.deepEqual(await ev(()=>[w.day,paused]),[0,false])
  }
  await key('ArrowRight')
  await p.waitForSelector('#brief209')
  await snap('letter')
  assert.deepEqual(await ev(()=>[w.funds,projectCount(),w.day]),[80,0,0])
  await click('#begin209')
  assert.equal(await p.locator('header #gentle195').getAttribute('aria-pressed'),'true')
  await click('#pause')
 const prep=await ev(()=>packStation())
  await expectStep(1)
  await p.mouse.move(614,406);await p.mouse.wheel(0,-60)
  await expectStep(2)
  await click('#nextGo')
  assert.deepEqual(await ev(()=>[w.funds,$('#fillLake').classList.contains('guided'),hasLake()?true:false]),[80,true,false])
  await click('#fillLake')
  assert.equal(await ev(()=>w.funds),74)
  const old=await ev(()=>JSON.stringify(w.ctrl))
  await click('#studyPreset')
  assert.equal(await ev(()=>JSON.stringify(w.ctrl)),old)
  await click('#actions button')
  await expectStep(4)
  // Only accelerate waiting. All placements use the visible tools and raycast.
  const places=await ev(()=>{
   for(let i=0;i<134;i++)step()
   plants();hud();render(2)
   const spots=[]
   for(let x=-2.5;x<2.5;x+=.95)for(let z=-1.5;z<2.6;z+=.91)if(land(x,z)&&plantStress(0,{x,z})<.25){
    const s=new T.Vector3(x,height(x,z),z).project(cam)
    spots.push([(s.x+1)*innerWidth/2,(1-s.y)*innerHeight/2])
   }
   return spots
  })
  await expectStep(5)
  await click('#nextGo');await click('[data-use="p0"]')
  for(const s of places.slice(0,7))await p.mouse.click(...s)
  await expectStep(6)
  await click('#nextGo');await click('#foodWeb');await key('Escape')
  await expectStep(7)
  await click('#nextGo');await click('[data-use="a0"]')
  await p.mouse.click(...places[1]);await p.mouse.click(...places[3])
  await expectStep(8)
  await click('#nextGo');await click('#forecast');await p.waitForSelector('#forecastResult')
  await key('Escape');await expectStep(9)
  assert.equal(await ev(()=>w.closed),false)
  await click('#nextGo');await click('#seal')
  await expectStep(10)
  const saved=await ev(()=>{const s=packStation();validateStation(JSON.parse(s));return s})
  await ev(()=>{
   paused=true;let result
   for(let i=0;i<325&&!result;i++){result=step();advance198()}
   hud()
   if(result!=='win')throw Error(w.trial193.reason||'experiment did not finish')
   research()
  })
  await expectStep(11)
  assert.match(await p.locator('.memo209').innerText(),/最低草量/)
  await click('#actions button');await click('[data-send197]:enabled')
  await expectStep(12)
  assert.deepEqual(await ev(()=>[w.lab.training209.result.days,w.lab.inbox198[0].state,projectCount()]),[8,'初审',0])
 const review=await ev(()=>packStation())
 const paired=await ev(()=>{
  if(dlg.open)dlg.close()
  fresh([],newLab(),0,true);globes=[w];init();paused=true;w.lifeMode=2;w.mode=3
  const q=makeQuestion(10,2,'a1');q.uid=++w.lab.projectSeq;q.confirmed=true
  w.lab.projects.push(q);w.lab.tracked=q.uid;w.study.active=q
  w.ctrl.seasons=false;w.openPower=0;w.assistMode='off'
  changeSeal()
  for(let i=0;i<170;i++)if(step())throw Error('early at '+i)
  const first=w
  fresh(w.papers,w.lab,0,true);globes.push(w);init();paused=true
  if(!first.study.twin)throw Error('missing twin')
  jumpGlobe(0);init();paused=true
  const s=packStation();validateStation(JSON.parse(s));return s
 })
 assert.deepEqual(errors,[])
 await p.close()
 return {prep,sealed:saved,review,paired}
}
async function migrate(b,phone,[label,raw]){
 const p=await b.newPage({viewport:phone?{width:844,height:390}:{width:1366,height:800},isMobile:phone,hasTouch:phone})
 const errors=[]
 p.setDefaultTimeout(7500)
 p.on('pageerror',e=>errors.push(e.message))
 try{
  await p.addInitScript(raw=>{
   if(!sessionStorage.seeded){
    localStorage.setItem('habitat.10.auto',raw)
    localStorage.setItem('habitat.10.manual',raw)
    sessionStorage.seeded='1'
   }
   localStorage.setItem('eb.tap.sync','yes')
   window.syncCalls=[]
   window.tap={getLeaderboardManager(){return {submitScores(){syncCalls.push('ranking')}}},createAchievementManager(){return {unlockAchievement(){syncCalls.push('achievement')}}}}
  },raw)
  const clk=async s=>{await p.locator(s).first()[phone?'tap':'click']();await p.waitForTimeout(90)}
  await p.goto(file(phone?'TapTap-Edenborn/h5/index.html':process.env.EDEN_HTML||'index.html'),{timeout:60000,waitUntil:'domcontentloaded'})
  const state=await p.evaluate(()=>{
   paused=true;rate=3;hud()
   if(dlg.open||guide209.cinematic)throw Error('old save redirected to a welcome flow')
   window.before25=packStation()
   validateStation(JSON.parse(before25))
   const s=JSON.parse(localStorage.getItem('habitat.10.manual'))
   const before=s.items[s.active]
   if(w.closed!==before.closed||w.lab.tracked!==s.lab.tracked||w.funds!==before.funds||w.lab.projects.length!==s.lab.projects.length||globes.length!==s.items.length)throw Error('lost research data')
   guide209.open()
   return [w.closed,!!w.study.active,w.lab.inbox198?.[0]?.state,!!w.study.twin,globes.length]
  })
  if(label==='prep')assert(state[1])
  if(label==='sealed')assert(state[0])
  if(label==='review')assert.equal(state[2],'初审')
  if(label==='paired')assert.deepEqual(state.slice(3),[true,2])
  await clk('[data-lesson25="6"]')
  await p.evaluate(()=>{
   if(!academy.active||w.closed||w.study.active||w.lab.projects.length||w.lab.inbox198?.length)throw Error('unisolated training')
   syncCalls.length=0
   w.lab.rep=9999
   if(save('auto')||save('manual')||loadSave('auto'))throw Error('writing practice state')
   if(typeof edenTap!=='undefined')edenTap.saved()
   window.dispatchEvent(new Event('pagehide'))
  })
  await clk('[data-journal25="1"]')
  await clk('#actions button:text-is("确认模拟投稿")')
  assert.deepEqual(await p.evaluate(()=>[syncCalls,localStorage.getItem('habitat.10.auto')===before25]),[[],true])
  await clk('#actions button:text-is("回到正式球站")')
  const diff=await p.evaluate(raw=>{
   if(rate!==3||!paused||academy.active||localStorage.getItem('habitat.10.manual')!==raw)throw Error('lost prior controls or save')
   const now=packStation()
   if(now===before25)return []
   const cmp=(a,b,k='')=>{
    if(JSON.stringify(a)===JSON.stringify(b))return []
    if(!a||!b||typeof a!=='object'||typeof b!=='object')return [k]
    return [...new Set([...Object.keys(a),...Object.keys(b)])].flatMap(x=>cmp(a[x],b[x],k+'.'+x)).slice(0,8)
   }
   return cmp(JSON.parse(before25),JSON.parse(now))
  },raw)
  assert.deepEqual(diff,[])
  await p.evaluate(()=>guide209.open())
  await clk('[data-lesson25="4"]')
  await p.reload({waitUntil:'domcontentloaded',timeout:60000})
  const reloaded=await p.evaluate(()=>{
   paused=true;validateStation(JSON.parse(packStation()))
   if(academy.active||w.name.includes('教学球')||w.lab.rep>=9999)throw Error('practice leaked on reload')
   const check=[w.closed,!!w.study.active,w.lab.inbox198?.[0]?.state,!!w.study.twin,globes.length]
   if(w.closed){
    const day=w.day
    if(step()||w.day<=day||w.study.twin&&w.study.twin.day!==w.day)throw Error('could not advance old study')
   }
   return check
  })
  assert.deepEqual(state,reloaded)
  assert.deepEqual(errors,[])
  console.log('PASS',phone?'mobile':'PC',label,'preserved on exit and reload')
 }finally{await p.close()}
}
;(async()=>{
 const b=await chromium.launch({channel:process.env.EDEN_BROWSER||'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const snapshots=await capture(b)
  for(const item of Object.entries(snapshots))await Promise.all([false,true].map(phone=>migrate(b,phone,item)))
 }finally{await b.close()}
})().catch(e=>{console.error(String(e.stack).slice(0,1100));process.exitCode=1})

