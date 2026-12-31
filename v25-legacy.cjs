// Load local historical executables in isolated profiles. No real player save is read.
// node v25-legacy.cjs [old HTML file or folder] ... (only use trusted game builds).
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs')
const uri=f=>require('node:url').pathToFileURL(path.resolve(f)).href
function inputs(args){
 const legacy=/^(?:生境起源-V1\.\d+(?:\.\d+)?备份|Edenborn-V2\.0(?:\.\d+)?)\.html$/i
 return (args.length?args:['.']).flatMap(f=>fs.statSync(f).isDirectory()?
  fs.readdirSync(f).filter(n=>legacy.test(n)).map(n=>path.join(f,n)):[f]).sort((a,b)=>a.localeCompare(b,'zh',{numeric:true}))
}
;(async()=>{
 const files=inputs(process.argv.slice(2)),errors=[]
 assert(files.length>0,'No old bundles found. Pass an old .html file or a directory of versioned builds.')
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 const load=async(file,phone=false)=>{
  const p=await b.newPage({viewport:phone?{width:844,height:390}:{width:1366,height:768},hasTouch:phone,isMobile:phone})
  await p.route(/^https?:/,r=>r.abort())
  await p.addInitScript(()=>localStorage.setItem('edenborn.intro209','seen'))
  p.on('pageerror',e=>errors.push([file,e.message]))
  await p.goto(uri(file),{waitUntil:'domcontentloaded',timeout:60000})
  await p.evaluate(()=>{paused=true})
  return p
 }
 try{
  const clients=[await load('Edenborn.html'),await load('TapTap-Edenborn/h5/index.html',true)]
  for(const file of files){
   const old=await load(file)
   try{
    const raw=await old.evaluate(()=>{
     let seed=215
     Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
     fresh([],newLab(),0,true);globes=[w];init();w.mode=3;paused=true;hud()
     if(typeof changeSeal==='function')changeSeal()
     else document.getElementById('seal').click()
     if(!w.closed)throw Error('old release did not seal a populated meadow')
     for(let i=0;i<45;i++)if(step())throw Error('source trial interrupted')
     return packStation()
    })
    await old.close()
    const results=await Promise.all(clients.map(async p=>{
     try{
      return await p.evaluate(raw=>{
       const data=JSON.parse(raw)
       const {day,streak,funds}=data.items[data.active]
       validateStation(data)
       if(!applyStationSave({version:10,data}))throw Error('did not load')
       init();paused=true
       if(!w.closed||w.day!==day||w.streak!==streak||w.funds!==funds)throw Error('lost trial or progress')
       const before=packStation(),d=w.day
       validateStation(JSON.parse(before))
       for(let i=0;i<50;i++)if(step())throw Error('interrupted after migration')
       const after=packStation()
       validateStation(JSON.parse(after))
       const end=w.day
       if(!save('auto')||!loadSave('auto')||!w.closed||Math.abs(w.day-d-1.25)>1e-6||w.day!==end)throw Error('second load mismatch')
       return [w.closed,w.mode,Math.round(w.day*40),Math.round(w.streak*40),w.funds,globes.length,w.papers.length]
      },raw)
     }catch(e){return String(e.stack).slice(0,490)}
    }))
    assert(Array.isArray(results[0])&&Array.isArray(results[1]),JSON.stringify(results))
    assert.deepEqual(results[0],results[1])
    assert.deepEqual(results[0].slice(0,4),[true,3,95,95])
    console.log('PASS',path.basename(file),JSON.stringify(results[0]))
   }catch(e){
    if(!old.isClosed())await old.close()
    console.error('FAIL',file,e.message.slice(0,750));errors.push([file,e.message])
   }
  }
  console.log('Checked',files.length,'historical builds on both clients. Errors',errors.length)
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,880));process.exitCode=1})
