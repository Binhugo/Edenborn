const {chromium}=require('playwright'),path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
;(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({isMobile:true,hasTouch:true,viewport:{width:800,height:360}})
 p.setDefaultTimeout(7000)
 p.on('pageerror',e=>console.error(e))
 await p.addInitScript(()=>localStorage.setItem("edenborn.intro209","seen"))
 await p.goto(require('node:url').pathToFileURL(path.resolve('TapTap-Edenborn/h5/index.html')).href)
 await p.evaluate(()=>{window.hh=habitatPhone})
 await p.evaluate(()=>{if(!paused)document.querySelector('#pause').click()})
 for(const [width,height] of [[800,360],[667,320],[932,430]]){
  await p.setViewportSize({width,height})
  const metrics=[]
  for(const win of ['c0','c1','c2','c3','g0','g1','g2','g3','g4','w0','w1','w2','w3','w4']){
   const data=await p.evaluate(win=>{
    const root=document.querySelector('#content')
    const tab=+win[1]
    if(win[0]==='c')climateConsole()
    else if(win[0]==='g')studio(tab)
    else foodPanel(tab)
    hh.adapt(root,dlg);hh.adapt(root,dlg)
    if(win[0]==='c')root.querySelector('.hpParts').children[tab].click()
    const r=root.getBoundingClientRect()
    const bad=[...root.querySelectorAll('button,select,input[type=range]')].filter(bt=>bt.offsetWidth>0&&bt.getBoundingClientRect().bottom>r.bottom+1).map(x=>x.id||x.textContent.slice(0,3))
    return [root.clientWidth,root.clientHeight,root.scrollWidth-root.clientWidth,root.scrollHeight-root.clientHeight,bad]
   },win)
   assert.equal(data[2],0,win+' horizontal overflow')
   metrics.push(win+' '+data.join('/'))
   if(width===667&&['c0','c1','g0','w1','g3'].includes(win))await p.screenshot({path:path.join(__dirname,'hp-'+win+'.png')})
  }
  console.log(width,metrics.join('\n'))
 }
 await p.evaluate(()=>{hh.reset();climateConsole();hh.adapt(document.querySelector('#content'),dlg)})
 await p.locator('.hpParts button').nth(1).tap()
 await p.locator('#dialtemp').tap()
 await p.locator('.hpParts button').nth(2).tap()
 assert.ok(await p.locator('#dialrh').isVisible())
 await p.evaluate(()=>{hh.reset();foodPanel(1);hh.adapt(document.querySelector('#content'),dlg)})
 await p.locator('.hpPaging button').last().tap()
 assert.ok(!await p.locator('[data-release="0"]').isVisible())
 await p.evaluate(()=>hh.reset())
 assert.ok(await p.locator('[data-release="0"]').isVisible())
 await p.evaluate(()=>{foodPanel(4);hh.adapt(document.querySelector('#content'),dlg)})
 await p.locator('.hpFind').selectOption('0')
 assert.equal(await p.locator('#content table tr:visible').count(),2)
 await p.evaluate(()=>{hh.reset();climateConsole();document.querySelector('#climateBoard').disabled=true;hh.adapt(document.querySelector('#content'),dlg)})
 await p.locator('.hpParts button').nth(1).tap()
 assert.ok(await p.locator('#dialtemp').isDisabled())
 assert.ok(await p.locator('#dialtemp').isVisible())
 await p.evaluate(()=>{hh.reset();studio(0);hh.adapt(document.querySelector('#content'),dlg)})
 await p.locator('.hpParts button').nth(1).tap()
 assert.ok(await p.locator('[data-brush]').first().isVisible())
 assert.ok(!await p.locator('#lay').isVisible())
}finally{await b.close()}
})()
