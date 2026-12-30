// node v215-lakes.cjs [legacy|cycle|seasons|mixed] [seeds per combination] [days] [source folder] [first seed index]
// legacy repeats the 56 pike lakes of v211-water.cjs. cycle tests warm/cool years.
// seasons uses the built-in seasons and constant settings, with no intervention.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const [scenario='cycle',count='4',duration='120',dir=__dirname,offset='1']=process.argv.slice(2)
const modules=['eco','cycle','research','evolution','climate','garden','web-eco','succession','long-study','project','console-ui','station','selection']
const src=modules.map(f=>fs.readFileSync(path.join(dir,f+'.js'),'utf8')).join('\n')
const opt={mixed:scenario==='mixed',seasons:scenario==='seasons'||scenario==='mixed',legacy:scenario==='legacy',n:+count,days:+duration,first:+offset}
assert(['cycle','legacy','seasons','mixed'].includes(scenario)&&[opt.n,opt.days,opt.first].every(v=>Number.isSafeInteger(v)&&v>0))
Function('assert','opt',src+'\n('+suite.toString()+')()')(assert,opt)
function suite(){
 let seed,err=0
 Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const variants=opt.mixed?[[null,true]]:opt.legacy?[[null],[null,true],[0],[0,true],[12],[0,false,true],[12,false,true]]:opt.seasons?[[null],[null,true],[null,false,true]]:[[12],[12,true],[12,false,true]]
 const total={}
 for(const mode of opt.legacy?[1]:[1,5,0])for(const [phase,mixed=false,rich=false] of variants){
  const r={mode,phase,mixed,rich,n:opt.n,pike:0,spawn:0,child:0,mature:0,local:0,zebra:0,medaka:0,otter:0,bird:0,early:0,late:0,f3:0,zebraChild:0,medakaChild:0,allHunters:0,chain:0,winter:0,recovered:0,zebraWinter:0,pike96:0}
  for(let i=0;i<opt.n;i++){
   seed=(opt.first+i)*2;fresh([],newLab(),0,true);globes=[w];w.lifeMode=mode;w.mode=3
   Object.assign(w.ctrl,{seasons:opt.seasons,heatOn:true,temp:opt.seasons?19:20,swing:7})
   w.env.flux={breath:0,decay:0}
   for(let j=0;j<2;j++)stock(1,waterPoint())
   for(let j=0;j<6;j++){sow(waterPoint(),0);w.plants.at(-1).flora=7}
   for(const k of [5,5,5,5,5,20,20,20,25,25,25,25,21,21,12,13,...(rich?[5,5,5,25,25,25,25,25,25,25,20,20,20]:[]),...(mixed?[22,23,24]:[23])])addPatch(k,waterPoint())
   const start=ledger()
   let spawned=false,mature=false,low=0,winter=false,recovered=false
   for(let day=1;day<=opt.days;day++){
    if(phase!=null)w.ctrl.temp=(day-1-phase+24)%24<6?11:opt.legacy?20:24
    for(let j=0;j<40;j++)step()
    if(opt.seasons){
     const z=webMass(20),prey=z+webMass(25)
     if(day===24&&z>=.04)r.zebraWinter++
     if(day%24===0){low=prey;winter=prey>=.04}
     // Require both absolute and relative improvement over the last winter census.
     if(day%24===12)recovered=winter&&prey>low*1.2&&prey-low>.1
    }
    if(day===96&&webMass(23)>=.04)r.pike96++
    const young=w.web.patches.filter(a=>a.k===23&&a.generation>1)
    spawned||=young.length>0
    mature||=young.some(a=>typeof stage214==='function'&&stage214(a)==='成鱼')
    if(day===20&&webMass(23)>=.04)r.early++
    if(day===60&&webMass(23)>=.04)r.late++
    err=Math.max(err,...ledger().map((x,i)=>Math.abs(start[i]-x)))
    assert(err<1e-6,'ledger drift')
   }
   for(const [key,k] of [['pike',23],['zebra',20],['medaka',25],['otter',22],['bird',24]])r[key]+=Number(webMass(k)>=.04)
   const has=(k,g=1)=>w.web.patches.some(a=>a.k===k&&a.generation>=g&&a.b>=.04)
   r.f3+=Number(has(23,3))
   r.zebraChild+=Number(has(20,2));r.medakaChild+=Number(has(25,2))
   r.allHunters+=Number(mixed&&has(23)&&has(22)&&has(24))
   r.chain+=Number(has(23,2)&&has(5)&&(has(20)||has(25)))
   r.winter+=Number(winter);r.recovered+=Number(recovered)
   r.spawn+=Number(spawned);r.mature+=Number(mature)
   r.local+=Number(w.web.turn214?.[23]?.renewed>0)
   r.child+=Number(w.web.patches.some(p=>p.k===23&&p.generation>1))
  }
  for(const key of Object.keys(r).slice(4))total[key]=(total[key]||0)+r[key]
  console.log(JSON.stringify(r))
 }
 console.log(JSON.stringify({total,days:opt.days,err}))
}