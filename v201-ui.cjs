const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1366,height:830}})
 const err=[];p.on('console',m=>{if(m.type()==='error')err.push(m.text())});p.on('pageerror',e=>{err.push(e.message);console.log(e.message)})
 p.setDefaultTimeout(4000)
 const ev=f=>p.evaluate(f),click=s=>p.click(s)
 await p.goto(require('url').pathToFileURL(require('path').resolve('Edenborn.html')).href)
 await click('#pause')
 p.setDefaultTimeout(10000)

 await ev(()=>{fresh();globes=[w];init();paused=true;const before=packStation();runTask('climate');if(packStation()!==before)throw Error('guide applied changes');dlg.close()})
 // Player journey from an empty globe. Advance the clock synchronously only while waiting.
 await click('#season');await click('#fillLake');await click('#preset');await click('#actions button')
 const point201=await ev(()=>{
  for(let i=0;i<120;i++)step()
  plants();hud();render(2)
  if(!hasLake()||!w.lab.learn20.preset)throw Error('Setup failed')
  for(let x=-1.5;x<1.5;x+=.2)for(let z=-1;z<2;z+=.25)if(land(x,z)&&plantStress(0,{x,z})<.25){
    const p=new T.Vector3(x,height(x,z),z).project(cam)
    return [(p.x+1)*innerWidth/2,(1-p.y)*innerHeight/2]
  }
 })
 assert.ok(point201)
 await click('[data-group="0"]');await click('[data-use="p0"]');await p.mouse.click(...point201)
 assert.ok(await ev(()=>w.plants.length>0))
 await click('#forecast');await p.waitForSelector('#forecastResult');await ev(()=>dlg.close())
 await click('#seal')
 await ev(()=>{if(!w.closed)throw Error('Cannot start');paused=true;for(let t=0;t<325&&!w.win;t++)step();if(!w.win)throw Error('First experiment failed')})
 console.log('Blank globe to first experiment PASS')
 await ev(()=>{fresh([],newLab(),0,true);globes=[w];init();paused=true;hud();render(0);library(0)})
 await click('#tour20')
 await click('#tour20')
 await ev(()=>{dlg.close();runTask('view');zoomBy(1.01);if(!w.lab.learn20.view)throw Error('guide');library(0)})
 await ev(()=>{dlg.close();for(let k=14;k<22;k++)addPatch(k,k>=19?waterPoint():point());for(let i=0;i<100;i++)step();validateStation(JSON.parse(packStation()));plants();hud();render(3);library(1)})
 await ev(()=>{dlg.close();foodPanel(2);dlg.close();foodPanel(4);dlg.close()
 const temp=w.env.waterTemp,mode=w.lifeMode;w.lifeMode=1;w.env.waterTemp=14
 const hint=stockAdvice201('a2',limits())
 if(!hint.includes('18°C'))throw Error('cold fish advice')
 w.lifeMode=0;if(stockAdvice201('a2',limits()).includes('18°C'))throw Error('Wrong mode')
 w.lifeMode=mode;w.env.waterTemp=temp;library(1)})
 await ev(()=>{dlg.close();toggleTray(1,true)})
 await p.hover('[data-use="t14"]'); await p.waitForSelector('.tip20')
 await ev(()=>{if(!w.lab.learn20.tip)throw Error('hover');if(![...Array(8)].every((_,i)=>plate('t'+(i+14))))throw Error('models')})
 await p.screenshot({path:'v201-preview.png'})
 await ev(()=>{for(let i=0;i<5;i++)toggleTray(i,true);hideTray();enlarge(1,'land');refreshExpansion();render(4);enlarge(1,'scale');refreshExpansion();render(5);validateStation(JSON.parse(packStation()))})
 await ev(()=>{fresh([],newLab(),0,true);globes=[w];init();paused=true;w.mode=3;forecastPanel()})
 await p.waitForSelector('#forecastResult')
 await ev(()=>{if(!w.lab.learn20.forecast||w.closed||w.day!==0)throw Error('forecast mutation');dlg.close()})
 for(const legacy of ['生境起源-V1.9.9备份.html','Edenborn-V2.0.html']){
 if(require('fs').existsSync(legacy)){
 const old=await b.newPage();await old.goto(require('url').pathToFileURL(require('path').resolve(legacy)).href)
 const saved=await old.evaluate(()=>{fresh([],newLab(),0,true);globes=[w];init();w.mode=3;changeSeal();for(let i=0;i<45;i++)step();return JSON.parse(packStation())})
 await old.close()
 await p.evaluate(d=>{validateStation(d);unpackStation(d);init();paused=true;if(!w.closed)throw Error('lost seal');step();validateStation(JSON.parse(packStation()))},saved)
 console.log(legacy,'PASS')}
 }
 assert.deepEqual(err,[]);console.log('UI PASS')}finally{await b.close()}})()
