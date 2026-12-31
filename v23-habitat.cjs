// Same seeds and initial groups. Compare cool mixed woodland to warm open grass.
// Only the climate and the canopy differ. No feed added during observation.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const modules=['eco','cycle','research','evolution','climate','garden','web-eco','succession','long-study','project','console-ui','station','selection']
const src=modules.map(f=>fs.readFileSync(path.join(process.argv[2]||__dirname,f+'.js'),'utf8')).join('\n')
Function('assert',src+'\n('+suite.toString()+')()')(assert)
function suite(){
 for(const open of [false,true]){
  const summary={open,n:8,end:0,firstWinter:0,f2end:0,last:[],pressures:{},drift:0}
  for(let i=0;i<8;i++){
   let seed=7151+i
   Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
   fresh([],newLab(),0,true);globes=[w];w.lifeMode=1;w.mode=3;w.env.sun=.35;w.garden.haze=0;w.env.flux={breath:0,decay:0}
   w.pond=[];w.web.patches=[];w.animals=[];w.plants=[]
   Object.assign(w.ctrl,{seasons:true,heatOn:true,temp:19,swing:7})
   if(open){
    Object.assign(w.ctrl,{temp:24,rh:38,mistOn:true,soilOn:true,soil:32})
    Object.assign(w.env,{ground:32,temp:24})
   }
   for(let j=0;j<50;j++){sow(point(),0);w.plants.at(-1).flora=j%2?10:11}
   for(let j=0;j<15;j++)sow(point(),open?0:1)
   for(const k of [0,0,0,1,1,1,1,2,3,4,9,9,10,14,15,16,17,18])addPatch(k,point())
   const before=ledger()
   let last=0
   for(let day=1;day<=120;day++){
    for(let j=0;j<40;j++)step()
    summary.drift=Math.max(summary.drift,...ledger().map((v,j)=>Math.abs(v-before[j])))
    assert(summary.drift<1e-6)
    const alive=w.web.patches.filter(a=>a.k===16)
    if(!alive.length)break
    last=day
    for(const a of alive)summary.pressures[a.reason]=(summary.pressures[a.reason]||0)+1
    if(day===24)summary.firstWinter++
    if(day===120){summary.end++;if(alive.some(a=>a.generation>1))summary.f2end++}
   }
   summary.last.push(last)
  }
  console.log(JSON.stringify(summary))
 }
}

