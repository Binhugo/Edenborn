// Feeding trials and reproduction constraints in the same simulation as the offline game.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const modules=['eco','cycle','research','evolution','climate','garden','web-eco','succession','long-study','project','console-ui','station','selection']
const src=modules.map(f=>fs.readFileSync(path.join(__dirname,f+'.js'),'utf8')).join('\n')
Function('assert',src+'\n('+suite.toString()+')()')(assert)
function suite(){
 function start(){
  let seed=8
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  fresh([],newLab(),0,true);globes=[w];w.lifeMode=1;w.mode=3;w.ctrl.seasons=false
  w.env.sun=.64;w.env.flux={breath:0,decay:0};w.env.waterTemp=12
  return nearShore().find(p=>height(p.x,p.z)>-.35)
 }
 function balanced(before){assert(ledger().every((v,i)=>Math.abs(v-before[i])<1e-7))}
 const edge=start(),parent=addPatch(23,edge,1.1)
 assert.equal(stage214(parent),'成鱼')
 assert.equal(lakeStatus214(23).food,null)
 parent.clock=14;parent.food=1;parent.hungry=0
 assert(!breeding211(parent))
 sow(edge,0);w.plants.at(-1).flora=7
 assert(breeding211(parent))
 for(const [mode,mask,expect] of [[1,0,1],[5,0,.94],[0,0,.83],[4,0,.74],[2,0,.67],[3,1023,1]]){
  w.lifeMode=mode;w.customRules=mask;assert.equal(prepTime214(),expect)
 }
 w.lifeMode=3;w.customRules=4;w.env.waterTemp=22;assert(!breeding211(parent))
 w.customRules=8;assert(breeding211(parent))
 w.lifeMode=1;assert(!breeding211(parent))
 w.env.waterTemp=12;parent.hungry=1;assert(!breeding211(parent))
 parent.hungry=0
 const room=limits(true).limit[23]
 assert.equal(limits().tiny[23],0)
 for(let i=0;i<9;i++)addPatch(25,edge,1)
 assert.equal(limits(true).limit[23],room)
 assert(limits().tiny[23]>1)
 parent.fed214=.85
 assert(!nurseryBudget214(parent,[parent]))
 const source=addPatch(5,parent)
 assert(nurseryBudget214(parent,[parent]))
 parent.fed214=.1
 assert(!nurseryBudget214(parent,[parent]))
 parent.fed214=.85
 w.web.patches.splice(w.web.patches.indexOf(source),1)
 const before=ledger()
 for(let i=0;i<30&&parent.clock>0;i++)advanceSmall(parent,1,.05)
 const fry=w.web.patches.find(a=>a.parent===parent.id)
 assert(fry&&stage214(fry)==='仔鱼'&&parent.b<1.1)
 assert.equal(w.web.turn214[23].born,1);balanced(before)
 fry.clock=20;assert(!breeding211(fry))
 assert.equal(webEat(fry,.03),0)
 fry.food=0;growFish214(fry,1,1);assert.equal(fry.grow214,0)
 const flea=addPatch(5,fry),food=ledger()
 assert(webEat(fry,.03)>0&&flea.b<.8);balanced(food)
 for(const [g,stage,allowed] of [[0,'仔鱼',[5]],[.3,'幼鱼',[5,7,11,21]],[.8,'亚成鱼',[7,11,20,21,25]],[1,'成鱼',[7,20,25]]]){
  fry.grow214=g
  assert.equal(stage214(fry),stage)
  assert.deepEqual([...diet214(fry)].sort((a,b)=>a-b),allowed)
 }
 assert(!edible214({...fry,grow214:.25},{k:21,b:1,age:4}))
 const left={x:-.25,z:0},right={x:.25,z:0}
 start()
 const pike=addPatch(23,left),prey=addPatch(25,right)
 assert(localLake214(23,[pike])>0)
 w.evo.divider=true;buildHabitats()
 assert.equal(localLake214(23,[pike]),0)
 assert.equal(webEat(pike,.1),0)
 function bite(g,plants){
  start()
  const a=addPatch(23,left),b=addPatch(25,left)
  b.grow214=g
  if(plants){sow(left,0);w.plants.at(-1).flora=7}
  const prev=ledger(),meal=webEat(a,.12)
  balanced(prev)
  return meal
 }
 const exposed=bite(1,false),covered=bite(1,true),hidden=bite(.1,true)
 assert(exposed>covered&&covered>hidden&&hidden>0)
 for(const k of [20,23,25]){
  const site=start(),a=addPatch(k,site)
  w.algae=0;w.pond=[];w.env.waterTemp=22
  const prev=ledger()
  for(let i=0;i<260;i++){w.day+=.25;webTick()}
  assert.equal(webMass(k),0);balanced(prev)
 }
 console.log('PASS fish growth, modes, access, old cohorts, parental mass, shelter and starvation')
}
