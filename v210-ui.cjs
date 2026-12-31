// Run with Node and Playwright. Tests use a fresh browser context, never the player's storage.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const url=require('node:url').pathToFileURL(path.resolve(process.argv.includes('--source')?'index.html':'Edenborn.html')).href
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({viewport:{width:1366,height:830}})
  const errors=[]
  p.on('pageerror',e=>{console.error(e);errors.push(e.message)})
  p.setDefaultTimeout(15000)
  const click=s=>p.locator(s).first().click(),ev=fn=>p.evaluate(fn),esc=()=>p.keyboard.press('Escape')
  const cue=async(s,expected='now')=>assert.equal(await p.locator(s).first().getAttribute('data-cue210'),expected,s)
  const shot=async name=>{if(process.env.SHOTS){await p.waitForTimeout(350);await p.screenshot({path:path.join(process.env.SHOTS,name+'.png')})}}
  await p.addInitScript(()=>localStorage.setItem('edenborn.intro209','seen'))
  await p.goto(url)
  await click('#pause')
  await click('[data-group="2"]')
  const old=await ev(()=>$('[data-group="2"] svg').outerHTML)
  await click('#gentle195')
  assert.notEqual(await ev(()=>$('[data-group="2"] svg').outerHTML),old)
  assert.ok(await ev(()=>gentle195&&trayIndex===2&&!$('#tray').hidden))
  await click('#menu')
  assert.equal(await p.locator('#gentle195').count(),1)
  assert.deepEqual(await ev(()=>[...all('dialog button')].map(b=>b.innerText)),['重建…','返回'])
  await shot('settings')
  await esc()
  await ev(()=>{w.study.pins=['climate','water','field','web','study','p0'];save('auto');save('manual')})
  await p.reload()
  await ev(()=>{paused=true;hud()})
  assert.ok(await ev(()=>gentle195&&$('#gentle195').getAttribute('aria-pressed')==='true'))
  await click('#gentle195')
  assert.equal(await ev(()=>$('[data-group="2"] svg').outerHTML),old)
  assert.deepEqual(await ev(()=>{
   const a=[];for(let i=0;i<5;i++){toggleTray(i,true);a.push(...[...all('[data-use]')].map(b=>b.dataset.use))}
   toggleTray(5,true)
   return [new Set(a).size===a.length,a.filter(k=>['web','field','climate','study','water'].includes(k)),[...all('[data-use]')].map(b=>b.dataset.use)]
  }),[true,[],['climate','water','field','web','study','p0']])
  await click('#library');await click('[data-book="3"]');await click('#manualLoad')
  assert.ok(await ev(()=>$('h2').textContent.includes('确认载入')))
  await esc()
  console.log('PASS fear switch, saved preference, distinct categories, legacy pins and save preview')
  const start=async args=>p.evaluate(args=>{
   const q=makeQuestion(...args);q.uid=++w.lab.projectSeq
   w.lab.projects=[q];trackProject(q)
  },args)
  await start([3,1,'a2'])
  await cue('#season')
  await click('#fold-monitor');await cue('#fold-monitor')
  await click('#fold-monitor');await cue('#season')
  await click('#season');await cue('#fillLake')
  await click('#fillLake');await cue('#studyPreset')
  assert.equal(await ev(()=>w.funds),74)
  await esc()
  await start([9,0,'a0'])
  const before=await ev(()=>JSON.stringify(w.ctrl))
  await click('#nextGo')
  assert.ok(await ev(()=>!dlg.open&&$('#season').classList.contains('guided')),'task click must only mark the tool')
  assert.equal(await ev(()=>JSON.stringify(w.ctrl)),before)
  await click('#season')
  await cue('#studyPreset');await cue('#dialsoil >> ..','need')
  await click('#studyPreset');await cue('#actions button')
  assert.equal(await ev(()=>JSON.stringify(w.ctrl)),before)
  await click('#actions button')
  await cue('#pause')
  await ev(()=>{for(let i=0;i<134;i++)step();plants();hud();render(2)})
  await cue('[data-group="0"]');await cue('[data-group="1"]','need')
  await click('[data-group="0"]')
  await cue('[data-use="p0"]')
  assert.equal(await ev(()=>$('[data-use]').dataset.use),'p0')
  await shot('task')
  await click('[data-use="p0"]')
  const spots=await ev(()=>{
   const spots=[]
   for(let x=-2.5;x<2.5;x+=.95)for(let z=-1.5;z<2.6;z+=.91)if(land(x,z)&&plantStress(0,{x,z})<.25){
    const s=new T.Vector3(x,height(x,z),z).project(cam)
    spots.push([(s.x+1)*innerWidth/2,(1-s.y)*innerHeight/2])
   }
   return spots
  })
  assert.ok(spots.length>2)
  assert.ok(await ev(()=>!w.plants.length&&w.funds>=0))
  for(const s of spots.slice(0,5))await p.mouse.click(...s)
  await cue('[data-group="1"]')
  await cue('[data-group="0"]',null)
  await click('#observeDock');await click('[data-group="1"]')
  await cue('[data-use="a0"]')
  await ev(()=>{$('#toast').hidden=true;hud()})
  await shot('rabbit')
  await click('#stopTracking')
  assert.equal(await p.locator('[data-cue210]').count(),0)
  assert.ok(await ev(()=>!w.lab.tracked&&projectCount()===1&&!$('#mode').hidden))
  console.log('PASS water, environment draft, waiting, grass → rabbit, stop tracking')
  await start([6,1,'t1'])
  await click('[data-group="2"]')
  await cue('[data-use="t1"]','need');await cue('[data-use="t2"]','need')
  await click('#observeDock')
  for(const width of [1920,1366,1251,1161,1024,980,900,800,761,760,390,320]){
   await p.setViewportSize({width,height:width>760?800:844})
   await p.waitForFunction(n=>innerWidth===n,width)
   await ev(()=>hud())
   await p.waitForTimeout(200)
   const hit=await ev(()=>{
    const rect=n=>n.getBoundingClientRect(),a=rect($('header .row')),b=rect($('header .row:last-child')),c=rect($('nav'))
    return [a.right<=b.left,(c.top>=b.bottom||a.right<=c.left&&c.right<=b.left),!!$('#gentle195').offsetWidth,
     document.elementFromPoint(a.right-12,(a.top+a.bottom)/2)?.closest('button')?.id]
   })
   assert.deepEqual(hit,[true,true,true,'gentle195'],'header at '+width+' '+hit+' '+JSON.stringify(await ev(()=>[...all('header .row,nav')].map(n=>[n.getBoundingClientRect().left,n.getBoundingClientRect().right]))))
   if(width===390){await cue('#fold-monitor');assert.ok(await ev(()=>$('#nextTask').parentElement===document.body));await shot('mobile')}
   if(width===800||width===1366)await shot('screen'+width)
  }
  const checked=await ev(()=>{
   let n=0
   for(const [i,d] of designs.entries())for(const focus of d[2])for(let tier=0;tier<4;tier++){
    const q=makeQuestion(i,tier,focus)
    q.uid=++w.lab.projectSeq;w.lab.projects=[q];w.lab.tracked=q.uid;w.study.active=q;hud()
    for(const id of q.targets){
     if(trayGroup(id)<0||!!taskCue210.priority(id)!==(quantity(id)<=.035))throw Error('missing '+id+' in '+q.name)
    }
    n++
   }
   return n
  })
  console.log('PASS target mappings for '+checked+' project designs / difficulty combinations')
  await p.setViewportSize({width:1366,height:830})
  await start([9,0,'a0'])
  await cue('[data-group="1"]')
  await ev(()=>{const original=w;fresh(w.papers,w.lab,0);globes=[original,w];init();paused=true;hud()})
  await cue('[data-group="0"]','need')
  await click('#prevBall')
  await cue('[data-group="0"]',null)
  await ev(()=>{
   const q=w.study.active
   q.branchTag=314;q.tier=2
   hud()
  })
  await cue('#storeRoom')
  await cue('[data-group="1"]',null)
  assert.deepEqual(errors,[])
  console.log('PASS cross-globe recomputation and branch-specific task')
  console.log('PASS insect requirements, folded panels, touch width and header 320–1920')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
