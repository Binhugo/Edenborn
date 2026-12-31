// The control has independent ecological state and the same lab upgrades.
const disciplines=['植物生态','水域生态','昆虫生态','土壤生态','动物生态']
const designs=[
 // discipline, question, permitted focal species, covariate, A, B, supporting taxa
 [0,'光周期与萌发',['p0','p10','p11','p6','p1'],'light',13,7,['p0','p10']],
 [0,'林下保水',['p5','p1','p6','p9'],'soil',65,35,['p1','p5']],
 [0,'干地定殖',['p4','p8'],'soil',16,32,['p4','p8']],
 [1,'水温与藻食者',['t5','t6','t7','a2'],'waterSet',21,14,['p7','algae']],
 [1,'水体换气',['p7','t5','a2','a3'],'wind',100,20,['algae','p7']],
 [2,'访花与结籽',['t0','t10','p10','p11'],'light',14,9,['p10','p11','t0']],
 [2,'植食与捕食',['t1','t2','t9'],'temp',22,16,['p11','t1','t2']],
 [3,'碎屑分解',['t3','t4'],'soil',58,28,['p0','p6','t4']],
 [3,'岸边湿度',['p12','t8'],'rh',80,52,['p12','t9']],
 [4,'草食与资源竞争',['a0','a4'],'soil',52,29,['p0','p11','a0']],
 [4,'捕食者与猎物',['a1','a0'],'temp',19,12,['p0','a0','a1']],
 [0,'遮光强度与植物生长',['p0','p5','p6','p10'],'shade',25,55,['p0','p6']],
 [1,'浅水捕食与庇护',['t11','t5'],'waterSet',20,14,['t5','algae','p7','t11']],
 [1,'落叶分解与溶氧',['t12','t13'],'wind',100,40,['t13','t12','p7']]
]
const variables={shade:['遮光率','%',0,80,'shadeOn'],temp:['气温','°C',-10,42,'heatOn'],light:['日照','h',3,20,'lightOn'],soil:['土水','',5,96,'soilOn'],rh:['湿度','%',10,98,'mistOn'],wind:['换气','%',0,100,'windOn'],waterSet:['水温','°C',2,38,'thermostat']}
const levels=['入门报告','专题论文','进阶研究','综合课题']
const oddsByRank=[[75,22,3,0],[49,34,15,2],[24,36,30,10],[10,24,42,24],[4,16,38,42]]
const subjectDays=[8,12,20,30]
const experimentMetrics={sprouts:'累计萌发数',seeds:'累计传播种子',visits:'累计访花次数',decay:'累计碎屑摄入',links:'累计摄食联系'}
const outcomeKeys=['sprouts','soil','plant','do2','do2','visits','links','decay','rh','plant','rich','plant']
const metricNames={...experimentMetrics,power:'辅助功率 %',load:'辅助负荷 %',focus:'目标生物量',rich:'物种数',plant:'植被与藻量',temp:'气温 °C',rh:'空气湿度 %',soil:'土壤水分',oxygen:'空气氧气 %',waterSet:'水温 °C',shade:'遮光率 %',effective:'等效光照 h',light:'日照时长 h',wind:'换气 %',lake:'湖水',do2:'溶氧 %',waste:'有机碎屑',cover:'树冠覆盖 %'}
function prepareRelease(g){
 g.study??={deck:[],atRank:-1,pins:['p0','p1','a0'],series:[],active:null}
 g.lab.badges??=[]
 g.lab.seen??=[]
}
function quantity(id){
 const k=+id.slice(1)
 if(id==='algae')return w.algae
 if(id[0]==='p')return w.plants.reduce((n,p)=>n+(plantType(p)===k?p.b:0),0)
 if(id[0]==='t')return webMass(k)
 return creatures().reduce((n,a)=>n+(rootType(a)===k?a.e:0),0)
}
function subjectName(id){
 if(id==='algae')return '水藻'
 const k=+id.slice(1)
 return id[0]==='p'?tolerances[7+k][0]:id[0]==='t'?taxa[k][0]:tolerances[k][0]
}
function needWater(id){return ['a2','a3','t8','p7','algae'].includes(id)||id[0]==='t'&&aquaticTaxon(+id.slice(1))}
function makeQuestion(i,tier,focus){
 const [field,name,choices,key,a,b,links]=designs[i]
 const available=choices.filter(v=>v!=='a3'&&v!=='a4'||has(v==='a3'?'duck':'deer'))
 focus??=available[Math.floor(R()*available.length)]
 const required=[focus,...links.filter(x=>x!==focus)]
 const water=required.some(needWater)
 if(water&&!required.includes('algae')&&focus!=='p7')required.splice(1,0,'algae')
 const refs=required.filter(x=>x!==focus)
 const deps={a0:'p0',a1:'a0',a2:'algae',a3:'algae',a4:'p0',t0:'p10',t1:'p11',t2:'t1',t3:'p0',t4:'p0',t5:'algae',t6:'algae',t7:'algae',t8:'t9',t9:'p0',t10:'p10',t11:'t5',t12:'t13',t13:'t12'}
 if(deps[focus])refs.unshift(deps[focus])
 if(focus==='a1')refs.unshift('p0')
 if(focus==='t2')refs.unshift('p11')
 if(i===5&&focus.startsWith('p'))refs.unshift('t0')
 if(focus==='t1')refs.splice(1,0,'t2')
 if(focus==='t9')refs.unshift('p11','t8')
 if(focus==='t8')refs.unshift('p11','t9')
 if(focus==='t5'&&i===12)refs.unshift('t11')
 if(focus==='t10')refs.unshift('p10','t1')
 const core=[...new Set(refs)].filter(x=>x!==focus)
 const targets=[...new Set([focus,...core.slice(0,Math.min(core.length,Math.max(tier,i===12||i===10||i===6||focus==='t8'||focus==='t10'?2:deps[focus]||i===5?1:0)))])]
 return {i,tier,focus,key,a,b,field,targets,water,days:subjectDays[tier],pair:tier>=1,name:subjectName(focus)+' · '+name}
}
function dealQuestions(force=false){
 const s=w.study,r=rank()
 if(!force&&s.deck.length&&s.atRank===r)return
 const bag=designs.map((_,i)=>i)
 s.deck=[];s.atRank=r
 for(let j=0;j<[3,4,5,6,7][r];j++){
 let roll=R()*100,tier=0
 while(tier<3&&(roll-=oddsByRank[r][tier])>=0)tier++
 const i=bag.splice(Math.floor(R()*bag.length),1)[0]
 s.deck.push(makeQuestion(i,tier))
 }
 save('auto')
}
function setVariable(g,key,value){
 const dest=key==='waterSet'?g.garden:g.ctrl
 dest[variables[key][4]]=true;dest[key]=value
}
function measureVariable(key){
 return ({shade:shadePercent(),temp:w.env.temp,soil:w.env.ground,rh:humidity(),waterSet:w.env.waterTemp,light:lightHours(),wind:effectiveWind()})[key]
}
function studySettings(q){
 if(q.branchTag)return {...w.ctrl,seasons:false,heatOn:true,lightOn:true,soilOn:true,mistOn:true,...(q.key==='temp'?{temp:q.a}:{})}
 const dry=q.i===2
 const settings={shadeOn:false,seasons:false,target:dry?3:q.focus==='p9'?4:q.i===8?1:0,heatOn:true,lightOn:true,soilOn:true,mistOn:true,temp:dry?29:q.focus==='p9'?25:20,swing:dry?12:7,light:q.focus==='p9'?12:13,soil:dry?16:q.i===8?75:q.i===1?61:52,rh:dry?27:q.focus==='p9'?84:q.i===8?80:q.i===1?72:63}
 if(q.key!=='waterSet'){settings[variables[q.key][4]]=true;settings[q.key]=q.a}
 return settings
}
function configureStudy(q){
 Object.assign(w.ctrl,studySettings(q))
 setVariable(w,q.key,q.a)
 note('设置研究条件 · '+q.name)
}
function focusValue(id){
 return id==='t7'?quantity('t7')+quantity('t8'):quantity(id)
}
function researchTasks(q){
 const s=w.study,dt=s.run,started=w.closed||w.report
 const v=variables[q.key],dest=q.key==='waterSet'?w.garden:w.ctrl
 const items=[
 [!!hasLake(),'注水建立水源','water'],
 [w.ctrl.heatOn&&w.ctrl.soilOn&&w.ctrl.mistOn&&w.ctrl.lightOn&&dest[v[4]]&&dest[q.key]===q.a&&!w.ctrl.seasons,'固定四季，'+v[0]+'设为 '+q.a+v[1],'apply'],
 [Math.abs(w.env.ground-w.ctrl.soil)<7&&Math.abs(humidity()-w.ctrl.rh)<10&&Math.abs(measureVariable(q.key)-q.a)<=({temp:5,soil:6,rh:7,waterSet:3}[q.key]??.01),'等待土水 '+Math.round(w.env.ground)+' / '+w.ctrl.soil+'、湿度 '+Math.round(humidity())+' / '+w.ctrl.rh+'% 及研究变量稳定','wait']]
 if(!q.water)items.shift()
 if(q.branchTag)items.unshift([branchMass(q)>.01,'在本球保留指定新分支（可从仓库转入）','warehouse'])
 const ids=q.targets.slice().sort((a,b)=>priority(a)-priority(b))
 if(!q.branchTag)for(const id of ids)items.push([quantity(id)>.035,'建立'+subjectName(id)+'种群',id])
 if(q.tier>=2)items.push([bioMetrics().rich>=q.tier+2,'物种达到 '+(q.tier+2)+' 种','atlas'])
 if(q.tier===3){
 items.push([oxygen()>=17&&(!q.water||wetOxygen()>=60),'空气氧气 ≥ 17%'+(q.water?'，溶氧 ≥ 60%':''),'health'])
 items.push([!alerts().some(a=>a.risk===2),'消除所有危机','health'])
 }
 if(q.pair)items.push([q.a!==q.b&&q.confirmed,'确认仅改变'+v[0]+'的对照组','pair'])
 if(started&&dt?.ready)for(const task of items)task[0]=true
 items.push([!!w.report,q.branchTag?'复核 20 天 · 分支已记录 '+(started?w.review?.verification?.['tag'+q.branchTag]||0:0)+' 天（至少 12 天）':'封闭存活 '+q.days+' 天'+(q.tier>=2?'，维持配套种群':''),'seal'])
 return items
}
function priority(id){return id[0]==='p'||id==='algae'?0:['t2','a1','t8','t11'].includes(id)?2:1}
function studyProblem(){
 const s=w.study,q=s.active
 if(!q)return ''
 if(!w.closed)return researchTasks(q).slice(0,-1).find(x=>!x[0])?.[1]||''
 if(q.branchTag){
 const seen=w.review.verification?.['tag'+q.branchTag]||0
 if(seen+q.days-Math.floor(w.streak)<verificationDays(q))return '新分支有效观测不足六成'
 return ''
 }
 if(focusValue(q.focus)<.01)return subjectName(q.focus)+'种群消失'
 if(q.tier>=2&&q.targets.some(id=>focusValue(id)<.01))return '配套种群消失'
 if(q.tier===3&&s.run?.controlDanger>=80)return '对照组危机持续两天'
 if(q.tier===3&&s.run?.danger>=80)return '危机持续两天'
 return ''
}
function measureStudy(q,experiment=false){
 const row={power:100*supportPower(),load:100*supportLoad(),effective:effectiveLight(),focus:q?.branchTag?branchMass(q):q?focusValue(q.focus):0,rich:bioMetrics().rich,plant:community().total,oxygen:oxygen(),lake:w.env.lake,do2:hasLake()?wetOxygen():0,waste:w.waste,cover:community().cover}
 for(const key of Object.keys(variables))row[key]=measureVariable(key)
 if(experiment){
 const net=networkSummary(),base=w.review.counters
 Object.assign(row,{sprouts:w.succ.sprouts-base[0],seeds:w.succ.dispersed-base[1],visits:net.visits,decay:+net.decay,links:net.links})
 }
 for(const k of Object.keys(row))row[k]=+row[k].toFixed(3)
 return row
}
function startProject(){
 for(const a of creatures())intentions.delete(a)
 const s=w.study,q=s.active
 w.review.counters=[w.succ.sprouts,w.succ.dispersed]
 s.run={ready:true,a:[measureStudy(q,true)],b:[],danger:0,steps:0}
 if(!q.pair)return
 const {study,lab,papers,trial193,failed193,...state}=w
 const twin=JSON.parse(JSON.stringify({...state,lab:{...lab,hold:undefined},papers:[],closed:true,review:{audit:w.review.audit,support:w.review.support,network:{},counters:w.review.counters},study:{control:true,series:[]},running:false,mode:3}))
 invalidateGarden();twin.name='对照组';setVariable(twin,q.key,q.b)
 twin.randomState=w.randomState=Math.floor(R()*4294967295)
 s.twin=twin
 withControl(twin,()=>s.run.b.push(measureStudy(q,true)))
}
function withControl(twin,fn){
 const current=w,cache=habitats
 try{
 w=twin;habitats=habitatCache.get(twin)
 if(!habitats){buildHabitats();habitatCache.set(twin,habitats)}
 return fn()
 }finally{w=current;habitats=cache}
}
function stepProject(){
 const s=w.study,q=s.active,d=s.run
 d.steps++
 const sample=d.steps%40===0
 if(s.twin){s.twin.lab=w.lab;withControl(s.twin,()=>{
 step()
 if(q.tier===3&&d.steps%10===0)d.controlDanger=alerts().some(x=>x.risk===2)?(d.controlDanger||0)+10:0
 if(sample)d.b.push(measureStudy(q,true))
 })}
 if(sample)d.a.push(measureStudy(q,true))
 if(q.tier===3&&d.steps%10===0)d.danger=alerts().some(x=>x.risk===2)?d.danger+10:0
}
function closeProject(){
 delete w.study.twin
}
function projectRating(){
 const {active:q,run:d}=w.study
 const a=d.a,b=d.b,real=realismResult(w.review)
 const alive=a.filter(r=>r.focus>0).length/a.length
 const fit=a.slice(1).filter(r=>Math.abs(r[q.key]-q.a)<=({temp:5,soil:6,rh:7,waterSet:3}[q.key]??.01)).length/q.days
 const diversity=a.reduce((v,r)=>v+r.rich,0)/a.length
 const parts=[Math.round(26*alive),Math.min(19,Math.round(diversity*4)),Math.round(15*fit),[5,9,12,15][q.tier],real.points]
 const score=parts.reduce((v,n)=>v+n,0)
 closeProject()
 return {parts,score,grade:gradeFor(score),real,field:[0,1,2,0,2][q.field],project:{...q,aRows:a,bRows:b}}
}
function dailySeries(){
 const s=w.study
 if(!s||!s.pins)return
 const r=measureStudy(s.active)
 r.day=Math.floor(w.day)
 s.series.push(r)
 if(s.series.length>120)s.series.shift()
 for(const id of allIds())if(!w.lab.seen.includes(id)&&quantity(id)>.01)w.lab.seen.push(id)
}
function allIds(){
 return [...palettePlants.map(row=>'p'+row[0]),'algae',...taxa.map((_,i)=>'t'+i),...Array.from({length:7},(_,i)=>'a'+i)]
}

// Once an endpoint has been missed, a healthy community may still be observed.
// This never re-qualifies that experiment or resets an experimental clock.
function viable25(){
 if(!(oxygen()>=16)||w.env.co2<=0)return false
 if(hasLake()&&wetOxygen()<45)return false
 return (hasLake()&&w.algae>.5)||w.plants.some(p=>p.b>.08)
}
function pauseStudy25(reason,dt){
 const q=w.study.active
 if(!q||w.streak+dt>=duration()||w.study.run?.danger>=80||w.study.run?.controlDanger>=80||!viable25())return false
 if(q.tier>=2&&!q.branchTag&&reason==='配套种群消失'){
  const lost=q.targets.filter(id=>focusValue(id)<.01)
  if(lost.length)reason='配套种群消失 · '+lost.map(subjectName).join('、')
 }
 const tick=Math.round((w.streak+dt)*40)
 w.streak=tick/40
 w.wait25={phase:'choose',tick,reason}
 w.study.failure=reason
 const t=w.trial193
 if(t?.live){
  t.missed25={tick,reason}
  t.status='课题未达标 · 待决定'
  const missing=q.targets.find(id=>focusValue(id)<.01)
  const col=missing&&typeof curve25==='function'?curve25(missing):18
  t.groups[0].events.push([tick,'missed25',reason,col])
 }
 note('课题未达标 · '+reason+'，观察暂停')
 return true
}
function endStudy25(status){
 const {reason}=w.wait25
 if(w.trial193?.live)finish193(status,reason)
 w.study.failure=reason
 closeProject()
 delete w.wait25;delete w.study.run
 w.closed=false;w.streak=0;w.win=false
 note(status+' · 本次课题未达标，记录保留')
 return 'observed'
}
function decideStudy25(keep){
 if(w.wait25?.phase!=='choose'||!w.closed)return
 if(!keep)return endStudy25('已重新开放')
 w.wait25.phase='observe'
 if(w.trial193?.live)w.trial193.status='继续观察'
 note('继续观察至第 '+duration()+' 天 · 无论文奖励')
 return 'observe'
}
