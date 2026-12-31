// Route to the next visible control. This module never clicks a button or edits a simulation.
const trackingPhone=(()=>{
 let step='',choice='',ball,uid,muted=false,queued=false,marked=null,prompt=null,web=false
 let noteTimer=0,lastState='',holdTip=false
 const controls={
  fill:'season',water:'season',apply:'season',climate:'season',environment:'season',pair:'proposal',resume:'proposal',
  warehouse:'storeRoom',seasons:'seasonQuick',assist:'assistRatio',web:'foodWeb',study:'succession',atlas:'library',
  forecast:'forecast',data:'analytics',seal:'seal',health:'health',papers:'papers',finish:'library'
 }
 const instructions={
  view:'在岛上滑动转向，双指缩放',fill:'环境台 → 目标与注水 → 注水',water:'环境台 → 目标与注水 → 注水',
  apply:'环境台 → 填入课题参数 → 应用设置',climate:'环境台 → 填入参考值 → 应用设置',
  pair:'课题 → 对照设计 → 确认设计',resume:'全站课题 → 追踪入站课题',web:'食物网 → 搭配建议',
  data:'监测 → 数据观测',forecast:'实验 · 预演 → 封闭预演',seasons:'监测 → 四季',
  assist:'实验 · 预演 → 调高开放期辅助功率',atlas:'手册 → 图鉴 → 查找适生物种',finish:'手册 → 原入站研究 → 回看手记'
 }
 function clear(){
  if(marked){
   delete marked.dataset.trackPhone
   if(edenPhone.active){
    delete marked.dataset.cue210
    marked.removeAttribute('aria-description')
   }
   marked.classList.remove('guided')
   marked=null
  }
 }
 function dismiss(){
  clearTimeout(noteTimer)
  prompt?.remove();prompt=null
 }
 function schedule(){
  if(queued)return
  queued=true
  // Modal tabs are assembled by the other adapters at the end of the event.
  queueMicrotask(()=>queueMicrotask(()=>{queued=false;paint()}))
 }
 function update(node,q){
  if(!edenPhone.active){
   if(ball){clear();dismiss();ball=null;lastState=''}
   return
  }
  const id=node.hidden?'':node.step210
  if(w!==ball||q?.uid!==uid){
   muted=web=false;choice='';dismiss()
   ball=w;uid=q?.uid;lastState=''
  }
  if(choice&&choice!==id&&!choice.startsWith('@')&&!node.needs210.includes(choice)){
   choice='';lastState='';dismiss()
  }
  if(step!==id){
   if(!choice.startsWith('@')&&choice!==id)choice=''
   step=id;dismiss()
  }
  holdTip=!q&&!!w.lab.learn20&&!w.lab.learn20.done&&!w.lab.learn20.tip&&/^p\d+$/.test(id)
  const key=[step,tool,paused,rate,holdTip,w.showResearch,w.closed,!!w.report,!!w.pending].join(':')
  if(lastState!==key){lastState=key;schedule()}
 }
 function locate(id){
  if(!id)return
  muted=false;choice=id
  if(dlg.open&&!(id==='pair'&&$('#pairApply')))dlg.close()
  dismiss();schedule()
  if(dlg.open)return
  const group=trayGroup(id)
  const text=instructions[id]||(id==='seal'?'实验 → '+$('#seal').textContent:
    id==='wait'?(paused?'点播放恢复运行，再等待条件稳定':'等待条件稳定，可选 3× 加快时间'):
    group>=0?dockGroups[group]+' → '+(holdTip?'长按查看 ':'')+itemInfo(id)[0]:
    '轻点金框标示的按钮继续')
  prompt=document.createElement('div')
  prompt.className='trackNote'
  prompt.setAttribute('role','status')
  const off=document.createElement('button')
  off.type='button';off.textContent='×';off.setAttribute('aria-label','暂停高亮，再点任务恢复')
  off.onclick=()=>{muted=true;choice='';clear();dismiss();toast('已暂停高亮 · 点任务卡恢复')}
  prompt.append(document.createTextNode(text),off);document.body.append(prompt)
  noteTimer=setTimeout(dismiss,4200)
 }
 function dialogTarget(id){
  if($('#climateBoard')){
   const action={water:'#fillLake',fill:'#fillLake',apply:'#studyPreset',climate:'#preset'}[id]
   if(!action)return
   if($(action)?.dataset.draft210)return $('#actions button')
   if($('#content').dataset.hpPart>0)return $('.hpParts button')
   return $(action)
  }
  if(id==='pair'&&$('#pairApply')){
   return $('#pairApply').closest('[hidden]')?$('.labp-tabs button:nth-child(2)'):$('#pairApply')
  }
  if(id==='atlas')return $('#searchSpecies')||$('[data-book="1"]')
  if(id==='finish')return $('#plan209')||$('[data-chapter209="3"]')||$('[data-book="0"]')
  if(id==='resume')return $('[data-track="'+w.lab.training209?.uid+'"]')||$('#allProjects')
  if(id==='warehouse'&&$('.crate')&&w.study.active?.branchTag){
   const lots=stockpile()
   return Array.from(all('[data-drop]')).find(b=>lots[b.dataset.drop]?.node?.tag===w.study.active.branchTag)
  }
  if(web||id==='web')return $('[data-web="4"]:not(.chosen)')
  if(id==='seal'&&w.report&&$('.memo209'))return $('#actions button:first-child:not(:last-child)')
  const task=$('[data-task="'+id+'"]:not(:disabled)')
  if(task&&!task.closest('[hidden]'))return task
 }
 function next(id){
  if(dlg.open)return dialogTarget(id)
  if(id==='wait')return paused?$('#pause'):rate===1?$('[data-rate="3"]'):null
  if(id==='view')return $('#nextGo')
  const group=trayGroup(id)
  if(group>=0&&!controls[id]){
   if(trayIndex>=0)return $('#tray [data-use="'+id+'"]')||$('[data-group="'+group+'"]')
   const k=+id.slice(1)
   if(tool&&((id[0]==='p'&&brush?.id==='plant'+k)||(id[0]==='t'&&brush?.id==='taxon'+k)||
     (id[0]==='a'&&(animalTools[k]===tool||brush?.id==='stock'+k))||id==='algae'&&brush?.id==='pondAlgae'))return $('#hint')
   return $('[data-group="'+group+'"]')
  }
  const key=id.startsWith('@')?id.slice(1):controls[id]
  if(!key)return
  let target=key==='quickBar'?$('[data-group="0"]'):document.getElementById(key)
  if(!target)return
  if(document.body.classList.contains('viewOnlyPanels')&&target.closest('#task,.tapScience,#health,#analytics,#succession'))target=$('#showResearch')
  const hidden=target.closest('[data-foldable][hidden]')
  return hidden?$('#fold-'+hidden.id):target
 }
 function paint(){
  if(!edenPhone.active||muted||!ball||w!==ball){clear();return}
  const id=choice||step
  const target=id&&next(id)
  if(!target||target.disabled||target.closest('[hidden]')){clear();return}
  const mode=holdTip&&target.matches('[data-use]')?'hold':'tap'
  if(marked===target&&target.dataset.trackPhone===mode)return
  clear()
  marked=target
  target.dataset.trackPhone=mode
  target.dataset.cue210='now'
  target.setAttribute('aria-description',holdTip?'长按查看物种需求':'当前步骤')
  if(target.closest('dialog,.panel,#tray')){
   target.classList.add('guided')
   target.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'})
  }
 }
 function bind(){
  document.addEventListener('click',e=>{
   if(!edenPhone.active)return
   const node=e.target.closest('button')
   if(node?.id==='foodWeb')web=true
   if(node?.dataset.web==='4'||!dlg.open)web=false
   if(node&&node.id!=='nextGo'&&node!==prompt?.lastChild)dismiss()
   if(node===marked&&choice.startsWith('@')&&node.id===choice.slice(1))choice=''
   if(node?.id==='preset')node.dataset.draft210='1'
   if(node?.id==='studyPreset')node.dataset.draft210='1'
   schedule()
  })
  dlg.addEventListener('close',()=>{if(edenPhone.active&&!dlg.open){web=false;schedule()}})
 }
 return {locate,schedule,update,bind}
})()
