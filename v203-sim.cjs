const fs=require('fs'),assert=require('node:assert/strict')
const old=process.argv.includes('--old')
const scripts=!old?[]:[...fs.readFileSync('Edenborn-V2.0.2.html','utf8').matchAll(/<script>\s*([\s\S]*?)<\/script>/g)].map(m=>m[1])
const src=['eco','cycle','research','evolution','climate','garden','web-eco','succession','long-study','project','console-ui','station','selection'].map(f=>{const s=fs.readFileSync(f+'.js','utf8');return old?scripts.find(x=>x.trim().startsWith(s.trim().slice(0,46))):s}).join('\n')
Function('assert',src+'\n'+`
const days=Number(process.env.DAYS||240);let seed=0;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const scenario=process.argv[2]||'grass',N=Number(process.argv[3]||8)
let data={},peak=0,error=0,pairs={},failure=0
for(let i=0;i<N;i++){
 seed=i+Number(process.env.SEED||50);fresh([],newLab(),0,true);globes=[w]
 w.mode=3;w.lifeMode=['hard','wild'].includes(scenario)?1:scenario==='view'?2:0
 if(scenario==='large'){enlarge(2,"scale");buildHabitats()}
 if(['garden','orchard','wild','flowers'].includes(scenario)){
 if(scenario==='orchard'){w.ctrl.heatOn=true;w.ctrl.temp=21;w.ctrl.swing=6}

 w.ctrl.seasons=!!(scenario==='wild'||scenario==='flowers')
 for(let j=0;j<18;j++){sow(point(),0);w.plants.at(-1).flora=j%2?10:11}
 for(const k of [1,1,1,1,2,3,4,14])addPatch(k,point())
}
if(scenario==='pond'||scenario==='warm'){
 if(scenario==='warm'){w.ctrl.heatOn=true;w.ctrl.temp=22;w.ctrl.swing=6}

 w.ctrl.seasons=false
 for(const k of [5,6,12,13,21])addPatch(k,waterPoint())
}
if(scenario==='starve'){w.animals=w.animals.filter(a=>a.k);addPatch(2,point())}
if(scenario==='plant'){w.animals=[];w.pond=[]}
 if(scenario==='wet')for(const k of [5,6,12,13,19,20,21])addPatch(k,waterPoint())
 if(scenario==='forest'){for(let j=0;j<22;j++)sow(point(),1);for(const k of [3,9,14,15,16,17,18])addPatch(k,point())}
 if(scenario==='dense'){for(let j=0;j<135;j++)sow(point(),0);for(let j=0;j<23;j++)add(0,point())}
 if(scenario==='dry'||scenario==='cold'){w.ctrl.heatOn=true;w.ctrl.temp=scenario==='dry'?29:7;if(scenario==='dry'){w.env.ground=17;w.env.lake=24;w.env.vapor=6}w.ctrl.swing=8}
 w.openPower=0;w.assistMode='off';w.closed=true;w.baseline=stats();beginReview()
 const initial=ledger()
 for(let t=1;t<=days*40;t++){
 const temp=w.env.temp;step();peak=Math.max(peak,Math.abs(w.env.temp-temp))
 if(t%40)continue
 if(!w.closed)throw Error('Opened unexpectedly')
 if(process.env.TRACE&&t%400===0){
 const adults=w.animals.filter(a=>stageOf(a)==='成年')
 console.error(t/40,stats().slice(0,3).join(),adults.filter(a=>!a.k).length,adults.filter(a=>a.k).length,[webMass(1),webMass(2),webMass(17),w.env.temp,humidity(),limits().breeding[0],limits().breeding[1],w.soil,w.env.co2].map(n=>+n.toFixed(1)).join(),w.plants.filter(aphidHost).length)
 }
 if(creatures().concat(w.web.patches).some(a=>!Number.isFinite(a.x+a.z+(a.e??a.b))))throw Error('position')
 const delta=Math.max(...ledger().map((v,j)=>Math.abs(v-initial[j])))
 if(!(delta<.0001))throw Error([scenario,i,t,delta])
 error=Math.max(error,delta)
 if([24,72,120,240,days].includes(t/40)){
 pairs[t/40]=(pairs[t/40]||0)+Number(webMass(1)>=.04&&webMass(2)>=.04)
 const types=activeTaxa(),[g,r,f,k]=stats(),row=data[t/40]??=Array(29).fill(0)
 ;[r>0&&f>0,g>0,r>0,f>0,k>0,types.size, ...taxa.map((_,k)=>types.has(k)),w.animals.some(a=>a.k&&a.g>2)].forEach((v,j)=>row[j]+=+v)
 }
 }
}
console.log(JSON.stringify({scenario,N,days,pairs,seedStart:Number(process.env.SEED||50),old:process.argv.includes('--old'),data,peak,error}))
`)(assert)
