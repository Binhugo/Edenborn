const fs=require('fs'),assert=require('node:assert/strict')
const old=process.argv.includes('--old')
const source=f=>fs.readFileSync(f,'utf8').replace(/\r\n?/g,'\n')
const scripts=old?[...source('Edenborn-V2.0.4.html').matchAll(/<script>\s*([\s\S]*?)<\/script>/g)].map(m=>m[1]):[]
const modules=['eco','cycle','research','evolution','climate','garden','web-eco','succession','long-study','project','console-ui','station','selection','population']
const src=modules.filter(f=>!old||f!=='population').map(f=>{
 const live=source(f+'.js')
 if(!old)return live
 const candidates=scripts.filter(x=>x.trim().startsWith(live.trim().slice(0,46)))
 if(candidates.length!==1)throw Error('Expected one V2.0.4 module for '+f+'.js')
 return candidates[0]
}).join('\n')
Function('assert',src+'\n'+`
let seed=9129;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
function initWorld(){
 fresh([],newLab(),0,true);globes=[w];w.lifeMode=1;buildHabitats()
}
initWorld()
const pos=point();sow(pos,0)
const host=w.plants.at(-1);host.flora=11
const a=addPatch(1,pos),b=addPatch(2,pos)
w.ctrl.seasons=true;w.ctrl.lightOn=true;w.ctrl.light=9;w.ctrl.phase=20
w.env.temp=2;a.clock=2;a.thermal204=2;b.thermal204=2
const original=ledger()
assert.equal(rest204(a,.5),true);assert.equal(lifeStage(a),'卵')
assert.equal(rest204(b,.5),true);assert.equal(b.winter204,'成虫')
for(let i=0;i<6;i++)assert.ok(rest204(a,.6))
let snapshot=JSON.parse(JSON.stringify(a))
assert.equal(snapshot.eggHost204,host.id)
assert.ok(ledger().every((v,i)=>Math.abs(v-original[i])<1e-6))
w.ctrl.phase=3;w.ctrl.light=13;w.env.temp=21
for(let i=0;i<18&&snapshot.winter204;i++)rest204(snapshot,.6)
assert.equal(lifeStage(snapshot),'若蚜')
for(let i=0;i<18&&b.winter204;i++)rest204(b,.6)
assert.equal(b.winter204,undefined)
w.plants.pop()
for(let i=0;i<20;i++)assert.equal(rest204(a,.5),true)
assert.equal(a.winter204,'卵')
console.log('Cold, thaw, missing host and material budget PASS')
initWorld();enlarge(4,'land');buildHabitats()
const detour=[]
for(let j=0;j<100&&!detour.length;j++){
 const source=point(),target=point()
 if(!connected(source,target)||pass204(source,target,habitats[0],zone(source)))continue
 const v=toward204(source,target)
 if(v===target)continue
 assert.ok(zone(v)===zone(source)&&land(v.x,v.z))
 detour.push(v)
}
assert.ok(detour.length)
const walker=w.animals[0]
w.animals=[walker];w.pond=[];w.plants=[]
Object.assign(walker,{x:-2.8,z:-.6,e:4.5,id:1,age:5,ageOffset:0})
for(let n=0;n<12;n++)sow({x:2.3+n*.022,z:-.6},0)
assert.ok(land(walker.x,walker.z)&&land(2.3,-.6))
const dest=disperse204(walker,0,.68)
assert.ok(dest&&dest.x>0)
assert.ok(toggleDivider())
assert.ok(!disperse204(walker,0,.68))
assert.ok(!walker.range204)
for(let i=0;i<240;i++){w.day+=.025;moveAnimals(.025);assert.ok(walker.x<0)}
assert.ok(toggleDivider())
walker.e=5
let visits=0
for(let i=0;i<600;i++){
 w.day+=.025;moveAnimals(.025)
 if(walker.action==='迁往草地')visits++
 assert.ok(land(walker.x,walker.z))
 if(walker.x>1.9)break
}
assert.ok(visits>0&&walker.x>1.9)
console.log('Path around water, divider and actual traversal PASS')
initWorld()
const bug=addPatch(16,point());bug.risk=1.35;bug.reason='空气湿度'
assert.match(alerts().find(t=>t.patchId===bug.id).x,/%$/)
console.log('Humidity unit PASS')
if(typeof lifeSpan205==='function'){
 initWorld()
 const fox=w.animals.find(a=>a.k===1)
 fox.ageOffset=0
 for(const mode of [0,1]){
  w.lifeMode=mode
  fox.age=lifeSpan205(fox)*.71
  assert.equal(stageOf(fox),'成年')
  const share=territoryShare205(fox)
  fox.age=lifeSpan205(fox)*.97
  assert.equal(stageOf(fox),'老年')
  assert.ok(territoryShare205(fox)>share)
 }
 fox.age=25
 const other=w.animals.find(a=>a!==fox&&a.k===1)
 Object.assign(other,{age:25,ageOffset:0,e:10,strain:0,cooldown:0})
 w.web.patches=[];w.plants=[];w.animals=[fox,other];w.pond=[]
 assert.equal(limits(true).breeding[1],0,'No kits without food')
 assert.equal(smallPrey205({k:9,winter204:'卵'}),false)
 assert.equal(smallPrey205({k:16}),true)
 Object.assign(fox,{x:-2.8,z:-.6,e:6,strain:0})
 Object.assign(other,{x:2.3,z:-.6})
 w.waste=4;w.carrion20=3
 const before=ledger()
 decay205(.025)
 assert.deepEqual(before,ledger(),'Legacy marks are not additional mass')
 assert.ok(!morsel205(fox,10))
 trail205(other,2,fox)
 assert.equal(w.remains205.length,1)
 assert.ok(!morsel205(fox,.33))
 w.evo.divider=true;resetIsolation();buildHabitats()
 assert.ok(!morsel205(fox,10))
 assert.ok(!locateRemains205(fox))
 assert.ok(!partnerOf(fox,w.animals))
 const advice=foxRange205(fox.sid)
 assert.ok(advice.split)
 assert.match(huntingAdvice205(advice),/配偶/)
 const held=w.animals
 w.animals=[fox,{k:0,x:other.x,z:other.z,e:1}]
 const blocked=foxRange205()
 assert.equal(blocked.total,1);assert.equal(blocked.available,0)
 assert.match(huntingAdvice205(blocked),/连通陆地/)
 w.animals=held
 assert.equal(localSupply205(0).prey,0)
 w.evo.divider=false;resetIsolation();buildHabitats()
 assert.ok(morsel205(fox,10))
 assert.equal(locateRemains205(fox),w.remains205[0])
 const {x,z}=other
 enlarge(2,'land');buildHabitats()
 assert.match(huntingAdvice205(foxRange205()),/扩建区/)
 assert.ok(Math.abs(w.remains205[0].x-x/moduleScale(w))<1e-6)
 assert.ok(Math.abs(w.remains205[0].z-z/moduleScale(w))<1e-6)
 w.animals=[fox];Object.assign(fox,{x:other.x,z:other.z,e:4})
 const budget=ledger()
 moveAnimals(.025)
 assert.ok(fox.e>4&&w.remains205[0].b<2&&w.waste<4,'Local feeding')
 for(let i=0;i<90;i++)trail205(fox,1)
 assert.equal(w.remains205.length,24)
 decay205(.025)
 assert.ok(w.remains205.reduce((s,p)=>s+p.b,0)<=w.waste+1e-9)
 assert.ok(ledger().every((v,i)=>Math.abs(v-budget[i])<1e-6))
 moveAnimals(.025)
 assert.ok(!fox.brood)
 console.log('Age, no prey, winter eggs, local carcass, divider, resize and ledger PASS')
}
`)(assert)
