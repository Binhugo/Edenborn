const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const modules=['eco','cycle','research','evolution','climate','garden','web-eco','succession','long-study','project','console-ui','station','selection']
const source=dir=>modules.map(f=>fs.readFileSync(path.join(dir,f+'.js'),'utf8')).join('\n')
for(const dir of process.argv.length>2?process.argv.slice(2):[__dirname])Function('assert','dir',source(dir)+'\n('+suite.toString()+')()')(assert,dir)
function suite(){
 let ticks=[],web=[]
 for(let n=0;n<7;n++){
  let seed=420+n
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  fresh([],newLab(),0,true);globes=[w];w.lifeMode=1;w.mode=3;enlarge(4,'scale');buildHabitats()
  for(let i=0;i<240;i++)sow(point(),i%6===0?1:0)
  for(let i=0;i<28;i++)add(+(i%8===0),point())
  for(let i=0;i<28;i++)stock(+(i%7===0),waterPoint())
  for(let i=0;i<130;i++){const k=i%26;addPatch(k,aquaticTaxon(k)?waterPoint():point())}
  const before=ledger()
  if(!n)console.log(dir,w.plants.length,w.animals.length+w.pond.length,w.web.patches.length)
  for(let i=0;i<260;i++){
   const t=performance.now();step()
   if(n>=2)(i%10===9?web:ticks).push(performance.now()-t)
  }
  const drift=Math.max(...ledger().map((v,i)=>Math.abs(v-before[i])))
  assert(drift<1e-5)
 }
 for(let a of [ticks,web]){a.sort((a,b)=>a-b);console.log(a===ticks?'normal':'web',a.length,...[.5,.95,.99].map(k=>a[Math.floor(a.length*k)].toFixed(3)))}
}