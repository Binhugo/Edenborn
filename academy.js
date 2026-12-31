// Teaching uses the live tools with a different globe, lab and project list.
// The suspended station stays in memory. Only its snapshot may go to disk or TapTap.
const academy=(()=>{
 const progressKey='edenborn.school.v21'
 const lessons=[
  ['初识伊甸','旋转、进入与离开','a0','移动视角不会改变球内的时间。以后可以跟随动物，近距离观察。'],
  ['塑造环境','注水与调节气候','p7','水源已经建好。设备需要时间改变环境，播种前先看实测值。'],
  ['生命萌芽','在合适的位置播种','p0','地被和乔木需要不同的光照和空间。绿色表示这里允许投放。'],
  ['生命循环','食物、消费者与分解者','a0','兔子吃草，真菌利用枯落物。食物充足时才适合增加消费者。'],
  ['第一次放手','撤除辅助、预演与封闭','p1','一轮封闭只说明观察期内的情况。判断长期稳定，还要看跨季更新。'],
  ['读懂曲线','对照预演的前后变化','a2','近期平稳和物种消失可以同时发生。全程回看会保留早期低谷。若课题提前失败，可观察到期末，或开球后只改一项条件再试。'],
  ['模拟投稿','为草地报告选择期刊','p10','审稿需要时间。正式游戏中一次只投一本，等待期间仍可做别的实验。'],
  ['追溯演化','找到植物的亲缘记录','p1','同种内的性状差异会随世代改变。发现新分支还需要持续的选择与繁殖。'],
  ['精细造景','堆高坡面并测量光照','p4','同一座球里，树下与坡顶的温度和光照也不同。先测量，再选植物。']
 ]
 const touch=()=>document.body.classList.contains('tapPhone')||matchMedia('(pointer:coarse)').matches
 let session=null,home=null,mark=null,queued=false,mode='full',card,spot,swipe,done=new Set()
 try{
  const old=JSON.parse(localStorage.getItem(progressKey)||'{}')
  if(old.mode==='short')mode='short'
  if(Array.isArray(old.done))done=new Set(old.done.filter(i=>Number.isInteger(i)&&lessons[i]))
 }catch{}
 function persist(){
  try{localStorage.setItem(progressKey,JSON.stringify({done:[...done],mode}))}catch{}
 }
 function welcome(){
  const choices=[['full','详细引导','第一次来','每一步给出原因，用金框指路。'],['short','简略引导','自己试试','只看目标，点提示再看怎么做。'],['skip','跳过教学','自由探索','直接进入正式球站，自由选题。']]
  wide('欢迎来到伊甸计划','<div class="acWelcome"><div class="acHero">'+plate('a0')+'<div><strong>从一座练习球开始</strong><p>5 堂基础课，4 堂选修。可随时退出。练习不占课题名额，不改变正式存档。</p></div></div><div class="acPaths">'+choices.map(([id,name,tag,tip],j)=>'<button data-path25="'+id+'"><small>'+tag+'</small><strong>'+name+' ›</strong><span>'+tip+'</span></button>').join('')+'</div></div>',{自由选课:()=>guide209.open(),导入旧档:()=>library(3)})
  $('#actions button:last-child').remove()
  all('[data-path25]').forEach(el=>el.onclick=()=>{
   const id=el.dataset.path25
   dlg.close()
   if(id==='skip'){save('auto');toast('已进入正式球站 · 手册里可随时选课');return}
   mode=id;persist();start(0)
  })
 }
 function catalog(){
  const paths=[['full','详细'],['short','简略']].map(([k,n])=>'<button data-help25="'+k+'" aria-pressed="'+(mode===k)+'">'+n+'</button>').join('')
  return '<section class="acCatalog"><div class="acRow"><b>独立练习 · '+done.size+' / 9</b><span>可重学，不影响正式球站</span><div>'+paths+'</div></div>'+[0,5].map((a,i)=>'<div class="acCourses" data-level="'+i+'"><span>'+(i?'选修':'基础')+'</span>'+lessons.slice(a,i?9:5).map(([name,desc],j)=>'<button data-lesson25="'+(j+a)+'"><b>'+(done.has(j+a)?'✓ ':String(j+1).padStart(2,'0')+' ')+name+'</b><small>'+desc+'</small></button>').join('')+'</div>').join('')+'</section>'
 }
 function bindCatalog(){
  all('[data-lesson25]').forEach(el=>el.onclick=()=>start(+el.dataset.lesson25))
  all('[data-help25]').forEach(el=>el.onclick=()=>{
   mode=el.dataset.help25;persist()
   all('[data-help25]').forEach(n=>n.setAttribute('aria-pressed',String(mode===n.dataset.help25)))
  })
 }
 function resetScene(){
  if(dlg.open)dlg.close()
  if(scenic)setScenic(false)
  if(waterView||pendingDive)exitDive()
  if(typeof edenPhone!=='undefined'&&edenPhone.active)edenPhone.close()
  clearMark();select(0);clearTip20()
 }
 function start(i){
  if(!lessons[i])return
  if(!session){
   if(w.wait25?.phase==='choose')return toast('请先决定是否继续观察')
   // Flush the real station before swapping any globals. Do not discard it on quota failure.
   try{localStorage.setItem(storageBase210+'10.auto',packStation())}catch{toast('当前无法写入存档，返回时将恢复本次会话。')}
   const labels=[...$('#mode').options].map(o=>o.textContent)
   for(const [i,label] of labels.entries())$('#mode').options[i].textContent=label.split(' · +')[0]+' · 练习'
   home={w,globes,paused,rate,labels,clock,az,el,zoom,panX,panZ,mapLayer,acc,dirty,blend,poses,pace:{...adaptive25},autoScale,folds:[...all('[data-foldable]')].map(el=>[el.id,el.hidden])}
  }
  resetScene()
  session={i,step:0,help:false,flags:{},finished:false}
  document.body.classList.add('practice25')
  card.hidden=false
  globes=[];w=undefined
  fresh([],newLab(),0,i!==1)
  w.lab.learn20={done:true};w.lab.hideGuide=true;w.name='教学球 · '+lessons[i][0]
  w.mode=3;w.funds=110;w.assistMode='keep';w.ctrl.seasons=false
  if(i===2||i===3){
   w.animals=[];w.pond=[];w.web.patches=[];w.waste=8
   if(i===2){w.plants=[];w.succ.bank=[]}
  }
  // The exercise opens on an established example community, before its first daily sample.
  w.succ.phase=community().phase
  w.env.initial=ledger();w.history=[];record()
  globes=[w];init();paused=true
  setFold('quickBar',false,false);setFold('corner',false,false)
  hud();paint()
  if(i===6)submission()
 }
 function exit(toBook=false){
  if(!session)return
  resetScene()
  const h=home
  session=null;home=null;spot.hidden=swipe.hidden=true;card.hidden=true;card.replaceChildren();delete card.dataset.key
  document.body.classList.remove('practice25')
  for(const [i,label] of h.labels.entries())$('#mode').options[i].textContent=label
  globes=h.globes;w=h.w;clock=h.clock
  init({restoreView:true})
  paused=h.paused;rate=h.rate;az=h.az;el=h.el;zoom=h.zoom;panX=h.panX;panZ=h.panZ
  acc=h.acc;dirty=h.dirty;blend=h.blend;poses=h.poses
  Object.assign(adaptive25,h.pace)
  if(autoScale!==h.autoScale){autoScale=h.autoScale;fit()}
  if(h.mapLayer!==-1)setLayer(h.mapLayer)
  for(const [id,hidden] of h.folds)if($('#'+id).hidden!==hidden)setFold(id,hidden,false)
  camera();hud();redraw=true;last=performance.now()
  if(toBook)guide209.open()
  else toast('已回到正式球站 · 练习未改变科研进度')
 }
 function menu(){
  if(!session)return
  const i=session.i
  const skip=i<4?{跳过本课:()=>start(i+1)}:{}
  modal('教学球 · '+lessons[i][0],'<p>正式球站暂停中。可以随时回到手册，重新选择任意一课。</p>',{...skip,重练本课:()=>start(i),[mode==='full'?'改为简略':'改为详细']:()=>{mode=mode==='full'?'short':'full';persist();session.help=false;paint()},自由选课:()=>exit(true),退出教学:()=>exit()})
 }
 function submission(){
  const r={grade:1,score:72,end:[45],start:[32],draft:'草地恢复与地被更新'}
  const offers=[0,5,1].map(i=>offer197(r,i))
  const body='<p class="acCopy">模拟稿件 · 草地恢复与地被更新　B 级<br>比较审稿时间与录用概率，选一本期刊，再确认投递。仅供练习。</p><div class="acPaths">'+offers.map((o,i)=>'<button data-journal25="'+i+'"><b>'+o.name+'</b><small>'+o.scope+'</small><span>'+o.days+' 天 · '+o.chance+'% · 声望 '+o.rep+'</span></button>').join('')+'</div>'
  wide('模拟投稿',body)
  all('[data-journal25]').forEach(el=>el.onclick=()=>{
   const o=offers[+el.dataset.journal25]
   modal('模拟投稿 · 确认选刊','<p><b>'+o.name+'</b></p><p>预计审稿 '+o.days+' 天，录用概率 '+o.chance+'%。投出后不能同时改投其他期刊。</p>',{确认模拟投稿:()=>finish('模拟稿件已投至 '+o.name+'，未占用正式审稿队列。'),重新比较:submission})
  })
 }
 function finish(summary=''){
  if(!session||session.finished)return
  const i=session.i
  session.finished=true;paused=true;clearMark();done.add(i);persist()
  const next=i<4?{下一课:()=>start(i+1)}:{}
  const evidence=i===4&&w.trial193?outcomes25(w.trial193):''
  if(i===1)summary='已设为 '+climates[w.ctrl.target][0]+' · '+w.ctrl.temp+' °C · 日照 '+w.ctrl.light+' 小时。'
  modal('练习完成 · '+lessons[i][0],'<div class="acHero">'+plate(lessons[i][2])+'<div><strong>'+['视角已就位','环境已设置','草木已落地','食物网初具雏形','观察结束','读完第一条曲线','练习已投递','找到植物谱系','测量完成'][i]+'</strong><p>'+escapeText(summary)+' '+lessons[i][3]+'</p></div></div>'+evidence,{...next,自由选课:()=>exit(true),回到正式球站:()=>exit()})
  $('#actions button:last-child').remove()
  $('#actions button').classList.add('go')
 }
 function result(outcome){
  if(session.i===4&&outcome==='win'){
   finish('封闭 '+w.streak.toFixed(0)+' 天，草量 '+stats()[0]+'，兔子 '+stats()[1]+' 只。')
  }else{
   paused=true
   modal('教学球 · 观察结束','<p>'+escapeText(w.study.failure||'可以重新练习本课，正式球站未改变。')+'</p>',{重练本课:()=>start(session.i),退出教学:()=>exit()})
  }
 }
 // Return only the next action. Every completion check uses the exercise's own state.
 function route(){
  const i=session.i,p=w.lab.learn20,f=session.flags,phone=touch()
  const list=[]
  const add=(ok,title,detail,selector)=>list.push({ok:!!ok,title,detail,selector})
  const push=(id,ok,hint)=>{
   const [name]=itemInfo(id),group=trayGroup(id),k=+id.slice(1)
   const held=id==='a0'?tool===3:brush?.id===(id[0]==='p'?'plant':'taxon')+k
   add(ok,held?'在绿色陆地放入'+name:'选择'+name,held?hint:trayIndex===group?'在列表中选「'+name+'」。金框会指向需要的物种。':'底栏 → '+dockGroups[group]+' → '+name,held?'#view':trayIndex===group?'[data-use="'+id+'"]':'[data-group="'+group+'"]')
  }
  if(i===0){
   add(p.view,'转动或缩放生态球',phone?'在岛上滑动或双指缩放。':'在岛上按住左键拖动，或滚动滚轮。','#view')
   add(f.inside,pendingDive?'选择落脚点':'进入生态球',pendingDive?'点岛上的空地，让机器人落地。':'点右下角「进入生态球」，再点岛内空地。',pendingDive?'#view':'#waterView')
   add(f.inside&&!waterView,'环顾四周，再离开',phone?'左手移动，右手滑动环视。点离开。':'WASD 移动，鼠标环视。按 Esc 释放鼠标，再离开。','#waterView')
  }
  if(i===1){
   const ready=p.preset&&w.ctrl.heatOn&&w.ctrl.lightOn&&[w.ctrl.temp,w.ctrl.rh,w.ctrl.soil,w.ctrl.light].every((v,i)=>{
    const [lo,hi]=climates[w.ctrl.target][1+i];return v>=lo&&v<=hi
   })
   add(hasLake(),'为低地注水','湖水能储水和调节湿度。打开环境台，点一次「注水 120」。',dlg.open?'#fillLake':'#season')
   add(ready||f.preset&&dlg.open,'给水源配上合适的气候','看看水温和溶氧。点「填入气候参考值」，先预览日照和温度。',dlg.open?'#preset':'#season')
   add(ready,'应用温度和日照设置','温控器与补光灯模拟气候。确认参数后，点击「应用设置」。',dlg.open?'#actions button':'#season')
  }
  if(i===2){
   push('p0',w.plants.some(a=>plantType(a)===0),'点一片绿色陆地。低洼水面只适合水生植物。')
   push('p1',w.plants.some(a=>plantType(a)===1),'在草地旁点一次，给树冠留出空间。')
  }
  if(i===3){
   add(f.web,'查食物网里的搭配建议','打开食物网，点「搭配建议」。先确认有草，再投放兔子。',dlg.open?'[data-web="4"]':'#foodWeb')
   push('a0',w.animals.some(a=>a.k===0),'把兔子放在草地上，先投放一只即可。')
   push('t4',w.web.patches.some(a=>a.k===4),'在有枯落物的湿润陆地投放，让真菌参与分解。')
  }
  if(i===4){
   if(w.mode!==3&&!w.closed)add(false,'切回造景验证','这堂课只观察植物存活。用实验类型下拉框选「造景验证 · 8 天」。','#mode')
   add(w.assistMode!=='keep','撤去主动辅助','在实验栏将「封闭策略」改为逐步撤除或立即停用。照明和温控会保留。','#assist')
   add(f.preview&&f.previewMode===w.assistMode,'先做一次预演','在实验栏点「封闭预演」。只推演副本，先看氧气和食物。','#forecast')
   add(w.closed,'开始 8 天造景验证','点「封闭生物圈」。本次只要求植物或水藻存活。','#seal')
   add(w.win,paused?'启动时间':'观察生态变化 · '+Math.floor(w.streak)+' / 8 天','点顶部 8× 加快观察。保持封闭，等进度走完。',rate===8&&!paused?'':'[data-rate="8"]')
  }
  if(i===5){
   if(!dlg.open&&!f.seek)f.trace=false
   add(f.preview,'预演草甸的变化','在实验栏点「封闭预演」，对照「生态稳定」和「物种存续」。','#forecast')
   add(f.trace,dlg.open?'查看预演曲线':'重新打开预演','从预演结果打开「预演曲线」，比较开始和结束时的数值。',dlg.open?'previewGraph':'#forecast')
   add(f.seek,'沿曲线移动时间标记','拖动采样时间，查看不同时刻的氧气与生物量。',dlg.open?'#seek193':'#forecast')
  }
  if(i===6){
   const confirming=$('[data-journal25]')==null&&$('dialog h2')?.textContent==='模拟投稿 · 确认选刊'
   add(false,confirming?'确认投递示例稿件':'比较三本期刊','选择一本期刊，送出示例稿件。练习不影响正式审稿。',!dlg.open?'#acResume25':confirming?'#actions button':'.acPaths')
  }
  if(i===7){
   if(!dlg.open&&!f.filtered)f.tree=false
   add(f.tree,'查看植物的演化树','打开演化树，切换到「植物与藻类」。',dlg.open?'[data-tree="p"]':'#evo')
   add(f.filtered,'只看本球现存的物种','切换「只看现存」，看看哪些植物正在生长。',dlg.open?'#liveTree':'#evo')
  }
  if(i===8){
   if(brush?.id==='ridge'&&!f.hill&&w.edits.some(v=>v>.01))f.hill=true
   add(f.hill,brush?.id==='ridge'?'点地面堆出一座小山':'选择山丘工具',brush?.id==='ridge'?'点一处空地。地势升高后，温度和土水会改变。':'底栏 → 地形 → 山丘。高低差让同一颗球也有不同的小气候。',brush?.id==='ridge'?'#view':trayIndex===3?'[data-use="ridge"]':'[data-group="3"]')
   add(brush?.id==='probe'||f.measured,'选择地点测量工具','打开造景台，点「测量地点」。','probe')
   add(f.measured,'测量一处坡地','在岛上点一处地面，读出光照和土水。','#view')
  }
  return list
 }
 function clearMark(){
  if(mark)mark.removeAttribute('data-learn25')
  mark=null
 }
 function target(s){
  if(!s)return null
  const action=txt=>[...all('#actions button')].find(b=>b.textContent===txt)
  let el=s==='probe'?(dlg.open?action('测量地点'):$('#studio')):s==='previewGraph'?action('预演曲线'):$(s)
  if(dlg.open){
   if($('#climateBoard')&&$('#content').dataset.hpPart>0&&['#fillLake','#preset'].includes(s))el=$('.hpParts button')
   if(!el?.closest('dialog')||el?.closest('[hidden]'))el=$('#actions button:last-child')
   if(s==='#actions button'&&session.i===1&&!$('#climateBoard'))el=$('#actions button:last-child')
  }else if(el){
   // On touch screens an open tray consumes outside taps. Guide the
   // player back out before pointing through its scrim to another tool.
   if(trayIndex>=0&&!el.closest('#tray')&&$('#trayX'))return $('#trayX')
   const fold=el.closest('[data-foldable][hidden]')
   if(fold)el=$('#fold-'+fold.id)
   if(document.body.classList.contains('tapPanelOpen')&&!el?.closest('.panel'))el=$('.panel:not([hidden]) .tapTitle [aria-label="关闭面板"]')||$('.tapShade')
  }
  return el
 }
 // A phone sheet covers the main hint. Keep its action and help toggle in the header.
 function panelCue(a,show){
  if(!document.body.classList.contains('tapPanelOpen')||dlg.open)return
  const head=$('.panel:not([hidden]) .tapTitle')
  if(!head)return
  let b=head.querySelector('.acPanel25')
  if(!b){
   b=document.createElement('button');b.type='button';b.className='acPanel25';b.onclick=hint
   head.querySelector('strong').after(b)
  }
  const inPanel=a&&target(a.selector)?.closest('.panel:not([hidden])')
  const action=inPanel&&['#mode','#assist','#forecast','#seal','#evo'].includes(a.selector)
  const text=action?(show&&a.selector==='#assist'?'选「逐步撤除」或「立即停用」':a.title):'关闭面板，继续练习'
  const label=(show?'下一步 · ':'提示 ? ')+text
  if(b.textContent!==label)b.textContent=label
 }
 // Keep the next instruction in view when a sheet covers the guide.
 // Its caption is separate from the heading text used by layout detection.
 function sheetCue(a,show){
  if(!dlg.open||!session)return
  const title=$('dialog>h2')
  if(title.textContent.startsWith('教学球')||$('#rehearse')||session.i===6)return
  const el=target(a?.selector)
  const back=!a||el===$('#actions button:last-child')
  const word=back?(a?'点返回，继续下一步':'点返回，完成本课'):a.title
  let b=$('#acSheet25')
  if(!b){
   b=document.createElement('button');b.id='acSheet25';b.type='button';b.onclick=hint;title.append(b)
  }
  const label=(show?'下一步 · ':'提示 ? ')+word
  if(b.dataset.word!==label){
   b.dataset.word=label;b.setAttribute('aria-label',label)
   b.title=show&&a&&!back?a.detail:'点这里切换操作提示'
  }
 }
 // The example position uses the same surface and the same restrictions
 // as a real click. It is a suggestion only. No synthetic placement.
 const ray25=new T.Raycaster()
 function markLand25(s){
  if(scenic||trayIndex>=0)return false
  const id=currentSpecies(),key=[s.i,s.step,tool,brush?.id,az,el,panX,panZ,zoom,innerWidth,innerHeight,ground.id,w.id].join('/')
  if(key===spot.dataset.at&&spot.style.left&&document.elementFromPoint(parseInt(spot.style.left),parseInt(spot.style.top))===view){
   spot.hidden=false
   return true
  }
  const list=hasLake()?[ground,lake]:[ground]
  for(const [dx,dy] of [[0,0],[-.12,.05],[.1,.03],[0,.08],[-.07,-.05],[.07,-.07],[-.17,0],[.17,0],[-.06,.10],[.06,.13],[0,-.08]]){
   const u=Math.round(innerWidth*.5+innerHeight*dx),v=Math.round(innerHeight*(.52+dy))
   if(document.elementFromPoint(u,v)!==view)continue
   ray25.setFromCamera({x:u/innerWidth*2-1,y:1-v/innerHeight*2},cam)
   const hit=ray25.intersectObjects(list)[0],p=hit?.point
   if(!p||hit.object!==ground||p.x*p.x+p.z*p.z>18.5||!land(p.x,p.z)||id&&placementIssue(id,p))continue
   if(id==='p1'&&w.plants.some(a=>dist(a,p)<.15))continue
   spot.style.left=u+'px';spot.style.top=v+'px';spot.dataset.at=key
   spot.hidden=false;return true
  }
  return false
 }
 function paint(){
  if(!session)return
  spot.hidden=swipe.hidden=true
  const s=session,f=s.flags
  if(s.finished){
   if(!dlg.open)exit()
   return
  }
  if(waterView)f.inside=true
  if(dlg.open){
   if($('#forecastResult')){f.preview=true;f.previewMode=w.assistMode}
   if($('#trace193'))f.trace=true
   if($('[data-web="4"].chosen'))f.web=true
   if($('[data-tree="p"].chosen'))f.tree=true
   if(f.hill&&$('h2').textContent.startsWith('地点测量'))f.measured=true
  }
  const rows=route(),index=rows.findIndex(a=>!a.ok)
  if(index<0){
   clearMark()
   if(dlg.open)sheetCue(null,mode==='full'?!s.help:s.help)
   if(!dlg.open&&!waterView)finish()
   else if(dlg.open&&(mode==='full'?!s.help:s.help)){
    mark=$('#actions button:last-child')
    if(mark)mark.dataset.learn25='now'
   }
   return
  }
  if(index!==s.step){s.step=index;s.help=false}
  const away=(pendingDive||waterView)&&(s.i!==0||!w.lab.learn20.view)
  const a=away?{selector:'#waterView',title:waterView?'回到球外继续练习':'先取消落脚点选择',
   detail:waterView?(touch()?'点「离开」，再继续当前步骤。':'按 Esc 释放鼠标，再点「离开生态球」。'):'点「取消」即可回到当前步骤，进度会保留。'}:rows[index]
  const show=mode==='full'?!s.help:s.help
  sheetCue(a,show)
  panelCue(a,show)
  let el=show?target(a.selector):null
  if(dlg.open&&$('dialog h2').textContent.startsWith('教学球'))el=null
  if(el?.id==='trayX'&&$('#tray .trayTitle span')){
   const where=$('#tray .trayTitle span'),tip='先关闭，再'+a.title
   if(where.textContent!==tip)where.textContent=tip
  }
  // Dragging the camera is the first action and has no toolbar button.
  // Leave the island itself clickable, and remove the gesture as soon as it starts.
  if(el===view&&!waterView&&!dlg.open&&s.i===0&&index===0&&!pendingDive)swipe.hidden=false
  if(el===view&&!waterView&&!dlg.open&&(s.i!==0||pendingDive)){
   if(!markLand25(s)){
    el=$('#home')
    a.detail='画面中没有合适的落点。点右下角 ◎ 复位，再试一次。'
   }
  }
  if(mark!==el||mark&&!mark.isConnected){
   clearMark()
   if(el&&!el.disabled){
    mark=el;mark.dataset.learn25='now'
    if(mark.closest('dialog,.panel,#tray'))mark.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'})
   }
  }
  const resume=a.selector==='#acResume25'
  const key=[index,a.title,a.detail,show,resume].join('/')
  if(card.dataset.key!==key||!card.firstChild){
   card.dataset.key=key
   card.innerHTML='<button id="acHint" aria-label="显示或收起操作提示"><small>教学球　'+lessons[s.i][0]+'　'+(index+1)+' / '+rows.length+'</small><b>'+escapeText(a.title)+(show?'':'　?')+'</b>'+(show?'<span>'+escapeText(a.detail)+'</span>':'')+'</button><button id="acMenu">选课<br>退出</button>'
   $('#acHint').onclick=hint;$('#acMenu').onclick=menu
   if(resume){
    const b=document.createElement('button')
    b.id='acResume25';b.textContent='重选期刊';b.onclick=submission
    card.insertBefore(b,$('#acMenu'))
    if(show){clearMark();mark=b;mark.dataset.learn25='now'}
   }
  }
 }
 function hint(){
  if(!session)return
  session.help=!session.help;clearMark();paint()
 }
 function schedule(){
  if(queued||!session)return
  queued=true
  requestAnimationFrame(()=>{queued=false;paint()})
 }
 function bind(){
  spot=document.createElement('span');spot.id='acSpot25';spot.hidden=true;spot.setAttribute('aria-hidden','true');document.body.append(spot)
  swipe=document.createElement('span');swipe.id='acSwipe25';swipe.hidden=true;swipe.setAttribute('aria-hidden','true')
  swipe.innerHTML='<svg viewBox="0 0 114 32" fill="none" stroke="#ffe297" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="m16 8-9 8 9 8m82-16 9 8-9 8"/><path d="M10 16h94" stroke-dasharray="2 8" opacity=".8"/></svg>'
  document.body.append(swipe)
  card=document.createElement('aside');card.id='acHintBar';card.hidden=true
  card.setAttribute('aria-live','polite');document.body.append(card)
  document.addEventListener('click',e=>{
   if(!session)return
   const b=e.target.closest('button')
   if(b?.matches('#library,#menu,#save,#station,#lifeMode,#proposal,#papers,#tree,#prevBall,#nextBall,#reset210,#mail198,[data-book="3"]')){
    e.preventDefault();e.stopImmediatePropagation();menu();return
   }
   if(b?.id==='preset')session.flags.preset=true
   if(b?.id==='seal'&&session.i===4&&!w.closed&&(w.mode!==3||!session.flags.preview||session.flags.previewMode!==w.assistMode||w.assistMode==='keep')){
    e.preventDefault();e.stopImmediatePropagation()
    session.help=mode==='short';paint()
    if(!document.body.classList.contains('tapPanelOpen'))toast(w.mode!==3?'请切回造景验证':w.assistMode==='keep'?'请先调整封闭策略':'请按当前策略点「封闭预演」');return
   }
   if(b?.id==='seal'&&session.i!==4){
    e.preventDefault();e.stopImmediatePropagation();toast('想练习封闭？从选课进入「第一次放手」');return
   }
   schedule()
  },true)
  document.addEventListener('input',e=>{
   if(!session)return
   if(e.target.id==='seek193')session.flags.seek=true
   if(e.target.id==='liveTree')session.flags.filtered=e.target.checked
   schedule()
  },true)
  const followCamera=()=>{
   if(!session)return
   spot.hidden=true
   clearTimeout(followTimer)
   followTimer=setTimeout(schedule,105)
  }
  let followTimer
  window.addEventListener('resize',followCamera,{passive:true})
  view.addEventListener('wheel',followCamera,{passive:true})
  view.addEventListener('pointerdown',()=>{spot.hidden=swipe.hidden=true},{passive:true})
  for(const name of ['pointerup','pointercancel','change','keydown'])document.addEventListener(name,schedule,true)
  dlg.addEventListener('close',schedule)
 }
 return {bind,welcome,catalog,bindCatalog,menu,hint,schedule,result,get active(){return !!session}}
})()

