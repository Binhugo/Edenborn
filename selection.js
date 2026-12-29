// Daily evidence, not calendar-only branching. Phenotypic differences are in percentage points.
// Same 24-day seasonal clock, longer evidence windows, stagger notifications per sphere.
const evolutionPace={animal:36,family:24,stable:6,interval:6}
function discoveryWait(){
 return Math.max(0,(w.lastBranchDay??-Infinity)+evolutionPace.interval-Math.floor(w.day))
}
function gradeSpecies(d){return d>=18?'卓越':d>=14?'显著':d>=10?'中度':'初阶'}
function ecologicalSelection(s,group,byZone){
 let now=Math.floor(w.day),e=w.evo
 let zones=[...byZone].filter(x=>x[1].length>=2).sort((a,b)=>b[1].length-a[1].length)
 let divided=zones.length>=2
 const config=[
 [3,1,'低温','耐寒',12],[3,-1,'高温','耐热',10],[1,1,'捕食','速度',12],[4,-1,'食物不足','低食量',10],[0,-1,'低溶氧','小体型',10]]
 let old=e.tracking[s.id]
 if(!old?.pressure)old=e.tracking[s.id]={days:0,pressure:config.map(()=>0),baseline:stats(),since:now,stable:0,counts:[],distance:0,depth:0}
 old.days++
 const z=w.dailyClimate?.real
 if(z){
 if(!old.real||old.real.target!==z.target)old.real={...z,ranges:z.ranges.slice()}
 else{
 for(let key of ['n','fit','life','relative','matched','soil','light'])old.real[key]+=z[key]
 old.real.ranges=old.real.ranges.concat(z.ranges).slice(-90)
 }
 }
 let fish=s.root===2,local=group.map(localTemp)
 for(let a of group){let c=localTemp(a);a.coldDays=(a.coldDays||0)+(c<10?1:0);a.hotDays=(a.hotDays||0)+(c>25?1:0)}
 let food=fish||s.root===3?w.algae/Math.max(1,w.pond.filter(a=>a.k!==2).length):s.root===1?stats()[1]/Math.max(1,stats()[2]):stats()[0]/Math.max(1,stats()[1]+stats()[5])
 let factors=[Math.min(...local)<10,Math.max(...local)>25,
 (s.root===0&&w.animals.some(a=>a.k))||(fish&&w.pond.some(a=>a.k===1)),
 food<(s.root===1?5:2.5),fish&&wetOxygen()<75]
 factors.forEach((on,j)=>old.pressure[j]=Math.max(0,old.pressure[j]+(on?1:-.17)))
 let best
 for(let i=0;i<config.length;i++){
 if(old.pressure[i]<1)continue
 let [j,sign,reason,trait,min]=config[i]
 const value=a=>sign*(a.dna[j]-s.original[j])
 let localGroup=zones[0]?.[1]||[]
 let groups=divided?zones.slice(0,2).map(x=>x[1]):[localGroup.filter(a=>value(a)>=.07),localGroup.filter(a=>value(a)<.07)]
 for(let idx=0;idx<(divided?2:1);idx++){
 let branch=groups[idx],rest=groups[1-idx]
 if(branch.length<2||rest.length<2)continue
 const current=meanTraits(branch),other=meanTraits(rest)
 let shift=Math.round(100*sign*(current[j]-s.original[j]))
 let separation=Math.round(100*sign*(current[j]-other[j]))
 let gap=divergence(current,s.original),distance=divergence(current,other)
 let depth=Math.max(...branch.map(a=>a.depth))
 let descendants=branch.filter(a=>a.depth>=2&&(a.changes&(1<<j))&&value(a)>.045).length
 let avgTemp=branch.reduce((n,a)=>n+localTemp(a),0)/branch.length
 let route=divided?'地理分化':'同域分化'
 let key=i+'-'+route+'-'+(divided?zones[idx][0]:'')
 let days=Math.round(old.pressure[i]*10)/10
 let exposed=i===0?branch.some(a=>a.coldDays>0):i===1?branch.some(a=>a.hotDays>0):i===2?(fish?w.pond:w.animals).some(b=>b.k===1&&connected(branch[0],b)):true
 let ok=exposed&&days>=4&&shift>=min&&separation>=8&&gap>=7&&distance>=8&&descendants>=2&&depth>=4
 let merit=(ok?1000:0)+(key===old.key?15:0)+Math.min(shift,20)+Math.min(10,days)+descendants+depth
 if(!best||merit>best.merit)best={merit,ok,key,branch,distance,gap,route,reason,trait,shift,depth,descendants,stress:days,counts:[branch.length,rest.length],temp:+avgTemp.toFixed(1),separation,needed:min}
 }
 }
 if(!best){old.stable=0;old.counts=[];return}
 const {branch,merit,ok,...record}=best
 const ids=branch.map(a=>a.id)
 const continuity=ids.some(id=>old.ids?.includes(id))
 const stable=ok?(old.key===record.key&&continuity?old.stable+1:1):0
 Object.assign(old,record,{stable,ids,discoveryRules:recordRules(stable>1?old.discoveryRules:null)})
 if(stable<evolutionPace.stable||old.days<evolutionPace.animal||now-(s.since??0)<24||discoveryWait())return
 w.lastBranchDay=now
 let id=e.nodes.length,original=meanTraits(branch)
 let t={...old,end:stats(),size:branch.length,mode:w.mode,grade:gradeSpecies(old.gap),origin:s.name,habitat:w.name}
 t.real=realismResult(t);delete t.ids;delete t.pressure
 let node={id,root:s.root,parent:s.id,day:now+1,name:t.trait+kinds[s.root]+'·'+(id-4),peak:branch.length,births:0,maxGen:Math.max(...branch.map(a=>a.g)),seen:true,history:[],original,evidence:t,named:false,since:now}
 e.nodes.push(node)
 for(let a of group){a.depth=0;a.variants=0;a.changes=0;a.coldDays=a.hotDays=0;if(branch.includes(a))a.sid=id}
 node.history.push({day:now,n:branch.length,dna:original})
 s.since=now;delete e.tracking[s.id];note('发现新物种 · '+node.name+' · '+t.grade);e.notice=id
}
function evidenceLine(t){
 if(t?.novel)return t.route+' · '+t.grade+'分化 · '+t.days+' 天观测 · 繁衍 '+t.depth+' 代 · '+t.reason+'压力下，'+t.trait+'相对始祖偏移 '+t.shift+' 个百分点，连续满足条件 '+t.stable+' 天。'
 if(!t||t.legacy||!t.route)return '早期隔离记录 · 未采集环境证据'
 return t.route+' · '+t.grade+'分化｜与祖群差异 '+t.gap+'%，同期群体间差异 '+t.distance+'%。'+t.days+' 天观察中，'+t.reason+'压力指数 '+t.stress+'，分支末次采样均温 '+t.temp+' °C，'+t.trait+'方向偏移 '+t.shift+' 个百分点。繁衍 '+t.depth+' 代，'+t.descendants+' 只多代后代携带相关变异，条件连续满足 '+t.stable+' 天。'
}
function startStudy(){
 Object.assign(w.review,{samples:0,lo:Infinity,hi:-Infinity,lowO:Infinity,weather:{},branchCount:w.evo.nodes.filter(s=>s.evidence).length})
}
function sampleStudy(){
 let m=w.review
 if(!m.samples)startStudy()
 m.samples++;m.lo=Math.min(m.lo,w.env.temp);m.hi=Math.max(m.hi,w.env.temp);m.lowO=Math.min(m.lowO,wetOxygen())
 let event=eventType()
 if(event)m.weather[event]=(m.weather[event]||0)+1
}
function studyData(){
 const m=w.review
 return {lo:m.lo.toFixed(1),hi:m.hi.toFixed(1),oxygen:Math.round(m.lowO),weather:Object.keys(m.weather).join('、'),branches:w.evo.nodes.filter(s=>s.evidence).length-m.branchCount}
}
function titles(r){
 const t=r.evidence,home=r.home||w.name||'湖畔'
 if(r.discovery!=null){
 let n='「'+r.species+'」'
 if(!t?.route)return [n+'的早期隔离观察',n+'的发现与谱系记录']
 return [home+'的'+t.route+'：'+n+'的发现',t.reason+'压力下'+n+'的'+t.trait+'变化',n+'与祖群的性状差异达'+t.gap+'%：'+t.depth+'代观察',t.habitat+'中'+t.size+(t.novel?'个群体':'只')+n+'的谱系追踪',t.days+'日观察：从'+t.origin+'到'+n,t.reason+'与'+t.trait+'偏移：'+n+'的'+t.grade+'分化']
 }
 if(r.project){
 const q=r.project,v=variables[q.key]
 if(q.branchTag)return [home+'中'+q.name+'的双组观察',q.name+' · '+v[0]+q.a+' 与 '+q.b+v[1]+' 下的生物量变化',q.name+' · 20 日对照与分支存续记录']
 return [home+'中'+q.name+'的'+r.length+'日观察',v[0]+(q.pair?q.a+'与'+q.b:q.a)+v[1]+'下'+subjectName(q.focus)+'的生物量变化',disciplines[q.field]+'研究：'+subjectName(q.focus)+'的'+designs[q.i][1]]
 }
 if(r.long){
 const d=r.long,site=habitats09[d.last.phase]
 return [home+'的'+r.length+'日演替：从'+habitats09[d.start.phase]+'到'+site,site+'中'+d.sprouts+'株幼苗的定殖记录',home+'的群落更新与'+d.advance+'代谱系追踪',...(d.recoveries.length?[d.style+'扰动下的'+site+'恢复力研究']:[])]
 }
 if(r.foodWeb){
 const n=r.network
 return [home+'中'+n.rich+'种生物的食物网结构',n.links+'条摄食联系下的群落稳定性观察',home+'的碎屑循环与群落均匀度研究',...(n.visits?[n.visits+'次访花记录与植物群落变化']:[]),...n.paths.map(s=>s+'的营养传递观察')]
 }
 if(r.mode===3&&r.climate){
 const x=r.real,t=x.target
 const details=[]
 if(r.design){
 const layers=r.substrate.split(' / ')
 details.push(layers[0]+'表层与'+layers[1]+'营养层组合下的'+t+'重建')
 if(r.vegetation){
 const names=r.vegetation[1].map((v,i)=>v?tolerances[i+7][0]:'').filter(Boolean)
 if(names.length)details.push(t+'中'+names.slice(-3).join('、')+'的'+r.length+'日存活观察')
 }
 if(r.water!=='无水面')details.push(layers[2]+'过滤层下的水体变化与'+t+'造景')
 }
 return [...details,home+'的'+t+'造景：'+r.length+'日环境验证',t+'模拟中日照'+x.light+'小时下的温度变化',home+'中'+r.climate.lo+'至'+r.climate.hi+'°C的造景观察','平均湿度'+x.rh+'%下的'+t+'模拟与物种适配',t+'场景吻合率'+x.match+'%的封闭实验记录',home+'的'+(x.seasonal?'季节变温':'固定季节')+'实验：'+t+'的环境重建']
 }
 let rows=['草量','兔群','狐群','锦鲤','绿头鸭','梅花鹿'],data=r.climate
 let options=[]
 if(data?.branches)options.push(home+'中'+data.branches+'个新分支的形成与食物网变化')
 if(data?.weather)options.push(home+'的'+data.weather+'与群落变化：'+r.length+'天封闭记录')
 if(data&&r.mode===1)options.push('最低溶氧饱和度'+data.oxygen+'%下的鱼群变化：'+home)
 let changes=rows.map((label,j)=>({label,j,d:r.end[j]-r.start[j]})).filter(x=>x.d)
 changes.sort((a,b)=>Math.abs(b.d)-Math.abs(a.d))
 for(let {label,j,d} of changes)options.push(home+'封闭'+r.length+'天：'+label+'从'+r.start[j]+'变为'+r.end[j]+'的群落记录')
 if(data)options.push(home+'在'+data.lo+'至'+data.hi+'°C下的'+modes[r.mode]+'研究')
 if(r.min)options.push(r.length+'天内草量最低为'+r.min[0]+'的兔狐共存观察',home+'的种群低谷：兔群最低'+r.min[1]+'只，狐群最低'+r.min[2]+'只')
 options.push(home+'第'+r.day+'天：'+modes[r.mode]+'的物质循环与稳定性')
 return options
}
