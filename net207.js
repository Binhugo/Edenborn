// Collection is a temporary, paused view of this globe. Keep identities, not
// counts or screen rectangles. Separate object references even when ids match.
const harvest207=(()=>{
 const info=document.getElementById('catchInfo')
 const notice=document.createElement('div'),tip=document.createElement('div')
 notice.id='netGuide207';tip.id='netTip207';tip.hidden=notice.hidden=true
 notice.innerHTML='<strong>连续收集</strong><span>右键拖网追加</span><span>左键点选增减</span><span>左拖旋转</span><span><kbd>Esc</kbd> 退出</span><button>退出收集</button>'
 notice.lastElementChild.onclick=()=>select(0)
 document.body.append(notice,tip)
 const undo=document.createElement('button')
 undo.hidden=true;undo.id='undoNet207';undo.textContent='撤销';undo.title='撤销上一次拉网、点选或清空'
 document.getElementById('cancelNet').before(undo)
 let hoverFrame=0,session=null,boxes=null,lastX=0,lastY=0,mouse=null
 const vec=new T.Vector3(),ray=new T.Raycaster(),mesh=new T.Mesh(),hits=[]
 const matrix=new T.Matrix4()
 function leave(){
  if(hoverFrame)cancelAnimationFrame(hoverFrame)
  hoverFrame=0;tip.hidden=true;mouse=null
 }
 function close(){
  leave();notice.hidden=true;session=null;boxes=null
  document.body.classList.remove('harvest207')
  undo.hidden=true
 }
 function start(){
  session=netMode
  const s=session
  document.body.classList.add('harvest207')
  notice.hidden=undo.hidden=false
  document.getElementById('cancelNet').textContent='清空选择'
  s.home=w
  reset()
 }
 function reset(message=''){
  const s=session
  s.groups=availableLots();s.selected=new Set();s.keep=new Set();s.history=[]
  boxes=null
  update(message)
 }
 function edit(keys){
  if(!session)return prepareNet({keys})
  const s=session
  s.keys=keys;s.history=[]
  // Retain selections for every species that remains checked.
  for(const g of s.groups)if(!keys.has(g.key)&&!algaeGroup(g)){
   for(const a of g.items){s.selected.delete(a);s.keep.delete(a)}
  }
  if(!s.groups.some(g=>keys.has(g.key)&&algaeGroup(g)))for(const a of w.cells)s.selected.delete(a)
  boxes=null;update()
 }
 function remember(){
  const s=session
  s.history.push([new Set(s.selected),new Set(s.keep)])
  if(s.history.length>20)s.history.shift()
 }
 function back(){
  if(!session||!session.history.length||session.drag)return
  ;[session.selected,session.keep]=session.history.pop()
  update()
 }
 undo.onclick=back
 function clear(){
  if(!session||(!session.selected.size&&!session.keep.size))return
  remember();session.selected.clear();session.keep.clear();update()
 }
 function update(message=''){
  const s=session
  leave()
  const out=s.preview=[]
  const water=w.cells.filter(a=>s.selected.has(a))
  for(const g of s.groups){
   if(!s.keys.has(g.key))continue
   if(algaeGroup(g)){
    const fraction=water.length/Math.max(1,w.cells.length)
    const mass=g.items.reduce((sum,a)=>sum+a.share*w.algae*fraction,0)
    if(mass>=.001)out.push({...g,mass,fraction,all:fraction===1})
   }else{
    const items=g.items.filter(a=>s.selected.has(a))
    if(items.length)out.push({...g,items,all:items.length===g.items.length})
   }
  }
  s.bounds=s.projection=null
  netNode().hidden=true
  wrapCatch(out,water)
  undo.disabled=!s.history.length
  document.getElementById('cancelNet').disabled=!s.selected.size&&!s.keep.size
  document.getElementById('confirmNet').disabled=!out.length
  const label=out.map(g=>lotTitle(g)+' '+lotSize(g)+(g.all?'（全部）':'')).join(' · ')
  const hasMore=s.groups.some(g=>s.keys.has(g.key))
  const empty=hasMore?'已勾选 '+s.keys.size+' 种 · 可继续拉网':'本球已无所选物种 · 可改选物种'
  info.replaceChildren()
  const title=document.createElement('strong')
  title.textContent=message||(out.length?'待收集'+(out.length===1?' · '+lotSize(out[0]):' · '+out.length+' 种'):'拉网中 · 时间暂停')
  const detail=document.createElement('span')
  detail.textContent=label||empty
  if(out.length===1&&!message){
   const g=out[0]
   const kept=s.groups.find(row=>row.key===g.key).items.filter(a=>s.keep.has(a)).length
   detail.textContent=lotTitle(g)+(g.all?' · 已全部选中':kept?' · 手动保留 '+amountLabel(g,kept):'')
  }
  info.append(title,detail)
  redraw=true
 }
 function invalidate(){
  boxes=null;leave()
 }
 // Cache model envelopes once per camera change. Only the few plausible
 // targets under the cursor need a triangle test. Never raycast the whole grove.
 function prepare(){
  if(boxes)return boxes
  const items=new Map(),screen=view.getBoundingClientRect()
  const pixels=screen.width/(cam.right-cam.left)
  for(const group of session.groups)if(!algaeGroup(group)&&session.keys.has(group.key)){
   for(const a of group.items)items.set(a,{a,group,parts:[],loX:Infinity,loY:Infinity,loZ:Infinity,hiX:-Infinity,hiY:-Infinity,hiZ:-Infinity})
  }
  for(const pool of [life,flora])for(const [shape,m] of Object.entries(pool.parts)){
   if(!m.count||shape==='shade')continue
   const b=m.instanceMatrix.array
   const r=shape==='cube'?.5:1,h=shape==='rock'||shape==='gem'?1:.5
   for(let i=0,j=0;i<m.count;i++,j+=16){
    const q=items.get(m.userData.targets[i])
    if(!q)continue
    q.parts.push([m,j])
    const x=b[j+12],y=b[j+13],z=b[j+14]
    const dx=r*(Math.abs(b[j])+Math.abs(b[j+8]))+h*Math.abs(b[j+4])
    const dy=r*(Math.abs(b[j+1])+Math.abs(b[j+9]))+h*Math.abs(b[j+5])
    const dz=r*(Math.abs(b[j+2])+Math.abs(b[j+10]))+h*Math.abs(b[j+6])
    q.loX=Math.min(q.loX,x-dx);q.hiX=Math.max(q.hiX,x+dx)
    q.loY=Math.min(q.loY,y-dy);q.hiY=Math.max(q.hiY,y+dy)
    q.loZ=Math.min(q.loZ,z-dz);q.hiZ=Math.max(q.hiZ,z+dz)
   }
  }
  matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
  const list=[]
  function project(x,y,z){
   vec.set(x,y,z).applyMatrix4(matrix)
   vec.x=screen.left+(1+vec.x)*screen.width*.5
   vec.y=screen.top+(1-vec.y)*screen.height*.5
  }
  for(const q of items.values()){
   const {a}=q
   if(!q.parts.length)continue
   const u=(q.loX+q.hiX)/2,v=(q.loZ+q.hiZ)/2
   const plant=q.group.base[0]==='p'
   project(u,(q.loY+q.hiY)/2,v)
   q.x=vec.x;q.y=vec.y
   q.radius=.5*pixels*Math.hypot(q.hiX-q.loX,q.hiY-q.loY,q.hiZ-q.loZ)
   const x=plant?a.x:u,z=plant?a.z:v
   project(x,Math.max(hasLake()?.084:-2,robotFloor(x,z))+.014,z)
   q.px=vec.x;q.py=vec.y
   list.push(q)
  }
  const water=[]
  if(session.groups.some(g=>algaeGroup(g)&&session.keys.has(g.key)))for(const a of w.cells){
   project(a.x,.098,a.z);water.push({a,x:vec.x,y:vec.y})
  }
  boxes={screen,list,water,items}
  return boxes
 }
 function pick(x,y){
  const {list,screen}=prepare()
  ray.setFromCamera({x:(x-screen.left)*2/screen.width-1,y:1-(y-screen.top)*2/screen.height},cam)
  let closest=null,depth=Infinity,near=null,score=Infinity
  for(const q of list){
   const dx=x-q.x,dy=y-q.y,d=dx*dx+dy*dy
   const size=Math.max(10,q.radius+3)
   if(d>size*size)continue
   const assist=Math.min(24,Math.max(9,q.radius*.56))
   if(d<assist*assist&&d<score){near=q;score=d}
   for(const [m,j] of q.parts){
    if(m.userData.targets[j/16]!==q.a)continue
    mesh.geometry=m.geometry;mesh.material=m.material
    mesh.matrixWorld.fromArray(m.instanceMatrix.array,j)
    hits.length=0;mesh.raycast(ray,hits)
    for(const hit of hits)if(hit.distance<depth){closest=q;depth=hit.distance}
   }
  }
  return closest||near
 }
 function sweep(r){
  const {list,water}=prepare(),s=session
  const inside=(x,y)=>x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom
  let n=0
  function add(a){
   if(s.keep.has(a)||s.selected.has(a))return
   if(!n++)remember()
   s.selected.add(a)
  }
  for(const q of list)if(inside(q.px,q.py)||q.group.base[0]!=='p'&&inside(q.x,q.y))add(q.a)
  for(const q of water)if(inside(q.x,q.y))add(q.a)
  update(n?'':s.selected.size?'没有新增目标 · 已保留前面的选择':'网内没有可选目标')
 }
 function toggle(e){
  const q=pick(e.clientX,e.clientY)
  if(!q)return
  remember()
  const {selected,keep}=session
  if(selected.delete(q.a))keep.add(q.a)
  else{keep.delete(q.a);selected.add(q.a)}
  update()
  if(e.pointerType==='mouse')hover(e)
 }
 function hover(e){
  if(!session||e.pointerType==='touch'||dlg.open||session.drag)return
  lastX=e.clientX;lastY=e.clientY
  if(hoverFrame)return
  hoverFrame=requestAnimationFrame(()=>{
   hoverFrame=0
   if(!session||dlg.open||session.drag)return
   const q=pick(lastX,lastY)
   tip.hidden=!q
   if(!q)return
   if(q!==mouse){
    mouse=q
    const inNet=session.selected.has(q.a)
    tip.textContent=(inNet?'− 取消选中  ':'＋ 加入选择  ')+lotTitle(q.group)+' #'+q.a.id
    tip.classList.toggle('remove',inNet)
   }
   tip.style.left=clamp(lastX,115,innerWidth-115)+'px'
   tip.style.top=(lastY<65?lastY+42:lastY-15)+'px'
  })
 }
 return {start,reset,edit,close,clear,sweep,toggle,hover,leave,invalidate,back,get active(){return session!==null},get boxes(){return prepare().items}}
})()
