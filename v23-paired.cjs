// Paired diagnostics, not an in-game certificate. Compare the same seed and stock.
// node v23-paired.cjs [source dir] [first index] [count per mix] [days] [open|sealed|both]
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const [dir='.',first='101',count='4',days='240',group='both']=process.argv.slice(2)
const modules=['eco','cycle','research','evolution','climate','garden','web-eco','succession','long-study','project','console-ui','station','selection']
const src=modules.map(f=>fs.readFileSync(path.join(dir,f+'.js'),'utf8')).join('\n')
const opt={first:+first,count:+count,days:+days,group}
for(const n of [opt.first,opt.count,opt.days])assert(Number.isSafeInteger(n)&&n>0)
assert(['open','sealed','both'].includes(group))
Function('assert','opt','lifeFX211',src+'\n('+suite.toString()+')()')(assert,opt,{eat(){}})
function suite(){
 let seed,log
 Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 // Run a single uninterrupted vegetation trial past the observation window.
 // Do not set w.win or disable failure, gas or resource checks.
 duration=()=>opt.days+1
 lifeFX211.die=a=>{
  if(!a.dna&&[20,23,25].includes(a.k))log.loss.push([Math.round(w.day*4)/4,a.k,stage214(a),a.generation||1,a.reason||'',+(a.hungry||0).toFixed(2),+w.env.waterTemp.toFixed(1)])
 }
 for(const mode of [1,5,0])for(const mix of ['base','mixed','rich'])for(let n=opt.first;n<opt.first+opt.count;n++){
  let start
  for(const sealed of [false,true]){
   if(opt.group!=='both'&&sealed!==(opt.group==='sealed'))continue
   seed=n*2;fresh([],newLab(),0,true);globes=[w];w.lifeMode=mode;w.mode=3
   Object.assign(w.ctrl,{seasons:true,heatOn:true,temp:19,swing:7})
   w.env.flux={breath:0,decay:0}
   for(let j=0;j<2;j++)stock(1,waterPoint())
   for(let j=0;j<6;j++){sow(waterPoint(),0);w.plants.at(-1).flora=7}
   for(const k of [5,5,5,5,5,20,20,20,25,25,25,25,21,21,12,13,...(mix==='rich'?[5,5,5,25,25,25,25,25,25,25,20,20,20]:[]),...(mix==='mixed'?[22,23,24]:[23])])addPatch(k,waterPoint())
   const initial=ledger()
   assert.deepEqual(initial,start??=initial)
   log={mode,mix,n,sealed,days:0,loss:[],pikeBorn:0,mature:0,producerDays:0,minO2:100,minDO:1000,drift:0,series:[]}
   if(sealed){w.openPower=0;w.assistMode='off';w.closed=true;w.baseline=stats();w.minimum=w.baseline.slice();beginReview()}
   const mass=k=>+webMass(k).toFixed(3)
   log.prey=[5,20,25].map(k=>({k,initial:mass(k),low:0,back:0,peak:0,end:0}))
   for(let day=1;day<=opt.days;day++){
    for(let j=0;j<40;j++){
     assert.equal(step(),undefined,'unexpected trial stop at '+day)
     if(sealed)assert(w.closed&&!w.win&&!w.review.audit.used&&supportPower()===0)
    }
    const young=w.web.patches.filter(p=>p.k===23&&p.generation>1)
    if(young.length)log.pikeBorn||=day
    if(young.some(a=>stage214(a)==='成鱼'))log.mature||=day
    if(w.algae>.5||w.plants.some(p=>p.b>.08))log.producerDays++
    log.days=day
    log.minO2=Math.min(log.minO2,oxygen());log.minDO=Math.min(log.minDO,wetOxygen())
    log.drift=Math.max(log.drift,...ledger().map((x,i)=>Math.abs(initial[i]-x)))
    assert(log.drift<1e-6)
    for(const p of log.prey){
     const live=mass(p.k)
     if(live<p.initial*.5&&!p.low)p.low=day
     if(p.low&&live>=p.initial*.8&&!p.back)p.back=day
     p.peak=Math.max(p.peak,live);p.end=live
    }
    if(day%12===0)log.series.push([day,mass(5),mass(20),mass(25),mass(23),+w.algae.toFixed(2),+w.waste.toFixed(2),+wetOxygen().toFixed(1)])
   }
   if(sealed)assert.equal(w.review.audit.steps,40*opt.days)
   log.end=[5,20,25,23,22,24].map(mass)
   log.child=w.web.patches.some(p=>p.k===23&&p.generation>1&&p.b>=.04)
   log.renew=w.web.turn214?.[23]?.renewed||0
   log.loss=log.loss.slice(-40)
   console.log(JSON.stringify(log))
  }
 }
}
