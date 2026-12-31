const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs')
const url=require('node:url').pathToFileURL(path.resolve('TapTap-Edenborn/h5/index.html')).href
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true})
 p.setDefaultTimeout(45000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>{
   const stub=()=>{}
   window.tap={openPrivacyContract:stub,env:{USER_DATA_PATH:'test'},
    getCloudSaveManager:()=>({getArchiveList:stub,getArchiveData:stub,createArchive:stub,updateArchive:stub}),
    getFileSystemManager:()=>({readFile:stub,writeFile:stub}),
    getLeaderboardManager:()=>({openLeaderboard:stub}),
    createAchievementManager:()=>({showAchievements:stub})}
 })
 await p.goto(url,{waitUntil:'domcontentloaded'})
 await p.evaluate(()=>{window.bp=bookPhone})
 await p.evaluate(()=>{fresh([],newLab(),0,true);globes=[w];init();paused=true;w.lab.hold=availableLots().filter(g=>g.base!=='algae').map(g=>({...g,from:w.name}))})
 for(const [width,height] of [[844,390],[568,320],[667,375],[932,430]]) {
  await p.setViewportSize({width,height});await p.waitForTimeout(120)
  console.log(width)
  const out=await p.evaluate(()=>{
   const results=[]
   function inspect(name,fn){
    bp.reset(true)
    fn()
    const c=document.querySelector('#content')
    bp.adapt(c,dlg);bp.adapt(c,dlg)
    const dims=n=>[n.clientWidth,n.clientHeight,n.scrollWidth-n.clientWidth,n.scrollHeight-n.clientHeight]
    const visible=Array.from(c.querySelectorAll('.offerGrid,.lb,.route209,.lead209,.clRow,.stockActions,.crate,#lib209,.gTabs')).filter(n=>n.clientHeight)
    const crit=visible.filter(n=>n.scrollWidth>n.clientWidth+1).map(n=>n.className)
    const covered=Array.from(dlg.querySelectorAll('button,input,select')).filter(n=>n.clientWidth>0&&getComputedStyle(n).visibility==='visible'&&!n.disabled).filter(n=>{
      const r=n.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2
      for(let el=n.parentNode;el!==dlg;el=el.parentNode){
       const b=el.getBoundingClientRect()
       if(x<b.x||x>b.right||y<b.y||y>b.bottom)return false
      }
      return !n.contains(document.elementFromPoint(x,y))
     }).map(n=>n.id||n.className||n.textContent.slice(0,8))
    results.push([name,c.dataset.pocketBook,dims(c),visible.slice(-2).map(n=>[n.className,dims(n)]),crit,covered])
   }
   inspect('intro',()=>library(0))
   inspect('map',()=>document.querySelector('[data-chapter209="1"]').click())
   inspect('story',()=>document.querySelector('[data-chapter209="2"]').click())
   inspect('home',()=>document.querySelector('[data-chapter209="0"]').click())
   inspect('atlas',()=>library(1))
   const q=document.querySelector('#searchSpecies')
   q.value='兔';q.dispatchEvent(new Event('input'))
   document.querySelector('[data-species]:not([hidden])').click()
   inspect('model',()=>{})
   inspect('atlas2',()=>library(1))
   if(document.querySelector('#searchSpecies').value!=='兔')throw Error('lost filter')
   inspect('medals',()=>library(2));inspect('saves',()=>library(3))
   if(!document.querySelector('.edenServices'))throw Error('missing cloud buttons')
   inspect('album',()=>album194())
   document.querySelector('#content p .go').click()
   inspect('photo',()=>{})
   inspect('wiki',()=>library209.open('p0'))
   inspect('collect',()=>collectPanel());inspect('stock',()=>storePanel());bp.reset()
   return results
  })
  const issues=out.filter(([name,kind,dims,layout,wide,covered])=>!kind||dims[2]>1||wide.length||covered.length)
  console.log('Checked',out.length,'conflicts',JSON.stringify(issues),'guide',out[0][3])
  assert.equal(issues.length,0)
  await p.evaluate(()=>{library(1);document.querySelector('[data-species]').click();bp.adapt(document.querySelector('#content'),dlg)})
  const touch=await p.context().newCDPSession(p)
  const pos=await p.locator('#turnModel').boundingBox()
  const pts=(type,d)=>touch.send('Input.dispatchTouchEvent',{type,touchPoints:d?[-d,d].map((dx,id)=>({x:pos.x+pos.width/2+dx,y:pos.y+pos.height/2,id})):[]})
  const shot=()=>p.evaluate(()=>document.querySelector('#turnModel').toDataURL())
  const orig=await shot()
  await pts('touchStart',20);await pts('touchMove',40);await pts('touchEnd')
  assert.notEqual(await shot()===orig,true,'pinch should resize model')
  await touch.detach()
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
