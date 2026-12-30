// node v212-balance.cjs [runsPerHabitat] [days] [sourceDirectory] [firstSeed]
// Compare with an earlier game tree by supplying its directory as argument 3.
// The harness only observes behaviour. It does not change decisions, food or RNG draws.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const runs=Number(process.argv[2]||4),days=Number(process.argv[3]||96)
const directory=process.argv[4]||__dirname
const firstSeed=Number(process.argv[5]||50)
for(const n of [runs,days,firstSeed])assert(Number.isSafeInteger(n)&&n>0)
const modules=['eco','cycle','research','evolution','climate','garden','web-eco','succession','long-study','project','console-ui','station','selection']
const src=modules.map(f=>fs.readFileSync(path.join(directory,f+'.js'),'utf8')).join('\n')
Function('assert','runs','days','firstSeed','lifeFX211',src+'\n('+bench.toString()+')()')(assert,runs,days,firstSeed,{})

function bench(){
 let seed,row,recent,targets,flight,nearby,radius,maxError=0
 let lastMeal,activity
 lifeFX211.eat=a=>{
  if(!a.dna||a.wild)return
  if(lastMeal.get(a)!==w.day)row[a.k?'fedF':'fedR']++
  lastMeal.set(a,w.day)
 }
 Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const choose=chooseActivity,recordEvent=lifeEvent
 // Metabolic deaths notify after depletion; hunt deaths notify before the
 // prey's remaining reserves are transferred. Track starvation separately.
 lifeFX211.die=a=>{
  if(a.dna&&!a.wild&&!a.e&&a.strain<1){
   row[a.k?'starvedF':'starvedR']++
   const sample=activity.get(a)
   if(!a.k&&sample&&sample.fled>.3*sample.total)row.frequentlyFled++
  }
 }
 // Count one chase per target per fox. A fresh target or more than .2 days
 // without pursuing it begins a new chase. Include same-tick captures.
 function react(episode){
  if(!episode.reacted){row.reacted++;episode.reacted=true}
 }
 chooseActivity=function(a,k,group,cells,counts,quota){
  const target=choose.apply(this,arguments)
  if(k===0){
   const fleeing=a.action==='警戒逃跑'
   if(fleeing)flight.set(a,w.day)
   // A close encounter with any non-kit fox, including a fed one. A rabbit can
   // already be in flight before the fox actually gives chase.
   const danger=nearest(a,group,b=>b.k===1&&b.e>0&&connected(a,b)&&stageOf(b)!=='幼年',radius)
   if(danger){
    let visit=nearby.get(a)
    if(!visit||w.day-visit.at>.50001){row.close++;nearby.set(a,visit={})}
    visit.at=w.day
    if(fleeing&&!visit.reacted){row.fled++;visit.reacted=true}
   }
  }
  if(k===1&&target?.dna&&target.k===0&&a.action==='追逐猎物'){
   let chase=recent.get(a)
   if(chase?.target!==target||w.day-chase.at>.20001){
    recent.set(a,chase={target,reacted:false})
    const pursued=targets.get(target)||new Map()
    targets.set(target,pursued);pursued.set(a,chase)
    row.chases++
   }
   chase.at=w.day
   if(target.action==='警戒逃跑'||w.day-flight.get(target)<=.20001)react(chase)
  }else if(k===0&&a.action==='警戒逃跑'){
   const pursued=targets.get(a)
   if(pursued)for(const [fox,chase] of pursued){
    if(chase!==recent.get(fox)||w.day-chase.at>.20001)pursued.delete(fox)
    else react(chase)
   }
  }
  return target
 }
 lifeEvent=function(a,text){
  if(a.k===1&&!a.wild&&text.startsWith('捕获兔子 #')){
   row.kills++
   recent.delete(a)
  }
  return recordEvent.apply(this,arguments)
 }
 const checkpoints=[...new Set([24,48,96,days].filter(n=>n<=days))].sort((a,b)=>a-b)
 const rows=[]
 for(const size of [0,2])for(const mode of [0,1]){
  row={size,mode:mode?'hard':'easy',runs,close:0,fled:0,chases:0,reacted:0,kills:0}
  for(const d of checkpoints)row['both'+d]=0
  row.rabbitGone=0;row.foxGone=0;row.finalR=0;row.finalF=0
  Object.assign(row,{starvedR:0,starvedF:0,frequentlyFled:0,fedR:0,fedF:0,rabbitTicks:0,foxTicks:0,escapeTicks:0})
  for(let trial=0;trial<runs;trial++){
   recent=new WeakMap();targets=new WeakMap();flight=new WeakMap();nearby=new WeakMap()
   lastMeal=new WeakMap();activity=new WeakMap()
   seed=firstSeed+trial;fresh([],newLab(),0,true);globes=[w]
   w.mode=3;w.lifeMode=mode
   if(size){enlarge(size,'scale');buildHabitats()}
   radius=.52/scaleWorld()
   w.openPower=0;w.assistMode='off';w.closed=true;w.baseline=stats();beginReview()
   const initial=ledger()
   for(let day=1;day<=days;day++){
    for(let i=0;i<40;i++){
     step()
     for(const a of w.animals){
      if(a.k){row.foxTicks++;continue}
      row.rabbitTicks++
      let recent=activity.get(a)
      if(!recent){recent={total:0,fled:0};activity.set(a,recent)}
      // EMA with a one-day time constant, including newly born animals.
      recent.total=recent.total*.975+1
      recent.fled=recent.fled*.975
      if(a.action==='警戒逃跑'){row.escapeTicks++;recent.fled++}
     }
    }
    assert(w.closed,'globe reopened')
    const error=Math.max(...ledger().map((x,i)=>Math.abs(x-initial[i])))
    assert(error<1e-5,'material ledger drifted')
    maxError=Math.max(error,maxError)
    if(checkpoints.includes(day)){
     const [,r,f]=stats()
     if(r&&f)row['both'+day]++
     if(day===days){
      if(!r)row.rabbitGone++
      if(!f)row.foxGone++
      row.finalR+=r;row.finalF+=f
     }
    }
   }
  }
  assert(row.chases>=row.kills&&row.chases>0,'chase events not observed')
  rows.push(row)
  report(row)
 }
 const total={mode:'all'}
 for(const key of Object.keys(rows[0]))if(key!=='size'&&key!=='mode'){
  total[key]=rows.reduce((sum,r)=>sum+r[key],0)
 }
 report(total)
 function report(r){
  const pct=(n,d)=>d?+(n*100/d).toFixed(1):null
  const rate=(n,t)=>t?+(n*40000/t).toFixed(2):null
  console.log(JSON.stringify({...r,starvedRper1000:rate(r.starvedR,r.rabbitTicks),starvedFper1000:rate(r.starvedF,r.foxTicks),escapePct:pct(r.escapeTicks,r.rabbitTicks),capturePct:pct(r.kills,r.chases),responsePct:pct(r.reacted,r.chases),closeFlightPct:pct(r.fled,r.close)}))
 }
 console.log('Maximum ledger error',maxError)
}
