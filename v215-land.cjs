// node v215-land.cjs [source folder] [trials] [days]
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const directory=process.argv[2]||__dirname
const runs=+(process.argv[3]||4),days=+(process.argv[4]||144)
for(const n of [runs,days])assert(Number.isSafeInteger(n)&&n>0)
const modules=['eco','cycle','research','evolution','climate','garden','web-eco','succession','long-study','project','console-ui','station','selection']
const src=modules.map(f=>fs.readFileSync(path.join(directory,f+'.js'),'utf8')).join('\n')
Function('assert','runs','days','lifeFX211',src+'\n('+bench.toString()+')()')(assert,runs,days,{})
// End-of-day samples. f2 = any independently mature descendant observed,
// f2end = any descendant still present at the end (including juveniles).
// Seasonal arrays are ordered spring, summer, autumn, winter.
function bench(){
 let seed
 Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 for(const mode of [1,0]){
  const data=[0,1,4].map(k=>({k,alive:0,f2:0,f2end:0,final:0,starved:[0,0,0,0],stress:0,exposure:[0,0,0,0]}))
  lifeFX211.eat=()=>{}
  lifeFX211.die=a=>{
   if(!a.dna)return
   const key=[0,1,4].indexOf(kind(a))
   if(key<0)return
   const d=data[key]
   if(a.e<=0&&a.strain<1)d.starved[season()]++
   if(a.strain>=1)d.stress++
  }
  let drift=0
  for(let i=0;i<runs;i++){
   seed=373+i;fresh([],newLab(),0,true);globes=[w];w.mode=3;w.lifeMode=mode;w.ctrl.seasons=true
   for(let j=0;j<5;j++)stock(2,point())
   w.openPower=0;w.assistMode='off';w.closed=true;w.baseline=stats();beginReview()
   const initial=ledger(),mature=new Set()
   for(let day=1;day<=days;day++){
    for(let j=0;j<40;j++)step()
    assert(w.closed)
    drift=Math.max(drift,...ledger().map((value,j)=>Math.abs(value-initial[j])))
    assert(drift<1e-5)
    for(const d of data){
     const group=creatures().filter(a=>kind(a)===d.k)
     d.exposure[season()]+=group.length
     if(group.some(a=>a.g>1&&stageOf(a)==='成年'))mature.add(d.k)
     if(day===days){
       d.alive+=Number(group.length>0)
       d.f2+=Number(mature.has(d.k))
       d.f2end+=Number(group.some(a=>a.g>1))
       d.final+=group.length
     }
    }
   }
  }
  console.log(JSON.stringify({mode,runs,days,drift,data}))
 }
}
