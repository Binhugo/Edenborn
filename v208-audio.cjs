// Real audio elements in two Chrome autoplay policies. Never alter OS volume.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const url=require('url').pathToFileURL(require('path').resolve('Edenborn.html')).href
;(async()=>{
 for(const policy of ['no-user-gesture-required','user-gesture-required']){
  const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--autoplay-policy='+policy]})
  try{
   const p=await b.newPage(),err=[]
   p.on('pageerror',e=>err.push(e.message))
   p.setDefaultTimeout(8000)
   await p.addInitScript(()=>localStorage.setItem('edenborn.intro209','seen'))
   await p.goto(url)
   const playing=()=>p.waitForFunction(()=>!track.paused&&track.currentTime>.015)
   if(policy.startsWith('user')){
    await p.waitForTimeout(150)
    assert.equal(await p.evaluate(()=>track.paused),true)
    await p.keyboard.press('Space')
   }
   await playing()
   await p.click('#music')
   await p.click('#toggle191')
   assert.ok(await p.evaluate(()=>track.paused&&!wantMusic208))
   await p.evaluate(()=>{
    localStorage.setItem('edenborn.musicEnabled','off')
    localStorage.setItem('edenborn.effects','0')
    localStorage.setItem('edenborn.ambient','0')
    track.volume=0;rememberMusic()
   })
   await p.reload()
   await p.click('#pause')
   await playing()
   await p.waitForFunction(()=>soundscape205.context?.state==='running')
   assert.deepEqual(await p.evaluate(()=>[track.volume,fxAmount204,soundscape205.volume]),[.65,.42,.36])
   await p.click('#music')
   await p.click('#next191')
   await playing()
   assert.equal(await p.evaluate(()=>song191),1)
   await p.reload()
   await p.click('#pause')
   await playing()
   assert.ok(await p.evaluate(()=>song191===1&&wantMusic208))
   await p.click('#music')
   await p.click('#toggle191')
   await p.keyboard.press('Escape')
   await p.click('#pause')
   assert.equal(await p.evaluate(()=>track.paused),true)
   assert.deepEqual(err,[])
   console.log(policy, 'autoplay / activation, explicit pause, track change, reload PASS')
  }finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exitCode=1})
