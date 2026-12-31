// Elapsed time is measured in simulation ticks (40/day). The preview belongs
// to the open globe only until sealing, then becomes part of the saved trial.
const forecasts193=new WeakMap(),observed193=new WeakMap()
function loss193(name,reason,k,info=''){
 const ref=observed193.get(w)
 if(!ref?.t.live)return
 const {t,g}=ref,losses=g.losses??=[]
 const item=losses.find(a=>a.name===name&&a.reason===reason)
 if(item){item.count++;return}
 if(losses.length>=60)return
 losses.push({name,reason,k,info,count:1,n:t.offset+Math.round((w.day-t.start)*40)})
}
const metrics193=['时刻','空气氧气 %','溶氧饱和度 %','草量','兔子','狐狸','锦鲤','水藻','底泥有机物','水中养分','气温 °C','相对湿度 %','土水','湖水','水温 °C','藻华强度 %','二氧化碳','小型生物种数','研究对象存量','辅助功率 %','土壤养分','绿头鸭','梅花鹿','底泥耗氧速率 / 天','有效光照 h']
// Append-only column IDs keep older trace rows, event links and saved forecasts readable.
const chainTaxa214=[5,20,25,23,22,24,1,2]
const chainBase214=metrics193.length
for(const k of chainTaxa214)metrics193.push(webName(k)+'生物量')
const day193=n=>+(n/40).toFixed(3)
function sampleChain214(g,point,n,flag,snapshot){
 const present=new Map()
 for(const a of w.web.patches)present.set(a.k,(present.get(a.k)||0)+a.b)
 for(let i=0;i<chainTaxa214.length;i++){
  const k=chainTaxa214[i],col=chainBase214+i,mass=present.get(k)||0
  const saved=g.chain214?.[k]
  if(!mass&&!saved)continue
  const state=saved||((g.chain214??={})[k]={start:n,initial:mass})
  state.end=mass
  point[col]=Math.round(mass*100)/100
  if(!mass&&state.lostAt==null){
   flag('vanished'+k,webName(k)+'生物量归零',col)
   state.lostAt=n
  }
  if(!lakeTaxa214.includes(k))continue
  const turn=w.web.turn214?.[k],total=(turn?.born||0)+(turn?.renewed||0)
  state.base??=total
  if(total>state.base&&!state.turns)flag('turn'+k,webName(k)+'首次观测到繁殖',col)
  state.turns=Math.max(0,total-state.base)
  if(!snapshot||!mass)continue
  const s=lakeStatus214(k)
  if(!s)continue
  if(s.hungry)flag('hunger'+k,webName(k)+' · 持续缺食 '+s.hungry+' 群',col)
  const shortage=s.hungry||s.food!=null&&s.food<.45
  state.issue=shortage?s.issue||'近期缺食':''
  state.stage=s.focusStage||''
  state.advice=shortage?s.advice||'检查当地食源和近期摄食记录。':''
  state.food=Number.isFinite(s.food)?Math.round(100*s.food):null
  state.at=n
 }
}
function chainAdvice214(g){
 const results=[]
 for(const [i,k] of chainTaxa214.entries()){
  const s=g.chain214?.[k]
  if(!s||!Number.isFinite(s.initial)||!Number.isFinite(s.end))continue
  const lost=s.end===0,decline=s.initial>=.4&&s.end<s.initial*.6
  if(!lost&&!decline&&!s.issue)continue
  let tip=''
  if(s.issue)tip='第 '+day193(s.at)+' 天 · '+(s.stage?s.stage+' · ':'')+s.issue+(s.food!=null?'，摄食满足度 '+s.food+'%':'')+'。'+s.advice
  if(!tip)tip=k===1?'核对寄主植物是否减少，检查瓢虫和食蚜蝇的捕食记录。':
   k===2?'先看蚜虫曲线和越冬记录，幼虫需要附近有蚜虫。':
   k===5?'对照水藻曲线和鱼群取食记录，水蚤恢复前暂停加鱼。':
   k===20||k===25?'对照水蚤和食鱼动物曲线，检查浅水草带能否掩护小鱼。':
   '先核对青鳉、斑马鱼和幼体的食源，等猎物稳定繁殖再补捕食者。'
  const text=webName(k)+'生物量'+(s.start?'（从第 '+day193(s.start)+' 天）':'')+' '+s.initial.toFixed(2)+' → '+s.end.toFixed(2)+'。'+(s.turns==null?'':'原群更新与新建子群共 '+s.turns+' 次。')+tip
  results.push({rank:lost?2:decline?1:0,col:chainBase214+i,text})
 }
 return results.sort((a,b)=>b.rank-a.rank)
}
function start193(legacy){
 const q=w.study.active,plan=forecasts193.get(w)
 const key=JSON.stringify([w.mode,q?.uid,q?.focus,q?.branchTag,q?.key,q?.a,q?.b,q?.pair,duration(),styleIndex(),ruleMask()])
 const conditions=JSON.stringify([w.env.air,w.env.dissolved,w.env.co2,w.env.ground,w.env.temp,w.env.waterTemp,w.env.silt,w.env.lakeN,w.waste,w.web.patches.length,w.ctrl,w.garden.layers,w.garden.filter,w.assistMode,w.openPower,w.id,w.soil,w.env.lake,w.day,stats(),w.algae])
 if(w.trial193?.reason)w.failed193=w.trial193
 const t=w.trial193={key,conditions,start:w.day,live:true,legacy,offset:legacy?Math.round(w.streak*40):0,title:q?.name||modes[w.mode],goal:duration(),groups:[],status:'进行中'}
 if(q?.focus)t.subject=subjectName(q.focus)
 if(plan?.key===key&&!legacy){
  t.plan=plan.groups.map(g=>g.rows)
  t.changed=plan.conditions!==conditions
 }
 forecasts193.delete(w)
 sample193(true)
}
function sample193(force){
 const t=w.trial193,q=w.study.active,n=t.offset+Math.round((w.day-t.start)*40)
 const record=force||n% (n<=320?10:20)===0
 function capture(i){
  const g=t.groups[i]??={rows:[],events:[],minAir:100,minWet:null}
  if(observed193.get(w)?.t!==t)observed193.set(w,{t,g})
  if(!g.initial194){g.initial194=population194();g.current194=g.initial194;g.since194=n}
  if(force||n%40===0)g.current194=n===t.offset?g.initial194:population194()
  const e=w.env,wet=hasLake(),air=oxygen(),do2=wet?wetOxygen():null
  const prior=g.events.length
  function flag(key,msg,k){
   if(!g.events.some(a=>a[1]===key))g.events.push([n,key,msg,k])
  }
  const lowAir=air<g.minAir,lowWater=wet&&(g.minWet==null||do2<g.minWet)
  if(lowAir){g.minAir=air;g.airAt=n}
  if(lowWater){g.minWet=do2;g.wetAt=n}
  if(air<17)flag('air','空气氧气降至警戒范围 · '+air.toFixed(1)+'%',1)
  if(wet&&do2<55)flag('wet',(e.sun>0?'白天':'夜间')+'溶氧偏低 · '+do2.toFixed(1)+'%',2)
  if(g.rows.at(-1)?.[0]===n){
   if(force)sampleChain214(g,g.rows.at(-1),n,flag,true)
   return
  }
  if(!record&&prior===g.events.length&&!lowAir&&!lowWater)return
  const [grass,r,f,fish,duck,deer]=stats(),small=activeTaxa()
  const row=[n,air,do2,grass,r,f,fish,w.algae,e.silt||0,e.lakeN||0,e.temp,humidity(),e.ground,e.lake,wet?e.waterTemp:null,100*(e.bloom||0),e.co2,small.size,q?(q.branchTag?branchMass(q):focusValue(q.focus)):null,100*supportPower(),w.soil,duck,deer,40*(e.flux?.benthic||0),effectiveLight()]
  const first=g.rows[0]
  const point=row.map(v=>Number.isFinite(v)?Math.round(v*100)/100:null)
  if(lowAir)g.airPoint=point
  if(lowWater)g.waterPoint=point
  if(!record&&prior===g.events.length)return
  sampleChain214(g,point,n,flag,force||n%40===0)
  habitatSample25(g,point,n,q)
  g.rows.push(point)
  if(first?.[2]!=null&&!wet)flag('dry','湖水不足，水面消失',13)
  if(wet&&lakeState()==='藻华')flag('bloom','出现藻华 · 藻量 '+w.algae.toFixed(1),7)
  if(wet&&lakeState()==='藻华衰退')flag('crash','藻华衰退，检查底泥耗氧',23)
  if(wet&&waterLitter()>lakeSize()*.42)flag('silt','底泥有机物堆积 · '+waterLitter().toFixed(1),8)
  if(wet&&fish&&w.algae<6)flag('algae','锦鲤饵料偏少 · 藻量 '+w.algae.toFixed(1),7)
  if((r||deer)&&grass<28)flag('grass','草量低于 28 · 余 '+grass,3)
  if(f&&r<5)flag('rabbit','狐狸猎物少于 5 只 · 余 '+r,4)
  if(e.co2<24)flag('carbon','二氧化碳储量低于 24',16)
  if(first)for(const k of [4,5,6,21,22,18])if(first[k]>0&&row[k]<.01)flag('lost'+k,metrics193[k]+'归零',k)
  const hungry=w.web.patches.find(a=>a.hungry>=1&&!lakeTaxa214.includes(a.k))
  if(hungry)flag('hungry',webName(hungry.k)+'持续缺食',17)
  const stressed=creatures().find(a=>a.strain>.45&&a.risk>.62)
  if(stressed)flag('stress',kinds[kind(stressed)]+'承压 · '+stressed.limiting,kind(stressed)===2?14:10)
  if(q?.tier===3){
   const risk=alerts().find(a=>a.risk===2)
   if(risk){flag('danger','危机 · '+risk.label+' '+risk.x,1);g.crisis=risk.label+' '+risk.x+'。'+risk.tip}
  }
 }
 capture(0)
 if(w.study.twin)withControl(w.study.twin,()=>capture(1))
}
function finish193(status,reason=''){
 const t=w.trial193
 if(!t?.live)return
 sample193(true)
 t.live=false;t.status=status;t.reason=reason
 const q=w.study.active
 if(q){
  t.missing=q.targets.filter(id=>focusValue(id)<.01).map(subjectName)
  if(q.branchTag)t.branch=[w.review.verification?.['tag'+q.branchTag]||0,verificationDays(q)]
 }
 if(w.mode===7)t.advance=w.review.long.advance
 if(reason)delete w.failed193
}
function advice193(t,g){
 const rows=g.rows,last=rows.at(-1),has=k=>g.events.some(a=>a[1]===k),tips=[]
 const add=(k,text)=>tips.push([k,text])
 const why=t.reason||t.missed25?.reason||''
 // Compare measurements at the loss with observations two days earlier.
 // A low prey count is a lead for an experiment, never proof of cause.
 const target=g.species25?.target
 const lost=target?.lost
 if(lost!=null&&Number.isFinite(lost)){
  const at=rows.find(r=>r[0]===lost),prior=rows.find(r=>r[0]>=lost-80&&r[0]<lost)
  const k=target.kind
  const change=(j,name,unit='')=>Number.isFinite(prior?.[j])&&Number.isFinite(at?.[j])?
   name+' '+prior[j]+' → '+at[j]+unit:''
  if(prior&&at){
   let col=production25+5,food='',tip=''
   const water=['a2','a3','t20','t22','t23','t24','t25','t5','t11','t7','p7'].includes(k)
   if(k==='a1'){col=4;food=change(4,'兔子',' 只');tip='先保持狐群数量不变，延长兔群恢复时间，再测一次。'}
   else if(k==='a0'||k==='a4'){col=3;food=change(3,'草量');tip='只增加可到达的草地，复测草量低谷和饥饿记录。'}
   else if(['t23','t22','t24'].includes(k)){
    col=chainBase214+1
    food=[change(chainBase214,'水蚤'),change(col,'斑马鱼'),change(chainBase214+2,'青鳉')].filter(Boolean).join('，')
    tip='先让饵料种群繁殖一轮，保持猎手数量不变再封闭。'
   }else if(['t20','t25'].includes(k)){col=chainBase214;food=change(col,'水蚤');tip='只延长水蚤恢复期，复测仔鱼能否成年。'}
   else if(k==='t2'){col=chainBase214+6;food=change(col,'蚜虫');tip='暂缓投放瓢虫，先观察寄主上的蚜虫能否恢复。'}
   else tip='对照同一时刻的损失记录，只调整一个超出适生范围的条件再试。'
   const details=[food,change(water?14:10,water?'水温':'气温',' °C'),change(water?2:1,water?'溶氧':'气氧','%')].filter(Boolean).join('，')
   if(details)add(food?col:production25+5,'第 '+day193(prior[0])+' 至 '+day193(lost)+' 天，'+details+'。'+tip)
  }
 }
 for(const {col,text} of chainAdvice214(g))add(col,text)
 for(const a of (g.losses||[]).filter(a=>why.includes(a.name)||a.name==='锦鲤'&&why.includes('鱼群')||t.subject===a.name||t.missing?.includes(a.name))){
  if(a.reason==='达到寿命')add(a.k,a.name+'有 '+a.count+' 只达到寿命。查看动物名册中的年龄结构，保留不同代的幼体和成年配偶。')
  if(a.reason==='被狐狸捕食')add(4,'已记录 '+a.count+' 次狐狸捕食兔子。增加灌丛掩护，待兔群产生下一代再封闭。')
  if(a.reason==='能量耗尽')add(a.k,a.name+'有 '+a.count+' 只耗尽能量。检查食物分布和取食距离，减少同一区域竞争。')
  if(a.reason.startsWith('环境压力'))add(a.k,a.name+'首次因累积环境压力死亡时，'+a.info+'。先调整附近微环境，再重新测量。')
 }
 if(t.branch&&t.branch[0]<t.branch[1]&&why)add(18,'复核只记录到 '+t.branch[0]+' 天，需要 '+t.branch[1]+' 天。先恢复指定分支，确认它在当前球繁殖后再封闭。')
 if(t.missing?.length&&g===t.groups[0]&&/种群/.test(why))add(18,'终点缺少 '+t.missing.join('、')+'。先恢复它们依赖的食物或寄主，再从仓库补回。')
 if(t.advance!=null&&t.advance<4&&why)add(17,'连续更新 '+t.advance+' / 4 代。查看演化树，保留可繁殖成体与幼体，避免在繁殖窗口前收集亲代。')
 if(/危机/.test(why)&&g.crisis)add(1,g.crisis)
 if(/鱼群|锦鲤/.test(why)||has('wet')||has('dry')){
  if(has('dry')||last[13]<43)add(13,'湖水只剩 '+last[13]+'。先注水，降低灌排取水量，确认撤除辅助后湖面仍在。')
  if(has('wet')){
   const before=k=>g.events.some(a=>a[1]===k&&a[0]<g.wetAt)
   const bloom=g.events.find(a=>a[1]==='bloom'),crash=g.events.find(a=>a[1]==='crash')
   const chain=before('bloom')&&before('crash')&&bloom[0]<crash[0]&&rows.some(r=>r[0]>=crash[0]&&r[0]<=g.wetAt&&r[23]>rows[0][23])
   add(2,(chain?'低谷前记录到藻华、衰退和底泥耗氧增加，分解可能加重缺氧。':'')+'溶氧最低 '+g.minWet.toFixed(2)+'%。先减小鱼群负荷，保留水草，复测夜间最低值能否保持在 55% 以上。')
  }
  if(has('algae'))add(7,'鱼群在藻量低于 6 时仍有摄食需求。先暂停放鱼，检查透光与水中养分，再观察藻量能否恢复。')
  if(/鱼群|锦鲤/.test(why)){
   const vals=rows.map(r=>r[14]).filter(Number.isFinite)
   if(vals.length)add(14,'记录水温 '+Math.min(...vals)+'–'+Math.max(...vals)+' °C，锦鲤基础适温 14–26 °C。'+(vals.some(v=>v<14||v>26)?'检查昼夜温差和水温设定。':'优先核对溶氧、饵料和年龄。'))
  }
 }
 if(has('grass')||/草量/.test(why))add(3,'草量 '+rows[0][3]+' → '+last[3]+'。先分散兔、鹿，补种草丛，等草量回到 28 以上再观察两个昼夜。')
 if(has('rabbit')||/兔|狐狸/.test(why)&&last[4]<5)add(4,'兔群 '+rows[0][4]+' → '+last[4]+'，狐狸剩 '+last[5]+'。猎物偏少时先减少狐狸，待兔群恢复至 5 只以上再配对。')
 if(has('air'))add(1,'气氧最低 '+g.minAir.toFixed(2)+'%。检查光照与枯落物负荷，逐步降低外部换气功率，观察停机后气氧能否保持 17% 以上。')
 if(has('carbon'))add(16,'碳源偏低会限制光合作用。先暂停加种，观察呼吸释放的二氧化碳能否补回。')
 if(has('bloom')||has('silt'))add(8,'分批收集过密藻类，减少径流养分输入。底泥较多且缺氧时，暂缓增加分解者。')
 if(has('stress'))add(10,'在生态图层核对受压物种的活动区，优先调整遮阴和水源。对照研究保留原定实验变量。')
 if(/分解者|小型生物|初级消费者/.test(why)||has('hungry'))add(17,'食物网需要至少 3 种小型生物。先建生产者，再搭配初级消费者和分解者。水虱取食底泥，蚯蚓依赖陆地枯落物。')
 if(/生产者|植被|栽植/.test(why))add(24,'先建立稳定植被或藻群。草丛需要至少 7 小时有效光照，检查树冠遮阴和根区土水。')
 if(why&&g===t.groups[0]&&t.groups[1]&&why.includes('对照'))add(1,'中断来自对照组，切到对照组检查危机指标。')
 if(!tips.length&&why)add(18,'核对终点条件和目标种群。当前记录不足以定位诱因，下一轮只改一个条件，并保留对照组。')
 return tips
}

function review193(t=w.trial193||w.failed193,preview=false,i=t.reason?.includes('对照')&&t.groups[1]?1:0){
 const g=t.groups[i],rows=g.rows.slice()
 for(const p of [g.airPoint,g.waterPoint])if(p&&!rows.some(r=>r[0]===p[0]))rows.push(p)
 rows.sort((a,b)=>a[0]-b[0])
 const last=rows.at(-1),plan=t.plan?.[i]||[],esc=escapeText
 const tips=advice193(t,g),other=w.failed193===t?w.trial193:w.failed193
 const pick=t.reason?.includes('对照')&&i===0&&t.groups[1]
 const ask=!preview&&t===w.trial193&&w.wait25?.phase==='choose'
 const actions=ask?{决定下一步:offerDecision25}:{生态图层:fieldPanel,食物网:()=>foodPanel(4),环境台:climateConsole}
 if(!preview&&other&&other!==t)actions[other===w.trial193?'本轮实验':'上次中断']=()=>review193(other)
 const buttons=t.groups.map((_,j)=>'<button data-group193="'+j+'" class="'+(i===j?'go':'')+'">'+(j?'对照组':'实验组')+'</button>').join('')
 const ranges=metrics193.map((name,k)=>k&&rows.some(r=>r[k]!=null)?'<option value="'+k+'">'+name+(k===18&&t.subject?' · '+esc(t.subject):'')+'</option>':'').join('')
 const event=(n,msg,k)=>'<button data-k193="'+Number(k)+'" data-n193="'+Number(n)+'"><b>第 '+day193(n)+' 天</b> '+esc(msg)+'</button>'
 const causes=(g.losses||[]).filter(a=>t.reason&&(t.reason.includes(a.name)||a.name==='锦鲤'&&t.reason.includes('鱼群')||t.subject===a.name||t.missing?.includes(a.name)))
 const summary=causes.length?'<div class="trCause">相关损失记录　'+causes.map(a=>esc(a.name)+' · '+esc(a.reason)+' × '+Number(a.count)).join('，')+'</div>':''
 const timeline=g.events.map(([n,key,msg,k])=>[n,msg,k])
 for(const a of g.losses||[])timeline.push([a.n,a.name+' · '+a.reason+(a.info?'（'+a.info+'）':'')+(a.count>1?' · 首次，累计 '+a.count+' 次':''),a.k])
 if(g.wetAt!=null)timeline.push([g.wetAt,'溶氧低谷 '+g.minWet.toFixed(2)+'%',2])
 if(g.airAt!=null)timeline.push([g.airAt,'气氧低谷 '+g.minAir.toFixed(2)+'%',1])
 timeline.sort((a,b)=>a[0]-b[0])
 wide(preview?'预演曲线':t.missed25?'课题未达标 · '+esc(t.status):t.reason?'实验中断 · 失败复盘':'实验复盘 · '+esc(t.status),
 guide209.interrupted(t,preview)+'<div id="trace193"><div class="trStatus"><strong>'+esc(t.title)+'　'+day193(last[0])+' / '+Number(t.goal)+' 天</strong>'+
 (t.missed25?'<p>第 '+day193(t.missed25.tick)+' 天未达标 · '+esc(t.missed25.reason)+'，观察与课题分别记录。</p>':t.reason?'<p>中断条件　'+esc(t.reason)+(pick?' · 请切换至对照组':'')+'</p>':'')+
 (t.legacy?'<p>旧档续接，仅展示升级后取得的记录。</p>':'')+'</div>'+
 outcomes25(t,i)+summary+'<div class="trHead">'+(t.groups.length>1?buttons:'')+'<select id="metric193" aria-label="曲线指标">'+ranges+'</select></div>'+
 '<div id="plot193"></div><input id="seek193" type="range" aria-label="采样时间" min="0" max="'+(rows.length-1)+'" value="'+(rows.length-1)+'"><div id="values193"></div>'+
 '<p class="muted">'+(preview?'预演为单次模拟，封闭后在「实验追踪」查看对比。':plan.length?'虚线为预演，按封闭后经过的时间对齐。'+(t.changed?'起点或设置已变化，差异包含准备阶段的影响。':'只比较重合采样点。'):'本轮没有匹配的预演。封闭前运行同一课题的预演可自动对比。')+'</p>'+
 balance194(g)+((g.since194||0)>t.offset?'<small>年龄记录从第 '+day193(g.since194)+' 天开始</small>':'')+popCards194(g.current194,g.initial194,false)+
 '<div class="trCols"><section><b>实测时间线 · 点击定位</b>'+timeline.map(a=>event(...a)).join('')+event(last[0],t.missed25?t.status:t.reason||t.status,0)+'</section>'+
 '<section><b>可能诱因与调整建议</b>'+tips.map(([k,v])=>'<button data-k193="'+k+'">'+esc(v)+'</button>').join('')+
 (!tips.length?'<p>暂未捕捉到明显异常。</p>':'')+'<small>先后次序只能提供线索。每次改变一项条件，再做对照。</small></section></div></div>',actions)
 all('[data-group193]').forEach(b=>b.onclick=()=>review193(t,preview,+b.dataset.group193))
 const sel=$('#metric193'),slider=$('#seek193'),plot=$('#plot193')
 const available=k=>sel.querySelector('option[value="'+k+'"]')
 const preferred=t.missed25&&g===t.groups[0]?g.events.find(e=>e[1]==='missed25')?.[3]||18:/草量/.test(t.reason)?3:/兔/.test(t.reason)?4:/狐狸/.test(t.reason)?5:/鱼群|锦鲤/.test(t.reason)?6:/种群|分支/.test(t.reason)?18:tips[0]?.[0]||2
 sel.value=available(preferred)?preferred:1
 const lookup=new Map(plan.map(r=>[r[0],r]))
 if(plan.length){
  const common=rows.findLastIndex(r=>lookup.has(r[0]))
  if(common>=0)slider.value=common
 }
 function draw(){
  const k=+sel.value,points=rows.concat(plan).map(r=>r[k]).filter(Number.isFinite)
  const min=Math.min(...points),max=Math.max(...points),pad=Math.max(.5,(max-min)*.12)
  const bottom=[10,14].includes(k)?min-pad:Math.max(0,min-pad),top=max+pad,from=rows[0][0],to=Math.max(from+1,last[0],plan.at(-1)?.[0]||0)
  const x=n=>54+628*(n-from)/(to-from),y=v=>15+(top-v)*133/(top-bottom)
  function path(data,color,dash){
   let start=true,d=''
   for(const r of data){
    if(!Number.isFinite(r[k])){start=true;continue}
    d+=(start?'M':'L')+x(r[0]).toFixed(2)+' '+y(r[k]).toFixed(2);start=false
   }
   return '<path d="'+d+'" fill="none" stroke="'+color+'" stroke-width="2.6" '+(dash?'stroke-dasharray="6 4"':'')+'/>'
  }
  const diffs=[];let peak=0,peakAt=0
  for(const r of rows){const v=lookup.get(r[0])?.[k];if(Number.isFinite(v)&&Number.isFinite(r[k])){const d=Math.abs(v-r[k]);diffs.push(d);if(d>peak){peak=d;peakAt=r[0]}}}
  let svg='<svg viewBox="0 0 704 176" aria-label="按实验天数绘制的趋势">'
  for(let j=0;j<3;j++){
   const v=bottom+(top-bottom)*j/2
   svg+='<path stroke="#cadbd5" d="M54 '+y(v)+'h628"/><text x="47" y="'+(y(v)+4)+'" text-anchor="end">'+v.toFixed(1)+'</text>'
  }
  const threshold=({1:17,2:55,3:28,4:5,7:6,16:24})[k]
  if(threshold&&threshold>bottom&&threshold<top)svg+='<path stroke="#a94e44" stroke-dasharray="3 4" d="M54 '+y(threshold)+'h628"/><text x="680" y="'+(y(threshold)-4)+'" text-anchor="end" fill="#923f32">警戒 '+threshold+'</text>'
  if(t.missed25&&t.missed25.tick>=from&&t.missed25.tick<=to){
   const x0=x(t.missed25.tick)
   svg+='<path stroke="#c95135" stroke-width="2" stroke-dasharray="5 3" d="M'+x0+' 11v139"/><text x="'+Math.min(x0+4,586)+'" y="14" fill="#963517" font-size="12">课题未达标</text>'
  }
  svg+=path(rows,'#126a5b',false)+path(plan,'#be6614',true)+'<line id="needle193" y1="10" y2="151" stroke="#243f42" stroke-dasharray="3 3"/><circle id="pt193" r="4" fill="#126a5b"/><text x="54" y="168">'+day193(from)+' 天</text><text x="682" y="168" text-anchor="end">'+day193(to)+' 天</text></svg>'
  plot.innerHTML='<div class="trLegend"><b>'+(preview?'预演':'实测')+'　'+metrics193[k]+'</b>'+(plan.length?'<span>┄ 预演 · 平均绝对偏差 '+(diffs.length?(diffs.reduce((a,b)=>a+b,0)/diffs.length).toFixed(2):'—')+ (peak?' · 最大 '+peak.toFixed(2)+'（第 '+day193(peakAt)+' 天）':'')+'</span>':'')+'</div>'+svg
  slider.oninput=()=>{
   const r=rows[+slider.value],v=lookup.get(r[0])?.[k],a=r[k]
   for(const attr of ['x1','x2'])$('#needle193').setAttribute(attr,x(r[0]))
   $('#pt193').setAttribute('cx',x(r[0]));$('#pt193').setAttribute('cy',a==null?-10:y(a))
   $('#values193').textContent='第 '+day193(r[0])+' 天　'+(preview?'预演 ':'实测 ')+(a??'—')+(plan.length?'　预演 '+(v??'—')+(v!=null&&a!=null?'　偏差 '+(a-v).toFixed(2):''):'')
  }
  plot.querySelector('svg').onclick=e=>{
   const rect=e.currentTarget.getBoundingClientRect(),at=from+((e.clientX-rect.left)*704/rect.width-54)*(to-from)/628
   locate(at)
  }
  slider.oninput()
 }
 function locate(n){
  slider.value=rows.reduce((j,r,h)=>Math.abs(r[0]-n)<Math.abs(rows[j][0]-n)?h:j,0)
  slider.oninput()
 }
 sel.onchange=draw;draw()
 all('[data-k193]').forEach(b=>b.onclick=()=>{
  if(available(+b.dataset.k193))sel.value=b.dataset.k193
  draw();if(b.dataset.n193!=null)locate(+b.dataset.n193)
  plot.scrollIntoView({block:'nearest'})
 })
}

// Appended columns keep V1.9.3+ plots readable. These are observations, not
// promises that a species, an experimental endpoint or a whole system survived.
const production25=metrics193.length
metrics193.push('生产者总量','枯落物','实际辅助负荷 %','配套种群最低存量','可用养分','目标数量','本轮后代成年数')
function curve25(id){
 const known={p0:3,a0:4,a1:5,a2:6,algae:7,a3:21,a4:22}
 const i=id?.[0]==='t'?chainTaxa214.indexOf(+id.slice(1)):-1
 return known[id]??(i<0?(id===w.study.active?.focus?18:production25+3):chainBase214+i)
}
function habitatSample25(g,point,n,q){
 const live=new Map()
 let energy=hasLake()?Math.max(0,w.algae):0
 function count(id,x){if(x>0)live.set(id,(live.get(id)||0)+x)}
 count('algae',energy)
 for(const a of w.plants){energy+=Math.max(0,a.b);count('p'+plantType(a),a.b)}
 for(const a of w.web.patches)count('t'+a.k,a.b)
 for(const a of creatures())count('a'+rootType(a),1)
 point[production25]=+energy.toFixed(2)
 point[production25+1]=+w.waste.toFixed(2)
 point[production25+2]=+(100*supportLoad()).toFixed(1)
 if(q?.tier>=2&&!q.branchTag){
  const refs=q.targets.filter(id=>id!==q.focus)
  if(refs.length)point[production25+3]=+Math.min(...refs.map(id=>focusValue(id))).toFixed(2)
 }
 point[production25+4]=+(w.soil+(w.env.ammonium||0)).toFixed(2)
 const seen=g.species25??={start:n,initial:[...live].filter(([,v])=>v>=.01).map(([id])=>id),lost:{},missing:[]}
 seen.missing=seen.initial.filter(id=>(live.get(id)||0)<.01)
 for(const id of seen.missing)seen.lost[id]??=n
 seen.assisted||=!!w.review?.audit?.used||point[production25+2]>0
 seen.seasons=(seen.seasons||0)|(w.ctrl.seasons?1<<season():0)
 if(!q||q.focus==='algae')return
 const id=q.focus,animal=id[0]==='a',plant=id[0]==='p',k=+id.slice(1)
 const obs=seen.target??={since:n,kind:id,startId:animal||plant?w.id:w.web.next}
 const branch=q.branchTag?(animal?w.evo.nodes:w.succ.novel||[]).find(x=>x.tag===q.branchTag):null
 let countNow=0,adults=0
 const cohort=animal?creatures():plant?w.plants:w.web.patches
 const stages=animal||!plant&&(school214(k)||!!insectStages(k))
 for(const a of cohort){
  if(q.branchTag){
   if(!branch||(animal?a.sid:a.novel)!==branch.id)continue
  }else if(animal?rootType(a)!==k:plant?plantType(a)!==k:a.k!==k&&!(k===7&&a.k===8))continue
  countNow++
  if(!(a.id>obs.startId))continue
  if(obs.born==null){
   obs.born=n
   g.events.push([n,'born25',plant?'观测到目标新植株':'观测到目标新一代',production25+5])
  }
  if(stages&&(animal?['成年','老年'].includes(stageOf(a)):school214(k)?!(a.grow214<1):a.stage===adultStage(k)&&!a.winter204))adults++
 }
 obs.begin??=countNow;obs.end=countNow
 obs.unit=animal?'只':plant?'株':'群'
 point[production25+5]=countNow
 if(stages){
  point[production25+6]=adults
  if(adults&&obs.adult==null){
   obs.adult=n
   g.events.push([n,'adult25','本轮目标后代首次成年',production25+6])
  }
 }
 if(countNow===0&&obs.begin&&obs.lost==null){
  obs.lost=n
  g.events.push([n,'last25','本次采样未见目标种群',production25+5])
 }
}
function outcomes25(t,i=0){
 const g=t?.groups?.[i],s=g?.species25,rows=g?.rows||[],end=rows.at(-1)
 if(!s||!Array.isArray(s.initial)||!Array.isArray(s.missing)||!Number.isFinite(end?.[production25]))return '<p class="muted">旧记录缺少生产者或物种采样，暂不判断稳定性与存续。</p>'
 const sample=rows.filter(r=>r[0]>=end[0]-120&&r[production25]!=null)
 const first=sample[0],span=day193(end[0]-first[0])
 // A trough can fall in between the regular chart intervals.
 const recent=[...sample,...[g.airPoint,g.waterPoint].filter(r=>r&&r[0]>=first[0]&&r[0]<=end[0])]
 const min=k=>Math.min(...recent.map(r=>r[k]).filter(Number.isFinite))
 const peak=k=>Math.max(...sample.map(r=>r[k]).filter(Number.isFinite))
 const issue=[]
 if(end[production25]<=.5)issue.push('生产者太少')
 else if(end[production25]<first[production25]*.6)issue.push('生产者下降过快')
 const dips=[]
 const low=(col,threshold,label)=>{
  if(min(col)>=threshold)return
  if(end[col]!=null&&end[col]>=threshold&&sample.at(-2)?.[col]>=threshold)dips.push(label)
  else issue.push(label+'偏低')
 }
 low(1,17,'气氧');low(2,55,'溶氧')
 if(min(1)>=17&&peak(1)-min(1)>4)issue.push('气氧波动大')
 if(end[production25+4]<1&&end[production25+1]>1)issue.push('养分回收不足')
 if(first[2]!=null&&end[2]==null)issue.push('水面消失')
 if(end[production25+1]>first[production25+1]*1.6+8)issue.push('枯落物堆积')
 const duration25=day193(end[0]-s.start)
 const seasons=[0,1,2,3].filter(k=>s.seasons&(1<<k)).length
 const scope=duration25+' 天 · '+(seasons?seasons+' 季':'四季关')
 const status=issue.length?issue.slice(0,2).join('、'):span<2?'仍需观察':dips.length?dips.join('、')+'已回升':'近期平稳'
 const caveat=duration25<24||seasons<4?'，尚未验证完整四季':''
 const obs=s.target
 const phase=obs?.adult!=null?'第 '+day193(obs.adult)+' 天见后代成年':obs?.born!=null?(obs.unit==='株'?'已有新植株':'见新一代，尚未确认成年'):obs?.end?'存续，未见本轮更新':'目标未检出'
 const cohort=obs?'<span>'+escapeText((t.subject||'目标')+' '+obs.begin+' → '+obs.end+' '+obs.unit+' · '+phase)+'</span>':''
 const external=s.assisted||rows.some(r=>r[production25+2]>0)?'曾用辅助':'未测到辅助'
 const name=id=>allIds().includes(id)?subjectName(id):'未记录'
 const missing=s.missing.slice(0,3).map(id=>name(id)).join('、')+(s.missing.length>3?'等':'')
 const gone=Object.keys(s.lost||{}).length
 const note=!s.initial.length?'起始未记录物种':s.missing.length?'未检出 '+missing:gone?'曾有 '+gone+' 种中断，现已恢复':'起始物种均在场'
 const when=s.start?'从第 '+day193(s.start)+' 天起':'封闭起点'
 const summary=escapeText(when+' · '+note)
 const water=Number.isFinite(min(2))?'，溶氧最低 '+min(2).toFixed(1)+'%':''
 return '<div class="outcome25"><div><small>生态稳定 · '+scope+' · '+external+'</small><b>'+status+'</b><span>近 '+span+' 天 · 气氧最低 '+min(1).toFixed(1)+'%'+water+'，生产者 '+first[production25].toFixed(1)+' → '+end[production25].toFixed(1)+caveat+'</span></div>'+
  '<div><small>物种存续 · 按基础种统计</small><b>仍在场 '+(s.initial.length-s.missing.length)+' / '+s.initial.length+' 种</b><span>'+summary+'</span>'+cohort+'</div></div>'
}
const noticed25=new WeakSet()
function offerDecision25(){
 const wait=w.wait25
 if(wait?.phase!=='choose'||!w.closed||dlg.open)return
 noticed25.add(wait)
 const reason=escapeText(wait.reason)
 const choose=keep=>{
  if(w.wait25!==wait)return
  const result=decideStudy25(keep)
  acc=0;last=performance.now()
  if(keep)paused=false
  syncProjects();hud();save('auto')
  if(result==='observed')review193()
  else toast('已恢复计时 · 只观察生态变化，课题仍未达标')
 }
 wide('封闭 '+day193(wait.tick)+' 天 · 课题暂停','<section class="choice25"><b>'+reason+'</b><p>球内仍有生产者，气氧 '+oxygen().toFixed(1)+'%。本轮课题已无法达标，可继续记录生态变化。两种选择都保留课题和曲线，本轮不生成论文或奖励。</p>'+outcomes25(w.trial193)+'<p class="muted">继续观察会保持封闭，'+(w.study.twin?'两组同步':'实验')+'运行至第 '+duration()+' 天。返回后可在实验栏继续决定。</p></section>',
  {['观察至第 '+duration()+' 天']:()=>choose(true),现在开放:()=>choose(false),先看曲线:()=>review193()})
 $('#actions button:first-child').classList.add('go')
}
function decisionHUD25(){
 const wait=w.wait25
 if(!wait)return
 const pending=wait.phase==='choose'
 $('#seal').textContent=pending?'决定下一步':'结束观察并开放'
 $('#goal').textContent=pending?'课题暂停':'仅观察 · 课题未达标'
 $('#detail').textContent='第 '+day193(wait.tick)+' 天 · '+wait.reason
 if(pending&&!noticed25.has(wait)&&!dlg.open)queueMicrotask(()=>{if(w.wait25===wait&&!noticed25.has(wait))offerDecision25()})
}
