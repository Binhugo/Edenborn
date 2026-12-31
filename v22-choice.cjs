// Exercise the real day clock up to day 12. The only injected loss is at tick 480.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),url=require('node:url'),path=require('node:path')
const output=process.env.EDEN_LOG_DIR||'tests-local-25'
require('fs').mkdirSync(output,{recursive:true})
async function check(b,phone){
 const p=await b.newPage({viewport:phone?{width:767,height:350}:{width:1366,height:768},isMobile:phone,hasTouch:phone})
 const err=[]
 p.on('pageerror',e=>{console.log(String(e.stack).slice(0,350));err.push(e.message)})
 await p.addInitScript(()=>localStorage.setItem('edenborn.intro209','seen'))
 p.setDefaultTimeout(5500)
 const act=async txt=>p.locator('#actions button:text-is("'+txt+'")').first()[phone?'tap':'click']()
 await p.goto(url.pathToFileURL(path.resolve(phone?'TapTap-Edenborn/h5/index.html':process.env.EDEN_HTML||'index.html')).href,{timeout:60000})
 for(const keep of [false,true]){
  const start=await p.evaluate(other=>{
   if(dlg.open)dlg.close()
   let seed=142;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
   fresh([],newLab(),0,true);globes=[w];init();paused=true;w.lifeMode=2;w.mode=3
   const q=makeQuestion(10,2,'a1');q.uid=++w.lab.projectSeq;q.confirmed=true
   w.lab.projects.push(q);w.lab.tracked=q.uid;w.study.active=q
   w.ctrl.seasons=false;w.openPower=0;w.assistMode='off'
   changeSeal()
   for(let i=0;i<479;i++){
    const result=step()
    if(result)throw Error('early '+i+' '+result+' '+w.study.failure)
   }
   w.animals=w.animals.filter(a=>rootType(a)!==1)
   const experiment=w
   if(other){
    fresh(experiment.papers,experiment.lab,0,true)
    globes.push(w);init();paused=true;experiment.running=true
    runOthers()
    if(experiment.running||!experiment.wait25||!experiment.alert)throw Error('background did not stop')
    runOthers();jumpGlobe(0);init();paused=true
   }else if(step()!=='decide')throw Error('no decision '+w.study.failure)
   const saved=packStation()
   for(let j=0;j<80;j++)if(step()!=='decide')throw Error('leaked time')
   if(saved!==packStation())throw Error('mutated while frozen')
   validateStation(JSON.parse(saved));hud()
   if(!save('auto'))throw Error('save failed')
   return [w.wait25.tick,w.streak,w.study.twin.day,w.day,w.study.run.steps,w.trial193.groups.map(g=>g.rows.at(-1)[0]),w.lab.rep]
  },keep)
  assert.deepEqual(start,[480,12,12,12,480,[480,480],0])
  await p.waitForSelector('.choice25')
  await p.screenshot({path:path.join(output,'day12-'+phone+'.png')})
  await p.reload({timeout:60000})
  await p.waitForSelector('.choice25')
  await act('先看曲线')
  assert((await p.innerText('#trace193')).includes('第 12 天未达标'))
  const census=await p.evaluate(()=>{
   const [g,c]=w.trial193.groups
   const a=g.species25.target,b=c.species25.target
   return [a.begin>0,a.end,a.lost,b.begin>0,!!g.events.find(e=>e[1]==='last25'),advice193(w.trial193,g).some(([,msg])=>msg.includes('兔子')&&msg.includes('气氧'))]
  })
  assert.deepEqual(census,[true,0,480,true,true,true])
  await act('决定下一步')
  if(keep){
   await act('观察至第 20 天')
   await p.evaluate(()=>{
    paused=true
    if(w.wait25?.phase!=='observe')throw Error('did not resume')
    while(w.streak<15)if(step())throw Error('stopped too early')
    validateStation(JSON.parse(packStation()));save('auto')
   })
   await p.reload({timeout:60000})
   await p.evaluate(()=>{
    paused=true
    if(w.wait25?.phase!=='observe')throw Error('lost observation on reload')
    for(let i=0;i<210;i++){
     const x=step()
     if(x==='observed'){syncProjects();hud();review193();return}
     if(x)throw Error('bad stop '+x)
    }
    throw Error('overrun')
   })
  }else await act('现在开放')
  await p.waitForSelector('#trace193')
  const end=await p.evaluate(()=>{
    validateStation(JSON.parse(packStation()))
    return [w.day,w.trial193.groups.map(g=>g.rows.at(-1)[0]),w.trial193.missed25.tick,w.closed,!!w.wait25,!!w.report,!!w.study.twin,w.lab.rep,w.papers.length,w.lab.projects.length,!!w.lab.edenSealed,w.trial193.status]
  })
  assert.deepEqual(end,[keep?20:12,keep?[800,800]:[480,480],480,false,false,false,false,0,0,1,false,keep?'观察结束':'已重新开放'])
  console.log(phone?'phone':'PC',end)
  await p.screenshot({path:path.join(output,'day'+end[0]+'end-'+phone+'.png')})
 }
 assert.deepEqual(err,[])
 await p.close()
}
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{await Promise.all([check(b,false),check(b,true)])}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

