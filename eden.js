
// One snapshot per tray. Never rescore inside sort or on animation frames.
function suggest20(id,L){
 const q=w.study.active?.uid===w.lab.tracked?w.study.active:null
 const goal=q?.targets?.includes(id),missing=goal&&quantity(id)<.035
 const species=id==='algae'||/^[pat]\d+$/.test(id)
 if(!species){
  const needsWater=q?.water||[1,2].includes(w.mode)
  const score=id==='water'&&!hasLake()&&needsWater?95:id==='climate'&&q&&researchTasks(q).some(x=>!x[0]&&x[2]==='apply')?85:id==='web'&&w.mode===4?60:0
  return {score,label:score?'优先推荐':''}
 }
 const k=+id.slice(1),a=id[0]==='a'&&id!=='algae',t=id[0]==='t',algae=id==='algae',root=a&&k>=5?k-5:k
 const count=algae?Math.round(w.algae):a?L.pop[k]:t?L.patches[k]:L.plants[k]
 const cap=algae?Math.round(lakeSize()):a?Math.max(0,L.animal[root]-(root<2?L.pop[k>=5?root:root+5]:0)):t?L.tiny[k]:L.seedlings[k]
 const water=needWater(id)
 const shoreBreather=t&&airHunter211(k)
 const submerged=water&&id!=='a3'&&id!=='t8'&&!shoreBreather
 const temp=submerged?w.env.waterTemp:w.env.temp
 const [,lo,hi]=t?taxa[k].slice(1):tolerances[a?k:algae?9:k+7]
 const lots=stockpile().filter(l=>l.base===id)
 const food=a?['先恢复草地','先建立稳定兔群','先恢复藻类和水蚤','补足浅水食物','先恢复乔木和草地'][root]:t?taxa[k][7]:'检查土壤和光照'
 const unit=algae?' 藻量':a?' 只':t?' 群':' 株'
 let label='适宜投放',score=15,why='环境与承载量允许，按需引入'

 const locked=a&&(k>=5?rank()<introductions[k-5].level:!has('duck')&&k===3||!has('deer')&&k===4)
 const blocked=water&&!hasLake()?'需要先建立水域':locked?'尚未解锁':!canEditBall(w)?'实验或结算期间不可投放':intakeReason(id,L)
 const lowO=submerged&&wetOxygen()<(t?taxa[k][4]:55)
 const lowAir=shoreBreather&&oxygen()<16
 const predator=t&&k>=22&&k<=24
 const target=cap>0?Math.max(1,Math.floor(.72*cap)):0
 if(blocked){score=-100;label='无法投放';why=blocked}
 else if(temp<lo||temp>hi||lowO||lowAir||a&&!canStock(k)||!t&&!a&&plantStress(algae?2:k)>.33||t&&!water&&(humidity()<taxa[k][4]||humidity()>taxa[k][5])){
  score=-60;label='暂缓投放';why=lowAir?'空气氧气偏低':lowO?'溶氧不足':temp<lo?'温度偏低':temp>hi?'温度偏高':'环境压力较高，核对湿度、光照与水分'
 }else if(!cap||count>=cap){score=-45;label='暂缓投放';why=cap?'已达建议容量，先观察或适量收集':food}
 else if(count>=target&&count>0||a&&root===1&&L.foodStress194[1]<Math.max(2,1+L.pop[1]+L.pop[6])||w.ctrl.seasons&&season()===2&&lo>8){
  score=1;label='谨慎投放';why=count>=target?'接近建议容量，先观察变化':root===1&&a?'兔群可能不足以支撑新增捕食者':'临近冬季，留意低温'
 }else{
  const support=q?.targets?.some(x=>({'a0':['p0','p11'],'a1':['a0','p0'],'a2':['algae','t5'],'t1':['p11','p10'],'t2':['t1','p11']})[x]?.includes(id))
   const fishSchool=L.patches[25]||L.patches[20]
   const waterGap=!count&&hasLake()&&(id==='p7'&&(fishSchool||L.patches[23])||id==='t5'&&(fishSchool||L.patches[23]&&w.web.patches.some(a=>a.k===23&&a.grow214<.52))||id==='algae'&&(w.pond.length||L.patches[5]||fishSchool))
  const gap=waterGap||!count&&((!w.plants.length&&id==='p0')||(w.waste>12&&[3,4].includes(k)&&t&&!activeTaxa().has(3)&&!activeTaxa().has(4)))
  score=(missing?85:support&&!count?68:gap?57:goal?40:15)+(lots.length?6:0)+(q?.focus===id?4:0)
  if(score>=35){label='优先推荐';why=missing?'追踪课题尚缺此种群':support?'先建立课题所需的食物基础':gap?'补足食物网缺口':'课题相关，可少量补充'}
 }
 const hint=stockAdvice201(id,L)
 if(hint&&!blocked){
  if(score>=0){score=1;label='先观察'}
  why=score===-60?why+'。'+hint:hint
 }
 if(predator&&score>5)why='先放 1 群，观察小鱼能否持续补充。'
 return {score,label,why:(goal&&score<10?'课题相关，但':'')+why,count,unit,cap,add:score>5?Math.max(0,Math.min(target-count,predator?1:Math.ceil(cap*.18))):0,temp,water,submerged,stock:lots.map(lotSize).join('、')}
}
function hover20(b,id,h){
 if(!h.unit)return
 b.removeAttribute('title')
 let timer,tip,held=false
 function close(){clearTimeout(timer);tip?.remove();tip=null}
 function open(){
  close()
  if(!b.isConnected||!b.getClientRects().length)return
  h=suggest20(id,limits());const [type,range,help]=description(id),guide=fieldGuide[id]
  learned20('tip');tip=document.createElement('aside');tip.className='tip20';tip.setAttribute('role','tooltip')
  const reading=h.submerged?'溶氧 '+wetOxygen().toFixed(0)+'%':h.water?'空气氧气 '+oxygen().toFixed(1)+'%':'湿度 '+humidity().toFixed(0)+'% · 土水 '+Math.round(w.env.ground)
  tip.innerHTML=plate(id)+'<b>'+subjectName(id)+'</b><br><i>'+guide[1]+'</i><p>'+type+' · '+range+'<br>'+help+'</p><p>'+(h.submerged?'水温':'气温')+' '+h.temp.toFixed(1)+' °C · '+reading+'<br>当前 '+h.count+h.unit+' · 建议容量 '+h.cap+h.unit+'<br>本次建议补充 '+h.add+h.unit+(h.stock?'<br>仓库已有 '+h.stock+'，优先调入':'')+'</p><strong>'+h.label+' · '+h.why+'</strong>'
  document.body.appendChild(tip)
  const r=b.getBoundingClientRect(),y=r.top-tip.offsetHeight-9
  const side=y<78&&innerWidth>tip.offsetWidth*2+r.width+24
  const x=side?(r.left>innerWidth/2?r.left-tip.offsetWidth-12:r.right+12):r.x
  tip.style.left=clamp(x,6,innerWidth-tip.offsetWidth-6)+'px'
  tip.style.top=clamp(side?r.top-tip.offsetHeight*.55:y,6,innerHeight-tip.offsetHeight-6)+'px'
 }
 b.onpointerenter=e=>{if(e.pointerType!=='touch')timer=setTimeout(open,300)}
 b.onpointerleave=b.onblur=close
 b.onfocus=()=>{if(b.matches(':focus-visible'))timer=setTimeout(open,300)}
 b.onpointerdown=e=>{close();held=false;if(e.pointerType==='touch')timer=setTimeout(()=>{held=true;open()},480)}
 b.onpointercancel=close
 b.onpointerup=()=>clearTimeout(timer)
 b.addEventListener('click',e=>{if(held){e.stopImmediatePropagation();held=false}else close()},true)
}
function clearTip20(){document.querySelectorAll('.tip20').forEach(el=>el.remove())}
document.addEventListener('pointerdown',clearTip20,true)
document.addEventListener('scroll',clearTip20,true)


// Store milestones on the shared lab. Older saves opt in from the handbook.
function learned20(key){
 const progress=w?.lab?.learn20
 if(progress&&!progress[key]){progress[key]=true;hud()}
}
document.addEventListener('click',event=>{
 const key=event.target.closest('#season,#foodWeb,#papers,#analytics,#mail198')?.id
 if(key)learned20(key)
},true)
function tour20(){
 const p=w.lab.learn20
 if(!p||p.done)return null
 const plant=['p0','p12','p3','p4','p9'][w.ctrl.target]||'p0'
 const started=w.plants.some(a=>a.b>.08)||w.algae>.5
 const rows=[
 [p.view,'观察 · 拖动视角或滚轮缩放','view'],
 [p.season||started,'造景 · 查看环境台与气候目标','environment'],
 [hasLake()||started||w.ctrl.target===2,'造景 · 注水建立水域','water'],
 [p.preset||started,'造景 · 填入参考值并应用','climate'],
 [started||!inRange(w.env.ground,...climates[w.ctrl.target][3]),'土水 '+Math.round(w.env.ground)+'，目标 '+climates[w.ctrl.target][3].join('–')+(w.ctrl.soilOn?' · '+(paused?'恢复运行':'等待稳定'):' · 检查灌排'),w.ctrl.soilOn?'wait':'environment'],
 [p.tip,'建群 · 悬停查看物种需求',plant],
 [started,'建群 · 在绿色区域投放生产者',plant],
 [p.foodWeb,'平衡 · 查看食物网与搭配建议','web'],
 [p.forecast,'实验 · 查看封闭预演','forecast'],
 [p.report,'实验 · 完成一次封闭实验',problem()? (w.mode===3?plant:'study'):'seal'],
 [p.papers||p.mail198,'实验 · 查看研究室或投稿进度','papers']]
 if(problem()&&w.mode!==3&&rows.slice(0,-2).every(t=>t[0]))return null
 if(rows.every(row=>row[0])){p.done=true;return null}
 return rows
}


// Suggestions read live state. Never place animals or change settings from a hint.
function stockAdvice201(id,q){
 const rabbits=q.pop[0]+q.pop[5],foxes=q.pop[1]+q.pop[6]
 if((id==='t20'||id==='t22'||id==='t23'||id==='t24'||id==='t25')&&hasLake()){
  const k=+id.slice(1),mass=q.biomass203
  if(k===20||k===25){
   if(mass[5]<.4&&w.algae<5)return '先让藻类和水蚤恢复，给'+webName(k)+'留出食物。'
   if(mass[5]<.4&&mass[k]>.2)return '现有水蚤偏少，幼鱼可能缺食。先等水蚤恢复再补鱼。'
   if(k===25&&!q.plants[7])return '先在浅水种水草，为青鳉附卵和躲避捕食留出空间。'
  }else{
   const crowd=q.patches[22]+q.patches[23]+q.patches[24]
   if(k===24&&w.garden.haze>48)return '水体太浑，翠鸟很难看清鱼。先恢复水草，减少翻泥。'
   if(!q.tiny[k]&&q.supply[k]>=1)return '先检查水域面积、空气与水中氧气。可用空间或适生条件不足。'
   if(q.supply[k]<q.patches[k]+1){
    if(k===24)return '先在清澈水域养稳青鳉或斑马鱼，米虾也能补充食物。'
    if(!enabledLife(128)&&q.pop[2])return '当前模式保护锦鲤和鸭。先养稳青鳉或斑马鱼，再引入捕食者。'
    return k===23?'先在水草旁养稳小鱼，狗鱼更容易吞下小鱼，不捕成鸭。':'先让鱼群稳定繁殖。幼鸭偶尔才会被捕，不能支撑水獭。'
   }
   const past=w.web.days.at(-3)?.mass
   if(past&&past[25]!=null&&past[20]+past[25]>.6&&mass[20]+mass[25]<(past[20]+past[25])*.75)return '小鱼生物量较前几天减少超过四分之一，先留出庇护和恢复时间。'
   if(crowd&&q.supply[k]<q.patches[k]+1.5)return '已有 '+crowd+' 群食鱼动物共享猎物，先确认小鱼能持续补充。'
  }
 }
 if(id==='a2'&&hasLake()&&enabledLife(8)&&w.env.waterTemp<18)
  return '锦鲤产卵需要水温达到 18°C，当前 '+w.env.waterTemp.toFixed(1)+'°C。'+(w.ctrl.seasons?'等春夏回暖再判断，暂不补鱼。':'若长期偏冷，可在造景台检查水温设置。')
 if(id==='a2'&&q.pop[2]&&q.pop[2]>=q.animal[2])return '现有 '+q.pop[2]+' 条，当前参考容量 '+q.animal[2]+' 条。先等水藻恢复，保持浅岸，暂不补鱼。'
 if(id==='a1'||id==='a6'){
  const f=foxRange205(),hint=huntingAdvice205(f)
  if(hint)return hint
  if(!rabbits)return '球内还没有兔群。先种草、引入兔子，看到幼兔后再考虑狐狸。'
  const needed=Math.max(2,foxes+1)
  if(q.foodStress194[1]<needed||f.available<needed*3&&!f.alternatives)return '可达兔群 '+f.available+' 只，当前食物余量不足。先恢复草场，等兔群回升后再加狐。'
  if(!foxes&&!f.young)return '当前 '+rabbits+' 只兔，尚未见到幼兔。等兔群开始繁殖后，再分次引入同种狐狸。'
  if(foxes>=2&&q.breeding[1]<=foxes)return '已有 '+foxes+' 只狐，当前没有多余的育幼空间。保留食物和活动区域，先观察。'
 }
 if(id==='t2'&&webMass(1)<1.65*(1+q.patches[2]))return '先种三叶草或野花，再建立蚜虫群。等蚜虫恢复后再加瓢虫。'
 if(id==='t1'&&!w.plants.some(aphidHost))return '还没有可取食的宿主，先种三叶草、灌木或野花。'
 if((id==='t3'||id==='t4')&&w.waste<2)return '落叶还不够，等植物长成、枯落物积累后再引入。'
 if((id==='t12'||id==='t13')&&hasLake()&&waterLitter()<2)return '底泥有机物太少，等待水中枯叶积累，暂不补充分解者。'
 return ''
}
