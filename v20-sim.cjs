const fs=require('fs'),assert=require('node:assert/strict')
const old=process.argv.includes('--old')
const scripts=!old?[]:[...fs.readFileSync('生境起源-V1.9.9备份.html','utf8').matchAll(/<script>\s*([\s\S]*?)<\/script>/g)].map(m=>m[1])
const src=['eco','cycle','research','evolution','climate','garden','web-eco','succession','long-study','project','console-ui','station','selection'].map(f=>{const s=fs.readFileSync(f+'.js','utf8');return old?scripts.find(x=>x.trim().startsWith(s.trim().slice(0,46))):s}).join('\n')
Function('assert',src+'\n'+`
const days=Number(process.env.DAYS||240);let seed=0;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const scenario=process.argv[2]||'grass',N=Number(process.argv[3]||8)
let data={},peak=0,error=0
for(let i=0;i<N;i++){
 seed=i+50;fresh([],newLab(),0,true);globes=[w]
 w.mode=3;w.lifeMode=scenario==='hard'?1:scenario==='view'?2:0
 if(scenario==='large'){enlarge(2,"scale");buildHabitats()}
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
 if(creatures().concat(w.web.patches).some(a=>!Number.isFinite(a.x+a.z+(a.e??a.b))))throw Error('position')
 const delta=Math.max(...ledger().map((v,j)=>Math.abs(v-initial[j])))
 if(!(delta<.0001))throw Error([scenario,i,t,delta])
 error=Math.max(error,delta)
 if([24,72,120,240].includes(t/40)){
 const [g,r,f,k]=stats(),row=data[t/40]??=[0,0,0,0,0,0]
 ;[r>0&&f>0,g>0,r>0,f>0,k>0,activeTaxa().size].forEach((v,j)=>row[j]+=+v)
 }
 }
}
console.log(JSON.stringify({scenario,N,data,peak,error}))
`)(assert)
