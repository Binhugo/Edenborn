// Relative parameters for the game. Material columns: tint, retention, fertility, filtration, acidity shift.
const media=[
 ['黑土',0x644536,7,1.28,.25,-.2,'肥沃，适合林地'],
 ['泥炭土',0x49332c,15,.93,.32,-1.2,'保水，偏酸'],
 ['沙土',0xe4bb79,-15,.57,.48,.25,'排水快，贫瘠'],
 ['黏土',0xb96b4b,12,.87,.12,.12,'保水，易浑浊'],
 ['火山石',0x695e63,-5,.78,.95,.05,'多孔过滤'],
 ['砾石',0xa09a8b,-11,.48,.72,.35,'疏松，排水快']]
const layerNames=['表层','营养层','过滤层','排水层']
const palettePlants=[
 [0,'草丛',4,'草甸地被'],[1,'乔木',6,'提供树荫'],[3,'苔原苔藓',4,'喜冷凉'],[4,'沙生草',4,'耐干热'],
 [5,'蕨类',5,'林下喜湿'],[6,'灌木',6,'中层遮蔽'],[7,'水草',5,'浅水净化'],[8,'仙人掌',6,'喜干燥强光'],[9,'雨林乔木',9,'高湿树冠']]
tolerances.push(['蕨类',14,28,60,98,0],['灌木',6,30,31,85,0],['水草',12,29,0,100,0],['仙人掌',17,43,8,42,0],['雨林乔木',21,34,71,99,0])
rootWater.push([42,94],[21,76],null,[2,25],[55,96])
const lightNeeds=[7,7,7,5,8,4,7,5,10,9]
palettePlants.push([10,'野花',4,'蜜源 · 昆虫传粉'],[11,'三叶草',4,'蜜源 · 草食动物食物'],[12,'莎草',5,'湿岸 · 为小动物提供遮蔽'])
tolerances.push(['野花',12,31,36,84,0],['三叶草',9,27,43,87,0],['莎草',8,32,52,99,0])
rootWater.push([23,76],[32,82],[52,100])
lightNeeds.push(9,8,7)
const isAquatic=p=>plantType(p)===7
const isCanopy=p=>[1,9].includes(plantType(p))
const microCache=new WeakMap()
function prepareGarden(g){
 prepareSuccession(g);prepareRelease(g)
 initWeb(g)
 if(!g.garden)g.garden={layers:[0,0,4,5],paint:{},falls:[],ph:7.2,salt:0,haze:8,filter:50,waterSet:20,thermostat:false,history:[]}
}
const gridIndex=(x,z)=>Math.round(x*4+20)+41*Math.round(z*4+20)
function substrate(x,z){return w.garden.paint[gridIndex(x,z)]??w.garden.layers[0]}
function invalidateGarden(){microCache.delete(w)}
function micro(p){
 const {x,z}=p,g=w.garden,e=w.env
 let cache=microCache.get(w),tick=Math.floor(w.day*4)
 if(!cache||cache.tick!==tick||cache.lake!==hasLake()){
 const shade=cache?cache.shade.fill(0):new Float32Array(1681)
 const canopyScale=Math.min(1,1/scaleWorld())
 const foliage=w.ctrl.seasons&&w.ctrl.scene!==4?annual20([.78,1,.81,.32]):1
 for(const t of w.plants){
 let r=isCanopy(t)?4:plantType(t)===6?2:0
 if(!r)continue
 const reach=r*canopyScale
 const opacity=(r===4?.78:.35)*Math.min(1,t.b/1.7)*botany(t)[0]*(plantType(t)===6||plantType(t)===1&&t.id%3===0?foliage:1)
 const u=Math.round(t.x*4+20),v=Math.round(t.z*4+20)
 for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
 const n=u+i+(v+j)*41
 shade[n]=Math.min(1,shade[n]+Math.max(0,1-(i*i+j*j)/(reach*reach))*opacity)
 }
 }
 if(cache){cache.tick=tick;cache.lake=hasLake();cache.cells.length=0}
 else{cache={shade,tick,lake:hasLake(),cells:[]};microCache.set(w,cache)}
 }
 let n=gridIndex(x,z),cell=cache.cells[n]
 if(!cell){
 let h=height(x,z),face=clamp((height(x,z-.4)-height(x,z+.4))*1.8,-1,1)
 const lee=clamp((height(x-.65,z)-h)*2,0,1)
 let bank=0
 if(hasLake())for(const [dx,dz] of [[.45,0],[-.45,0],[0,.45],[0,-.45]])if(wet(x+dx,z+dz))bank=1
 // Seasonal light reaches the understory through gaps in deciduous canopies.
 const shadow=(cache.shade[n]||0)
 cell=cache.cells[n]={face,lee,bank,shadow,h}
 }
 const {face,lee,bank,shadow,h}=cell,m=media[substrate(x,z)]
 const temp=e.temp-Math.max(0,h-.45)*4+(w.evo.divider?(x<0?-7:5):0)+(face*3-shadow*4)*e.sun+lee-bank*.8
 const rh=clamp(humidity()+bank*10+shadow*9+lee*4-face*4*e.sun,0,100)
 const soil=clamp(e.ground*(1+(m[2]+media[g.layers[1]][2]*.35-9)/48)+bank*10+shadow*4,0,100)
 return {temp,rh,soil,h,face,lee,bank,shadow,light:effectiveLight()*clamp(1-shadow*.55+face*.12,.25,1),fertility:(m[3]+media[g.layers[1]][3])/2}
}
function waterStress(){
 let g=w.garden
 return Math.max(inRange(g.ph,6.4,8.5)/1.4,salinity()/8,Math.max(0,g.haze-48)/48)
}
function salinity(){return w.garden.salt/Math.max(1,w.env.lake)}
function gardenTick(dt){
 const g=w.garden,e=w.env
 if(!hasLake())return
 if(g.thermostat)e.waterTemp+=(g.waterSet-e.waterTemp)*dt*4
 const ph=7.2+media[g.layers[0]][5]*.6+media[g.layers[2]][5]*.4+clamp((w.algae*e.sun-(e.silt||0))*.009,-.6,.5)
 g.ph=clamp(g.ph+(ph-g.ph)*dt*.24,4,10)
 const weeds=w.plants.filter(isAquatic).length
 const settle=.12+media[g.layers[2]][4]*(.18+supportPower()*g.filter/65)+Math.min(.8,weeds*.06)
 g.haze=clamp(g.haze+dt*(1+(e.silt||0)*.17+(e.bloom||0)*14+e.flux.runoff*(g.layers[0]===3?.85:.2)-settle*g.haze),0,100)
}
function livingFalls(){return hasLake()?w.garden.falls.filter(f=>wet(f.x,f.z)):[]}
function findShelter(a){
 if(a.risk<.24||a.e<=0||kind(a)===2||kind(a)===3||((Math.round(w.day*40)+a.id)%8))return
 let best=a.risk,heading=null
 for(let j=0;j<8;j++){
 let dir=j*Math.PI/4,x=a.x+.42*Math.sin(dir),z=a.z+.42*Math.cos(dir)
 if(!land(x,z)||!sameSide(a,{x}))continue
 const v=habitatFit({...a,x,z}).risk
 if(v<best-.015){best=v;heading=dir}
 }
 if(heading!=null){a.dir=heading;a.action='寻找适生地'}
}
function layoutScore(){
 const plants=w.plants,g=w.garden
 const types=new Set(plants.map(plantType)),levels=new Set(),zones=new Set()
 let fit=0
 for(const p of plants){
 levels.add(isAquatic(p)?3:isCanopy(p)?2:[6,8].includes(plantType(p))?1:0)
 zones.add((p.x>0?1:0)+(p.z>0?2:0))
 fit+=clamp(1-(p.risk??plantStress(plantType(p),p)),0,1)
 }
 const fauna=creatures()
 for(const a of fauna)fit+=clamp(1-(a.risk||0),0,1)
 if(w.algae>.5){levels.add(3);types.add(2);fit+=clamp(1-plantStress(2),0,1)}
 for(const a of w.web.patches)fit+=clamp(1-a.risk,0,1)
 let n=plants.length+fauna.length+w.web.patches.length+Number(w.algae>.5)
 const natural=(w.ctrl.scene===w.ctrl.target?12:0)+Math.min(7,types.size*3)+(hasLake()?Math.round(7*clamp(1-waterStress(),0,1)):7)
 return [natural,Math.round(19*fit/Math.max(1,n)),Math.min(15,levels.size*4+zones.size),stabilityScore()]
}
function gardenDay(){
 const g=w.garden
 g.history.push([w.plants.reduce((n,p)=>n+p.b,0)+w.algae,creatures().length+w.web.patches.reduce((n,a)=>n+a.b,0),oxygen(),w.env.ground,hasLake()?g.haze:0])
 if(g.history.length>8)g.history.shift()
 w.succ.buffer20=(w.succ.buffer20||0)*.8+.2*stabilityScore()/15
}
function stabilityScore(){
 const h=w.garden.history
 if(h.length<2)return 0
 let drift=0
 for(let i=1;i<h.length;i++)h[i].forEach((v,j)=>drift+=Math.min(1,Math.abs(v-h[i-1][j])/Math.max([3,2,3,12,15][j],h[i-1][j])))
 return Math.round(15*(1-drift/(5*(h.length-1)))*Math.min(1,h.length/8))
}
function vegetation(){
 const counts=Array(lightNeeds.length).fill(0)
 for(const p of w.plants)counts[plantType(p)]++
 counts[2]=Math.round(w.algae)
 return counts
}
function gardenReview(m){
 if(w.mode!==3)return
 if(!m.design)m.design={n:0,total:[0,0,0]}
 const d=m.design
 if(m.n%10===0){d.n++;layoutScore().slice(0,3).forEach((v,i)=>d.total[i]+=v)}
}
function editLand(kind,start,end=start){
 const old=w.edits.slice(),dx=end.x-start.x,dz=end.z-start.z,l=dx*dx+dz*dz
 if(['river','valley'].includes(kind)&&l<.15)return false
 const radius={river:.56,valley:1.08,pool:1.18,ridge:1.13}[kind]
 let changed=false
 for(let j=0;j<=40;j++)for(let i=0;i<=40;i++){
 const x=(i-20)/4,z=(j-20)/4,n=j*41+i
 const u=l?clamp(((x-start.x)*dx+(z-start.z)*dz)/l,0,1):0
 const r=Math.hypot(x-start.x-dx*u,z-start.z-dz*u)/radius
 if(r>=1||x*x+z*z>19.6)continue
 const h=height(x,z),target=kind==='ridge'?h+.78:Math.min(h,kind==='valley'?.18:-.34)
 w.edits[n]=clamp(old[n]+(target-h)*(1-r*r)**2,-2.6,1.8)
 if(Math.abs(old[n]-w.edits[n])>.001)changed=true
 }
 return finishTerrain(old,changed)
}

function gardenShade(){return Math.min(.94,w.garden.haze*.008+(w.env.bloom||0)*.29)}

const designLabels=['自然度','生态合理性','空间层次','长期稳定']
function waterLabel(){
 const g=w.garden
 return '水温 '+w.env.waterTemp.toFixed(1)+' °C · pH '+g.ph.toFixed(1)+' · 盐度 '+salinity().toFixed(1)+'‰ · 浑浊度 '+Math.round(g.haze)
}
function designText(r){return r.design?' ｜ 土层 '+r.substrate+' ｜ 终点 '+r.water:''}
