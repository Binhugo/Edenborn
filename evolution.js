// Fictional animal traits, normalized to 1 for the original population.
const kinds=['兔子','狐狸','锦鲤','绿头鸭','梅花鹿']
const traits=['体型','速度','视野','耐寒','食量','繁殖力','色泽','耳长 / 鳍长','斑纹']
const pigments=[
 [0x8e6650,0xc59165,0xe3c094,0xfff6dc,0xfaffff],
 [0x833929,0xb34720,0xf66820,0xfa983e,0xffd193],
 [0xba3036,0xf06020,0xff9931,0xffca40,0xfff9db],
 [0x16453e,0x14644e,0x189171,0x41b29f,0x91cfb3],
 [0x703e2b,0x98502e,0xb96c35,0xcf9158,0xe6b77e]]
const creatures=()=>[...w.animals,...w.pond]
const kind=a=>a.k+(a.wild?2:0)
const speciesOf=a=>w.evo.nodes[a.sid]
const pigment=a=>a.shine?0x83e8f5:pigments[kind(a)][clamp(Math.round(2+(a.dna[6]-1)*6),0,4)]
const mutationRate=()=>.009+.055*adaptation('mutation')
function initEvolution(){
 w.lab.focus??={count:[0,0,0],chain:0,last:-1}
 w.lab.perks.mutation??=0
 if(w.evo)return
 w.evo={nodes:kinds.map((name,id)=>({name,id,root:id,parent:null,day:0,peak:0,births:0,maxGen:0,history:[]})),divider:false,tracking:{},rare:0}
 buildHabitats()
 for(const a of creatures())inherit(a)
 census(false)
}
function inherit(a,parent,sire){
 a.depth09=parent?(parent.depth09||0)+1:0
 const index=kind(a)
 a.sid=parent?.sid??index
 let peer
 let inherited=0
 if(parent){
 peer=sire||nearest(parent,a.wild?w.pond:w.animals,b=>b!==parent&&b.e>0&&b.age>1.4&&b.sid===a.sid&&connected(parent,b)&&Math.abs(b.dna[3]-parent.dna[3])<.25&&Math.abs(b.v-parent.v)<.29,3.2)
 }
 const rare=!!parent&&R()<mutationRate()
 a.dna=traits.map((_,i)=>{
 if(!parent)return i===1?a.v:1+(R()-.5)*(i>=6?.6:.36)
 let value=parent.dna[i]
 let source=peer&&R()<.45?peer:parent
 value=source.dna[i]
 if((source.changes||0)&(1<<i))inherited|=1<<i
 let shift=(R()+R()-1)*(i>=6?.18:.10)
 if(Math.abs(shift)>.013)inherited|=1<<i
 return clamp(value+shift,.60,1.4)
 })
 if(rare){
 const i=Math.floor(R()*6)
 a.dna[i]=clamp(a.dna[i]+(R()<.5?-.23:.23),.6,1.4)
 a.variant=i+1;w.evo.rare++
 }
 a.changes=inherited|(a.variant?1<<(a.variant-1):0)
 a.variants=parent?(parent.variants||0)+Number(rare||a.dna.some((x,i)=>i<6&&Math.abs(x-parent.dna[i])>.025)):0
 a.shine=rare||!!((parent?.shine||peer?.shine)&&R()<.45)
 a.v=a.dna[1]
 a.parents=parent?[parent.id,...(peer?[peer.id]:[])]:[]
 a.offspring=0
 a.depth=parent?1+Math.max(parent.depth,peer?.depth||0):0
 if(parent){
 a.g=Math.max(parent.g,peer?.g||0)+1
 parent.offspring++;if(peer)peer.offspring++
 }
 let s=speciesOf(a)
 s.maxGen=Math.max(s.maxGen,a.g);s.extinct=null
 if(parent)s.births++
 s.seen=true
}
function localTemp(a){
 if(kind(a)===2)return w.env.waterTemp??w.env.temp
 return micro(a).temp
}
function fitnessCost(a){
 const [size,speed,vision,cold,appetite,fertility]=a.dna
 return size**.65*speed**.36*vision**.26*appetite**.35*fertility**.36*cold**.16
}
function fecundity(a){
 let temp=localTemp(a)
 const comfort=(a.wild?[20,17,14][a.k]:a.k?15:19)-18*(a.dna[3]-1)
 let factor=clamp(1.23-Math.abs(temp-comfort)*.025,.47,1.2)
 return .025*a.dna[5]**2*factor
}
function detection(a){return a.dna[2]*(a.wild?1:.86+.14*a.dna[7])}
function visibleTo(hunter,prey){
 let pale=prey.dna[6]>1.13
 let match=season()===3?pale:!pale
 return dist(hunter,prey)<4*detection(hunter)*prey.dna[0]*(match?.89:1.1)*(1-.47*micro(prey).shadow)
}
// Rebuild connectivity only on terrain changes or load, not in the main render loop.
let habitats
function buildHabitats(){
 const side=91
 habitats=[land,wet].map(test=>{
 let cells=new Int32Array(side*side),areaId=0
 for(let i=0;i<cells.length;i++){
 let x=i%side,z=Math.floor(i/side)
 if(!test((x-45)/10,(z-45)/10))cells[i]=-1
 }
 for(let i=0;i<cells.length;i++){
 if(cells[i])continue
 let q=[i];cells[i]=++areaId
 while(q.length){
 let n=q.pop()
 for(let j of [n-side,n+side,n-1,n+1]){
 if(cells[j]!==0||w.evo.divider&&((j%side<45)!==(n%side<45)))continue
 cells[j]=areaId;q.push(j)
 }
 }
 }
 return cells
 })
 habitatCache.set(w,habitats)
}
function zone(a,water=a.wild&&a.k!==2){
 let cells=habitats[water?1:0]
 let x=clamp(Math.round(a.x*10)+45,0,90)
 if(w.evo.divider&&a.x<0)x=Math.min(44,x)
 let n=x+91*(Math.round(a.z*10)+45)
 for(let i of [n,n+1,n-1,n+91,n-91,n+90,n+92,n-90,n-92]){
 if(cells[i]>0&&(!w.evo.divider||(i%91<45)===(a.x<0)))return cells[i]
 }
 return 0
}
const sameSide=(a,b)=>!w.evo.divider||(a.x<0)===(b.x<0)
function connected(a,b){return sameSide(a,b)&&zone(a)===zone(b)}
function resetIsolation(){
 w.evo.tracking={}
 for(let a of creatures()){a.depth=0;a.variants=0;a.changes=0}
 buildHabitats()
}
function toggleDivider(){
 if(w.closed||w.pending||(!w.evo.divider&&w.funds<12))return false
 if(!w.evo.divider)w.funds-=12
 w.evo.divider=!w.evo.divider;resetIsolation()
 note(w.evo.divider?'启用隔离带 · 西冷东暖':'撤去隔离带 · 恢复迁徙');return true
}
function meanTraits(group){
 return traits.map((_,j)=>group.reduce((sum,a)=>sum+a.dna[j],0)/group.length)
}
const divergence=(a,b)=>Math.round(Math.sqrt(a.reduce((v,x,i)=>v+(x-b[i])**2,0)/a.length)*100)
function census(daily=true){
 const evo=w.evo,groups=new Map()
 for(const a of creatures()){
  if(!groups.has(a.sid))groups.set(a.sid,[])
  groups.get(a.sid).push(a)
 }
 for(let s of [...evo.nodes]){
 if(!s.seen)continue
 const group=groups.get(s.id)||[]
 if(!group.length){s.extinct??=Math.floor(w.day)+1;delete evo.tracking[s.id];continue}
 let avg=meanTraits(group);s.original??=avg
 s.peak=Math.max(s.peak,group.length)
 if(daily||!s.history.length){
 s.history.push({day:Math.floor(w.day),n:group.length,dna:avg.map(x=>+x.toFixed(3))})
 if(s.history.length>48)s.history.shift()
 }
 if(!daily)continue
 const byZone=new Map()
 for(let a of group){
 let z=zone(a)
 if(!z)continue
 if(!byZone.has(z))byZone.set(z,[])
 byZone.get(z).push(a)
 }
 ecologicalSelection(s,group,byZone)
 }
}
function nameSpecies(s,name){
 name=Array.from(name.trim()).slice(0,20).join('')
 if(!name||s.parent===null||w.evo.nodes.some(x=>x!==s&&x.name===name))return false
 s.name=name;s.named=true;return true
}
function discovery(s){
 const pending=s.tag&&w.lab.projects?.find(q=>q.branchTag===s.tag)
 if(pending&&experimentHost(pending)){modal('复核尚未结算','请先在实验球完成复核课题结算，再撰写发现论文。');return false}
 if(!s.evidence||s.published||w.closed||w.pending||w.report)return false
 const t=s.evidence
 const parts=[Math.min(35,15+(t.gap??t.distance)),Math.min(25,12+t.depth*4),Math.min(20,t.size*3+5),Math.min(20,t.days+8)]
 let score=parts.reduce((a,b)=>a+b,0)
 w.report={...assessPaper(withRealism(parts,t),t),discovery:t.novel?'family-'+s.id:s.id,novelId:t.novel?s.id:null,evidence:{...t},home:w.name,species:s.name,mode:t.mode,day:s.day,start:t.baseline,end:t.end,length:t.days,field:2}
 w.win=true
 return true
}
