// Only the active globe owns the renderer. Lab and paper collection are shared.
let globes=[]
const biomes=[
 {name:'初晴草甸',desc:'温和湖岸，适合第一次实验',scale:1,heat:0,level:0,cost:0,money:0},
 {name:'河湾湿地',desc:'宽阔水道 · 夏季季风',scale:1.18,heat:2,level:0,cost:2,money:28},
 {name:'霜岭高原',desc:'高山冷谷 · 冬季寒潮',scale:1.32,heat:-6,level:1,cost:4,money:45},
 {name:'赤沙绿洲',desc:'干热沙丘 · 夏季热浪',scale:1.43,heat:5,level:2,cost:6,money:65},
 {name:'群岛雨林',desc:'双湖密林 · 季风与暖流',scale:1.55,heat:3,level:3,cost:8,money:80}
]
const privileges=['初晴草甸与河湾湿地 · 2 个席位','霜岭高原、寒潮、雪兔、增氧泵 · 扩建券 ×1','赤沙绿洲、热浪、沙狐、温控器 · 扩建券 ×1 · 课题位 2','群岛雨林、季风调度、蓄水器 · 扩建券 ×2','全域气候调度、经费上限 +100 · 扩建券 ×3 · 课题位 3']
const slots=()=>2+rank()
const biome=()=>biomes[w.type||0]
function prepareGlobe(){
 prepareLife(w)
 setupClimate(w)
 w.type??=0;w.name??=biome().name;w.growth??=0;w.equipment??={};w.notices??=[];w.events??=[]
 w.lab.promotion??=0;w.lab.tickets??=0;w.lab.reserve??=0
 if(!w.version5){
 w.version5=true;w.evo.tracking={}
 for(let a of creatures()){a.depth=0;a.variants=0;a.changes=0}
 for(let s of w.evo.nodes){s.since=Math.floor(w.day);if(s.evidence)s.evidence.legacy=true}
 }
 if(w.review&&!w.review.samples&&w.closed)startStudy()
 promote()
}
function promote(){
 while(w.lab.promotion<rank()){
 let n=++w.lab.promotion
 w.lab.tickets+=[0,1,1,2,3][n];w.lab.points+=n
 w.lab.honor=(w.lab.honor?w.lab.honor+' / ':'')+'晋升为'+ranks[n]+' · 科研点 +'+n+' · '+privileges[n]
 note(w.lab.honor)
 }
}
function nextModule(n){return moduleScale(w)+.27*n}
function enlarge(n=1,style='scale'){
 if(n<=0||w.growth+n>10)return
 const before=moduleScale(w),after=nextModule(n),ratio=before/after
 w.lastArea20=ratio;w.moduleScale=after;w.growth+=n;w.soil+=8*n
 applyExpansion(style,ratio)
}
function applyExpansion(style,ratio){
 if(style==='land'){
 w.rims??=[]
 w.rims.unshift({ratio,edits:w.edits.some(Boolean)?w.edits:null})
 w.landCore=(w.landCore||1)*ratio
 w.edits=Array(1681).fill(0)
 for(const a of new Set([...w.animals,...w.pond,...w.plants,...w.web.patches,...w.succ.bank,...w.garden.falls,...(w.remains205||[])])){
 a.x*=ratio;a.z*=ratio;delete a.prev20;delete a.range204
 if(Number.isFinite(a.px)){a.px*=ratio;a.pz*=ratio}
 }
 const paint={}
 for(const [idx,v] of Object.entries(w.garden.paint))paint[gridIndex((idx%41-20)*ratio/4,(Math.floor(idx/41)-20)*ratio/4)]=v
 w.garden.paint=paint
 measureWater();resetIsolation();habitatCache.set(w,habitats)
 }
 quotas.delete(w);w.editsVersion=(w.editsVersion||0)+1
 invalidateGarden()
 note((style==='land'?'新增空地':'等比扩大')+' · 栖息面积 '+Math.round(100*area())+'%')
}
// Blank shells reuse the neutral terrain without adding a climate index.
const shells=[{...biomes[0],cost:1,money:22},...biomes.slice(1),{name:'空白球',desc:'裸地 · 无水源与生物，自由造景',scale:1,cost:1,money:15,level:0,heat:0}]
const starters=[
 [[0,44],[1,5],[10,8],[11,8]],
 [[12,25],[7,12],[5,9],[11,6]],
 [[3,42]],
 [[4,35],[8,7]],
 [[9,14],[5,17],[6,9],[12,9]]
]
function populatePreset(i){
 const e=w.env,c=w.ctrl
 const [temp,rh,soil,light,swing]=[[19,59,50,13,8],[21,82,80,13,6],[1,62,48,11,8],[32,24,14,13,14],[27,85,73,12,5]][i]
 Object.assign(c,{target:i,scene:i,candidate:i,hold:1,phase:0,seasons:false,temp,rh,soil,light,swing,t:temp,h:rh,m:soil,heatOn:true,mistOn:true,soilOn:true,lightOn:true})
 Object.assign(e,{temp,ground:soil,waterTemp:Math.max(2,temp-1),lake:[110,160,76,42,155][i],air:469,co2:218})
 e.vapor=saturation()*rh/100
 w.hasPond=true;e.dissolved=aquaticCapacity()*.95
 w.started=true;w.waste=6
 if(i===1||i===4)w.algae=16
 if(i===3)w.garden.layers=[2,0,4,5]
 for(const [k,n] of starters[i]){
 for(let j=0,tries=0;j<n&&tries<n*16;tries++){
 const p=k===7?waterPoint():point()
 if(!p||plantStress(k,p)>.27||w.plants.some(a=>dist(a,p)<.25))continue
 sow(p,[1,6,8,9].includes(k)?1:0);w.plants.at(-1).flora=k
 invalidateGarden();j++
 }
 }
 if(i===1&&w.cells.length)addPatch(5,waterPoint(),1.2)
 if(i===0||i===4)addPatch(4,point(),.9)
 e.initial=ledger();w.history=[];record()
 note('接收预设球 · '+sceneName()+' · 已建立初始群落')
}
function buildGlobe(i){
 let b=shells[i],old=w
 if(!b||w.pending||rank()<b.level||w.lab.points<b.cost||w.funds<b.money||globes.length>=slots())return false
 old.lab.points-=b.cost;old.funds-=b.money
 fresh(old.papers,old.lab,i===5?0:i)
 if(i===5)w.blankOrigin=true;else populatePreset(i)
 prepareGlobe();w.name=b.name+' '+(globes.length+1)
 globes.push(w);return true
}
function jumpGlobe(i){
 if(w.pending||!globes[i])return false
 w=globes[i];buildHabitats();return true
}
function packStation(){
 // Strip the shared warehouse at its only nested owner. A stringify
 // replacer used to visit every gene and every sample in every globe.
 const items=globes.map(({lab,papers,...local})=>{
  const twin=local.study?.twin
  if(twin?.study?.control&&twin.lab?.hold!==undefined)
   local.study={...local.study,twin:{...twin,lab:{...twin.lab,hold:undefined}}}
  return local
 })
 return JSON.stringify({lab:w.lab,papers:w.papers,active:globes.indexOf(w),items})
}
function unpackStation(data){
 if(!data?.items?.[data.active]?.edits)return false
 globes=data.items.map(x=>({...x,lab:data.lab,papers:data.papers}))
 for(let g of globes){setupClimate(g);prepareLife(g);if(g.study?.twin)prepareLife(g.study.twin)}
 w=globes[data.active];return true
}
const habitatCache=new WeakMap()
function runOthers(){
 let needsSync=false
 const active=w,cache=habitats
 try{
 for(const other of globes){
 if(other===active||!other.running||other.pending||other.report||other.wait25?.phase==='choose')continue
 w=other;habitats=habitatCache.get(w)
 if(!habitats){buildHabitats();habitatCache.set(w,habitats)}
 let outcome=step()
 if(outcome&&!w.closed&&w.study.active){w.study.active=null;delete w.study.run;needsSync=true}
 if(outcome||w.evo.notice!=null||w.warnLevel===2&&!w.dangerSeen){
 other.running=false
 other.dangerSeen=w.warnLevel===2
 other.alert=outcome==='decide'?'课题待决定':outcome==='observed'?'观察结束':outcome==='win'?'实验完成':outcome==='fail'||outcome==='timeout'?'实验中断':w.evo.notice!=null?'新物种':'生态危机'
 delete w.evo.notice
 }
 }
 }finally{w=active;habitats=cache;if(needsSync)syncProjects()}
}
function eventType(){
 if(shock())return shock()
 if(!w.closed&&w.manualWeather?.until>w.day)return w.manualWeather.kind
 if(!w.ctrl?.seasons)return ''
 let d=Math.floor(w.ctrl.phase)%24
 if(w.type===2&&d>=19&&d<=21)return '寒潮'
 if(w.type===3&&d>=7&&d<=10)return '热浪'
 if((w.type===1||w.type===4)&&d>=6&&d<=8)return '季风'
 return ''
}
function alerts(){
 let e=w.env,[grass,r,f,fish]=stats(),list=[]
 function low(label,x,warning,critical,tip){
 if(x<warning)list.push({label,x:+x.toFixed(1),risk:x<critical?2:1,tip})
 }
 if(!w.started&&!w.animals.length&&!w.plants.length&&!w.pond.length&&!w.algae)return []
 if(hasLake()){
  const phase=lakeState()
  if(phase!=='平稳')list.push({label:phase==='藻类增殖'?'藻华风险':phase,x:'藻量 '+w.algae.toFixed(1),risk:wetOxygen()<40?2:1,tip:'暂停引藻，分批收集过密水藻，保留水草。避免突然完全遮光，藻体死亡后的分解会消耗氧气。'})
  if(waterLitter()>lakeSize()*.42)list.push({label:'底泥堆积',risk:wetOxygen()<35?2:1,x:waterLitter().toFixed(1),tip:'先减少过密消费者，溶氧偏低时暂缓增加分解者。检查水面交换及夜间耗氧。'})
 }
 if(hasLake()&&waterStress()>.42)list.push({label:'水质压力 %',x:Math.round(waterStress()*100),risk:waterStress()>.8?2:1,tip:'造景台可调节酸碱度、换水淡化或提高过滤流量。'})
 if(enabledLife(512)){
  // Keep the most urgent local patch per species. A biomass is not a humidity reading.
  const worst=new Map()
  for(const a of w.web.patches){
   if(a.winter204&&a.reason!=='越冬寄主损失'&&a.b>=.18&&webSite(a.k,a)[0]==='温度')continue
   if(a.risk<=.56&&a.reason!=='食物不足'&&a.reason!=='越冬寄主损失')continue
   const score=(a.risk>1||a.b<.18?2:1)+(a.risk||0)*.08
   if((worst.get(a.k)?.score??-1)<score)worst.set(a.k,{a,score})
  }
  for(const {a} of worst.values()){
   const site=micro(a),why=a.reason,water=aquaticTaxon(a.k)&&!airHunter211(a.k)
   const value=why==='温度'?(water?e.waterTemp:site.temp).toFixed(1)+' °C':
    why==='空气湿度'?Math.round(site.rh)+'%':why==='溶氧'?Math.round(wetOxygen())+'%':
    why==='土壤水分'||why==='土壤过干'?Math.round(site.soil):why==='食物不足'?'缺食压力 '+(a.hungry||0).toFixed(1)+' / 5':'生物量 '+a.b.toFixed(2)
   const tip=why==='越冬寄主损失'?'越冬卵失去了寄主，无法正常孵化。下次保留产卵植株到春季。':taxa[a.k][7]+'。打开食物网核对资源和温湿度。'
   list.push({label:webName(a.k)+' · '+why,x:value,patchId:a.id,risk:a.risk>1||a.b<.18?2:1,tip})
  }
  // Use completed days only. A downward trend is advisory, never an experiment-ending crisis.
  const days=w.web.days
  if(days.length>=4&&days.at(-4).mass&&days.at(-3).mass&&days.at(-2).mass&&days.at(-1).mass){
   const d=days.at(-1).mass,c=days.at(-2).mass,b=days.at(-3).mass,a=days.at(-4).mass
   for(const k of [5,20,25,23,22,24,1,2]){
    if(worst.has(k)||!(a[k]>=.6&&a[k]>b[k]&&b[k]>c[k]&&c[k]>d[k]&&d[k]>0&&d[k]<a[k]*.65))continue
    if(!w.web.patches.some(p=>p.k===k&&!p.winter204))continue
    list.push({label:webName(k)+' · 生物量下降',x:'3 天 −'+Math.round(100*(1-d[k]/a[k]))+'%',risk:0,tip:'连续三天下降。先核对收集记录，再到食物网查看食源和捕食压力。'})
   }
  }
 }
 if(!protectedAnimals()){
 const stressed=creatures().filter(a=>a.risk>.65)
 if(enabledLife(64)&&stressed.length)list.push({label:'环境不适个体',x:stressed.length,risk:stressed.some(a=>a.strain>.6)?2:1,tip:'首要限制 · '+stressed[0].limiting+'。打开环境台，查看物种需求。'})
 const baseline=!w.study?.active&&!w.study?.control
 if(baseline&&w.mode<3||r||w.pond.some(a=>a.k===2))low('草量',grass,28,12,'补种草丛，暂缓投放食草动物。')
 if(baseline&&w.mode<3||f>0)low('兔群',r,5,2,'补充兔子和草丛，暂停增加狐狸。')
 if(baseline&&w.mode<3)low('狐群',f,2,1,'先恢复兔群，再引入狐狸。')
 if(baseline&&(w.mode===1||w.mode===2)||fish)low('锦鲤',fish,3,1,'检查藻量和溶氧，再补充鱼群。')
 if(fish)low('水藻',w.algae,6,2,'暂缓放鱼，增加水域并等待日照。')
 }
 low('空气氧气 %',oxygen(),17,13,'对比光合与呼吸，检查枯落物和树冠遮阴。')
 if(hasLake())low('溶氧饱和度 %',wetOxygen(),55,28,'在环境台提高换气强度，增氧泵可扩展调节范围。检查水温和鱼群密度。')
 const plantTypes=new Set(w.plants.map(plantType))
 if(w.algae>.5)plantTypes.add(2)
 for(const k of plantTypes){
 let risk=k===2?plantStress(k):w.plants.reduce((v,p)=>plantType(p)===k?Math.max(v,p.risk??plantStress(k,p)):v,0)
 if(enabledLife(256)&&risk>.6)list.push({label:tolerances[7+k][0]+'环境压力 %',x:Math.round(risk*100),risk:risk>1?2:1,tip:'使用造景台的测量地点检查当地光照和水分。水生植物还需检查水质。'})
 }
 if(w.plants.length)low('土壤水',e.ground,Math.min(32,climates[w.ctrl.target][3][0]),Math.min(18,climates[w.ctrl.target][3][0]*.6),'检查水源，调节灌排与湿度。')
 if(fish||w.algae)low('湖水',e.lake,43,19,'停止人工降雨，等待径流回补。')
 low('二氧化碳储量',e.co2,24,9,'暂停植树，等待呼吸和分解释放碳。')
 if(w.soil<1&&e.ammonium<5)low('可用养分',w.soil,1,.2,'暂缓种植，研究养分回收和腐殖床。')
 if(inRange(e.temp,...climates[w.ctrl.target][1])>5)list.push({label:'气温 °C',x:+e.temp.toFixed(1),risk:inRange(e.temp,...climates[w.ctrl.target][1])>12?2:1,tip:'检查设定温度和物种耐受范围。'})
 return list.sort((a,b)=>b.risk-a.risk)
}
function monitorGlobe(){
 let a=alerts(),key=a.map(x=>x.label+x.risk).join('|')
 w.warnLevel=a[0]?.risk||0
 if(w.warnLevel!==2)w.dangerSeen=false
 if(key!==w.warnKey){
 w.warnKey=key
 if(a.length){
 let msg=(w.warnLevel===2?'危机':'警告')+' · '+a[0].label+' '+a[0].x
 w.events.unshift('第 '+(Math.floor(w.day)+1)+' 天 · '+msg)
 w.events.length=Math.min(12,w.events.length)
 w.noticeText=msg
 }
 }
}
const introductions=[
 {level:1,name:'雪兔',k:0,cost:14,desc:'浅色厚毛，耐寒，偏好冷凉地带',dna:[1.08,.98,1.05,1.38,1.07,.95,1.39,.72,.68]},
 {level:2,name:'沙狐',k:1,cost:21,desc:'长耳小体型，适应暖地，能耗较低',dna:[.79,1.1,1.19,.62,.9,1,1.27,1.37,.73]}]
function introduce(i,pos){
 let t=introductions[i]
 if(!t||intakeReason('a'+(5+i),limits(true))||!land(pos.x,pos.z)||w.pending||w.closed||rank()<t.level||w.funds<t.cost)return false
 let s=w.evo.nodes.find(s=>s.intro===i)
 if(!s){
 s={name:t.name,root:t.k,id:w.evo.nodes.length,parent:null,intro:i,day:1+Math.floor(w.day),peak:0,births:0,maxGen:1,history:[],original:t.dna.slice(),since:Math.floor(w.day)}
 w.evo.nodes.push(s)
 }
 let a=add(t.k,pos||point())
 a.sid=s.id;setupAnimal(a);a.dna=t.dna.map(x=>clamp(x+(R()-.5)*.08,.6,1.4));a.v=a.dna[1]
 w.started=true;s.seen=true;s.extinct=null;w.funds-=t.cost;note('引入'+t.name)
 return true
}
