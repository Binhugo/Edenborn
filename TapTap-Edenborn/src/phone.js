// TapTap phone HUD. Move the real controls so the guide, disabled states and
// single-player actions have exactly one owner. Touch tablets keep the full UI.
const edenPhone=(()=>{
 const media=matchMedia('(pointer:coarse) and (max-height:600px), (pointer:coarse) and (max-width:600px)')
 const body=document.body,parts=['monitor','task'],positions=[],created=[]
 let active=false,shade
 // Miniatures use the same sunlit left face and shaded right face as the island.
 const face=(d,fill)=>'<path d="'+d+'" fill="'+fill+'" stroke="none"/>'
 const shape=(d,fill)=>'<path d="'+d+'" fill="'+fill+'"/>'
 const line=d=>'<path d="'+d+'"/>'
 const dot=(x,y,r,fill)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>'
 const leaf=shape('M6 21 7 12 14 6 28 3 26 17 19 24 10 25Z','#aada67')+face('M9 23 25 6 22 17 18 22','#48a571')+line('M4 29 22 10m-9 9 1-7m2 4h6')
 const hill=shape('M2 26 12 7 18 16 22 10 30 26Z','#9bce71')+face('M12 9 12 25H23Z','#468b65')+face('M22 12 22 25H28Z','#d99453')+shape('M8 15 12 7 17 15 12 13Z','#fffced')
 const drop=shape('M16 2 25 14 27 21 22 28 14 30 7 26 5 19 8 13Z','#87e1e4')+face('M16 5 16 28 22 26 26 21 24 15Z','#38a1bd')+line('M9 20 12 14')
 const art={
  season:dot(20,11,7,'#ffbd42')+line('M20 1v1m8 2-1 1m4 6h-2M11 4l1 2M4 12l4-1')+shape('M6 27 2 23 3 18 7 16 11 11 18 12 21 16 26 16 30 22 26 27Z','#e0f9ee')+face('M4 22 10 23 13 19 20 21 26 17 29 22 25 26H6Z','#74c6db'),
  studio:dot(23,6,4,'#ffd578')+hill+face('M4 25 13 21 21 25','#d4ee8a'),
  'fold-monitor':shape('M3 6H29V24H3Z','#75b7ac')+face('M5 8H27V22H5Z','#cef5df')+line('M5 16H10L14 10 18 20 22 14H27M14 24V27H9 23 18V24'),
  harvest:shape('M2 27 13 16 16 19 5 30Z','#e89d58')+shape('M7 12 7 21 15 26 23 23 30 13 20 3Z','#79c4ae')+face('M9 13 20 17 21 23 15 25 9 20Z','#bfebdc')+line('M9 16 18 24M14 13 22 20M10 22 17 15M15 25 22 18')+shape('M13 6 18 2 25 5 30 12 28 17 22 17 15 12Z','#fff3c7'),
  storeRoom:shape('M3 10 16 4 29 10V25L16 30 3 25Z','#e9aa58')+face('M17 15 28 11V24L17 28Z','#ba7542')+shape('M2 9 16 3 30 9 16 15Z','#ffdf91')+line('M16 16V29M3 14 16 19 29 14M9 6 22 12V19'),
  foodWeb:line('M13 9 6 23H26L18 9')+dot(7,24,5,'#ffc077')+dot(25,24,5,'#79cfe7')+shape('M11 12 12 6 17 3 24 2 22 10 17 14Z','#a4d968')+line('M10 15 19 7'),
  'fold-task':shape('M11 3H21V6H19V13L28 26 26 29H6L4 26 13 13V6H11Z','#f9fff4')+face('M11 18 20 16 27 26 25 28H7L6 26Z','#7ed6a5')+face('M19 17 26 26 24 28H14Z','#2aa797')+dot(14,23,1.5,'#fffcca')+line('M25 6V12M22 9H28'),
  papers:shape('M5 8 22 3 27 6V25L10 30 5 27Z','#58ae91')+shape('M5 8 22 3 27 6 10 11Z','#fffdda')+line('M10 11V29M15 20 23 18M15 24 20 23')+shape('M15 10 21 8V16L18 14 15 17Z','#f9c064'),
  tree:line('M16 10V17M6 22V17H26V22')+shape('M16 2 23 6V12L16 15 9 12V6Z','#a9db79')+face('M16 9 22 6V11L16 14Z','#53a974')+shape('M1 22 6 20 11 22V28L6 30 1 28Z','#ffcc66')+shape('M21 22 26 20 31 22V28L26 30 21 28Z','#6bd2d2'),
  lens:shape('M17 21 21 17 30 26 26 30Z','#d29658')+dot(13,13,10,'#80d4c8')+face('M6 14 9 8 16 5 20 8 13 10Z','#edffea'),
  leaf,hill,drop,
  paw:dot(6,13,3.4,'#ffcd87')+dot(13,7,3.4,'#ffcd87')+dot(21,7,3.4,'#ffcd87')+dot(27,14,3.3,'#f6ad70')+shape('M7 24 12 16 17 14 21 16 26 23 24 28 17 26 11 28 7 27Z','#f2ab67')+face('M17 15 24 23 23 27 17 25Z','#d37d50'),
  small:shape('M10 11 6 5 9 2 16 8 23 2 27 6 22 12Z','#b7ede3')+shape('M4 15 9 9H23L28 15V21L23 26H10L4 21Z','#f8c24e')+face('M6 20H27L22 25H10Z','#e89138')+line('M12 10V25M20 10V25M28 18H31'),
  star:shape('M16 2 21 11 31 13 23 20 25 30 16 25 6 30 8 20 1 13 11 11Z','#ffcf57')+face('M16 5V17L4 14 12 12Z','#fff2a3')+face('M16 17 28 14 22 20 24 27 16 23 8 27Z','#e9a034')
 }
 function badge(el,id){
  if(!art[id])return
  const icon='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none" stroke="#164b42" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+art[id]+'</svg>'
  el.style.setProperty('--badge','url("data:image/svg+xml,'+encodeURIComponent(icon)+'")')
 }
 function make(parent,tag,cls,html){
  const node=document.createElement(tag)
  node.className=cls;node.innerHTML=html||''
  parent.append(node);created.push(node);return node
 }
 function move(el,parent,label){
  const origin=document.createComment(el.id),aria=el.getAttribute('aria-label')
  el.before(origin);positions.push({origin,el,aria});parent.append(el)
  if(!label)return
  el.dataset.tapLabel=label
  badge(el,el.id)
 }
 function close(){
  for(const id of parts)if(!$('#'+id).hidden)setFold(id,true,false)
 }
 function panel(id,fold){
  if(!active||!parts.includes(id))return
  if(!fold){
   hideTray()
   const other=id==='task'?'monitor':'task'
   if(!$('#'+other).hidden)setFold(other,true,false)
   $('#'+id).scrollTop=0
  }
  if(!fold&&w)sync()
  if(id==='task'){
   const b=$('#fold-task')
   b.title=fold?'展开实验 · 封闭预演与实验复盘':'收起实验'
   b.setAttribute('aria-label',b.title)
  }
  shade.hidden=parts.every(p=>$('#'+p).hidden)
  body.classList.toggle('tapPanelOpen',!shade.hidden)
 }
 function sync(){
  if(!active)return
  if(body.classList.contains('viewOnlyPanels')&&!w.showResearch&&!$('#task').hidden)close()
  const flag=(id,label)=>{
   const b=$('#'+id)
   if(b.dataset.tapLabel!==label)b.dataset.tapLabel=label
  }
  if(!$('#monitor').hidden){
   const el=$('#monitor .tapSummary'),value=sceneName()+' · 湿度 '+Math.round(humidity())+'%'
   if(el.textContent!==value)el.textContent=value
  }
  if(!$('#task').hidden){
   const el=$('#task .tapSummary')
   const value=w.study.active?.name||''
   if(el.textContent!==value)el.textContent=value
  }
  flag('fold-task',w.wait25?.phase==='choose'?'待决定':w.wait25?'观察中':w.pending?'领奖':w.report?'定稿':w.closed?'封闭中':'实验')
  flag('proposal',w.study.active?'课题':w.lab.projects?.length?'全站课题':'选题')
  flag('papers',w.report||w.pending?'论文集':'研究室')
  hint()
 }
 function hint(){
  if(active)$('#hint').hidden=!tool&&!w.closed
 }
 function tray(root,i,force){
  if(!force)root.scrollTop=0
  root.querySelector('.trayTitle span').textContent=i===5?'轻点选用 · ★ 取消收藏':'长按查看详情 · ★ 加入常用'
  root.querySelector('#trayX').setAttribute('aria-label','关闭投放列表')
 }
 function mount(){
  body.classList.add('tapPhone')
  make(body,'div','trayShade').onclick=hideTray
  shade=make(body,'div','tapShade');shade.hidden=true;shade.onclick=close
  const left=make(body,'div','tapKeys tapEco'),right=make(body,'div','tapKeys tapScience')
  for(const [group,items]of [[left,[['season','环境台'],['studio','造景台'],['fold-monitor','监测'],['foodWeb','食物网'],['harvest','收集'],['storeRoom','仓库']]],[right,[['proposal','课题'],['fold-task','实验'],['papers','研究室'],['tree','科技树']]]]){
   for(const [id,label]of items)move($('#'+id),group,label)
  }
  const dockArt=['lens','leaf','paw','small','hill','drop','star']
  all('#dock button').forEach((b,i)=>badge(b,dockArt[i]))
  for(const id of parts){
   const host=$('#'+id)
   const title=make(host,'div','tapTitle','<strong>'+(id==='monitor'?'生态监测':'封闭实验')+'</strong><button aria-label="关闭面板">×</button>')
   host.prepend(title)
   const summary=make(host,'div','tapSummary');title.after(summary)
   if(id==='monitor'){title.querySelector('strong').after(summary);move($('#hideGear'),title)}
   title.querySelector('[aria-label="关闭面板"]').onclick=close
  }
  for(const id of [...parts,'corner','quickBar'])setFold(id,parts.includes(id),false)
  move($('#nextTask'),body)
  phoneDialogs.watch(true)
  taskCue210.refresh()
 }
 function restore(){
  phoneDialogs.watch(false)
  if(!$('#tray').hidden)hideTray()
  body.classList.remove('tapPhone','tapPanelOpen')
  for(const {origin,el,aria}of positions.splice(0)){
   origin.replaceWith(el);el.style.removeProperty('--badge');delete el.dataset.tapLabel
   if(aria==null)el.removeAttribute('aria-label');else el.setAttribute('aria-label',aria)
  }
  all('#dock button').forEach(b=>b.style.removeProperty('--badge'))
  for(const el of created.splice(0))el.remove()
  $('#hint').hidden=false
  for(const id of [...parts,'corner','quickBar']){
   let fold=parts.includes(id)&&innerWidth<=760
   try{const val=localStorage.getItem(sideKey205(id));if(val!==null)fold=val==='1'}catch{}
   setFold(id,fold,false)
  }
 }
 function bind(){
  active=media.matches
  if(active)mount()
  media.addEventListener('change',e=>{
   if(active===e.matches)return
   active=e.matches
   if(active)mount();else restore()
   fit();hud()
  })
  document.addEventListener('click',e=>{
   if(active&&!shade.hidden&&e.target.closest('.panel button')&&
    (dlg.open||e.target.closest('#seal,#layers18')))close()
  })
  document.addEventListener('keydown',e=>{
   if(active&&e.key==='Escape'&&!dlg.open&&!shade.hidden){e.stopImmediatePropagation();close()}
  },true)
 }
 return {bind,panel,sync,hint,close,tray,get panelOpen(){return active&&!shade.hidden},get active(){return active}}
})()
