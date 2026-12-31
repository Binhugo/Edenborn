// Reflow the live controls after their page has finished binding. Restore on rotation.
const phoneDialogs=(()=>{
 const landscape=matchMedia('(orientation:landscape)')
 let rev=0,restore=null,gear=0
 const modules=()=>[typeof habitatPhone==='object'&&habitatPhone,typeof labPhone==='object'&&labPhone,typeof bookPhone==='object'&&bookPhone].filter(Boolean)
 function clear(changing=false){
  if(!changing)gear=0
  rev++
  if(restore){const reset=restore;restore=null;reset(changing)}
 }
 function queue(){
  const token=++rev
  queueMicrotask(()=>{
   if(token!==rev||!edenPhone.active||!landscape.matches||!dlg.open)return
   const root=$('#content'),pages=modules(),undo=[]
   if(!root.querySelector('.hubRows'))gear=0
   restore=changing=>{
    for(const m of pages)m.reset(changing)
    for(const f of undo.reverse())f()
    delete dlg.dataset.sheet
   }
   for(const m of pages)m.adapt(root,dlg)
   if(root.querySelector('#trace193 .trCols'))trace(root,undo)
   else if(root.querySelector('[data-do="baseName"]'))stationPage(root,undo)
   else if(root.querySelector('section:is(.risk0,.risk1,.risk2)'))alerts(root,undo)
   else if(root.querySelector('.modeGrid'))modes(root,undo)
   else if(root.querySelector('.loops'))cyclesPage(root,undo)
   else if(root.querySelector('.songs191'))dlg.dataset.sheet='music'
   else if(root.querySelector('.settings210'))dlg.dataset.sheet='settings'
  })
 }
 function layout(){clear();if(dlg.open)queue()}
 function closed(){if(!dlg.open)clear()}
 function watch(on){
  if(on){
   landscape.addEventListener('change',layout);dlg.addEventListener('close',closed)
   if(dlg.open)queue()
  }else{
   landscape.removeEventListener('change',layout);dlg.removeEventListener('close',closed);clear()
  }
 }
 function el(cls,parent,tag='div'){
  const n=document.createElement(tag);n.className=cls;parent.append(n);return n
 }
 function split(root,undo,cls){
  const nodes=[...root.childNodes],wrap=el('twinPhone '+cls,root)
  undo.push(()=>root.replaceChildren(...nodes))
  return [el('twinNav',wrap),el('twinBody',wrap)]
 }
 function tabs(nav,body,items,initial=0){
  const navs=items.map(([label,nodes],i)=>{
   const b=el('sheetLink',nav,'button')
   b.textContent=label
   const page=el('sheetPart',body)
   page.append(...nodes)
   b.onclick=()=>show(i)
   return {b,page}
  })
  function show(i){
   navs.forEach(({b,page},j)=>{page.hidden=i!==j;b.setAttribute('aria-pressed',String(i===j))})
   body.scrollTop=0
  }
  show(initial)
 }
 function modes(root,undo){
  dlg.dataset.sheet='modes'
  const [nav,body]=split(root,undo,'modesPhone')
  const [hint,options,rules,custom,credit,details]=root.children
  const open=rules.open
  rules.open=true
  undo.push(()=>{rules.open=open})
  tabs(nav,body,[['预设模式',[hint,options]],['自定义',[custom,credit]],['机制对照',[details,rules]]],options.querySelector('.current')?0:1)
 }
 function cyclesPage(root,undo){
  dlg.dataset.sheet='cycles'
  const [nav,body]=split(root,undo,'cyclesPhone')
  const card=root.querySelector('.career'),loops=root.querySelector('.loops'),tip=loops.previousElementSibling
  const extra=[...root.children].filter(n=>n!==card&&n!==loops&&n!==tip&&n!==nav.parentElement)
  const tiles=[...loops.children]
  loops.remove()
  undo.push(()=>loops.replaceChildren(...tiles))
  nav.append(card)
  const items=[['碳氧与水体',tiles.slice(0,2)],['水与养分',tiles.slice(2)]]
  if(extra.length)items.push(['趋势与守恒',extra])
  nav.append(tip)
  tabs(nav,body,items)
 }
 function alerts(root,undo){
  dlg.dataset.sheet='health'
  const sections=[...root.querySelectorAll(':scope > section.box')],h=root.querySelector('h3')
  const [nav,body]=split(root,undo,'alertPhone')
  nav.append(root.querySelector('.career'))
  for(const p of root.querySelectorAll(':scope > p'))nav.append(p)
  const rows=sections.map(s=>{
   const details=s.querySelector('details')
   if(details){
    // Some generic warnings repeat the tip as their only detail.
    if(details.previousSibling?.nodeType===3&&details.textContent.includes(details.previousSibling.data.trim())){
     const text=details.previousSibling,v=text.data
     text.data='';undo.push(()=>text.data=v)
    }
    const open=details.open;details.open=true;undo.push(()=>{details.open=open})}
   return [s.querySelector('b').textContent,s]
  })
  if(h){
   const events=el('box phoneLog',body)
   while(h.nextSibling&&h.nextSibling!==nav.parentElement)events.append(h.nextSibling)
   events.prepend(h);rows.push(['最近记录',events])
  }
  const links=rows.map(([title,s],i)=>{
   const b=el('alertItem '+s.className.replace('box',''),nav,'button')
   b.textContent=title;body.append(s)
   b.onclick=()=>show(i)
   undo.push(()=>s.hidden=false)
   return b
  })
  function show(i){
   rows.forEach(([,s],j)=>{s.hidden=j!==i;links[j].setAttribute('aria-pressed',String(j===i))})
   body.scrollTop=0
  }
  show(0)
 }
 function trace(root,undo){
  const page=root.querySelector('#trace193'),side=page.querySelector('.trCols')
  const content=[...page.childNodes],sections=[...side.children]
  const [events,advice]=sections
  if(!events||!advice)return
  dlg.dataset.sheet='trace'
  const timeline=events.querySelector('b')
  if(timeline&&dlg.querySelector('h2').textContent==='预演曲线'){
   const title=timeline.textContent
   timeline.textContent='预演时间线 · 点击定位'
   undo.push(()=>timeline.textContent=title)
  }
  const plot=el('tracePlot',page),guide=el('traceRight',page)
  const bar=el('traceTabs',guide)
  guide.append(side)
  const info=content.filter(n=>n!==side&&!n.matches?.('.trStatus,.trHead,#plot193,#seek193,#values193'))
  for(const node of content)if(node!==side&&!info.includes(node))plot.append(node)
  tabs(bar,side,[['时间线',[events]],['建议',[advice]],['生态与存续',info]],page.querySelector('.outcome25')?2:page.querySelector('.trStatus p')?1:0)
  undo.push(()=>{side.replaceChildren(...sections);page.replaceChildren(...content)})
 }
 function stationPage(root,undo){
  dlg.dataset.sheet='station'
  const [nav,body]=split(root,undo,'stationPhone')
  nav.append(root.querySelector('.career'),root.querySelector('.tabs'),root.querySelector('[data-do="baseName"]'))
  const list=root.querySelector('.globeGrid')
  if(list){
   const h=root.querySelector('h3'),p=h.nextElementSibling,cards=p.nextElementSibling
   const create=el('phoneBuild',nav,'button')
   create.textContent=h.textContent
   const owned=nav.querySelector('[data-do="tab0"]')
   owned.after(create)
   const my=el('stationMine',body),more=el('stationNew',body)
   my.append(list,list.nextElementSibling);more.append(p,cards)
   const flip=newBall=>{
    owned.disabled=!newBall;create.disabled=newBall
    more.hidden=!newBall;my.hidden=newBall;body.scrollTop=0
   }
   const fn=owned.onclick
   owned.onclick=()=>flip(false);create.onclick=()=>flip(true);flip(false)
   undo.push(()=>{owned.onclick=fn;owned.disabled=true})
   h.remove()
  }else{
   const racks=root.querySelector('.hubRows')
   const nodes=[...root.childNodes].filter(n=>n!==nav.parentElement)
   if(!racks){
    body.append(...nodes);body.classList.add('stationRank')
   }else{
    const i=nodes.indexOf(racks),parts=[...racks.childNodes]
    racks.remove()
    const equipment=el('hubRows',body),intro=el('hubRows',body)
    for(const n of parts)(n.querySelector?.('[data-do^=animal]')?intro:equipment).append(n)
    const bar=el('traceTabs',body),area=el('equipmentBody',body)
    body.classList.add('stationEquipment')
    const pages=[['经费与扩建',nodes.slice(0,i)],['科研设备',[equipment]],['引种与天气',[intro,...nodes.slice(i+1)]]]
    tabs(bar,area,pages,gear)
    bar.addEventListener('click',e=>{if(e.target.matches('button'))gear=[...bar.children].indexOf(e.target)})
    undo.push(()=>racks.replaceChildren(...parts))
   }
  }
 }
 return{queue,clear,watch}
})()