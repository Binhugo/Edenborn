// Daily seed dispersal and recruitment. Seeds retain actual biomass until germination or decay.
const habitats09=['裸地','先锋地被','草本群落','灌丛','疏林','郁闭林','水生群落','荒漠灌草']
const seedMix=[['林缘混播',[0,10,11,6,1,5]],['河岸混播',[12,5,0,6,1,11]],['干地混播',[4,8,0,6]],['暖湿混播',[5,6,9,10,12,0]]]
const traitLabels=['叶面积','根系','耐寒','耐旱','花色']
const smallLabels=['耐寒','耐干 / 低氧','觅食','发育速度']
const longLabels=['群落延续','更新与繁殖','恢复力','长期稳定']
function prepareSuccession(g){
 g.succ??={bank:[],diary:[],log:[],branches:[],families:{},serial:0,phase:0,hold:0,trial:null,results:[],route:[0,0,0],sprouts:0,deaths:0,dispersed:0,offspring:0,stress:'热浪',style:0}
}
function journal(text){
 const log=w.succ.log
 log.unshift('第 '+(Math.floor(w.day)+1)+' 天 · '+text)
 if(log.length>32)log.pop()
}
function founder(id,n){
 // Stable initialization avoids moving the simulation RNG when inspecting an organism.
 let seed=(Math.floor((w.seed+1)*1e6)+id*17737)>>>0
 return Array.from({length:n},()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return .85+.30*seed/4294967296})
}
function inheritTraits(parent,mate){
 return parent.map((v,i)=>clamp((mate&&R()<.5?mate[i]:v)+(R()+R()-1)*.11+(R()<.028?(R()<.5?-.16:.16):0),.55,1.45))
}
function botany(p){
 if(!p.genes){p.genes=founder(p.id,5);p.gen=1;p.age09=0;p.origin='栽植'}
 return p.genes
}
function soilCompetition(){
 const map=new Float32Array(1681),footprint=Math.max(1,area())
 for(const p of w.plants){
 if(isAquatic(p))continue
 const n=gridIndex(p.x,p.z),power=botany(p)[1]*p.b*(p.k?.78:.55)
 for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){
 const d=(i*i+j*j)*footprint
 if(d<6)map[n+i+41*j]+=power*(1-d/6)
 }
 }
 for(const p of w.plants){
 const genes=botany(p)
 const pressure=Math.max(0,map[gridIndex(p.x,p.z)]-genes[1]*p.b*(p.k?.78:.55))
 p.rootLoad=isAquatic(p)?0:pressure/(pressure+2.1*genes[1])
 }
}
function growPlants(light,dt){
 const sample=Math.round(w.day*40)%5===0
 const turnover=.006+.009*clamp((webMass(3)+webMass(4))/4,0,1)
 const warmth=clamp(1.18-Math.abs(w.env.temp-21)*.023,.52,1.05)
 let alive=0
 for(const p of w.plants){
 const genes=botany(p),water=isAquatic(p)
 if(enabledLife(256)||p.age09<6)p.age09+=dt
 if(sample||p.factor==null){
 const a=micro(p),root=p.rootLoad||0
 p.risk=plantStress(plantType(p),p,a)
 const shade=isCanopy(p)?(p.b<1.2?a.shadow*.55:.05):a.shadow
 const shadeLoss=plantType(p)===5?.18:plantType(p)===0||plantType(p)===11?.62:.8
 p.factor=water?1-gardenShade():a.fertility*clamp(a.soil/43,.1,1.15)*(1-shade*shadeLoss)*(1-root*.77)*genes[0]
 p.cover=shade
 }
 const crowd=(p.rootLoad||0)*.46+(p.cover||0)*(plantType(p)===5?.07:.48)
 const stress=p.risk+Math.max(0,crowd-.35)
 p.strain=!enabledLife(256)?0:Math.max(0,(p.strain||0)+dt*(stress>.68?stress-.68:-.28))
 // Perennial turf can resprout from living roots. Stagger cohort decline.
 if((plantType(p)===0||plantType(p)===11)&&p.age09>48&&p.b>.31&&p.factor>.3&&p.risk<.25&&sample&&season()===0)p.age09*=.68
 // Woody cohorts age over several herb generations. Avoid simultaneous canopy collapse.
 const cohort=(p.id*.618034)%1
 const ageLimit=isCanopy(p)?175+165*cohort:(p.k?82:plantType(p)===0?108:plantType(p)===11?72:36)*(.85+.3*cohort)
 const loss=Math.min(availablePlant(p),p.b*dt*((water?.009:isCanopy(p)?turnover*.68:turnover)+Math.max(0,crowd-.45)*.62+Math.max(0,p.age09-ageLimit)*.013))
 p.b-=loss;depositDetritus(loss,water)
 if(enabledLife(256)&&(p.strain>=1.6||p.b<.012)){
 if(w.closed&&typeof loss193==='function')loss193(plantName(p),p.strain>=1.6?'环境与竞争压力累积':'生物量过低',water?14:12)
 depositDetritus(p.b,water);p.b=0;w.succ.deaths++;continue}
 const base=p.k?(p.b<1.25?.62:1.45):1
 const potential=(w.env.rainfall?.021:.014)*light*p.factor*warmth*base*clamp(1-p.risk,0,1)
 if(potential>0){
 const room=Math.max(0,(p.k?3:1)-p.b)
 p.b+=fixCarbon(Math.min(potential,room),water)
 // Root turnover routes part of surplus production into slow soil organic matter.
 if(!water&&potential>room){
 const retention=clamp(1-w.env.humus/(105*Math.sqrt(area())),0,1)
 const fixed=fixCarbon((potential-room)*.31*retention)
 w.env.humus+=fixed
 }
 }
 w.plants[alive++]=p
 }
 w.plants.length=alive
}
function sowMix(i){
 if(w.closed||w.pending||w.report||w.funds<12||w.succ.bank.length>200)return false
 const mix=seedMix[i][1]
 for(const k of mix)for(let j=0;j<9;j++){
 const a=point()
 w.succ.bank.push({...a,k,b:.11,genes:founder(++w.id,5),root:w.id,gen:1,wait:0,origin:'混播',parent:null})
 }
 w.started=true;w.funds-=12
 journal(seedMix[i][0]+' · '+mix.length*9+' 粒入库');return true
}
function disperse(p,grid){
 const bank=w.succ.bank
 if(bank.length>=270||p.risk>.4||p.b<(p.k?1.26:.56)||p.age09<(p.k?5:2))return
 const k=plantType(p),pollinated=p.pollinated>w.day
 // Healthy clover can spread locally by stolons even in years with few pollinators.
 const runner=k===11&&!pollinated&&p.b>.66&&p.risk<.25
 const chance=flower(p)?(pollinated?.44:runner?.13:.028):p.k?.155:.093
 if(R()>chance*(1-(p.rootLoad||0)*.55))return
 const carriers=isAquatic(p)?[]:creatures().filter(a=>kind(a)!==2&&dist(a,p)<1.25&&sameSide(a,p))
 const animal=!runner&&carriers.length>0&&R()<.54
 const water=!runner&&!animal&&hasLake()&&(isAquatic(p)||micro(p).bank)&&R()<.62
 const route=animal?2:water?1:0
 const angle=R()*Math.PI*2,reach=runner?.18+R()*.26:.35+R()*(animal?3.4:1.6)
 let x=p.x+Math.sin(angle)*reach,z=p.z+Math.cos(angle)*reach
 if(animal){
 const a=carriers[Math.floor(R()*carriers.length)]
 x=a.x+Math.sin(a.dir)*reach;z=a.z+Math.cos(a.dir)*reach
 }else if(water){
 let cell=null
 for(let i=0;i<16;i++){
 const candidate=waterPoint()
 if(candidate&&dist(candidate,p)<2.6&&sameSide(candidate,p)){
 let linked=true
 for(let f=.3;f<1;f+=.12)if(!wet(p.x+(candidate.x-p.x)*f,p.z+(candidate.z-p.z)*f)){linked=false;break}
 if(linked){cell=candidate;break}
 }
 }
 if(!cell)return
 x=cell.x;z=cell.z
 if(!isAquatic(p)){
 for(let i=0;i<10;i++){
 const tx=x+.48*Math.cos(i*.63),tz=z+.48*Math.sin(i*.63)
 if(land(tx,tz)){x=tx;z=tz;break}
 }
 }
 }else if(!runner)x+=Math.sin(Math.floor(w.day/4)+w.seed)*.45
 if(x*x+z*z>19.2||!sameSide(p,{x}))return
 const peers=grid.get(k)
 let mate=runner?null:peers?.[Math.floor(R()*peers.length)]
 if(mate===p||mate&&(mate.novel!==p.novel||!sameSide(p,mate)||dist(p,mate)>3))mate=null
 const b=p.k?.135:.085
 if(availablePlant(p)<b)return
 p.b-=b
 bank.push({x,z,k,b,root:p.root??p.id,novel:p.novel,genes:runner?p.genes.slice():inheritTraits(p.genes,mate?.genes),gen:p.gen+1,depth09:(p.depth09||0)+1,wait:0,parent:p.id,donor:mate?.id,origin:runner?'匍匐茎':['风播','水播','动物携带'][route]})
 if(!runner)w.succ.route[route]++;w.succ.dispersed++
}
function recruitment(){
 const quota=limits(true),counts=quota.plants.slice(),footprint=Math.max(1,area())
 const g=w.succ,byType=new Map(),grid=new Map()
 function insert(p){
 const k=plantType(p)
 if(!byType.has(k))byType.set(k,[])
 byType.get(k).push(p)
 const index=Math.floor(p.x)+12*Math.floor(p.z)
 if(!grid.has(index))grid.set(index,[])
 grid.get(index).push(p)
 }
 for(const p of w.plants)insert(p)
 for(const p of w.plants)disperse(p,byType)
 let stay=[]
 for(const seed of g.bank){
 const {x,z,k,genes}=seed,wood=[1,6,8,9].includes(k)
 const test={x,z,k:wood?1:0,flora:k,genes,b:seed.b}
 seed.wait++
 if(seed.wait>24){w.waste+=seed.b;continue}
 const submerged=k===7
 if(counts[k]>=quota.seedlings[k]||w.plants.length>=quota.totalPlants||!(submerged?wet:land)(x,z)||plantStress(k,test)>.33){stay.push(seed);continue}
 const local=micro(test)
 let occupied=false,neighbours=0
 const index=Math.floor(x)+12*Math.floor(z)
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const b of grid.get(index+i+j*12)||[]){
 const d=((b.x-x)**2+(b.z-z)**2)*footprint
 if(d<(wood&&b.k?.29:.044))occupied=true
 if(d<.49)neighbours+=b.b
 }
 const demand=wood?(isCanopy(test)?1.35:.8):.25
 const nursery=wood&&k!==8?clamp(.085+local.soil/250+neighbours*.13,.08,.85):1
 const lightFactor=submerged?1:clamp(1-local.shadow*(k===5?.2:.85),.12,1)
 if(occupied||w.soil<demand||R()>.57*nursery*lightFactor/(1+neighbours*.15)){stay.push(seed);continue}
 sow({x,z},wood?1:0)
 const p=w.plants.at(-1)
 Object.assign(p,{...test,gen:seed.gen,depth09:seed.depth09||0,age09:0,origin:seed.origin,root:seed.root??seed.id??p.id,novel:seed.novel,parent:seed.parent,donor:seed.donor})
 insert(p);counts[k]++;g.sprouts++
 }
 g.bank=stay
}
function community(){
 let tree=0,shrub=0,herb=0,water=w.algae,areaSum=0
 for(const p of w.plants){
 if(isAquatic(p))water+=p.b
 else if(isCanopy(p)){tree+=p.b;areaSum+=Math.min(1,p.b/2)*2.6*botany(p)[0]}
 else if(p.k)shrub+=p.b
 else herb+=p.b
 }
 const cover=Math.round(100*(1-Math.exp(-areaSum/49)))
 const total=tree+shrub+herb
 const phase=total<.22?(water>.5?6:0):cover>=51?5:cover>=14?4:shrub>Math.max(1,herb*.55)?3:w.env.ground<23&&w.env.temp>19?7:herb>=6?2:1
 return {phase,tree,shrub,herb,water,cover,total:total+water}
}
function smallGenes(a){
 if(!a.traits){
 a.traits=founder(a.id+80000,4);a.generation=1;a.family=a.id
 a.stage=adultStage(a.k);a.clock=0;a.exposure=[0,0,0,0]
 }
 return a.traits
}
// Shared read-only stage sequences are queried by both simulation and rendering.
const complete203=['卵','幼虫','蛹','成虫'],partial203=['卵','若虫','成虫']
const stages203={0:complete203,1:['若蚜','成蚜'],2:complete203,9:partial203,10:complete203,11:partial203}
function insectStages(k){return stages203[k]||null}
function adultStage(k){return (insectStages(k)?.length||1)-1}
function lifeStage(a){return a.winter204==='卵'?'卵':insectStages(a.k)?.[a.stage??adultStage(a.k)]||webName(a.k)}
function breedSmall(a,child){
 const parent=smallGenes(a)
 const mate=w.web.patches.find(b=>b!==a&&b!==child&&b.k===a.k&&b.novel===a.novel&&sameSide(a,b)&&b.stage===adultStage(b.k)&&!(b.grow214<1)&&dist(a,b)<2&&(a.k<22||zone(a,true)===zone(b,true)))
 child.traits=inheritTraits(parent,mate?.traits)
 child.depth09=(a.depth09||0)+1;child.generation=a.generation+1;child.family=a.family;child.parent=a.id;child.clock=0;child.stage=0
 child.exposure=a.exposure.map(n=>n*.78)
 child.lineage=a.lineage;child.novel=a.novel
 if(school214(a.k))child.grow214=0
 logTurn214(a.k,true)
 w.succ.offspring++
}
function evolveSmall(a){
 const s=w.succ,k=a.k,water=aquaticTaxon(k)&&!airHunter211(k),m=micro(a)
 const t=water?w.env.waterTemp:m.temp
 const cold=(taxa[k][2]+taxa[k][3])/2-t
 const stress=[cold/10,(water?75-wetOxygen():60-m.rh)/32,(k===0||k===10)&&!w.env.sun?0:1-a.food,a.risk]
 for(let i=0;i<4;i++)a.exposure[i]+=clamp(stress[i],-1,1)*.25
 if(a.lineage||a.generation<4||a.b<.12||a.risk>.45||a.stage<adultStage(k)||s.branches.length>=36){a.stable=0;return}
 const base=founder(a.family+80000,4)
 let j=-1,best=0
 for(let i=0;i<3;i++){
 const shift=a.traits[i]-base[i]
 if((i!==1||shift>0)&&shift*a.exposure[i]>0&&Math.abs(a.exposure[i])>=2&&Math.abs(shift)>.095&&Math.abs(shift)>best){best=Math.abs(shift);j=i}
 }
 const peers=w.web.patches.filter(b=>b!==a&&b.k===k&&b.traits&&b.b>.05)
 if(j<0||!peers.some(b=>Math.abs(b.traits[j]-a.traits[j])>.10)){a.stable=0;return}
 a.stable=a.axis===j?(a.stable||0)+.25:0;a.axis=j
 if(a.stable<2.5)return
 const id=++s.serial
 const sign=a.traits[j]>base[j]?1:-1
 const why=j===0?(sign>0?'低温':'高温'):j===1?(water?'低氧':'干燥'):'食物短缺'
 const name=why+'型'+webName(k)+' · '+id
 s.branches.push({id,k,name,day:Math.floor(w.day)+1,why,trait:smallLabels[j],gap:Math.round(best*100),gen:a.generation,family:a.family,traits:a.traits.slice()})
 a.lineage=id;journal('新生态型 · '+name);note('演替站发现 '+name)
}
function spawnMass215(a){
 // The mass of a school is not individual maturity. A small, well-fed
 // school can produce a correspondingly small clutch from its own stores.
 const ready=school214(a.k)&&!(a.grow214<1)&&a.hungry<=.5&&a.fed214>=.48
 const invested=ready?clamp((a.reserve215||0)/.36,0,1):0
 // A well-fed shoal forms smaller clutches in proportion to the
 // biomass it can actually spare. Young still need local food.
 const threshold=a.k===23?.39:.36
 return (.6-threshold*invested)*massGate214(a.k)
}
// A cold spring is often the yearly low in adult prey. A pike fry
// feeds on zooplankton, not on the fish that its parent hunted last
// summer. Require accessible nursery prey and an adult prey base too.
function nurseryBudget214(a,peers){
 if(a.b<spawnMass215(a)||a.fed214<.48||!Number.isFinite(a.fed214)||a.risk>.22)return false
 const food=localLake214(23,[a],true)
 if(food<peers.reduce((n,b)=>n+(samePool211(a,b,zone(a,true))?b.b:0),0)*.55)return false
 const fry={k:23,grow214:0,x:a.x,z:a.z}
 const plankton=localLake214(23,[fry])
 return plankton>a.b*.32*1.35&&peers.length<limits().water*2.1
}
function advanceSmall(a,activity,meal=0,coldRest=false){
 const k=a.k,t=smallGenes(a),stage=lifeStage(a),water=aquaticTaxon(k)
 const temp=water&&!airHunter211(k)?w.env.waterTemp:micro(a).temp
 const pace=clamp((temp-taxa[k][2]+5)/13,.05,1.3)*activity*t[3]
 if(coldRest)return
 const dormant=stage==='卵'||stage==='蛹'
 if(a.grow214<1){
  if(a.rest20)return
  growFish214(a,activity,pace)
  evolveSmall(a)
  return
 }
 // Readiness accumulates from past meals before the spawning season.
 // It is not spendable food and is reset after an actual investment.
 const prepared=k>=14?Math.max(a.food,(a.fed214??0)*.86):a.food
 const growing=insectStages(k)&&!water&&a.stage<adultStage(k)&&!dormant
 a.clock+=.25*pace*(dormant?1:clamp(prepared,growing?0:.12,1))
 evolveSmall(a)
 if(a.stage<adultStage(k)){
 if(a.clock>=({卵:1.2,幼虫:2.6,蛹:1.6,若虫:3.4,若蚜:1.8}[stage]||2)){
 a.stage++;a.clock=0;a.hungry=0;w.succ.transitions=(w.succ.transitions||0)+1
 }
 return
 }
 a.adultDays=enabledLife(512)?(a.adultDays||0)+.25*(insectStages(k)?clamp(pace,.35,1.2):school214(k)?clamp(Math.pow(1.45,(temp-19)/10),.58,1.08):1):0
 if(a.rest20&&k>=14)return
 if(k===2&&(!(a.prey203>0)||a.prey203<a.b*.014))return
 if((k===0||k===10)&&w.env.sun<=0)return
 if(k>=14&&!breedSeason20(a))return
 const condition=school214(k)?Math.max(a.food,(a.fed214??0)*.86):a.food
 if(k===7||k===8||a.risk>.38||condition<(k===2?.245:.4)||a.clock<(k===1?2:3.5))return
 const nursery=landNursery214(a)
 if((k===1||k===2||k===10)&&!nursery)return
 const peers=w.web.patches.filter(b=>b.k===k)
 const capacity=limits().tiny[k]
 // A juvenile school can share a parent's territory before dispersal.
 // Count all mouths and require a recent meal. Splitting the parent
 // costs real biomass and cannot bypass the physical stocking limit.
 const overlap=school214(k)&&peers.length>=capacity&&peers.length<limits().limit[k]&&
  !peers.some(p=>p.grow214<1)&&(
   capacity>0&&peers.length===capacity&&a.fed214>=.55&&webMass(k)<=capacity*.9||
   k===23&&nurseryBudget214(a,peers))
 if(a.b<spawnMass215(a)||peers.length>=capacity&&!overlap||w.web.patches.length>=patchCapacity()){
  if(meal>0&&condition>=(k===2?.25:school214(k)?.42:.48)&&activity>.72&&a.adultDays>2){
   const fraction=lakeTaxa214.includes(k)?Math.min(.50,a.reserve215||0):Math.min(.55,meal/a.b*(k===2?16:8))
   if(lakeTaxa214.includes(k)&&fraction<.16)return
   const investment=a.b*fraction*.13
   a.b-=investment;depositDetritus(investment,water)
   if(lakeTaxa214.includes(k))a.reserve215=0
   a.adultDays*=1-fraction;a.clock=0;logTurn214(k,false)
  }
  return
 }
 // Lay eggs near prey. New aphid colonies disperse onto host shoots.
 const centre=nursery||a,spread=nursery?.42:school214(k)?.85:1.7
 for(let i=0;i<5;i++){
 const x=centre.x+(R()-.5)*spread,z=centre.z+(R()-.5)*spread
 if(!(water?wet:land)(x,z)||!sameSide(a,{x})||k>=22&&zone(a,true)!==zone({x,z},true))continue
 if(nursery&&!landReach213({x,z},nursery))continue
 if(school214(k)&&!waterReach212(a,{x,z}))continue
 if(k===23&&enabledLife(8)&&(height(x,z)<=-.35||!cover211({x,z},1.1)))continue
 if(k===25&&enabledLife(8)&&!cover211({x,z},1.1))continue
 const mass=a.b*.32
 a.b-=mass;a.clock=0
 if(lakeTaxa214.includes(k))a.reserve215=0
 const child=addPatch(k,{x,z},mass)
 breedSmall(a,child)
 return
 }
}


// Keep compact population snapshots and recent ancestry after parents disappear.
function recordFamilies(){
 if(w.study?.control)return
 const data=w.succ.trees??={},day=Math.floor(w.day)
 const grouped={}
 for(const p of w.plants)(grouped['p'+plantType(p)]??=[]).push(p)
 for(const a of w.web.patches)(grouped['t'+a.k]??=[]).push(a)
 if(w.algae>.01&&w.succ.strains?.length)grouped.algae=w.succ.strains
 for(const [id,group] of Object.entries(grouped)){
 const plant=id[0]==='p'||id==='algae',tree=data[id]??={history:[],links:[]}
 const sums=Array(id==="algae"?3:plant?5:4).fill(0)
 let gen=0
 for(const p of group){
 const dna=plant?botany(p):smallGenes(p)
 for(let i=0;i<sums.length;i++)sums[i]+=dna[i]
 gen=Math.max(gen,plant?p.gen:p.generation)
 }
 const recent=group.slice(-40).filter(p=>p.parent!=null)
 const known=new Set(tree.links.map(a=>a.id))
 for(const p of recent)if(!known.has(p.id))tree.links.push({id:p.id,parent:p.parent,donor:p.donor,gen:plant?p.gen:p.generation,origin:plant?p.origin:'繁殖'})
 if(tree.links.length>60)tree.links.splice(0,tree.links.length-60)
 const point={day,gen,n:group.length,mean:sums.map(x=>+(x/group.length).toFixed(3))}
 tree.first??=point
 if(tree.history.at(-1)?.day===day)tree.history.pop()
 tree.history.push(point)
 if(tree.history.length>60)tree.history.shift()
 }
}

// A daily census keeps landscape feedback and lineage tracking out of the frame loop.
function terrainCycle(){
 const shade=community().cover/100,medium=media[w.garden.layers[0]]
 let slope=0,shore=0
 for(let x=-3;x<=3;x++)for(let z=-3;z<=3;z++){
 const h=height(x,z)
 slope+=Math.abs(h-height(x+.5,z))+Math.abs(h-height(x,z+.5))
 if(h>=.03&&h<.35)shore++
 }
 const bank=hasLake()?clamp(shore/17+w.plants.filter(p=>plantType(p)===12).length*.015,0,1):0
 const roots=clamp(w.plants.length/110,0,1)
 const detritus=webMass(3)+webMass(4)
 w.succ.hydrology={shade,bank,retention:clamp(.93+medium[2]/80+roots*.22,.55,1.35),
 runoff:clamp(.75+slope/42-.35*roots,.45,1.55),
 open:clamp(.9+.35*bank-.22*gardenShade(),.6,1.25),decay:.78+.45*detritus/(1+detritus)}
}
const algaTraits=['耐冷','弱光利用','营养亲和力']
function initialStrains(){
 return Array.from({length:6},(_,j)=>({id:j+1,gen:1,genes:founder(90001+j,3),share:1/6,turn:0}))
}
function algalDay(){
 const g=w.succ,gained=g.fixedAlgae||0;g.fixedAlgae=0
 if(w.algae<=0||enabledLife(256)&&w.algae<.02){g.strains=[];g.algalFit=1;return []}
 if(!g.strains?.length)g.strains=initialStrains()
 const stress=[clamp((20-w.env.waterTemp)/8,-1,1),clamp(1-effectiveLight()*(1-gardenShade())/12,0,1),clamp(1-w.soil/75,0,1)]
 let total=0,fit=0
 for(const a of g.strains){
 const f=clamp(1+a.genes.reduce((v,x,i)=>v+(x-1)*stress[i]-.22*(x-1)**2,0),.45,1.5)
 fit+=a.share*f
 const turnover=Math.min(1,gained/w.algae)*f
 a.turn+=turnover
 if(a.turn>=.65){a.turn-=.65;a.gen++;a.genes=inheritTraits(a.genes)}
 a.share*=1+turnover;total+=a.share
 }
 for(const a of g.strains){a.share/=total;a.b=a.share*w.algae}
 g.algalFit=fit
 return g.strains
}
function branchDay(){
 const g=w.succ,algae=algalDay()
 g.novel??=[];g.candidates??={};g.observed??={}
 const groups={}
 for(const p of w.plants)(groups['p'+plantType(p)]??=[]).push(p)
 for(const a of w.web.patches)(groups['t'+a.k]??=[]).push(a)
 if(algae.length)groups.algae=algae
 if(!g.survey)g.survey={}
 realismSample(g.survey)
 if(g.tempBounds){
 const z=g.survey.real
 if(z.n%40===0)z.ranges.pop()
 z.ranges.push(g.tempBounds.hi-g.tempBounds.lo)
 if(z.ranges.length>60)z.ranges.shift()
 delete g.tempBounds
 }
 const next={}
 for(const [id,all] of Object.entries(groups)){
 const plant=id[0]==='p',alg=id==='algae',k=+id.slice(1)
 const labels=alg?algaTraits:plant?traitLabels:smallLabels
 const day=Math.floor(w.day)
 if(g.observed[id]?.last!==day-1)g.observed[id]={first:day}
 g.observed[id].last=day
 const days=day-g.observed[id].first+1
 if(days<5||g.novel.length>=40)continue
 const families=new Map()
 for(const a of all){
 if(a.novel||a.b<.04||(a.risk||0)>.55)continue
 const root=alg?a.id:plant?a.root??a.id:a.family
 if(!families.has(root))families.set(root,[])
 families.get(root).push(a)
 }
 for(const [root,members] of families){
 const gen=a=>plant||alg?a.gen:a.generation
 const descendants=members.filter(a=>gen(a)>=3)
 if(!descendants.length||(!alg&&descendants.length<2)||alg&&members[0].share<.07)continue
 const base=founder(root+(alg?90000:plant?0:80000),labels.length)
 const mean=labels.map((_,j)=>descendants.reduce((s,a)=>s+(plant||alg?a.genes:a.traits)[j],0)/descendants.length)
 const depth=Math.max(...descendants.map(gen))-1
 let forces
 if(alg)forces=[(20-w.env.waterTemp)/8,1-effectiveLight()*(1-gardenShade())/12,1-w.soil/75]
 else if(plant){
 const m=micro(descendants[0]),band=tolerances[7+k]
 forces=[1-m.light/14,descendants[0].rootLoad||0,((band[1]+band[2])/2-m.temp)/10,k===7?0:1-m.soil/62,0]
 }else forces=labels.map((_,j)=>descendants.reduce((s,a)=>s+(a.exposure?.[j]||0),0)/descendants.length/5)
 let axis=-1,gap=0
 for(let j=0;j<labels.length;j++){
 const change=mean[j]-base[j]
 if((j!== (plant?2:0)&&forces[j]<0)||Math.abs(forces[j])<.2||change*forces[j]<=0)continue
 if(Math.abs(change)>gap){gap=Math.abs(change);axis=j}
 }
 if(axis<0||gap<.1)continue
 const key=id+'-'+root+'-'+axis+'-'+Math.sign(forces[axis])
 const stable=(g.candidates[key]?.stable||0)+1
 const reason=(alg?['水温','弱光','低养分']:plant?['遮阴','根系竞争','气温','干旱','传粉']:['温度','干燥或低氧','食物不足','生存压力'])[axis]
 const test={discoveryRules:recordRules(g.candidates[key]?.discoveryRules),id,root,stable,depth,days,gap:Math.round(gap*100),trait:labels[axis],reason}
 // A second family with the same adaptation needs a distinct phenotype.
 if(g.novel.some(b=>b.source===id&&(b.root===root||
    b.evidence.trait===test.trait&&Math.sign(b.evidence.shift)===Math.sign(forces[axis])&&Math.abs(b.mean[axis]-mean[axis])<.15)))continue
 if(stable<evolutionPace.stable||days<evolutionPace.family||depth<4||discoveryWait()){next[key]=test;continue}
 w.lastBranchDay=day
 const serial=g.novel.length+1
 const evidence={...test,route:alg?'藻系分化':plant?'植物分化':'小型生物分化',origin:subjectName(id),size:descendants.length,grade:gradeSpecies(test.gap),habitat:w.name,mode:0,real:realismResult(g.survey),temp:+(alg?w.env.waterTemp:w.env.temp).toFixed(1),shift:Math.round((mean[axis]-base[axis])*100),stress:+forces[axis].toFixed(2),novel:true}
 const name=reason+'型'+evidence.origin+'·'+serial
 g.novel.push({source:id,root,id:serial,name,day,mean,base,evidence})
 for(const a of descendants)a.novel=serial
 journal('模拟新种 · '+name);note('发现新种 · '+name+'，前往演化树命名或查看科研复核')
 }
 }
 g.candidates=next
}
