const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({viewport:{width:1360,height:800}}),errors=[]
  p.on('pageerror',e=>{errors.push(e.stack);console.error(e.stack)})
  p.setDefaultTimeout(13000)
  await p.addInitScript(()=>localStorage.setItem('edenborn.intro209','seen'))
  await p.goto(require('url').pathToFileURL(require('path').resolve(process.argv[2]||'index.html')).href)
  await p.click('#pause')
  console.log(await p.evaluate(()=>{
   let seed=321;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
   fresh([],newLab(),0,true);globes=[w];init();paused=true;w.mode=3
   Object.assign(w.env,{lake:123,sun:.92});w.hasPond=true;w.ctrl.seasons=false;w.day=.5
   const c=w.cells.slice().sort((a,b)=>robotFloor(a.x,a.z)-robotFloor(b.x,b.z))[0]
   for(const k of [22,23,24,20,25,5])addPatch(k,{x:c.x,z:c.z},1.06)
   const a=w.web.patches.find(a=>a.k===23);a.grow214=.1
   const panel=lakePanel214()
   if(!panel.includes('仔鱼')||!panel.includes('待观察')||panel.includes('NaN')||panel.includes('undefined'))throw Error(panel)
   foodPanel(2);if(!dlg.innerText.includes('分阶段'))throw Error('missing details');dlg.close()
   inspectPatch(a);if(!dlg.innerText.includes('当前食谱 · 水蚤'))throw Error(dlg.innerText);dlg.close()
   w.web.days=[1,.8,.65,.45].map((v,i)=>({mass:taxa.map((_,k)=>k===23?v:0),flow:{},day:i}))
   const alert=alerts().find(x=>x.label.includes('白斑狗鱼 · 生物量下降'))
   if(!alert||alert.risk||!detailedAdvice(alert).includes('data-fix="web"'))throw Error(JSON.stringify(alerts()))
   w.web.days=[]
   start193(false)
   w.web.turn214={23:{born:1,renewed:1,days:[{day:1,born:1,renewed:1}]}}
   w.day++;a.b=.2;a.hungry=2;a.fed214=.1;sample193(false)
   const text=detailedAdvice({label:'白斑狗鱼 · 食物不足',patchId:a.id,risk:1})
   if(!text.includes('持续缺食 1 群'))throw Error(text)
   w.day++;w.web.patches.splice(w.web.patches.indexOf(a),1);sample193(false)
   finish193('中断','白斑狗鱼种群消失')
   const t=JSON.parse(JSON.stringify(w.trial193)),g=t.groups[0]
   const advice=chainAdvice214(g)
   if(!advice.some(a=>a.text.includes('白斑狗鱼生物量')&&a.text.includes('共 2 次')))throw Error(JSON.stringify(g.chain214))
   review193(t)
   if(!$('#metric193').innerText.includes('白斑狗鱼生物量'))throw Error('missing series')
   dlg.close();delete g.chain214;g.rows=g.rows.map(r=>r.slice(0,25))
   review193(t)
   if($('#metric193').innerText.includes('白斑狗鱼生物量'))throw Error('legacy test')
   dlg.close();w.trial193=null;hud()
   return [alert.label,advice,problem()]
  }))
  const before=await p.evaluate(()=>packStation())
  await p.evaluate(()=>forecastPanel());await p.waitForSelector('#forecastResult')
  const after=await p.evaluate(()=>packStation())
  const previous=JSON.parse(before);previous.lab.learn20.forecast=true
  assert.deepEqual(previous,JSON.parse(after))
  console.log(await p.innerText('#forecastResult').then(x=>x.slice(0,300)))
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
