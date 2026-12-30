const fs=require('node:fs'),assert=require('node:assert/strict')
const src=['eco','cycle','research','evolution','climate','garden','web-eco','succession','long-study','project','console-ui','station','selection'].map(f=>fs.readFileSync(require('node:path').join(__dirname,f+'.js'),'utf8')).join('\n')
Function('assert',src+'\n('+suite.toString()+')()')(assert)
function suite(){
 function start(){
  let seed=42;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  fresh([],newLab(),0,true);globes=[w];w.lifeMode=1;w.mode=3;w.env.sun=.35;w.garden.haze=0;w.env.flux={breath:0,decay:0}
  w.pond=[];w.web.patches=[];w.animals=[];w.plants=[]
 }
 const dry={x:-2,z:-1},zeroes=[0,0,0,0,0],quota={breeding:[12,12,12,12,12]}
 const decide=(a,k,g)=>chooseActivity(a,k,g,new Map(),zeroes,quota,null,[],1)
 for(const k of [0,4]){
  start();const make=p=>k===0?add(0,dry,p):stock(2,dry,p),dam=make(),kid=make(dam)
  dam.e=7;kid.e=.5;kid.mother=dam.id
  const before=ledger(),group=k===0?w.animals:w.pond
  decide(kid,k,group)
  assert.equal(kid.action,'亲代哺育');assert(dam.e<7&&kid.e>.5)
  assert(ledger().every((v,i)=>Math.abs(v-before[i])<1e-7))
  assert(!nurse214(kid,k,[kid]))
  dam.e=.1;assert(!nurse214(kid,k,group))
  dam.e=7;kid.age=lifeRules[k].adult*.44;assert(!nurse214(kid,k,group))
 }
 console.log('PASS nursing conservation, absent and depleted parent, weaning')
 for(const k of [0,1,2,3,4]){
  start();const strict=breedingReserve203(k);w.lifeMode=3;w.customRules=1023
  assert.equal(breedingReserve203(k),strict)
  for(const mode of [5,0,4,2]){w.lifeMode=mode;assert(breedingReserve203(k)<strict)}
 }
 for(const k of [2,3]){
  start()
  const p=w.cells.find(t=>height(t.x,t.z)<-.55)
  assert(p)
  const a=stock(k-2,p),b=stock(k-2,p)
  w.env.waterTemp=22;a.e=lifeRules[k].food*a.dna[4]*1.04
  a.strain=b.strain=0
  const shore=decide(a,k,w.pond)
  assert(shore&&shore!==b&&height(shore.x,shore.z)>-.31)
  a.age=0;a.ageOffset=0;a.e=1
  const morsel={k:5,b:1,x:p.x,z:p.z}
  w.web.patches.push(morsel)
  assert.equal(decide(a,k,w.pond),morsel)
 }
 console.log('PASS full custom, breeding reserve by mode, seek spawning shore and juvenile food')
 start()
 w.ctrl.seasons=true;w.ctrl.phase=13;assert(!preparing214(1))
 w.ctrl.phase=17.3;assert(preparing214(1))
 const f=add(1,dry);assert(!breedingWindow(f))
 f.e=lifeRules[1].food*f.dna[4]*.65;f.strain=0;f.restHunt=-1
 const r=add(0,{x:-2.4,z:-1})
 assert.equal(decide(f,1,w.animals),r)
 w.ctrl.phase=18;assert(breedingWindow(f))
 console.log('PASS seasonal preparation cannot bypass breeding window')
 function metabolismTrial(e,pace){
  start();const r=add(0,dry)
  r.e=e;r.pace=pace;r.strain=0;r.risk=0
  moveAnimals(.025)
  return e-r.e
 }
 const low=metabolismTrial(.4,0),fed=metabolismTrial(5,0)
 assert(low>0&&low<fed&&low>.87*fed)
 assert(Math.abs(metabolismTrial(.4,2)-metabolismTrial(5,2))<1e-9)
 console.log('PASS partial fasting adaptation, no free sprint',low/fed)
 for(const mode of [0,1,3,4,5]){
  start();w.lifeMode=mode;w.customRules=1023
  const a=add(0,dry);a.e=.03;a.strain=0;a.risk=0
  for(let i=0;i<32;++i){w.day+=.025;moveAnimals(.025)}
  assert.equal(w.animals.length,0)
 }
 console.log('PASS foodless weak individuals can actually starve in every survival preset')
}
