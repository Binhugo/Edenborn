// Replace auto-navigation only in the phone layout. Desktop keeps its handlers.
module.exports=(src,s,change)=>{
 const swap=(a,b)=>s=change(s,s.includes('\r\n')?a.replaceAll('\n','\r\n'):a,b)
 if(src==='play.js')swap('edenPhone.bind()','edenPhone.bind();trackingPhone.bind()')
 if(src==='workbench.js'){
  swap('trackProject(a);if(!lock)return proposal()', 'trackProject(a);if(!lock&&edenPhone.active){dlg.close();trackingPhone.locate($("#nextTask").step210);return}if(!lock)return proposal()')
  swap('function runTask(id){','function runTask(id){\n if(edenPhone.active)return trackingPhone.locate(id)')
  swap('if(q&&w.lab.tracked===q.uid){','if(edenPhone.active||q&&w.lab.tracked===q.uid){')
  swap(' taskCue210.update(q,next)',' taskCue210.update(q,next);trackingPhone.update(next,q)')
 }
 if(src==='task210.js'){
  swap('  clear()\n  if(!step)return','  clear()\n  if(edenPhone.active)return trackingPhone.schedule()\n  if(!step)return')
 }
 if(src==='library209.js'){
  swap('   if(jump[label]){', "   if(jump[label]){\n    if(edenPhone.active)return trackingPhone.locate('@'+jump[label])")
 }
 if(src==='guide209.js'){
  swap(" function point(id){"," function point(id){\n  if(edenPhone.active)return trackingPhone.locate(id)")
  swap("  if(a.id!=='resume'){","  if(edenPhone.active||a.id!=='resume'){")
  swap("   const el=$('#'+b.dataset.locate209),panel=", "   if(edenPhone.active)return trackingPhone.locate('@'+b.dataset.locate209)\n   const el=$('#'+b.dataset.locate209),panel=")
 }
 if(src==='console-ui.js'){
  swap("preview();taskCue210.ready();guideButton(","preview();taskCue210.ready();if(!edenPhone.active)guideButton(")
  swap("if(guide209.running()&&!w.closed&&$('#studyPreset'))guideButton(", "if(!edenPhone.active&&guide209.running()&&!w.closed&&$('#studyPreset'))guideButton(")
 }
 if(src==='collection.js'){
  swap(' trackProject(q)\n if(g&&g!==w)', ' const newTracking=edenPhone.active&&lab.tracked!==q.uid\n trackProject(q)\n if(g&&g!==w)')
  swap(' if(w.study.active===q)return proposal()', ' if(newTracking&&w.study.active===q){dlg.close();trackingPhone.locate($("#nextTask").step210);return}\n if(w.study.active===q)return proposal()')
 }
 if(src==='eden.js')swap("'建群 · 悬停查看物种需求'", "edenPhone.active?'长按物种查看需求':'建群 · 悬停查看物种需求'")
 return s
}
