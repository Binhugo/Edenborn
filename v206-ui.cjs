const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1366,height:830}})
 const err=[];p.on('console',m=>{if(m.type()==='error')err.push(m.text())});p.on('pageerror',e=>{err.push(e.message);console.log(e.message)})
 p.setDefaultTimeout(45000)
 const ev=f=>p.evaluate(f),click=s=>p.click(s)
 await p.addInitScript(()=>localStorage.setItem('edenborn.intro209','seen'))
 await p.goto(require('url').pathToFileURL(require('path').resolve('Edenborn.html')).href)
 await click('#pause')
 p.setDefaultTimeout(40000)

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
 await ev(()=>{if(!buffers204.has('leaf'))throw Error('missing leaf sound')})
 await click('#forecast');await p.waitForSelector('#forecastResult');await ev(()=>dlg.close())
 await click('#seal')
 await ev(()=>{if(!w.closed)throw Error('Cannot start');paused=true;for(let t=0;t<325&&!w.win;t++)step();if(!w.win)throw Error('First experiment failed')})
 console.log('Blank globe to first experiment PASS')
 await ev(()=>{fresh([],newLab(),0,true);globes=[w];init();paused=true;hud();render(0);library(0)})
 await click('#tour20')
 await click('#tour20')
 await ev(()=>{
  const saved=w.resources20
  w.resources20=[28,24,20,17,14].map(n=>[95,5,n])
  const before=packStation()
  const hint=stockAdvice201('a1',limits(true)),card=suggest20('a1',limits())
  if(!/28 只降至 14 只/.test(hint)||card.add||card.score>1)throw Error('declining rabbits '+JSON.stringify(card))
  if(packStation()!==before)throw Error('suggestion mutated the globe')
  w.resources20=saved
 })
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
 await p.waitForFunction(()=>document.querySelectorAll('.slotModel204 img').length>=10)
 if(process.env.PREVIEWS)await p.screenshot({path:'tests-local-206/tray-preview.png'})
 await ev(()=>{for(let i=0;i<5;i++)toggleTray(i,true);hideTray();enlarge(1,'land');refreshExpansion();render(4);enlarge(1,'scale');refreshExpansion();render(5);validateStation(JSON.parse(packStation()))})
 await ev(()=>{fresh([],newLab(),0,true);globes=[w];init();paused=true;w.mode=3;forecastPanel()})
 await p.waitForSelector('#forecastResult')
 await ev(()=>{if(!w.lab.learn20.forecast||w.closed||w.day!==0)throw Error('forecast mutation');dlg.close()})
 let checked=0
 for(const legacy of ['生境起源-V1.9.9备份.html','Edenborn-V2.0.html','Edenborn-V2.0.1.html','Edenborn-V2.0.2.html','Edenborn-V2.0.3.html','Edenborn-V2.0.4.html','Edenborn-V2.0.5.html','Edenborn-V2.0.6.html','Edenborn-V2.0.7.html','Edenborn-V2.0.8.html']){
 if(require('fs').existsSync(legacy)){
 const old=await b.newPage();await old.goto(require('url').pathToFileURL(require('path').resolve(legacy)).href)
 const saved=await old.evaluate(()=>{fresh([],newLab(),0,true);globes=[w];init();w.mode=3;changeSeal();for(let i=0;i<45;i++)step();return JSON.parse(packStation())})
 await old.close()
 await p.evaluate(d=>{validateStation(d);unpackStation(d);init();paused=true;if(!w.closed)throw Error('lost seal');step();validateStation(JSON.parse(packStation()))},saved)
 checked++;console.log(legacy,'PASS')}else console.log(legacy,'SKIP • backup absent')
 }
 if(process.argv.includes('--require-backups'))assert.equal(checked,10)
 const test=await ev(()=>{
  let seed=202;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const results=[]
  for(const style of ['land','scale']){
   fresh([],newLab(),0,true);globes=[w];init();paused=true
   const a=addPatch(14,point());a.rest20=true;a.dir20=0
   function measure(){
    zoomBy(100)
    const p=patchPose(a,0),u=new T.Vector3(p.x,p.y,p.z)
    const b=u.clone().addScaledVector(new T.Vector3().setFromMatrixColumn(cam.matrixWorld,0),p.s)
    return [zoom,(b.project(cam).x-u.project(cam).x)*innerWidth/2]
   }
   const ref=measure()[1]
   a.prev20=[0,0,w.day]
   for(const n of [1,4,5,0]){
    if(n)enlarge(n,style)
    else{w.lab.known.push('size');applyExpansion(style,.8)}
    refreshExpansion();if(style==='land'&&a.prev20)throw Error('stale interpolation')
    const [max,size]=measure()
    if(Math.abs(size-ref)>.01)throw Error('zoom '+style+' '+size+' vs '+ref)
    results.push([style,w.growth,max.toFixed(2),size.toFixed(2)])
    render(0)
    if(!Number.isFinite(diam)||inclined202)throw Error('state')
   }
  }
  fresh([],newLab(),0,true);globes=[w];init();paused=true
  const a=addPatch(14,point());a.rest20=true;a.dir20=0
  const box=life.parts.cube,mat=new T.Matrix4(),foot=new T.Vector3(),gaps=[]
  let maxDiff=0
  for(let j=0;j<90;j++){
    const p=point();a.x=p.x;a.z=p.z
    const pose=patchPose(a,0)
    maxDiff=Math.max(maxDiff,Math.abs(height(a.x,a.z)-robotFloor(a.x,a.z)))
    if(Math.abs(pose.y-robotFloor(a.x,a.z)-pose.s*.087*1.06)>1e-5)throw Error('floating squirrel')
    life.clear();drawWebLife(0,life.draw)
    for(let i=0;i<box.count;i++){
     box.getMatrixAt(i,mat)
     // Identify the paw by its width. Its length now adapts to the slope.
     if(box.userData.targets[i]!==a||Math.abs(new T.Vector3().setFromMatrixColumn(mat,0).length()-.043*pose.s*1.06)>.00001)continue
     foot.set(0,-.5,0).applyMatrix4(mat)
     gaps.push(Math.abs(foot.y-robotFloor(foot.x,foot.z))/pose.s)
    }
  }
  for(const k of [18,21]){
    const b=addPatch(k,k===21?waterPoint():point());b.rest20=true
    const p=patchPose(b,0)
    if(k===18&&!p.grounded){if(!(p.y>p.bed))throw Error('perch below ground');continue}
    if(!p.grounded||Math.abs(p.y-p.bed-p.s*(k===18?.087:.083)*faunaScale202[k-14])>1e-5)throw Error('contact '+k)
  }
  render(1)
  const contact=[]
  for(const a of [w.animals.find(a=>!a.k),w.animals.find(a=>a.k),stock(2,point())]){
   a.pace=0;a.action='休息';posture205.delete(a) // measure the fully settled resting pose
   const legWidth=a.wild?.055:.07
   for(let j=0;j<40;j++){
    const {x,z}=point(),y=robotFloor(x,z)
    life.clear();support202(x,y,z,a.wild?.18:.11)
    animalShape(life.draw,a,x,y+(a.wild?.018:-.009),z,j*.3,1,0)
    inclined202=false
    for(let i=0;i<box.count;i++){
     box.getMatrixAt(i,mat)
     if(Math.abs(new T.Vector3().setFromMatrixColumn(mat,0).length()-legWidth)>.00001)continue
     foot.set(0,-.5,0).applyMatrix4(mat)
     contact.push(Math.abs(foot.y-robotFloor(foot.x,foot.z)))
    }
   }
  }
  contact.sort((a,b)=>a-b)
  if(!contact.every(Number.isFinite)||contact.length!==480||contact[Math.floor(.95*contact.length)]>.02)throw Error('leg '+JSON.stringify([contact.length,contact[Math.floor(.95*contact.length)],contact.at(-1)]))
  results.push(['leg',contact.length,contact[Math.floor(.95*contact.length)],contact.at(-1)])
  gaps.sort((a,b)=>a-b)
  if(gaps[342]>.00001)throw Error('paw height '+gaps[342]);if(gaps.length!==360)throw Error('paw count '+gaps.length)
  return [results,maxDiff,gaps[180],gaps[342],gaps.at(-1)]
 })
 console.log(JSON.stringify(test))
 assert.deepEqual(err,[]);console.log('UI PASS')}finally{await b.close()}})()
