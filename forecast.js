// Both the live trial and its short rehearsal use identical starting conditions.
function changeSeal(){
 w.baseline=stats();w.minimum=w.baseline.slice()
 w.closed=!w.closed
 if(w.closed){delete w.study.failure;w.rain=0;beginReview()}else syncProjects()
 w.streak=0;w.win=false
 if(w.closed)start193(false)
}
function forecastPanel(){
 if(!canEditBall(w))return
 const blocked=problem(),links={环境台:climateConsole,食物网:()=>foodPanel(4),物质循环:cycles}
 if(blocked){
  const missing=w.study.active?researchTasks(w.study.active).slice(0,-1).filter(t=>!t[0]).map(t=>t[1]):[blocked]
  return modal('封闭前检查','<p>请先完成以下准备，再运行预演。</p>'+missing.map(m=>'<p>• '+m+'</p>').join(''),links)
 }
 const owner=w,days=Math.min(duration(),Math.max(3,Math.min(8,Math.ceil(duration()/4)+1)))
 const sim=structuredClone({...w,trial193:null,failed193:null,papers:[],lab:{...w.lab,hold:[]}})
 sim.randomState??=(Math.floor((1+w.seed)*1e7)^Math.round(w.day*40))>>>0
 const groups=[],limit=days*40
 let n=0,result
 modal('封闭预演','<p id="rehearse">正在复制生态球…</p><p>只推演副本，关闭即可取消。</p>')
 const marker=$('#rehearse')
 function observe(i){
  const g=groups[i]??={air:Infinity,carbon:Infinity,lake:Infinity,food:Infinity,day:Infinity,night:Infinity,phase:new Set(),hungry:new Set(),base:stats(),algae:w.algae,wet:hasLake()}
  g.air=Math.min(g.air,oxygen())
  g.carbon=Math.min(g.carbon,w.env.co2)
  if(hasLake()){
   if(enabledLife(8))g.peakTemp201=Math.max(g.peakTemp201??-Infinity,w.env.waterTemp)
   g.lake=Math.min(g.lake,w.env.lake)
   g.food=Math.min(g.food,w.algae)
   const t=(n?w.env.sun:sunlight(w.day))>0?'day':'night'
   g[t]=Math.min(g[t],wetOxygen());g.phase.add(lakeState())
  }
  if(n%10===0||result){
   for(const a of w.web.patches)if(a.hungry>=1)g.hungry.add(webName(a.k))
   g.end=stats();g.last=w.algae;g.dry=!hasLake();g.silt=w.env.silt||0;g.ground=w.env.ground
  }
 }
 function sample(){observe(0);if(w.study.twin)withControl(w.study.twin,()=>observe(1))}
 function frame(){
  if(!dlg.open||!marker.isConnected||w!==owner)return
  const real=globes,start=performance.now()
  try{
   globes=[sim]
   withControl(sim,()=>{
    if(!n){changeSeal();sample()}
    do{result=step();n++;sample()}while(!result&&n<limit&&performance.now()-start<7)
   })
  }finally{globes=real}
  if(!result&&n<limit){
   marker.textContent='模拟进度　'+(n/40).toFixed(1)+' / '+days+' 天'
   return requestAnimationFrame(frame)
  }
  forecasts193.set(owner,sim.trial193);guide209.forecast(owner);learned20('forecast')
  links['预演曲线']=()=>review193(sim.trial193,true)
  const reason=sim.study.failure||'未达成目标'
  wide('封闭预演 · '+(n/40).toFixed(2)+' 天','<div id="forecastResult"><b>'+(result&&result!=='win'?(result==='decide'?'预计需决定是否继续 · ':'预计中断 · ')+escapeText(reason):'预演期内未中断')+'</b>　正式目标 '+duration()+' 天<p class="muted">按当前模式和辅助策略模拟一次。最低值包含起点，短期结果无法保证全程成功。正式球未改变。同一页面内，下次封闭同一课题时自动对比本次预演。</p>'+groups.map(report).join('')+'</div>',links)
 }
 function report(g,i){
  const fmt=v=>isFinite(v)?v.toFixed(1)+'%':'未覆盖'
  const risks=[],water=Math.min(g.day,g.night)
  if(water<55)risks.push('溶氧偏低，先减少鱼群密度，清理过密藻类并保留水草。')
  if(g.air<17)risks.push('空气缺氧，检查有效日照和分解负荷。')
  if(g.carbon<24)risks.push('二氧化碳储量最低 '+g.carbon.toFixed(1)+'，暂缓加种，等待呼吸与分解释放碳。')
  if(g.lake<43&&!g.dry)risks.push('湖水最低 '+g.lake.toFixed(1)+'，封闭前检查水量和灌排取水。')
  if(g.base[3]&&g.peakTemp201<18)risks.push('预演最高水温 '+g.peakTemp201.toFixed(1)+'°C，未达到锦鲤产卵所需的 18°C。短期存活不受此条件限制，长期观察可等春夏回暖。')
  if(g.base[3]&&g.food<6)risks.push('水藻最低 '+g.food.toFixed(1)+'，暂缓加鱼，恢复光照并检查水中养分。')
  if(g.base[2]&&g.end[1]>0&&g.end[1]<5)risks.push('兔群少于 5 只，先恢复草量和兔群，暂缓增加狐狸。')
  if(g.wet&&g.dry)risks.push('水面消失，检查灌排和蒸发。')
  if(g.phase.has('藻华')||g.phase.has('藻华衰退'))risks.push('出现藻华或衰退，控制养分输入，留意底泥耗氧。')
  const group=sim.trial193.groups[i]
  const chain=chainAdvice214(group)
  for(const a of chain)risks.push(a.text)
  const other=[...g.hungry].filter(name=>!chain.some(a=>a.text.startsWith(name)))
  if(other.length)risks.push('曾缺食 · '+other.join('、')+'，请在食物网检查食源。')
  const food=g.base.map((v,k)=>v?['草量','兔','狐','鱼','鸭','鹿'][k]+' '+v+' → '+g.end[k]:'').filter(Boolean)
  if(g.base[0]&&g.end[0]<g.base[0]*.5)risks.push('草量下降过半，减轻放牧压力。')
  if(g.base[1]&&g.base[2]&&!g.end[1])risks.push('兔群消失，狐狸可能断食。')
  if(g.wet)food.push('藻量 '+g.algae.toFixed(1)+' → '+g.last.toFixed(1))
  return '<section class="forecastGroup"><b>'+(i?'对照组':'实验组')+'　最低气氧 '+fmt(g.air)+' · 期末土水 '+Math.round(g.ground)+'</b>'+
   outcomes25(sim.trial193,i)+(g.phase.size?'<p>最低溶氧饱和度　白天 '+fmt(g.day)+'　夜间 '+fmt(g.night)+'</p><p>'+[...g.phase].join(' → ')+' · 期末底泥有机物 '+g.silt.toFixed(1)+'</p>':'')+
   '<p>'+food.join('　')+'</p>'+(risks.length?'<p class="box"><b>优先处理</b>　'+escapeText(risks[0])+'</p>'+(risks.length>1?'<details><summary>其他建议 · '+(risks.length-1)+' 项</summary>'+risks.slice(1).map(x=>'<p>'+escapeText(x)+'</p>').join('')+'</details>':''):'<p>短期内未发现紧急问题，可先观察，无需额外投放。</p>')+balance194(group)+popCards194(group.current194,group.initial194,false)+'</section>'
 }
 requestAnimationFrame(frame)
}
