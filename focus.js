// Pointer lock is requested only by an explicit landing or inspection action.
// Keep free mouse look available to touch devices, embedded views and players
// who want access to the toolbar. Neither path uses the screen edges to turn.
const focus206=(()=>{
 const canvas=document.getElementById('view')
 const prompt=document.getElementById('pointer206')
 const lockButton=prompt.querySelector('button')
 const status=prompt.querySelector('span')
 const held=()=>document.pointerLockElement===canvas
 let mode='off',attempt=0,touch=false,resume=false,had=false,keyUntil=0,modern=false
 function set(next){
  mode=next
  prompt.hidden=next!=='released'&&next!=='denied'
  status.textContent=next==='denied'?'当前窗口未能锁定鼠标':'已释放鼠标 · 再按 Esc 离开'
  lockButton.textContent=next==='denied'?'重试锁定':'继续观察'
  document.body.classList.toggle('locked206',next==='locked')
  document.body.classList.toggle('released206',!prompt.hidden)
  const escape=document.getElementById('esc206')
  escape.textContent=next==='locked'?'释放鼠标':'离开'
  redraw=true
 }
 function unlock(){
  attempt++;stopSwim()
  if(held())document.exitPointerLock()
 }
 function release(){
  if(!waterView||mode==='off'||mode==='free')return
  resume=false
  if(scenic)setScenic(false)
  if(following)endFollow()
  set('released');unlock()
 }
 function fail(id,err){
  if(attempt!==id||mode!=='pending'||held()||!waterView)return
  stopSwim()
  if(!canvas.requestPointerLock||err?.name==='NotSupportedError'){
   set('free');toast('当前窗口不支持鼠标锁定，移动鼠标即可环视')
  }else{
   set('denied')
   status.textContent=/immediately after|cooldown/i.test(err?.message||'')?'刚刚解锁，请稍候重试':'当前窗口未能锁定鼠标'
  }
 }
 function lock(){
  if(!waterView||dlg.open||mode==='pending')return
  if(touch){set('free');return}
  if(held()){set('locked');return}
  stopSwim()
  const id=++attempt
  set('pending')
  if(!canvas.requestPointerLock)return fail(id)
  try{
   modern=false
   const task=canvas.requestPointerLock()
   modern=!!task?.catch
   if(modern)task.catch(err=>fail(id,err))
  }catch(e){fail(id,e)}
 }
 lockButton.onclick=lock
 prompt.lastElementChild.onclick=()=>{set('free');unlock()}
 document.addEventListener('pointerdown',e=>{touch=e.pointerType==='touch'||e.pointerType==='pen'},true)
 document.addEventListener('keydown',e=>{
  if(!e.repeat&&!e.altKey&&!e.ctrlKey&&!e.metaKey)touch=false
  if(e.key!=='Escape'||dlg.open||!waterView)return
  if(held()||mode==='pending'||performance.now()<keyUntil){
   e.stopImmediatePropagation()
   if(held()||mode==='pending'){release();keyUntil=performance.now()+175}
  }
 },true)
 document.addEventListener('keyup',e=>{if(e.key==='Escape')keyUntil=0},true)
 document.addEventListener('pointerlockchange',()=>{
  const was=had
  had=held()
  if(had){
   if(!waterView||dlg.open||mode!=='pending'&&mode!=='locked'){document.exitPointerLock();return}
   set('locked')
  }else if(was&&mode==='locked'&&waterView){
   // The browser may consume Escape without sending a key event.
   release();keyUntil=performance.now()+175
  }
 })
 document.addEventListener('pointerlockerror',()=>{if(!modern)fail(attempt)})
 document.addEventListener('mousemove',e=>{
  if(!waterView||!held()||mode!=='locked'||dlg.open)return
  const x=e.movementX,y=e.movementY
  if(Number.isFinite(x)&&Number.isFinite(y))lookDive({movementX:clamp(x,-150,150),movementY:clamp(y,-150,150)})
 })
 // Locked mouse events need not produce PointerEvents in every browser.
 document.addEventListener('mousedown',e=>{
  if(mode!=='locked'||!held()||!waterView||dlg.open)return
  if(e.button!==0&&e.button!==2)return
  e.preventDefault()
  if(scenic){setScenic(false);return}
  if(e.button===2)wildlife205.gesture()
  else inspectDive()
 })
 function lose(){
  if(mode==='pending'||mode==='locked')release()
 }
 window.addEventListener('blur',lose)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)lose()})
 return {
  enter(wantsLock){resume=false;if(wantsLock&&!touch)lock();else set('free')},
  exit(){if(mode!=='off'){resume=false;set('off');unlock()}},
  modal(){
   if(!waterView)return
   if(held()||mode==='pending'||mode==='locked'){
    resume=true;set('dialog');unlock()
   }else stopSwim()
  },
  closed(byAction=false){
   if(!resume||dlg.open)return
   resume=false
   if(!waterView)return
   if(byAction&&document.hasFocus())lock()
   else set('released')
  },
  click(e){
   if(mode==='released'||mode==='denied'){
    if(e.button===0&&e.pointerType==='mouse')lock()
    else if(e.pointerType==='touch'){set('free');return false}
    return true
   }
   return mode==='locked'||mode==='pending'
  },
  get free(){return mode==='free'||mode==='off'},
  get stopped(){return mode==='released'||mode==='denied'||mode==='pending'},
  get mode(){return mode}
 }
})()
