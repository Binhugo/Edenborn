// Keep the existing camera, collisions, animal responses and keyboard controls.
module.exports=(src,s,change)=>{
 if(src==='dive.js'){
  s=change(s,"const state='观察机器人 · '+","const state=(edenPhone.active?'':'观察机器人 · ')+")
  s=change(s,'function stopSwim(){','function stopSwim(){\n if(edenPhone.active)roamPhone.cancel()')
  s=change(s,' const direction=Number(swimKeys',' const direction=roamPhone.walking?roamPhone.forward:Number(swimKeys')
  s=change(s,' const side=Number(swimKeys',' const side=roamPhone.walking?roamPhone.right:Number(swimKeys')
  // Reduce ray scans while sweeping the camera. A tap still revalidates the subject.
  s=change(s,'now-lastScan>=80','now-lastScan>=(edenPhone.active&&Math.abs(turnX)+Math.abs(turnY)>.03?125:80)')
 }
 if(src==='encounter.js'){
  s=change(s,'finder204.hidden=true;action205.hidden=signal207.hidden=true;previous204=null;return','if(edenPhone.active&&previous204)roamPhone.clearTarget();if(!finder204.hidden)finder204.hidden=true;if(!action205.hidden)action205.hidden=true;if(!signal207.hidden)signal207.hidden=true;previous204=null;return')
  s=change(s,' const action=verb+', ' if(edenPhone.active){roamPhone.target(plant,verb,right);finder204.hidden=false;return}\n const action=verb+')
 }
 if(src==='library209.js')s=change(s,'   const row={id,g,name,body,steps,links,action,species,',`   if(edenPhone.active&&id==='robot'){
    tags+=' 摇杆 手势 轻步 触屏 精瞄'
    body='点「进入生态球」后选地面或水面。左手推摇杆，轻推慢走，右手滑动环视。入水先漂浮，低头前进下潜，按住上浮回到水面。'
    steps=['按住精瞄并滑动，可更细致地瞄准。准星对准生物后，点详情或准星查看个体。多个目标重叠时点切换。','靠近后停步，看右下方提示。可以抚摸放松的动物、拨水或轻触枝叶。动物也会回避。','点跟随，再在右侧滑动环绕观察。点结束跟随恢复移动，点左上角离开生态球。']
   }
   if(edenPhone.active&&id==='view'){
    body='单指滑动旋转，双指缩放。顶部可以暂停和调速。'
    steps=['点眼睛进入纯净视图，再轻点画面恢复。',steps[1]]
   }
   const row={id,g,name,body,steps,links,action,species,`)
 if(src==='play.js'){
  s=change(s," if(waterView){showTarget(null);lastScan=-Infinity}", " if(waterView){if(edenPhone.active&&on)stopSwim();showTarget(null);lastScan=-Infinity}")
  s=change(s,'function toast(s){','function toast(s){if(waterView&&edenPhone.active)s=roamPhone.tip(s);')
  s=change(s,'if(windowTime<2&&!urgent)return','if(windowTime<(waterView&&edenPhone.active&&measured/windowTime<36?1:2)&&!urgent)return')
 }
 return s
}
