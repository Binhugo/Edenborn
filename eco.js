// Renderers and audio may request random IDs between any two updates.
// Each globe owns the same stream used by paired experiments. A legacy
// globe without a stored cursor can derive one from its terrain and day.
function R(){
 if(!w)return Math.random()
 w.randomState??=(Math.floor((1+(w.seed||0))*1e7)^Math.round(w.day*40))>>>0
 w.randomState=(Math.imul(1664525,w.randomState)+1013904223)>>>0
 return w.randomState/4294967296
}
const clamp=(v,l,h)=>Math.min(h,Math.max(l,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
let w
function baseHeight(x,z){
 const shift=(w?.seed||0)
 x+=shift*.64
 z+=Math.abs(shift)*.24
 const hill=(a,b,r,h)=>h*Math.exp(-((x-a)**2+(z-b)**2)/r)
 let terrain=0
 if(w.type===1)terrain=-hill(-1,1,3,.59)-hill(1,-1,4,.41)
 if(w.type===2)terrain=hill(-2,1,1.6,1.13)+hill(2,-2,1.2,1.18)
 if(w.type===3)terrain=.15*Math.sin(3*x+z)*Math.cos(z)+.035
 if(w.type===4)terrain=-hill(-2,1,1.9,1.13)-hill(2,-1,2,1.1)
 return terrain+.32+hill(-1.7+shift,-2.5,2,1.6)+hill(2.5,-1.9,2,.8+shift*.45)+hill(-3,.6,2,.44)+.09*Math.sin(x*2+z)+.05*Math.cos(z*3+x)-hill(.55,.35,1.65,.95)-.65*Math.exp(-((x-.56-.48*Math.sin(z*1.4+shift*2))**2)/.27)*clamp(z,0,1)
}
function land(x,z){return x*x+z*z<19.2&&height(x,z)>.14}
function point(){
 let x,z
 do{x=R()*8.7-4.35;z=R()*8.7-4.35}while(!land(x,z))
 return {x,z}
}
function add(k,p,parent,sire){
 let a={...{x:p.x,z:p.z},id:++w.id,k,age:0,g:parent?parent.g+1:1,v:clamp((parent?.v||1)+R()*.16-.08,.72,1.32),e:k?10:5,t:0,dir:R()*6.28,action:'探索'}
 if(w.evo){inherit(a,parent,sire);setupAnimal(a,!!parent)}
 w.animals.push(a);return a
}
function sow(p,k){w.plants.push({x:p.x,z:p.z,k,b:k?2:1,id:++w.id})}
function fresh(papers=[],lab=newLab(),type=0,populated=false){
 w={lab,type,id:0,day:0,soil:90,waste:5,funds:80,closed:false,win:false,streak:0,animals:[],plants:[],history:[],log:[],rain:0}
 Object.assign(w,{papers,edits:Array(41*41).fill(0),mode:0,pond:[],algae:32,waterArea:0})
 w.seed=Math.random()*2-1
 w.randomState=Math.floor((1+w.seed)*2147483648)>>>0
 measureWater()
 if(populated){
 if(has('size'))expand()
 for(let i=0;i<115;i++)sow(point(),0)
 for(let i=0;i<27;i++){let p=point();if(!w.plants.some(a=>a.k&&dist(a,p)<.61))sow(p,1)}
 for(let i=0;i<14;i++)add(0,point())
 add(1,{x:-2,z:2});add(1,{x:2.8,z:.7})
 for(let a of w.animals)if(!land(a.x,a.z))Object.assign(a,point())
 measureWater()
 for(let i=0;i<6;i++)stock(0,waterPoint())
 if(type){for(let i=0;i<40;i++)sow(point(),0);w.soil+=35}
 for(const a of w.animals)if(!land(a.x,a.z))Object.assign(a,point())
 }
 initCycle();initEvolution();prepareGlobe();setupClimate(w)
 if(!populated){emptyGlobe();if(has('size'))w.soil+=48}
 record()
}
function stats(){
 let rabbit=w.animals.filter(a=>!a.k).length
 return [Math.round(w.plants.reduce((n,a)=>n+(!a.k&&!isAquatic(a)?a.b:0),0)),rabbit,w.animals.length-rabbit,...[0,1,2].map(k=>w.pond.filter(a=>a.k===k).length)]
}
function note(s){w.log.unshift('第 '+(1+Math.floor(w.day))+' 天　'+s);w.log.length=Math.min(w.log.length,30)}
function record(){w.history.push(stats());if(w.history.length>80)w.history.shift()}
function nearest(a,list,test,range){
 let best
 for(const b of list){
  const dx=a.x-b.x,dz=a.z-b.z,sq=dx*dx+dz*dz
  if(sq>=range*range||!sameSide(a,b)||!test(b))continue
  range=Math.sqrt(sq);best=b
 }
 return best
}
function step(){
 if(w.wait25?.phase==='choose')return 'decide'
 if(w.closed&&!w.win&&!w.study.control&&!w.trial193?.live&&typeof start193==="function")start193(true)
 const dt=.025,day=Math.floor(w.day)
 w.day=Math.round((w.day+dt)*40)/40
 if(w.closed&&!w.win)auditStep()
 const light=atmosphere(dt)
 gardenTick(dt);climateTick(dt)

 growPlants(light,dt)
 const [,n,f]=Math.floor(w.day)!==day?stats():[]
 stepWild(dt,light)
 if(Math.round(w.day*40)%10===0)webTick()
 endCycle(dt)
 if(Math.floor(w.day)!==day){
 successionDay();webDay();gardenDay()
 const resources=w.resources20??=[]
 const census201=stats();resources.push([census201[0],w.algae,census201[1]]);if(resources.length>6)resources.shift()
 recordFamilies();dailySeries();census();record();monitorGlobe();if(!w.closed)w.funds=Math.min(cap(),w.funds+income())
 let [g,r,c]=stats()
 if(!r&&n)note('兔群消失了')
 if(!c&&f)note('狐群消失了')
 }
 if(w.closed&&!w.win&&!w.study.control){
 if(w.study.active)stepProject()
 const watching=w.wait25?.phase==='observe'
 let reason=watching?'':problem()
 if(w.trial193?.live)sample193(!!reason)
 if(reason&&pauseStudy25(reason,dt))return 'decide'
 if(watching){
  w.streak=Math.round((w.streak+dt)*40)/40
  if(w.streak>=duration())return endStudy25('观察结束')
  return
 }
 if(reason){if(w.trial193?.live)finish193("中断",reason);closeProject();w.study.failure=reason;w.closed=false;w.streak=0;note('封闭中断 · '+reason);return 'fail'}
 let sample=stats();observe(sample)
 const review=w.study.active
 if(review?.branchTag&&w.streak+dt>=duration()&&(w.review.verification?.['tag'+review.branchTag]||0)<verificationDays(review)){
 if(w.trial193?.live)finish193('中断','分支记录不足 '+verificationDays(review)+' 天')
 closeProject();w.closed=false;w.streak=0;w.study.failure='分支记录不足 '+verificationDays(review)+' 天';note(w.study.failure);return 'fail'
 }
 w.minimum=(w.minimum||w.baseline||sample).map((value,i)=>Math.min(value,sample[i]))
 w.streak=+(w.streak+dt).toFixed(3)
 if(w.mode===7&&w.streak>=duration()&&w.review.long.advance<4){
 if(w.trial193?.live)finish193('超时','百日内未观测到连续四代更新')
 w.closed=false;w.streak=0;note('百日内未观测到连续四代更新');return 'timeout'
 }
 if(w.mode===7?w.review.long.advance>=4:w.streak>=duration()){
 if(w.trial193?.live)finish193('达标')
 verifyBranches(true);w.win=true;w.report={home:w.name,lifeMode:styleIndex(),climate:studyData(),network:networkSummary(),...ratePaper(),min:w.minimum,day:Math.floor(w.day)+1,mode:w.mode,start:w.baseline,end:stats(),length:w.streak}
 note('完成'+(w.study.active?.name||modes[w.mode])+'，待发表论文');return 'win'
 }
 }
}
const seasons=[
 {name:'春',growth:1.26,grass:0xa7d861,leaf:0x96c73f,desc:'嫩草旺盛'},
 {name:'夏',growth:1.06,grass:0x86c947,leaf:0x529f41,desc:'藻类旺盛'},
 {name:'秋',growth:.85,grass:0xe1bf64,leaf:0xe67732,desc:'草木转黄'},
 {name:'冬',growth:.53,grass:0xe0ebe4,leaf:0xd7eee3,desc:'植被生长减慢'}]
const modes=['草原观察','湿地共生','四季考验','造景验证','食物网观察','演替追踪','百日生态','四代追踪']
const topics={
 duck:['湿地水鸟','解锁绿头鸭，争食水藻并控制过多的小鱼。'],
 deer:['林间觅食','解锁梅花鹿，吃草，也会取食树叶。'],
 fund:['长期资助','经费上限 120 → 200，每天恢复 5 点。'],
 size:['扩建生态球','直径扩大 25%，栖息面积增加 56%，补充养分。'],
 challenge:['跨季研究','解锁湿地共生、四季考验，成功后可多得 25 经费。'],
 bonus:['后续研究','追加 40 点研究经费，可重复选择。']}
function season(){return w.ctrl&&!w.ctrl.seasons?0:Math.floor((w.ctrl?.phase??w.day)/6)%4}
function has(id){return w.lab.known.includes(id)}
function cap(){return (has('fund')?200:120)+w.lab.perks.limit+(rank()===4?100:0)}
function moduleScale(g){return g.moduleScale??(1+(g.growth||0)*.06)}
function scaleWorld(){return (has('size')?1.25:1)*biome().scale*moduleScale(w)}
function area(){return scaleWorld()**2}
function duration(){return w.study?.active?.days??[12,16,24,8,12,30,100,100][w.mode]}
function problem(){
 if(w.study?.active)return studyProblem()
 let [g,r,f,fish,ducks,deer]=stats()
 if(w.mode>=5)return longProblem()
 if(w.mode===4)return networkProblem()
 if(w.mode===3)return w.plants.some(p=>p.b>.08)||w.algae>.5?'':'请先栽植或引入水藻'
 if(w.mode===2&&!w.ctrl.seasons)return '请开启四季'
 if(g<10)return '草量不足 10'
 if(!r)return '需要兔子'
 if(!f)return '需要狐狸'
 if(w.mode===1&&fish<3)return '至少需要 3 条鱼'
 if(w.mode===1&&w.algae<3)return '水藻不足 3'
 if(w.mode===2&&g<20)return '草量不足 20'
 if(w.mode===2&&!fish)return '需要鱼群'
 return ''
}
function expand(){
 w.soil+=48

}
// Height edits are stored on a bounded grid in normalized island coordinates.
function height(x,z){
 let offset=gridOffset(w.edits,x,z)
 // Each additional rim preserves the previous height field in its own coordinates.
 if(w.rims)for(const layer of w.rims){
 x/=layer.ratio;z/=layer.ratio
 if(x*x+z*z>19.2)return clamp(.24+.045*Math.sin(x*3+z)*Math.cos(z*2)+offset,-.86,2.05)
 if(layer.edits)offset+=gridOffset(layer.edits,x,z)
 }
 return clamp(baseHeight(x,z)+offset,-.86,2.05)
}
function gridOffset(e,x,z){
 let u=clamp(20+x*4,0,39.999),v=clamp(20+z*4,0,39.999),i=Math.floor(u),j=Math.floor(v),n=j*41+i
 u-=i;v-=j
 return (1-v)*((1-u)*e[n]+u*e[n+1])+v*((1-u)*e[n+41]+u*e[n+42])
}
function wet(x,z){return x*x+z*z<19.2&&height(x,z)<.025}
function measureWater(){
 let cells=[]
 for(let i=-21;i<=21;i++)for(let j=-21;j<=21;j++)if(wet(i/5,j/5))cells.push({x:i/5,z:j/5})
 w.cells=cells;w.waterArea=cells.length/25
}
function waterPoint(){return w.cells[Math.floor(R()*w.cells.length)]}
function sculpt(p,sign){
 let old=w.edits.slice(),changed=false
 for(let i=0;i<=40;i++)for(let j=0;j<=40;j++){
 let d=Math.hypot((i-20)/4-p.x,(j-20)/4-p.z)
 if(d>=1.08)continue
 let n=j*41+i,v=clamp(old[n]+sign*.72*(1-d*d/1.17)**2,-1.75,1.65)
 changed ||= v!==old[n];w.edits[n]=v
 }
 return finishTerrain(old,changed)
}
function finishTerrain(old,changed){
 measureWater()
 let dry=0
 for(let x=-4;x<=4;x+=.4)for(let z=-4;z<=4;z+=.4)if(land(x,z))dry++
 if(!changed||w.waterArea<1.2||dry<65){w.edits=old;measureWater();return false}
 for(let a of [...w.animals,...w.pond,...w.plants]){
 let water=a.wild&&a.k!==2||isAquatic(a)
 if(!(water?wet:land)(a.x,a.z))Object.assign(a,water?waterPoint():point())
 }
 invalidateGarden();w.garden.haze=Math.min(100,w.garden.haze+(hasLake()?12:0));resetIsolation();return true
}
function stock(k,p,parent,sire){
 let a={k,x:p.x,z:p.z,id:++w.id,wild:true,age:0,g:parent?parent.g+1:1,dir:R()*6.28,v:clamp((parent?.v||1)+R()*.14-.07,.75,1.25),e:[2.1,4,6][k],action:'探索'}
 if(w.evo){inherit(a,parent,sire);setupAnimal(a,!!parent)}
 w.pond.push(a);return a
}
function stepWild(dt,light){
 const e=w.env,size=lakeSize(),nutrients=e.lakeN||0
 const warmth=clamp((e.waterTemp-12)/12,0,1),fit=clamp(1-plantStress(2),0,1)
 const richness=clamp(nutrients/(size*.16),0,1)
 const lim=size*(.86+1.22*richness*warmth)*fit*clamp(effectiveLight()/12,0,1)
 const growth=w.algae>0&&hasLake()?Math.max(0,lim-w.algae)*dt*(.24+.54*warmth*richness)*light*(1-gardenShade())*fit*(w.ctrl.seasons&&season()===1?1.55:1):0
 const crash=(e.bloom||0)*(.055+.34*(1-richness)+.19*gardenShade())
 let decay=Math.min(w.algae,w.algae*dt*(Math.max(0,plantStress(2)-.55)+crash))
 if(w.algae-decay<.002)decay=w.algae
 decay=Math.min(decay,availableAlgae())
 w.algae-=decay;depositDetritus(decay,true)
 const fixed=Math.min(nutrients,e.co2,growth*(w.succ.algalFit??1))
 e.lakeN=nutrients-fixed;e.co2-=fixed;e.dissolved+=fixed;e.flux.photo+=fixed
 w.algae+=fixed;w.succ.fixedAlgae=(w.succ.fixedAlgae||0)+fixed
 moveAnimals(dt)
}

// Life history uses accelerated game days. Reproductive windows are season indices.
const lifeRules=[
 {adult:3,old:80,term:1.3,rest:1.1,seasons:[0,1,2],food:6.1,loss:.42,group:.76},
 {adult:6,old:126,term:2.4,rest:5,seasons:[3,0],food:10.8,loss:0.31,group:0},
 {adult:4,old:110,term:1,rest:2,seasons:[0,1],food:2.85,loss:.125,group:.58},
 {adult:5,old:57,term:1.8,rest:3,seasons:[0,1],food:4.6,loss:.41,group:.82},
 {adult:8,old:82,term:5.5,rest:6,seasons:[2],food:7.7,loss:.58,group:1.15}
]
const playStyles=['轻松','真实硬核','观赏','自定义','入门','进阶']
const lifeFeatures=['体力与休息','口渴与饮水','繁殖季节限制','求偶距离与产卵条件','饥饿死亡','自然衰老','环境致死','捕食者猎杀个体（兔、鱼、鸭）','植物与藻类自然损耗至消失','昆虫等小型种群自然死亡']
const lifePresets=[1008,1023,0,null,208,1020]
const styleIndex=()=>w.lifeMode??0
const ruleMask=(g=w)=>lifePresets[g.lifeMode??0]??g.customRules??lifePresets[0]
const enabledLife=bit=>!!(ruleMask()&bit)
const detailedNeeds=()=>enabledLife(1)
const protectedAnimals=()=>!(ruleMask()&240)
// Weight survival rules twice as heavily as behaviour rules.
function challenge(mask){
 let n=0
 for(let i=0;i<10;i++)if(mask&(1<<i))n+=i<4?1:2
 return n
}
function lifeCredit(mask=ruleMask()){
 const level=challenge(mask)
 return {level,score:52+level*3,reward:level<6?0:level*8-8,cap:level<6?59:level<10?74:level<13?87:null,cards:level>=10}
}
function lifeSummary(c){
 return '评分 '+c.score+'%'+(c.cap?'（最高 '+c.cap+' 分）':'')+' · '+(c.reward?'资源 '+c.reward+'%':'仅存档')+' · '+(c.cards?'可抽卡':'无抽卡')
}
function recordRules(previous){
 const rules=ruleMask()
 return previous!=null&&challenge(previous)<challenge(rules)?previous:rules
}
const pairingStyle=()=>enabledLife(8)?1:protectedAnimals()?2:0
// Preserve a living reserve at the source of each transfer. Nothing is created on death.
const availablePlant=p=>enabledLife(256)?p.b:Math.max(0,p.b-(p.k?1.35:.36))
const availableAlgae=()=>enabledLife(256)?w.algae:Math.max(0,w.algae-1)
const availablePatch=b=>enabledLife(512)?b:Math.max(0,b-.12)
function changeLifeMode(mode){
 if(!canEditBall(w)||![0,1,2,3,4,5].includes(mode))return
 w.lifeMode=mode
 for(const a of creatures()){
  intentions.delete(a);alarm212.delete(a);pursuit212.delete(a)
  if(!detailedNeeds())a.stamina=1
  if(!enabledLife(2))a.thirst=0
  if(['前往水边','饮水','追逐猎物','警戒逃跑','竖耳警戒','紧急避险','休息'].includes(a.action)){a.action='观察周围';a.pace=0}
 }
 limits(true)
}
function lifeSpan205(a){
 return lifeRules[kind(a)].old*(a.longevity196||1)*(detailedNeeds()?1:1.12)
}
function stageOf(a){
 const r=lifeRules[kind(a)],age=a.age+(a.ageOffset||0)
 return age<r.adult*.45?'幼年':age<r.adult?'亚成年':age>=lifeSpan205(a)*(kind(a)===1?.95:kind(a)===0?.9:kind(a)===2?.91:kind(a)===4?.92:.8)?'老年':'成年'
}
function setupAnimal(a,newborn=false){
 if(a.ageOffset!=null&&a.events)return
 const r=lifeRules[kind(a)]
 a.longevity196=.94+.12*((a.id*.41421356)%1)
 a.ageOffset=!newborn&&a.g===1?Math.max(0,r.adult-a.age)+.21*(r.old-r.adult)*((a.id*.61803399)%1):0
 a.stamina=.9;a.thirst=.12;a.events=[];a.cooldown=0
}
function lifeEvent(a,text){
 const history=a.events??=[]
 history.unshift((w.day+1).toFixed(1)+' 天 · '+text)
 if(history.length>7)history.length=7
}
function setAction(a,text){
 if(a.action===text)return
 a.action=text
 if(a.lastEvent==null||w.day-a.lastEvent>.18&&a.events?.[0]?.split(' · ')[1]!==text){lifeEvent(a,text);a.lastEvent=w.day}
}
function prepareLife(g){
 g.lifeMode??=0
 // Old discoveries have no historical rules. Snapshot once, at most the relaxed preset.
 for(const node of [...(g.evo?.nodes||[]),...(g.succ?.novel||[])]){
  const t=node.evidence
  if(t&&t.discoveryRules==null){
   t.discoveryRules=challenge(ruleMask(g))>12?lifePresets[0]:ruleMask(g)
   t.legacyRules=true
  }
 }
 for(const a of [...g.animals,...g.pond]){
  delete a.sex
  setupAnimal(a)
  if(a.action?.startsWith('跟随母'))a.action='跟随亲代'
 }
 for(const lot of g.lab?.hold||[])if(lot.base?.startsWith("a"))for(const item of lot.items)delete item.sex
 for(const t of [g.trial193,g.failed193])for(const group of t?.groups||[]){
  for(const pop of [group.initial194,group.current194])for(const item of pop||[]){
   if('female' in item){delete item.female;delete item.male;item.legacyPair=true}
  }
 }

}
const wildlifeCache=new WeakMap(),shallows=new WeakMap()
const grazeTraffic213=new WeakMap()
function nearShore(){
 let list=shallows.get(w.cells)
 if(!list){list=w.cells.filter(p=>height(p.x,p.z)>-.31);shallows.set(w.cells,list)}
 return list
}
const feedingCell=p=>Math.floor(p.x)+16*Math.floor(p.z)
function forageGrid(tick){
 let grid=wildlifeCache.get(w)
 if(grid&&grid.tick<=tick&&tick-grid.tick<4&&grid.plants===w.plants&&grid.n===w.plants.length)return grid.cells
 const cells=new Map()
 for(const p of w.plants){
 const cell=feedingCell(p)
 if(!cells.has(cell))cells.set(cell,[])
 cells.get(cell).push(p)
 }
 // Refresh occupancy with the forage grid, once per decision interval.
 // A small sprout already being eaten is a poor choice for a distant grazer.
 const traffic=new Map()
 for(const a of w.animals){
  const p=!a.k&&intentions.get(a)
  if(p&&p.b>0)traffic.set(p,(traffic.get(p)||0)+1)
 }
 grazeTraffic213.set(cells,traffic)
 wildlifeCache.set(w,{tick,cells,plants:w.plants,n:w.plants.length})
 return cells
}
// Choose a safe bite first. Only consider visible nearby foxes and penalise
// paths leading into their reach. A risky patch remains an option in a famine.
function exposed213(a,p,foxes,unit,d){
 if(!d)return 0
 let risk=0
 for(const fox of foxes){
  const x=fox.x-a.x,z=fox.z-a.z
  if(x*x+z*z>2.25*unit*unit||fox.e<=0||!sameSide(a,fox))continue
  const t=Math.min(1,(x*(p.x-a.x)+z*(p.z-a.z))/d)
  if(t<=0)continue
  const dx=x-t*(p.x-a.x),dz=z-t*(p.z-a.z)
  const cost=.64*unit*unit-dx*dx-dz*dz
  if(cost>risk&&connected(a,fox))risk=cost
 }
 return risk
}
function localForage(a,cells,deer,foxes,unit){
 const region=zone(a),key=feedingCell(a),sense=detection(a),range=Math.min(4,Math.ceil(2.5*sense))
 const lean=a.e<lifeRules[deer?4:0].food*a.dna[4]*.64
 const browse=lean||season()===3
 const winterDeer=deer&&season()===3
 const traffic=!deer&&grazeTraffic213.get(cells),old=intentions.get(a)
 let best=null,d2=(2.65*sense)**2
 for(let i=-range;i<=range;i++)for(let j=-range;j<=range;j++){
 const row=cells.get(key+i+j*16)
 if(!row)continue
 for(const p of row){
 if(p.b<=(p.k?1.43:lean?.155:.215)||availablePlant(p)<=0||isAquatic(p)||plantType(p)===8||!sameSide(a,p))continue
 // In lean seasons rabbits can browse low twigs, not the crowns of mature trees.
 if(!deer&&p.k&&!(browse&&(plantType(p)===6||plantType(p)===1&&p.b<2.15)))continue
 const d=(p.x-a.x)**2+(p.z-a.z)**2
 if(d>=d2)continue
 // Grazers prefer accessible turf; they can still forage on flowering hosts if grass runs short.
 let score=d+(lean?.018:.052)*(d<.048?.42:1)/(.12+Math.max(0,p.b-(p.k?1.32:.1)))+(!deer&&p.k?lean?.12:.42:!deer&&flower(p)?lean?.044:.32:0)
 if(deer){
  const bite=p.b-(p.k?1.32:.1)
  // A distant, depleted blade may cost more to reach than it supplies.
  // In winter browse low branches closer to the tree line.
  score+=Math.min(.45,.08*Math.sqrt(d)/Math.max(.02,bite))
  if(winterDeer&&!p.k)score+=.12
 }
 if(score>=d2)continue
 if(!deer&&d>.052){
  const rivals=(traffic?.get(p)||0)-(old===p?1:0)
  if(rivals>0)score+=Math.min(.52,.11*rivals/(.2+p.b))
  if(score<d2&&foxes?.length)score+=exposed213(a,p,foxes,unit,d)*(lean?.86:1.35)
 }
 if((lean||deer)&&score<d2&&d>.08&&!pass204(a,p,habitats[0],region))score+=.49
 if(score<d2&&region===zone(p)){best=p;d2=score}
 }
 }
 return best
}
function territoryShare205(a){
 const age=(a.age+(a.ageOffset||0))/lifeSpan205(a)
 return .77*clamp((age-.36)/.48,0,1)
}
// Fawns use part of a home range during their first season. Project
// replacement across gestation, growth and the next opportunity to mate.
// Do not discount adults' intake or override physical stocking limits.
function deerRecruitment215(capacity,stock,meals,gas,count){
 if(!count||!capacity||capacity>=stock||meals*gas<count)return capacity
 const seasonal=w.ctrl.seasons&&enabledLife(4),r=lifeRules[4]
 const horizon=(seasonal?12+24:r.term+r.rest)+r.adult
 let turnover=0,provision=0
 for(const a of w.pond)if(a.k===2&&a.e>0){
  const remaining=lifeSpan205(a)-a.age-(a.ageOffset||0)
  if(enabledLife(32))turnover+=clamp(1-remaining/horizon,0,1)
  if(stageOf(a)==='成年'&&!a.brood&&a.strain<.36)provision+=clamp(a.e/(r.food*a.dna[4])-.93,0,.23)
 }
 const spare=Math.max(0,meals*gas-count)
 // Count at most half a spare adult ration per nursing group.
 const calves=Math.floor((Math.min(spare,.5)+provision+turnover)/.61)
 return Math.min(stock,capacity+calves)
}
function breedingWindow(a){
 const k=kind(a)
 return (!enabledLife(4)||!w.ctrl.seasons||lifeRules[k].seasons.includes(season()))&&(k!==2||!enabledLife(8)||w.env.waterTemp>=18)&&(k!==3||hasLake())
}
function partnerOf(a,group){
 return nearest(a,group,b=>b!==a&&b.sid===a.sid&&b.e>lifeRules[kind(b)].food*b.dna[4]*.41&&!b.brood&&!(b.cooldown>0)&&stageOf(b)==='成年'&&b.strain<.55&&connected(a,b),[5.6,4.7,6][pairingStyle()]*(kind(a)===1?1.4:1))
}
function parentRecord(a){
 const {id,sid,k,wild,dna,v,g,depth,shine,changes,variants,depth09,offspring}=a
 return {id,sid,k,wild,dna,v,g,depth,shine,changes,variants,depth09,offspring}
}
// Shared, deterministic conditions. Only reproduction rolls the random chance.
function breedingReserve203(k,style=pairingStyle()){
 // Hard and a fully enabled custom game retain the previous thresholds.
 // Looser pairing must not ask rabbits for more energy than strict pairing.
 const reserve=style===1?(detailedNeeds()?.94:.91):style===0?.87:.78
 return reserve*(k===1?(w.ctrl.seasons?.72:.83):k===2?.85:k===0?.868:1)
}
function barrier194(a,k,limit,count){
 const style=pairingStyle()
 if(stageOf(a)!=='成年')return '年龄'
 // A full seasonal gestation must fit within the remaining lifespan.
 if(k===4&&enabledLife(32)&&lifeSpan205(a)-a.age-(a.ageOffset||0)<=(w.ctrl.seasons&&enabledLife(4)?12:lifeRules[4].term))return '年龄'
 if(a.cooldown>0)return '恢复期'
 if(!breedingWindow(a)){
  if(enabledLife(4)&&w.ctrl.seasons&&!lifeRules[k].seasons.includes(season()))return '季节'
  return k===2?'水温':'水面'
 }
 if(count>=limit)return '承载量'
 if(a.strain>.36||a.risk>.55)return '环境压力'
 if(enabledLife(2)&&a.thirst>.8)return '饮水'
 if(a.e<lifeRules[k].food*a.dna[4]*breedingReserve203(k,style))return '能量'
 if(k===2&&style===1&&height(a.x,a.z)<-.55)return '浅水'
 if(k===3&&style===1&&!micro(a).bank&&height(a.x,a.z)<-.4)return '湿岸'
 return ''
}
function closeMate194(a,b){return !!b&&dist(a,b)<=[1.12,.95,1.7][pairingStyle()]}
function reproduction(a,k,group,limit,counts){
 const r=lifeRules[k],style=pairingStyle()
 if(a.brood){
 if(a.brood.left>0)return
 const brood=a.brood
 delete a.brood
 a.cooldown=r.rest
 // A parent's reserves can carry a litter through a brief drop in prey after conception.
 if((k===1||k===0&&a.e>r.food*.81||k===4&&a.e>r.food*.75&&limit>0)&&Number.isInteger(brood.limit))
  limit=Math.max(limit,Math.min(brood.limit,limits().stock[k]))
 if(a.e<r.food*.43||a.strain>.78||counts[k]>=limit){lifeEvent(a,'繁殖中止 · 能量、压力或空间受限');return}
 const father=group.find(b=>b.id===brood.sire.id&&b.sid===a.sid)||brood.sire
 const n=Math.min(brood.count,limit-counts[k],k===1&&a.e<r.food*.64?1:Infinity),budget=a.e*(n>2?.56:n>1?.48:.37)
 a.e-=budget
 // Both nearby parents can invest energy. A lineage snapshot contains
 // inherited traits only. It must never provision a litter from storage.
 let provision=0
 if(k===1&&father!==brood.sire&&father.e>0&&dist(a,father)<1.7&&connected(a,father)){
  provision=Math.min(Math.max(0,father.e-r.food*father.dna[4]*.7),budget*.38)
  father.e-=provision
 }
 for(let j=0;j<n;j++){
 const p=brood.site&&sameSide(a,brood.site)&&wet(brood.site.x,brood.site.z)?brood.site:a
 const child=a.wild?stock(a.k,p,a,father):add(a.k,p,a,father)
 child.e=(budget+provision)/n;setupAnimal(child,true)
 child.mother=a.id;child.dir+=j;counts[k]++
 lifeEvent(child,k===2||k===3?'孵化':'出生')
 }
 const msg=(k===2||k===3?'孵化':'产下')+n+' 只幼体'
 lifeEvent(a,msg);note(speciesOf(a).name+' #'+a.id+' '+msg)
 return
 }
 if(barrier194(a,k,limit,counts[k]))return
 const mate=partnerOf(a,group)
 if(!closeMate194(a,mate)||R()>fecundity(a)*[5,3.5,7][style])return
 const eggs=k===2||k===3
 a.brood={limit,left:k===4&&enabledLife(4)&&w.ctrl.seasons?12:r.term,sire:parentRecord(mate),count:k===4?1:k===1?(counts[0]>=3.55*(counts[1]+1)&&a.e>r.food*a.dna[4]*.86&&limit-counts[k]>1?2:1):k===0&&a.e>r.food*.94&&a.age+(a.ageOffset||0)<lifeSpan205(a)*.72?(R()<.14?3:2):R()<.42?2:1}
 if(eggs){
 const shore=nearest(a,nearShore(),p=>zone(p,true)===zone(a),1.35)
 a.brood.site={x:shore?.x??a.x,z:shore?.z??a.z}
 }
 lifeEvent(a,(eggs?'产卵':'妊娠')+' · 配偶 #'+mate.id)
 mate.cooldown=Math.max(mate.cooldown||0,Math.min(r.rest,a.brood.left))
 lifeEvent(mate,'交配 · #'+a.id)
}
// 2.0.4. Reuse the connectivity grid. Only detour if a direct approach is obstructed.
// Cache a short piece of the path per walker, never a graph per animal or in saved data.
const routes204=new WeakMap(),regional204=new WeakMap()
const queue204=new Int16Array(91*91),parent204=new Int16Array(91*91)
const cardinal204=[1,-1,91,-91],diagonal204=[92,90,-90,-92]
function cell204(p){
 const i=Math.round(p.x*10)+45
 return clamp(w.evo.divider?(p.x<0?Math.min(44,i):Math.max(45,i)):i,0,90)+91*clamp(Math.round(p.z*10)+45,0,90)
}
function pass204(a,b,map,region){
 const n=Math.ceil(Math.max(Math.abs(b.x-a.x),Math.abs(b.z-a.z))*11)
 for(let i=1;i<n;i++){
  const x=Math.round((a.x+(b.x-a.x)*i/n)*10)+45,z=Math.round((a.z+(b.z-a.z)*i/n)*10)+45
  if(map[x+z*91]!==region)return false
 }
 return true
}
function toward204(a,b,water=false){
 const map=habitats[water?1:0],start=cell204(a),end=cell204(b)
 if(!map||!sameSide(a,b)||dist(a,b)<.2)return b
 const cached=routes204.get(a)
 if(cached&&cached.map===map&&w.day<cached.until&&Math.abs(b.x-cached.tx)+Math.abs(b.z-cached.tz)<.75&&dist(a,cached)>.13)return cached
 const region=zone(a,water)
 if(!region||pass204(a,b,map,region))return b
 let root=start,goal=end
 if(map[root]!==region)root=[...cardinal204,...diagonal204].map(n=>start+n).find(n=>map[n]===region)
 if(map[goal]!==region)goal=[...cardinal204,...diagonal204].map(n=>end+n).find(n=>map[n]===region)
 if(root==null||goal==null||root===goal)return b
 // Eight-neighbour flood fill, no corner cutting across water, banks or the divider.
 parent204.fill(-1)
 let front=0,tail=1
 queue204[0]=root;parent204[root]=root
 while(front<tail&&parent204[goal]<0){
  const v=queue204[front++]
  for(let i=0;i<8;i++){
   const d=i<4?cardinal204[i]:diagonal204[i-4],u=v+d
   if(map[u]!==region||parent204[u]>=0)continue
   if(i>=4){const z=d<0?-91:91;if(map[v+z]!==region||map[v+d-z]!==region)continue}
   parent204[u]=v;queue204[tail++]=u
  }
 }
 if(parent204[goal]<0)return b
 let count=0
 for(let u=goal;u!==root;u=parent204[u])queue204[count++]=u
 let p
 for(let j=1;j<=Math.min(9,count);j++){
  const v=queue204[count-j],q={x:(v%91-45)*.1,z:(Math.floor(v/91)-45)*.1}
  if(j>2&&!pass204(a,q,map,region))break
  p=q
 }
 if(!p)return b
 p.map=map;p.until=w.day+.7;p.tx=b.x;p.tz=b.z;routes204.set(a,p)
 return p
}
// Each patch is sampled once per half-day, independently on each connected land mass.
function patches204(){
 let m=regional204.get(w),tick=Math.floor(w.day*2)
 if(m&&m.tick===tick&&m.map===habitats[0]&&m.size===scaleWorld())return m.cells
 const cells=new Map()
 function patch(p){
  const reg=zone(p,false)
  if(!reg)return
  const id=Math.floor(p.x)+16*Math.floor(p.z)+256*reg
  let q=cells.get(id)
  if(!q){q={id,reg,x:p.x,z:p.z,forage:0,browse:0,graze:0,fox:0,rabbit:0,small:0,shelter:micro(p).shadow};cells.set(id,q)}
  return q
 }
 for(const p of w.plants){
  if(isAquatic(p)||plantType(p)===8||p.b<.19)continue
  const q=patch(p);if(!q)continue
  const amount=Math.max(0,p.b-(p.k?1.32:.17))*(1-.65*clamp(p.risk||0,0,1))
  q.browse+=amount;if(!p.k)q.forage+=amount
 }
 for(const a of w.animals){
  const q=patch(a);if(!q)continue
  if(a.k)q.fox++;else{q.rabbit++;q.graze++}
 }
 for(const a of w.pond)if(a.k===2){const q=patch(a);if(q)q.graze+=1.5}
 for(const a of w.web.patches)if(smallPrey205(a)){
  const q=patch(a);if(q)q.small+=a.b
 }
 regional204.set(w,{tick,map:habitats[0],size:scaleWorld(),cells})
 return cells
}
// Use the food that animals can actually reach. Blank land does not dilute an
// existing patch. Contributions from distant prey fall off with search distance.
function localSupply205(herbs){
 const foxes=w.animals.filter(a=>a.k===1&&a.e>0).map(a=>({x:a.x,z:a.z,reg:zone(a,false)}))
 const scale=scaleWorld(),patches=patches204()
 let local=0,prey=0,rabbits=0
 const reach=(q)=>{
  let d2=Infinity
  for(const a of foxes)if(sameSide(a,q)&&a.reg===q.reg)d2=Math.min(d2,(a.x-q.x)**2+(a.z-q.z)**2)
  return foxes.length?1/(1+d2*scale*.016):1
 }
 for(const q of patches.values()){
  if(q.forage){
   let neighbours=0
   for(const d of [-1,1,-16,16])neighbours+=patches.get(q.id+d)?.forage||0
   local+=q.forage*clamp((q.forage+.36*neighbours)/2.4,0,1)
  }
  if(q.rabbit||q.small){
   const weight=reach(q)
   rabbits+=q.rabbit*weight
   prey+=(q.rabbit+.48*q.small)*weight
  }
 }
 return {prey,rabbits,grazing:herbs?.66+.34*clamp(local/herbs,0,1):0}
}
function disperse204(a,k,hunger){
 const scale=scaleWorld()
 if(scale<1.24||k===2||k===3||a.brood||stageOf(a)==='幼年')return
 if(!a.range204&&((Math.round(w.day*40)+a.id)>>2)%6!==0)return
 const cells=patches204(),reg=zone(a),home=cells.get(Math.floor(a.x)+16*Math.floor(a.z)+256*reg)
 if(!reg)return
 const fox=k===1
 const value=q=>fox?(q.rabbit+q.small*.45)/(1+.8*q.fox):((k===4?q.browse:q.forage)*(1+.25*q.shelter))/(1+.58*q.graze+2*q.fox)
 const local=home?value(home):0
 // Familiar grazing bands draw dispersers to usable habitat. Crowding still reduces its value.
 const social=q=>k===0&&q.rabbit&&q.rabbit<=3&&breedingWindow(a)?1.32:1
 let goal=a.range204
 if(goal){
  const q=cells.get(goal.id)
  if(goal.until>w.day&&q&&q.reg===reg&&sameSide(a,q)&&dist(a,q)>.39&&value(q)>local*1.2+.16)return q
  delete a.range204
 }
 // Stagger searches so that a whole herd does not choose the same place on the same tick.
 if(local>(fox?.9:1.3)||hunger>1.03)return
 let best,score=local+.32
 for(const q of cells.values()){
  if(q.reg!==reg||!sameSide(a,q))continue
  const d=dist(a,q)
  if(d<.82||d>5.1)continue
  const fit=value(q)*social(q)*(.86+.14*Math.sin(a.id+q.id*2.7))/(1+d*scale*.25)
  if(fit>score){score=fit;best=q}
 }
 if(best)a.range204={id:best.id,until:w.day+Math.min(6,dist(a,best)*scale*1.25)}
 return best
}


// Pursue a visible rabbit on the same landmass. Low-yield quarry can be
// worthwhile up close, but is less attractive at a distance. Staying on a
// moving target reduces zig-zagging in groups. No fresh prey is generated.
function quarry205(a,group){
 const old=intentions.get(a)
 let best,score=Infinity
 for(const b of group){
  if(b.k||!(b.e>0)||!sameSide(a,b))continue
  const d=dist(a,b)
  if(d>=6||d>=score*1.34||!visibleTo(a,b))continue
  const cost=(b===old?.76:1)*d*(1+.38/Math.max(.35,b.e))
  if(cost<score&&connected(a,b)){best=b;score=cost}
 }
 return best
}
// A small local meal is attractive when rabbits are distant. Do not
// abandon a close chase for an insect patch across the hunting ground.
function foragingChoice205(a,group,hunger){
 const rabbit=quarry205(a,group)
 if(hunger>=.74||!enabledLife(128))return rabbit
 const learning=stageOf(a)==='亚成年'
 const range=rabbit?Math.min(learning?1.65:1.08,(learning?.83:hunger<.45?.62:.45)*dist(a,rabbit)):1.84
 if(range<.26)return rabbit
 return nearest(a,w.web.patches,b=>smallPrey205(b)&&b.b>.39&&connected(a,b),range/Math.sqrt(scaleWorld()))||rabbit
}
// A rabbit can see a fed or resting fox. Use visible behaviour, not the
// predator's energy or the setting that determines whether a catch is fatal.
// Perception is sampled before feeding. Only threatened animals plan routes.
const alarm212=new WeakMap(),pursuit212=new WeakMap()
function threat212(a,k,hunters,unit){
 const water=k!==0
 let best,urgency=0,shadow
 for(const b of hunters){
  const dx=a.x-b.x,dz=a.z-b.z,r2=dx*dx+dz*dz
  if(r2>(water?.76:1.84)**2*unit*unit||!sameSide(a,b))continue
  const d=Math.sqrt(r2)
  let reach
  if(water){
   if(!preyOdds211(b,a)||a.e<=0||!waterReach212(b,a))continue
   // A stationary ambush fish is much harder to spot than a swimming otter.
   const approaching=Number.isFinite(b.dir20)&&dx*Math.sin(b.dir20)+dz*Math.cos(b.dir20)>.38*d
   const hungry=a.e<lifeRules[k].food*a.dna[4]*.62
   const sight=clamp(detection(a),.84,1.17)*clamp(1-w.garden.haze/210,.65,1)
   reach=Math.max(.26,(b.k===22?.6:b.stalk211?.32:.51)*sight*(hungry&&!approaching?.78:1))
  }else{
   if(b.e<=0)continue
   const locked=intentions.get(b)===a
   const closing=b.pace>0&&dx*Math.sin(b.dir)+dz*Math.cos(b.dir)>.43*d
   const attack=b.action==='追逐猎物'&&locked
   const stalking=b.action==='潜伏'&&locked
   if(!attack&&!stalking&&d>.84*unit)continue
   const sight=clamp(detection(a),.8,1.24)
   shadow??=micro(a).shadow
   // Bystanders sidestep close encounters without repeatedly abandoning
   // a feeding site each time a distant fox changes direction.
   const reserve=clamp(a.e/(lifeRules[0].food*a.dna[4]),0,1)
   reach=Math.max(.535,(attack?1.29:stalking?.86:closing?.59+.16*reserve:.49+.07*reserve)*sight*(1-.22*shadow))
   if(d>=reach*unit||!connected(a,b))continue
  }
  const risk=reach*unit-d
  if(risk>urgency){best=b;urgency=risk}
 }
 return best
}
function escapeHeading212(a,b,water,unit,hunters){
 const away=dist(a,b)<.001?(b.dir??b.dir20??0)+Math.PI:Math.atan2(a.x-b.x,a.z-b.z)
 const len=(water?.36:.49)*unit,region=zone(a,water),map=habitats[+water]
 // Anticipate the pursuer's next stride. Keep an unobstructed exit past
 // the next step, including along a shore, instead of running into a wall.
 const forward=water?b.dir20:b.dir
 const advance=(water?b.stalk211||!Number.isFinite(forward)?0:.085:b.pace>0?.13:0)*unit
 const bx=b.x+Math.sin(forward||0)*advance,bz=b.z+Math.cos(forward||0)*advance
 const side=a.id%2?1:-1
 let best=-Infinity,heading=away
 for(const turn of [0,.61,-.61,1.14,-1.14,1.62,-1.62,2.15,-2.15]){
  const h=away+turn*side,dx=len*Math.sin(h),dz=len*Math.cos(h)
  const p={x:a.x+dx,z:a.z+dz}
  if(!sameSide(a,p)||!(water?wet:land)(p.x,p.z)||!pass204(a,p,map,region))continue
  const open=sameSide(a,{x:p.x+dx*.6})&&(water?wet:land)(p.x+dx*.6,p.z+dz*.6)
  let safe=Math.hypot(p.x-bx,p.z-bz)
  for(const other of hunters){
   if(other===b||!sameSide(p,other))continue
   const r2=(p.x-other.x)**2+(p.z-other.z)**2
   if(r2<safe*safe&&zone(other,water)===region&&(!water||preyOdds211(other,a)))safe=Math.sqrt(r2)
  }
  const score=safe/unit+(open?.16:0)+.067*Math.cos(h-a.dir)+(water?0:.23*micro(p).shadow)
  if(score>best){best=score;heading=h}
 }
 return heading
}
function evade212(a,k,b,hunters,unit){
 const water=k!==0
 let state=alarm212.get(a)
 if(state&&(state.map!==habitats[+water]||w.day>state.watch)){alarm212.delete(a);state=null}
 if(b){
  if(!state||w.day>state.until)state={burst:w.day+.15,map:habitats[+water]}
  if(state.foe!==b||w.day>=state.plan){
   state.dir=escapeHeading212(a,b,water,unit,hunters)
   state.foe=b;state.plan=w.day+.075
  }
  // The normal decision interval is four 0.025 day ticks. Keep the
  // sprint continuous across that boundary instead of restarting every tick.
  const targeted=water?!b.stalk211:intentions.get(b)===a&&b.action==='追逐猎物'
  const hungry=a.e<lifeRules[k].food*a.dna[4]*.68
  state.until=Math.max(state.burst-.015,w.day+(targeted&&!hungry?.105:.055))
  state.watch=state.until+(water||hungry?0:.11)
  alarm212.set(a,state)
 }
 if(!state)return false
 if(w.day<=state.until){
  a.dir=state.dir
  const burst=w.day<state.burst
  a.pace=water?(k===2?(burst?2.04:1.45):(burst?1.67:1.26)):burst?2.42:1.86
  setAction(a,water?'紧急避险':'警戒逃跑')
 }else{
  a.pace=0;setAction(a,'竖耳警戒')
 }
 return true
}
// Nursing transfers existing reserves. A saved lineage record cannot feed a
// litter, and a depleted parent must return to forage before sharing again.
function nurse214(a,k,group){
 const r=lifeRules[k],age=(a.age+(a.ageOffset||0))/r.adult
 if(age>(k===0?.22:.34)||a.mother==null||a.e>=r.food*a.dna[4]*.36)return false
 const dam=group.find(b=>b.id===a.mother&&kind(b)===k&&b.e>0)
 if(!dam||dist(a,dam)>.39||!connected(a,dam))return false
 const milk=Math.min((k===0?.066:.105)*(1-age*2),dam.e-r.food*dam.dna[4]*.57,r.food*a.dna[4]*.36-a.e)
 if(milk<=0)return false
 dam.e-=milk;a.e+=milk*.86;w.waste+=milk*.14
 if(enabledLife(2))a.thirst=Math.max(0,a.thirst-milk*.16)
 setAction(a,'亲代哺育');a.pace=0
 return true
}
function preparing214(k){
 if(!enabledLife(4)||!w.ctrl.seasons)return true
 const months=lifeRules[k].seasons
 return months.includes(season())||w.ctrl.phase%6>=4.5&&months.includes((season()+1)%4)
}
function chooseActivity(a,k,group,cells,counts,quota,danger,hunters,unit){
 if((k===0||k===2||k===3)&&(danger||alarm212.has(a))&&evade212(a,k,danger,hunters,unit))return
 const r=lifeRules[k],stage=stageOf(a),juvenile=stage==='幼年',hunger=a.e/(r.food*a.dna[4])
 const clock=Math.abs(w.day%1-.5),twilight=Math.abs(clock-lightHours()/48)<.09
 const active=k===0?twilight||!w.env.sun:k===1||k===4?!w.env.sun||twilight:!!w.env.sun
 let target,forage,action='漫步',speed=.53
 if(juvenile&&(k===0||k===4)&&nurse214(a,k,group))return
 const preparing=(k===1||k===2||k===3)&&stage==='成年'&&!a.brood&&!(a.cooldown>0)&&
  counts[k]<quota.breeding[k]&&a.strain<.36&&preparing214(k)
 const huntReserve=k===1&&preparing&&w.ctrl.seasons?breedingReserve203(1)+.035:w.ctrl.seasons?.61:.83
 if(juvenile&&k===1){
 // Dependent kits follow the provisioning adult and draw on the adult's actual reserves.
 const parent=b=>b.k===1&&b.e>0&&(b.id===a.mother||a.parents?.includes(b.id))&&connected(a,b)
 target=nearest(a,group,b=>parent(b)&&b.e>r.food*b.dna[4]*.59,2.4)||nearest(a,group,parent,2.4)
 if(!target){action='寻找亲代';speed=.49;if(a.t<=0){a.t=.5;a.dir+=R()*1.9-.95}}
 else if(dist(a,target)>.34){action='跟随亲代';speed=1.31}
 else{
  const shared=Math.min(.084,Math.max(0,target.e-r.food*target.dna[4]*.59),Math.max(0,r.food*a.dna[4]*.46-a.e))
  if(shared>0){target.e-=shared;a.e+=shared*.86;w.waste+=shared*.14;action='亲代哺育';if(enabledLife(2))a.thirst=Math.max(0,a.thirst-shared*.16)}
  else action='休息'
  speed=0
 }
 }else if(juvenile&&k!==2&&hunger>.4&&(target=group.find(b=>b.id===a.mother&&b.sid===a.sid&&b.e>0&&connected(a,b)))&&dist(a,target)>.36&&a.thirst<.8){
 action='跟随亲代';speed=1.22
 }else if(enabledLife(2)&&k!==2&&k!==3&&a.thirst>(a.action==='接近配偶'?.78:.64)&&hasLake()&&hunger>(k===0?.69:.48)&&(target=nearest(a,nearShore(),b=>sameSide(a,b),10))){
 action='前往水边';speed=.95
 if(micro(a).bank||dist(a,target)<.46){a.thirst=.04;action='饮水';speed=0}
 }else if(a.brood&&k===3&&a.brood.site&&hunger>.64&&dist(a,a.brood.site)>.18){
 target=a.brood.site;action='返回巢区';speed=.85
 }else if(preparing&&(k===2||k===3)&&enabledLife(8)&&hunger>breedingReserve203(k)&&
  height(a.x,a.z)<(k===2?-.55:-.4)&&(target=nearest(a,nearShore(),p=>zone(p,true)===zone(a,true),3.5))){
 // Seek a spawning shore before courting. Two adults waiting together
 // over deep water would otherwise fail the habitat check indefinitely.
 action=k===2?'底栖觅食':'浅水滤食';speed=.75
 }else if(!a.brood&&!a.cooldown&&stage==='成年'&&hunger>breedingReserve203(k)&&breedingWindow(a)&&a.strain<.36&&
 counts[k]<quota.breeding[k]&&(target=partnerOf(a,group))){
 action='接近配偶';speed=dist(a,target)>.49?1.14:0
 }else if(k===1&&hunger<1.02&&(target=locateRemains205(a,true))){
 action=dist(a,target)<.17?'取食残余':target.hunter===a.id?'返回藏食处':'循迹觅食';speed=action==='取食残余'?0:.93
 }else if(k===1&&(a.restHunt>w.day&&hunger>.64||hunger>.82&&!active)){
 action='休息';speed=0
 }else if(k===1&&detailedNeeds()&&a.action!=='追逐猎物'&&a.stamina<(a.action==='休息'?.74:.32)&&hunger<.84){
 // Recover before another sprint instead of repeatedly chasing to exhaustion.
 action='休息';speed=0
 }else if(k===1&&detailedNeeds()&&a.stamina<.88&&(w.day<(a.restHunt||0)||(!active&&hunger>.69&&a.stamina<.66))){
 action='休息';speed=0
 }else if(detailedNeeds()&&a.stamina<.13&&hunger>.24&&!(k===1&&a.action==='追逐猎物'&&a.stamina>.04)){
 // A short recovery between sprints costs time, but allows a full-speed approach.
 action='休息';speed=0
 }else if(hunger>.55&&(!active&&hunger>.88&&(w.day*3+a.id*.37)%1<.46||detailedNeeds()&&(a.stamina<.19&&hunger>.7||!active&&hunger>.78&&a.stamina<.88)||a.brood&&k===3&&dist(a,a.brood.site)<.21)){
 action=a.brood&&k===3?'孵卵':k===2?'悬停':'休息';speed=0
 }else if((k===0||k===4&&season()===3)&&!active&&hunger>.9&&a.thirst<.68){
  action='休息';speed=0
 }else if((k===0||k===4)&&hunger<.96&&(target=forage=localForage(a,cells,k===4,hunters,unit))&&dist(a,target)<(hunger<.68?2.5:1.16)){
 // Wait briefly by a depleted pasture when travelling would cost more
 // than the next mouthful. Growth still needs light, water and carbon.
 const recover=k===4&&season()===3&&hunger>.62&&dist(a,target)>.8&&target.b-(target.k?1.32:.1)<.32||
  k===0&&hunger<.64&&!target.k&&target.b-.1<(dist(a,target)-.25)*.18&&
  ((w.day*2+a.id*.37)%1<.52)&&micro(a).soil>16
 if(recover){action='休息';speed=0;target=null}
 else{action='寻找嫩叶';speed=k===0?1.36:1.18}
 }else if((k!==1||!nearest(a,group,p=>!p.k&&p.e>0&&visibleTo(a,p)&&connected(a,p),2.1))&&(target=disperse204(a,k,hunger))){
 action=k===1?'迁往猎场':'迁往草地';speed=k===1?1.12:.95
 }else if((k===0||k===4)&&hunger<(k===0?1.08:1.16)&&(target=forage||localForage(a,cells,k===4,hunters,unit))){
 action=dist(a,target)<.28?(target.k?'吃树叶':'吃草'):'寻找嫩叶';speed=k===0?1.36:1.18
 }else if(k===1&&hunger<huntReserve&&w.day>=(a.restHunt||0)&&(target=foragingChoice205(a,group,hunger))){
 if(!target.dna){action='搜寻小型猎物';speed=dist(a,target)<.16?0:.94}
 else{
   const previous=pursuit212.get(a),continuing=previous&&previous.target===target&&a.action==='追逐猎物'
   const rush=dist(a,target)<(continuing?1.53:1.17)*unit
   if(rush&&continuing&&w.day-previous.since>1.38){
    action='结束追逐';speed=0;target=null;a.restHunt=w.day+.31
   }else if(rush){
    if(!continuing)pursuit212.set(a,{target,since:w.day})
    // A short accelerating dash after a quiet approach. Long pursuits
    // slow as the distance grows and the first burst wears off.
    const sprint=!continuing||w.day-previous.since<.36
    action='追逐猎物';speed=dist(a,target)<.58*unit?3.12:sprint?2.84:2.68
   }else{action='潜伏';speed=hunger<.5?1.38:1.05}
  }
 }else if((k===2||k===3)&&hunger<1.12){
 action=k===2?'底栖觅食':'浅水滤食';speed=.34
 if(juvenile){
  target=nearest(a,w.web.patches,b=>(b.k===5||b.k===12)&&availablePatch(b.b)>.03&&waterReach212(a,b),1.55*unit)
  if(target)speed=dist(a,target)<.14*unit?0:.65
 }
 if(!target&&(k===3||a.brood||breedingWindow(a))){
 target=nearest(a,nearShore(),p=>zone(p,true)===zone(a),2.5)
 }
 }else{
 target=null
 if(r.group){
 const other=nearest(a,group,b=>b!==a&&b.sid===a.sid&&b.e>0&&connected(a,b),2.2)
 if(other&&dist(a,other)>r.group){target=other;action=k===2?'集群游动':'结伴移动';speed=.78}
 }
 if(twilight&&k===0&&!target)action='晨昏巡食'
 if(k===1&&!target&&active)action='巡视领地'
 if(k===2&&!target)action='游动'
 if(!target&&a.t<=0){a.t=.35+R()*.6;a.dir+=R()*2.2-1.1}
 }
 if(target&&speed&&dist(a,target)>.02){
  const aim=action==='前往水边'?target:toward204(a,target,k===2||k===3)
  a.dir=Math.atan2(aim.x-a.x,aim.z-a.z)
 }
 setAction(a,action);a.pace=speed
 return target
}
// Rebuild the local index once per simulation step. Only steering decisions query it.
// Reuse bounded spatial buckets within each globe, never cache the membership.
const neighbourPool203=new WeakMap()
function neighbours196(group){
 let cells=neighbourPool203.get(w)
 if(!cells){cells=new Map();neighbourPool203.set(w,cells)}
 for(const row of cells.values())row.length=0
 for(const b of group){
  const key=feedingCell(b)
  if(!cells.has(key))cells.set(key,[])
  cells.get(key).push(b)
 }
 return cells
}
function steer196(a,k,index,scale,cells){
 if(!a.pace||a.pace>1.4||a.action==='紧急避险'||a.action==='接近配偶'||a.action==='前往水边'||a.action==='寻找嫩叶'&&a.e<lifeRules[k].food*.7)return a.dir
 let x=Math.sin(a.dir),z=Math.cos(a.dir)
 const key=feedingCell(a),space=[.18,.24,.16,.25,.32][k]/scale
 for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
  const row=index.get(key+i+j*16)
  if(!row)continue
  for(const b of row){
   if(b===a||b.e<=0||kind(b)!==k||!sameSide(a,b))continue
   const dx=a.x-b.x,dz=a.z-b.z,d=dx*dx+dz*dz
   if(d<space*space&&d>0){
    const push=1.45*(1/Math.sqrt(d)-1/space)
    x+=dx*push;z+=dz*push
   }else if(k===2&&d<.64&&b.pace&&connected(a,b)){
    x+=.18*Math.sin(b.dir);z+=.18*Math.cos(b.dir)
   }
  }
 }
 if(k===4||k===1){
  const front=feedingCell({x:a.x+.16*x,z:a.z+.16*z})
  for(const p of cells.get(front)||[]){
   if(!p.k)continue
   const dx=p.x-a.x,dz=p.z-a.z
   if(dx*dx+dz*dz<.058&&dx*x+dz*z>0){const side=dx*z>dz*x?-1:1;x+=side*dz*3;z-=side*dx*3}
  }
 }
 return Math.atan2(x,z)
}
const intentions=new WeakMap()
// Carrion is already part of w.waste. These bounded tags restrict access to
// that pool; a tag disappearing never deletes or duplicates matter. Legacy
// unlocated carrion stays in the detritus pool rather than feeding across lakes.
function trail205(p,mass,hunter){
 if(!(mass>.01))return
 const list=w.remains205??=[]
 if(list.length>=24)list.shift()
 list.push({x:p.x,z:p.z,b:mass,hunter:hunter?.id})
}
function decay205(dt){
 if(w.carrion20)w.carrion20=0
 const list=w.remains205
 if(!list?.length)return
 let total=0,keep=0
 for(const p of list){
  p.b*=1-clamp(.24*Math.pow(2,(w.env.temp-20)/10),.065,.76)*dt
  if(p.b<.01||!land(p.x,p.z))continue
  total+=p.b;list[keep++]=p
 }
 list.length=keep
 if(total>w.waste)for(const p of list)p.b*=Math.max(0,w.waste)/total
}
function morsel205(a,range){
 const list=w.remains205
 if(!list?.length||w.waste<=0)return null
 return nearest(a,list,b=>b.b>.01&&connected(a,b),range)
}
// Return to a known kill, or approach sufficiently fresh carrion by scent.
// Moving toward a carcass does not transfer food. Only a bite on site does.
function locateRemains205(a,worthTrip=false){
 const list=w.remains205
 if(!list?.length||w.waste<=0)return
 const size=Math.sqrt(scaleWorld())
 let chosen,best=Infinity
 for(const b of list){
  if(b.b<.075)continue
  const d=dist(a,b)*size
  if(d>(b.hunter===a.id?6:Math.min(3.35,1.65*Math.sqrt(b.b)+.65)))continue
  // Food decays during travel. Ignore a distant trace too small to repay it.
  if(worthTrip&&b.b*Math.exp(-.2*d)<.12+.22*d)continue
  const score=(.31+d)/Math.min(3,b.b)
  if(score<best&&connected(a,b)){chosen=b;best=score}
 }
 return chosen
}
function smallPrey205(p){
 return p.k===16||p.k===17||p.k===9&&!p.winter204&&lifeStage(p)!=='卵'
}
function moveAnimals(dt){
 decay205(dt)
 const scale=scaleWorld(),tick=Math.round(w.day*40),cells=forageGrid(tick),quota=limits(),style=pairingStyle()
 const walkScale204=Math.pow(scale,.31),swimScale204=Math.pow(scale,.7),biteReach204=.28/Math.pow(scale,.24)
 const unit=1/Math.sqrt(scale)
 const groups=[w.animals,w.pond],counts=[0,0,0,0,0]
 for(const group of groups)for(const a of group){setupAnimal(a);counts[kind(a)]++}
 for(const group of groups){
 if(!group.length)continue
 const initial=group.length,index=neighbours196(group)
 const hunters=group===w.animals?
  group.filter(a=>a.k===1&&a.e>0&&stageOf(a)!=='幼年'):
  w.web.patches.filter(a=>(a.k===22||a.k===23)&&a.b>=.22&&!a.rest20&&!(a.digest211>w.day))
 for(let i=0;i<initial;i++){
 const a=group[i]
 if(a.e<=0)continue
 const k=kind(a),r=lifeRules[k],water=k===2||k===3
 // In viewing mode juveniles grow up, adults keep their current biological age.
 if(enabledLife(32)||a.age+(a.ageOffset||0)<r.adult)a.age+=dt
 a.t=(a.t||0)-dt;a.cooldown=Math.max(0,(a.cooldown||0)-dt)
 if(a.brood){
 if(k===3&&!a.brood.site)a.brood.site={x:a.x,z:a.z}
 const incubating=k===3&&dist(a,a.brood.site)>.32
 a.brood.left-=dt*(incubating?.4:1)
 }
 const stage=stageOf(a)
 a.stamina=!detailedNeeds()?1:clamp(a.stamina+dt*(a.pace===0?1.72:a.pace>1.4?(k===1?-.91:-1.2):-.19),0,1)
 a.thirst=water||!enabledLife(2)?0:clamp(a.thirst+dt*((a.pace===0?.075:.12)+Math.max(0,w.env.temp-24)*.012)*(hasLake()?1:.35),0,1)
 // Separate resting, ordinary travel and sprinting. Rabbits grazing on
 // one patch no longer pay the same locomotion cost as a fleeing animal.
 const activityCost=a.pace===0?(k===1?.54:k===0?.48:.61):
  detailedNeeds()&&k===1&&a.pace<=1.14?.68:k===0&&a.pace<=1.36?.81:k===4&&a.pace<=1.18?.86:1
 const cost=r.loss*(k===0?.69:k===2?clamp((w.env.waterTemp+3)/20,.32,1):1)*(.5+.5*a.v*a.v)*(enabledLife(16)?(detailedNeeds()?1:.83):.59)*(stage==='幼年'?.52:stage==='老年'?1.12:1)*activityCost*(a.thirst>.9?1.28:1)
 // Low reserves reduce maintenance while resting or searching. Fleeing and
 // sprinting still cost full energy; even a resting animal continues to lose it.
 const saving=enabledLife(16)&&a.pace<=1.4?Math.max(0,1-a.e/(r.food*a.dna[4]*.42))*(detailedNeeds()?.12:enabledLife(8)?.15:.2):0
 // Seasonal inactivity lowers maintenance in northern ruminants.
 const winterRest=k===4&&season()===3&&a.pace<=1.18?clamp((15-w.env.temp)/50,0,.18):0
 metabolism(a,dt*cost*(1-saving)*(1-winterRest))
 if(!a.e||enabledLife(32)&&a.age+a.ageOffset>=lifeSpan205(a)){
 if(typeof loss193==='function'&&w.closed){
  const stress=!a.e&&a.strain>=1
  let detail='',metric=[4,5,6,21,22][k]
  if(stress){
   const wetAnimal=k===2,site=micro(a),range=tolerances[rootType(a)]
   detail=wetAnimal?'水温 '+w.env.waterTemp.toFixed(1)+' °C，溶氧 '+wetOxygen().toFixed(1)+'%':'当地 '+localTemp(a).toFixed(1)+' °C，湿度 '+site.rh.toFixed(1)+'%，基础适温 '+range[1]+'–'+range[2]+' °C'
   metric=a.limiting==='缺氧'?(wetAnimal?2:1):a.limiting==='湿度'?11:wetAnimal?14:10
  }
  loss193(kinds[k],a.e?'达到寿命':stress?'环境压力 · '+a.limiting:'能量耗尽',metric,detail)
 }
 if((k===0||k===4)&&a.e>0)trail205(a,a.e*.65)
 if(typeof lifeFX211!=='undefined')lifeFX211.die(a)
 depositDetritus(a.e,k===2);a.e=0;counts[k]--;continue}
 const routine=(tick+a.id)%4===0||!intentions.has(a)
 const danger=(k===0||water)&&hunters.length&&threat212(a,k,hunters,unit)
 const decide=routine||(danger&&alarm212.get(a)?.foe!==danger)||
  (k===1&&a.action==='追逐猎物'&&intentions.get(a)?.e<=0)
 const heading=a.dir
 if(decide){
  intentions.set(a,chooseActivity(a,k,group,cells,counts,quota,danger,hunters,unit))
  if(k===1&&a.action!=='追逐猎物')pursuit212.delete(a)
 }
 const target=intentions.get(a)
 if(target&&dist(a,target)<(k===1?.28:biteReach204)){
 if((k===0||k===4)&&target.b>.12&&a.action!=='前往水边'){
 const weaning=stage==='幼年'?clamp((a.age+(a.ageOffset||0))/r.adult*2.3,.16,1):1
 const bite=Math.min(Math.max(0,(k===0?1.08:1.16)*r.food*a.dna[4]-a.e),availablePlant(target),Math.max(0,target.b-(target.k?(k===0?1.39:1.32):.1)),(k===0?(target.k?.034:.13):.108)*a.dna[4]*weaning)
 target.b-=bite;a.e+=bite
 if(bite>0&&typeof lifeFX211!=='undefined')lifeFX211.eat(a)
 // Succulent forage contributes water in proportion to actual intake and soil moisture.
 if(bite>0&&enabledLife(2))a.thirst=Math.max(0,a.thirst-bite*(k===0?1.14:.9)*clamp(micro(target).soil/44,0,1));
 flow(plantName(target),speciesOf(a).name,bite)
 setAction(a,target.k?'吃树叶':'吃草');a.pace=0
 }
 // A lunge needs an actual approach. Give the prey a turn even if the fox
 // precedes it in the array, and never bite through a divider or inlet.
 if(k===1&&target.k===0&&target.e>0&&a.action==='追逐猎物'&&w.day>=(a.restHunt||0)&&
    w.day-(pursuit212.get(a)?.since??w.day)>=.049&&dist(a,target)<.259/scale&&
    connected(a,target)&&land((a.x+target.x)/2,(a.z+target.z)/2)&&pass204(a,target,habitats[0],zone(a))&&
    (target.x-a.x)*Math.sin(a.dir)+(target.z-a.z)*Math.cos(a.dir)>=-.02/scale){
 const cover=micro(target).shadow
 // A hunt in a rich pocket should not be penalised twice for distant empty land.
 let local=counts[0]
 if(scale>=1.24){
  const reg=zone(a);local=0
  for(const q of patches204().values())if(q.reg===reg&&q.rabbit&&dist(q,a)<1.75)local+=q.rabbit
 }
 const scarcity=clamp((.65*counts[0]+.35*local)/(Math.max(8.5,5.25*counts[1])),0,1)
 const evading=target.action==='警戒逃跑'&&target.speed196>1.25
 const chase=evading?clamp(1+.13*(a.v-target.v)+.08*(a.stamina-target.stamina),.79,1.1):1.08
 const chance=clamp(scarcity*(1-.63*cover)*(.31+.69*scarcity)*chase,0,.95)
 a.pace=0;intentions.delete(a);pursuit212.delete(a)
 if(!enabledLife(128)){a.restHunt=w.day+.7;setAction(a,'结束追逐')}
 else if(R()<chance){
  flow(speciesOf(target).name,speciesOf(a).name,target.e)
  const gain=Math.min(target.e*.81,Math.max(0,r.food*a.dna[4]*1.42-a.e))
  a.e+=gain
  if(enabledLife(2))a.thirst=Math.max(0,a.thirst-.26*gain)
  w.waste+=target.e-gain;trail205(target,target.e-gain,a)
  if(w.closed&&typeof loss193==='function')loss193('兔子','被狐狸捕食',4)
  if(typeof lifeFX211!=='undefined'){
   lifeFX211.die(target)
   if(gain>0)lifeFX211.eat(a)
  }
  target.e=0;counts[0]--;lifeEvent(a,'捕获兔子 #'+target.id)
  a.restHunt=w.day+1+gain*.4+1.22*(1-scarcity);setAction(a,'进食猎物')
 }
 else{a.restHunt=w.day+.43+(1-scarcity)*.55;setAction(a,'追捕落空')}
 }
 }
 if(water&&(a.action==='底栖觅食'||a.action==='浅水滤食')){
 let bite=Math.min(availableAlgae(),dt*(k===3?.6:.34)*a.dna[4]*(k===2?clamp((w.env.waterTemp+1)/18,.12,1):1)*w.algae/(w.algae+3+3*(w.succ.hydrology?.bank||0)))
 if(stage==='幼年')bite*=k===2?.52:.65
 else if(stage==='亚成年')bite*=.88
 if(k===2&&stage!=='幼年'&&a.e<r.food*.82&&waterLitter()>0){
  const debris=Math.min(w.env.silt,dt*.24*w.env.silt/(w.env.silt+5))
  if(debris>0&&typeof lifeFX211!=='undefined')lifeFX211.eat(a)
  w.env.silt-=debris;a.e+=debris*.34;w.env.silt+=debris*.66;flow('底泥有机物',speciesOf(a).name,debris)
 }
 if(bite>0){if(typeof lifeFX211!=='undefined')lifeFX211.eat(a);flow('水藻',speciesOf(a).name,bite);a.e+=bite;w.algae-=bite}
 }
 if(k===1&&stage!=='幼年'&&a.action!=='追逐猎物'&&a.e<r.food*.74&&decide&&enabledLife(128)){
  const prey=nearest(a,w.web.patches,b=>smallPrey205(b)&&b.b>.15&&connected(a,b)&&pass204(a,b,habitats[0],zone(a)),.49/walkScale204)
  if(prey){
   const meal=Math.min(availablePatch(prey.b),.091*prey.b/(prey.b+.46)*landAccess213(prey))
   if(meal>0&&typeof lifeFX211!=='undefined')lifeFX211.eat(a)
  prey.b-=meal;a.e+=meal*.75;if(enabledLife(2))a.thirst=Math.max(0,a.thirst-.16*meal);w.waste+=meal*.25;flow(prey.k,speciesOf(a).name,meal)
  }
 }
 if(k===1&&stage!=='幼年'&&a.action!=='追逐猎物'&&a.e<r.food*a.dna[4]*1.03&&w.remains205?.length){
  const rem=morsel205(a,.35/walkScale204)
  if(rem){
   const bite=Math.min(w.waste,rem.b,dt*1.7)
   if(bite>0&&typeof lifeFX211!=='undefined')lifeFX211.eat(a)
  w.waste-=bite;rem.b-=bite;a.e+=bite;if(enabledLife(2))a.thirst=Math.max(0,a.thirst-.16*bite);flow('猎物残余',speciesOf(a).name,bite)
  }
 }
 if(decide&&a.e>r.food*.48&&a.risk>.24&&a.action!=='接近配偶'&&a.action!=='寻找嫩叶'&&a.action!=='潜伏'&&a.pace>0&&a.pace<1.4&&a.action!=='前往水边'&&!a.action.startsWith('迁往')&&a.action!=='搜寻小型猎物'&&a.action!=='循迹觅食'&&a.action!=='返回藏食处')findShelter(a)
 if(decide)a.heading196=steer196(a,k,index,scale,cells)
 // Lead a moving rabbit by a fraction of a stride. Never project through
 // terrain, and keep the existing shore detour for indirect approaches.
 if(a.action==='追逐猎物'&&target?.e>0&&target.speed196>0&&sameSide(a,target)){
  const lead=Math.min(.21*unit,.102*target.speed196*target.v/walkScale204,dist(a,target)*.37)
  const aim={x:target.x+lead*Math.sin(target.dir),z:target.z+lead*Math.cos(target.dir)}
  if(sameSide(a,aim)&&land(aim.x,aim.z)&&pass204(a,aim,habitats[0],zone(a)))
   a.heading196=Math.atan2(aim.x-a.x,aim.z-a.z)
 }
 const delta=a.heading196-heading,turn=Math.atan2(Math.sin(delta),Math.cos(delta))
 const escaping=a.action==='警戒逃跑'||a.action==='紧急避险'
 const maxTurn=dt*(escaping?55:a.pace>1.4?34:k===4?11:17)
 a.dir=heading+clamp(turn,-maxTurn,maxTurn)
 const pace=a.pace*(a.stamina<.1?.72:1)*(stage==='老年'?.78:1)*clamp(Math.cos(turn),.17,1)
 a.speed196=pace?(a.speed196||0)+(pace-(a.speed196||0))*Math.min(1,dt*(pace>1.4?23:12)):0
 const range=k===1&&enabledLife(32)&&a.action!=='追逐猎物'?1-.28*territoryShare205(a):1
 const stride=escaping&&Math.abs(turn)>2.88?0:dt*a.v*range*a.speed196/(water?swimScale204:walkScale204)
 for(let j=0;stride&&j<7;j++){
  const angle=a.dir+(j%2?1:-1)*Math.ceil(j/2)*.63
  const x=a.x+stride*Math.sin(angle),z=a.z+stride*Math.cos(angle)
  if((water?wet:land)(x,z)&&sameSide(a,{x})){
   a.x=x;a.z=z
   if(j)a.heading196=angle
   break
  }
 }
 if(routine&&(a.brood||(!escaping&&a.action!=='追逐猎物'&&a.action!=='竖耳警戒')))reproduction(a,k,group,quota.breeding[k],counts)
 }
 }
 w.animals=w.animals.filter(a=>a.e>0);w.pond=w.pond.filter(a=>a.e>0)
}
