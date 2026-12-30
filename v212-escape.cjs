// Run with node v212-escape.cjs. Runs the live simulation modules in isolation.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const modules=['eco','cycle','research','evolution','climate','garden','web-eco','succession','long-study','project','console-ui','station','selection']
const src=modules.map(f=>fs.readFileSync(path.join(__dirname,f+'.js'),'utf8')).join('\n')
Function('assert',src+'\n('+suite.toString()+')()')(assert)
function suite(){
 function start(n=42){
  let seed=n
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  fresh([],newLab(),0,true);globes=[w];w.lifeMode=1;w.mode=3;w.env.sun=.35;w.garden.haze=0;w.env.flux={breath:0,decay:0}
  w.pond=[];w.web.patches=[];w.animals=[];w.plants=[]
 }
 const tick=(n=1)=>{for(let i=0;i<n;i++){w.day=Math.round((w.day+.025)*40)/40;moveAnimals(.025)}}
 function pair(mode,x=-2,z=-1,dx=-.42){
  start();w.lifeMode=mode;w.customRules=1023-128
  const r=add(0,{x,z}),f=add(1,{x:x+dx,z})
  for(const a of [r,f]){
   a.ageOffset=10;a.cooldown=5;a.stamina=1;a.dir=-Math.PI/2
   assert(land(a.x,a.z))
  }
  f.e=14;f.action='休息';f.restHunt=10
  r.e=3;sow(r,0);r.action='吃草';r.pace=0;r.heading196=r.dir;intentions.set(r,w.plants[0])
  return [r,f]
 }
 let rows=0
 for(let mode=0;mode<6;mode++)for(const reverse of [true,false])for(let angle=0;angle<8;angle++){
  const [r,f]=pair(mode)
  if(reverse)w.animals.reverse()
  r.dir=angle*Math.PI/4
  const gap=dist(r,f)
  tick()
  assert.equal(r.action,'警戒逃跑');assert.equal(w.plants[0].b,1)
  tick(8)
  assert.ok(dist(r,f)>gap+.17,'no displacement away from fox')
  assert.ok(land(r.x,r.z))
  rows++
 }
 console.log('PASS',rows,'feeding interruptions and retreats in all six modes, both orders and eight headings')
 {
  const [r,f]=pair(1)
  r.e=6;tick(2);w.animals=[r]
  let alert=false
  for(let i=0;i<24;i++){tick();alert||=r.action==='竖耳警戒'}
  assert(alert);assert(!alarm212.has(r));assert.notEqual(r.action,'警戒逃跑')
 }
 {
  const [r,f]=pair(1)
  tick(2);w.animals=[r]
  tick(8)
  assert(!alarm212.has(r));assert.notEqual(r.action,'竖耳警戒')
 }
 {
  const [r,f]=pair(0,-.19,-2,.36)
  w.evo.divider=true;buildHabitats();f.e=3;f.restHunt=0
  tick(2);assert.equal(r.action,'吃草');tick(6);assert.ok(!alarm212.has(r)&&r.e>0&&r.x<0&&f.x>0)
 }
 {
  const [r,f]=pair(1,4.18,0,-.42)
  r.dir=Math.PI/2
  tick(14)
  assert(land(r.x,r.z)&&Math.abs(r.z)>.12,'trapped at the globe edge')
 }
 {
  const [r,f]=pair(1)
  f.ageOffset=f.age=0;tick()
  assert.notEqual(r.action,'警戒逃跑','dependent cub')
 }
 {
  const [r,f]=pair(1)
  f.e=3;f.restHunt=0;f.dir=Math.PI/2
  r.dir=Math.PI/2
  w.animals.reverse();tick()
  assert.equal(f.action,'追逐猎物');assert.equal(r.action,'警戒逃跑');assert(r.e>0)
 }
 console.log('PASS recovery, barrier, shoreline steering, dependent cub and fox-first chase')
 for(const [kind,young,foe,flee] of [[0,true,22,true],[0,true,23,true],[1,true,23,true],[1,false,23,false],[1,true,22,true]]){
  start()
  const a=stock(kind,{x:0,z:0}),p=addPatch(foe,{x:.16,z:0},1)
  a.dir=Math.PI/2;a.age=0;a.ageOffset=young?0:10
  tick(6)
  assert.equal(a.action==='紧急避险',flee)
  if(flee)assert.ok(wet(a.x,a.z)&&dist(a,p)>.20)
 }
 start()
 const overlap=stock(0,{x:0,z:0});overlap.age=overlap.ageOffset=0
 addPatch(23,{x:0,z:0},1)
 tick(3);assert(Number.isFinite(overlap.dir)&&wet(overlap.x,overlap.z))
 console.log('PASS koi/duck age and size checks, close-range swim and co-located release')
 start(42)
 const left={x:-.25,z:0},right={x:.25,z:0}
 for(const k of [20,25]){
  w.web.patches=[]
  const prey=addPatch(k,left),pike=addPatch(23,right)
  pike.stalk211=true;assert.equal(evadeShoal212(prey),false)
  pike.stalk211=false;assert.ok(move20(prey)&&prey.x<left.x&&wet(prey.x,prey.z))
 }
 w.evo.divider=true;buildHabitats()
 assert.equal(waterReach212(left,right),false)
 w.evo.divider=false;w.edits[20*41+20]=1.7;measureWater();buildHabitats()
 assert.ok(zone(left,true)===zone(right,true)&&land(0,0))
 for(const k of [11,20,25]){
  w.web.patches=[]
  const prey=addPatch(5,right),hunter=addPatch(k,left)
  webEat(hunter,.05);assert.equal(prey.b,.8)
  if(k!==11){addPatch(23,right);assert.equal(evadeShoal212(hunter),false)}
 }
 w.web.patches=[]
 const daphnia=addPatch(5,right)
 stock(0,left).action='底栖觅食'
 webPredators();assert.equal(daphnia.b,.8)
 console.log('PASS same lake with an intervening spit, divider, short-range escape, stalk detection')
}
