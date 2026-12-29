// Deterministic invariants for births, energy, sensing, advice and saves.
const fs=require('fs'),assert=require('node:assert/strict')
const source=f=>fs.readFileSync(f+'.js','utf8')
const modules=['eco','cycle','research','evolution','climate','garden','web-eco','succession','long-study','project','console-ui','station','selection','population']
const src=modules.map(source).join('\n')
Function('assert',src+'\n'+`
let seed=9129;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
function initWorld(){
 fresh([],newLab(),0,true);globes=[w];w.lifeMode=1;buildHabitats()
}
initWorld()
function born(mode){
 initWorld()
 const [a,b]=w.animals.filter(a=>a.k)
 const p={x:-2,z:1}
 assert.ok(land(p.x,p.z))
 Object.assign(a,p,{age:23,ageOffset:0,e:9,strain:0})
 Object.assign(b,p,{age:24,ageOffset:0,e:11})
 if(mode==='barrier'){
  w.evo.divider=true;buildHabitats()
  Object.assign(a,{x:-.15,z:-2});Object.assign(b,{x:.15,z:-2})
 }
 if(mode==='far')Object.assign(b,{x:2.2,z:-1})
 if(mode==='poor')b.e=2
 if(mode==='weak')a.e=2
 if(mode==='stressed')a.strain=.91
 a.brood={sire:parentRecord(b),left:0,limit:4,count:2}
 if(mode==='missing')w.animals=w.animals.filter(x=>x!==b)
 const prev=ledger(),counts=stats().slice(1)
 const old=counts[1],aid=b.e
 reproduction(a,1,w.animals,4,counts)
 const babies=w.animals.filter(x=>x.mother===a.id)
 assert.ok(ledger().every((n,i)=>Math.abs(n-prev[i])<1e-9),'Mass '+mode)
 assert.equal(counts[1]-old,babies.length)
 assert.equal(babies.length,['weak','stressed'].includes(mode)?0:2)
 assert.equal(aid>b.e,mode==='near','Transfer '+mode)
 assert.ok(babies.every(x=>x.e>0&&x.g===a.g+1))
 return babies.reduce((s,x)=>s+x.e,0)
}
const ordinary=born('missing')
for(const label of ['barrier','far','poor'])assert.equal(born(label),ordinary,label)
assert.ok(born('near')>ordinary)
born('weak');born('stressed')
console.log('Litter cost, living parent, range, isolation, stress and energy PASS')
initWorld()
const fox=w.animals.find(a=>a.k)
Object.assign(fox,{x:-2.8,z:-.6})
w.waste=4;trail205({x:2.3,z:-.6},2,fox)
assert.ok(locateRemains205(fox))
assert.ok(!locateRemains205(fox,true))
fox.x=1.9;assert.ok(locateRemains205(fox,true))
w.resources20=[23,20,16,15,14].map(n=>[100,0,n])
assert.match(huntingAdvice205(foxRange205()),/23 只降至 14 只/)
w.resources20=[12,13,13,12,14].map(n=>[100,0,n])
assert.equal(foxRange205().decline,null)
w.animals=w.animals.filter(a=>a.k)
w.web.patches=[]
assert.equal(limits(true).breeding[1],0)
console.log('Travel, declining prey, stable counts and empty food web PASS')
initWorld()
const first=w
first.lab.hold=[{name:'梅花鹿',data:[1,2,3]}]
first.study.twin=JSON.parse(JSON.stringify({...first,study:{control:true,series:[]}}))
fresh(first.papers,first.lab,0,true);globes=[first,w]
const legacy=JSON.stringify({lab:w.lab,papers:w.papers,active:1,items:globes.map(({lab,papers,...local})=>local)},function(key,value){
 return key==='lab'&&this.study?.control?{...value,hold:undefined}:value
})
const a=packStation()
assert.equal(a,legacy)
assert.equal(first.study.twin.lab.hold.length,1)
assert.ok(unpackStation(JSON.parse(a)))
assert.equal(globes[0].lab,globes[1].lab)
assert.equal(globes[0].study.twin.lab.hold,undefined)
assert.equal(w.lab.hold[0].name,'梅花鹿')
assert.equal(w,globes[1])
console.log('Legacy bytes, two worlds, active globe, twin and shared warehouse PASS')
`)(assert)
