// node v211-water.cjs         deterministic interactions and conservation
// node v211-water.cjs --long  also run 80 open 60-day trials without player input
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const modules=['eco','cycle','research','evolution','climate','garden','web-eco','succession','long-study','project','console-ui','station','selection']
const source=modules.map(f=>fs.readFileSync(path.join(__dirname,f+'.js'),'utf8')).join('\n')
const counters={meals:{},deaths:{},
 eat(a,id){this.meals[id]=(this.meals[id]||0)+1},
 die(a,id){this.deaths[id]=(this.deaths[id]||0)+1}}
Function('assert','lifeFX211','long',source+'\n('+suite.toString()+')()')(assert,counters,process.argv.includes('--long'))

function suite(){
 let seed,maxError=0
 const seeded=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 function start(n=42){
  seed=n;Math.random=seeded;fresh([],newLab(),0,true);globes=[w]
  w.lifeMode=1;w.mode=3
  Object.assign(w.ctrl,{seasons:false,heatOn:true,temp:20,swing:7})
  w.env.flux={breath:0,decay:0}
  lifeFX211.meals={};lifeFX211.deaths={}
 }
 function checkLedger(before){
  const err=Math.max(...ledger().map((x,i)=>Math.abs(x-before[i])))
  assert.ok(err<1e-6,'C, N, water or gas imbalance: '+err)
  maxError=Math.max(maxError,err)
 }
 start()
 const bank=nearShore().find(p=>height(p.x,p.z)>-.35)
 const left={x:-.25,z:0},right={x:.25,z:0}
 function attack(hunter,victim,young,expected,from=bank,to=bank,size=.8){
  w.pond=[];w.web.patches=[]
  const a=addPatch(hunter,from,size),p=stock(victim,to)
  if(young)p.age=p.ageOffset=0
  const eat='t'+hunter,die='a'+rootType(p)
  const meals=lifeFX211.meals[eat]||0,deaths=lifeFX211.deaths[die]||0
  const before=ledger()
  // A favourable draw tests eligibility only. Long trials use the unforced RNG.
  Math.random=()=>0
  const meal=webEat(a,.05)
  Math.random=seeded
  assert.equal(!w.pond.includes(p),expected,[hunter,victim,young,expected].join('/'))
  assert.equal(meal>0,expected)
  assert.equal(lifeFX211.meals[eat]||0,meals+Number(expected))
  assert.equal(lifeFX211.deaths[die]||0,deaths+Number(expected))
  checkLedger(before)
 }
 attack(22,0,false,true)
 attack(22,1,false,true)
 attack(22,1,true,true)
 attack(23,0,true,true)
 attack(23,1,true,true)
 attack(23,1,false,false)
 attack(23,1,true,false,bank,bank,.45)
 attack(24,0,true,false)
 attack(22,2,true,false)
 w.lifeMode=2
 attack(22,1,true,false)
 attack(23,0,true,false)
 w.lifeMode=3;w.customRules=1023-128
 attack(22,0,true,false)
 w.customRules=1023-512;w.pond=[];w.web.patches=[]
 const bird=addPatch(24,bank),school=addPatch(25,bank,.12)
 assert.equal(webEat(bird,.1),0)
 w.lifeMode=1
 assert.ok(webEat(bird,.1)>0&&school.b<.12)

 // The same two locations first share a pool, then have a divider, then dry land.
 attack(22,0,true,true,left,right)
 w.evo.divider=true;buildHabitats()
 attack(22,0,true,false,left,right)
 w.evo.divider=false
 for(let i=0;i<41;i++)w.edits[i*41+20]=1.7
 measureWater();buildHabitats()
 assert.ok(wet(left.x,left.z)&&wet(right.x,right.z)&&zone(left,true)!==zone(right,true))
 attack(22,0,true,false,left,right)
 start(8)
 const pool=nearShore()[0],pike=addPatch(23,pool,1.1)
 for(let i=0;i<9;i++)addPatch(25,pool,1)
 sow(pool,0);w.plants.at(-1).flora=7
 pike.clock=14;pike.food=1;pike.hungry=0
 w.env.waterTemp=20
 assert.equal(breeding211(pike),false)
 w.env.waterTemp=12
 assert.equal(breeding211(pike),true)
 const before=ledger()
 for(let i=0;i<30&&pike.clock>0;i++)advanceSmall(pike,1,.05)
 const young=w.web.patches.find(a=>a.k===23&&a.parent===pike.id)
 assert.ok(young&&young.generation===2&&zone(young,true)===zone(pike,true)&&cover211(young,1.1))
 checkLedger(before)
 console.log('PASS: diet, age/size, partitions, protection, breeding, events, conservation')
 if(!long)return
 // Replicate each initial lake with all hunters, single hunters, or extra prey.
 const rows=[]
 for(const [group,phase,rich=false] of [
  [[22],null],[[23],null],[[24],null],[[25],null],[[22,23,24],null],
  [[23],0],[[22,23,24],0],[[23],12],[[23],0,true],[[23],12,true]
 ]){
  const row={group:group.map(webName).join('+'),coolStart:phase===null?'-':phase+1,rich,runs:8,spawn:0,koiKills:0,duckKills:0}
  for(let j=1;j<=row.runs;j++){
   start(2*j)
   for(let i=0;i<2;i++)stock(1,waterPoint())
   for(let i=0;i<6;i++){sow(waterPoint(),0);w.plants.at(-1).flora=7}
   for(const k of [5,5,5,5,5,20,20,20,25,25,25,25,21,21,12,13,...(rich?[5,5,5,25,25,25,25,25,25,25,20,20,20]:[]),...group])addPatch(k,waterPoint())
   const before=ledger();let spawn=false
   for(let day=1;day<=60;day++){
    // Match terrain and starting stock. Cool treatment repeats 6 cool
    // days and 18 warm days with the same light and water controls.
    if(phase!==null)w.ctrl.temp=(day-1-phase+24)%24<6?11:20
    for(let tick=0;tick<40;tick++)step()
    if(w.web.patches.some(a=>a.k===23&&a.generation>1))spawn=true
    checkLedger(before)
    if(day%20===0){
     const counts=row[day+'d']??=[0,0,0,0]
     for(const k of [22,23,24,25])counts[k-22]+=Number(webMass(k)>=.04)
    }
   }
   row.spawn+=Number(spawn)
   row.koiKills+=lifeFX211.deaths.a2||0
   row.duckKills+=lifeFX211.deaths.a3||0
  }
  if(group[0]===22||group[0]===23)assert.ok(row.koiKills>0)
  for(const key of ['20d','40d','60d'])row[key]=row[key].join('/')
  rows.push(row)
 }
 assert.ok(rows.some(r=>r.spawn>0),'pike should be able to produce a second generation')
 console.log('Trials with surviving cohorts (otter/pike/kingfisher/medaka)')
 console.table(rows)
 console.log('80 x 60 days. Maximum ledger error:',maxError)
}
