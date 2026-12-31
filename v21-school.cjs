// Play through real UI controls. Browser localStorage belongs to a temporary profile.
const {chromium}=require('playwright'),path=require('node:path'),url=require('node:url'),assert=require('node:assert/strict')
const out=process.env.EDEN_LOG_DIR||'tests-local-25'
const problems=[]
async function play(b,phone,width,height,deviceScaleFactor=1){
 const p=await b.newPage({viewport:{width,height},deviceScaleFactor,isMobile:phone,hasTouch:phone})
 const id=phone?'m'+width:'pc'
 const snap=async s=>p.screenshot({path:path.join(out,id+s+'.png')})
 p.on('pageerror',e=>{problems.push(id+e.message);console.log(id,e.stack?.slice(0,450))})
 p.setDefaultTimeout(4300)
 let checking=false
 const click=async s=>{
  const button=p.locator(s).first()
  if(checking&&!s.includes('data-lesson')){
   await p.waitForFunction(el=>{
    const m=document.querySelector('[data-learn25]')
    return m&&(m===el||m.contains(el)||el.contains(m))
   },await button.elementHandle(),{timeout:1200}).catch(()=>{})
   const guide=await button.evaluate(el=>{
    const m=document.querySelector('[data-learn25]')
    const visual=m&&(m===el||m.contains(el)||el.contains(m))
    return visual?'ok':[m?.outerHTML.slice(0,95),$('#acHint b')?.textContent,$('#acSheet25')?.dataset.word,dlg.open?$('dialog h2')?.textContent:'',document.body.className]
   })
   if(guide!=='ok'){console.log(id,'MISDIRECT',s,guide);problems.push(id+' missing cue '+s)}
  }
  await button[phone?'tap':'click']()
  await p.waitForTimeout(105)
 }
 const act=name=>click('#actions button:text-is("'+name+'")')
 const back=()=>act('返回')
 const panel=async which=>{if(await p.locator('#'+which).isHidden())await click('#fold-'+which)}
 const loc=()=>p.evaluate(()=>{const m=document.querySelector('[data-learn25]');return [m?.id||m?.outerHTML.slice(0,85),document.querySelector('#acHint')?.innerText,dlg.open?$('h2').innerText:'',tool,w.closed,$('#toast').textContent,document.body.className]})
 const at=async()=>{
  const xy=await p.evaluate(()=>{
   const mark=$('#acSpot25')
   if(mark&&!mark.hidden){
    const {x,y,width,height}=mark.getBoundingClientRect()
    const px=Math.round(x+width/2),py=Math.round(y+height/2)
    if(document.elementFromPoint(px,py)!==view)throw Error('covered ground guide')
    return [px,py]
   }
   if($('#acHint span'))throw Error('missing ground guide · '+$('#acHint').innerText)
   const id=currentSpecies(),r=new T.Raycaster()
   for(const f of [.48,.55,.6,.44,.63,.4,.5,.66])for(const y of [.55,.51,.6,.47,.64,.44,.4,.58,.66]){
    const u=Math.round(innerWidth*f),v=Math.round(innerHeight*y)
    if(document.elementFromPoint(u,v)!==view)continue
    r.setFromCamera({x:u/innerWidth*2-1,y:1-v/innerHeight*2},cam)
    const h=r.intersectObjects(hasLake()?[ground,lake]:[ground])[0],q=h?.point
    if(q&&q.x*q.x+q.z*q.z<16&&h.object===ground&&(!id||!placementIssue(id,q)))return [u,v]
   }
  })
  assert(xy,'no land')
  if(phone)await p.touchscreen.tap(...xy);else await p.mouse.click(...xy)
  await p.waitForTimeout(200)
 }
 const drag=async()=>{
  const x=width*.5,y=height*.59
  if(phone){
   const c=await p.context().newCDPSession(p)
   for(let i=0;i<=8;i++)await c.send('Input.dispatchTouchEvent',{type:!i?'touchStart':i===8?'touchEnd':'touchMove',touchPoints:i===8?[]:[{x:x+8*i,y,id:1}]})
   await c.detach()
  }else{await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+55,y,{steps:6});await p.mouse.up()}
  await p.waitForTimeout(140)
 }
 const put=async(id,g)=>{await click('[data-group="'+g+'"]');await click('[data-use="'+id+'"]');await at()}
 const finish=async n=>{
  await p.waitForSelector('dialog[open] h2:has-text("练习完成")',{timeout:n===4?60000:3000})
  assert(await p.evaluate(()=>academy.active))
  if(n<4)await act('下一课');else await act('自由选课')
 }
 const lesson=async i=>{checking=true;if(i>=5)await click('[data-lesson25="'+i+'"]')
  if(i===0){
   await p.waitForSelector('#acSwipe25:visible')
   assert(await p.evaluate(()=>document.elementFromPoint(innerWidth/2,innerHeight*.55)===view))
   await drag();await p.waitForSelector('#acSwipe25',{state:'hidden'})
   await click('#waterView');await at()
   assert(await p.evaluate(()=>waterView))
   if(!phone)await p.keyboard.press('Escape')
   if(await p.evaluate(()=>waterView))await click('#waterView')
  }
  if(i===1){await click('#season');await click('#fillLake');await click('#preset');await act('应用设置')}
  if(i===2){
   checking=false;await click('#waterView');checking=true
   await p.waitForSelector('#acHint:has-text("取消落脚点")')
   await click('#waterView')
   await p.waitForSelector('[data-group="0"][data-learn25]')
   checking=false;await click('[data-group="1"]');checking=true
   await click('#trayX')
   checking=false;await click('#season');checking=true
   await back()
   await put('p0',0);await put('p1',0)
  }
  if(i===3){await click('#foodWeb');await click('[data-web="4"]');await back();await put('a0',1);await put('t4',2)}
  if(i===4||i===5){
   await panel('task')
   if(i===4){
    await p.waitForSelector('#assist[data-learn25]')
    if(phone)await p.waitForSelector('#task .acPanel25:has-text("逐步撤除")')
    checking=false;await click('#seal');checking=true
    await p.waitForSelector('#assist[data-learn25]')
    assert.equal(await p.evaluate(()=>w.closed),false)
    await p.locator('#mode').selectOption('0')
    await p.waitForSelector('#mode[data-learn25]')
    await p.locator('#mode').selectOption('3')
    await p.locator('#assist').selectOption('fade')
    await p.waitForSelector('#forecast[data-learn25]')
    checking=false;await click('#seal');checking=true
    assert.equal(await p.evaluate(()=>w.closed),false)
   }
   await click('#forecast')
   await p.waitForSelector('#forecastResult',{timeout:10000})
   if(i===4){await back();await panel('task');await click('#seal')
    if(phone&&await p.locator('#task').isVisible())await click('#fold-task')
    await click('[data-rate="8"]')
   }else{await act('预演曲线');await click('#seek193');await back()}
  }
  if(i===6){checking=false;await back();checking=true;await click('#acResume25');await click('[data-journal25="1"]');await act('确认模拟投稿')}
  if(i===7){await panel('monitor');await click('#evo');await click('[data-tree="p"]');await click('#liveTree');await back()}
  if(i===8){await put('ridge',3);await click('#studio');await act('测量地点');await at();await back()}
  checking=false;await finish(i)
  console.log(id,'pass',i+1)
 }
 try{
  await p.goto(url.pathToFileURL(path.resolve(phone?'TapTap-Edenborn/h5/index.html':process.env.EDEN_HTML||'index.html')).href,{timeout:60000,waitUntil:'domcontentloaded'})
  await click('#skip209')
  await p.waitForSelector('[data-path25="full"]')
  await p.evaluate(()=>{
   paused=true;window.original25=packStation()
   window.labels25=$('#mode').textContent
   window.fold25=localStorage.getItem(sideKey205('quickBar'))
  })
  await click('[data-path25="full"]')
  assert(await p.evaluate(()=>$('#mode').textContent.includes('练习')&&w.succ.phase===community().phase))
  if(!phone){
   await click('#fold-quickBar')
   assert(await p.evaluate(()=>localStorage.getItem(sideKey205('quickBar'))===fold25))
   await click('#fold-quickBar')
  }
  for(let i=0;i<9;i++){
   try{await lesson(i)}
   catch(e){
    problems.push(id+' #'+i+' '+e.message.slice(0,215))
    console.log(id,'fail',i,e.message.slice(0,290),await loc())
    await snap('fail'+i)
    await p.evaluate(i=>{if(dlg.open)dlg.close();if(waterView||pendingDive)exitDive();if(academy.active){academy.menu();Array.from(all('#actions button')).find(el=>el.textContent==='自由选课').click()}else guide209.open();if(i<4)document.querySelector('[data-lesson25="'+(i+1)+'"]').click()},i)
   }
  }
  const diff=await p.evaluate(()=>{
   if($('#mode').textContent!==labels25)throw Error('practice label in real experiment menu')
   // Exercise the very first ordinary autosave too. It must not insert a
   // blank discovery array into a pristine H5 station.
   save('auto')
   let a=JSON.parse(original25),b=JSON.parse(packStation())
   function compare(a,b,k=''){
    if(JSON.stringify(a)===JSON.stringify(b))return []
    if(!a||!b||typeof a!=='object'||typeof b!=='object')return [k+' '+a+' -> '+b]
    return [...new Set([...Object.keys(a),...Object.keys(b)])].flatMap(x=>compare(a[x],b[x],k+'.'+x)).slice(0,10)
   }
   return compare(a,b)
  })
  assert.deepEqual(diff,[])
  await click('[data-lesson25="0"]')
  await click('#acMenu')
  await act('自由选课')
  await click('[data-lesson25="0"]')
  await p.waitForSelector('#acHint:has-text("转动")')
  await click('#acMenu')
  await act('自由选课')
  await click('[data-help25="short"]')
  await click('[data-lesson25="2"]')
  assert.equal(await p.locator('[data-learn25]').count(),0)
  await click('#acHint')
  assert.equal(await p.locator('[data-learn25]').count(),1)
  await put('p0',0)
  assert(await p.evaluate(()=>!save('auto')&&localStorage.getItem('habitat.10.auto')===original25))
  await p.reload({timeout:60000,waitUntil:'domcontentloaded'})
  assert(await p.evaluate(()=>!academy.active&&!w.name.includes('教学球')&&!w.lab.projects.length))
  await p.evaluate(()=>{localStorage.clear();window.onpagehide=null})
  await p.reload({timeout:60000,waitUntil:'domcontentloaded'})
  await click('#skip209')
  await click('[data-path25="short"]')
  await p.waitForSelector('#acHint:has-text("转动")')
  assert(await p.locator('#acSwipe25').isHidden())
  assert.equal(await p.locator('[data-learn25]').count(),0)
  await click('#acHint')
  await p.waitForSelector('#view[data-learn25]')
  await drag()
  assert.equal(await p.locator('[data-learn25]').count(),0)
  await click('#acMenu')
  await act('改为详细')
  await p.waitForSelector('#waterView[data-learn25]')
  await click('#acMenu')
  await act('退出教学')
  assert(await p.evaluate(()=>!academy.active&&!w.lab.projects.length&&!w.study.active))
  await p.evaluate(()=>{localStorage.clear();window.onpagehide=null})
  await p.reload({timeout:60000,waitUntil:'domcontentloaded'})
  await click('#skip209')
  await click('[data-path25="skip"]')
  assert(await p.evaluate(()=>!dlg.open&&!academy.active&&!w.lab.projects.length&&!w.study.active))
  console.log(id,'isolation + abbreviated + reload + skip passed')
 }catch(e){problems.push(id+' '+e.message.slice(0,320));console.error(id,e.message.slice(0,405));await snap('exception')}
 finally{await p.close()}
}
;(async()=>{
 require('fs').mkdirSync(out,{recursive:true})
 const b=await chromium.launch({channel:process.env.EDEN_BROWSER||'chrome',args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling']})
 try{
  if(process.argv.includes('extra')){
   for(const v of [[true,568,320,2],[true,852,393,3],[true,915,412,2],[false,1280,720,1]])await play(b,...v)
  }else await Promise.all([[false,1366,768],[true,844,390],...(process.argv.includes('narrow')?[[true,667,320]]:[])].map(v=>play(b,...v)))
 }finally{await b.close()}
 if(problems.length)throw Error(problems.join('\n'))
})().catch(e=>{console.error(String(e).slice(0,750));process.exitCode=1})

