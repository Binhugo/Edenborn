// New taxa use local populations in biomass units. A patch is not an individual.
const taxa=[
 ['野蜂','传粉昆虫',13,32,30,85,7,'成蜂采集花粉和花蜜，留在巢内的幼虫靠成蜂供食'],
 ['蚜虫','植食昆虫',9,28,33,90,4,'吸食嫩茎叶，过多会抑制宿主生长'],
 ['瓢虫','捕食昆虫',10,30,30,88,6,'幼虫就近捕食蚜虫，成虫可到花上补食'],
 ['蚯蚓','碎屑食者',6,27,28,86,5,'取食枯落物，依赖湿润透气的土壤'],
 ['腐生真菌','分解者',5,30,35,97,5,'分解枯落物，呼吸释放碳并参与氮循环'],
 ['水蚤','浮游动物',9,27,42,100,5,'滤食浮游藻，是鱼类的食物'],
 ['淡水螺','水生底栖',10,29,38,100,5,'刮食藻类，偏好有水草的水域，怕酸化'],
 ['蝌蚪','两栖幼体',12,28,48,100,6,'摄食藻类，遇险可在水草旁静伏，适宜时变态成蛙'],
 ['泽蛙','两栖成体',12,30,55,100,9,'沿湿岸靠近并扑食昆虫和蚯蚓，繁殖依赖水面'],
 ['蚱蜢','植食昆虫',14,36,18,76,5,'取食草叶和三叶草，是蛙的猎物'],
 ['食蚜蝇','传粉昆虫',12,30,34,91,6,'成虫访花传粉，在蚜虫群附近产卵，幼虫捕食蚜虫'],
 ['仰泳蝽','水生捕食昆虫',11,30,25,100,8,'近水面伏击水蚤和幼小蝌蚪，先让猎物繁殖'],
 ['水虱','底栖碎屑食者',6,26,35,100,5,'取食沉水枯叶，水生真菌有助于软化食物'],
 ['水生真菌','水域分解者',5,26,40,100,5,'分解落水枯叶并消耗溶氧，缺少碎屑时衰退'],
 ['欧亚红松鼠','林冠杂食',4,26,35,86,12,'日间攀树，取食种子与林木果实，偏好连续树冠'],
 ['欧洲刺猬','夜行食虫',8,26,38,91,11,'黄昏出动，捕食蚯蚓和昆虫，寒冷时减少活动'],
 ['蒙古沙鼠','草原啮齿',12,31,16,55,7,'偏好干燥开阔地，采食草籽和嫩叶'],
 ['欧洲棕背䶄','林下啮齿',4,24,42,92,7,'在灌丛和林下取食种子、草叶'],
 ['大山雀','林间鸟类',5,29,32,90,12,'白天觅食昆虫和种子，繁殖育雏需要足够的昆虫'],
 ['欧洲泽龟','淡水杂食',13,29,30,100,14,'浅水活动，日间晒背，摄食螺类与水生小动物'],
 ['斑马鱼','群游鱼类',19,30,60,100,8,'日间群游，取食水蚤等小动物和藻类'],
 ['米虾','底栖杂食',16,28,53,100,5,'在水草附近刮食藻膜和碎屑，遇险弹尾后退'],
 ['欧亚水獭','滨水食肉兽',4,26,0,100,20,'多在黄昏和夜间巡游捕鱼，兼食虾、蝌蚪，偶尔捕鸭。需要隐蔽的河岸与充足鱼群'],
 ['白斑狗鱼','淡水伏击鱼',5,24,52,100,16,'在水草间伏击小鱼和蝌蚪，大型个体偶食幼鸭。春季在浅水植被间产卵'],
 ['普通翠鸟','滨水食鱼鸟',7,28,0,100,13,'白天从岸边俯冲捕小鱼，也吃虾和水生昆虫。浑水会妨碍视线'],
 ['青鳉','浅水群游鱼',13,30,40,100,6,'在浅水中群游，摄食水蚤，兼食藻类。暖季在水草上附卵']]
const decomposerTaxon=k=>[3,4,12,13].includes(k)
const waterLitter=()=>hasLake()?(w.env.silt||0):0

const aquaticTaxon=k=>k>=5&&k<=7||k>=11&&k<=13||k>=19&&k<=25
// Habitat and respiratory medium differ for the two shoreline hunters.
const airHunter211=k=>k===22||k===24
const flower=p=>[10,11].includes(plantType(p))
const webName=id=>typeof id==='number'?taxa[id][0]:id
const webMass=k=>w.web.patches.reduce((n,a)=>n+(a.k===k?a.b:0),0)
const activeTaxa=()=>new Set(w.web.patches.filter(a=>a.b>=.04).map(a=>a.k))
function initWeb(g){
 g.web??={patches:[],flow:{},days:[],next:0,}
}
function flow(from,to,n,kind='取食'){
 if(!(n>0))return
 const key=[webName(from).replaceAll('|','｜'),webName(to).replaceAll('|','｜'),kind].join('|'),f=w.web.flow
 f[key]=(f[key]||0)+n
 if(w.closed&&w.review?.network){
 const m=w.review.network
 m[key]=(m[key]||0)+n
 }
}
function networkFlows(){
 const total={...w.web.flow}
 for(const d of w.web.days.slice(-3))for(const [key,v] of Object.entries(d.flow))total[key]=(total[key]||0)+v
 return total
}
function plantName(p){return tolerances[plantType(p)+7][0]}
function webSite(k,p){
 const water=aquaticTaxon(k),m=micro(p),soil=k===3||k===4
 const [, ,lo,hi,l,h]=taxa[k],temp=water&&!airHunter211(k)?w.env.waterTemp:m.temp
 const submerged=water&&!airHunter211(k),wetness=submerged?wetOxygen():soil?m.soil:m.rh
 const cold=((p.traits?.[0]??1)-1)*16,dry=((p.traits?.[1]??1)-1)*30
 const factors=[
 ['温度',inRange(temp,lo-cold,hi-cold)/11],
 [submerged?'溶氧':soil?'土壤水分':'空气湿度',submerged?Math.max(0,l-dry-wetness)/32:airHunter211(k)?0:inRange(wetness,l-dry,h-dry*.4)/27],
 ['缺少水域',water&&(!hasLake()||!wet(p.x,p.z))?3:0],
 ['水质',water&&!airHunter211(k)?Math.max(waterStress(),k===6?Math.max(0,7-w.garden.ph):0):0],
 ['空气缺氧',water&&!airHunter211(k)?0:Math.max(0,16-oxygen())/4],
 ['岸边干燥',k===8&&(!hasLake()||!m.bank)?.85:0],
 ['土壤过干',k===4?Math.max(0,33-m.soil)/20:0]]
 return factors.reduce((a,b)=>a[1]>=b[1]?a:b)
}
function webSpot(k,pos){
 const water=aquaticTaxon(k)
 if((water&&!hasLake())||(k===8&&!hasLake()))return null
 const sites=water?w.cells:[]
 let best,score=Infinity
 function consider(p){
 if(!p||!(water?wet:land)(p.x,p.z))return
 if(k===8&&!micro(p).bank)return
 const [why,r]=webSite(k,p)
 if(pos&&!sameSide(pos,p))return
 const d=pos?dist(p,pos):0
 const value=r+d*.1
 if(value<score){best={x:p.x,z:p.z,r,why};score=value}
 }
 if(pos)consider(pos)
 if(water)for(let i=0;i<sites.length;i+=3)consider(sites[i])
 else for(let i=-10;i<=10;i++)for(let j=-10;j<=10;j++)consider({x:i*.42,z:j*.42})
 return best
}
function addPatch(k,p,b=.8){
 const a={k,x:p.x,z:p.z,b,id:++w.web.next,age:0,risk:0,food:1,reason:'适应中'}
 smallGenes(a);w.web.patches.push(a);return a
}
const aphidHost=p=>[6,10,11,12].includes(plantType(p))&&p.b>=.14
const patchCapacity=()=>Math.min(72,45+Math.floor(Math.max(0,area()-1)*12))
// Snapshot the shared resources once per quarter day, never per rendered individual.
const quotas=new WeakMap()
function limits(refresh=false){
 const tick=Math.floor(w.day*4),old=quotas.get(w)
 if(!refresh&&old&&old.tick===tick)return old
 const scale=area(),pond=hasLake()?w.waterArea:0
 const landArea=scale*Math.max(.05,(60-pond)/52),water=scale*pond/9
 const plants=Array(13).fill(0),patches=Array(taxa.length).fill(0),pop=Array(7).fill(0)
 let herbs=0,leaves=0,hosts=0,flowers=0,canopy=0,shore=0
 for(const p of w.plants){
 const k=plantType(p);plants[k]++
 if(!isAquatic(p)&&k!==8)leaves+=Math.max(0,p.b-(p.k?1.4:.22))
 if(!p.k&&!isAquatic(p)&&k!==8)herbs+=Math.max(0,p.b-.15)
 if(aphidHost(p))hosts++
 if(flower(p)&&p.b>.14)flowers++
 if(isCanopy(p))canopy++
 if(k===12)shore++
 }
 const pressure=Array(5).fill(0),microRisk=Array(taxa.length).fill(0)
 for(const a of creatures()){
 const k=rootType(a);pop[k]++;pressure[k>=5?k-5:k]+=clamp(a.risk||0,0,1)
 }
 const biomass203=taxa.map(()=>0)
 for(const p of w.web.patches){biomass203[p.k]+=p.b;patches[p.k]++;microRisk[p.k]+=clamp(p.risk||0,0,1)}
 const r=pop[0]+pop[5],fish=pop[2],deer=pop[4]
 const regional=scaleWorld()>1.05||w.evo.divider?localSupply205(herbs):null
 const gas=clamp(oxygen()/17,.1,1),do2=clamp(wetOxygen()/70,0,1)
 const larvae=w.web.patches.reduce((n,a)=>n+(a.k===7&&a.age<2?a.b:0),0)
 const algae=w.algae,bugs=biomass203[5]+biomass203[7],food=algae/(1+.15*(biomass203[5]+biomass203[6]+biomass203[7]))
 const space=[54*landArea,8*landArea,32*water,4*water,6*landArea]
 const targetMass=regional?regional.prey:r+.48*w.web.patches.reduce((n,p)=>n+(smallPrey205(p)?p.b:0),0)
 const alternative=Math.max(0,targetMass-(regional?regional.rabbits:r))
 const meals=[herbs*.47/(1+.12*deer+.1*biomass203[9]),targetMass/2.35*(r+alternative)/(r+alternative+pop[1]+pop[6]+.01),food*.48+Math.min(4,waterLitter()*.14)+bugs*2/(1+.4*biomass203[11])+biomass203[12],food*.12+biomass203[6]*.7+bugs,leaves*.14/(1+r*.025)]
 // Widely scattered bites cannot support as many dependent young as continuous pasture.
 if(regional)meals[0]*=regional.grazing
 // Net resource trend buffers recruitment before the standing crop is depleted.
 const history=w.resources20
 if(history?.length>=3)for(const k of [0,2,3,4]){
  const i=k===2||k===3?1:0,trend=(history.at(-1)[i]-history[0][i])/(history.length-1)
  meals[k]*=clamp(1+trend*2/(history.at(-1)[i]+5),.65,1.12)
 }
 // Avoid expanding a predator cohort on a brief prey boom. Recent intake matters while gestating.
 if(history?.length>=3){
  const prey=history.reduce((sum,row)=>sum+(row[2]??r),0)/history.length
  meals[1]*=r+alternative>0?clamp(((prey+alternative)/(r+alternative))**.65,.62,1.22):0
 }
 const stock=space.map((n,i)=>Math.min([115,24,72,16,21][i],Math.ceil(n*1.35)))
 const foodStress194=[]
 const animal=space.map((n,i)=>{
 const count=pop[i]+(i<2?pop[i+5]:0)
 const stress=pressure[i]/Math.max(1,count)
 const fit=1-stress*(.48+.52*stress)
 foodStress194[i]=Math.max(0,Math.floor(Math.min(n,meals[i]*.8,stock[i])*fit*(i===2?do2:gas)))
 return Math.max(0,Math.floor(Math.min(n,meals[i],stock[i])*fit*(i===2?do2:gas)))
 })
 const supply=[flowers/3,hosts*.52,biomass203[1]/1.33,w.waste/2,w.waste/1.8,food/3,food/5,food/4,(biomass203[9]+biomass203[3]+biomass203[1]+biomass203[10])*.55,(plants[0]+hosts)/9,Math.min(flowers/3,1+biomass203[1]),(biomass203[5]+larvae)/(2.2+.25*fish),waterLitter()/(1.8+biomass203[13]*.15),waterLitter()/(1.6+biomass203[12]*.15)]
 supply.push(canopy*.35+plants[6]*.3,(biomass203[3]+biomass203[9]+biomass203[10])*.85,herbs*.18,Math.min(herbs*.25,canopy+plants[6]),canopy*.28+biomass203[1]+biomass203[9],biomass203[6]+biomass203[12]+biomass203[21],bugs*1.4+food*.13,food*.21+waterLitter()*.8)
 // Birds and otters share small fish with pike. Waterfowl are occasional
 // catches and never counted as a sustainable food supply for any hunter.
 const shoal=biomass203[20]+biomass203[25],otter=biomass203[22],pike=biomass203[23],bird=biomass203[24]
 const smallKoi=enabledLife(128)?w.pond.reduce((n,p)=>n+Number(p.k===0&&p.e>0&&koiSize211(p)<.85),0):0
 const fishSupply=enabledLife(128)?fish:0
 const visibility=clamp(1-w.garden.haze/105,.09,1)
 supply.push(
  (fishSupply*.34+shoal*.55+biomass203[21]*.16+biomass203[7]*.12)/(1+.35*pike+.23*bird),
  (smallKoi*.62+shoal*.68+biomass203[7]*.28)/(1+.37*otter+.25*bird),
  (shoal*.82+biomass203[21]*.38+biomass203[11]*.24)*visibility/(1+.3*(otter+pike)),
  (biomass203[5]*1.95+food*.065)/(1+.18*biomass203[20]+.06*fish))
 const lake214=lakeBudget214(supply,biomass203,patches,food,visibility)
 const smallSpace=supply.map((_,k)=>k===8?Math.min(water*6,landArea*6):k>=22?[1.25,2.1,2.3,11][k-22]*water:aquaticTaxon(k)?10*water:landArea*(k===1?17:10))
 const limit=smallSpace.map((v,k)=>Math.min(k===1?24:18,Math.ceil(v*1.35)))
 const tiny=supply.map((v,k)=>Math.floor(Math.min(v,smallSpace[k],limit[k])*(aquaticTaxon(k)&&!airHunter211(k)?do2:gas)*(1-microRisk[k]/Math.max(1,patches[k]))))
 // The first flush of algae is not a stable food supply. Reserve feeding space for future cohorts.
 const fishRoom=Math.floor(Math.min(water*9,animal[2])*(history?.length>=5?1:.66))
 animal[2]=Math.max(0,fishRoom)
 const breeding=animal.slice()
 // Current feeding demand stays unchanged. Estimate the overlap between
 // cohorts during the next rearing period, not just today's empty spaces.
 // Rabbits turn over within the breeding season. For seasonal foxes the
 // next opportunity may be an entire 24-day game year away.
 // Territorial space and food are different constraints. Older foxes range
 // less and can share part of a home range with the next cohort. They still
 // eat: overlap never increases the prey budget or supplies a missing mate.
 let overlap=0,dependents=0,stores=0,foxTurnover=0,rabbitTurnover=0
 for(const a of creatures()){
  const k=kind(a),age=a.age+(a.ageOffset||0)
  if(k===0&&enabledLife(32)){
   const maturity=lifeRules[0].adult
   rabbitTurnover+=clamp((age-lifeSpan205(a)+maturity*5)/(maturity*5),0,1)
  }
  if(k===2&&enabledLife(32)&&(stageOf(a)==='老年'||age>lifeRules[k].old*.65)&&a.risk<.4&&meals[k]>=pop[k]*.85)
   breeding[k]=Math.min(stock[k],Math.ceil(space[k]),breeding[k]+1)
  if(k===1){
   if(enabledLife(32)){
    overlap+=territoryShare205(a)
    const horizon=lifeRules[1].term+lifeRules[1].adult+(w.ctrl.seasons&&enabledLife(4)?24:lifeRules[1].rest)
    foxTurnover+=clamp(1-(lifeSpan205(a)-age)/horizon,0,1)
   }
   // Measured body condition can bridge a temporary dip in hunting.
   // Only a reproductive adult's surplus counts, and the litter is paid
   // for directly from the parent's reserve at birth.
   if(stageOf(a)==='成年'&&!a.brood&&a.strain<.36)
    stores+=clamp(a.e/(lifeRules[1].food*a.dna[4])-.73,0,.42)
   dependents+=1-clamp((age-1)/5,0,1)
  }
 }
 breeding[4]=deerRecruitment215(breeding[4],stock[4],meals[4],gas,deer)
 breeding[0]=Math.min(stock[0],Math.floor(space[0]),Math.floor(breeding[0]+rabbitTurnover*clamp(meals[0]/Math.max(1,r),0,1)))
 breeding[2]=Math.min(breeding[2],animal[2]+Math.ceil(animal[2]*.25))
 // A surplus at the start of a run does not immediately create new territories.
 const sustained=history?.length>=5?Math.min(r,history.reduce((sum,row)=>sum+(row[2]??r),0)/history.length):r
 const territories=Math.ceil(Math.min(landArea*2.2,1+Math.sqrt(Math.max(0,Math.min(sustained+alternative,targetMass)))*.39))
 animal[1]=Math.min(animal[1],territories)
 // Parents provision their litter and the kits use part of the adults'
 // territory until they disperse. Allow only the fraction actually available
 // under BOTH constraints, including the other kits already on the ground.
 const foxes=pop[1]+pop[6]
 const room=territories+overlap-foxes+.55*dependents
 const sustainedFood=meals[1]+Math.min(.26*meals[1],stores)
 const head=sustainedFood*gas-foxes+.4*dependents+.84*foxTurnover-.45*pressure[1]
 const kitRoom=Math.floor(Math.min(head/.56,room/.58))
 breeding[1]=sustainedFood<=0?0:Math.min(stock[1],Math.floor(space[1]),Math.max(0,foxes+kitRoom))
 const totalPlants=Math.min(650,Math.round(310*landArea+90*water))
 const seedlings=plants.map((n,k)=>{
 const room=(k===7?water:landArea)*([1,9].includes(k)?36:[6,8].includes(k)?58:175)
 return Math.floor(Math.min(room,Math.max(0,totalPlants-w.plants.length+n))*clamp(w.soil/([1,6,8,9].includes(k)?45:22),0,1)*clamp(1-plantStress(k),0,1))
 })
 const info={lake214,foodStress194,seedlings,tick,gas,breeding,landArea,water,plants,patches,pop,animal,tiny,limit,stock,totalPlants,hosts,flowers,canopy,shore,biomass203,supply}
 quotas.set(w,info);return info
}
function intakeReason(id,q=limits()){
 const k=+id.slice(1)
 if(id==='algae')return w.algae+12>Math.max(12,w.waterArea*8*area())*1.2?'藻量接近水域上限':''
 if(id[0]==='p')return w.plants.length>=q.totalPlants?'种植空间不足，先疏植或扩建':''
 if(id[0]==='t')return patchLimitReason(k)
 const i=k>=5?k-5:k,count=q.pop[i]+(i<2?q.pop[i+5]:0)
 return count>=q.stock[i]?'同类已达 '+q.stock[i]+' 只，请扩建或腾出空间':''
}
function stockLimit(k){return limits().limit[k]}
function patchLimitReason(k){
 if(w.web.patches.length>=patchCapacity())return '全球小型种群已满 · '+patchCapacity()+' 群，请收集部分过密种群'
 const max=stockLimit(k)
 if(w.web.patches.filter(a=>a.k===k).length>=max)return webName(k)+'已达 '+max+' 群 · '+'请扩建或腾出空间'
 return ''
}
const ladybirdRange213=stage=>(stage==='成虫'?2.6:1.4)/Math.sqrt(scaleWorld())
function aphidGuide(){
 const patches=w.web.patches,hosts=w.plants.filter(aphidHost)
 const aphids=patches.filter(a=>a.k===1),beetles=patches.filter(a=>a.k===2)
 const a=webMass(1),b=webMass(2)
 let text='蚜虫 '+aphids.length+' / '+stockLimit(1)+' 群 · 生物量 '+a.toFixed(2)+'　瓢虫 '+beetles.length+' 群 · 生物量 '+b.toFixed(2)+'　寄主 '+hosts.length+' 株。'
 if(hosts.length<10||aphids.some(p=>!hosts.some(h=>sameSide(p,h)&&dist(p,h)<=2.6)))return text+' 先在蚜虫附近补种三叶草、野花、灌木或莎草。普通草丛不能供食。'
 const sheltered=[...aphids,...beetles].filter(p=>p.winter204)
 if(sheltered.length)return text+' 正在越冬的有 '+sheltered.length+' 群。保留寄主和林下枯落物，等连续回暖后再检查若蚜与瓢虫是否恢复取食。'
 if(beetles.some(p=>{
  const stage=lifeStage(p)
  return (stage==='幼虫'||stage==='成虫')&&!aphids.some(q=>dist(p,q)<=ladybirdRange213(stage)&&landReach213(p,q))
 }))return text+' 有瓢虫暂时够不到蚜虫。幼虫活动范围更小，先观察它所在的寄主。隔着水面或隔离带时，可在同一侧分散补放。'
 if(b>0&&a<3*b)return text+' 猎物偏少。先收集部分瓢虫，或补蚜虫到瓢虫生物量的 3 倍以上。'
 return text+' 先建立 4–6 群蚜虫，再引入 1 群瓢虫。观察两天，确认两者都能取食。'
}
function releaseTaxon(k,p){
 if(w.closed||w.report||w.pending||w.funds<taxa[k][6])return '当前不可引入或经费不足'
 if(!(aquaticTaxon(k)?wet:land)(p.x,p.z))return aquaticTaxon(k)?'请选择水域':'请选择陆地'
 if(k===8&&(!hasLake()||!micro(p).bank))return '请在有水的湖岸边放置'

 limits(true);const reason=patchLimitReason(k);if(reason)return reason
 addPatch(k,p);w.started=true;w.funds-=taxa[k][6];note('引入'+webName(k));return ''
}
// A wild-bee larva is fed in the nest. Stored provisions are part of
// the adult colony's biomass. Neither larva nor nurse creates new food.
function landNurse214(a,take,ask){
 const nurse=nearest(a,w.web.patches,p=>p.k===0&&!p.winter204&&lifeStage(p)==='成虫'&&
  (p.id===a.parent||p.family===a.family)&&p.b>.14,4)
 if(!nurse)return
 const surplus=Math.min(availablePatch(nurse.b),nurse.b-.14)
 take('野蜂巢粮',surplus,Math.min(ask,nurse.b*.027),n=>nurse.b-=n)
}
// Egg placement must leave crawling larvae on the same patch of land
// as their food. Adult hoverflies can feed at flowers away from aphids.
function landNursery214(a){
 if(a.k===1)return nearest(a,w.plants,p=>aphidHost(p)&&landReach213(a,p),1.6)
 if(a.k!==2&&a.k!==10)return
 return nearest(a,w.web.patches,b=>b.k===1&&!b.winter204&&availablePatch(b.b)>.1&&connected(a,b),3.8)
}
function webEat(a,ask){
 const k=a.k,water=aquaticTaxon(k),stage=lifeStage(a)
 let eaten=0
 function take(source,available,limit,remove){
 const bite=Math.min(ask-eaten,available,limit)
 if(bite<=0)return 0
 remove(bite);eaten+=bite;flow(source,k,bite)
 return bite
 }
 if(stage==='卵'||stage==='蛹'||a.winter204||ask<=0)return 0
 if(k===0&&stage==='幼虫')landNurse214(a,take,ask)
 if(k===3||k===4)take('枯落物',w.waste,w.waste*.28,n=>w.waste-=n)
 if(k>=22){
  const catchMass=feed211(a,take,ask)
  eaten+=catchMass
 }
 else if(k>=14)feed20(a,take,ask)
 else if(k===11){
 for(const b of w.web.patches){
 if(eaten>=ask)break
 if(!backswimmerPrey213(b)||dist(a,b)>2.6||!waterReach212(a,b))continue
 const cover=(aquaticPlants214||w.plants).some(p=>isAquatic(p)&&dist(p,b)<.65)
 take(b.k,availablePatch(b.b),Math.min(ask-eaten,b.b*(cover?.055:.14)*b.b/(b.b+.24))*lakeExposure213(b),n=>b.b-=n)
 }
 }else if(k===12||k===13){
 const accessible=waterLitter()
 take('底泥有机物',accessible,accessible*(k===13?.22:.12+.08*Math.min(1,webMass(13))),n=>w.env.silt-=n)
 }else if(water){
 const refuge=1+3*(w.succ.hydrology?.bank||0)
 take('水藻',availableAlgae(),Math.min(w.algae*.19,ask*w.algae/(w.algae+refuge)),n=>w.algae-=n)
 }
 if(k===2){
 a.prey203=0
 // Adults relocate to reachable colonies. Sparse prey and competing predators limit capture.
 const radius=ladybirdRange213(stage)
 let prey=0,rivals=0
 for(const b of w.web.patches){
 if(!sameSide(a,b))continue
 if(dist(a,b)>radius)continue
 if(!b.winter204&&(b.k===2||b.k===10)&&
  (lifeStage(b)==='幼虫'||b.k===2&&lifeStage(b)==='成虫')&&landReach213(a,b))rivals+=b.b
 if(b.k===1&&!b.winter204&&landReach213(a,b))prey+=b.b
 }
 if(prey>0){
 // Encounter rate saturates. Unreachable/sparse colonies stay hard to exploit.
 // A dense local host is easier to search than a broad foraging radius.
 const encounter=prey*prey/(prey*prey+.12+.23*rivals)
 const amount=ask*encounter*prey/(prey+.12+.28*rivals)
 for(const b of w.web.patches)if(b.k===1&&!b.winter204&&dist(a,b)<=radius&&landReach213(a,b))
 take(1,availablePatch(b.b),Math.min(.074*b.b,amount*b.b/prey)*landAccess213(b),n=>b.b-=n)
 }
 }
 // Adult ladybirds can supplement a lean meal at flowers. Larvae still need prey.
 if(k===2)a.prey203=eaten
 if(k===2&&stage==='成虫'&&eaten<ask*.55&&w.env.sun>.1){
  for(const p of w.plants){
   if(eaten>=ask*.55)break
   if(flower(p)&&p.b>.28&&dist(a,p)<1.85&&landReach213(a,p))
    take(plantName(p),availablePlant(p),Math.min(.006,ask*.55-eaten),n=>p.b-=n)
  }
 }
 if(k===8||k===10&&stage==='幼虫'){
 const prey=k===8?[9,3,1,10]:[1],radius=(k===8?.82:.66)/Math.sqrt(scaleWorld())
 const accessible=w.web.patches.filter(b=>prey.includes(b.k)&&!b.winter204&&dist(a,b)<=radius&&landReach213(a,b))
 const stock=accessible.reduce((n,b)=>n+b.b,0)
 // Count only nearby, active predators consuming this resource.
 let rivals=0
 if(k===10){
  for(const b of w.web.patches){
   if(b.winter204||(b.k!==2&&b.k!==10)||dist(a,b)>radius*2||!landReach213(a,b))continue
   if(lifeStage(b)==='幼虫'||b.k===2&&lifeStage(b)==='成虫')rivals+=b.b
  }
 }else rivals=webMass(k)
 ask*=stock/(stock+.28+.32*rivals)
 for(const j of prey)for(const b of accessible){
  if(j!==b.k)continue
  take(j,availablePatch(b.b),Math.min(ask-eaten,b.b*.23*(j===3?.4:1))*landAccess213(b),n=>b.b-=n)
 }
 }
 if(k===1||k===9||(k===0||k===10)&&stage==='成虫'){
 const nectar=k===0||k===10
 if(nectar&&w.env.sun<=0)return eaten
 for(const p of w.plants){
 if(eaten>=ask)break
 if(!sameSide(a,p)||p.b<.14||dist(p,a)>(nectar?4:2.6))continue
 const type=plantType(p)
 if( nectar?!flower(p):k===1?!aphidHost(p):![0,4,10,11,12].includes(type))continue
 if(!nectar&&!landReach213(a,p))continue
 take(plantName(p),Math.min(availablePlant(p),Math.max(0,p.b-.13)),nectar?.011:k===1?Math.min(.04,p.b*.075):.027,n=>{
 p.b-=n
 if(nectar&&stage==='成虫'){p.pollinated=w.day+2;flow(k,plantName(p),1,'传粉')}
 })
 }
 }
 const efficiency=k===11?.74:k===12?.32:k===13?.36:k===4?.36:k===3?.27:k===2||k===8?.76:k===15?.67:k>=22&&k<=24?.72:.56
 a.b+=eaten*efficiency
 const remains=eaten*(1-efficiency)
 const used=respire(remains*(k===4||k===13?.92:.55),water&&!airHunter211(k))
 depositDetritus(remains-used,water)
 if(decomposerTaxon(k)){
 w.env.flux.decay+=used
 flow(k,'铵态氮',used,'矿化')
 }
 if(eaten>0&&k!==4&&k!==13&&typeof lifeFX211!=='undefined')lifeFX211.eat(a,'t'+k)
 return eaten
}
function webPredators(){
 for(const predator of w.pond){
 if(!pondForager213(predator))continue
 const prey=nearest(predator,w.web.patches,p=>pondMenu214(predator).includes(p.k)&&p.b>.04&&availablePatch(p.b)>0&&waterReach212(predator,p),1.4)
 if(!prey)continue
 const cover=w.plants.some(p=>(isAquatic(p)||plantType(p)===12)&&dist(prey,p)<.8)
 const encounter=prey.b/(prey.b+(cover?.85:.35))
 const n=Math.min(availablePatch(prey.b),prey.b*(cover?.04:.11),.026)*encounter*lakeExposure213(prey)
 prey.b-=n;predator.e+=n*.72;depositDetritus(n*.28,true);flow(prey.k,speciesOf(predator).name,n)
 if(n>0&&typeof lifeFX211!=='undefined')lifeFX211.eat(predator,'a'+rootType(predator))
 }
}
function aphidHostNear201(a){return w.plants.some(p=>aphidHost(p)&&sameSide(a,p)&&dist(a,p)<1)}
// Overwintering is a state of an existing cohort. No hidden egg bank or calendar spawns.
// Temperature is sampled four times a day. The running mean prevents nightly stage flips.
function siteFlush204(a){
 return w.ctrl.seasons&&season()===0&&a.thermal204>10&&a.risk<.35&&aphidHostNear201(a)
}
function rest204(a,shelter){
 const k=a.k,site=micro(a),measured=site.temp
 const mean=a.thermal204=(a.thermal204??measured)*.79+.21*measured
 const threshold=taxa[k][2],short=lightHours()<=11.5
 if(a.winter204){
  a.heat204=(a.heat204||0)+.25*Math.max(0,mean-threshold+2)
  if(mean<threshold-1)a.heat204=0
  if(a.heat204<(a.winter204==='卵'?2.4:3.7))return true
  if(a.k===1&&a.winter204==='卵'&&!w.plants.some(p=>p.id===a.eggHost204&&aphidHost(p)&&sameSide(a,p)))return true
  if(a.winter204==='卵'){
   a.stage=0;a.clock=0;a.adultDays=0
   if(a.k===1){a.generation=(a.generation||1)+1;a.age=0}
   w.succ.transitions=(w.succ.transitions||0)+1
  }
  delete a.winter204;delete a.heat204
  return false
 }
 if(mean>threshold+(short?1.25:-1.5))return false
 const stage=lifeStage(a)
 if(k===1&&stage==='成蚜'&&short&&a.b>.12&&a.food>.38&&a.clock>.65){
  const host=nearest(a,w.plants,p=>aphidHost(p)&&p.b>.19&&connected(a,p),1.55)
  if(!host)return false
  // Autumn adults invest part of their own mass in viable eggs on the host.
  const spent=availablePatch(a.b)*.31
  a.b-=spent;depositDetritus(spent,false)
  a.winter204='卵';a.eggHost204=host.id;a.x=host.x;a.z=host.z;a.hungry=0
 }else if(k===2&&stage==='成虫'&&shelter>.14)a.winter204='成虫'
 else if(k===10&&stage==='成虫'&&shelter>.18)a.winter204=stage
 else if(k===9&&stage==='卵'||k===10&&stage==='蛹'||k===0&&stage==='成虫'&&shelter>.24)a.winter204=stage
 else return false
 a.heat204=0
 return true
}

// Hibernation requires persistent local cooling and nesting cover. An
// exposed hedgehog cannot use a cold night as a free pause. The same
// cohort pays maintenance from its reserves until sustained warming.
function hedgehogRest215(a){
 const temp=micro(a).temp
 const mean=a.thermal204=(a.thermal204??temp)*.79+.21*temp
 const sheltered=groundCover213(a)>.18
 if(a.winter204){
  if(!sheltered||mean>11)delete a.winter204
 }else if(mean<9&&sheltered)a.winter204='冬眠'
 if(!a.winter204)return false
 a.rest20=true;a.curl20=false
 return true
}

const resting213=(k,stage)=>stage==='卵'||stage==='蛹'||(stage==='成虫'&&(k===0||k===10)&&w.env.sun<=0)
const groundCover213=a=>clamp(micro(a).shadow+w.waste/(w.waste+16)*.6,0,1)
let aquaticPlants214
function webTick(){
 if(!w.web.patches.length)return
 // Plants do not move or change type during this synchronous quarter-day
 // pass. Recheck biomass on use. Never reuse this list in another globe.
 aquaticPlants214=w.plants.filter(p=>isAquatic(p)||plantType(p)===12)
 try{advanceCohorts214()}finally{aquaticPlants214=null}
}
// A census spans six hours. Integrate the overlap with usable daylight
// rather than letting a single dawn sample turn a whole meal on or off.
function daylight215(day,hours,transmission,threshold){
 if(transmission<=threshold)return 0
 const half=hours/24*Math.acos(threshold/transmission)/Math.PI
 const d=Math.abs(day%1-.5)
 return clamp((Math.min(d+.125,half)-Math.max(d-.125,-half))*4,0,1)
}
let light215,dusk215
function activity215(k){
 const sun=aquaticPlants214?light215:Number(w.env.sun>.12)
 return k===22?(aquaticPlants214?dusk215:Number(w.env.sun<=.4)):k===20||k===24||k===25?sun:1
}
// Brief suboptimal exposure and sustained chilling have different effects.
// Shelter attenuates a short cold front, never severe or prolonged cold.
function chill215(a,winter,risk,shelter){
 const load=a.chill215||0
 a.chill215=clamp(load+(winter?.25*clamp(risk,.12,1):-.18),0,4)
 if(!winter)return risk
 const refuge=cover211(a,.78)?.78:height(a.x,a.z)<-.4?.52:.12
 const severity=clamp((risk-1.02)*2.6,0,1)
 const buffering=clamp(shelter*(.71+.26*refuge),0,.94)*(1-.76*severity)*(1-.48*a.chill215/4)
 return risk*(1-buffering)
}
function advanceCohorts214(){
 const transmission=1-shadePercent()/100,hours=lightHours()
 light215=daylight215(w.day,hours,transmission,.12)
 dusk215=1-daylight215(w.day,hours,transmission,.4)
 const net=w.web,dt=.25
 const before=activeTaxa(),cohorts=net.patches.slice()
 // Resolve short defensive moves before anyone takes a meal. The predator
 // must not bypass a shell or a retreat just because it was stocked first.
 for(const a of cohorts){
 if(a.b<.025)continue
 const k=a.k,water=aquaticTaxon(k)
 if((water?!wet(a.x,a.z):!land(a.x,a.z))){
 const p=webSpot(k,a);if(p){delete a.prev20;a.x=p.x;a.z=p.z}
 }
 if(a.reaction213)a.reaction213=null
 if(a.intake213!=null)a.intake213=null
 if(k===15&&hedgehogRest215(a))continue
 if(k>=14){move20(a);continue}
 if(!water&&insectStages(k)&&rest204(a,groundCover213(a)))continue
 if(!resting213(k,lifeStage(a))){
  if(water)lakeAlert213(a)
  else landAlert213(a)
 }
 }
 for(const a of cohorts){
 if(a.b<.025)continue
 const k=a.k,water=aquaticTaxon(k),traits=smallGenes(a),stage=lifeStage(a)
 const fled=a.intake213!=null,resting=resting213(k,stage)
 const [why,exposure]=webSite(k,a)
 const winter=why==='温度'&&(water&&!airHunter211(k)?w.env.waterTemp:micro(a).temp)<taxa[k][2]
 const insect203=insectStages(k)&&!water,coldRest=(insect203||k===15)&&a.winter204
 const shelter=winter||coldRest?(water?clamp(w.env.lake/140,0,1):groundCover213(a)):0
 const egg=coldRest&&a.winter204==='卵'
 const lostHost=egg&&k===1&&!w.plants.some(p=>p.id===a.eggHost204&&aphidHost(p)&&sameSide(a,p))
 if(!egg&&a.eggHost204!=null)delete a.eggHost204
 // Cool water reduces both intake capacity and maintenance in fish.
 const thermal=school214(k)?clamp(Math.pow(1.75,(w.env.waterTemp-22)/10),.42,1.16):1
 // Large ambush fish turn over biomass more slowly than small schooling
 // fish. Scale demand and expenditure together. Fry still grow rapidly.
 const turnover=k===23?1-.49*(a.grow214??1):1
 const metabolic=thermal*turnover*(coldRest?(egg?.075:.17):winter&&k!==18?clamp(1-exposure*1.4,.22,1):1)
 // Short dry spells are less damaging than prolonged desiccation to sheltered colonies.
 const protectedSite=why==='空气湿度'&&[0,1,2,9,10,14,15,17,18].includes(k)
 // Dry nesting ground buffers brief spells of humid air for hedgehogs.
 const bed=k===15&&protectedSite&&!micro(a).bank&&micro(a).soil<77?.52:0
 const cover201=protectedSite?clamp(micro(a).shadow+(k===1&&aphidHostNear201(a)?.48:.12)+bed,0,.8):0
 const risk=k===20||k===25?chill215(a,winter,exposure,shelter):
  exposure*(1-(winter?.55:0)*shelter)*(1-cover201)
 const refuge=k>=14&&k<=18&&winter?micro(a).shadow:0
 const chill=(k===20||k===25)&&winter
 const burden=chill?risk*clamp(.14+.086*a.chill215+Math.max(0,exposure-1.12)*2,.14,1):
  coldRest&&winter?risk*.16:insect203?risk*.67:risk*(1-.45*refuge)
 
 a.risk=risk
 const activity=clamp(1-risk*.65,.04,1)
 if(k<14&&!coldRest&&!resting&&!fled&&!water){
 if(k===2)stalkLand213(a,[1],stage==='成虫'?8:1.8,stage==='成虫'?.52:.1,'搜捕蚜虫')
 else if(k===8)stalkLand213(a,[9,3,1,10],1.8,.16,'扑食')
 else if(k===10&&stage==='幼虫')stalkLand213(a,[1],1.6,.1,'潜近蚜虫')
 else if(a.hungry>=.5&&k!==3&&k!==4&&!(k===0&&stage==='幼虫')){
 const target=nearest(a,w.plants,b=>sameSide(a,b)&&b.b>.14&&(k===1?aphidHost(b):k===9?[0,4,10,11,12].includes(plantType(b)):flower(b)),9)
 if(target&&connected(a,target)){
 const aim=toward204(a,target),f=Math.min(1,.32/(Math.sqrt(scaleWorld())*Math.max(.01,dist(a,aim))))
 const x=a.x+(aim.x-a.x)*f,z=a.z+(aim.z-a.z)*f
 landMove213(a,{x,z})
 }
 }
 }
 const flush=k===1&&siteFlush204(a)?1.28:1,active=activity215(k)
 // A fed hunter spends less time searching while digesting. Reserve
 // already belongs to the group. Reducing intake does not pay maintenance.
 const satiated=k>=22&&k<=24&&!(a.grow214<1)?clamp((a.fed214??0)*1.25,0,1)*clamp((a.reserve215||0)*4,0,1):0
 const effort=1-satiated*(k===23?.32:.45)
 const req=a.b*dt*flush*metabolic*effort*[k===0&&stage==='幼虫'?.17:.55,.44,.32,.52,.5,.56,.29,.44,.31,.34,.33,.32,.45,.5,.26,.36,.34,.32,.29,.19,.42,.32,.29,.19,.3,.46][k]*active
 const digesting=a.digest211>w.day,offDuty=k>=14&&a.rest20
 const meal=resting||coldRest||digesting||offDuty?0:webEat(a,req*activity*traits[2]*(a.intake213??1))
 if(fled)a.intake213=null
 a.food=resting||coldRest||digesting?1:offDuty?a.food:clamp(meal/Math.max(.0001,req*activity),0,1)
 if(!coldRest&&!resting&&!offDuty)a.hungry=clamp((a.hungry||0)+dt*active*(school214(k)?Math.min(1,thermal):1)*(a.food<(k===2?.17:.25)?1:-1),0,5)
 if(lakeTaxa214.includes(k)){
  feedHistory214(a,offDuty,active)
  // Bookkeeping only. This reserve is a fraction of existing biomass.
  // Credit real intake, deplete it under stress and spend it once at spawning.
  if(!(a.grow214<1))a.reserve215=clamp((a.reserve215||0)+meal/a.b*.48-
   dt*(.008+.022*risk+.016*(a.hungry||0)),0,.55)
 }
 a.reason=lostHost?'越冬寄主损失':coldRest?(egg?'越冬卵':'休眠越冬'):risk>.42?why:resting?stage:k===0&&w.env.sun<=0?'夜间休息':(a.hungry||0)>=1?'食物不足':'适宜'
 if((fled||a.reaction213)&&a.reason==='适宜')a.reason=a.reaction213||'躲避猎手'
 else if(k>=22&&a.reason==='适宜')a.reason=offDuty?(k===25?'夜间缓游':'岸边休息'):digesting?'消化猎物':a.stalk211?'隐蔽伏击':meal>0?'正在取食':'搜寻食物'
 const ageCost=Math.max(0,(a.adultDays||0)-(k>=14?adult20[k-14]:k===2?22:insectStages(k)?10:16))*.045
 // Failed feeding already costs body reserves. For schools, crowding
 // is a space cost. A fall in the prey census constrains reproduction
 // immediately, but does not shrink the physical lake overnight.
 const space=limits()
 const cap=k===22||k===24?Math.max(.2,space.water*(k===22?.84:1.08)):school214(k)?Math.max(.2,space.water*(k===23?1.13:5)):
  Math.max(1.6,(k===1?.98:.8)*space.tiny[k])
 // During cold spells sheltered cohorts consume reserves instead of foraging at summer rates.
 const crowd=Math.max(0,webMass(k)/cap-.65)
 // A fasting hunter cuts unsuccessful excursions. Stored biomass still
 // pays basal, searching and prolonged food stress costs every quarter day.
 const hunter=k===2||k===8||k===10&&stage==='幼虫'||k===11||k===15||k===18||k>=22&&k<=24
 const fasting=a.hungry||0,conserve=hunter?Math.min(1,fasting/2):0
 const penalty=enabledLife(16)?(detailedNeeds()?1:enabledLife(8)?.85:.68):0
 const upkeep=(resting||a.rest20?.021:active<1?.021+.043*active:a.stalk211?.034:k===2?.065:.064)*traits[3]
 const rate=upkeep*(1-.21*conserve)+(k===2&&stage==='成虫'?.019:k===23?.012:hunter?.018:.036)*fasting*penalty
 const cost=Math.min(availablePatch(a.b),a.b*dt*(rate*metabolic+ageCost*(coldRest?.19:1)+burden*(why==='温度'?.31:.4)+crowd*(coldRest?.035:school214(k)?.2:.34)+(lostHost?.44:0)))
 // Report the dominant measured drain at the last step, not the
 // animal's pose (a dying shoal could otherwise be labelled "suitable").
 if(a.b-cost<.04&&enabledLife(512)){
  const old=ageCost*(coldRest?.19:1),env=burden*(why==='温度'?.31:.4),density=crowd*(coldRest?.035:school214(k)?.2:.34)
  const need=rate*metabolic,top=Math.max(old,env,density,need)
  a.reason=a.b<.04?'取食前已低于存续线':lostHost?'越冬寄主损失':top===old?'高龄消耗':top===env?'环境压力 · '+why:
   top===density?'栖息空间拥挤':fasting>=1?'食物不足':'体内储备耗尽'
 }
 a.b-=cost;depositDetritus(cost-respire(cost*.77,water&&!airHunter211(k)),water)
 advanceSmall(a,activity,meal,coldRest)
 a.age+=dt*activity*clamp(a.food,.12,1)
 if(k===7&&a.age>=5&&a.b>.22&&a.risk<.45){
 const shore=webSpot(8,a)
 if(shore&&shore.r<.72){
 flow(7,8,a.b,'变态');a.k=8;a.reaction213=null;delete a.prev20;a.adultDays=0;a.clock=0;a.x=shore.x;a.z=shore.z;a.age=0;a.reason='变态完成';a.risk=shore.r
 note('蝌蚪变态为泽蛙，食物转为小型动物')
 }
 }
 if(k===8&&a.age>=6&&a.risk<.4&&a.food>.35&&a.b>.66&&hasLake()&&net.patches.length<patchCapacity()&&net.patches.filter(p=>p.k===7).length<limits().tiny[7]&&webMass(7)<limits().tiny[7]){
 const p=webSpot(7,a)
 if(p&&p.r<.45){
 const clutch=a.b*.29
 a.b-=clutch;breedSmall(a,addPatch(7,p,clutch));a.age=0;flow(8,7,clutch,'繁殖')
 }
 }
 }
 webPredators()
 net.patches=net.patches.filter(a=>{
 if(a.b>=.04||!enabledLife(512)&&a.b>0)return true
 if(a.k!==4&&a.k!==13&&typeof lifeFX211!=='undefined')lifeFX211.die(a,'t'+a.k)
 if(w.closed&&typeof loss193==='function')loss193(webName(a.k),'小种群低于存续阈值',17,a.reason||'')
 flow(a.k,aquaticTaxon(a.k)?'底泥有机物':'枯落物',a.b,'死亡')
 depositDetritus(a.b,aquaticTaxon(a.k));return false
 })
 const after=activeTaxa()
 for(const k of before)if(!after.has(k))note(webName(k)+'种群消失')
}
function bioMetrics(){
 const mass=new Map(),add=(id,n)=>{if(n>.001)mass.set(id,(mass.get(id)||0)+n)}
 for(const a of creatures())add('a'+a.sid,a.e)
 for(const p of w.plants)add('p'+plantType(p)+(p.novel?'#'+p.novel:''),p.b)
 for(const a of w.web.patches)add('t'+(a.k===7?8:a.k)+(a.novel?'#'+a.novel:''),a.b)
 let parent=w.algae
 for(const a of w.succ?.strains||[])if(a.novel){const n=w.algae*a.share;add('algae#'+a.novel,n);parent-=n}
 add('algae',parent)
 let total=0,H=0
 for(const n of mass.values())total+=n
 for(const n of mass.values()){const p=n/total;H-=p*Math.log(p)}
 return {rich:mass.size,H:+H.toFixed(2),even:mass.size>1?Math.round(100*H/Math.log(mass.size)):0}
}
function webDay(){
 const g=w.web,m=bioMetrics()
 g.days.push({...m,day:Math.floor(w.day),flow:g.flow,mass:taxa.map((_,k)=>+webMass(k).toFixed(2))})
 g.flow={};if(g.days.length>14)g.days.shift()
}
function networkProblem(){
 const s=activeTaxa()
 if(!w.plants.some(p=>p.b>.15)&&w.algae<.5)return '需要生产者'
 if(![...s].some(decomposerTaxon))return '需要蚯蚓、腐生真菌、水虱或水生真菌'
 if(![0,1,5,6,7,9,10].some(k=>s.has(k)))return '需要初级消费者'
 if(new Set([...s].map(k=>k===7?8:k)).size<3)return '需要 3 种小型生物'
 return ''
}
function networkSummary(){
 const f=w.review.network||{},m=bioMetrics(),keys=Object.keys(f)
 const paths=keys.filter(k=>k.endsWith('取食')&&f[k]>.005).sort((a,b)=>f[b]-f[a])
 return {...m,links:paths.length,paths:paths.slice(0,5).map(k=>k.split('|').slice(0,2).join(' → ')),visits:keys.filter(k=>k.endsWith('传粉')).reduce((n,k)=>n+f[k],0),decay:paths.filter(k=>k.startsWith('枯落物|')||k.startsWith('底泥有机物|')).reduce((n,k)=>n+f[k],0).toFixed(2)}
}

// Additional fauna use the same local biomass, dispersal and lineage accounting as the food web.
const adult20=[55,61,34,29,48,98,38,22,103,90,42,25]
const prey20=[[],[3,9,10],[],[],[1,9,10,2],[6,12,21,7],[5,7],[]]
const leaves20=[[1,6,9],[],[0,4,11],[0,6,10,11],[1,6,9],[],[],[]]
function breedSeason20(a){
 if(a.k>=22)return breeding211(a)
 if(a.k===18&&(a.insectMeals214||0)<(enabledLife(8)?.14:.06))return false
 if(a.grow214<1)return false
 const k=a.k-14
 if(a.clock<[6,7,3,3,6,12,4,3][k]*prepTime214())return false
 if(k===5&&enabledLife(8)&&!micro(a).bank)return false
 if(!enabledLife(4))return true
 if(w.ctrl.seasons&&![[0,1],[0,1],[0,1,2],[0,1,2],[0,1],[0,1],[0,1,2],[0,1,2]][k].includes(season()))return false
 return k<5||w.env.waterTemp>=[18,22,18][k-5]
}
// Local colonies avoid an immediate threat in short bouts. A quarter-day tick
// represents many encounters: some members remain exposed while others hide.
const landResponses213={
 1:['缩足避敌',.38,0,.57],2:['振翅避险',.39,.23,.62],3:['缩回土中',.34,0,.38],
 9:['跳跃避敌',.65,.35,.54],10:['振翅避险',.42,.28,.57],
 14:['攀树躲避',.74,.27,.64],15:['蜷身防御',.52,0,.28],
 16:['奔向隐蔽处',.77,.32,.55],17:['钻入草丛',.72,.26,.47],18:['振翅避险',.81,.45,.66]
}
const landBreak213=new WeakMap(),gerbilHome213=new WeakMap()
function landReach213(a,b){
 if(!sameSide(a,b)||!land(a.x,a.z)||!land(b.x,b.z))return false
 const region=zone(a,false)
 return region>0&&zone(b,false)===region&&pass204(a,b,habitats[0],region)
}
function landAccess213(a){
 const data=landResponses213[a.k]
 const since=w.day-landBreak213.get(a)?.at
 return data&&since>=0&&since<.249?data[3]:1
}
function landMove213(a,to){
 const dx=to.x-a.x,dz=to.z-a.z
 if(dx*dx+dz*dz<1e-7||!landReach213(a,to))return false
 a.prev20=[a.x,a.z,w.day];a.dir20=Math.atan2(dx,dz)
 a.x=to.x;a.z=to.z
 return true
}
function localHunter213(b,k){
 if(b.winter204||b.b<=.04)return false
 if(b.k===2)return k===1&&(lifeStage(b)==='幼虫'||lifeStage(b)==='成虫')
 if(b.k===10)return k===1&&lifeStage(b)==='幼虫'
 if(b.k===8)return k===1||k===3||k===9||k===10
 if(b.k===15)return w.env.sun<=.12&&w.env.temp>=7&&!b.curl20&&(k===3||k===9||k===10)
 return b.k===18&&w.env.sun>.12&&(k===1||k===2||k===9||k===10)
}
function landAlert213(a){
 const k=a.k,data=landResponses213[k]
 if(!data||a.winter204)return false
 if(k===15)a.curl20=false
 if(k===16&&!gerbilHome213.has(a))gerbilHome213.set(a,{x:a.x,z:a.z})
 const stage=lifeStage(a)
 if(stage==='卵'||stage==='蛹'||((k===2||k===10)&&stage!=='成虫')||w.day<landBreak213.get(a)?.until)return false
 const unit=1/Math.sqrt(scaleWorld())
 const radius=data[1]*unit*((a.hungry||0)>.5?.75:1)
 const fox=k===9||k>=14?nearest(a,w.animals,b=>b.k===1&&b.e>0&&stageOf(b)!=='幼年'&&landReach213(a,b),radius):null
 const danger=fox||(k<14&&nearest(a,w.web.patches,b=>localHunter213(b,k)&&landReach213(a,b),radius))
 if(!danger)return false
 const stride=(k===9&&stage==='若虫'?.19:data[2])*unit
 if(stride){
  const away=Math.atan2(a.x-danger.x,a.z-danger.z),home=gerbilHome213.get(a)
  let best,score=-Infinity
  for(const turn of [0,.81,-.81,1.54,-1.54,2.16,-2.16]){
   const h=away+turn,p={x:a.x+stride*Math.sin(h),z:a.z+stride*Math.cos(h)}
   if(!landReach213(a,p))continue
   // Voles use dense cover. A gerbil can turn toward a familiar refuge.
   let value=dist(danger,p)
   if(k===14||k===17)value+=micro(p).shadow*stride*1.8
   if(home&&landReach213(p,home))value+=1.15*clamp(dist(home,a)-dist(home,p),-stride,stride)
   if(value>score){score=value;best=p}
  }
  if(!best||!landMove213(a,best))return false
 }
 if(k===15)a.curl20=true
 a.reaction213=k===14&&micro(a).shadow<.12?'跃开避险':data[0];a.reacted213=w.day
 // Lost feeding time is a real cost. Do not lock a whole colony out of
 // foraging whenever a predator remains in the same patch.
 a.intake213=k===1?.78:k===3?.65:0
 landBreak213.set(a,{at:w.day,until:w.day+((a.hungry||0)>.5?1.5:k===9||k>=14?.75:1)})
 return true
}
function stalkLand213(a,prey,reach,stride,label){
 let target,score=0
 for(const b of w.web.patches){
  if(!prey.includes(b.k)||b.winter204||b.b<=.04)continue
  const d=dist(a,b),value=Math.min(1.6,b.b)/(.28+d)
  if(d<reach&&value>score&&connected(a,b)){target=b;score=value}
 }
 if(!target)return
 const aim=toward204(a,target),d=dist(a,aim)
 if(d>.08){
  const step=Math.min(d-.06,stride/Math.sqrt(scaleWorld()))/d
  const p={x:a.x+(aim.x-a.x)*step,z:a.z+(aim.z-a.z)*step}
  if(a.k===8&&micro(a).bank&&!micro(p).bank)return
  landMove213(a,p)
 }
 a.reaction213=label;a.reacted213=w.day
}
// Sniff out concentrated ground prey. A small nearby colony can be a
// poorer destination than a dense worm bed a little farther away.
function hedgehogTarget215(a){
 let best,score=0
 const radius=a.hungry>=.5?4.2:2.6
 for(const p of w.web.patches){
  if(p.winter204||!prey20[1].includes(p.k)||p.b<=.04)continue
  const d=dist(a,p)
  if(d>=radius)continue
  const food=availablePatch(p.b)
  const site=micro(p)
  const soaked=site.bank&&site.rh>91
  const gain=food/(food+.28)*(p.k===3?1.25:1)*(soaked?.55:1)/(.65+d)
  if(gain>score&&connected(a,p)){best=p;score=gain}
 }
 return best
}
function move20(a){
 if(a.k>=22)return move211(a)
 const k=a.k-14,wetland=k>=5,day=k===6?activity215(20)>0:w.env.sun>.12
 a.rest20=(k===1&&(day||w.env.temp<7))||([0,4,5,6].includes(k)&&!day)||(k===2&&day&&w.env.temp>28)
 if(!wetland&&landAlert213(a))return true
 if((k===6||k===7)&&lakeAlert213(a))return true
 if(a.rest20)return
 let target=k===1?hedgehogTarget215(a):prey20[k].length&&nearest(a,w.web.patches,p=>edible214(a,p)&&p.b>.09&&!p.winter204&&
  (wetland?zone(a,true)===zone(p,true):k===4||connected(a,p)),2.6)
 if(!target&&leaves20[k].length)target=nearest(a,w.plants,p=>p.b>(p.k?1.33:.28)&&leaves20[k].includes(plantType(p))&&(k===4||connected(a,p)),3)
 if(k===6)target=shoalTarget214(a,target)
 if(k===6&&!target)target=nearest(a,w.web.patches,p=>p!==a&&p.k===20&&dist(a,p)>.26&&zone(a,true)===zone(p,true),1.7)
 if(k===5&&day&&!target)target=nearest(a,nearShore(),p=>zone(a,true)===zone(p,true),2)
 if(k===7&&!target)target=nearest(a,w.plants,isAquatic,1)
 if(target&&k!==4&&!wetland&&!connected(a,target))target=null
 const aim=target&&k!==4?toward204(a,target,wetland):target
 let angle=aim?Math.atan2(aim.x-a.x,aim.z-a.z):(a.dir20||a.id)+1.25*Math.sin(a.id+w.day*3)
 const stride=Math.min(aim?dist(a,aim):1,[.25,target?.b&&a.hungry>=.5?.39:.22,.19,.17,.46,.1,.21,.05][k]/scaleWorld())
 for(let i=0;i<4;i++,angle+=1.53){
  const x=a.x+stride*Math.sin(angle),z=a.z+stride*Math.cos(angle)
  if(wetland?!waterReach212(a,{x,z}):!land(x,z)||!sameSide(a,{x}))continue
  if(k!==4&&!(wetland?wet:land)((a.x+x)*.5,(a.z+z)*.5))continue
  a.prev20=[a.x,a.z,w.day];a.dir20=angle;a.x=x;a.z=z;break
 }
}
// Dispersed water fleas take longer to find. Macrophytes further
// reduce encounter rates, particularly in cool conditions.
function planktonBite215(a,b){
 const margin=cover211(b,.52),cold=clamp((17-w.env.waterTemp)/9,0,1)
 const exposed=(margin?.65:1)*(1-.25*cold)
 return b.b*(a.grow214<.52?.09:.052)*exposed*b.b/(b.b+.36)
}
function feed20(a,take,ask){
 const k=a.k-14
 let insects=0
 for(const b of w.web.patches){
  if(b.winter204||!edible214(a,b)||dist(a,b)>(k>=5?1.25:(k===1?.8:.83))/Math.sqrt(scaleWorld())||!(k>=5?waterReach212(a,b):landReach213(a,b)))continue
  const limit=b.k===5&&k===6?planktonBite215(a,b):b.b*.11*b.b/(b.b+.24)
  insects+=take(b.k,availablePatch(b.b),Math.min(ask,limit)*(k>=5?lakeExposure213(b):landAccess213(b)),n=>b.b-=n)
 }
 if(k===4){
  // Seed meals can sustain the adults. Brood care also needs insects.
  a.insectMeals214=.72*(a.insectMeals214||0)+.28*clamp(insects/Math.max(.001,ask),0,1)
 }
 if(k===7)take('底泥有机物',waterLitter(),Math.min(.08,ask*.75),n=>w.env.silt-=n)
 if(k>=6)take('水藻',availableAlgae(),ask*(k===6&&a.grow214<.52?.34:1)*w.algae/(w.algae+(k===6?2.55:4)),n=>w.algae-=n)
 if(!leaves20[k].length)return
 for(const seed of w.succ.bank){
  if(!leaves20[k].includes(seed.k)||seed.b<=.03||!sameSide(a,seed)||dist(a,seed)>1||k!==4&&!landReach213(a,seed))continue
  if(k===0&&seed.route20==null){seed.x=a.x;seed.z=a.z;seed.route20=1;continue}
  take('种子',seed.b-.03,.015,n=>seed.b-=n)
 }
 for(const p of w.plants){
  if(!leaves20[k].includes(plantType(p))||dist(a,p)>1.2||!sameSide(a,p)||k!==4&&!landReach213(a,p))continue
  take(plantName(p),availablePlant(p),Math.min(.028,Math.max(0,p.b-(p.k?1.3:.18))),n=>p.b-=n)
 }
}

// Shoreline food web. A patch represents a local cohort, whereas koi and
// mallards are counted individually. Never recreate a fish from leftover food.
const diets211=[[20,25,21,7],[20,25,7],[20,25,21,11],[5]]
function koiSize211(p){
 const age=p.age+(p.ageOffset||0)
 return (p.dna?.[0]||1)*clamp(.24+.76*age/lifeRules[2].adult,.24,1)
}
function samePool211(a,b,region){
 return region>0&&sameSide(a,b)&&zone(b,true)===region
}
function clearWater211(a,b){
 return wet(b.x,b.z)&&pass204(a,b,habitats[1],zone(a,true))
}
// Sharing a lake does not allow a bite through a narrow spit of land.
function waterReach212(a,b){
 const region=zone(a,true)
 return wet(a.x,a.z)&&wet(b.x,b.z)&&samePool211(a,b,region)&&pass204(a,b,habitats[1],region)
}
const pondDiet213=[[5,7,12],[6,7,5,12]]
const pondForager213=p=>p.k<2&&p.e>0&&p.e<=(p.k?5.6:3.4)&&(p.action==='底栖觅食'||p.action==='浅水滤食')
const backswimmerPrey213=p=>p.k===5||p.k===7&&p.age<2
// Detection distance, burst distance, response, fraction still feeding, exposure.
// Patches represent many animals. A short defensive bout reduces feeding and
// losses for part of the cohort, never making a whole school invulnerable.
const lakeResponses213={
 5:[.32,.04,'跳跃躲闪',.86,.80],
 6:[.27,0,'缩壳防御',.62,.57],
 7:[.49,.14,'摆尾逃生',.75,.75],
 11:[.37,.135,'潜水回避',.78,.76],
 12:[.28,0,'躲入底泥',.72,.62],
 20:[.72,.22,'群游闪避',.84,.93],
 21:[.42,.16,'弹尾后退',.78,.72],
 25:[.72,.20,'群游闪避',.84,.93]
}
const lakePulse213=new WeakMap()
function lakeExposure213(a){
 const since=w.day-lakePulse213.get(a)
 return since>=0&&since<.249&&lakeResponses213[a.k]?lakeResponses213[a.k][4]:1
}
function lakeAlert213(a){
 const k=a.k,profile=lakeResponses213[k]
 if(!profile||!hasLake()||!(availablePatch(a.b)>0)||k===11&&lifeStage(a)==='卵')return false
 const hungry=a.hungry>=.5,since=w.day-lakePulse213.get(a)
 // Allow a return to grazing between bursts, sooner under food stress.
 if(since>=0&&since<(hungry?.95:.70))return false
 const scale=scaleWorld(),day=w.env.sun>.12
 const sight=(day?1:.62)*clamp(1-w.garden.haze/175,.45,1)
 const range=profile[0]*(k===20||k===25?sight:.7+.3*sight)*(hungry?.72:1)/Math.sqrt(scale)
 let threat=nearest(a,w.web.patches,b=>{
  if(b.b<=.04||b.rest20||b.digest211>w.day)return false
  if(b.k===11){
   if(!backswimmerPrey213(a)||lifeStage(b)==='卵')return false
  }else if(!(b.k>=14&&edible214(b,a)))return false
  return (!b.stalk211||dist(a,b)<range*.56)&&waterReach212(a,b)
 },range)
 if(k<=7||k===12)threat=nearest(a,w.pond,b=>pondForager213(b)&&pondMenu214(b).includes(k)&&waterReach212(a,b),threat?dist(a,threat):range)||threat
 if(!threat)return false
 const fry=a.grow214<.52
 const freeze=(k===7||fry)&&dist(a,threat)>(fry?.31:.1)&&cover211(a,.42/Math.sqrt(scale))
 if(!freeze&&profile[1]){
  const refuge=fry&&shoalCover214(a,.9/Math.sqrt(scale))
   const away=refuge&&dist(refuge,threat)>dist(a,threat)?Math.atan2(refuge.x-a.x,refuge.z-a.z):Math.atan2(a.x-threat.x,a.z-threat.z),sign=a.id%2?1:-1
  const stride=profile[1]/Math.pow(scale,.7)
  for(const turn of [0,.72,-.72,1.44,-1.44]){
   const angle=away+turn*sign,x=a.x+stride*Math.sin(angle),z=a.z+stride*Math.cos(angle)
   if(!waterReach212(a,{x,z}))continue
   a.prev20=[a.x,a.z,w.day];a.dir20=k===21?angle+Math.PI:angle;a.x=x;a.z=z
   break
  }
 }
 a.reaction213=freeze?'静伏隐蔽':k===5&&day&&height(a.x,a.z)<-.16?'下潜避光':profile[2]
 a.reacted213=w.day
 a.intake213=hungry?.94:profile[3]
 lakePulse213.set(a,w.day)
 return true
}
function evadeShoal212(a){return lakeAlert213(a)}
function cover211(a,reach=.55){
 const region=zone(a,true)
 for(const p of aquaticPlants214||w.plants){
  const dx=a.x-p.x,dz=a.z-p.z
  if(dx*dx+dz*dz>=reach*reach||p.b<=.1||!sameSide(a,p))continue
  if(isAquatic(p)?zone(p,true)===region:plantType(p)===12&&height(a.x,a.z)>-.35)return true
 }
 return false
}
function pikeSpring211(){
 return (!w.ctrl.seasons||season()===0)&&w.env.waterTemp>=4&&w.env.waterTemp<=16
}
// Ready adults seek real vegetated shallows. Pick a plant first so that the
// search does not scan the vegetation once per shoreline cell.
function shoalCover214(a,reach){
 const region=zone(a,true)
 return nearest(a,aquaticPlants214||w.plants,p=>p.b>.1&&isAquatic(p)&&samePool211(a,p,region)&&clearWater211(a,p),reach)
}
// Juveniles stay near stems between meals. Adults return to vegetation
// as the water warms. Hunger and nearby prey take priority over shelter.
function shoalTarget214(a,target){
 if((a.k===20||a.k===25)&&w.env.waterTemp<taxa[a.k][2]&&a.hungry<.75)
  return shoalCover214(a,1.55/Math.sqrt(scaleWorld()))||target
 if(a.hungry>=.5||a.fed214<.7)return target
 if(a.k===25&&!(a.grow214<1)&&a.clock>=4*prepTime214()&&w.env.waterTemp>=18&&effectiveLight()>=11&&
    (!enabledLife(4)||!w.ctrl.seasons||season()<=1)&&!cover211(a,1.1)){
  const plant=shoalCover214(a,2.1/Math.sqrt(scaleWorld()))
  if(plant)return plant
 }
 if(target&&dist(a,target)<.48)return target
 const fry=a.grow214<.52
 if(!fry&&(a.clock<3||w.env.waterTemp<(a.k===20?21:17)))return target
 if(fry||a.k===25||a.k===20&&a.clock>=4)return shoalCover214(a,1.35/Math.sqrt(scaleWorld()))||target
 return target
}
function pikeNursery211(a,region){
 const early=w.ctrl.seasons&&season()===3&&w.env.waterTemp<=13
 if(a.grow214<1||!enabledLife(8)||a.clock<7*prepTime214()||a.hungry>.5||a.b<Math.min(.45,spawnMass215(a))||enabledLife(4)&&!early&&!pikeSpring211())return
 if(height(a.x,a.z)>-.35&&cover211(a,1.1))return a
 const plant=nearest(a,aquaticPlants214||w.plants,p=>p.b>.1&&isAquatic(p)&&samePool211(a,p,region),4)
 if(plant)return nearest(plant,nearShore(),p=>samePool211(a,p,region),1.1)
}
function breeding211(a){
 const k=a.k
 const strict=enabledLife(8)&&detailedNeeds()
 if(a.rest20||a.grow214<1||a.clock<[11,9,6,4][k-22]*prepTime214()||a.hungry>(strict?.5:enabledLife(8)?.75:1))return false
 if(!enabledLife(4)&&!enabledLife(8))return true
 const s=season(),seasonal=enabledLife(4)&&w.ctrl.seasons,t=w.env.waterTemp
 const bank=height(a.x,a.z)>-.35,cover=cover211(a,1.1)
 if(k===22)return !enabledLife(8)||bank&&(cover||micro(a).shadow>.1)
 if(k===23)return (!enabledLife(4)||pikeSpring211())&&(!enabledLife(8)||bank&&cover)
 if(k===24)return (!seasonal||s<=1)&&(!enabledLife(8)||bank&&w.garden.haze<60)
 return (!seasonal||s<=1)&&(!enabledLife(4)||t>=18&&effectiveLight()>=11)&&(!enabledLife(8)||cover)
}
function preyOdds211(a,b){
 if(!enabledLife(128)||b.e<=0||b.k===2||a.b<.22)return 0
 const otter=a.k===22
 if(!otter&&(a.k!==23||a.grow214<1))return 0
 if(b.k===0){
  const size=koiSize211(b)
  if(!otter&&size>clamp(.78+.11*Math.sqrt(a.b),.78,1.06))return 0
  return clamp((otter?.98:.85)-.48*size,.17,.9)
 }
 // Only a well-grown pike can reach a small duckling at the surface.
 // Mature ducks are rare, opportunistic otter prey.
 const young=stageOf(b)==='幼年'
 if(!otter)return young&&a.b>=.74&&b.age+(b.ageOffset||0)<1.55?.13:0
 return young?.21:a.b>=.75&&height(b.x,b.z)>-.35?.025:0
}
// Small, scattered prey cost more search time. Prefer a productive
// patch over a few stragglers, especially after repeated missed attacks.
function niche215(a,b){
 if(a.k===22)return b.k===21?1.35:b.k===7?1.1:b.grow214<.52?.28:.7
 if(a.k===24){
  const surface=height(b.x,b.z)>-.34
  return (surface?1:.5)*(b.k===11||b.k===21?1.32:b.grow214<1?1.07:.79)
 }
 return 1
}
function foragingSite214(a,region,reach){
 let best,score=-1
 for(const b of w.web.patches){
  if(b.b<=.04||!edible214(a,b)||!samePool211(a,b,region))continue
  const d=dist(a,b)
  if(d>=reach)continue
  const mass=availablePatch(b.b)
  if(mass<=.04)continue
  const yieldRate=mass/(mass+.36)*(b.grow214<.52?.76:1)
  const value=yieldRate*niche215(a,b)/(.76+d)
  if(value>score){score=value;best=b}
 }
 return best
}
function move211(a){
 const k=a.k,i=k-22,region=zone(a,true),day=w.env.sun>.12
 const otter=k===22,pike=k===23,bird=k===24,medaka=k===25
 a.rest20=activity215(k)<=0
 a.stalk211=false
 if(!region||!hasLake())return
 const scale=scaleWorld(),hunger=a.hungry||0
 const edge=()=>nearest(a,nearShore(),p=>samePool211(a,p,region),6)
 if(medaka&&evadeShoal212(a))return true
 let target
 const nursery=pike&&pikeNursery211(a,region)
 if(nursery){
  if(nursery===a){a.stalk211=true;return}
  target=nursery
 }else if(a.rest20||a.digest211>w.day){
  if(otter||bird)target=edge()
  if(!target||dist(a,target)<.12)return
 }else{
  const reach=(pike?1.35+Math.min(1.85,hunger*.8):otter?3.2:2.4)/Math.sqrt(scale)
  target=(bird||otter||pike&&hunger>=.75)?foragingSite214(a,region,reach):
   nearest(a,w.web.patches,b=>edible214(a,b)&&availablePatch(b.b)>.04&&samePool211(a,b,region),reach)
  if((otter||pike)&&enabledLife(128)){
   const fish=nearest(a,w.pond,b=>b.k===0&&preyOdds211(a,b)>0&&samePool211(a,b,region),target?dist(a,target)*1.15:reach)
   if(fish)target=fish
   if(!target&&hunger>=.5)target=nearest(a,w.pond,b=>b.k===1&&preyOdds211(a,b)>0&&samePool211(a,b,region),.85/Math.sqrt(scale))
  }
  // Hold cover while prey is out of striking range. A hungry fish
  // leaves to search, but still ambushes prey already within reach.
  if(pike&&!(a.grow214<.52)&&cover211(a)&&(hunger<.75||(!target||dist(a,target)<.56/Math.sqrt(scale))&&(hunger<1.5||w.env.waterTemp<14))){
   a.stalk211=true
   if(target)a.dir20=Math.atan2(target.x-a.x,target.z-a.z)
   return
  }
  if(medaka||pike&&a.grow214<.52)target=shoalTarget214(a,target)
  // Fry that cannot see plankton disperse along the shore instead
  // of turning back to the stem they are already touching.
  if(!target&&(medaka||pike)&&!(pike&&a.grow214<.52&&hunger>=.5))target=nearest(a,aquaticPlants214||w.plants,p=>isAquatic(p)&&samePool211(a,p,region),1.6)
  if(!target&&medaka)target=nearest(a,w.web.patches,b=>b.k===25&&dist(a,b)>.21&&samePool211(a,b,region),1.2)
  if(!target&&(bird||otter))target=edge()
 }
 const aim=target?toward204(a,target,true):null
 const pace=a.grow214<.18?.61:a.grow214<.52?.82:1
 const conserving=hunger>1&&!target&&!(pike&&a.grow214<.52)
 const stride=[.41,.19,.52,.2][i]*pace*(conserving?.56:1)/Math.pow(scale,.7)
 let angle=aim?Math.atan2(aim.x-a.x,aim.z-a.z):
  (a.dir20??a.id)+1.1*Math.sin(a.id+w.day*3)
 const d=aim?Math.min(stride,Math.max(0,dist(a,aim)-.06)):stride
 if(d<.005)return
 for(let j=0;j<5;j++,angle+=1.36){
  const x=a.x+d*Math.sin(angle),z=a.z+d*Math.cos(angle)
  const pos={x,z}
  if(!samePool211(a,pos,region)||!clearWater211(a,pos))continue
  a.prev20=[a.x,a.z,w.day];a.dir20=angle;a.x=x;a.z=z
  break
 }
}
function feed211(a,take,ask){
 if(!(ask>0)||!hasLake()||!wet(a.x,a.z))return 0
 const k=a.k,i=k-22,region=zone(a,true),scale=Math.sqrt(scaleWorld())
 const range=[.59,.61,.78,.45][i]*(a.grow214<.18?.65:a.grow214<.52?.83:1)/scale
 const clarity=clamp(1-w.garden.haze/105,.09,1)
 const skill=k===24?clarity:k===23&&!(a.grow214<.52)?(.4+.6*clarity)*(a.stalk211?1.3:.91):1
 if((k===22||k===23)&&enabledLife(128)){
  let prey,chance=0,nearby=0
  for(const p of w.pond){
   if(p.k===2||p.e<=0||dist(a,p)>1.65/scale||!samePool211(a,p,region))continue
   const odds=preyOdds211(a,p)
   if(!odds)continue
   nearby+=p.k===0?1:.7
   if(dist(a,p)>range||!clearWater211(a,p))continue
   const weight=odds*(1-.47*dist(a,p)/range)
   if(weight>chance){prey=p;chance=weight}
  }
  if(prey){
   const refuge=cover211(prey)?.43:1
   const encounter=nearby/(nearby+1.75)
   if(R()<chance*skill*refuge*encounter*clamp(a.b,.25,1.25)*(aquaticPlants214?activity215(k):1)){
    const mass=prey.e,name=speciesOf(prey).name
    const portion=Math.min(mass*.82,a.b*(k===22?.61:.46))
    // Only the swallowed fraction is assimilated by webEat. The remaining
    // carcass immediately enters the sediment food web as organic matter.
    depositDetritus(mass-portion,true)
    flow(name,k,portion);flow(name,'底泥有机物',mass-portion,'捕食残余')
    if(typeof lifeFX211!=='undefined')lifeFX211.die(prey,'a'+rootType(prey))
    if(w.closed&&typeof loss193==='function')loss193(name,'被'+webName(k)+'捕食',prey.k===0?6:21,'同一水域 · '+stageOf(prey))
    w.pond.splice(w.pond.indexOf(prey),1);prey.e=0
    a.digest211=w.day+clamp(portion/a.b*4,.25,2.5)
    a.hungry=Math.max(0,(a.hungry||0)-portion/(.2*a.b))
    return portion
   }
  }
 }
 const bites=[]
 let exposed=0
 for(const b of w.web.patches){
  if(b.b<=.04||!edible214(a,b)||dist(a,b)>range||!samePool211(a,b,region)||!clearWater211(a,b))continue
  const refuge=k!==25&&cover211(b)?(b.grow214<1?.32+.23*b.grow214:.55):1
  const shoal=b.k===20||b.k===25
  // Diminishing returns for hunting small, scattered schools. In
  // cover, fish can escape into spaces too narrow for large hunters.
  const encounter=b.b/(b.b+(shoal?(refuge<1?.86:.49):.25))
  const niche=niche215(a,b)
  const vulnerable=k===25&&b.k===5?planktonBite215(a,b):
   b.b*(shoal?(k===23?.062:.08):.135)*skill*refuge*encounter
  const catchable=shoal?ask*Math.min(1,1.65*encounter*refuge*skill):ask
  const share=Math.min(availablePatch(b.b),Math.min(catchable,vulnerable)*lakeExposure213(b)*niche)
  if(share>0){bites.push({b,share});exposed+=share}
 }
 // Partition intake among reachable cohorts. Planting order never
 // designates the first fish species as everybody's main food source.
 const fraction=exposed>ask?ask/exposed:1
 for(const {b,share} of bites)take(b.k,availablePatch(b.b),share*fraction,n=>b.b-=n)
 if(k===25)take('水藻',availableAlgae(),ask*(a.grow214<.52?.28:.88)*w.algae/(w.algae+2.8),n=>w.algae-=n)
 return 0
}

// 2.0.14. Fish are local groups. Biomass measures the whole group. It is
// not the length of one mouth. Transfers and saves keep the growth index.
// Existing patches and purchased stock without a growth index are adults.
const school214=k=>k===20||k===23||k===25
const lakeTaxa214=[20,22,23,24,25]
function stage214(a){
 if(!a)return ''
 if(school214(a.k)){
  const g=a.grow214??1
  return g<.18?'仔鱼':g<.52?'幼鱼':g<1?'亚成鱼':'成鱼'
 }
 return a.k===22?'水獭群':a.k===24?'翠鸟群':''
}
const pikeMenu214=[[5],[5,11,21,7],[20,25,7,21,11]]
const fryMenu214=[5],youngPond214=[5,12]
function pondMenu214(p){return stageOf(p)==='幼年'?youngPond214:pondDiet213[p.k]}
function diet214(a){
 const g=a.grow214??1
 if(a.k===23&&g<1)return pikeMenu214[g<.18?0:g<.52?1:2]
 if(a.k===20&&g<.52)return fryMenu214
 return a.k>=22?diets211[a.k-22]:prey20[a.k-14]
}
function dietLabel214(a){
 if(!a||!lakeTaxa214.includes(a.k))return ''
 const g=a.grow214??1
 if(a.k===23)return g<.18?'水蚤':g<.52?'水蚤、小虾、仰泳蝽若虫和小蝌蚪':g<1?'小鱼、虾、蝌蚪与水生昆虫':'斑马鱼、青鳉和蝌蚪'+(enabledLife(128)?'，也捕小锦鲤，偶捕幼鸭':'')
 if(a.k===22)return '小鱼、虾、蝌蚪'+(enabledLife(128)?'，也捕锦鲤，偶捕水鸭':'')
 if(a.k===24)return '浅水小鱼、虾和水生昆虫'
 if(g<.52)return '水蚤为主，少量藻类'
 return a.k===20?'水蚤、小蝌蚪和藻类':'水蚤与藻类'
}
function edible214(hunter,p){
 if(!diet214(hunter)?.includes(p.k))return false
 if(hunter.k===23&&hunter.grow214<.52)
  return p.k===5||p.k===11&&lifeStage(p)==='若虫'||p.k===7&&p.age<2||p.k===21&&(p.b<.65||p.age<2)
 return true
}
// Progress depends on actual feeding and temperature. A hungry juvenile
// cannot turn into a large predator by waiting for a calendar date.
function growFish214(a,activity,pace){
 if(!(a.grow214<1))return
 const growth=clamp((a.food-.1)/.8,0,1)*Math.min(1.2,pace)*activity215(a.k)
 a.grow214=Math.min(1,a.grow214+.25*growth/(a.k===23?7:4))
}
// Integrate feeding opportunities, not raw clock time. No debit or credit
// of biomass here. Only webEat transfers food into a consumer.
function feedHistory214(a,offDuty,active=1){
 if(offDuty)return
 a.fed214=(a.fed214??a.food)*(1-.12*active)+a.food*.12*active
}
function logTurn214(k,child){
 const book=w.web.turn214??={}
 const rec=book[k]??={born:0,renewed:0,days:[]}
 const tag=child?'born':'renewed',day=Math.floor(w.day)
 rec[tag]++
 while(rec.days.length&&rec.days[0].day<day-9)rec.days.shift()
 if(rec.days.at(-1)?.day!==day)rec.days.push({day,born:0,renewed:0})
 rec.days.at(-1)[tag]++
}
// Project the next foraging period, separately from today's catch.
// For each prey patch, only count its best accessible share once. A route
// around a bank is discounted. Disconnected water contributes nothing.
function localLake214(k,groups,competition=false){
 if(!groups.length)return 0
 const scale=Math.sqrt(scaleWorld()),menu=k===23&&groups.some(a=>a.grow214<1)?[5,7,11,20,21,25]:diet214({k})
 const regions=groups.map(p=>zone(p,true))
 const roam=(k===22?3.2:k===23?2.6:k===24?2.4:1.8)/scale
 const range=(k===20?1.25:[.59,.61,.78,.45][k-22])/scale
 function reachable(b,individual){
  const region=zone(b,true)
  if(!region)return 0
  let best=0
  for(let i=0;i<groups.length;i++){
   const p=groups[i]
   if(regions[i]!==region||!sameSide(p,b)||(individual?!preyOdds211(p,b):!edible214(p,b)))continue
   const d=dist(p,b)
   if(d>=roam+range)continue
   const value=d<range?1:1-.84*(d-range)/roam
   if(value>best)best=Math.max(best,value*(pass204(p,b,habitats[1],region)?1:.34))
   if(best===1)break
  }
  return best
 }
 let volume=0
 const rivals=competition?w.web.patches.filter(p=>p.k!==k&&lakeTaxa214.includes(p.k)):[]
 for(const b of w.web.patches){
  if(b.b<=.04||!menu.includes(b.k))continue
  const access=reachable(b,false)
  if(!access)continue
  let amount=availablePatch(b.b)
  if(k===23&&(b.k===20||b.k===25))amount*=Math.min(1,1.55*b.b/(b.b+.38))*(cover211(b)?.7:1)
  if(k===22||k===23||k===24)amount*=b.k===7?.55:b.k===21?.64:1
  let pressure=0
  for(const rival of rivals){
   if(!edible214(rival,b)||dist(rival,b)>3.2/scale||!sameSide(rival,b)||zone(rival,true)!==zone(b,true))continue
   pressure+=rival.b*niche215(rival,b)*(rival.k===23?.32:rival.k===22?.26:.18)
  }
  volume+=amount*access*niche215(groups[0],b)/(1+pressure)
 }
 if((k===22||k===23)&&enabledLife(128))for(const b of w.pond){
  if(b.k===0&&b.e>0)volume+=.83*reachable(b,true)
 }
 return volume
}
// Net recruitment over the last few daily observations. Use only history
// already present in a save, with no bonus for unobserved reproduction.
function lakeBudget214(supply,biomass,patches,food,visibility){
 const out=[]
 for(const k of lakeTaxa214){
  if(!patches[k])continue
  const groups=w.web.patches.filter(a=>a.k===k)
  const amount=localLake214(k,groups,true)
  const history=w.web.days,prior=history.at(-4)?.mass
  let change=1
  if(prior){
   const keys=school214(k)&&groups.some(a=>a.grow214<1)?new Set(groups.flatMap(diet214)):diet214({k})
   let was=0,now=0
   for(const j of keys){was+=prior[j]||0;now+=biomass[j]}
   change=clamp((now+.75)/(was+.75),.64,1.12)
  }
  let fill=0,load=0
  for(const a of groups){fill+=(a.fed214??a.food??1)*a.b;load+=a.b}
  const fed=load>0?fill/load:0
  const small=k===20||k===25
  const access=amount*(k===24?visibility:1)
  const resource=small?access*1.75+food*(k===20?.13:.09):access*(k===23?1.05:k===22?.64:.95)
  supply[k]=resource*change*(.78+.22*fed)
  out[k]={available:access,food:fed,change}
 }
 return out
}
function lakeStatus214(k){
 if(!lakeTaxa214.includes(k))return null
 const groups=w.web.patches.filter(a=>a.k===k)
 if(!groups.length)return null
 const info=limits(),q=info.lake214?.[k]
 const mass=groups.reduce((n,a)=>n+a.b,0),hungry=groups.filter(a=>a.hungry>=1).length
 const food=!groups.some(a=>Number.isFinite(a.fed214))?null:q?.food??groups.reduce((n,a)=>n+(a.fed214??a.food??0)*a.b,0)/Math.max(.001,mass)
 const available=q?.available??localLake214(k,groups)
 // Compare the same accessible prey with and without local rivals.
 // Only compute the counterfactual when opening a diagnostic.
 const hunting=k>=22&&k<=24
 const gross=hunting&&q?localLake214(k,groups)*(k===24?clamp(1-w.garden.haze/105,.09,1):1):0
 const shared=gross>.05&&available<.9*gross
 let renewed=0,born=0
 for(const d of w.web.turn214?.[k]?.days||[])if(d.day>=Math.floor(w.day)-9){renewed+=d.renewed;born+=d.born}
 const stage=[...new Set(groups.map(stage214))].join('、')
 const focus=groups.find(a=>a.hungry>=1&&a.grow214<1)||groups.find(a=>a.hungry>=1)||groups[0]
 const diet=dietLabel214(focus)
 let issue='',advice=''
 if(food!=null&&food<.45||hungry){
  issue=available<.05&&k>=22&&k<=24?'附近缺少可捕猎物':'近期摄食不足'
  advice=focus.grow214<.52?'在幼鱼同侧的浅水保留水蚤和藻类，减少同区捕食者。':
   k===23?'先让青鳉或斑马鱼在同一水域繁殖，保留水草边的开阔水面，暂缓添加猎手。':
   k===24||k===22?'让鱼虾先恢复，检查水域连通性和岸边植被。':'检查藻量和水蚤能否恢复，减少同一水面的竞争。'
  if(shared)advice+='附近还有其他种群争食，先观察小鱼回升情况。'
 }else if(groups.every(a=>a.grow214<1)){
  issue='尚未长成';advice='幼鱼需要持续进食才能成熟。按当前食谱检查食源，先观察生长阶段。'
 }else if(k===23&&enabledLife(4)&&!pikeSpring211()){
  issue='未到冷水繁殖期';advice='亲群准备好后，春季保留有水草的浅岸，观察实测水温能否进入 4–16 °C。'
 }else if((k===20||k===25)&&enabledLife(4)&&w.env.waterTemp<(k===20?22:18)){
  const cold=groups.some(a=>a.chill215>.25)
  issue=cold?'低温持续，正在消耗储备':'水温低于产卵范围'
  advice=(cold?'检查溶氧和就近水草，留出深水缓冲区。':'')+'暖期水温达到 '+(k===20?22:18)+' °C 后再观察繁殖，暂缓增加猎手。'
 }else if(k===23&&enabledLife(8)&&!groups.some(a=>height(a.x,a.z)>-.35&&cover211(a,1.1))){
  issue='缺少就近的浅岸产卵点';advice='在同片浅水种水草，保留通往浅岸的路线。'
 }else if(k===25&&enabledLife(4)&&effectiveLight()<11){
  issue='产卵光照偏短';advice='检查遮光布和光周期，暖季有效光照需达到 11 小时。'
 }else if(k===25&&enabledLife(8)&&!groups.some(a=>cover211(a,1.1))){
  issue='附近缺少附卵植被';advice='在同一片浅水保留水草。'
 }else if(info.tiny[k]<=groups.length&&food>=.45){
  issue='新增子群空间或食物受限';advice='查看食物变化及原群更新记录，暂缓继续投放。'
 }
 return {stage,diet,shared,focusId:focus.id,focusStage:stage214(focus),food,hungry,available,mass,renewed,born,issue,advice}
}

// Match custom rules to their equivalent preset, including full realism.
function prepTime214(){
 return enabledLife(8)?(detailedNeeds()?1:.94):enabledLife(512)?.83:enabledLife(16)?.74:.67
}
function massGate214(k){return k>=14?1-(1-prepTime214())*.5:1}
