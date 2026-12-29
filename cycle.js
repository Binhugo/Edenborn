// Units are normalized to one carbon and one nutrient unit per biomass unit.
// C = CO2 + organisms + litter. N = available minerals + ammonium + organisms + litter.
// Oxygen is transferred between water and air. Photosynthesis and oxidation are inverse exchanges.
function initCycle(){
 w.env={air:425,co2:145,dissolved:23,ammonium:8,lake:116,ground:57,vapor:14,cloud:8,snow:0,
 temp:[18,26,15,2][season()],rainfall:0,sun:.5,storm:false,flux:{},days:[]}
 w.env.initial=ledger()
}
function ledger(){
 const e=w.env
 let matter=(e.silt||0)+(e.humus||0)+(w.succ?.bank.reduce((n,p)=>n+p.b,0)||0)+w.algae+w.waste+(w.web?.patches.reduce((n,p)=>n+p.b,0)||0)
 for(const p of w.plants)matter+=p.b
 for(const a of [...w.animals,...w.pond])matter+=a.e
 return [matter+e.co2+(e.exhaust||0),matter+w.soil+e.ammonium+(e.lakeN||0),e.lake+e.ground+e.vapor+e.cloud+e.snow,e.air+e.dissolved+e.co2]
}
function humidity(){return clamp(100*w.env.vapor/saturation(),0,100)}
function saturation(){return 15+Math.max(-5,w.env.temp)*.49}
function aquaticCapacity(){return Math.max(6,Math.min(w.waterArea*3.6*area(),w.env.lake*.32))*(1.13-(w.env.waterTemp??w.env.temp)*.009)}
function oxygen(){return 100*w.env.air/(w.env.air+w.env.co2+1500)}
function wetOxygen(){return 100*w.env.dissolved/aquaticCapacity()}
function fixCarbon(request,aquatic=false){
 const e=w.env,amount=Math.max(0,Math.min(request,w.soil,e.co2))
 w.soil-=amount;e.co2-=amount;e[aquatic?'dissolved':'air']+=amount
 e.flux.photo+=amount
 return amount
}
function respire(amount,aquatic=false){
 const e=w.env,source=aquatic?'dissolved':'air'
 const use=Math.min(e[source],amount)
 e[source]-=use;e.co2+=use;const wetN=aquatic&&hasLake()?use*0.85:0;e.lakeN=(e.lakeN??0)+wetN;e.ammonium+=use-wetN;e.flux.breath+=use
 return use
}
// One nutrient unit and one carbon unit per unit of sediment organic matter.
// Dissolved nutrients contain no carbon. Migrate old pools by transfer, never addition.
function lakeSize(){return Math.max(12,Math.min(w.waterArea*8*area(),w.env.lake*.84))}
function lakeState(){
 const e=w.env
 if(!hasLake())return '无水面'
 if(e.bloom>.55)return '藻华'
 if(e.collapse>.22)return '藻华衰退'
 if(e.bloom>.15||w.algae>lakeSize()*1.18)return '藻类增殖'
 return '平稳'
}
function depositDetritus(n,water){
 if(water&&hasLake())w.env.silt=(w.env.silt||0)+n
 else w.waste+=n
}
function pondCycle(dt){
 const e=w.env,f=e.flux
 if(!hasLake()){
  w.soil+=e.lakeN||0;w.waste+=e.silt||0
  e.lakeN=e.silt=e.bloom=e.collapse=0
  return
 }
 const size=lakeSize(),warm=clamp((e.waterTemp-6)/19,.1,1.4)
 const first=e.lakeN==null
 e.silt??=0;e.lakeN??=0
 const litter=Math.min(w.waste,w.waste*(first?.18:dt*(.018+.007*f.runoff)))
 w.waste-=litter;e.silt+=litter
 const runoffN=Math.min(w.soil,w.soil*(first?.085:dt*(.013+.004*f.runoff)))
 w.soil-=runoffN;e.lakeN+=runoffN
 const decay=respire(e.silt*dt*.094*warm*clamp(wetOxygen()/45,0,1),true)
 e.silt-=decay;e.ammonium-=decay*.15;e.lakeN+=decay*.15;f.decay+=decay

 const returnN=e.lakeN*dt*0.055
 e.lakeN-=returnN;w.soil+=returnN
 f.runoffN=runoffN;f.benthic=decay
 const density=w.algae/size,prior=e.bloom||0
 const target=clamp((density-.93)*1.8,0,1)
 e.bloom=prior+(target-prior)*dt*(target>prior?1.65:.75)
 e.collapse=clamp((e.collapse||0)*(1-dt*.52)+Math.max(0,prior-e.bloom)*1.8,0,1)
}
function metabolism(a,base){
 let water=a.wild&&a.k===0
 const opt=(a.wild?[20,17,14][a.k]:a.k?15:19)-18*(a.dna[3]-1)
 harmOrganism(a,.025)
 if(!a.e)return
 const temp=water?w.env.waterTemp:localTemp(a)
 let stress=Math.max(0,Math.abs(temp-opt)-10)*.036*(temp<opt?1-adaptation("fur"):1)
 stress+=water?Math.max(0,.55-wetOxygen()/100)*2:Math.max(0,17-oxygen())*.12
 stress+=a.risk*.68
 // Protect the last reserve without creating energy or adding fictitious food.
 const spendable=!enabledLife(16)?Math.max(0,a.e-lifeRules[kind(a)].food*.36):a.e
 const cost=Math.min(spendable,base*fitnessCost(a)*(1+stress))
 a.e-=cost;depositDetritus(cost-respire(cost*.68,water),water)
}
function atmosphere(dt){
 const e=w.env
 e.flux={photo:0,breath:0,evap:0,runoff:0,trans:0,decay:0,nitro:0}
 const f=e.flux
 e.sun=sunlight(w.day)
 let target=(w.ctrl.seasons?annual20([18,26,15,3]):18)+(e.sun-.5)*9+clamp((e.co2-145)*.022,-3,4)-e.cloud*.035
 const event=eventType()
 target+=biome().heat+(event==='寒潮'?-9:event==='热浪'?9:event==='季风'?-3:0)
 target=airTarget(target)
 if(has('insulate')&&!w.ctrl.heatOn)target=.84*target+3
 const buffer=inertia20()
 const slope=clamp((target-e.temp)*(w.ctrl.heatOn?(w.equipment.climate?11:9):5),-29,29)
 e.temp+=dt*slope/buffer
 function move(a,b,n){
 let v=clamp(n,0,e[a]);e[a]-=v;e[b]+=v;return v
 }
 // Equal gas volumes in and out. Track carbon leaving through the external port.
 f.vent=0
 if(ventPower()>0&&oxygen()<19){
 const deficit=.19*(e.air+e.co2+1500)-e.air
 f.vent=Math.min(e.co2,deficit*dt*.85*ventPower())
 e.co2-=f.vent;e.air+=f.vent;e.exhaust=(e.exhaust||0)+f.vent
 }
 const h=w.succ?.hydrology||{shade:0,bank:0,retention:1,runoff:1,open:1,decay:1}
 const warm=clamp((e.temp+7)/29,.13,1.55)
 f.evap=move('lake','vapor',dt*(1-.28*h.shade-.12*h.bank)*(1+.08*supportPower()*livingFalls().length)*warm*(.8+e.sun*1.8)*Math.sqrt(w.waterArea)*clamp(e.lake/75,0,1))
 f.trans=move('ground','vapor',dt*warm*(1+e.sun*3.4)*Math.min(1.6,w.plants.reduce((n,p)=>n+Number(!isAquatic(p)),0)/145)*(has('mulch')?.78:1)*(1-adaptation('roots'))*Math.min(1,e.ground/40))
 move('vapor','cloud',dt*5*Math.max(0,e.vapor-saturation()*.79))
 if(e.cloud>=12)e.storm=true
 if(e.cloud<1.2)e.storm=false
 let rain=0
 if(e.storm)rain=move('cloud',e.temp<0?'snow':'ground',dt*10/buffer)
 if(event==='季风')rain+=move('lake','ground',dt*5)
 if(w.rain>w.day)rain+=move('lake','ground',dt*9)
 e.rainfall=rain/dt
 move('snow','ground',dt*Math.min(12,Math.max(0,e.temp)*1.3)/buffer)
 f.runoff=move('ground','lake',dt*h.runoff*(Math.max(0,e.ground-65)*.68+e.ground*.026*clamp(1-media[w.garden.layers[3]][2]/26,.3,2)))
 const power=supportPower()
 const passive=w.ctrl.soilOn?1-power:1
 if(passive)move('lake','ground',dt*passive*Math.max(0,40*h.retention+9*h.bank-e.ground)*(.18+.12*h.bank))
 regulateWater(move,dt)
 let mix=((hasLake()?aquaticCapacity():0)-e.dissolved)*dt*(1.1*h.open*(.12+.88*effectiveWind()/100)+(has('aerate')?1.7*power:0))*(1+adaptation('reef')+.32*power*livingFalls().length)
 f.lakeToAir=mix>0?-move('air','dissolved',mix):move('dissolved','air',-mix)
 const moisture=clamp(e.ground/46,.1,1)
 const rate=.49*h.decay*(has('compost')?1.3:1)*(.72+.28*warm)*moisture
 // Substrate saturation limits fast decomposition. Stabilized litter returns slowly.
 const activity=rate*clamp(oxygen()/17,.12,1)
 const processed=w.waste*dt*activity*(.07+.51/(1+w.waste/(45*Math.sqrt(area()))))
 const buried=processed*.25*clamp(1-(e.humus||0)/(190*Math.sqrt(area())),0,1)
 const oxidized=respire(processed-buried)
 w.waste-=oxidized+buried
 e.humus=(e.humus||0)+buried
 const slow=respire(e.humus*dt*activity*.047)
 e.humus-=slow
 f.decay=oxidized+slow
 pondCycle(dt)
 f.nitro=e.ammonium*dt*(has('mineral')?2.5:1.4)*moisture*clamp(oxygen()/16,0,1)
 e.ammonium-=f.nitro;w.soil+=f.nitro
 for(let p of w.plants)p.b-=respire(Math.min(availablePlant(p),p.b*dt*.007),isAquatic(p))
 w.algae-=respire(Math.min(availableAlgae(),w.algae*dt*(.012+.045*(e.bloom||0)*(1-e.sun))),true)
 return (e.sun*1.11)*(w.ctrl.seasons?annual20(seasons.map(q=>q.growth)):1)*clamp(e.co2/60,.08,1)*(has('photo')?1.15:1)
}
function environmentalHealth(){
 const e=w.env
 if(w.mode>=3){
 const r=climates[w.ctrl.target]
 return (clamp((oxygen()-12)/6,0,1)+(hasLake()?clamp(wetOxygen()/65,0,1):1)+clamp(1-inRange(e.ground,...r[3])/35,0,1)+clamp(1-inRange(e.temp,...r[1])/20,0,1))/4
 }
 return (clamp((oxygen()-12)/6,0,1)+clamp(wetOxygen()/65,0,1)+clamp(e.ground/46,0,1)+clamp(1-Math.abs(e.temp-18)/48,0,1))/4
}
function endCycle(dt){
 const e=w.env
 if(!e.total)e.total={}
 for(let [k,v] of Object.entries(e.flux))e.total[k]=(e.total[k]||0)+v
 if(hasLake())e.total.lowWater=Math.min(e.total.lowWater??Infinity,wetOxygen())
 e.total.minO2=Math.min(e.total.minO2??100,oxygen())
 e.total.ventTime=(e.total.ventTime||0)+(ventPower()>0?dt:0)
 e.total.rain=(e.total.rain||0)+e.rainfall*dt
 e.total.time=(e.total.time||0)+dt
 if(Number.isInteger(w.day)){
 e.days.push({...e.total,day:w.day,temp:e.temp,oxygen:oxygen(),humidity:humidity(),moist:e.ground,co2:e.co2})
 if(e.days.length>48)e.days.shift()
 e.total={}
 }
 if(!w.closed)e.initial=ledger()
}
