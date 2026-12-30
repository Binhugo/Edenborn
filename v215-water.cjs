// Feeding trials and reproduction constraints in the same simulation as the offline game.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const modules=['eco','cycle','research','evolution','climate','garden','web-eco','succession','long-study','project','console-ui','station','selection']
const src=modules.map(f=>fs.readFileSync(path.join(__dirname,f+'.js'),'utf8')).join('\n')
Function('assert',src+'\n('+suite.toString()+')()')(assert)
function suite(){
 function start(){
  let seed=8
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  fresh([],newLab(),0,true);globes=[w];w.lifeMode=1;w.mode=3;w.ctrl.seasons=false
  w.env.sun=.64;w.env.flux={breath:0,decay:0};w.env.waterTemp=12
  return nearShore().find(p=>height(p.x,p.z)>-.35)
 }
 function balanced(before){assert(ledger().every((v,i)=>Math.abs(v-before[i])<1e-7))}
 const day=(hours,t=1)=>[.25,.5,.75,1].reduce((n,d)=>n+daylight215(d,hours,t,.12),0)
 assert.equal(day(14,0),0)
 for(let h=6;h<=18;h+=.25){
  assert(Math.abs(day(h)-4*h/24*2*Math.acos(.12)/Math.PI)<1e-9)
  assert(day(h) > day(h-.1)&&day(h,.6)<day(h))
 }
 // One hunting interval with two fish species and no other food.
 const here={x:-.25,z:0},there={x:.25,z:0}
 function trial(k,reverse){
  start()
  const a=addPatch(k,here),z=addPatch(20,here,.76),m=addPatch(25,here,.81)
  if(reverse)w.web.patches.reverse()
  const before=ledger(),meal=webEat(a,.025)
  balanced(before)
  assert(meal>0&&meal<=.02500001&&z.b<.76&&m.b<.81)
  return [z.b,m.b,a.b]
 }
 for(const k of [22,23,24])assert.deepEqual(trial(k,true),trial(k,false))
 start()
 const parent=addPatch(23,here),fish=addPatch(25,here)
 w.evo.divider=true;buildHabitats()
 const alone=localLake214(23,[parent],true)
 assert(alone>0)
 const rival=addPatch(22,there)
 assert.equal(localLake214(23,[parent],true),alone)
 rival.x=here.x
 assert(localLake214(23,[parent],true)<alone)
 const threshold=spawnMass215(parent)
 parent.hungry=0;parent.fed214=.75;parent.reserve215=.36
 assert(spawnMass215(parent)<threshold)
 parent.hungry=1;assert.equal(spawnMass215(parent),threshold)
 parent.hungry=0;parent.grow214=.5;assert.equal(spawnMass215(parent),threshold)
 const sheltered=chill215(fish,true,.74,1)
 assert(sheltered>0&&sheltered<chill215({...fish},true,.74,0))
 for(let i=0;i<30;i++)chill215(fish,true,.74,1)
 assert(chill215(fish,true,.74,1)>sheltered)
 for(let i=0;i<30;i++)chill215(fish,false,0,1)
 assert.equal(fish.chill215,0)
 assert(chill215(fish,true,1.6,1)>1)
 const flea=addPatch(5,here,.1)
 const small=planktonBite215(fish,flea)/flea.b
 flea.b=1
 assert(small>0&&small<planktonBite215(fish,flea))
 const saved=JSON.parse(packStation())
 assert(unpackStation(saved))
 const loaded=k=>w.web.patches.find(a=>a.k===k)
 assert.equal(loaded(25).chill215,fish.chill215)
 assert.equal(loaded(23).reserve215,parent.reserve215)
 for(const a of saved.items[0].web.patches){delete a.chill215;delete a.reserve215}
 assert(unpackStation(saved))
 assert.equal(spawnMass215(loaded(23)),threshold)
 assert(Number.isFinite(chill215(loaded(25),true,.6,1)))
 start()
 const adult=addPatch(23,here)
 w.algae=0;w.pond=[];adult.reserve215=.5;adult.hungry=0
 const before=ledger()
 for(let i=0;i<480;i++){w.day+=.25;webTick()}
 balanced(before)
 assert.equal(webMass(23)+webMass(20)+webMass(25)+webMass(5),0)
 console.log('PASS photoperiod integration, diet order, competition across barriers, cumulative cold, prey recovery and starvation')
}
