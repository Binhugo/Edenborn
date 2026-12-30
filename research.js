const ranks=['实习研究员','助理研究员','副研究员','研究员','首席科学家']
const thresholds=[0,20,55,110,200]
const grades=['C','B','A','S'],rarities=['普通','稀有','史诗','传说']
const rates=[[68,25,6,1],[45,38,14,3],[22,42,28,8],[7,28,43,22]]
const awards=[{points:2},{points:3},{points:4},{points:6}]
const tech={
 mulch:['保水覆层',1,0,'','土壤蒸散降低 22%'],
 photo:['高效光合',3,1,'mulch','植物与水藻的潜在光合速率提高 15%'],
 insulate:['温室保温',5,2,'photo','减小自然温差，主动控温时停用'],
 compost:['腐殖床',1,0,'','分解速率提高 30%'],
 mineral:['养分回收',3,1,'compost','加快铵态养分向可吸收养分转化'],
 size:['生态球扩建',6,2,'mineral','栖息面积增加 56%，补充基质养分'],
 aerate:['湖泊曝气',2,0,'','加快水体与大气之间的氧交换'],
 duck:['湿地水鸟',3,1,'aerate','解锁绿头鸭'],
 deer:['林地保育',4,1,'mulch','解锁梅花鹿'],
 challenge:['跨季研究',2,0,'','解锁湿地共生与四季考验'],
 fund:['长期资助',4,1,'challenge','经费上限增加 80，每天多恢复 2 点'],
 lab:['联合实验室',6,3,'fund','每篇新论文多获得 2 点科研点']
}
function newLab(){return {learn20:{},known:[],rep:0,points:2,perks:{limit:0,income:0,grant:0,roots:0,reef:0,fur:0}}}
function rank(){return thresholds.filter(v=>w.lab.rep>=v).length-1}
function adaptation(key){
 const n=w.lab.perks[key]||0
 return n/(100+n)
}
function income(){return 3+(has('fund')?2:0)+w.lab.perks.income}
function techReason(id){
 const [,price,level,pre]=tech[id]
 if(has(id))return '已完成'
 if(w.closed||w.pending)return '待开放后研究'
 if(pre&&!has(pre))return '需要'+tech[pre][0]
 if(rank()<level)return '需要'+ranks[level]
 if(w.lab.points<price)return '科研点不足'
 return ''
}
function unlock(id,style='scale'){
 if(has(id))return
 w.lab.known.push(id)
 if(id==='size'){expand();applyExpansion(style,.8)}
}
function buy(id,style='scale'){
 if(!tech[id]||techReason(id))return false
 w.lab.points-=tech[id][1];unlock(id,style)
 note('完成研究 · '+tech[id][0]);return true
}
// Snapshot each member of a paired experiment independently, before projectRating removes its twin.
function auditStep(){
 const a=w.review?.audit
 if(!a)return
 a.steps++
 if(a.mode!==styleIndex()||a.mask!==ruleMask())a.changed=true
 if(!a.used&&(supportLoad()>0||(w.env.exhaust||0)>a.exhaust))a.used=true
}
function experimentProof(){
 const audits=[w.review.audit]
 if(w.study.active?.pair)audits.push(w.study.twin?.review?.audit)
 const steps=Math.round(w.streak*40)
 if(!steps||audits.some(a=>!a||a.changed||a.steps!==steps))return null
 return {steps,groups:audits.length,hard:audits.every(a=>a.mode===1&&a.mask===1023),independent:audits.every(a=>!a.used)}
}
function beginReview(){
 w.review={instrument:{perDay:loggerRate(),loss:0,n:0,roles:0},initialNovel:w.succ.novel?.length||0,initialSmall:w.succ?.branches.length||0,network:{},n:0,sum:Array(6).fill(0),squares:Array(6).fill(0),div:0,health:0}
 w.review.audit={steps:0,mode:styleIndex(),mask:ruleMask(),used:false,exhaust:w.env.exhaust||0}
 if(w.mode>=5)beginLong()
 if(w.mode===3)w.review.vegetation=vegetation()
 w.review.support={initial:clamp((w.openPower??100)/100,0,1),mode:w.assistMode||'fade',start:w.day,fade:Math.max(1,duration()/4),n:0,load:0,stable:0,alone:0,base:lifeState()}
 delete w.manualWeather
 startStudy();w.env.initial=ledger();w.env.ventStart=w.env.exhaust||0
 if(w.study?.active)startProject()
}
function lifeState(){
 return [oxygen(),w.env.ground,hasLake()?wetOxygen():0,community().total,bioMetrics().rich,w.waste]
}
function assistance(){
 const c=w.ctrl,g=w.garden
 return {'外部换气':c.ventOn&&oxygen()<19&&w.env.co2>0?.32*clamp(c.vent/100,0,1):0,'灌排':c.soilOn?.24:0,'喷雾调湿':c.mistOn?.22:0,...(hasLake()?{
 '动力过滤':.15*g.filter/100,'瀑布循环':Math.min(.24,livingFalls().length*.12),
 '主动曝气':has('aerate')?.12:0,'增氧泵增流':c.windOn?Math.max(0,c.wind-100)*.002:0}:{})}
}
function supportLoad(day=w.day){
 const power=supportPower(day)
 if(!power)return 0
 return Math.min(1,Object.values(assistance()).reduce((a,b)=>a+b,0))*power
}
function sampleBalance(p){
 const now=lifeState(),base=p.base
 const drift=now.reduce((s,v,i)=>s+Math.min(1,Math.abs(v-base[i])/Math.max([4,32,65,4,2,12][i],i<3?0:base[i])),0)/6
 const load=p.windowN?p.windowLoad/p.windowN:supportLoad(w.day-.125)
 p.windowN=p.windowLoad=0
 p.n++;p.load+=load;p.stable+=clamp(1-drift*1.6,0,1)*environmentalHealth()
 if(load<.000001)p.alone++
}
// Credit a discovery only for days it was observed in a completed experiment.
// The guidance panel and scoring use the same lineage IDs and presence rules.
function reviewBranches(){
 const live=new Set(creatures().map(a=>a.sid)),families=new Set(),rows=[]
 for(const a of [...w.plants,...w.web.patches])if(a.novel&&a.b>.01)families.add(a.novel)
 for(const a of w.succ.strains||[])if(a.novel&&a.share*w.algae>.01)families.add(a.novel)
 for(const node of w.evo.nodes)if(node.evidence&&!node.published&&!node.imported){
 let root=node
 while(root.parent!=null)root=w.evo.nodes[root.parent]
 rows.push({node,key:'a'+node.id,source:'a'+(root.intro==null?root.root:5+root.intro),present:live.has(node.id)})
 }
 for(const node of w.succ.novel||[])if(node.evidence&&!node.published&&!node.imported){
 rows.push({node,key:'f'+node.id,source:node.source,present:families.has(node.id)})
 }
 return rows
}
// A discovery tag follows a lineage across transfers, unlike a sphere-local node id.
const verificationDays=q=>Math.ceil(q.days*.6)
function reviewOffers(){
 const rows=[]
 for(const home of globes){
 for(const [animal,list] of [[true,home.evo.nodes],[false,home.succ.novel||[]]]){
 for(const node of list){
 if(!node.evidence||node.published||node.imported)continue
 let root=node
 if(animal)while(root.parent!=null)root=list[root.parent]
 const source=animal?'a'+(root.intro==null?root.root:5+root.intro):node.source
 const project=node.tag&&w.lab.projects?.find(q=>q.branchTag===node.tag)
 rows.push({node,source,home,project})
 }
 }
 }
 return rows
}
function branchMass(q){
 const animal=q.focus!=='algae'&&q.focus[0]==='a'
 const node=(animal?w.evo.nodes:w.succ.novel||[]).find(n=>n.tag===q.branchTag)
 if(!node)return 0
 if(animal)return creatures().reduce((v,a)=>v+(a.sid===node.id?Math.max(0,a.e):0),0)
 if(q.focus==='algae')return (w.succ.strains||[]).reduce((v,a)=>v+(a.novel===node.id?a.share*w.algae:0),0)
 return (q.focus[0]==='t'?w.web.patches:w.plants).reduce((v,a)=>v+(a.novel===node.id?a.b:0),0)
}
function reviewQuestion({node,source,home}){
 const water=needWater(source)&&!['a3','t8'].includes(source)
 const i=water?3:6,key=water?'waterSet':'temp'
 const a=clamp(Math.round(water?home.env.waterTemp:home.ctrl.temp),variables[key][2],variables[key][3])
 return {i,tier:2,focus:source,field:source==='algae'||water?1:source[0]==='a'?4:source[0]==='t'?2:0,
 branchTag:tagOf(node),key,a,b:a+(a>=18?-5:5),targets:[source],water:needWater(source),days:20,pair:true,name:'复核 · '+node.name}
}
function verifyBranches(finish=false){
 const q=w.study.active
 if(!q?.branchTag)return
 const log=w.review.verification??={},key='tag'+q.branchTag
 if(!finish){if(branchMass(q)>.01)log[key]=(log[key]||0)+1;return}
 q.observed=log[key]||0
 const days=log[key]||0,offer=reviewOffers().find(o=>o.node.tag===q.branchTag)
 if(!offer||days<verificationDays(q))return
 const t=offer.node.evidence
 t.reviewRules=recordRules(t.reviewRules)
 t.verified=(t.verified||0)+days
 t.researchTier=Math.max(t.researchTier??-1,q.tier)
 if(q.pair&&w.study.run?.b?.length>=q.days+1)t.compared=true
 note('完成'+q.name+' · 有效观测 '+days+' 天，发现论文已加分')
}
function originRules(t){
 const label=m=>({0:'观赏',1008:'轻松',1023:'真实硬核'}[m]||'自定义')+' '+challenge(m)+'/16'
 return '发现规则 '+(t.legacyRules?'旧档估算 ':'')+label(t.discoveryRules??ruleMask())+(t.reviewRules!=null?' · 复核规则 '+label(t.reviewRules):'')
}
function discoveryProgress(t){
 return originRules(t)+' · 封闭复核 '+(t.verified||0)+' 天（20 天满额） · '+(t.researchTier!=null?levels[t.researchTier]+'课题':'无相关课题')+' · '+(t.compared?'已做对照':'未做对照')
}
function observe(sample){
 gardenReview(w.review);realismSample(w.review);sampleStudy();const m=w.review
 m.n++;if(m.n%40===0)verifyBranches();recordInstrument(m)
 if(m.support){
 const p=m.support
 p.windowLoad=(p.windowLoad||0)+supportLoad()
 p.windowN=(p.windowN||0)+1
 if(m.n%10===0)sampleBalance(p)
 }
 const richness=sample.slice(1).filter(Boolean).length
 m.div+=w.mode===3?Math.min(5,richness+new Set(w.plants.map(plantType)).size+Number(w.algae>.5)):Math.min(5,richness+activeTaxa().size*.5)
 m.health+=environmentalHealth()
 sample.forEach((v,i)=>{m.sum[i]+=v;m.squares[i]+=v*v})
}
const fields=['林地生态','湿地生态','生命演化']
const linked=[['roots','mulch','photo','deer','insulate','fur'],['reef','aerate','duck','mineral','grant'],['mutation','prestige','lab','points','challenge']]
function specialty(id,topic){
 const f=w.lab.focus
 if(topic==null||!f||!linked[topic]?.includes(id))return 1
 return 1+Math.min(4,f.count[topic])*.25+(f.last===topic?Math.min(3,f.chain)*.25:0)
}
function train(topic){
 let f=w.lab.focus
 f.count[topic]++;f.chain=f.last===topic?f.chain+1:1;f.last=topic
}
function gradeFor(score){return score>=88?3:score>=75?2:score>=60?1:0}
// Score only once at submission readiness. Existing manuscripts retain their grades.
const topicPoints=[4,16,29,40],modePoints=[6,16,28,4,20,26,38,40]
const reviewLimits=[20,20,40,20,30]
function assessDiscovery(r,t){
 const days=t.verified||0,reviewed=days>=12&&t.researchTier!=null&&t.compared===true
 const fraction=(n,max)=>clamp((n||0)/max,0,1)
 const gap=t.gap??t.distance??0
 const evidence=Math.round(2*fraction(t.days,55)+2*fraction(t.depth,10)+fraction(t.size,15))
 const stability=Math.round(5*fraction(t.stable,6)**2)
 const realism=Math.round(7*fraction(r.real?.points,25)**2*(.55+.45*fraction(r.real?.match,100)))
 const novelty=Math.round(10*fraction(gap-5,25))
 const review=reviewed?15+Math.round(3*fraction(days-12,8)):0
 const parts=[60+review,evidence,stability,realism,novelty]
 const score=parts.reduce((sum,n)=>sum+n,0)
 const reviewNote=(reviewed?'已复核 · 原始 A–S 级。发现基础 60 分，复核增加 '+review+' 分。':'初次发现 · 原始 B–A 级。基础 60 分。定稿前可接取专属复核课题，20 天同步对照至少记录 12 天。')+'祖群差异 '+gap+'% · '+discoveryProgress(t)
 return {...r,autonomy:null,score,grade:gradeFor(score),parts,rawParts:r.parts,reviewNote,
 limits:[reviewed?78:60,5,5,7,10],scoreLabels:['发现与复核','研究证据','分支稳定','真实度','创新贡献']}
}
function assessPaper(r,t=null){
 const paper=baseAssessment(r,t)
 // The easiest recorded stage determines credit, even on a different sphere.
 let mask=ruleMask()
 const tag=r.project?.branchTag??w.study?.active?.branchTag
 const source=t??(tag?reviewOffers().find(o=>o.node.tag===tag)?.node.evidence:null)
 for(const prior of [source?.discoveryRules,source?.reviewRules]){
  if(prior!=null&&challenge(prior)<challenge(mask))mask=prior
 }
 const credit=lifeCredit(mask)
 const score=Math.min(credit.cap??Infinity,Math.round(paper.score*credit.score/100))
 const reviewNote=paper.reviewNote+(source?' · '+(t?'':originRules(source)+' · ')+'投稿规则 '+challenge(ruleMask())+'/16':'')+' · 原始 '+paper.score+' 分 · '+lifeSummary(credit)+' · 结算 '+score+' 分'
 return {...paper,reviewNote,score,grade:gradeFor(score),lifeMode:styleIndex(),rules:mask,credit,baseScore:paper.score}
}
function baseAssessment(r,t=null){
 if(t)return assessDiscovery(r,t)
 const m=w.review,q=r.project,raw=r.parts
 const difficulty=q?topicPoints[q.tier]:modePoints[w.mode]
 const count=q||w.mode<3?3:4
 const total=raw.slice(0,count).reduce((s,n)=>s+n,0)
 const ratio=clamp(total/(r.real?(count===3?60:75):100),0,1)
 const real=r.real,match=(real?.match??0)/100
 const z=m?.instrument
 const roles=z?.n&&z.roles!=null?z.roles/z.n:1
 const realism=Math.round(20*((real?.points??0)/25)**2*(.55+.45*match)*(.65+.35*roles))
 let evidence,completion,innovation=0,why='无新增发现'
 const health=clamp(m.health/Math.max(1,m.n),0,1)
 const samples=m.instrument,perDay=samples?.perDay??1
 const tracking=samples?.n?clamp(1-samples.loss/samples.n,0,1):health
 const coverage=clamp((samples?.n??w.streak)/(8*Math.max(1,w.streak)),0,1)
 const density=.45+.55*Math.sqrt(coverage)
 let quality=ratio**2,fulfilment=health**2*clamp(w.streak/duration(),0,1)
 if(q){
 const rows=q.aRows.slice(1),b=q.bRows.slice(1)
 const tol={temp:5,soil:6,rh:7,waterSet:3}[q.key]??.1
 const fit=(row,target)=>clamp(1-Math.abs(row[q.key]-target)/tol,0,1)
 const sum=f=>rows.reduce((v,row,i)=>v+f(row,i),0)/q.days
 const compliance=sum((a,i)=>fit(a,q.a)*(q.pair?(b[i]?fit(b[i],q.b):0):1))
 const support=sum(a=>Math.min(1,a.rich/Math.max(q.targets.length,q.tier+3)))
 const retention=sum(a=>Math.min(1,a.focus/Math.max(.01,q.aRows[0].focus)))
 const paired=q.pair?Math.min(1,b.length/q.days):.65
 quality=(.45*ratio**2+.3*support+.25*paired)*Math.min(1,rows.length/q.days)
 fulfilment=.4*compliance+.25*retention+.2*health**2+.15*support
 }
 evidence=Math.round(20*quality*density)
 completion=Math.round(20*fulfilment*(.55+.45*tracking))
 const discoveries=Math.max(0,(w.succ.novel?.length||0)-(m.initialNovel??Infinity))+Math.max(0,w.evo.nodes.filter(n=>n.evidence).length-(m.branchCount??Infinity))
 const small=Math.max(0,(w.succ?.branches.length||0)-(m.initialSmall??Infinity))
 innovation=Math.min(12,5*discoveries+Math.min(4,small*2))
 if(discoveries||small)why='新物种 '+discoveries+' 个，新增生态型 '+small+' 个'
 why+=' · 每天采样 '+perDay+' 次 · 环境跟踪 '+Math.round(tracking*100)+'% · 场景吻合 '+Math.round(match*100)+'% · 生态功能覆盖 '+Math.round(roles*100)+'%'
 let autonomy=null
 if(m.support?.n){
 const p=m.support,stable=p.stable/p.n,independent=1-p.load/p.n
 const value=Math.round(20*stable*(.65+.35*independent))
 autonomy={value,penalty:Math.round(22*(1-independent)),stable:Math.round(stable*100),load:Math.round((1-independent)*100),days:p.alone/4,mode:p.mode,vent:+((w.env.exhaust||0)-(w.env.ventStart||0)).toFixed(2)}
 completion=Math.round(completion*.45+value*.55)
 why+=' · 自维持 '+value+'/20（完成情况占比 55%） · 稳定度 '+autonomy.stable+'% · 平均辅助负荷 '+autonomy.load+'% · 外力扣分 −'+autonomy.penalty+' · 无辅助 '+autonomy.days+' 天 · 外部补氧 '+autonomy.vent
 }
 const parts=[evidence,completion,difficulty,realism,innovation]
 const score=Math.max(0,parts.reduce((s,v)=>s+v,0)-(autonomy?.penalty||0))
 return {...r,autonomy,parts,score,grade:gradeFor(score),reviewNote:why,rawParts:raw,limits:reviewLimits}
}
function loggerRate(){return w.equipment?.spectrometer?8:w.equipment?.logger?4:1}
function recordInstrument(m){
 const c=w.ctrl,e=w.env,z=m.instrument
 if(!z||m.n%(40/z.perDay))return
 const deviations=[]
 if(c.heatOn)deviations.push(Math.abs(e.temp-airTarget(e.temp,true))/4)
 if(c.mistOn&&supportPower()>.99)deviations.push(Math.abs(humidity()-c.rh)/8)
 if(c.soilOn&&supportPower()>.99)deviations.push(Math.abs(e.ground-c.soil)/6)
 z.loss+=deviations.length?deviations.reduce((v,n)=>v+Math.min(1,n),0)/deviations.length:1-environmentalHealth()
 const producer=w.plants.some(p=>p.b>.08)||w.algae>.5
 const decomposer=w.web.patches.some(a=>decomposerTaxon(a.k)&&a.b>.05)
 const consumer=w.animals.length||w.pond.length||w.web.patches.some(a=>!decomposerTaxon(a.k)&&a.b>.05)
 z.roles=(z.roles||0)+(Number(producer)+Number(decomposer)+Number(!!consumer))/3
 z.n++
}
function ratePaper(){
 const proof=experimentProof()
 return {...assessPaper(paperEvidence()),proof}
}
function paperEvidence(){
 const m=w.review
 if(w.study?.active)return projectRating()
 if(w.mode>=5)return longRating()
 if(w.mode===4){
 const d=networkSummary(),real=realismResult(m)
 const parts=[Math.min(26,Math.round(d.rich*2.6)),Math.min(19,d.links*3+Number(d.visits>0)*3),Math.round(15*d.even/100),stabilityScore(),real.points]
 const score=parts.reduce((a,b)=>a+b,0)
 return {score,grade:gradeFor(score),parts,real,foodWeb:true}
 }
 if(w.mode===3&&m.design?.n){
 const parts=m.design.total.map(v=>Math.round(v/m.design.n)),real=realismResult(m)
 parts.push(stabilityScore(),real.points)
 const score=parts.reduce((a,b)=>a+b,0)
 return {parts,score,grade:gradeFor(score),real,design:true,vegetation:m.vegetation?[m.vegetation,vegetation()]:null,substrate:w.garden.layers.map(i=>media[i][0]).join(' / '),water:hasLake()?waterLabel():'无水面'}
 }
 let variability=0,count=0
 m.sum.forEach((total,i)=>{
 if(!total)return
 let mean=total/m.n
 variability+=Math.min(1,Math.sqrt(Math.max(0,m.squares[i]/m.n-mean**2))/mean)
 count++
 })
 const parts=[Math.round(35*(1-variability/Math.max(1,count))),Math.round(25*m.div/m.n/5),Math.round(20*m.health/m.n),[5,13,20,8][w.mode]]
 return withRealism(parts,m)
}
function autoName(r,variant=0){
 const choices=titles(r)
 return choices[variant%choices.length]
}
// A tier is rolled independently for each slot. Repeatable choices keep every tier available.
const rewards={
 cash:['项目经费','实验室储备金','cash',[25,50,85,140]],
 space:['模块扩建','本球扩建级数','space',[1,2,3,4]],
 mutation:['变异观察','稀有变异指数','mutation',[5,12,25,50]],
 roots:['深根草甸','旱季保水指数','roots',[3,7,14,25]],
 reef:['沉水草床','水体供氧指数','reef',[4,10,20,35]],
 fur:['越冬适应','耐寒指数','fur',[6,15,30,50]],
 points:['研究笔记','科研点','points',[1,2,4,7]],
 limit:['储备基金','经费上限','limit',[10,25,50,100]],
 grant:['出版补贴','今后每篇论文经费','grant',[3,7,14,28]],
 prestige:['学术交流','科研声望','rep',[4,9,18,36]],
 income:['年度拨款','每日经费','income',[1,2,3,5]]
}
const blueprints={duck:1,deer:1,challenge:1,fund:2,photo:1,aerate:0,insulate:2,size:3,lab:3,mineral:1}
function drawCards(g,random=R,topic=null){
 let cards=[]
 for(let i=0;i<3;i++){
 let roll=random()*100,tier=0
 while(tier<3&&roll>=rates[g][tier])roll-=rates[g][tier++]
 const unused=id=>!cards.some(c=>c.id===id)
 let special=Object.keys(blueprints).filter(id=>blueprints[id]===tier&&!has(id)&&unused(id))
 let pool=special.length&&random()<.5?special:Object.keys(rewards).filter(id=>unused(id)&&(id!=='space'||(w.growth||0)<10))
 let weights=pool.map(id=>specialty(id,topic))
 let draw=random()*weights.reduce((n,x)=>n+x,0)
 let id=pool.find((_,j)=>(draw-=weights[j])<0)??pool.at(-1)
 cards.push({id,tier})
 }
 return cards
}
function cardText(c){
 if(c.id==='space')return ['模块扩建','本球直径系数 +'+(Math.min(10-(w.growth||0),c.tier+1)*16)+' 个百分点，补充基质养分']
 if(c.id==='cash')return ['项目经费','储备金 +'+rewards.cash[3][c.tier]+'，在球站按需转入各球']
 if(tech[c.id])return [tech[c.id][0],'直接解锁，跳过前置条件。'+tech[c.id][4]]
 let [title,what,key,amounts]=rewards[c.id]
 const effect={mutation:'提高稀有变异概率',roots:'降低蒸散损失',reef:'加快水气换氧',fur:'降低寒冷带来的额外消耗'}
 return [title,what+' +'+amounts[c.tier]+(effect[key]?'，'+effect[key]:'')]
}
function studyAward(r){
 const bonus=r.project?r.project.tier:([0,1,2,0,1,2,4,4][r.mode]??0)
 const scale=n=>Math.round(n*(r.credit?.reward??100)/100)
 return {points:scale(awards[r.grade].points+bonus+(has('lab')?2:0)),grant:scale((r.project?40:([30,38,45,25,38,45,60,65][r.mode]??40))+w.lab.perks.grant+bonus*10)}
}
// Gameplay estimates only. These are neither journal statistics nor impact factors.
const legacyJournals199=[
 ['PLOS ONE','综合研究 · 方法与证据',9,[62,78,90,97],'https://journals.plos.org/plosone/s/criteria-for-publication'],
 ['Scientific Reports','自然科学 · 可重复的实验',15,[28,56,77,91],'https://www.nature.com/srep/about/aims'],
 ['Journal of Evolutionary Biology','演化研究 · 遗传与分化',24,[14,42,67,86],'https://academic.oup.com/jeb/pages/about'],
 ['Nature Ecology & Evolution','生态与演化 · 重要发现',46,[1,4,17,45],'https://www.nature.com/natecolevol/submission-guidelines/about/aims'],
 ['Nature Communications','跨学科 · 显著研究进展',39,[2,9,26,54],'https://www.nature.com/ncomms/aims'],
 ['Journal of Plant Ecology','植被生长与演替',19,[23,52,75,90],'https://academic.oup.com/jpe/pages/about'],
 ['Behavioral Ecology','摄食、捕食与动物行为',23,[16,43,66,84],'https://academic.oup.com/BEHECO/pages/About'],
 ['Journal of Plankton Research','藻类与水域食物网',21,[20,48,72,88],'https://academic.oup.com/plankt/pages/Instructions_for_authors']
]
const journals197=[
 ['PLOS ONE','综合研究 · 方法与证据',11,[68,81,91,97],'https://journals.plos.org/plosone/s/criteria-for-publication'],
 ['Scientific Reports','自然科学 · 可重复的实验',17,[34,60,78,91],'https://www.nature.com/srep/about/aims'],
 ['Journal of Evolutionary Biology','演化研究 · 遗传与分化',25,[15,45,69,86],'https://academic.oup.com/jeb/pages/about'],
 ['Nature Ecology & Evolution','生态与演化 · 重要发现',48,[1,3,16,48],'https://www.nature.com/natecolevol/submission-guidelines/about/aims'],
 ['Nature Communications','跨学科 · 显著研究进展',38,[2,8,29,56],'https://www.nature.com/ncomms/aims'],
 ['Journal of Plant Ecology','植被生长与演替',21,[26,54,75,90],'https://academic.oup.com/jpe/pages/about'],
 ['Behavioral Ecology','摄食、捕食与动物行为',24,[17,46,68,86],'https://academic.oup.com/BEHECO/pages/About'],
 ['Journal of Plankton Research','藻类与水域食物网',22,[22,50,73,88],'https://academic.oup.com/plankt/pages/Instructions_for_authors']
]
const reviewDays198=[3,5,8,16,11,6,7,7]
function odds198(c){
 const direct=.35*c,minor=.76*c-direct,major=Math.min(c+(100-c)*.68,c*1.14)-.76*c
 const a=Math.round(direct+.85*minor+.6*major),b=Math.round(direct+.99*minor+.74*major)
 return a===b?a+'%':a+'–'+b+'%'
}
function freshness199(j){
 if(j?.started199==null)return 100
 return Math.max(35,100-3*Math.floor((time198()-j.started199)/40))
}
function locked199(j){
 if(j.offer199)return {...j.offer199,name:journals197[j.i][0]}
 const [name,,value,chances]=legacyJournals199[j.i],r=j.r,g=r.grade??1,base=[50,65,80,90][g]
 return {name,rep:Math.round(value*(r.credit?.reward??100)/100),chance:clamp(chances[g]+Math.floor(((r.score??base)-base)/4),1,98)}
}
function offer197(r,i,job=null){
 const [name,scope,value,chances,url]=journals197[i]
 const evolution=r.discovery!=null||r.mode===7||!!r.project?.branchTag||!!r.climate?.branches
 const theme=[r.project?.name,r.species,...(r.network?.paths||[])].join(' ')
 const reason=({2:!evolution&&'需演化证据',5:!(r.mode===5||r.end?.[0]>0&&r.start?.[0]>0||/植|花|草|树|林/.test(theme))&&'需植被记录',6:!(/捕食|觅食|取食|访花|繁殖|植食/.test(theme)||r.network?.visits>0||r.network?.paths?.some(x=>/兔|狐|鱼|锦鲤|鹿|鸭|瓢虫/.test(x)))&&'需行为记录',7:!(/藻|水蚤|浮游/.test(theme))&&'需浮游生物记录'})[i]
 const eligible=!reason
 const grade=r.grade??1,score=r.score??[50,65,80,90][grade]
 const extra=Math.floor((score-[50,65,80,90][grade])/4)
 const fresh=freshness199(job)
 const chance=eligible?Math.max(1,Math.round(clamp(chances[grade]+extra,1,98)*(.5+fresh/200))):0
 return {name,scope,url,chance,reason,days:reviewDays198[i],fresh,rep:Math.round(value*(r.credit?.reward??100)*fresh/10000),eligible}
}
function release198(r,job){
 if(r!==w.report||w.pending||!w.win)return false
 if(r.discovery!=null){
 const node=r.novelId?w.succ.novel.find(x=>x.id===r.novelId):w.evo.nodes[r.discovery]
 if(!node||node.published)return false
 node.published=true
 if(!job)node.internal197=true
 else node.submission198=job.id
 if(node.tag){
 const obsolete=w.lab.projects.find(q=>q.branchTag===node.tag)
 if(obsolete){
 w.lab.projects=w.lab.projects.filter(q=>q!==obsolete)
 if(w.lab.tracked===obsolete.uid)w.lab.tracked=null
 if(w.study.active===obsolete)w.study.active=null
 }
 }
 }
 if(r.project){
 const uid=w.study.active?.uid
 if(uid&&w.lab.training209?.uid===uid){
   const t=w.lab.training209
   t.result={mail:job?.id||0,min:r.min?.slice(0,2),days:r.length}
  }
  if(uid){w.lab.projects=w.lab.projects.filter(q=>q.uid!==uid);if(w.lab.tracked===uid)w.lab.tracked=null}
 w.study.active=null;if(!r.project.branchTag)w.study.deck=[];delete w.study.run}
 w.report=null;w.streak=0;w.win=false;w.closed=false
 syncProjects()
 return true
}
function publish(title){
 const r=w.report
 if(!r)return false
 const name=(title.trim()||autoName(r)).slice(0,48)
 if(!release198(r,null))return false
 ;(w.lab.internal197??=[]).push({name,grade:r.grade,score:r.score,lifeMode:r.lifeMode})
 note('内部归档 · '+name);return true
}
const inbox198=()=>w.lab.inbox198??=[]
const time198=()=>w.lab.clock198||0
const busy198=j=>['初审','外审','复审'].includes(j.state)
function submit197(r,i,title,job=null){
 if(!Number.isInteger(i)||!journals197[i]||r.credit?.reward===0)return false
 const o=offer197(r,i,job)
 if(!o.eligible||r.rejected197?.includes(i))return false
 if(job){
  if(job.r!==r||job.state!=='退稿'||!inbox198().includes(job))return false
 }else{
  const name=Array.from(title.trim()||autoName(r)).slice(0,48).join('')
  const id=(w.lab.seq198||0)+1
  job={id,r:JSON.parse(JSON.stringify({...r,draft:name,field:r.field??0})),history:[],award:studyAward(r)}
  if(!release198(r,job))return false
  w.lab.seq198=id;inbox198().push(job)
 }
 job.started199??=time198()
 job.offer199={rep:o.rep,chance:o.chance,fresh:o.fresh}
 Object.assign(job,{i,state:'初审',due:time198()+40*Math.ceil(o.days/4),end:time198()+40*o.days,roll:Math.random()*100,revision:null})
 job.history.push(o.name+' · 已送编辑初审 · 时效 '+o.fresh+'%')
 note('已投稿 · '+o.name)
 return true
}
function decision198(j,state,msg){
 j.state=state;j.history.push(msg)
 if(state==='退稿')(j.r.rejected197??=[]).push(j.i)
 if(state==='录用'){
  const r=j.r,o=locked199(j),{points,grant}=j.award
  w.lab.rep+=o.rep;w.lab.points+=points;w.lab.reserve+=grant;promote()
  j.index=w.papers.length
  w.papers.push({...r,name:r.draft,rep:o.rep,points,grant,overflow:grant,journal:o.name,chance197:o.chance,range198:odds198(o.chance),history198:j.history.slice()})
  if(r.credit?.cards!==false)train(r.field)
 }
 const text='《'+j.r.draft+'》 · '+state
 note(text);toast('投稿中心 · '+text)
}
function advance198(){
 const jobs=w.lab.inbox198
 if(!jobs?.length)return
 const now=w.lab.clock198=time198()+1
 let changed=false
 for(const j of jobs){
  if(!busy198(j)||now<j.due)continue
  changed=true
  const o=locked199(j),c=o.chance
  if(j.state==='初审'){
   if(j.roll>c+(100-c)*.68)decision198(j,'退稿','编辑退稿 · 研究贡献未达到本刊优先送审标准，可改投范围相符的期刊。')
   else{j.state='外审';j.due=j.end;j.history.push('通过初审 · 已送同行评议')}
  }else if(j.state==='复审'){
   if(j.roll<j.pass)decision198(j,'录用','复审通过 · 修改稿录用')
   else decision198(j,'退稿','复审退稿 · 修改后证据仍不足以支撑主要结论。')
  }else if(j.roll<c*.35)decision198(j,'录用','外审通过 · 直接录用')
  else if(j.roll<c*1.14){
   const minor=j.roll<c*.76
   j.revision=minor?'小修':'大修'
   const request=minor?'补充采样方法，统一图表单位并说明观测时间。':j.r.discovery!=null?'重新核对祖群与新分支差异，说明环境压力及复核记录的局限。':j.r.project?'重算组间差异，说明对照变量偏差与样本局限。':'复查种群波动和环境曲线，区分相关性与因果推断。'
   decision198(j,j.revision,request)
  }else decision198(j,'退稿','外审退稿 · 数据的代表性或创新性未达到本刊要求，建议改投。')
 }
 if(changed){hud();if(!save('auto'))toast('审稿进度保存失败，请导出存档')}
}
function revision199(j,extra){
 const major=j.state==='大修'
 const fee=j.offer199?(major?(extra?14:6):(extra?8:3)):0
 const slow=!extra&&w.lab.reserve<fee
 return {cost:slow?0:fee,slow,days:(major?5:2)+(extra||slow?3:0),pass:(major?60:85)+(extra?14:0)}
}
function revise198(j,thorough){
 if(!inbox198().includes(j)||!['大修','小修'].includes(j.state))return false
 const {cost,days,pass,slow}=revision199(j,thorough)
 if(w.lab.reserve<cost)return false
 w.lab.reserve-=cost
 j.pass=pass
 j.due=time198()+40*days
 j.roll=Math.random()*100;j.state='复审'
 j.history.push(j.revision+' · '+(thorough?'补充分析':slow?'自行整理':'逐条答复')+'后重投 · 储备金 −'+cost+' · '+days+' 天')
 return true
}
function close198(j){
 if(!['退稿','录用'].includes(j.state))return
 if(j.state==='退稿'){
  const r=j.r
  ;(w.lab.internal197??=[]).push({name:r.draft,grade:r.grade,score:r.score,lifeMode:r.lifeMode})
 }
 for(const g of globes)for(const node of [...g.evo.nodes,...g.succ.novel||[]]){
  if(node.submission198===j.id){delete node.submission198;if(j.state==='退稿')node.internal197=true}
 }
 w.lab.inbox198=inbox198().filter(x=>x!==j)
}
function claim(i,style='scale',job=null){
 if(job&&(!canEditBall(w)||!inbox198().includes(job)||job.state!=='录用'))return false
 let pending=job||w.pending,c=pending?.cards[i]
 if(!c)return false
 if(c.id==='space')enlarge(Math.min(10-w.growth,c.tier+1),style)
 else if(c.id==='cash')w.lab.reserve+=rewards.cash[3][c.tier]
 else if(tech[c.id])unlock(c.id,style)
 else{
 let [,,key,values]=rewards[c.id],dest=key==='points'||key==='rep'?w.lab:w.lab.perks
 dest[key]=(dest[key]||0)+values[c.tier]
 }
 w.papers[pending.index].reward=c
 if(job)close198(job);else w.pending=null
 promote();note('获得'+rarities[c.tier]+'奖励 · '+cardText(c)[0]);return true
}
function migrate(old){
 w=old;w.lab=newLab();w.pending=null
 for(let p of w.papers){
 p.name=topics[p.id]?.[0]||'早期研究'
 if(tech[p.id]&&!has(p.id))w.lab.known.push(p.id)
 w.lab.rep+=8;w.lab.points+=2
 }
 initCycle()
 if(w.report){
 w.report.grade=1;w.report.score=null;w.report.legacy=true
 }else if(w.closed){
 w.streak=0;w.baseline=stats();w.minimum=w.baseline.slice();beginReview()
 }
 note('已导入 0.2 · 早期论文每篇折算 8 声望和 2 科研点')
}
