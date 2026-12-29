function longSample(){
 const c=community(),m=bioMetrics()
 const row={day:Math.floor(w.day),phase:c.phase,cover:c.cover,plant:+c.total.toFixed(2),rich:m.rich,oxygen:+oxygen().toFixed(1),soil:+w.env.ground.toFixed(1),fauna:+(creatures().reduce((s,a)=>s+a.e,0)+w.web.patches.reduce((s,a)=>s+a.b,0)).toFixed(2)}
 return row
}
const recoveryKeys=['plant','rich','oxygen','soil','fauna']
function startShock(style,automatic=false){
 const g=w.succ
 if(g.trial||(!automatic&&(w.closed||w.pending||w.report))||g.diary.length<5)return false
 const baseline={}
 for(const key of recoveryKeys)baseline[key]=g.diary.slice(-5).reduce((s,a)=>s+a[key],0)/5
 g.trial={style,start:w.day,end:w.day+3,baseline,min:1,value:1,steady:0,auto:automatic}
 journal(style+'开始，持续 3 天');return true
}
function shock(){
 const t=w.succ?.trial
 return t&&w.day<t.end?t.style:''
}
function resilience(row){
 const g=w.succ,t=g.trial
 if(!t)return
 let diff=0
 recoveryKeys.forEach((key,i)=>{diff+=clamp(Math.abs(row[key]-t.baseline[key])/Math.max(t.baseline[key],[1,1,4,15,1][i]),0,1)})
 t.value=1-diff/5;t.min=Math.min(t.min,t.value)
 if(w.day<t.end)return
 t.steady=t.value>=.9?t.steady+1:0
 if(t.steady>=3||w.day-t.end>=35)finishShock()
}
function finishShock(){
 const g=w.succ,t=g.trial
 if(!t)return
 const success=t.steady>=3
 const r={style:t.style,min:t.min,final:t.value,days:Math.ceil(w.day-t.end),success,start:t.start}
 g.results.unshift(r);if(g.results.length>12)g.results.pop()
 if(t.auto&&w.review?.long)w.review.long.recoveries.push(r)
 journal(t.style+'后'+(success?r.days+' 天恢复':'观察期内未恢复'))
 g.trial=null
}
function maxAdvance(d){
 let best=d.advance||0
 for(const group of [w.plants,w.web.patches,w.animals,w.pond])for(const p of group)best=Math.max(best,p.depth09||0)
 return best
}
function beginLong(){
 const g=w.succ
 for(const group of [w.plants,w.web.patches,w.animals,w.pond,g.bank])for(const p of group)p.depth09=0
 w.review.long={advance:0,start:longSample(),timeline:[],recoveries:[],sprouts:g.sprouts,deaths:g.deaths,offspring:g.offspring,branches:g.branches.length,routes:g.route.slice(),changes:[],style:g.stress,elapsed:0}
}
function longProblem(){
 if(!w.closed&&w.succ.trial)return '等待恢复力观察结束'
 if(!w.plants.some(p=>p.b>.02)&&w.algae<.2&&!w.succ.bank.length)return '需要植被、藻类或种子'
 if(w.mode===7&&!w.closed&&!w.web.patches.length&&!w.plants.length&&!creatures().length)return '请先建立可繁殖种群'
 return ''
}
function successionDay(){
 const g=w.succ
 recruitment();soilCompetition();invalidateGarden()
 terrainCycle();branchDay()
 const row=longSample()
 g.diary.push(row);if(g.diary.length>120)g.diary.shift()
 const study=w.closed&&w.mode>=5?w.review?.long:null
 if(g.candidate!==row.phase){g.candidate=row.phase;g.hold=0}
 if(++g.hold>=2&&row.phase!==g.phase){
 const change=habitats09[g.phase]+' → '+habitats09[row.phase]
 g.phase=row.phase;journal(change);note(change)
 if(study)study.changes.push(change)
 }
 resilience(row)
 if(study){
 study.timeline.push(row);study.advance=maxAdvance(study)
 if(w.mode!==7){
 const days=study.timeline.length
 if(days===8||w.mode===6&&days===55)startShock(study.style,true)
 }
 }
}
function longRating(){
 const d=w.review.long,g=w.succ
 if(g.trial?.auto)finishShock()
 d.advance=maxAdvance(d)
 const last=longSample(),real=realismResult(w.review)
 const records=d.timeline
 const persistence=records.filter(x=>x.plant>.1&&x.rich>=Math.min(d.start.rich,3)).length/Math.max(1,records.length)
 const offspring=g.offspring-d.offspring,sprouts=g.sprouts-d.sprouts
 const restoration=d.recoveries.length?d.recoveries.reduce((v,r)=>v+.4*r.min+.3*r.final+(r.success?.3*clamp(1-(r.days-3)/32,0,1):0),0)/d.recoveries.length:Math.min(1,d.advance/4)
 let delta=0
 for(let i=1;i<records.length;i++){
 const a=records[i],b=records[i-1]
 for(const key of recoveryKeys)delta+=Math.min(1,Math.abs(a[key]-b[key])/Math.max(1,b[key]))
 }
 const stable=1-delta/Math.max(1,5*(records.length-1))
 const parts=[Math.round(26*persistence),Math.min(19,Math.round(3*d.advance+Math.sqrt(sprouts+offspring)*1.5)),Math.round(restoration*15),Math.round(stable*15),real.points]
 const score=parts.reduce((a,b)=>a+b,0)
 const long={evidence:g.branches.slice(d.branches).map(b=>b.name+'（F'+b.gen+'，'+b.why+'下'+b.trait+'偏移 '+b.gap+' 个百分点）'),start:d.start,last,advance:d.advance,sprouts,offspring,deaths:g.deaths-d.deaths,branches:g.branches.length-d.branches,routes:g.route.map((n,i)=>n-d.routes[i]),changes:d.changes,recoveries:d.recoveries,style:d.style}
 return {long,parts,score,grade:gradeFor(score),real,length:+w.streak.toFixed(1)}
}
function longText(d){
 return habitats09[d.start.phase]+' → '+habitats09[d.last.phase]+' · 树冠覆盖 '+d.start.cover+'% → '+d.last.cover+'% · 萌发 '+d.sprouts+' 株 · 死亡 '+d.deaths+' 株 · 小型生物繁殖 '+d.offspring+' 次 · 最深新增 '+d.advance+' 代 · 新生态型 '+d.branches+' 个。'+(d.evidence?.length?d.evidence.join('、')+'。':'')+'风播 / 水播 / 动物携带 '+d.routes.join(' / ')+'。'+d.recoveries.map(r=>r.style+'后最低相似度 '+Math.round(r.min*100)+'%，'+(r.success?r.days+' 天恢复':'观察期内未恢复')+'。').join('')
}
