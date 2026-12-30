// One read-only view of the live checklist. No timers, clicks, or saved UI state.
const taskCue210=(()=>{
 const actions={
  fill:'#season',water:'#season',apply:'#season',climate:'#season',environment:'#season',
  pair:'#proposal',resume:'#proposal',warehouse:'#storeRoom',seasons:'#seasonQuick',assist:'#assistRatio',
  web:'#foodWeb',study:'#succession',atlas:'#library',forecast:'#forecast',data:'#analytics',
  seal:'#seal',health:'#health',papers:'#papers',view:'#hint',finish:'#nextGo'
 }
 let step='',needs=new Set(),topic,ball,signature=''
 const marked=new Set()
 const species=id=>id==='algae'||/^[pat]\d+$/.test(id)
 function priority(id){return id===step?2:needs.has(id)?1:0}
 function clear(){
  for(const el of marked){
   delete el.dataset.cue210
   el.removeAttribute('aria-description')
  }
  marked.clear()
 }
 function mark(el,now=true){
  if(!el||el.disabled||!now&&marked.has(el))return
  el.dataset.cue210=now?'now':'need'
  el.setAttribute('aria-description',now?'当前任务所需':'后续任务所需')
  marked.add(el)
 }
 function point(el,now=true){
  if(!el)return
  if(document.body.classList.contains('viewOnlyPanels')&&el.closest('#task,#health,#analytics,#succession'))el=$('#showResearch')
  const fold=el.closest('[data-foldable][hidden]')
  mark(fold?$('#fold-'+fold.id):el,now)
 }
 function refresh(){
  clear()
  if(!step)return
  const target=step==='wait'?(paused?'#pause':'[data-rate="3"]'):actions[step]
  if(target)point($(target))
  for(const id of needs){
   const now=id===step
   point($('[data-group="'+trayGroup(id)+'"]'),now)
   if(trayIndex>=0)mark($('[data-use="'+id+'"]'),now)
  }
  if(!dlg.open)return
  const panel={fill:'#fillLake',water:'#fillLake',apply:'#studyPreset',climate:'#preset',
    pair:'#pairApply',web:'[data-web="4"]:not(.chosen)',atlas:$('#searchSpecies')?'#searchSpecies':'[data-book="1"]'}
  if(panel[step]){
   const el=$(panel[step])
   mark(el?.dataset.draft210?$('#actions button'):el)
  }
  if(step==='apply'&&topic&&$('#studyPreset')){
   const dial=document.getElementById('dial'+topic.key)
   mark(dial?dial.parentElement:$('#studyNote'),false)
  }
  if(step==='warehouse'&&topic?.branchTag&&$('.crate')){
   const lots=stockpile()
   for(const b of all('[data-drop]'))if(lots[b.dataset.drop]?.node?.tag===topic.branchTag)mark(b)
  }
  for(const b of all('.stepRow:not(:disabled)')){
   const id=b.dataset.task
   if(id===step||needs.has(id))mark(b,id===step)
  }
  for(const b of all('[data-release],[data-plant210],[data-species]')){
   const id=b.dataset.species||b.dataset.plant210||'t'+b.dataset.release
   if(needs.has(id))mark(b,id===step)
  }
 }
 function update(q,node){
  const next=node.hidden?'':node.step210
  const sig=[next,q?.uid,...node.needs210,paused,document.body.classList.contains('viewOnlyPanels')].join('|')
  if(sig===signature&&w===ball)return
  if(step&&(step!==next||w!==ball||topic!==q))all('.guided').forEach(n=>n.classList.remove('guided'))
  step=next;topic=q;ball=w;signature=sig
  needs=new Set(next?node.needs210.filter(species):[])
  if(species(step))needs.add(step)
  refresh()
 }
 function ready(){
  if(step==='apply'&&$('#studyPreset')){$('#studyPreset').dataset.draft210='1';refresh()}
 }
 function resetDraft(){
  if($('#studyPreset'))delete $('#studyPreset').dataset.draft210
  refresh()
 }
 return {update,refresh,priority,ready,resetDraft}
})()
