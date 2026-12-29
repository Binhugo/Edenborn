const fs=require('fs'),assert=require('node:assert/strict')
const old=process.argv.includes('--old')
const scripts=!old?[]:[...fs.readFileSync('Edenborn-V2.0.3.html','utf8').matchAll(/<script>\s*([\s\S]*?)<\/script>/g)].map(m=>m[1])
const src=['eco','cycle','research','evolution','climate','garden','web-eco','succession','long-study','project','console-ui','station','selection'].map(f=>{const s=fs.readFileSync(f+'.js','utf8');return old?scripts.find(x=>x.trim().startsWith(s.trim().slice(0,46))):s}).join('\n')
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
`)(assert)
