// node v214-insects.cjs [--long]   Run against the shipped simulation.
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
 // A larva cannot collect/pollinate independently. Feeding must transfer
 // actual reserves from active family members, with no change to the ledger.
 {
  start()
  const adult=addPatch(0,p),larva=addPatch(0,q,.28)
  breedSmall(adult,larva);larva.stage=1
  const before=ledger(),bite=webEat(larva,.03)
  assert(bite>0&&Math.abs(.8-adult.b-bite)<1e-10)
  massCheck(before)
  adult.winter204=lifeStage(adult)
  addPatch(0,q)
  sow(q,0);const host=w.plants.at(-1);host.flora=10
  assert.equal(webEat(larva,.03),0)
  assert(!host.pollinated)
 }
 // Missing food stalls development, but feeding again permits metamorphosis.
 for(const k of [0,2,10]){
  start();const a=addPatch(k,p);a.stage=1;a.food=0
  for(let i=0;i<140;i++)advanceSmall(a,1,0)
  assert.equal(a.stage,1,'unfed larva '+k)
  a.food=1
  for(let i=0;i<18&&a.stage===1;i++)advanceSmall(a,1,.03)
  assert.equal(a.stage,2,'fed larva '+k)
 }
 // Winter eggs, distant colonies and the opposite side of a divider
 // cannot support newly hatched predators.
 for(const k of [2,10]){
  start();const a=addPatch(k,p),b=addPatch(1,q);b.winter204='\u5375'
  assert(!landNursery214(a));b.winter204=null
  assert.equal(landNursery214(a),b)
  b.x=3;assert(!landNursery214(a))
  w.evo.divider=true;b.x=1;assert(!landNursery214(a))
 }
 // Adult diet and brood needs differ. A bird must actually have eaten insects.
 {
  start()
  const bird=addPatch(18,p);bird.clock=8;w.ctrl.seasons=false
  assert(!breedSeason20(bird))
  addPatch(1,q)
  const before=ledger()
  assert(webEat(bird,.02)>0)
  assert(breedSeason20(bird));massCheck(before)
 }
 {
  start()
  const hedgehog=addPatch(15,p);addPatch(3,q)
  const before=ledger();webTick()
  assert(hedgehog.rest20)
  assert(!Object.keys(w.web.flow).some(s=>s.startsWith(webName(3)+'|'+webName(15)+'|')))
  massCheck(before)
 }
 console.log('PASS brood provisioning, larval diets, egg sites, insect meals, rest, mass balance')
 if(!long)return
 // These mixed gardens measure turnover. Last-positive-day is based on daily
 // snapshots, not a guarantee that any particular taxon must survive.
 for(const bees of [false,true]){
  const cases=20,days=60,observed=[1,2,3,9,10,14,15,16,17,18]
  if(bees)observed.unshift(0)
  const summary=Object.fromEntries(observed.map(k=>[k,{local:0,lastDay:0,presentAtEnd:0,secondAdultGeneration:0}]))
  for(let n=1;n<=cases;n++){
   start(7140+n)
   w.ctrl.seasons=false
   for(let j=0;j<50;j++){sow(point(),0);w.plants.at(-1).flora=j%2?10:11}
   for(let j=0;j<15;j++)sow(point(),1)
   if(bees)for(let j=0;j<3;j++)addPatch(0,point())
   for(const k of [1,1,1,1,2,3,4,9,9,10,14,15,16,17,18])addPatch(k,point())
   const last={},replaced=new Set()
   for(let day=1;day<=days;day++){
    for(let i=0;i<40;i++)step()
    for(const k of observed){
     const mass=webMass(k)
     assert(Number.isFinite(mass)&&mass>=0)
     if(mass>.025)last[k]=day
    }
    for(const a of w.web.patches){
     if(a.generation>=2&&a.stage===adultStage(a.k))replaced.add(a.k)
    }
   }
   for(const k of observed){
    if(w.web.turn214?.[k]?.renewed)summary[k].local++
    summary[k].lastDay+=last[k]||0
    if(last[k]===days)summary[k].presentAtEnd++
    if(replaced.has(k))summary[k].secondAdultGeneration++
   }
  }
  for(const data of Object.values(summary))data.lastDay/=cases
  console.log({bees,cases,days,summary})
 }
}
