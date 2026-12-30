// node v215-insects.cjs [runs per scenario] [whole game years] [source folder]
// Use the same CLI and seeds with a previous source folder to compare.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const modules=['eco','cycle','research','evolution','climate','garden','web-eco','succession','long-study','project','console-ui','station','selection']
const [n='8',y='5',dir=__dirname]=process.argv.slice(2)
const opt={n:+n,years:+y}
assert(Object.values(opt).every(v=>Number.isSafeInteger(v)&&v>0))
const src=modules.map(f=>fs.readFileSync(path.join(dir,f+'.js'),'utf8')).join('\n')
Function('assert','opt',src+'\n('+suite.toString()+')()')(assert,opt)
function suite(){
 function start(n=42){
  let seed=n
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  fresh([],newLab(),0,true);globes=[w];w.lifeMode=1;w.mode=3;w.env.sun=.35;w.garden.haze=0;w.env.flux={breath:0,decay:0}
  w.pond=[];w.web.patches=[];w.animals=[];w.plants=[]
  Object.assign(w.ctrl,{seasons:true,heatOn:true,temp:19,swing:7})
 }
 // Run mechanism assertions on the new release only. Comparisons with
 // older source folders should execute the exact same starting scenarios.
 if(typeof hedgehogRest215==='function'){
  const p={x:-2,z:-1},q={x:-2.2,z:-1}
  start();w.waste=40;w.env.temp=1
  const h=addPatch(15,p),before=ledger(),old=h.b
  h.clock=3;h.thermal204=17
  assert(!hedgehogRest215(h),'one cold night should not induce torpor')
  h.thermal204=5
  webTick()
  assert(h.winter204&&h.rest20&&h.b<old&&h.clock===3,'dormancy must cost energy and suspend reproduction')
  assert(ledger().every((v,i)=>Math.abs(v-before[i])<1e-7))
  const saved=JSON.parse(JSON.stringify(h));w.env.temp=25
  for(let j=0;j<8;j++)hedgehogRest215(saved)
  assert(!saved.winter204,'spring emergence from saved dormant state')
  w.waste=0;w.env.temp=2;h.thermal204=3
  assert(!hedgehogRest215(h),'exposed site')
  start();w.env.temp=4;w.waste=35
  const fly=addPatch(10,p)
  assert(rest204(fly,groundCover213(fly))&&fly.winter204==='成虫')
  assert(!localHunter213(fly,1))
  assert.equal(webEat(fly,.02),0)
  w.env.temp=22
  for(let j=0;j<10&&fly.winter204;j++)rest204(fly,groundCover213(fly))
  assert(!fly.winter204)
  function meal(k){
   start();w.env.temp=20
   const larva=addPatch(10,p);larva.stage=1
   addPatch(1,q,.3)
   const rival=addPatch(2,k==='far'?{x:2,z:-1}:p)
   if(k==='asleep')rival.winter204='成虫'
   const prev=ledger(),bite=webEat(larva,.05)
   assert(ledger().every((v,i)=>Math.abs(v-prev[i])<1e-7))
   return bite
  }
  const near=meal('near'),far=meal('far')
  assert(near>0&&far>near&&Math.abs(far-meal('asleep'))<1e-10,'local competitor effect')
  start();const a=addPatch(15,p)
  addPatch(3,q,.08)
  const worms=addPatch(3,{x:-2.7,z:-1},1.2)
  assert.equal(hedgehogTarget215(a),worms)
  start();w.env.temp=20;w.env.sun=0
  addPatch(15,p,.3)
  for(let i=0;i<200;i++){w.day+=.25;webTick()}
  assert.equal(webMass(15),0,'a foodless hedgehog population can disappear')
  console.log('PASS winter reserves, emergence, warm starvation, hunting and local competition')
 }
 let worst=0
 for(const mixed of [false,true]){
  const obs=[0,1,2,3,9,10,...(mixed?[14,15,16,17,18]:[])]
  const rows=Object.fromEntries(obs.map(k=>[k,{k,winters:0,firstSummer:0,adults:0,active:0,atEnd:0,woke:0,meanLast:0}]))
  for(let i=0;i<opt.n;i++){
   start(7151+i)
   for(let j=0;j<50;j++){sow(point(),0);w.plants.at(-1).flora=j%2?10:11}
   for(let j=0;j<15;j++)sow(point(),1)
   for(const k of [0,0,0,1,1,1,1,2,3,4,9,9,10,...(mixed?[14,15,16,17,18]:[])])addPatch(k,point())
   const before=ledger(),last={},grown=new Set(),slept=new Set(),woke=new Set()
   for(let day=1;day<=opt.years*24;day++){
    for(let j=0;j<40;j++)step()
    worst=Math.max(worst,...ledger().map((v,j)=>Math.abs(v-before[j])))
    assert(worst<1e-6,'ledger drift')
    for(const a of w.web.patches){
     if(!rows[a.k])continue
     assert(a.b>0&&Number.isFinite(a.b))
     last[a.k]=day
     if(a.winter204)slept.add(a.id)
     else if(slept.has(a.id))woke.add(a.k)
     if(a.generation>=2&&a.stage===adultStage(a.k)&&!a.winter204)grown.add(a.k)
    }
    if(day%24===0)for(const k of obs)if(last[k]===day){
     rows[k].winters++
     if(day===opt.years*24)rows[k].atEnd++
    }
    if(day%24===12)for(const k of obs)if(w.web.patches.some(a=>a.k===k&&!a.winter204&&a.food>.25)){
     if(day===36)rows[k].firstSummer++
     if(day===(opt.years-1)*24+12)rows[k].active++
    }
   }
   for(const k of obs){
    rows[k].meanLast+=(last[k]||0)/opt.n
    if(grown.has(k))rows[k].adults++
    if(woke.has(k))rows[k].woke++
   }
  }
  console.log(JSON.stringify({mixed,...opt,worst,rows}))
 }
}
