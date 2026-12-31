// TapTap H5. Touch controls share the game's movement, gesture and inventory paths.
;(()=>{
 if(!matchMedia('(pointer:coarse), (hover:none)').matches)return
 const pad=document.createElement('div')
 pad.id='tapStick'
 pad.innerHTML='<i></i>'
 pad.setAttribute('aria-label','拖动摇杆移动')
 document.body.append(pad)
 const aim=document.createElement('button')
 aim.type='button';aim.id='tapAim';aim.textContent='精瞄'
 aim.setAttribute('aria-label','按住轻步精瞄')
 rise205.before(aim)
 const keys=['KeyA','KeyD','KeyW','KeyS']
 let moving=null,aiming=null,rect
 function move(e){
  if(e.pointerId!==moving)return
  const x=e.clientX-rect.left-rect.width/2,y=e.clientY-rect.top-rect.height/2
  const limit=Math.min(1,rect.width*.31/Math.max(1,Math.hypot(x,y)))
  pad.firstChild.style.transform='translate('+x*limit+'px,'+y*limit+'px)'
  const edge=Math.max(7,.4*Math.max(Math.abs(x),Math.abs(y)))
  keys.forEach((k,i)=>[-x,x,-y,y][i]>edge?swimKeys.add(k):swimKeys.delete(k))
 }
 pad.onpointerdown=e=>{
  if(moving!==null||!waterView||following)return
  moving=e.pointerId;pad.setPointerCapture(moving)
  rect=pad.getBoundingClientRect();move(e)
 }
 pad.onpointermove=move
 aim.onpointerdown=e=>{
  if(aiming!==null||!waterView||following)return
  aiming=e.pointerId;aim.setPointerCapture(aiming);setPrecision(true)
 }
 function reset(e){
  if(moving!==null&&(!e||moving===e.pointerId)){
   moving=null;pad.firstChild.style.transform='';keys.forEach(k=>swimKeys.delete(k))
  }
  if(aiming!==null&&(!e||aiming===e.pointerId)){aiming=null;setPrecision(false)}
 }
 for(const node of [pad,aim])node.onpointerup=node.onpointercancel=node.onlostpointercapture=reset
 if(typeof roamPhone!=="undefined")roamPhone.bind(pad,aim)
 const fingers=new Map()
 let multi=false,prev
 function pair(){
  const [a,b]=fingers.values()
  return {clientX:(a.x+b.x)/2,clientY:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)}
 }
 function touch(e){
  if(e.pointerType!=='touch'||waterView)return
  if(e.type==='pointerdown'){
   view.setPointerCapture(e.pointerId)
   fingers.set(e.pointerId,{x:e.clientX,y:e.clientY})
   if(fingers.size===2){
    start=null
    if(netMode?.drag)abortCast207()
    multi=true;prev=pair()
   }else if(!multi&&netMode?.batch){
    start=null;e.stopImmediatePropagation();beginCatch(e);return
   }
  }
  if(!fingers.has(e.pointerId))return
  const end=e.type==='pointerup'||e.type==='pointercancel'||e.type==='lostpointercapture'
  if(end)fingers.delete(e.pointerId)
  if(!multi)return
  e.stopImmediatePropagation()
  if(!fingers.size){multi=false;return}
  if(fingers.size!==2)return
  if(end){prev=pair();return}
  if(e.type!=='pointermove')return
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY})
  const next=pair()
  az-=(next.clientX-prev.clientX)*.008
  el=clamp(el+(next.clientY-prev.clientY)*.006,-1.56,1.56)
  if(prev.d>12&&next.d>12)zoomBy(next.d/prev.d,next)
  else camera()
  prev=next
 }
 for(const type of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture'])view.addEventListener(type,touch,true)
 function cancel(){
  reset();fingers.clear();multi=false;start=null;finger205=null
  if(netMode?.drag)abortCast207()
 }
 window.addEventListener('blur',cancel)
 document.addEventListener('visibilitychange',cancel)
 // In landscape a finger starting on a scrolling row may end over its action.
 // Cancel native activation on a drag or a second contact. Leave normal taps
 // and input/slider gestures to their original handlers.
 let press=null
 document.addEventListener('touchstart',e=>{
  if(!edenPhone.active||waterView&&!dlg.open){press=null;return}
  if(e.touches.length!==1){if(press)press.moved=true;return}
  const btn=e.target.closest('button')
  press=btn?{btn,p:e.touches[0],moved:false}:null
 },{capture:true,passive:true})
 document.addEventListener('touchmove',e=>{
  if(!press||press.moved)return
  const p=e.touches[0]
  press.moved=e.touches.length!==1||Math.hypot(p.clientX-press.p.clientX,p.clientY-press.p.clientY)>10
 },{capture:true,passive:true})
 document.addEventListener('touchcancel',()=>press=null,true)
 document.addEventListener('touchend',e=>{
  if(!press)return
  const {btn,p,moved}=press,end=e.changedTouches[0]
  if(!e.touches.length)press=null
  if(!e.cancelable)return
  if(moved||p.identifier!==end.identifier||Math.hypot(p.clientX-end.clientX,p.clientY-end.clientY)>10||
    !btn.contains(document.elementFromPoint(end.clientX,end.clientY)))e.preventDefault()
 },{capture:true,passive:false})
 // Mobile browsers can suppress a click just after a drag. Consume this
 // one tap and use the same button action, leaving mouse/keyboard alone.
 for(const button of document.querySelectorAll('#netBar button,#netGuide207 button,.tapKeys #storeRoom,.tapKeys #harvest')){
  let down
  button.addEventListener('touchstart',e=>{
   down=null
   if(button.disabled||e.touches.length!==1||!e.cancelable)return
   e.preventDefault()
   if(e.defaultPrevented)down=e.touches[0]
  },{passive:false})
  button.addEventListener('touchmove',e=>{
   const p=e.touches[0]
   if(down&&(e.touches.length!==1||Math.hypot(p.clientX-down.clientX,p.clientY-down.clientY)>12))down=null
  },{passive:true})
  button.addEventListener('touchcancel',()=>{down=null})
  button.addEventListener('touchend',e=>{
   const from=down,p=e.changedTouches[0]
   down=null
   if(!from||p.identifier!==from.identifier||e.touches.length||e.defaultPrevented)return
   if(button.contains(document.elementFromPoint(p.clientX,p.clientY)))button.click()
  })
 }
 // Chrome may swallow the first click after a flick on the 3D canvas.
 // Delegate for controls rebuilt during play. Only intercept a short stationary
 // finger tap; keep native scrolling, form controls and mouse clicks intact.
 let quickTap
 document.addEventListener('touchstart',e=>{
  quickTap=null
  if(!edenPhone.active||e.touches.length!==1)return
  if(waterView&&!dlg.open)return
  const button=e.target.closest('#waterView,#acMenu,#acHint,#nextGo,.crate button[data-drop],#fillLake,#studyPreset,#dock button,#tray button[data-use],.tapKeys button:not(#storeRoom,#harvest)')
  if(button&&!button.disabled)quickTap={button,from:e.touches[0],time:e.timeStamp}
 },{passive:true})
 document.addEventListener('touchmove',e=>{
  if(!quickTap)return
  const p=e.touches[0]
  if(e.touches.length!==1||Math.hypot(p.clientX-quickTap.from.clientX,p.clientY-quickTap.from.clientY)>10)quickTap=null
 },{passive:true})
 document.addEventListener('touchcancel',()=>{quickTap=null})
 document.addEventListener('touchend',e=>{
  const tap=quickTap,p=e.changedTouches[0]
  quickTap=null
  if(!tap||!e.cancelable||e.defaultPrevented||e.touches.length||p.identifier!==tap.from.identifier||e.timeStamp-tap.time>600)return
  if(!tap.button.contains(document.elementFromPoint(p.clientX,p.clientY)))return
  e.preventDefault()
  if(e.defaultPrevented)tap.button.click()
 },{passive:false})
 // Only replace input hints on touch devices. Do not rebuild interactive rows.
 function hints(node){
  for(const n of node.childNodes){
   if(n.nodeType!==3)continue
   const s=n.data.replace('左键旋转 · 右键拖选投放区域','双指旋转缩放 · 单指框选')
    .replace('批量投放时右键拖选区域','批量投放时单指拖选区域')
    .replace('右键可反复拉网，左键单独增减，按 Esc 退出','单指拖动追加，轻点增减，双指旋转缩放')
    .replace('拖动旋转 · 指向目标滚轮缩放 · 点击生物查看','单指旋转 · 双指缩放 · 轻触查看')
    .replace('右键取消','点观察取消')
   if(n.data!==s)n.data=s
  }
 }
 for(const n of [$('#hint'),$('#catchInfo')]){
  hints(n);new MutationObserver(()=>hints(n)).observe(n,{childList:true})
 }
 new MutationObserver(()=>{
  if(dlg.open)dlg.querySelectorAll('#content>p').forEach(hints)
 }).observe(dlg,{attributes:true,attributeFilter:['open']})
})()
