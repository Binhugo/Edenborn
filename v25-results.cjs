// Summarise only complete V2.5 test logs. See README for commands.
// --preview checks just the original water cases, land, insects and habitat trials.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const root=process.env.EDEN_LOG_DIR||'tests-local-25',preview=process.argv.includes('--preview')
const median=a=>{
 if(!a.length)return null
 const sorted=a.slice().sort((x,y)=>x-y),n=sorted.length
 return +((sorted[Math.floor((n-1)/2)]+sorted[Math.floor(n/2)])/2).toFixed(2)
}
function read(file){
 const data=fs.readFileSync(path.join(root,file))
 const lines=data.toString(data[0]===255?'utf16le':'utf8').replace(/^\uFEFF/,'').split(/\r?\n/)
 const json=lines.filter(l=>l.startsWith('{')).map(l=>JSON.parse(l))
 assert(json.length&&json.every(l=>!l.error),'invalid log '+file)
 return json
}
const water=a=>{
 const count=fn=>a.filter(fn).length
 const summary={
  trials:a.length,pikeOffspring:count(x=>x.pikeBorn),offspringEverAdult:count(x=>x.mature),
  offspringAtEnd:count(x=>x.child),pikeAtEnd:count(x=>x.end[3]>=.04),
  daphniaAtEnd:count(x=>x.end[0]>=.04),zebrafishAtEnd:count(x=>x.end[1]>=.04),medakaAtEnd:count(x=>x.end[2]>=.04)
 }
 return summary
}
const styles={0:'relaxed',1:'hardcore',5:'advanced'}
function section(a){
 const recovery={}
 for(const [k,name] of [[5,'daphnia'],[20,'zebrafish'],[25,'medaka']]){
  const pops=a.map(r=>r.prey.find(p=>p.k===k))
  const dipped=pops.filter(p=>p.low),back=dipped.filter(p=>p.back)
  assert(!back.some(p=>p.low>=p.back))
  recovery[name]={dipped:dipped.length,recovered:back.length,medianDaysIfRecovered:median(back.map(p=>p.back-p.low))}
 }
 return {
  ...water(a),recovery,anyProducerEveryDay:a.filter(r=>r.producerDays===240).length,
  maxResourceError:Math.max(...a.map(r=>r.drift)),
  byMode:Object.fromEntries(Object.entries(styles).map(([m,name])=>[name,water(a.filter(r=>r.mode===+m))])),
  byStock:Object.fromEntries(['base','mixed','rich'].map(m=>[m,water(a.filter(r=>r.mix===m))]))
 }
}
function waterPair(before,after,start,count){
 const key=r=>[r.mode,r.mix,r.n,r.sealed].join('/')
 const trials=[before,after].map(file=>{
  const rows=read(file+'.jsonl'),m=new Map(rows.map(r=>[key(r),r]))
  assert.equal(rows.length,18*count)
  assert.equal(m.size,rows.length)
  for(let n=start;n<start+count;n++)for(const mode of [1,5,0])for(const mix of ['base','mixed','rich'])for(const sealed of [false,true]){
   const r=m.get(key({n,mode,mix,sealed}))
   assert(r&&r.days===240&&r.drift<1e-6&&r.series.length===20,key({n,mode,mix,sealed}))
   assert(!r.mature||r.mature>=r.pikeBorn)
   assert(!r.child||r.pikeBorn)
  }
  return m
 })
 const out={indices:[start,start+count-1],daysPerTrial:240}
 for(const sealed of [false,true]){
  const [old,now]=trials.map(m=>[...m.values()].filter(r=>r.sealed===sealed))
  const paired={}
  const present={offspring:r=>r.child,zebrafish:r=>r.end[1]>=.04,medaka:r=>r.end[2]>=.04,daphnia:r=>r.end[0]>=.04}
  for(const [name,check] of Object.entries(present)){
   const change={gained:0,lost:0,both:0,neither:0}
   for(const r of old){
    const q=trials[1].get(key(r))
    assert.deepEqual(r.prey.map(p=>p.initial),q.prey.map(p=>p.initial))
    change[check(r)?(check(q)?'both':'lost'):(check(q)?'gained':'neither')]++
   }
   paired[name]=change
  }
  out[sealed?'sealedNoAssist':'open']={v2015:section(old),v250:section(now),paired}
 }
 return out
}
function soak(span=3600,reference=[]){
 const tests=[],ref=[]
 const long=span===3600,prefix=long?'':'shipping/'
 for(const device of ['desktop','phone'])for(const speed of [1,8]){
  const [init,...rows]=read(prefix+'soak-'+device+'-'+speed+'-'+span+'.jsonl')
  const r=rows.at(-1)
  assert.equal(init.speed,speed);assert.equal(init.device,device)
  assert.deepEqual(init.count,[375,78,130])
  assert.equal(init.normal,false);assert.equal(init.cpu,1)
  assert.equal(init.seed,1713004723);assert.equal(init.randomState,4267902580)
  assert.deepEqual(init.dim,device==='phone'?[844,390,2]:[1920,1080,1])
  assert.equal(init.phone,device==='phone')
  assert(rows.length>=span/60&&r.seconds>=span&&r.fps>0&&r.glError===0&&!r.contextLost&&r.controlCount>0)
  assert(rows.every(x=>!x.lost&&!x.hidden&&!x.blocked&&x.drift<1e-5&&Math.abs(x.ticks-x.days*40)<1))
  assert(r.hashes.length>=(long?80:10),'incomplete trajectory')
  assert.equal(r.hashes.length,Math.min(90,Math.floor(r.ticks/200)))
  assert(r.hashes.every((row,i)=>row.length===13&&row.every(Number.isFinite)&&row[0]===(i+1)*200&&(row[12]>>>0)===row[12]))
  if(!long){
   const baseline=reference[tests.length],n=Math.min(baseline.length,r.hashes.length)
   assert.deepEqual(r.hashes.slice(0,n),baseline.slice(0,n),'shipping trajectory '+device+' '+speed)
  }else reference.push(r.hashes)
  ref.push(r.hashes)
  const heap=rows.map(x=>x.heapMB)
  tests.push({
   device,speed,viewportAndDpr:init.dim,driver:init.driver,seconds:r.seconds,ticks:r.ticks,days:r.days,
   averageRafHz:r.fps,frameP95ms:r.frameP95,frameP99ms:r.frameP99,framesOver100ms:r.slow,maxIntervalMs:r.max,
   inputEvents:r.controlCount,toNextFrameMedianMs:r.controlMedian,toNextFrameP95ms:r.controlP95,
   heapMiB:{...(long?{firstTenMedian:median(heap.slice(1,11)),lastTenMedian:median(heap.slice(-11,-1))}:{}),peak:Math.max(...heap),afterExplicitGC:r.heapMB},
   checkpoints:r.hashes.length,
   lastCounts:r.count,finalGpuObjects:r.gpu,contextLosses:r.lost,glError:r.glError,
   capSeconds:r.capSeconds,maxResourceError:r.drift
  })
 }
 const common=Math.min(...ref.map(rows=>rows.length))
 for(const a of ref)for(const b of ref){
  const n=Math.min(a.length,b.length)
  assert.deepEqual(a.slice(0,n),b.slice(0,n))
 }
 return {initial:[375,78,130],initialRandomState:4267902580,compareEveryTicks:200,commonSnapshots:common,lastMatchDay:common*5,tests}
}
const report={
 version:'2.5.0',node:process.version,reference:'2.0.15',ticksPerDay:40,
 notes:[
  'Seeded scenario diagnostics, not a proof of balance, emulated phone tests are not physical phone measurements.',
  'Mass >= 0.04 on day 240 counts a prey species as present. A pike descendant requires one patch of generation > 1 and mass >= 0.04.',
  'Offspring reaching adulthood at any time and offspring still present on day 240 are separate observations.',
  'Recovery starts at first daily biomass below 50% of initial and ends at first later value >= 80%. Medians omit unrecovered trials.',
  'Mixed includes pike, otter and kingfisher. Rich adds prey. Sealed trials disable active support, leaving climate simulation on.',
  'Raf intervals measure browser callbacks, not presented frames. Input is pointerdown to the next animation callback, not display latency.',
  'Minute samples include GC cycles. Chrome desktop and touch emulation shared a GPU during the long runs.',
  'soak: 60 minutes per case on the final builds. shipping: sequential repeats of 8 minutes each. Compared every matched checkpoint (up to day 450), including each globe RNG state.'
 ],
 original:waterPair('old25','final25',101,4),
 land:read('land.log'),insects:read('insects.log'),gerbilHabitats:read('habitat.log')
}
assert.deepEqual(report.land.map(r=>[r.mode,r.runs,r.days]),[[1,6,144],[0,6,144]])
assert(report.insects.length===2&&report.insects.every(r=>r.n===8&&r.years===5&&r.worst<1e-6))
assert(report.gerbilHabitats.length===2&&report.gerbilHabitats.every(r=>r.n===8&&r.drift<1e-6))
if(!preview){
 report.holdout=waterPair('extraOld','extraFinal',401,16)
 const ref=[]
 report.soak=soak(3600,ref)
 report.shipping=soak(480,ref)
 const stressName='soak-phone-8-125-cpu4.jsonl'
 function phoneStress(file,speed,preset){
  const [init,...records]=read(file),last=records.at(-1)
  assert.equal(init.cpu,4);assert.equal(init.speed,speed);assert.equal(init.phone,true)
  assert.equal(init.quality||'auto',preset)
  assert.equal(init.randomState,report.soak.initialRandomState)
  assert(last.seconds>=125&&last.controlCount>0&&last.hashes.length>0)
  assert(last.glError===0&&!last.contextLost&&records.every(x=>!x.lost&&!x.hidden&&!x.blocked&&x.drift<1e-5))
  assert.deepEqual(last.hashes,ref[3].slice(0,last.hashes.length))
  return {device:init.device,quality:preset,viewportAndDpr:init.dim,speed:init.speed,cpuLimit:init.cpu,
   seconds:last.seconds,days:last.days,averageRafHz:last.fps,frameP95ms:last.frameP95,framesOver100ms:last.slow,
   inputEvents:last.controlCount,toNextFrameMedianMs:last.controlMedian,toNextFrameP95ms:last.controlP95,
   capSeconds:last.capSeconds,checkpoints:last.hashes.length,maxResourceError:last.drift}
 }
 if(fs.existsSync(path.join(root,stressName)))report.cpuStress=phoneStress(stressName,8,'auto')
 if(fs.existsSync(path.join(root,'quality/soak-phone-1-125-cpu4.jsonl'))){
  report.phoneQuality=[]
  for(const preset of ['auto','fast'])for(const speed of [1,8]){
   const file='quality/soak-phone-'+speed+'-125-cpu4'+(preset==='fast'?'-fast':'')+'.jsonl'
   report.phoneQuality.push(phoneStress(file,speed,preset))
  }
 }
 fs.writeFileSync('simulation-results-250.json',JSON.stringify(report,null,2)+'\n')
}
for(const group of ['original','holdout'])if(report[group])for(const setting of ['open','sealedNoAssist']){
 const {v2015:a,v250:b}=report[group][setting]
 console.log(group,setting,b.trials,'pike adult/descendant, zebra, medaka, daphnia',
  ...['offspringEverAdult','offspringAtEnd','zebrafishAtEnd','medakaAtEnd','daphniaAtEnd'].map(k=>a[k]+'->'+b[k]))
}
if(report.soak)console.log('Matched across all devices and speeds until day',report.soak.lastMatchDay,'and day',report.shipping.lastMatchDay,'in the short runs')
