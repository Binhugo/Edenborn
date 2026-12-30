// Verify visible reactions on a controlled clock, including a paused globe.
// v206-focus separately exercises actual relative mouse input in Chrome.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 const page=await browser.newPage({viewport:{width:1280,height:800}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 try{
  await page.addInitScript(()=>localStorage.setItem('edenborn.intro209','seen'))
  await page.goto(require('url').pathToFileURL(require('path').resolve('Edenborn.html')).href)
  await page.click('#pause')
  const result=await page.evaluate(()=>{
   const report={type:{},arms:0,obstacle:0,floor:0,wrongTarget:0,body:0,scenes:0,expired:0}
   const draw=renderer.render
   renderer.render=(s,c)=>c.updateMatrixWorld(true)
   let now=performance.now()
   Object.defineProperty(performance,'now',{configurable:true,value:()=>now})
   let seed=67;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
   const tip=new T.Vector3()
   for(const expand of [0,4,8]){
    fresh([],newLab(),0,true);globes=[w];init();paused=true
    for(let i=0;i<23;i++)step()
    if(expand){enlarge(expand,'scale');refreshExpansion()}
    for(const k of [0,7,10,11,14,15,16,17,18,19,20,21]){
     const a=addPatch(k,aquaticTaxon(k)?waterPoint():point())
     if(k===0||k===10){a.stage=adultStage(a.k);w.env.sun=.8}
    }
    stock(2,point());stock(1,waterPoint())
    plants(true);hud();render(1)
    const before=packStation()
    const group=[w.animals[0],w.animals[1],...w.animals.filter(a=>a.k===1),...w.pond,...w.web.patches]
    for(const a of group){
     if(!wildlife205.verb(a))continue
     const key=a.dna?'a'+kind(a):'t'+a.k
     const stat=report.type[key]??=[0,0,0]
     stat[0]++
     visit205(a);now+=30;render(1)
     if(!waterView||aimed!==a){report.wrongTarget++;exitDive();continue}
     report.scenes++
     const motionBefore=hands206[1].hand.position.x
     view.dispatchEvent(new MouseEvent('contextmenu',{button:2,cancelable:true}))
     if(following)throw Error('Gesture accidentally started tracking')
     let peak=0,wave=0,response=0
     for(let i=0;i<49;i++){
      now+=1000/30
      render(1)
      wave=Math.max(wave,Math.abs(hands206[1].hand.position.x-motionBefore))
      peak=Math.max(peak,wildlife205.impulse(a))
      const m=wildlife205.pose(a)
      response=Math.max(response,m?.signal||0)
      const pos=contact206.pose(a)
      if(a.dna&&pos&&blocked(pos.bx,pos.y,pos.bz,0))report.body++
      for(const {fingers} of hands206)for(const f of fingers){
       tip.set(0,0,-.0225).applyMatrix4(f.matrixWorld)
       report.arms++
       if(tip.y<robotFloor(tip.x,tip.z)-.001)report.floor++
       if(blocked(tip.x,tip.y,tip.z,0))report.obstacle++
      }
     }
     if(peak>0){
      stat[1]++
      if(wave<.01)throw Error('No hand motion for '+key)
      if(response>0)stat[2]++
     }
     for(let i=0;i<24;i++){now+=75;nature205.tick(1,1)}
     if(wildlife205.hand()||wildlife205.impulse(a)>0)throw Error('Unfinished gesture')
     report.expired++
     exitDive();render(1)
    }
    if(packStation()!==before)throw Error('Observation changed ecological record')
   }
   delete performance.now;renderer.render=draw
   return report
  })
  console.log(JSON.stringify(result))
  assert.deepEqual(errors,[])
  assert.equal(result.obstacle+result.floor+result.wrongTarget,0)
  assert.ok(result.scenes>50&&result.expired===result.scenes)
  for(const key of ['a0','a1','a2','a3','a4','t14','t15','t18','t19','t20','t21']){
   assert.ok(result.type[key]?.[2]>0,'No reaction '+key)
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
