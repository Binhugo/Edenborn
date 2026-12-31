// Reuse the atlas renderer and stock controls. Never rebuild a live form on resize.
const bookPhone=(()=>{
 let owner=null,active=null,observer=null,lastGap=0,returning=null
 const fingers=new Map()
 const undo=[]
 function label(node,text){
  if(!node)return
  const prev=node.textContent
  node.textContent=text
  undo.push(()=>{node.textContent=prev})
 }
 function modelGesture(e){
  const canvas=e.target
  if(canvas.id!=='turnModel'||e.pointerType!=='touch')return
  if(e.type==='pointerup'||e.type==='pointercancel'){fingers.delete(e.pointerId);lastGap=0;return}
  if(e.type!=='pointerdown'&&!fingers.has(e.pointerId))return
  fingers.set(e.pointerId,e)
  if(fingers.size!==2)return
  e.stopPropagation()
  if(e.type==='pointerdown'){
   canvas.onpointercancel?.(e)
   canvas.setPointerCapture(e.pointerId)
  }
  const [a,b]=fingers.values(),gap=Math.hypot(b.clientX-a.clientX,b.clientY-a.clientY)
  if(lastGap&&Math.abs(gap-lastGap)<Math.max(5,lastGap*.08))return
  if(lastGap)canvas.dispatchEvent(new WheelEvent('wheel',{deltaY:gap>lastGap?-1:1,cancelable:true}))
  lastGap=gap
 }
 function remember(e){
  if(e.target.closest('[data-species]'))returning={
   search:owner.querySelector('#searchSpecies').value,
   filter:owner.querySelector('#filterSpecies').value,
   scroll:owner.querySelector('.offerGrid').scrollTop
  }
 }
 const events=['pointerdown','pointermove','pointerup','pointercancel']
 function detach(){
  if(!owner)return
  observer?.disconnect();observer=null
  owner.removeEventListener('click',remember,true)
  for(const name of events)owner.removeEventListener(name,modelGesture,true)
  fingers.clear();lastGap=0
  while(undo.length)undo.pop()()
  delete owner.dataset.pocketBook
  active=owner=null
 }
 function reset(changing=false){
  detach()
  if(!changing)returning=null
 }
 function adapt(root,dialog){
  const key=root.querySelector('.gTabs [data-book].chosen,#lib209,.fieldPage,#netChoices,.crate,#shots194,:scope > img.photo194')
  if(!key){detach();returning=null;return}
  if(active===key)return
  detach()
  const page=['guide','atlas','medals','saves'][key.dataset.book]||
    (key.id==='lib209'?'wiki':key.id==='netChoices'?'collect':key.matches('.crate')?'stock':
      key.id==='shots194'?'album':key.matches('img.photo194')?'photo':'model')
  active=key;owner=root
  root.dataset.pocketBook=page
  if(page==='model'||page==='wiki'){
   for(const name of events)root.addEventListener(name,modelGesture,true)
   const detail=key.querySelector('.lr')
   if(detail){
    observer=new MutationObserver(()=>{fingers.clear();lastGap=0})
    observer.observe(detail,{childList:true})
   }
  }
  if(page==='atlas'){
   root.addEventListener('click',remember,true)
   if(returning){
    const search=root.querySelector('#searchSpecies')
    root.querySelector('#filterSpecies').value=returning.filter
    search.value=returning.search
    search.dispatchEvent(new Event('input'))
    root.querySelector('.offerGrid').scrollTop=returning.scroll
   }
  }
  if(page!=='model')returning=null
  if(page==='saves')label(root.querySelector('#album194'),'研究相册 · 查看与拍照')
  if(page==='album'){
   const info=root.querySelector('p')
   label(info,'照片仅保存在本机，不随游戏 JSON 导出。跟随观察时可记录物种。')
   const take=document.createElement('button')
   take.type='button';take.className='go';take.textContent='拍摄当前画面'
   take.onclick=()=>photo194()
   info.append(take)
   undo.push(()=>take.remove())
  }
  if(page==='guide'){
   label(root.querySelector('[data-read209="view"] span'),'纯净视图、配乐与研究相册')
   const row=root.querySelector('.route209 .now')
   if(row){
    const list=row.parentElement
    list.scrollTop=row.getBoundingClientRect().top-list.getBoundingClientRect().top
   }
  }
 }
 return {adapt,reset}
})()
