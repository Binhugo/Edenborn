const fs=require('fs'),assert=require('node:assert/strict')
const old=process.argv.includes('--old')
const source=f=>fs.readFileSync(f,'utf8').replace(/\r\n?/g,'\n')
const scripts=old?[...source('Edenborn-V2.0.5.html').matchAll(/<script>\s*([\s\S]*?)<\/script>/g)].map(m=>m[1]):[]
const modules=['eco','cycle','research','evolution','climate','garden','web-eco','succession','long-study','project','console-ui','station','selection']
const src=modules.map(f=>{
 const live=source(f+'.js')
 if(!old)return live
 const candidates=scripts.filter(x=>x.trim().startsWith(live.trim().slice(0,46)))
 if(candidates.length!==1)throw Error('Expected one V2.0.5 module for '+f+'.js')
 return candidates[0]
}).join('\n')
Function('assert',src+'\n'+`
const days=Number(process.env.DAYS||480);let seed=0;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const scenario=process.argv[2]||'grass',N=Number(process.argv[3]||12)
if(!Number.isInteger(days)||days<1||!Number.isInteger(N)||N<1)throw Error("Positive integer days and runs required")
const trials=['grass','wild','flowers','large','range','rim','hard','garden','forest','barrier','starve','plant','wet','nohost','coldbed','barebed','pond','warm','dense','dry','cold','orchard','view','big','max','bridge','thicket','sparse','refuge','single','shore','islands','separated','hedge','thin','pair','mild','pack','turf','quiet','dryland']
if(!trials.includes(scenario))throw Error('Unknown scenario')
const incr=(o,k)=>o[k]=(o[k]||0)+1
const mature=a=>stageOf(a)==='成年'
function breedingPairs(foxes){
 return foxes.some((a,i)=>mature(a)&&foxes.some((b,j)=>i<j&&b.sid===a.sid&&mature(b)&&connected(a,b)))
}
let data={},peak=0,error=0,pairs={},runs=[]
const cv=arr=>{
 const mean=arr.reduce((a,b)=>a+b,0)/arr.length
 return mean?Math.sqrt(arr.reduce((a,b)=>a+(b-mean)**2,0)/arr.length)/mean:null
}
const r3=n=>n==null?null:+n.toFixed(4)
for(let i=0;i<N;i++){
 seed=i+Number(process.env.SEED||50);fresh([],newLab(),0,true);globes=[w]
 w.mode=3;w.lifeMode=['hard','wild','range','big','max','bridge','thicket','sparse','refuge','islands','hedge','thin','pair','mild','pack','turf','quiet','dryland'].includes(scenario)?1:scenario==='view'?2:0
 if(scenario==='mild')w.ctrl.seasons=false
 if(scenario==='thin'||scenario==='pair'||scenario==='hedge'){
  const keep=scenario==='thin'?7:scenario==='pair'?2:10
  w.animals=w.animals.filter((a,j)=>a.k===1||j<keep)
 }
 if(scenario==='hedge'){
  for(let j=0;j<24;j++){sow(point(),0);w.plants.at(-1).flora=j%4===0?10:11}
  for(const k of [3,4,9,0])addPatch(k,point())
 }
 if(scenario==='pack')for(let j=0;j<4;j++)add(1,point())
 if(scenario==='turf')for(let j=0;j<24;j++)sow(point(),0)
 if(scenario==='quiet'){w.animals=w.animals.filter(a=>!a.k)}
 if(scenario==='dryland'){w.ctrl.temp=32;w.ctrl.heatOn=true;w.ctrl.swing=10;w.env.ground=12;w.env.lake=5;w.env.vapor=5}
 if(scenario==='large'){enlarge(2,"scale");buildHabitats()}
 if(['garden','orchard','wild','flowers','coldbed','barebed'].includes(scenario)){
 if(scenario==='orchard'){w.ctrl.heatOn=true;w.ctrl.temp=21;w.ctrl.swing=6}

 w.ctrl.seasons=!!(scenario==='wild'||['flowers','barebed','coldbed'].includes(scenario))
 for(let j=0;j<18;j++){sow(point(),0);w.plants.at(-1).flora=j%2?10:11}
 for(const k of [1,1,1,1,2,3,4,14])addPatch(k,point())
}
if(scenario==='pond'||scenario==='warm'){
 if(scenario==='warm'){w.ctrl.heatOn=true;w.ctrl.temp=22;w.ctrl.swing=6}

 w.ctrl.seasons=false
 for(const k of [5,6,12,13,21])addPatch(k,waterPoint())
}
if(scenario==='starve'){w.animals=w.animals.filter(a=>a.k);addPatch(2,point())}
if(scenario==='plant'){w.animals=[];w.pond=[]}
 if(scenario==='wet')for(const k of [5,6,12,13,19,20,21])addPatch(k,waterPoint())
 if(scenario==='forest'){for(let j=0;j<22;j++)sow(point(),1);for(const k of [3,9,14,15,16,17,18])addPatch(k,point())}
 if(scenario==='dense'){for(let j=0;j<135;j++)sow(point(),0);for(let j=0;j<23;j++)add(0,point())}
 if(scenario==='dry'||scenario==='cold'){w.ctrl.heatOn=true;w.ctrl.temp=scenario==='dry'?29:7;if(scenario==='dry'){w.env.ground=17;w.env.lake=24;w.env.vapor=6}w.ctrl.swing=8}
 if(scenario==='range'||scenario==='rim'){
  enlarge(4,'land')
  for(let j=0;j<100;j++){let p=point();if(Math.hypot(p.x,p.z)>2.35)sow(p,j%8===0?1:0)}
  buildHabitats()
 }
 if(['big','max','bridge','thicket','sparse','refuge','shore','islands'].includes(scenario)){
  const size=scenario==='max'?10:scenario==='big'?6:4
  enlarge(size,scenario==='big'?'scale':'land')
  const count=({big:120,max:235,bridge:148,thicket:140,sparse:0,refuge:106,shore:70,islands:70})[scenario]
  for(let j=0;j<count;j++){
   const p=point()
   if(scenario==='bridge'&&j%2===0){
    const theta=(j%4===0?1:-1)*Math.PI/2
    const x=Math.sin(theta)*(.95+2.8*R()),z=R()*.84-.42
    if(land(x,z)){p.x=x;p.z=z}
   }
   sow(p,j%(scenario==='thicket'?3:14)===0?1:0)
   if(j%5===1)w.plants.at(-1).flora=11
  }
  if(['thicket','refuge','big','bridge','max'].includes(scenario))for(const k of [3,4,9,9,16,16,17,17])addPatch(k,point())
  if(scenario==='refuge')for(let j=0;j<12;j++)add(0,point())
  if(scenario==='islands')w.evo.divider=true
  buildHabitats()
 }
 if(scenario==='separated'){
  w.evo.divider=true;resetIsolation()
  const foxes=w.animals.filter(a=>a.k===1)
  assert.equal(foxes.length,2)
  for(let j=0;j<2;j++){
   const fox=foxes[j];let p=point()
   for(let i=0;i<100&&((p.x<0)!==(j===0));i++)p=point()
   fox.x=p.x;fox.z=p.z
  }
  assert(!sameSide(...foxes));buildHabitats()
 }
 if(scenario==='single')w.animals.splice(w.animals.findIndex(a=>a.k===1),1)
 if(scenario==='barebed')w.plants=w.plants.filter(p=>!p.k)
 if(scenario==='coldbed'){w.ctrl.temp=6;w.ctrl.heatOn=true;w.ctrl.swing=3}
 if(scenario==='starve')w.plants=w.plants.filter(p=>!flower(p))
 if(scenario==='nohost'){addPatch(1,point());addPatch(2,point())}
 if(scenario==='barrier'){w.evo.divider=true;resetIsolation()}
 w.openPower=0;w.assistMode='off';w.closed=true;w.baseline=stats();beginReview()
 const initial=ledger(),series=[[],[],[],[]],firstGone=[null,null,null,null],movers=new Set()
 const initPos=new Map(w.animals.map(a=>[a.id,{x:a.x,z:a.z}]))
 const deaths=[{},{}],births=[0,0],actors=[{},{}],blocked=[{},{}],aliveDays=[0,0],ageSums=[0,0],idSet=new Set(w.animals.map(a=>a.id))
 let lastFoxBirth=0,pairDays=0,latePairDays=0,lateRecruits=0,foxAdults=0,finalPair=false
 let winters=0,overwinter=0,winterStart=false,foxGen=1,aphidGen=0,beetleGen=0
 for(let t=1;t<=days*40;t++){
 const temp=w.env.temp,pre=w.animals
 if(process.env.DIAG)for(const a of pre)a._reserve=a.e
 step()
 for(const a of pre)if(a.e<=0){
  const age=a.age+a.ageOffset
  const cause=age>=lifeRules[a.k].old*(a.longevity196||1)*(detailedNeeds()?1:1.12)?'age':a.strain>=1?'stress':a.k?'hunger':process.env.DIAG&&a._reserve>.1?'hunt':'other'
  incr(deaths[a.k],cause)
  if(process.env.DEATHS)console.error('death',w.day,a.k,cause,a.id,a.g,Math.round(age),a.action,a._reserve?.toFixed(2),a.x.toFixed(2),a.z.toFixed(2))
 }
 for(const a of w.animals)if(!idSet.has(a.id)){
  idSet.add(a.id);births[a.k]++
  if(a.k){lastFoxBirth=w.day;if(w.day>days-120)lateRecruits++}
 }
 peak=Math.max(peak,Math.abs(w.env.temp-temp))
 if(t%40)continue
 if(!w.closed)throw Error('Opened unexpectedly')
 const day=t/40,nums=stats(),m1=webMass(1),m2=webMass(2)
 const foxes=w.animals.filter(a=>a.k)
 if(process.env.FOX&&foxes.length&&day%Number(process.env.FOX)===0){
 const l=limits(),margin=l.breeding[1],err=a=>barrier194(a,1,margin,foxes.length)
 console.error([day,season(),nums[0],nums[1],l.landArea.toFixed(2),l.animal[1],margin,foxes.map(a=>[a.id,Math.round(100*(a.age+a.ageOffset)/lifeSpan205(a)),Math.round(100*a.e/lifeRules[1].food/a.dna[4]),Math.round(a.thirst*100),Math.round(a.risk*100),a.brood?'孕':(err(a)||'就绪'),a.action].join(',')).join('/')].join(' '))
 }
 finalPair=breedingPairs(foxes)
 if(finalPair){pairDays++;if(day>days-120)latePairDays++}
 foxAdults=foxes.filter(mature).length
 if(process.env.DIAG){
  const l=limits()
  for(const a of w.animals){
   const k=a.k;aliveDays[k]++;ageSums[k]+=a.age+a.ageOffset;incr(actors[k],a.action)
   const why=barrier194(a,k,l.breeding[k],nums[k+1])
   incr(blocked[k],a.brood?'gestating':why||(partnerOf(a,w.animals)?'eligible':'noMate'))
  }
 }
 const vals=[nums[1],nums[2],m1,m2]
 for(let j=0;j<4;j++){
  if(vals[j]<.04)firstGone[j]??=day
  if(firstGone[j]&&vals[j]>=.04&&j<2)throw Error('spontaneous recovery')
  if(!firstGone[j])series[j].push(vals[j])
 }
 for(const a of w.animals){
  if(a.k){foxGen=Math.max(foxGen,a.g)}
  const home=initPos.get(a.id)
  if(home&&dist(a,home)>.8&&Math.hypot(a.x,a.z)>2.36)movers.add(a.id)
 }
 for(const a of w.web.patches)if(a.k===1)aphidGen=Math.max(aphidGen,a.generation);else if(a.k===2)beetleGen=Math.max(beetleGen,a.generation)
 if(w.ctrl.seasons&&day%24===18&&m1>=.04&&m2>=.04){winterStart=true;winters++}
 if(day%24===0&&winterStart){if(m1>=.04&&m2>=.04)overwinter++;winterStart=false}
 if(process.env.TRACE&&t%(40*Number(process.env.TRACE))===0){
 const adults=w.animals.filter(a=>stageOf(a)==='成年')
 console.error(t/40,stats().slice(0,3).join(),adults.filter(a=>!a.k).length,adults.filter(a=>a.k).length,[webMass(1),webMass(2),webMass(17),w.env.temp,humidity(),limits().breeding[0],limits().breeding[1],w.soil,w.env.co2].map(n=>+n.toFixed(1)).join(),w.plants.filter(aphidHost).length)
 }
 if(creatures().concat(w.web.patches).some(a=>!Number.isFinite(a.x+a.z+(a.e??a.b))))throw Error('position')
 const delta=Math.max(...ledger().map((v,j)=>Math.abs(v-initial[j])))
 if(!(delta<.0001))throw Error([scenario,i,t,delta])
 error=Math.max(error,delta)
 if([24,72,120,240,360,480,720,days].includes(t/40)){
 pairs[t/40]=(pairs[t/40]||0)+Number(webMass(1)>=.04&&webMass(2)>=.04)
 const types=activeTaxa(),[g,r,f,k]=stats(),row=data[t/40]??=Array(29).fill(0)
 ;[r>0&&f>0,g>0,r>0,f>0,k>0,types.size, ...taxa.map((_,k)=>types.has(k)),w.animals.some(a=>a.k&&a.g>2)].forEach((v,j)=>row[j]+=+v)
 }
 }
 if(['single','separated'].includes(scenario))assert.equal(births[1],0,'Unexpected fox birth '+scenario)
 runs.push({firstGone,births,deaths,pairDays,latePairDays,lastFoxBirth,lateRecruits,finalPair,foxAdults,...(process.env.DIAG?{actors,blocked,aliveDays,ageSums}:{}),winters,overwinter,foxGen,aphidGen,beetleGen,moved:movers.size,cv:series.map(a=>r3(cv(a)))})
}
console.log(JSON.stringify({scenario,N,days,runs,pairs,seedStart:Number(process.env.SEED||50),old:process.argv.includes('--old'),data,peak,error}))
`)(assert)
