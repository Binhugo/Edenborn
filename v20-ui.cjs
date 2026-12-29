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
 await ev(()=>{fresh([],newLab(),0,true);globes=[w];init();paused=true;hud();render(0);library(0)})
 await click('#tour20')
 await click('#tour20')
 await ev(()=>{dlg.close();runTask('view');zoomBy(1.01);if(!w.lab.learn20.view)throw Error('guide');library(0)})
 await ev(()=>{dlg.close();for(let k=14;k<22;k++)addPatch(k,k>=19?waterPoint():point());for(let i=0;i<100;i++)step();validateStation(JSON.parse(packStation()));plants();hud();render(3);library(1)})
 await ev(()=>{dlg.close();foodPanel(2)})
 await ev(()=>{dlg.close();toggleTray(1,true)})
 await p.hover('[data-use="t14"]'); await p.waitForSelector('.tip20')
 await ev(()=>{if(!w.lab.learn20.tip)throw Error('hover');if(![...Array(8)].every((_,i)=>plate('t'+(i+14))))throw Error('models')})
 await p.screenshot({path:'v20-preview.png'})
 await ev(()=>{for(let i=0;i<5;i++)toggleTray(i,true);hideTray();enlarge(1,'land');refreshExpansion();render(4);enlarge(1,'scale');refreshExpansion();render(5);validateStation(JSON.parse(packStation()))})
 const legacy='生境起源-V1.9.9备份.html'
 if(require('fs').existsSync(legacy)){
 const old=await b.newPage();await old.goto(require('url').pathToFileURL(require('path').resolve(legacy)).href)
 const saved=await old.evaluate(()=>{fresh([],newLab(),0,true);globes=[w];init();w.mode=3;changeSeal();for(let i=0;i<45;i++)step();return JSON.parse(packStation())})
 await old.close()
 await p.evaluate(d=>{validateStation(d);unpackStation(d);init();paused=true;step();validateStation(JSON.parse(packStation()))},saved)
 console.log('Legacy save PASS')
 }
 assert.deepEqual(err,[]);console.log('UI PASS')}finally{await b.close()}})()
