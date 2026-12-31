// Short regression for the renderer, globe RNG and suspended station.
// Run from the project root after building both clients.
const {chromium}=require('playwright'),path=require('node:path'),assert=require('node:assert/strict')
function exercise(mode){
 // Control only the initial terrain. All subsequent ecological draws must
 // come from the globe even if the renderer takes arbitrary random draws.
 const previous=Math.random
 let seed=420
 Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 try{fresh([],newLab(),0,true)}finally{Math.random=previous}
 globes=[w];init();paused=true
 w.lifeMode=1;w.mode=3
 enlarge(4,'scale');refreshExpansion()
 for(let i=0;i<240;i++)sow(point(),i%6===0?1:0)
 for(let i=0;i<28;i++)add(+(i%8===0),point())
 for(let i=0;i<28;i++)stock(+(i%7===0),waterPoint())
 for(let i=0;i<130;i++){const k=i%26;addPatch(k,aquaticTaxon(k)?waterPoint():point())}
 w.env.initial=ledger();w.history=[];record();plants();hud()
 if(w.randomState!==4267902580)throw Error('globe fixture drifted')
 const rows=[]
 for(let day=1;day<=240;day++){
  for(let i=0;i<40;i++)if(step())throw Error('interrupted on '+day)
  if(mode!=='plain'){
   const cursor=w.randomState
   for(let i=0;i<day%11;i++)Math.random()
   if(day%13===0){plants(true);hud();render(day)}
   if(day===63||day===161){
    // Flush transient HUD messages before testing suspension.
    hud()
    if(mode==='resume'){
     const status=()=>JSON.stringify([w.randomState,w.day,w.env,w.plants,w.animals,w.pond,w.web.patches,ledger(),w.history])
     const before=status()
     if(!save('manual')||!loadSave('manual'))throw Error('manual save could not be resumed')
     init();paused=true
     if(before!==status())throw Error('snapshot changed during manual reload on '+day)
    }else{
     const before=packStation()
     guide209.open();$('[data-lesson25="3"]').click()
     if(!academy.active)throw Error('expected live lesson')
     academy.menu()
     Array.from(all('#actions button')).find(el=>el.textContent==='退出教学').click()
     if(academy.active)throw Error('lesson did not close')
     if(packStation()!==before)throw Error('lesson changed station')
    }
   }
   if(cursor!==w.randomState)throw Error('cursor changed outside the simulation on '+day)
  }
  if(day%5===0)rows.push([day,w.plants.length,w.animals.length+w.pond.length,w.web.patches.length,...ledger().map(v=>+v.toFixed(7)),+oxygen().toFixed(5),+w.algae.toFixed(5),w.evo.nodes.length,w.succ.branches.length,w.randomState])
 }
 return rows
}
;(async()=>{
 const b=await chromium.launch({channel:process.env.EDEN_BROWSER||'chrome',args:['--enable-unsafe-swiftshader']})
 const reference={}
 try{
  for(const [phone,mode] of [[false,'plain'],[true,'lesson'],[false,'lesson'],[false,'resume'],[true,'resume']]){
   const p=await b.newPage({viewport:phone?{width:844,height:390}:{width:1366,height:768},isMobile:phone,hasTouch:phone})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.addInitScript(()=>localStorage.setItem('edenborn.intro209','seen'))
   const f=phone?'TapTap-Edenborn/h5/index.html':process.env.EDEN_HTML||'Edenborn.html'
   await p.goto(require('node:url').pathToFileURL(path.resolve(f)).href,{waitUntil:'domcontentloaded',timeout:60000})
   const rows=await p.evaluate(exercise,mode)
   assert.deepEqual(errors,[]);assert.equal(rows.length,48)
   // A disk load rebuilds ephemeral AI targets. Compare reloaded clients to
   // one another, and in-memory lesson exits to the uninterrupted simulation.
   const group=mode==='resume'?'reload':'continuous'
   const expected=(reference[group]??=rows)
   for(const [i,row] of rows.entries()){
    const target=row[0]<63?reference.continuous[i]:expected[i]
    assert.deepEqual(row,target,mode+' day '+row[0]+' got '+row+' expected '+target)
   }
   console.log('PASS',phone?'H5':'PC',mode,rows.length,'checkpoints to day 240')
   await p.close()
  }
 }finally{await b.close()}
})().catch(e=>{console.error(String(e.stack).slice(0,900));process.exitCode=1})
