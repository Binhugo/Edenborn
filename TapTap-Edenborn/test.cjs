const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const src=f=>fs.readFileSync(path.join(__dirname,'src',f+'.js'),'utf8')
const p=Function(src('progress')+'\nreturn edenProgress')()
const audit=()=>({mode:1,mask:1023,steps:0,exhaust:0})
const g={study:{},streak:0,review:{audit:audit()},lab:{rep:10},evo:{nodes:[{evidence:{}}]},succ:{novel:[{evidence:{}}]}}
const station=[g,{study:{},evo:{nodes:[{tag:1,evidence:{},published:true}]},succ:{novel:[{evidence:{},imported:true}]}}]
assert.deepEqual(p.scores(g.lab,station),[2,10,0])
assert.deepEqual(p.scores(g.lab,station),[2,10,0])
function run(n,used=false,gas=0){
 for(let i=0;i<n;i++){
  g.streak+=.025
  for(const a of [g.review.audit,g.study.twin?.review.audit].filter(Boolean)){a.steps++;p.audit(a,used,gas)}
  p.passed(g)
 }
}
run(39);run(1,true);run(39)
assert.equal(g.lab.edenBest,undefined)
run(41);assert.equal(g.lab.edenBest,2)
run(1,false,1);run(119,false,1);assert.equal(g.lab.edenBest,2)
run(1,false,1);assert.equal(g.lab.edenBest,3)
g.streak=0;g.review.audit=audit();run(80);assert.equal(g.lab.edenBest,3)
g.review.audit.mode=0;run(400);assert.equal(g.lab.edenBest,3)
g.streak=0;g.review.audit=audit();g.study={active:{pair:true},twin:{review:{audit:{...audit(),changed:true}}}}
run(240);assert.equal(g.lab.edenBest,3)
const data={items:station,lab:g.lab}
p.imported(data);assert.deepEqual(p.scores(g.lab,station),[0,0,0])
g.lab.rep+=6;g.succ.novel.push({evidence:{}});assert.deepEqual(p.scores(g.lab,station),[1,6,0])
for(const api of [undefined,{}, {createAchievementManager(){throw Error()}}]){
 const client=Function('globalThis',src('ids')+'\n'+src('services')+'\nreturn edenTap')({tap:api})
 client.saved();client.panel(2);client.panel(3)
}
console.log('PASS 3 rankings, transfers, old imports, support interruption, control group and no SDK')
