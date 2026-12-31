const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const url=require('node:url').pathToFileURL(path.resolve('TapTap-Edenborn/'+(process.env.EDEN_STAGE?'phone-stage':'h5')+'/index.html')).href
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:800,height:360},isMobile:true,hasTouch:true})
 const ev=fn=>p.evaluate(fn),tap=s=>p.locator(s).first().tap()
 const snap=async id=>{await p.waitForTimeout(250);await p.screenshot({path:path.join(__dirname,'ms-'+id+'.png')})}
 const errors=[]
 p.on('pageerror',e=>{errors.push(e);console.error(e.stack)})
 p.setDefaultTimeout(9500)
 await p.addInitScript(()=>localStorage.setItem('edenborn.intro209','seen'))
 await p.goto(url)
 await ev(()=>{fresh([],newLab(),0,true);globes=[w];init();paused=true;hud()
 window.prepare=()=>{w.report={score:83,mode:0,grade:2,draft:'浅水植被与食物链的共生关系',field:0,credit:{cards:false}};w.win=true}
 prepare();journalPanel197(w.report)})
 await tap('[data-send197="0"]')
 await p.waitForSelector('.msNotice:not([hidden])')
 assert.match(await p.locator('.msNotice').innerText(),/投稿成功/)
 await snap('sent')
 await tap('.msNotice button')
 await ev(()=>{w.closed=true;w.streak=3.5;hud()})
 for(const [width,height] of [[568,320],[640,320],[800,360],[844,390],[932,430],[390,844]]){
  await p.setViewportSize({width,height});await snap(width)
  const checks=await ev(()=>{
   const mail=$('#mail198'),trial=$('#fold-task')
   const a=mail.getBoundingClientRect(),z=$('#waterView').getBoundingClientRect()
   const covered=[...document.querySelectorAll('.tapScience button,#waterView')].filter(b=>!b.hidden).filter(b=>{
    const r=b.getBoundingClientRect()
    return !b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
   })
   return [z.top-a.bottom,mail.dataset.remaining,trial.dataset.days,covered.map(n=>n.id)]
  })
  console.log(width,checks)
  assert.ok(checks[0]>0);assert.match(checks[1],/1.0 天/);assert.match(checks[2],/3.5 /);assert.deepEqual(checks[3],[])
 }
 await p.setViewportSize({width:800,height:360})
 await tap('#mail198')
 await ev(()=>{w.closed=false;w.streak=0;const j=inbox198()[0];j.roll=0;w.lab.clock198=j.due-1;advance198();w.lab.clock198=j.due-1;advance198()})
 assert.ok(await p.locator('.msNotice').isHidden())
 await tap('#actions button:last-child')
 await p.waitForSelector('.msNotice:not([hidden])')
 assert.match(await p.locator('.msNotice').innerText(),/论文录用/)
 await snap('accepted')
 await tap('.msNotice button')
 await ev(()=>{prepare();submit197(w.report,1,w.report.draft);hud()})
 await tap('.msNotice button')
 assert.equal(await p.locator('#mail198').getAttribute('data-stage'),'1 篇待办')
 await ev(()=>{hud();hud()})
 assert.ok(await p.locator('.msNotice').isHidden())
 await p.setViewportSize({width:1280,height:720})
 await p.waitForSelector('#task #mail198',{state:'attached'})
 assert.ok(await ev(()=>!edenPhone.active&&!document.querySelector('.msNotice')))
 assert.deepEqual(errors,[])
 console.log('PASS phone submission, experiment, acceptance deferral, multiple jobs, restore')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

