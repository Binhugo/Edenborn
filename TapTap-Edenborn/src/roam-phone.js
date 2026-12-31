// One finger owns one role until release. Touch never changes simulation rules.
const roamPhone=(()=>{
 const held=new Map(),keys=['KeyA','KeyD','KeyW','KeyS']
 let pad,aim,info,next,walking=false,forward=0,right=0
 const icons={
  rise205:'<path d="M4 14 14 3 24 14H18V22H10V14Z" fill="#ffa552"/><path d="M8 25H20"/>',
  tapAim:'<circle cx="14" cy="14" r="9" fill="#c0ea9c"/><circle cx="14" cy="14" r="2.5" fill="#205c50"/><path d="M14 2V8M14 20V26M2 14H8M20 14H26"/>',
  roamInfo:'<circle cx="11" cy="11" r="8" fill="#83e0cf"/><path d="M17 17 24 24" stroke-width="4"/><path d="M7 10 10 7" stroke="white"/>',
  roamNext:'<path d="M3 10 7 5H23L19 2M25 18 21 23H5L9 26"/><circle cx="14" cy="14" r="5" fill="#fcbd58"/>',
  follow:'<path d="M14 12Q7 13 6 21Q6 26 14 23Q22 26 22 21Q21 13 14 12" fill="#efa85d"/><g fill="#f8c177"><ellipse cx="5" cy="11" rx="2.3" ry="3"/><ellipse cx="11" cy="6" rx="2.3" ry="3"/><ellipse cx="18" cy="6" rx="2.3" ry="3"/><ellipse cx="24" cy="11" rx="2.3" ry="3"/></g>',
  heart:'<path d="M14 23 4 13 3 7 7 3 11 3 14 6 17 3 21 3 25 7 24 13Z" fill="#ff917b"/><path d="M6 9 9 6" stroke="white"/>',
  plant:'<path d="M7 21Q1 8 24 3Q25 26 7 21Z" fill="#a9da76"/><path d="M4 25 18 10M11 17V11M14 14H19"/>',
  water:'<path d="M14 2 5 15 6 21 11 25H17L22 21 23 15Z" fill="#79d9e8"/><path d="M9 17 12 12" stroke="white"/>'
 }
 function label(el,key,text){
  if(el.dataset.pic!==key){
   const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 28 28" stroke="#144d45" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" fill="none">'+icons[key]+'</svg>'
   el.style.setProperty('--roamArt','url("data:image/svg+xml,'+encodeURIComponent(svg)+'")')
   el.dataset.pic=key
  }
  if(el.dataset.word!==text)el.dataset.word=text
 }
 function clearTarget(){
  if(!info)return
  info.hidden=next.hidden=true
 }
 function target(plant,verb,other){
  if(!info)return
  info.hidden=!!following
  next.hidden=!!following||assistCount<2
  label(action205,plant?'plant':'follow',plant?(verb.startsWith('靠近')?'靠近轻触':'轻触'):'跟随')
  const water=other.includes('水')
  const text=other.startsWith('再靠近')?'再靠近':other.includes('停步')?'停步轻抚':other.includes('轻抚')?'抚摸':water?'拨水':other.includes('陪伴')?'陪伴':other.includes('扇')?'扇风':'示意'
  label(signal207,water?'water':'heart',text)
 }
 function zero(){
  walking=false;forward=right=0
  pad.firstChild.style.transform=''
  for(const k of keys)swimKeys.delete(k)
 }
 function cancel(){
  if(!pad)return
  held.clear();zero();aim.classList.remove('pressed');swimKeys.delete('Space')
 }
 function stick(t,e){
  const dx=e.clientX-t.cx,dy=e.clientY-t.cy,d=Math.hypot(dx,dy)
  const k=Math.min(1,t.r/(d||1))
  const scale=clamp((d-6)/(t.r-6),0,1)/(d||1)
  right=dx*scale;forward=-dy*scale;walking=true
  pad.firstChild.style.transform='translate3d('+dx*k+'px,'+dy*k+'px,0)'
  keys.forEach((key,i)=>[-right,right,forward,-forward][i]>.12?swimKeys.add(key):swimKeys.delete(key))
 }
 function press(e){
  const b=e.currentTarget
  if(e.pointerType!=='touch'||!edenPhone.active||!waterView||dlg.open)return
  e.stopImmediatePropagation();e.preventDefault()
  if(b.disabled||b.hidden||scenic&&b!==view||following&&b!==view&&b!==leaveFish&&b.id!=='waterView')return
  if(b===view&&!scenic&&e.clientX<innerWidth*.32)return
  for(const t of held.values())if(t.b===b)return
  const t={b,x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,drag:false,time:e.timeStamp,subject:aimed}
  held.set(e.pointerId,t)
  if(b.id==='waterView')b.dataset.lastExit=String(e.timeStamp)
  b.setPointerCapture(e.pointerId)
  if(b===pad){
   const r=pad.getBoundingClientRect()
   t.cx=r.x+r.width/2;t.cy=r.y+r.height/2;t.r=r.width*.32
   stick(t,e)
  }else if(b===aim){
   aim.classList.add('pressed');setPrecision(true)
  }else if(b===rise205)swimKey({code:'Space',preventDefault(){}})
 }
 function track(e){
  const t=held.get(e.pointerId)
  if(!t||t.b!==e.currentTarget)return
  e.stopImmediatePropagation()
  if(e.cancelable)e.preventDefault()
  const b=t.b,pan=b===view||b===aim
  if(e.type==='pointermove'||e.type==='pointerup'){
   if(Math.hypot(e.clientX-t.sx,e.clientY-t.sy)>(pan?5:10))t.drag=true
   if(pan&&t.drag){
    const gain=following?1.3:1.12
    lookDive({movementX:(e.clientX-t.x)*gain,movementY:(e.clientY-t.y)*gain})
    t.x=e.clientX;t.y=e.clientY
   }
   if(e.type==='pointermove'){if(b===pad)stick(t,e);return}
  }
  held.delete(e.pointerId)
  if(b===pad)return zero()
  if(b===aim){aim.classList.remove('pressed');setPrecision(false);return}
  if(b===rise205){swimKeys.delete('Space');return}
  if(t.drag||e.type!=='pointerup'||e.timeStamp-t.time>700||!waterView||dlg.open||b.hidden||!edenPhone.active)return
  if(b===view){
   if(scenic)return setScenic(false)
   if(following||Math.hypot(t.sx-innerWidth/2,t.sy-innerHeight/2)>37||!t.subject)return
  }else if(!b.contains(document.elementFromPoint(e.clientX,e.clientY)))return
  if(b.id==='waterView'||b===leaveFish)return b.click()
  if(b===next){
   lastScan=performance.now();showTarget(reticleTarget(true));redraw=true
   finderTime204=-Infinity;updateFinder204(aimed,lastScan);return
  }
  if(!t.subject||t.subject!==activeSubject206())return toast('目标移动了，请重新对准')
  if(b===view||b===info)inspectDive()
  else b.click()
 }
 function bind(stickPad,focus){
  pad=stickPad;aim=focus
  const button=(id,word)=>{
   const el=document.createElement('button')
   el.id=id;el.textContent=word;el.type='button';el.hidden=true
   rise205.after(el);return el
  }
  info=button('roamInfo','详情');next=button('roamNext','切换')
  info.onclick=inspectDive
  next.onclick=()=>{showTarget(reticleTarget(true));redraw=true}
  for(const el of [aim,rise205,info,next])label(el,el.id,el.textContent)
  pad.insertAdjacentHTML('beforeend','<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M44 14 50 8 56 14M44 86 50 92 56 86M14 44 8 50 14 56M86 44 92 50 86 56"/></svg>')
  for(const el of [pad,view,aim,rise205,action205,signal207,leaveFish,info,next,$('#waterView')]){
   el.addEventListener('pointerdown',press,true)
   for(const ev of ['pointermove','pointerup','pointercancel','lostpointercapture'])el.addEventListener(ev,track,true)
   // A real touch click after pointerup would apply the same action twice.
   el.addEventListener('click',e=>{
    if(edenPhone.active&&e.detail&&(e.pointerType==='touch'||e.sourceCapabilities?.firesTouchEvents)&&(waterView||el.id==='waterView'&&e.timeStamp-Number(el.dataset.lastExit)<650)){
     e.preventDefault();e.stopImmediatePropagation()
    }
   },true)
  }
  function reset(){if(held.size)stopSwim()}
  window.addEventListener('resize',reset)
  window.addEventListener('pagehide',reset)
 }
 function tip(s){
  return String(s).replace(/按住 Shift/g,'按住精瞄').replace('按 F 停止跟随','结束跟随').replace('按左键观察','点详情').replace('左键查看详情','点详情').replace('右键互动','轻点互动按钮')
 }
 return {bind,cancel,clearTarget,target,tip,get walking(){return walking},get right(){return right},get forward(){return forward}}
})()
