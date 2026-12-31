// Keep the game's controls and event handlers alive when changing phone sections.
const habitatPhone=(()=>{
 let marker,undo=[]
 function reset(){
  marker=null
  while(undo.length)undo.pop()()
 }
 function adapt(root,dialog){
  const board=root.querySelector('#climateBoard'),tabs=root.querySelector('.gardenHead + .gTabs')
  const next=board||tabs
  if(marker===next)return
  reset()
  if(!next||!document.body.classList.contains('tapPhone')||!matchMedia('(orientation:landscape)').matches)return
  marker=next
  const web=tabs?.querySelector('[data-web].chosen'),garden=tabs?.querySelector('[data-g].chosen')
  if(!board&&!web&&!garden){marker=null;return}
  root.dataset.hp=board?'climate':web?'w'+web.dataset.web:'g'+garden.dataset.g
  undo.push(()=>{delete root.dataset.hp;delete root.dataset.hpPart})
  const el=(kind,name,label)=>{
   const x=document.createElement(kind)
   if(name)x.className=name
   if(label)x.textContent=label
   if(kind==='button')x.type='button'
   return x
  }
  function attach(at,x,position='before'){
   at[position](x)
   undo.push(()=>x.remove())
  }
  // New controls are outside disabled fieldsets, so locked experiments are still readable.
  function sections(labels,selected){
   const bar=el('div','hpParts')
   const show=i=>{
    root.dataset.hpPart=String(i)
    Array.from(bar.children).forEach((b,j)=>b.setAttribute('aria-pressed',j===i?'true':'false'))
    root.scrollTop=0
   }
   labels.forEach((label,i)=>{
    const b=el('button','',label)
    b.onclick=()=>show(i)
    bar.append(b)
   })
   attach(board||tabs,bar,board?'before':'after')
   show(selected)
  }
  function fold(items,title){
   if(!items.length)return
   const fold=el('details','hpHelp')
   fold.append(el('summary','',title))
   attach(items[0],fold)
   items.forEach(n=>{
    const anchor=document.createComment('hp')
    n.before(anchor)
    fold.append(n)
    undo.push(()=>anchor.replaceWith(n))
   })
  }
  const table=root.querySelector(board?'.needs':'.gTabs~table')
  if(table&&(board||['2','4'].includes(web?.dataset.web))){
   const rows=Array.from(table.rows).slice(1)
   const select=el('select','hpFind')
   select.setAttribute('aria-label','按物种筛选')
   select.add(new Option('全部物种 · '+rows.length,''))
   rows.forEach((r,i)=>select.add(new Option(r.cells[0].textContent,String(i))))
   // Keep both the species picker and the page controls above the data.
   const pager=el('div','hpPaging hpRows')
   const prev=el('button','','‹'),next=el('button','','›'),status=el('small')
   prev.setAttribute('aria-label','上一页物种');next.setAttribute('aria-label','下一页物种')
   const size=board?Math.max(4,Math.floor((innerHeight-235)/27)):Math.max(3,Math.floor((innerHeight-245)/40))
   let page=0
   const count=Math.max(1,Math.ceil(rows.length/size))
   function display(index){
    const chosen=select.value!==''
    page=Math.max(0,Math.min(index,count-1))
    rows.forEach((r,i)=>r.classList.toggle('hpAway',chosen?+select.value!==i:Math.floor(i/size)!==page))
    prev.disabled=chosen?select.selectedIndex<=1:page===0
    next.disabled=chosen?select.selectedIndex>=rows.length:page===count-1
    status.textContent=chosen?select.selectedIndex+' / '+rows.length+' 种':(page+1)+' / '+count+' 页'
    root.scrollTop=0
   }
   function step(d){
    if(select.value!=='')select.selectedIndex+=d
    display(select.value===''?page+d:Math.floor(+select.value/size))
   }
   select.onchange=()=>step(0)
   prev.onclick=()=>step(-1);next.onclick=()=>step(1)
   pager.append(select,prev,status,next)
   attach(table,pager)
   display(0)
   undo.push(()=>rows.forEach(r=>r.classList.remove('hpAway')))
  }
  if(board){
   const details=root.querySelector('details:has(.needs)')
   if(details){
    const open=details.open
    details.open=true
    undo.push(()=>details.open=open)
   }
   sections(['目标与注水','环境模拟','主动辅助','物种适生'],0)
   return
  }
  if(garden?.dataset.g==='0')sections(['整球铺层','局部铺材'],0)
  if(web){
   const notes=[]
   for(let node=tabs.nextElementSibling;node?.matches('.box');node=node.nextElementSibling)notes.push(node)
   fold(notes,'本球食物链建议 · '+notes.length)
   if(web.dataset.web==='2')fold([...root.querySelectorAll(':scope > p')],'如何读懂种群变化')
   if(web.dataset.web==='4'&&root.querySelector(':scope > p'))fold([root.querySelector(':scope > p')],'估算依据与投放上限')
  }
  if(web?.dataset.web==='1'||garden?.dataset.g==='2'){
   const grid=root.querySelector('.ggrid'),cards=Array.from(grid.children)
   const perPage=(innerWidth<=675?3:4)*(web||innerHeight<348?1:2)
   if(cards.length<=perPage)return
   const row=el('div','hpPaging')
   const prev=el('button','','上一页'),count=el('b'),more=el('button','','下一页')
   row.append(prev,count,more)
   attach(grid,row)
   const pages=Math.ceil(cards.length/perPage)
   let page=0
   const show=i=>{
    page=Math.max(0,Math.min(i,pages-1))
    cards.forEach((c,k)=>c.classList.toggle('hpAway',Math.floor(k/perPage)!==page))
    prev.disabled=page===0
    more.disabled=page===pages-1
    count.textContent=(page+1)+' / '+pages
   }
   prev.onclick=()=>show(page-1)
   more.onclick=()=>show(page+1)
   show(Math.floor(cards.findIndex(c=>c.matches('.guided,[data-cue210="now"]'))/perPage))
   undo.push(()=>cards.forEach(c=>c.classList.remove('hpAway')))
  }
 }
 return {adapt,reset}
})()

