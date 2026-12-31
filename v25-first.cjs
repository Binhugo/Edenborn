// The opening story, returning from the handbook and a fresh formal save.
// All visits use disposable offline browser profiles.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
async function journey(b,width,height,phone,reduced){
 const p=await b.newPage({viewport:{width,height},isMobile:phone,hasTouch:phone,reducedMotion:reduced?'reduce':'no-preference'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(8500)
 await p.route(/^https?:/,r=>r.abort())
 const click=async s=>p.locator(s).first()[phone?'tap':'click']()
 const state=()=>p.evaluate(()=>[w.day,w.funds,w.lab.projects.length,!!w.study.active,w.lab.rep,!!w.lab.training209])
 const initial=[0,80,0,false,0,false]
 const pathName=phone?'TapTap-Edenborn/h5/index.html':process.env.EDEN_HTML||'Edenborn.html'
 try{
  await p.goto(require('node:url').pathToFileURL(path.resolve(pathName)).href,{timeout:60000,waitUntil:'domcontentloaded'})
  await p.waitForSelector('#pause209')
  if(!reduced)await click('#pause209')
  await click('#prologue209 #gentle195')
  assert(await p.evaluate(()=>gentle195))
  for(let i=0;i<6;i++){
   await p.waitForSelector('#prologue209[data-reel="'+i+'"]')
   assert.deepEqual(await state(),initial)
   if(phone)await click('.pf-next')
   else await p.keyboard.press('ArrowRight')
  }
  await p.waitForSelector('[data-path25="full"]')
  assert.equal(await p.locator('#prologue209').count(),0)
  assert.deepEqual(await state(),initial)
  assert(await p.evaluate(()=>gentle195&&$('#gentle195').getAttribute('aria-pressed')==='true'))
  const btn=name=>click('#actions button:text-is("'+name+'")')
  await btn('自由选课')
  assert.equal(await p.locator('[data-lesson25]').count(),9)
  await click('[data-lesson25="0"]')
  await p.waitForSelector('#acSwipe25:visible')
  if(reduced)assert.equal(await p.evaluate(()=>getComputedStyle($('#acSwipe25'),'::after').animationName),'none')
  if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,'gesture'+width+'.png')})
  await click('#acMenu')
  await btn('退出教学')
  await p.waitForFunction(()=>!academy.active)
  await click('#library')
  await p.waitForSelector('#replay209')
  const snapshot=await p.evaluate(()=>packStation())
  await click('#replay209')
  await click('#skip209')
  await p.waitForSelector('#replay209')
  assert.equal(await p.evaluate(()=>packStation()),snapshot)
  assert.equal(await p.locator('[data-path25]').count(),0)
  await click('[data-lesson25="6"]')
  await click('[data-journal25="1"]')
  await btn('确认模拟投稿')
  await btn('自由选课')
  assert.equal(await p.evaluate(()=>packStation()),snapshot)
  assert(await p.locator('[data-lesson25="6"]').innerText().then(x=>x.includes('✓')))
  await p.reload({waitUntil:'domcontentloaded',timeout:60000})
  assert(await p.evaluate(()=>!academy.active&&!prologue209.active&&!w.lab.projects.length&&!w.lab.inbox198?.length))
  await click('#library')
  assert(await p.locator('[data-lesson25="6"]').innerText().then(x=>x.includes('✓')))
  assert.deepEqual(errors,[])
  console.log('PASS',width,height,phone?'touch':'mouse',reduced?'reduced motion':'standard motion')
 }finally{await p.close()}
}
;(async()=>{
 const b=await chromium.launch({channel:process.env.EDEN_BROWSER||'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  for(const args of [[1366,768,false,false],[844,390,true,false],[568,320,true,true]])await journey(b,...args)
 }finally{await b.close()}
})().catch(e=>{console.error(String(e.stack).slice(0,850));process.exitCode=1})
