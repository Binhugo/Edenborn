// Listen to real transitions, never infer a new delivery from an imported inbox.
module.exports=(src,s,change)=>{
 if(src==='play.js'){
  // On exit, the phone HUD is detached just before hud() looks up #mail198.
  s=change(s,'function hud(){','function hud(){\n if(!edenPhone.active)statusPhone.reset()')
  s=change(s,'edenPhone.sync()','edenPhone.sync();statusPhone.sync()')
 }
 if(src==='lab.js'){
  s=change(s,"dlg.close();hud();toast(save('auto')?'已送初审 · 进度见投稿中心':'自动保存失败，请手动保存')",
   "dlg.close();hud();if(!save('auto'))toast('自动保存失败，请手动保存');else if(!edenPhone.active)toast('已送初审 · 进度见投稿中心')")
 }
 if(src==='research.js'){
  s=change(s," note('已投稿 · '+o.name)"," note('已投稿 · '+o.name);if(edenPhone.active)statusPhone.notify(job,'投稿成功')")
  s=change(s," note(text);toast('投稿中心 · '+text)"," note(text);if(edenPhone.active&&state==='录用')statusPhone.notify(j,'论文录用');else toast('投稿中心 · '+text)")
 }
 return s
}
