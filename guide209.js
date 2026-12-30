// Edenborn • orientation. The station stores lesson progress, never a second simulation.
const guide209=(()=>{
 const key='edenborn.intro209'
 let chapter=0
 const lesson=()=>w.lab.training209
 const project=()=>w.lab.projects?.find(q=>q.uid===lesson()?.uid)
 const available=()=>project()||w.lab.projects?.find(q=>q.i===9&&q.tier===0&&q.focus==='a0'&&!q.branchTag)
 const running=()=>lesson()?.uid&&w.study.active?.uid===lesson().uid
 const completed=()=>!!lesson()?.result
 const state=()=>lesson()&&!lesson().off&&(completed()||project())
 const renderBack=()=>library(0)
 const lookup=id=>library209.open(id,renderBack)
 function play(after){
  if(dlg.open)dlg.close()
  hideTray()
  let finished=false
  const end=()=>{if(finished)return;finished=true;redraw=true;after()}
  try{prologue209.play(end)}catch(err){console.warn(err);prologue209.stop();end()}
 }
 function seen(){
  try{localStorage.setItem(key,'seen')}catch{}
 }
 function boot(freshStart){
  matchMedia('(max-width:760px)').addEventListener('change',()=>{hud()})
  document.addEventListener('keydown',e=>{
   if(e.key==='/'&&$('#guide209')&&dlg.open&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey){e.preventDefault();lookup('');return}
   if(e.key!=='/'||e.repeat||e.ctrlKey||e.altKey||e.metaKey||dlg.open||prologue209.active||waterView||scenic||netMode?.keys||e.target.matches?.('input,textarea,select,[contenteditable]'))return
   e.preventDefault();library209.open()
  })
  let returning=!freshStart
  try{if(localStorage.getItem(key)||Object.keys(localStorage).some(k=>/^habitat\.\d+\.manual$/.test(k)))returning=true}catch{}
  if(returning||dlg.open)return
  w.lab.learn20={done:true}
  play(()=>{seen();brief(true)})
 }
 function ready(){
  const candidate=available()
  if(project()&&running())return ''
  if(!canEditBall(w))return '请先完成本球的实验或结算，也可以切换到开放球。'
  if(w.lab.tracked&&w.lab.tracked!==candidate?.uid)return '当前有课题正在追踪。请先在实验栏停止追踪，原课题会保留。'
  if(candidate&&experimentHost(candidate))return '本次实验已开始，请从全站课题返回实验球。'
  if(!candidate&&projectCount()>=projectLimit())return '全站课题名额已满，完成现有研究后可再接取。'
  return ''
 }
 function accept(){
  if(ready())return brief()
  const lab=w.lab
  let q=available()
  if(!q){
   q=makeQuestion(9,0,'a0')
   q.uid=++lab.projectSeq
   lab.projects.push(q)
  }
  if(!project()){
   lab.training209={uid:q.uid}
   lab.learn20={done:true}
  }
  lesson().off=false;lab.hideGuide=false
  if(w.study.active===q){hud();save('auto')}else trackProject(q)
  setFold('monitor',innerWidth<=760,false)
  $('#monitor').scrollTop=0
  if(innerWidth>760)toast('入站研究已接取 · 点金色任务卡定位下一步')
 }
 function brief(first=false){
  const reason=ready(),active=available()
  const body='<div id="brief209"><div class="fieldArt209">'+plate('a0')+'<span>EDEN PROJECT　/　01</span></div>'+
   '<div class="copy209"><b class="tag209">2091　·　伊甸计划研究中心</b><h3>草地能养活几只兔子？</h3>'+
   '<p>研究员，欢迎来到「'+escapeText(w.name)+'」。从第一片草地开始，试着让草和兔子一起度过封闭的八天。</p>'+
   '<div class="facts209"><span>研究经费 <b>◆ '+w.funds+'</b></span><span>观测周期 <b>8 天</b></span><span>课题名额 <b>'+projectCount()+' / '+projectLimit()+'</b></span></div></div></div>'+
   '<div class="memo209"><b>封闭环境下的初级生产与种群维持</b><p>接取「兔子 · 草食与资源竞争」，占用一个全站名额。实验考察兔群存活，研究手记还会记录草量变化。你来操作，金色任务卡会指路。</p></div>'+
   (reason?'<p>'+reason+'</p>':'')
  const actions=reason?{全站课题:sharedProjects}:{[active?'继续引导':'接取课题并开始']:accept}
  if(first)Object.assign(actions,{自由探索:()=>{w.lab.hideGuide=true;hud();save('auto');toast('可随时在科研手册接取入站研究')},导入存档:()=>library(3)})
  else actions['回到手册']=renderBack
  wide(first?'入站通知':'第一份研究课题',body,actions)
  if(first)$('#actions button:last-child').remove()
  if(!reason){$('#actions button').classList.add('go');$('#actions button').id='begin209';$('#begin209').focus({preventScroll:true})}
 }
 const nextSpeed=()=>paused?'点 ▶ 恢复运行':'可选 3× 加快时间'
 function route(){
  const t=lesson(),p=w.lab.learn20||{},q=project(),r=running(),mobile=innerWidth<=760
  const rows=[]
  const add=(ok,title,id,text,topic)=>rows.push({ok:!!ok,title,id,text,topic})
  const sample=completed()||r&&(w.closed||w.report)
  const needs=r&&!sample?researchTasks(q):[]
  const has=id=>sample||needs.some(([ok,,k])=>ok&&k===id)
  const dirt=Math.round(w.env.ground),rh=Math.round(humidity())
  const grass=stats()[0]
  const job=t.result?.mail&&w.lab.inbox198?.find(j=>j.id===t.result.mail)
  add(sample||p.view,'看一看你的世界','view',mobile?'在岛上滑动转向。顶部可暂停或调速。':'拖动球体转向，滚轮缩放。空格键可暂停。','view')
  add(sample||hasLake(),'在低地注水','fill','环境台 → 注水 120。湖泊是水源，保留岸边的陆地。','start')
  add(has('apply'),'设定温带环境','apply','填入课题参数，再点应用设置。固定四季，土水设为 52。','climate')
  add(has('wait'),'等土壤湿润','wait','土水 '+dirt+' / 52，湿度 '+rh+' / '+w.ctrl.rh+'%。'+nextSpeed()+'。','climate')
  add(has('p0'),'种下第一片草地','p0','植物 → 草丛。点绿色陆地，多种几处，让草有恢复的余地。','p0')
  add(sample||p.foodWeb,'看看兔子的食谱','web','草量 '+grass+'。打开食物网 → 搭配建议，查看能养几只。','web')
  add(has('a0'),'让兔子住进草地','a0','动物 → 兔子。在草地放一两只，点观察结束投放。','a0')
  if(q?.pair)add(sample||q.confirmed,'确认对照条件','pair','保持其他条件相同，只改对照组土水。','topics')
  add(sample||t.preview===w.stockOrigin,'先试跑一次','forecast','封闭预演只在副本中运行。看草量、氧气和预计中断原因。','closure')
  add(sample,'开始封闭','seal','建议选逐步撤除，再点封闭生物圈。照明和温控会保留。','pump')
  add(completed()||w.report&&r,'观察八天的变化',paused?'wait':'data',paused?'点 ▶ 继续，期间可随时查看曲线。':'对照草量和兔群曲线。重新开放会中断本轮。','closure')
  add(completed(),w.report?.credit?.reward===0?'为报告命名并归档':'定稿与选刊','seal','题目可自动生成。比较审稿时长和录用率，一次只投一本。','paper')
  add(t.off,'阅读研究手记','finish',job?'稿件状态 · '+job.state+'。查看本次记录与后续步骤。':'回看本轮记录，决定下一次要改变什么。','paper')
  return rows
 }
 function locate(id){
  if(dlg.open)dlg.close()
  if(id==='finish')return finish()
  if(id==='resume')return sharedProjects()
  if(id==='view')return toast('在画面中央按住左键拖动，或滚动滚轮')
  return runTask(id)
 }
 function current(rows){
  const ix=rows.findIndex(a=>!a.ok)
  let a=rows[ix]
  if(!a)return null
  if(!completed()&&!running())a={title:'回到入站课题',id:'resume',text:'在全站课题中追踪，或前往实验球。',topic:'topics'}
  else if(!completed()&&!w.closed&&!w.report){
   if(a.id==='wait'&&!paused&&w.openPower===0)a={title:'检查灌排辅助',id:'assist',text:'开放期辅助已归零，适当调高后再等待。',topic:'pump'}
   else if(a.id==='p0'||a.id==='a0'||a.id==='fill'){
    const price=a.id==='fill'?6:itemInfo(a.id)[1]
    if(w.funds<price)a={title:'等待经费恢复',id:'wait',text:'还差 ◆ '+(price-w.funds)+'。开放时每天 +'+income()+'，'+nextSpeed()+'。',topic:'station'}
   }
  }
  return {...a,ix}
 }
 function point(id){
  if(id==='assist'){
   if(dlg.open)dlg.close()
   setFold('task',false,false);return guideButton($('#assistRatio'))
  }
  locate(id)
 }
 function renderNext(node){
  const enabled=state()&&!w.lab.hideGuide&&!w.pending&&(running()||!w.study.active&&canEditBall(w))
  if((enabled||w.study.active&&!node.hidden)&&innerWidth<=760){
   if(node.parentElement!==document.body)document.body.append(node)
  }else if(node.parentElement===document.body)$('#monitor').prepend(node)
  if(!enabled)return false
  const rows=route(),a=current(rows)
  if(!a)return false
  node.hidden=false
  if(a.id!=='resume'){node.step210=a.id;node.needs210=rows.filter(t=>!t.ok).map(t=>t.id)}
  const hash=['training',a.ix,a.title,a.text,a.id].join('|')
  if(node.key!==hash){
   node.key=hash
   node.innerHTML='<button id="nextGo" class="train209"><small>入站研究　'+(a.ix+1)+' / '+rows.length+'</small><b>'+a.title+' ›</b><span>'+a.text+'</span><i style="--done:'+100*a.ix/rows.length+'%"></i></button>'
   $('#nextGo').onclick=()=>point(a.id)
  }
  return true
 }
 function summary(r){
  const [grass,rabbits]=r.min||[]
  if(!Number.isFinite(grass)||!Number.isFinite(rabbits))return ''
  return '<div class="memo209"><b>入站手记　·　'+Number(r.length??r.days)+' 天</b><p>最低草量 '+grass+'　·　最少兔数 '+rabbits+' 只。'+(grass>0&&rabbits>0?'每次记录都有草和兔子。再多养一只，草还能恢复吗？':'有记录低至零。草量为取整值，可回看曲线，试着只改变初始密度。')+'</p></div>'
 }
 function report(r){return running()&&r.project&&!lesson().off?summary(r):''}
 function finish(){
  const t=lesson()
  const mail=t.result.mail
  wide('第一份研究手记',summary(t.result)+
   (mail?'<p>送审后，生态球可以继续实验。到投稿中心查看进度。收到修改意见就比较修回成本，若被退稿，可改投其他期刊。录用后在同一处领取成果。</p>':'<p>这份报告已经在研究室内部归档。想向期刊投稿，可以在下一次封闭前检查模式的科研规则。</p>')+
   '<div class="memo209"><b>下一次，你会改变什么？</b><p>试着保留相同的草地，只改变兔子的数量。也可以先走进球里，看看它们都在吃什么。</p></div>',
   {...(mail?{查看投稿:mail198}:{}),探索功能:()=>{chapter=1;renderBack()},完成引导:()=>{t.off=true;hud();save('auto');toast('研究手记已保存在科研手册中')}})
 }
 function forecast(owner){
  if(owner===w&&running()){lesson().preview=w.stockOrigin;hud()}
 }
 function interrupted(t,preview){
  if(preview||!running()||lesson().off||!t.reason||t!==w.trial193)return ''
  delete lesson().preview
  return '<div class="memo209"><b>入站手记 · 这次在哪里失去平衡？</b><p>先找曲线中最早的异常。如果草量先跌，再试着减少兔子或分散种草。若草还充足，检查温湿度与个体压力。每次只改一项，重新预演后再封闭。原课题仍在。</p></div>'
 }
 // The guide never invokes the highlighted tool. Re-open using the same UI as the player.
 const features=[
 ['造景与栖息地',[
 ['环境台','调整光照、温度和水分','season','climate'],['造景台','改变坡度、基质与水域','studio','terrain'],['怕虫模式','把虫形替换为芽果，保留生态作用','gentle195','mode'],['选择模式','查看保护机制与科研限制','lifeMode','mode'],['投放与常用栏','绿色可放，星标便于再用','quickBar','place']]],
 ['读懂小世界',[
 ['食物网','查食物来源和建议数量','foodWeb','web'],['物质循环','追查夜间耗氧与枯落物','cycles','air'],['演替站','观察种子传播与竞争','succession','season'],['演化树','命名新分支，开展科研复核','evo','review']]],
 ['走近生命',[
 ['进入生态球','用机器人潜水、跟随和轻触','waterView','robot'],['收集','勾选物种后右拖拉网','harvest','net'],['共享仓库','转移种群或按数量出售','storeRoom','net'],['视角与声音','按 H 隐藏界面，按 P 拍照','music','view']]],
 ['开展研究',[
 ['全站课题','追踪研究，固定对照变量','proposal','topics'],['封闭策略','区分环境模拟与外力辅助','assist','pump'],['预演与复盘','预判风险，回看中断时刻',canPreview,'closure'],['数据观测','对比不同指标的变化','analytics','chart']]],
 ['经营球站',[
 ['球站','扩建、新建和切换生态球','station','station'],['研究室','选刊、审稿和领取奖励','papers','paper'],['科技树','用科研点解锁技术','tree','tech'],['本地存档','手动保存，手册可导出备份','save','save']]]
 ]
 function canPreview(){return canEditBall(w)?'forecast':'review193'}
 function featureMap(){
  return '<p>点名称打开百科，点「定位」找到游戏中的按钮。灰色定位表示当前阶段暂不可用。</p>'+features.map(([n,items],k)=>
  '<h3 class="head209"><em>0'+(k+1)+'</em>'+n+'</h3><div class="grid209">'+items.map(([name,detail,id,term])=>{
   if(typeof id==='function')id=id()
   const el=$('#'+id)
   return '<div><button data-read209="'+term+'"><b>'+name+' ›</b><span>'+detail+'</span></button><button data-locate209="'+id+'" '+(!el||el.hidden&&!el.hasAttribute('data-foldable')||el.disabled?'disabled':'')+'>定位</button></div>'
  }).join('')+'</div>').join('')
 }
 function agenda(){
  const t=lesson(),guided=state(),live=guided&&!completed()
  const rows=guided?route():[],a=guided&&current(rows)
  const lead=completed()?'第一份手记':live?'草地能养活几只兔子？':'你的第一座生物圈'
  const label=completed()?'回看手记':live?'定位下一步':project()?'继续引导':'查看课题'
  let html='<section class="lead209"><div><b class="tag209">EDEN PROJECT　／　01</b><h3>'+lead+'</h3><span>'+(a&&!completed()?a.title+' · '+a.text:'从一片草地到第一份实验报告。亲手创造一个世界，然后学会放手。')+'</span></div><button id="plan209">'+label+'　›</button></section>'
  if(completed())html+=summary(t.result)
  if(live)html+='<div class="route209">'+rows.map((s,i)=>'<div class="'+(i===a.ix?'now':s.ok?'passed':'')+'"><i>'+(s.ok?'✓':String(i+1).padStart(2,'0'))+'</i><div><b>'+s.title+'</b><span>'+s.text+'</span></div><button data-read209="'+s.topic+'">查阅 ›</button></div>').join('')+'</div>'
  else html+='<div class="route209">'+[
   ['第一片草地','注入清水，调整土壤水分，等到适生后再种草。','start'],
   ['第一只兔子','查看食物网，少量投放，观察草的再生。','web'],
   ['第一次放手','预演后再封闭。若实验中断，沿着时间线复盘。','closure'],
   ['第一份论文','比较期刊，等待审稿。下一次试着只改变一个条件。','paper']
  ].map(([n,d,k],i)=>'<div><i>0'+(i+1)+'</i><div><b>'+n+'</b><span>'+d+'</span></div><button data-read209="'+k+'">查阅 ›</button></div>').join('')+'</div>'
  return html+'<div class="bottom209"><button id="guideToggle">'+(w.lab.hideGuide?'显示任务卡':'隐藏入门提示')+'</button>'+(live?'<button id="tour20">暂停引导，保留课题</button>':!t?'<button id="tour20">'+(w.lab.learn20&&!w.lab.learn20.done?'停止自由实验指引':'开启自由实验指引')+'</button>':'')+'<button data-read209="risk">本球有何问题？</button></div>'
 }
 function story(){
  return '<section class="lead209"><div><b class="tag209">EDENBORN　／　序章</b><h3>第二个世界</h3><span>如果有一天我们停止干预，生命能独立延续多久？</span></div><button id="replay209">▶　重播序章</button></section>'+
   '<div class="story209"><h3>1991　·　玻璃穹顶下的谜题</h3><p>在亚利桑那州的沙漠中，人们把森林、湿地和海洋装进同一座玻璃建筑。生物圈二号封闭后的十六个月里，空气中的氧气从约 21% 降到了 14%。线索藏在土壤的微生物和建筑材料中。</p><button data-read209="story">查阅历史原型与资料 ›</button>'+
   '<h3>2091　·　伊甸计划 <em>游戏设定</em></h3><p>一百年后，研究中心把这个问题交给了你。站里只有一枚透明生态球、一套仪器和第一笔经费。你可以调节日光，可以决定哪里有水，却无法命令青草长得比兔子吃得快。</p>'+
   '<h3>第八天以后　·　你的记录</h3><p>一场寒潮、一群新生的幼兔，都可能改变草地的命运。草量从哪一天开始下降？是兔子多了，还是草长慢了？回看自己的曲线，再试着改变一个条件。</p>'+
   '<blockquote>当生命开始依靠自己延续，伊甸便诞生了。</blockquote></div>'
 }
 function page(){
  return '<div id="guide209"><div class="chap209">'+['入站研究','功能地图','计划档案'].map((n,i)=>'<button data-chapter209="'+i+'" aria-pressed="'+(i===chapter)+'">'+n+'</button>').join('')+(chapter===2?'':'<button id="replay209">▶ 重播序章</button>')+'</div>'+(chapter===2?story():chapter===1?featureMap():agenda())+'</div>'
 }
 function bind(){
  const on=(id,fn)=>{const el=$(id);if(el)el.onclick=fn}
  all('[data-chapter209]').forEach(b=>b.onclick=()=>{chapter=+b.dataset.chapter209;renderBack()})
  all('[data-read209]').forEach(b=>b.onclick=()=>lookup(b.dataset.read209))
  all('[data-locate209]').forEach(b=>b.onclick=()=>{
   const el=$('#'+b.dataset.locate209),panel=el.closest('[data-foldable]')
   dlg.close()
   if(panel)setFold(panel.id,false,false)
   guideButton(el.id==='quickBar'?$('[data-group="0"]'):el,'已标出位置，点击该处继续')
  })
  on('#plan209',()=>{
   if(completed())return finish()
   if(!state())return brief()
   point(current(route()).id)
  })
  on('#guideToggle',()=>{w.lab.hideGuide=!w.lab.hideGuide;hud();save('auto');renderBack()})
  on('#tour20',()=>{if(lesson())lesson().off=true;else{w.lab.learn20=w.lab.learn20&&!w.lab.learn20.done?{done:true}:{};w.lab.hideGuide=false}hud();save('auto');renderBack()})
  on('#replay209',()=>play(renderBack))
 }
 return {running,page,bind,renderNext,boot,forecast,report,interrupted,open(){chapter=0;renderBack()},get cinematic(){return prologue209.active}}
})()
