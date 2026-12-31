// Right-hand controls double as live readouts. The existing buttons retain
// their event listeners and link to the full experiment / station inbox.
const statusPhone=(()=>{
 let right,trial,mail,home,notice,lab,observer,expiry,active
 const queue=[]
 function reset(){
  if(!right)return
  observer.disconnect()
  document.removeEventListener('visibilitychange',deliver)
  clearTimeout(expiry);queue.length=0;active=lab=null
  notice.remove();home.replaceWith(mail)
  delete mail.dataset.stage;delete mail.dataset.remaining
  mail.removeAttribute('aria-label')
  delete trial.dataset.days
  trial.style.removeProperty('--trialProgress')
  trial.setAttribute('aria-label',trial.title)
  right=null
 }
 function mount(){
  right=$('.tapScience')
  trial=$('#fold-task');mail=$('#mail198');home=document.createComment('inbox')
  mail.before(home);right.append(mail)
  notice=document.createElement('aside')
  notice.className='msNotice';notice.setAttribute('role','status');notice.setAttribute('aria-live','polite')
  notice.hidden=true
  notice.innerHTML='<button type="button" aria-label="收起投稿提示"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29" fill="#fff2c8"/><g stroke="#134e43" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22 32 11 52 22v24H12Z" fill="#f8c069"/><path d="M16 35V15h31v20" fill="#fffeee"/><path d="M12 22 32 35 52 22v24H12Z" fill="#95d8b3"/><path d="M12 46 32 32 52 46" fill="#60bd9a"/><path d="m26 23 4 4 8-8" fill="none"/></g></svg><strong></strong><b></b><span></span><small></small><i aria-hidden="true">×</i></button>'
  notice.firstElementChild.onclick=dismiss
  document.body.append(notice)
  observer=new MutationObserver(deliver)
  observer.observe(document.body,{attributes:true,attributeFilter:['class']})
  observer.observe(dlg,{attributes:true,attributeFilter:['open']})
  observer.observe($('#tray'),{attributes:true,attributeFilter:['hidden']})
  document.addEventListener('visibilitychange',deliver)
 }
 function dismiss(){clearTimeout(expiry);notice.hidden=true;active=null;deliver()}
 function deliver(){
  if(!right||(!active&&!queue.length))return
  const blocked=document.hidden||dlg.open||!$('#tray').hidden||document.body.matches('.diving,.landing,.scenic,.netting,.tapPanelOpen')
  if(blocked){
   if(active&&!notice.hidden){notice.hidden=true;clearTimeout(expiry)}
   return
  }
  if(!notice.hidden)return
  active??=queue.shift()
  const {title,name,journal,line,accepted}=active
  notice.querySelector('strong').textContent=title
  notice.querySelector('b').textContent='《'+name+'》'
  notice.querySelector('span').textContent=journal
  notice.querySelector('small').textContent=line
  notice.classList.toggle('accepted',accepted)
  notice.hidden=false
  expiry=setTimeout(dismiss,accepted?4700:3400)
 }
 function notify(j,title){
  const accepted=j.state==='录用',offer=locked199(j)
  const line=accepted?'声望 +'+offer.rep+'　科研点 +'+j.award.points+'　储备金 +'+j.award.grant:
    '已送初审 · 预计 '+remaining(j)+' 天后有进展'
  queue.push({title,name:j.r.draft,journal:offer.name,line,accepted})
  // Submit still owns the journal picker until its click handler finishes.
  queueMicrotask(deliver)
 }
 const remaining=j=>(Math.ceil(Math.max(0,j.due-time198())/4)/10).toFixed(1)
 const ratio=x=>Math.round(100*Math.max(0,Math.min(x,1)))+'%'
 function attr(node,name,value){
  if(node.getAttribute(name)!==value)node.setAttribute(name,value)
 }
 function sync(){
  if(!edenPhone.active)return
  if(!right)mount()
  if(lab!==w.lab){
   if(lab){queue.length=0;dismiss()}
   lab=w.lab
  }
  if(w.closed&&!w.report&&!w.pending){
   const generations=w.mode===7
   const total=generations?4:duration()
   const current=generations?w.review.long.advance:w.streak
   const days=w.wait25?.phase==='choose'?'课题待决定':w.wait25?'观察 '+current.toFixed(1)+' / '+total+' 天':generations?'新增 '+current+' / 4 代':current.toFixed(1)+' / '+total+' 天'
   if(trial.dataset.days!==days){
    trial.dataset.days=days
    trial.style.setProperty('--trialProgress',ratio(current/total))
   }
   attr(trial,'aria-label','封闭实验进度 '+days+'，查看实验')
  }else if(trial.dataset.days){
   delete trial.dataset.days;trial.style.removeProperty('--trialProgress')
   trial.setAttribute('aria-label',trial.title)
  }
  const jobs=w.lab.inbox198
  if(!jobs?.length)return
  let soon=null,pending=0
  for(const j of jobs){
   if(!busy198(j))pending++
   else if(!soon||soon.due>j.due)soon=j
  }
  const single=jobs.length===1
  const stage=single?'投稿 · '+jobs[0].state:pending?pending+' 篇待办':jobs.length+' 篇在审'
  const text=soon?(single?'剩 ':soon.state+' ')+remaining(soon)+' 天':!single?'查看投稿中心':
   ({'小修':'查看修改意见','大修':'查看修改意见','录用':'查看录用结果','退稿':'查看审稿意见'})[jobs[0].state]
  if(mail.dataset.stage!==stage)mail.dataset.stage=stage
  if(mail.dataset.remaining!==text)mail.dataset.remaining=text
  attr(mail,'aria-label','投稿中心，'+stage+'，'+text)
 }
 return {sync,notify,reset}
})()
