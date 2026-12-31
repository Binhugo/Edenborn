// Retain the game's input nodes and their handlers. Restore them on rotation.
const labPhone=(()=>{
 let active,branch=0
 function reset(){
  if(!active)return
  const {root,shell,original,restore}=active
  active=null
  if(shell.parentNode!==root)return
  restore.forEach(fn=>fn())
  root.replaceChildren(...original)
 }
 function adapt(root,dialog){
  if(active?.shell.parentNode===root)return
  reset()
  const title=dialog.querySelector('h2')?.textContent.split(' · ')[0]
  const mode=({'研究室':'research','科技树':'tech','选择开题':'offer','课题任务':'task','全站课题':'projects','封闭预演':'forecast','封闭前检查':'check'})[title]
  if(!mode||!root.children.length||mode==='forecast'&&!root.querySelector('.forecastGroup'))return
  const original=[...root.childNodes],kids=[...root.children],restore=[]
  const block=(cls,...nodes)=>{
   const box=document.createElement('div')
   box.className='labp-'+cls
   box.append(...nodes.filter(Boolean))
   return box
  }
  const shell=block(mode)
  shell.classList.add('labp')
  active={root,shell,original,restore}
  function more(label,body){
   const panel=document.createElement('details'),summary=document.createElement('summary')
   summary.textContent=label
   panel.className='labp-more'
   panel.append(summary,body)
   return panel
  }
  function tabs(pages,first=0,onChange){
   const bar=block('tabs'),buttons=[]
   bar.setAttribute('role','group')
   bar.setAttribute('aria-label',title+'分栏')
   for(const [i,[label,content]] of pages.entries()){
    const btn=document.createElement('button')
    btn.type='button'
    btn.textContent=label
    btn.onclick=()=>{
     pages.forEach(([,page],j)=>{
      buttons[j].setAttribute('aria-pressed',String(i===j))
      page.hidden=i!==j
     })
     root.scrollTop=0
     onChange?.(i)
    }
    btn.setAttribute('aria-pressed',String(i===first))
    const hidden=content.hidden
    restore.push(()=>content.hidden=hidden)
    content.hidden=i!==first
    buttons.push(btn)
    bar.append(btn)
   }
   return bar
  }
  if(mode==='research'&&kids.length===7){
   const [career,focus,explain,rules,table,scoring,budget]=kids
   const pages=[['方向专精',block('page',focus,explain)],['评级奖励',block('page',table,more('本球模式与奖励折算',rules))],['评分规则',block('page',scoring)],['经费加成',block('page',budget)]]
   shell.append(career,tabs(pages),...pages.map(p=>p[1]))
  }else if(mode==='tech'&&kids[2]?.matches('.branches')){
   const [career,info,tech]=kids
   const pages=[...tech.children].map(s=>[s.firstElementChild.textContent,s])
   shell.append(career,tabs(pages,Math.min(branch,pages.length-1),i=>branch=i),tech,info)
  }else if(mode==='offer'){
   const [career,info]=kids,odds=kids.findIndex(n=>n.matches('.odds'))
   if(odds<2){active=null;return}
   const picks=kids.slice(odds+1)
   const free=!!root.querySelector('#pickFree')
   const main=block('picks',...picks)
   const pages=[[free?'自主选题':'随机候选',main]]
   if(odds>2)pages.push(['新物种复核',block('new',...kids.slice(3,odds-1))])
   pages.push(['名额与概率',block('page',info,kids[odds])])
   const count=picks[0]?.children.length
   if(!free&&count>3)main.classList.add('labp-many')
   shell.append(career,tabs(pages),...pages.map(p=>p[1]))
  }else if(mode==='task'&&root.querySelector('.pairBox')){
   const [projects,career,name]=kids
   const pair=kids.findIndex(n=>n.matches('.pairBox'))
   const setup=block('setup',kids[pair-1],kids[pair],more('对照组如何运行',kids[pair+1]))
   const checklist=block('steps',...kids.slice(pair+2))
   const goals=block('goals',name,...kids.slice(3,pair-1))
   const pages=[['准备清单',checklist],['对照设计',setup]]
   const bar=tabs(pages,kids[pair].querySelector('#pairApply.guided')?1:0)
   bar.append(projects)
   shell.append(career,bar,block('job',goals,checklist,setup))
  }else if(mode==='forecast'){
   const result=kids[0],groups=[...result.querySelectorAll('.forecastGroup')]
   const note=result.querySelector(':scope > .muted')
   const prior=[...result.childNodes]
   restore.push(()=>result.replaceChildren(...prior))
   result.append(block('groups',...groups))
   if(groups.length===1){
    const g=groups[0],parts=[...g.children],split=parts.findIndex(el=>el.matches('.balance194,.age194'))
    if(split>0){
     restore.push(()=>g.replaceChildren(...parts))
     g.append(block('outcome',...parts.slice(0,split)),block('balance',...parts.slice(split)))
    }
   }
   if(note)result.append(more('预演范围与限制',note))
   shell.append(result)
  }else shell.append(...original)
  root.replaceChildren(shell)
 }
 return {adapt,reset}
})()
