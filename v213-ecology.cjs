// node v213-ecology.cjs [--long]   Run against the shipped simulation.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const modules=['eco','cycle','research','evolution','climate','garden','web-eco','succession','long-study','project','console-ui','station','selection']
const src=modules.map(f=>fs.readFileSync(path.join(__dirname,f+'.js'),'utf8')).join('\n')

Function('assert','long',src+'\n('+suite.toString()+')()')(assert,process.argv.includes('--long'))
function suite(){
 function start(n=42){
  let seed=n
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  fresh([],newLab(),0,true);globes=[w];w.lifeMode=1;w.mode=3;w.env.sun=.35;w.garden.haze=0;w.env.flux={breath:0,decay:0}
  w.pond=[];w.web.patches=[];w.animals=[];w.plants=[];w.env.temp=20
 }
 function massCheck(before){const after=ledger();assert(before.every((v,i)=>Math.abs(v-after[i])<1e-7),JSON.stringify({before,after}))}
 const p={x:-2,z:-1},q={x:-2.18,z:-1}
 {
  for(const [prey,k] of [[1,2],[1,10],[1,8],[2,18],[3,8],[3,15],[9,8],[10,18],[10,8],[9,15]]){
   start()
   if(k===15)w.env.sun=0
   const a=addPatch(prey,p),b=addPatch(k,q);if(k===10)b.stage=1
   assert(landAlert213(a),'no alert '+prey+' '+k)
   assert(a.reaction213&&a.reacted213===0)
   assert(landAccess213(a)<1)
   const before=ledger()
   assert(webEat(b,.15)>0,'no meal '+prey+' '+k)
   assert(a.b<.8&&a.b>0)
   massCheck(before)
   w.day+=.25
   assert(!landAlert213(a),'no cooldown')
  }
  for(const k of [9,14,15,16,17,18]){
   start()
   const a=addPatch(k,p),fox=add(1,q);fox.age=12;fox.ageOffset=10
   const before=ledger()
   assert(k===9?landAlert213(a):move20(a),'no fox defense '+k)
   assert(a.reaction213&&a.reacted213===0)
   if(k===15)assert(a.curl20)
   else assert(a.prev20&&dist(a,fox)>.18&&land(a.x,a.z))
   massCheck(before)
   w.day+=.25
   assert(!landAlert213(a),'no cooldown')
  }
  for(const [species,stage,enemy] of [[9,0,8],[10,0,8],[2,2,18]]){
    start()
    const a=addPatch(species,p);a.stage=stage;addPatch(enemy,q);assert(!landAlert213(a))
  }
  for(const [prey,hunter] of [[1,2],[1,10],[3,15],[9,8],[10,18]]){
   start()
   w.evo.divider=true;buildHabitats()
   const a=addPatch(prey,{x:-.15,z:-2}),b=addPatch(hunter,{x:.15,z:-2})
   if(hunter===10)b.stage=1
   assert(!landAlert213(a));assert(!webEat(b,.2));assert.equal(a.b,.8)
   start()
   w.edits[16*41+12]=-1.7;measureWater();buildHabitats()
   const c=addPatch(prey,{x:-2.26,z:-1}),d=addPatch(hunter,{x:-1.74,z:-1})
   if(hunter===10)d.stage=1
   assert(land(c.x,c.z)&&land(d.x,d.z)&&!land(-2,-1),'dry gap?')
   assert(!landReach213(c,d));assert(!landAlert213(c));assert(!webEat(d,.2));assert.equal(c.b,.8)
  }
  for(const k of [1,3,9,16,17]){
   start();const a=addPatch(k,p),b=k===1?addPatch(2,q):k===3?addPatch(8,q):add(1,q)
   if(k>=9)b.age=15
   let defended=0
   for(let j=0;j<40;j++){a.x=p.x;a.z=p.z;a.hungry=1;defended+=+landAlert213(a);w.day+=.25}
   assert(defended>0&&defended<=8,'over-alert '+k+' '+defended)
  }
  console.log('Land tests passed')
 }
 {
 const left={x:-.08,z:0},right={x:.08,z:0}
 const pairs=[[5,11],[5,20],[5,25],[6,19],[7,11],[7,19],[7,20],[7,22],[7,23],[11,24],[12,19],[20,22],[20,23],[20,24],[21,19],[21,22],[21,24],[25,22],[25,23],[25,24]]
 for(const [prey,hunter] of pairs){
  start();const p=addPatch(prey,left),h=addPatch(hunter,right)
  assert(lakeAlert213(p),prey+' ← '+hunter)
  assert(p.reaction213&&p.reacted213===w.day&&wet(p.x,p.z))
  assert(p.intake213>0&&p.intake213<1)
  if(prey===6||prey===12)assert.equal(p.x,left.x)
  else assert(p.x<left.x&&p.prev20[0]===left.x&&Number.isFinite(p.dir20))
  assert(lakeExposure213(p)>0&&lakeExposure213(p)<1)
  const b=p.b
  webEat(h,.01);assert(p.b<b&&p.b>0)
  w.day+=.25;assert(!lakeAlert213(p))
  w.day+=.25;assert.equal(lakeExposure213(p),1)
  w.day+=.25;p.x=left.x;p.hungry=1;assert(!lakeAlert213(p))
  w.day+=.25;assert(lakeAlert213(p)&&p.intake213>.90)
  start();w.evo.divider=true;buildHabitats()
  const q=addPatch(prey,left),r=addPatch(hunter,right)
  assert(!lakeAlert213(q))
  webEat(r,.01);assert.equal(q.b,.8)
 }
 start();const p=addPatch(7,left),h=addPatch(11,right)
 p.age=3;assert(!lakeAlert213(p));p.age=.2;h.stage=0;assert(!lakeAlert213(p));h.stage=1;assert(lakeAlert213(p))
 start();const q=addPatch(21,left),r=addPatch(23,right)
 assert(!lakeAlert213(q));r.k=22;r.digest211=w.day+1;assert(!lakeAlert213(q));r.digest211=0;r.rest20=true;assert(!lakeAlert213(q))
 start();const snail=addPatch(6,left),duck=stock(1,right)
 duck.e=4;duck.action='休息';assert(!lakeAlert213(snail))
 duck.action='浅水滤食';assert(lakeAlert213(snail))
 webPredators();assert(snail.b<.8)
 console.log('PASS',pairs.length,'aquatic prey/predator pairs, limited exposure with actual predation, recovery, age and feeding state, barrier, duck filtering')
}

 // First encounter must not depend on whether the shellfish was stocked last.
 for(const reverse of [false,true]){
  start()
  const snail=addPatch(6,{x:0,z:0}),turtle=addPatch(19,{x:.12,z:0})
  if(reverse)w.web.patches.reverse()
  const before=ledger()
  webTick()
  assert.equal(snail.reaction213,'缩壳防御')
  assert(turtle.food>0&&turtle.food<.7)
  massCheck(before)
  w.day+=.25
  webTick()
  assert.equal(snail.reaction213,null)
  assert(turtle.food>.7)
 }
 // A fox is standing beyond one clump. Choose a similar, safer patch.
 start()
 const rabbit=add(0,p),fox=add(1,{x:p.x+.88,z:p.z})
 rabbit.e=1;fox.age=15
 sow({x:p.x+.4,z:p.z},0);sow({x:p.x-.46,z:p.z},0)
 const cells=forageGrid(0)
 assert.equal(localForage(rabbit,cells,false,[fox],1),w.plants[1])
 assert.equal(localForage(rabbit,cells,false,[],1),w.plants[0])
 w.plants.pop()
 assert.equal(localForage(rabbit,forageGrid(1),false,[fox],1),w.plants[0])
 console.log('PASS defence before feeding, recovery and risk-sensitive foraging')
 if(!long)return
 const results=[]
 for(let n=1;n<=20;n++){
  start(7140+n)
  w.ctrl.seasons=false
  for(let j=0;j<50;j++){sow(point(),0);w.plants.at(-1).flora=j%2?10:11}
  for(let j=0;j<15;j++)sow(point(),1)
  for(const k of [1,1,1,1,2,3,4,9,9,10,14,15,16,17,18])addPatch(k,point())
  const end={}
  const days=60
  for(let i=0;i<40*days;i++){step();if(i%40===39){
    for(const k of [1,2,3,9,10,14,15,16,17,18]){
     const nd=webMass(k)
     if(nd>.025)end[k]=i/40+.025
     assert(Number.isFinite(nd))
    }
  }}
  results.push(end)
 }
 const summary={}
 for(const k of [1,2,3,9,10,14,15,16,17,18])summary[k]=+(results.reduce((n,e)=>n+(e[k]||0),0)/results.length).toFixed(2)
 console.log('Mean last day present, 20 x 60 days',summary)
}
