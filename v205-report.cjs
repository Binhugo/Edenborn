// Rebuild the matched report after running the two version / two seed matrices.
// No packages required. The previous standalone build supplies the frozen old code.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {execFileSync}=require('node:child_process')
const dir=process.env.RESULTS||'tests-local-205'
const groups=[
 {days:480,seed:50,before:'base',after:'final',cases:["range 20","rim 20","large 20","sparse 12","max 12","big 12","bridge 12","thicket 12","refuge 12","shore 12","islands 8","hard 20","grass 20","wild 16","flowers 16","garden 12","forest 12","wet 8","barrier 8","starve 6","single 6","plant 4"]},
 {days:720,seed:800,before:'oldhold',after:'hold',cases:["large 8","range 8","rim 8","sparse 8","big 8","max 8","thicket 8","bridge 8","refuge 8","shore 8","islands 8","hard 8","grass 8","starve 4","single 4","separated 4"]}
]
const expanded=new Set('large range rim sparse big max bridge thicket refuge shore islands'.split(' '))
const pathOf=(tag,name)=>path.join(dir,tag+'-'+name+'.json')
const running=process.argv.includes('--run')
if(running){
 fs.mkdirSync(dir,{recursive:true})
 for(const g of groups)for(const job of g.cases)for(const old of [true,false]){
  const [name,n]=job.split(' '),tag=old?g.before:g.after
  const dest=pathOf(tag,name)
  console.error(tag,name,n)
  const raw=execFileSync(process.execPath,['v205-sim.cjs',name,n,...(old?['--old']:[])],{
   encoding:'utf8',env:{...process.env,DAYS:g.days,SEED:g.seed,DIAG:'',TRACE:'',DEATHS:''}
  })
  JSON.parse(raw)
  fs.writeFileSync(dest,raw)
 }
}
function get(g,job,old){
 const [name,num]=job.split(' '),n=+num
 const raw=fs.readFileSync(pathOf(old?g.before:g.after,name),'utf8').replace(/^\uFEFF/,'')
 const a=JSON.parse(raw)
 assert.deepEqual([a.scenario,a.N,a.runs.length,a.seedStart,a.days,a.old],[name,n,n,g.seed,g.days,old])
 assert.ok(a.error<1e-4&&Number.isFinite(a.peak))
 const end=a.data[g.days]
 assert.equal(end[0],a.runs.filter(x=>!x.firstGone[0]&&!x.firstGone[1]).length)
 for(const x of a.runs){
  if(['single','separated','starve'].includes(name))assert.equal(x.births[1],0)
  if(name==='plant')assert.equal(x.births[0]+x.births[1],0)
  assert.equal(x.lateRecruits>0,x.lastFoxBirth>g.days-120)
 }
 return a
}
const sum=(arr,f)=>arr.reduce((s,x)=>s+Number(f(x)),0)
const round=v=>Math.round(v*1000)/1000
function summarize(rows,d){
 const r=rows.flatMap(a=>a.runs)
 const both=run=>!run.firstGone[0]&&!run.firstGone[1]
 const count=f=>sum(r,f)
 const outcomes={
  coexist:Object.fromEntries(Object.keys(rows[0].data).map(t=>[t,sum(rows,a=>a.data[t][0])])),
  rabbitsEnd:sum(rows,a=>a.data[d][2]),foxesEnd:sum(rows,a=>a.data[d][3]),
  sameLineageAdultsEnd:count(x=>x.finalPair),
  lateBirth:count(x=>x.lateRecruits>0),
  coexistWithLateBirth:count(x=>both(x)&&x.lateRecruits>0),
  coexistWithPairAndLateBirth:count(x=>both(x)&&x.finalPair&&x.lateRecruits>0),
  meanLast120PairDays:round(count(x=>x.latePairDays)/r.length),
  meanHighestFoxGeneration:round(count(x=>x.foxGen)/r.length),
  births:[0,1].map(i=>count(x=>x.births[i])),
  foxLoss:Object.fromEntries(['age','hunger','stress'].map(k=>[k,count(x=>x.deaths[1][k]||0)])),
  bothInsectsEnd:sum(rows,a=>a.pairs[d]),
  wintersWithBothAtStart:count(x=>x.winters),wintersWithBothAtBothChecks:count(x=>x.overwinter),
  largestLedgerError:Math.max(...rows.map(a=>a.error))
 }
 return outcomes
}
function compare(entries,d){
 const rows=entries.map(([a])=>a),next=entries.map(([,b])=>b)
 const n=sum(rows,a=>a.N),paired=[0,0,0,0]
 for(const [a,b] of entries)for(let j=0;j<a.N;j++){
  const success=x=>!x.firstGone[0]&&!x.firstGone[1]
  paired[(success(a.runs[j])?2:0)+(success(b.runs[j])?1:0)]++
 }
 return {n,paired,before:summarize(rows,d),after:summarize(next,d)}
}
const out={
 description:'Edenborn 2.0.4 vs 2.0.5. Matched start seeds per scenario, 40 ticks/day, closed with support power set to 0. Simulation continued in the closed state after the initial experiment met its goal. No restocking.',
 units:'Counts are runs except for births, deaths, winter observations, means and errors. Same-lineage pair = two connected adults, not a pregnancy. Late = last 120 days. Paired = neither, new only, old only, both versions have rabbits and foxes on the final day.',
 limitations:'Exploratory game scenarios. Reused seeds across habitats are not independent measurements. Only the 720-day panel uses seeds outside the development set. This is not a prediction of real-world persistence.',
 versions:['2.0.4','2.0.5'],panels:[]
}
for(const g of groups){
 const all=g.cases.map(job=>[get(g,job,true),get(g,job,false)])
 const large=all.filter(([x])=>expanded.has(x.scenario))
 const panel={days:g.days,seedStart:g.seed,perVersion:sum(all,([a])=>a.N),largestLedgerError:Math.max(...all.flat().map(a=>a.error)),
  expandedCases:large.map(([x])=>x.scenario),expanded:compare(large,g.days),scenarios:Object.fromEntries(all.map(e=>[e[0].scenario,compare([e],g.days)]))}
 out.panels.push(panel)
 console.log('days',g.days,'per version',panel.perVersion,'largest ledger error',panel.largestLedgerError)
 for(const [name,c] of Object.entries({expanded:panel.expanded,...panel.scenarios})){
  const cells=x=>[x.coexist[g.days],x.sameLineageAdultsEnd,x.coexistWithLateBirth,x.coexistWithPairAndLateBirth,x.rabbitsEnd,x.bothInsectsEnd].join('/')
  console.log(name,c.n,cells(c.before),'->',cells(c.after))
 }
}
out.runs=2*sum(out.panels,p=>p.perVersion)
out.simulatedDays=2*sum(out.panels,p=>p.days*p.perVersion)
fs.writeFileSync('simulation-results-205.json',JSON.stringify(out,null,2)+'\n')

