const fs=require('fs'),assert=require('node:assert/strict')
const old=process.argv.includes('--old')
const scripts=!old?[]:[...fs.readFileSync('生境起源-V1.9.9备份.html','utf8').matchAll(/<script>\s*([\s\S]*?)<\/script>/g)].map(m=>m[1])
const src=['eco','cycle','research','evolution','climate','garden','web-eco','succession','long-study','project','console-ui','station','selection'].map(f=>{const s=fs.readFileSync(f+'.js','utf8');return old?scripts.find(x=>x.trim().startsWith(s.trim().slice(0,46))):s}).join('\n')
Function('assert',src+'\n'+`
let seed=0;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
let times=[]
for(let i=0;i<6;i++){
 seed=i+50
 fresh([],newLab(),0,true);globes=[w];w.lifeMode=2
 while(w.plants.length<540)sow(point(),0)
 while(w.animals.length<90)add(0,point())
 while(w.pond.length<55)stock(0,waterPoint())
 for(let t=0;t<160;t++){
  const t0=performance.now()
  step()
  if(i)times.push(performance.now()-t0)
 }
}
times.sort((a,b)=>a-b)
console.log('simulation ticks (ms)',times.length,times[400],times[760],times[792])
`)(assert)
