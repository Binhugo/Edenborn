// Probe a full orbit at fixed 60 Hz against terrain and real render poses.
// Shallow shoreline samples are deliberate. Discard initial settling frames.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await browser.newPage({viewport:{width:960,height:620}})
  const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,240))})
  await p.addInitScript(()=>localStorage.setItem('edenborn.intro209','seen'))
  await p.goto(require('url').pathToFileURL(require('path').resolve(process.argv.includes('--source')?'index.html':'Edenborn.html')).href)
  await p.click('#pause')
  const result=await p.evaluate(()=>{
   const rows=[]
   for(const [s,n,style] of [[67,0,'land'],[271,4,'land'],[432,8,'scale']]){
    let seed=s;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    fresh([],newLab(),0,true);globes=[w];init();paused=true
    for(let i=0;i<24;i++)step()
    if(n){enlarge(n,style);refreshExpansion()}
    for(let i=0;i<4;i++)stock(1,waterPoint())
    const shore=w.cells.filter(a=>wet(a.x,a.z)).sort((a,b)=>robotFloor(b.x,b.z)-robotFloor(a.x,a.z))
    for(let j=0;j<5;j++)stock(0,shore[Math.floor(j*.031*shore.length)])
    plants();hud();render(0)
    const before=packStation()
    for(const [label,animals] of [['koi',w.pond.filter(a=>a.k===0)],['duck',w.pond.filter(a=>a.k===1)],['rabbit',w.animals.slice(0,5)],['fox',w.animals.filter(a=>a.k===1)]]){
     if(!animals.length)throw Error('no subject '+label)
     let count=0,near=0,blind=0,hits=0,miss=0,dived=0,jump=0
     for(const a of animals){
      visit205(a)
      if(!waterView){miss++;continue}
      render(0);beginFollow(a)
      // A pose displaced by a bank or tree need not be at the original simulation coordinates.
      const scale=scaleWorld(),fish=label==='koi',duck=label==='duck'
      const pose=fish?fishBodies205.get(a):contact206.pose(a)
      if(!pose)throw Error('Missing rendered body for '+label)
      const x=pose?.x??a.x,z=pose?.z??a.z,y=fish?pose.y+.036*a.dna[0]/scale:duck?.077+.12*a.dna[0]/scale:robotFloor(x,z)+.24/scale
      for(let j=0;j<150;j++){
       const old=swim.clone()
       if(j>=26&&j<132)following.yaw+=.06
       followPose(lastFollow+1000/60)
       if(!following){miss++;break}
       if(!clearEye(swim.x,swim.y,swim.z))hits++
       if(j<25)continue
       count++
       if(swim.y<.08)dived++
       const dx=x-swim.x,dy=y-swim.y,dz=z-swim.z,t=Math.hypot(dx,dy,dz)
       if(t*scale<(fish?.21:duck?.28:.33))near++
       if(swim.distanceTo(old)>.18)jump++
       if(!visiblePart({a,x:dx,y:dy,z:dz,t},swim)){
        // A branch can hide the animal's centre. Count a total obstruction
        // only if the raised head and lower chest are hidden as well.
        const visible=q=>visiblePart({a,x:dx,y:dy+q/scale,z:dz,t:Math.hypot(dx,dy+q/scale,dz)},swim)
        if(fish||duck||![.095,.15,-.086,-.14].some(visible))blind++
       }
      }
      exitDive();render(0)
     }
     rows.push({s,label,count,near,blind,hits,miss,dived,jump})
    }
    if(before!==packStation())throw Error('observer changed state')
   }
   return rows
  })
  const total=what=>result.reduce((sum,v)=>sum+v[what],0)
  console.log(total('count'),'samples',total('near'),'too close',total('blind'),'obstructed')
  assert.equal(total('hits')+total('miss')+total('jump')+total('near'),0)
  assert.ok(total('blind')<total('count')*.025)
  assert.ok(result.every(x=>x.label!=='duck'||!x.dived))
  // Advance the entire world while following nine subjects on land,
  // on the water, in the canopy and at the lake bottom.
  const moving=await p.evaluate(()=>{
    let seed=119
    Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    fresh([],newLab(),0,true);globes=[w];init();paused=true
    enlarge(3,'scale');refreshExpansion()
    for(let j=0;j<50;j++)sow(point(),j%2)
    for(const k of [15,18,19,20,21])addPatch(k,aquaticTaxon(k)?waterPoint():point())
    const duck=stock(1,waterPoint()),deer=stock(2,point())
    const rows=[]
    quality='fast';fit();plants();hud();render(0)
    for(const a of [w.animals[14],w.pond[0],duck,deer,...w.web.patches.filter(a=>a.k>=14)]){
     if(!w.pond.includes(a)&&!w.animals.includes(a)&&!w.web.patches.includes(a))continue
     visit205(a)
     if(!waterView)throw Error('Cannot enter view')
     render(0);beginFollow(a)
     let frames=0,hidden=0,dip=0,wide=0,near=0,jump=0,mx=0,turn=0
     const at=swim.clone()
     for(let j=0;j<96;j++){
      if(j%3===0){snapshotMotion();step()}
      if(j%18===0){plants(true);hud()}
      blend=(1+j%3)/3
      if(j%2===0)lookDive({movementX:19,movementY:Math.sin(.12*j)*6})
      const old=diveYaw
      lastFollow=performance.now()-1000/40
      render(w.day*8)
      if(!following||!waterView)break
      frames++
      if(!clearEye(swim.x,swim.y,swim.z))throw Error('invalid pose')
      const speed=at.distanceTo(swim)
      if(speed>.18)jump++
      mx=Math.max(mx,speed)
      turn=Math.max(turn,Math.abs(diveYaw-old))
      at.copy(swim)
      const m=contact206.pose(a)||wildlife205.pose(a),v=w.pond.includes(a)&&!a.k?fishBodies205.get(a):m||poses.get(a)
      const x=v?.sx??v?.x??a.x,z=v?.sz??v?.z??a.z
      const g=Math.hypot(x-swim.x,z-swim.z)
      if(g*scaleWorld()<(a.dna?.19:.11))near++
      if(g>2.5)wide++
      if(a===duck&&swim.y<waterline)dip++
      if(Math.cos(Math.atan2(x-swim.x,z-swim.z)-diveYaw)<.74)hidden++
     }
     rows.push({type:a.dna?'a'+kind(a):'p'+a.k,frames,hidden,dip,near,wide,jump,maxMove:+mx.toFixed(3),maxTurn:+turn.toFixed(3)})
     exitDive();render(0)
    }
    return rows
    })
  assert.equal(moving.length,9)
  for(const m of moving){
   assert.equal(m.frames,96,JSON.stringify(m))
   assert.equal(m.dip+m.near+m.wide+m.jump,0,JSON.stringify(m))
   assert.ok(m.hidden<6&&m.maxMove>.002&&m.maxTurn<.6,JSON.stringify(m))
  }
  console.log('Orbit and moving subjects PASS',moving.length*96,'rendered frames')
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
