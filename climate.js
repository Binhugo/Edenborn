// Game reference ranges: temperature, RH, root-zone water, daily light hours, day/night swing.
const climates=[
 ['温带草甸',[12,25],[42,75],[34,66],[10,15],[5,13],0x97c556],
 ['河岸湿地',[14,27],[70,95],[68,96],[10,15],[3,10],0x5bab7a],
 ['高寒苔原',[-9,8],[38,86],[20,70],[6,16],[4,15],0xc3d0b7],
 ['干热荒漠',[25,39],[12,36],[3,23],[11,15],[10,23],0xeac078],
 ['热带雨林',[23,31],[76,98],[55,88],[11,13],[2,8],0x3b9860]]
// Rows describe comfort, not hard limits. Aquatic animals use dissolved oxygen, not atmospheric RH.
const tolerances=[
 ['兔子',12,24,40,76,17],['狐狸',3,25,30,83,16],['锦鲤',14,26,0,100,68],
 ['绿头鸭',6,27,45,92,16],['梅花鹿',3,23,42,84,17],
 ['雪兔',-14,12,36,83,15],['沙狐',18,35,12,53,16],
 ['草丛',7,28,30,88,0],['树木',9,31,38,94,0],['水藻',10,29,0,100,0],['苔原苔藓',-9,13,38,95,0],['沙生草',17,42,9,48,0]]
const defaultControls=()=>({target:0,seasons:true,phase:0,vent:100,ventOn:true,temp:19,swing:8,rh:60,soil:50,light:12,wind:100,
 heatOn:false,mistOn:false,soilOn:false,lightOn:false,windOn:false,scene:-1,hold:0,candidate:-1})
function setupClimate(g){
 prepareGarden(g)
 if(g.ctrl){g.ctrl.vent??=100;g.ctrl.ventOn??=!g.closed;return}
 g.ctrl=defaultControls()
 g.ctrl.target=g.type||0;g.ctrl.phase=g.day
 g.ctrl.scene=g.plants.length?g.type||0:-1
 g.env.waterTemp=g.env.temp
 g.equipment??={}
 g.started=g.plants.length>0||g.pond.length>0||g.animals.length>0
 g.hasPond=g.env.lake>=8
}
function emptyGlobe(){
 const e=w.env
 w.waste=0;w.soil=180;w.algae=0
 e.co2=245;e.air=460;e.lake=0;e.vapor=8;e.ground=14;e.cloud=0;e.snow=0;e.air+=e.dissolved;e.dissolved=0
 w.mode=3;w.hasPond=false;w.started=false;w.ctrl.scene=-1
 e.initial=ledger()
}
function hasLake(){return w.hasPond&&w.env.lake>=5}
function inRange(x,l,h){return Math.max(l-x,0,x-h)}
function rootType(a){
 let s=speciesOf(a)
 while(s.parent!=null)s=w.evo.nodes[s.parent]
 return s.intro==null?s.root:5+s.intro
}
function habitatFit(a){
 let k=rootType(a),[,min,max,lo,hi,oxygenMin]=tolerances[k]
 let water=k===2,temp=water?w.env.waterTemp:localTemp(a)
 let shift=clamp((a.dna[3]-(k===5?1.38:k===6?.62:1))*16,-6,6)
 // Comfort still governs breeding. Cold exposure below comfort accelerates
 // more slowly for sheltered mammals and fish with reduced winter metabolism.
 const cold=Math.max(0,min-shift-temp),heat=Math.max(0,temp-max+shift)
 const buffer=water?14:k===0?12+6*micro(a).shadow:k===6?1:k===3?7:8
 const reserve=clamp((a.e??5)/(lifeRules[kind(a)].food*.55),.35,1)
 const thermal=(heat+cold/(1+buffer*reserve/9))/(water?8:11)
 let dry=water?0:inRange(micro(a).rh,lo,hi)/29
 let air=Math.max(0,oxygenMin-(water?wetOxygen():oxygen()))/(water?33:4.2)
 let thirst=water||k===3?(!hasLake()?3:0):w.env.ground<8&&!hasLake()?1.4:0
 let quality=water?waterStress():0
 let worst=Math.max(thermal,dry,air,thirst,quality)
 return {risk:worst+.12*(thermal+dry+air+thirst+quality-worst),k,reason:!worst?'适宜':worst===quality?'水质':worst===thirst?'缺水':worst===air?'缺氧':worst===dry?'湿度':'温度'}
}
const rootWater=[[22,95],[31,95],null,[20,85],[4,32]]
const plantType=p=>p.flora??p.k
function plantStress(k,p,local){
 let [,lo,hi,l,h]=tolerances[k+7],e=w.env
 if(k===2||k===7)return hasLake()?Math.max(waterStress(),inRange(e.waterTemp,lo,hi)/10,(lightNeeds[k]-effectiveLight()*(1-gardenShade()))/4):3
 const a=local??(p?micro(p):{temp:e.temp,rh:humidity(),soil:e.ground,light:effectiveLight()})
 const genes=p?.genes,cold=genes?(genes[2]-1)*14:0,dry=genes?(genes[3]-1)*24:0
 const [low,high]=rootWater[k]
 return Math.max(inRange(a.temp,lo-cold,hi-cold)/16,inRange(a.rh,l-dry,h-dry*.42)/34,inRange(a.soil,low-dry,high-dry*.35)/17,(lightNeeds[k]-(isCanopy(p||{k})&&(p?.b??2)>1.2?effectiveLight():a.light))/4)
}
function harmOrganism(a,dt){
 const fit=habitatFit(a)
 a.risk=fit.risk;a.limiting=fit.reason
 if(!enabledLife(64)){a.strain=Math.max(0,(a.strain||0)-dt*.42);return}
 a.strain=clamp((a.strain||0)+dt*(fit.risk>.62?(detailedNeeds()?1:.76)*(fit.risk-.62)**1.35:-.42),0,2)
 if(a.strain>=1){depositDetritus(a.e,kind(a)===2);a.e=0}
}
function shadePercent(){return w.ctrl.shadeOn?clamp(+w.ctrl.shade||0,0,80):0}
function effectiveLight(){return lightHours()*(1-shadePercent()/100)}
function lightHours(){return w.ctrl.lightOn?w.ctrl.light:w.ctrl.seasons?annual20([12,15,11,8]):12}
function sunlight(day){
 let h=lightHours(),delta=Math.abs(day%1-.5)
 return delta<h/48?Math.cos(delta*24*Math.PI/h)*(1-shadePercent()/100):0
}
// Periodic drift is shared by experimental and control chambers.
function deviceDrift(){return w.equipment?.feedback?.12:1}
// Interpolate between seasonal midpoints. The time constant also applies to weather fronts.
function annual20(values){
 const u=((w.ctrl.phase??w.day)+21)%24/6,i=Math.floor(u),f=u-i
 return values[i]+(values[(i+1)%4]-values[i])*f*f*(3-2*f)
}
function inertia20(){
 return 1+.15*(w.succ?.buffer20||0)+.48*Math.max(0,Math.sqrt(scaleWorld())-1)+.26*(w.succ?.hydrology?.shade||0)+.18*Math.min(1,w.env.lake/120)
}
function airTarget(target,ideal=false){
 let c=w.ctrl
 if(!c.heatOn)return target
 let event=eventType()
 return (ideal?0:deviceDrift()*(w.equipment.climate?.3:1)*1.6*Math.sin(w.day*4.7))+c.temp+c.swing*.5*Math.sin(2*Math.PI*(w.day-.32))+(c.seasons?annual20([0,7,-3,-13]):0)+(event==='寒潮'?-9:event==='热浪'?9:event==='季风'?-3:0)
}
// Only active interventions fade. The prescribed energy and wind cycle continue.
function supportPower(day=w.day){
 const p=w.review?.support
 const fraction=clamp((w.openPower??100)/100,0,1)
 if(!w.closed||!p)return fraction
 return (p.initial??1)*(p.mode==='off'?0:p.mode==='keep'?1:clamp(1-(day-p.start)/p.fade,0,1))
}
function ventPower(day=w.day){
 return w.ctrl.ventOn&&(!w.closed||w.review?.support)?clamp(w.ctrl.vent/100,0,1)*supportPower(day):0
}
function effectiveWind(setting=w.ctrl.windOn?w.ctrl.wind:100){
 return Math.min(100,setting)+Math.max(0,setting-100)*supportPower()
}
function regulateWater(move,dt){
 const power=supportPower()
 let e=w.env,c=w.ctrl
 if(c.mistOn&&power){
 let gap=(c.rh+deviceDrift()*3.8*Math.sin(w.day*3.1))*saturation()/100-e.vapor
 if(gap>0)move('lake','vapor',power*Math.min(gap,dt*14/inertia20()))
 else move('vapor','lake',power*Math.min(-gap,dt*14/inertia20()))
 }
 if(c.soilOn&&power){
 let gap=c.soil+deviceDrift()*(w.equipment.water?.5:2.4)*Math.sin(w.day*2.2)-e.ground
 if(gap>0)move('lake','ground',power*Math.min(gap,dt*(w.equipment.water?34:22)/inertia20()))
 else move('ground','lake',power*Math.min(-gap,dt*(w.equipment.water?34:22)/inertia20()))
 }
 e.waterTemp+=dt*(w.garden.thermostat&&hasLake()?.08:1)*1.2/inertia20()*(Math.max(.6,e.temp)-e.waterTemp)
}
function climateTick(dt){
 const bounds=w.succ.tempBounds??={lo:w.env.temp,hi:w.env.temp}
 bounds.lo=Math.min(bounds.lo,w.env.temp);bounds.hi=Math.max(bounds.hi,w.env.temp)
 let c=w.ctrl,e=w.env
 if(w.animals.length||w.pond.length){
 if(!w.dailyClimate||w.dailyClimate.real.n===40)w.dailyClimate={}
 realismSample(w.dailyClimate)
 }else delete w.dailyClimate
 if(c.seasons){const prior=season();c.phase=+(c.phase+dt).toFixed(3);if(season()!==prior)note(seasons[season()].name+'季到来')}
 if(!w.hasPond&&e.lake>=24)w.hasPond=true
 if(w.hasPond&&e.lake<5)w.hasPond=false
 const ease=dt*1.9
 for(let [key,v] of [['t',e.temp],['h',humidity()],['m',e.ground]])c[key]=(c[key]??v)+(v-(c[key]??v))*ease
 let candidate=-2,best=Infinity
 for(let i=0;i<climates.length;i++){
 const row=climates[i],v=[c.t,c.h,c.m]
 if((i===1&&!hasLake())||v.some((x,j)=>inRange(x,...row[j+1])))continue
 const distance=v.reduce((sum,x,j)=>{
 const [lo,hi]=row[j+1]
 return sum+((2*x-lo-hi)/(hi-lo))**2
 },0)
 if(distance<best){candidate=i;best=distance}
 }
 if(candidate===4&&!w.plants.some(p=>isCanopy(p)))candidate=-2
 if(candidate===0&&!w.plants.some(p=>!p.k&&!isAquatic(p)))candidate=-2
 if(!w.plants.length&&w.algae<.5&&candidate!==2&&candidate!==3)candidate=-1
 if(candidate!==c.candidate){c.candidate=candidate;c.hold=0}
 c.hold+=dt
 if(c.hold>=.5&&c.scene!==candidate){
 c.scene=candidate
 note('实测环境转为'+sceneName())
 }
}
function sceneName(){return climates[w.ctrl.scene]?.[0]||(w.ctrl.scene===-1?'裸地':'过渡带')}
function references(){
 const r=climates[w.ctrl.target],e=w.env
 let v=[e.temp,humidity(),e.ground,lightHours()]
 const fit=v.map((x,i)=>clamp(1-inRange(x,...r[i+1])/[10,23,24,4][i],0,1))
 const animals=creatures(),types=[]
 for(const a of w.web.patches)types.push(clamp(1-a.risk,0,1))
 for(const a of animals)types.push(clamp(1-(a.risk??habitatFit(a).risk)*.8,0,1))
 for(const p of w.plants)types.push(clamp(1-(p.risk??plantStress(plantType(p),p)),0,1))
 if(w.algae>.5)types.push(clamp(1-plantStress(2),0,1))
 let habitat=types.length?types.reduce((a,b)=>a+b,0)/types.length:0
 return {fit:(fit.reduce((a,b)=>a+b,0)+(w.ctrl.scene===w.ctrl.target?1:0))/5,habitat}
}
function realismSample(m){
 if(m.real&&m.real.target!==w.ctrl.target)m.real=null
 const e=w.env
 if(!m.real)m.real={target:w.ctrl.target,seasonal:w.ctrl.seasons,n:0,fit:0,life:0,ranges:[],lo:e.temp,hi:e.temp,relative:0,matched:0,soil:0,light:0}
 let z=m.real,q=references()
 z.matched=(z.matched||0)+Number(w.ctrl.scene===w.ctrl.target)
 z.soil=(z.soil||0)+e.ground;z.light=(z.light||0)+lightHours()
 z.n++;z.fit+=q.fit;z.life+=q.habitat;z.relative+=humidity()
 if(z.n%40===1)z.lo=z.hi=e.temp
 z.lo=Math.min(z.lo,e.temp);z.hi=Math.max(z.hi,e.temp)
 if(z.n%40===0){z.ranges.push(z.hi-z.lo);if(z.ranges.length>90)z.ranges.shift()}
}
function realismResult(m){
 const z=m?.real
 if(z?.values)return z
 if(!z?.n)return null
 const r=climates[z.target]
 const rhythm=z.ranges.length?z.ranges.reduce((n,x)=>n+clamp(1-inRange(x,...r[5])/7,0,1),0)/z.ranges.length:0
 const values=[Math.round(14*z.fit/z.n),Math.round(6*z.life/z.n),Math.round(5*rhythm)]
 return {points:values.reduce((a,b)=>a+b,0),values,target:r[0],match:Math.round(100*z.matched/z.n),soil:Math.round(z.soil/z.n),light:+(z.light/z.n).toFixed(1),rh:Math.round(z.relative/z.n),seasonal:z.seasonal}
}
function withRealism(parts,m){
 const real=realismResult(m)
 if(real)parts=[Math.round(parts[0]*26/35),Math.round(parts[1]*19/25),Math.round(parts[2]*15/20),Math.round(parts[3]*15/20),real.points]
 const score=parts.reduce((a,b)=>a+b,0)
 return {score,grade:gradeFor(score),real,parts}
}
function realismText(r){
 return r?.real?'目标 '+r.real.target+' · 四季'+(r.real.seasonal?'开启':'关闭')+' · 平均湿度 '+r.real.rh+'% · 平均土水 '+r.real.soil+' · 日照 '+r.real.light+' h · 场景吻合 '+r.real.match+'% · 环境指标 '+Math.round(100*r.real.points/25)+'%（气候 '+Math.round(r.real.values[0]/14*100)+'%，物种适配 '+Math.round(r.real.values[1]/6*100)+'%，昼夜温差 '+Math.round(r.real.values[2]/5*100)+'%）':''
}
