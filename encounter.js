// Edenborn 2.0.5 · passive field observations, no writes to the simulation.
const finder204=document.createElement('aside')
finder204.id='finder204';finder204.hidden=true;finder204.setAttribute('aria-label','近距离观察')
finder204.innerHTML='<small></small><strong></strong><p></p><div></div>'
document.body.appendChild(finder204)
const signal207=document.createElement('button')
signal207.id='signal207';signal207.hidden=true
action205.after(signal207)
signal207.onclick=()=>wildlife205.gesture()
let previous204=null,finderTime204=-Infinity
function canWatch204(a){
 return !!a&&(w.animals.includes(a)||w.pond.includes(a)||w.web.patches.includes(a)&&![3,4].includes(a.k))
}
function updateFinder204(a,now){
 if(!a||!waterView||scenic||dlg.open){finder204.hidden=true;action205.hidden=signal207.hidden=true;previous204=null;return}
 if(a===previous204&&now-finderTime204<200)return
 previous204=a;finderTime204=now
 const plant=w.plants.includes(a),patch=!plant&&!a.dna
 if(patch&&!w.web.patches.includes(a)){finder204.hidden=true;return}
 let label='',line='',status='',detail=''
 if(plant){
  const site=micro(a),water=isAquatic(a)
  label=water?'水生植物':isCanopy(a)?'林冠植物':'地表植物'
  line=(water?'水温 '+w.env.waterTemp.toFixed(1)+' °C':('土水 '+Math.round(site.soil)+' · 光照 '+site.light.toFixed(1)+' h'))
  status='第 '+(a.gen||1)+' 代 · '+(a.b<.25?'幼株':a.pollinated>w.day?'已授粉':(a.risk||0)>.38?'环境受压':'生长中')
  const gap=wildlife205.gap(a)
  detail=gap>.05?'再靠近约 '+gap.toFixed(1)+' m':isAquatic(a)?'水草触手可及':'触手可及'
 }else if(patch){
  label=taxa[a.k][1]
  status=(insectStages(a.k)?(a.winter204?'越冬':'')+lifeStage(a)+' · ':'')+'第 '+(a.generation||1)+' 代'
  line='生物量 '+a.b.toFixed(2)+' · '+(a.reason||'适应中')
  detail=reacting213(a)?'局部种群':a.rest20?'休息中':a.curl20?'防御中':'局部种群'
 }else{
  label=a.wild&&a.k!==2?'水域观察':'陆地观察'
  status=stageOf(a)+' · '+(a.action||'探索')
  const energy=a.e/(lifeRules[kind(a)].food*a.dna[4])
  line=(energy<.36?'急需进食':energy<.65?'能量偏低':'能量充足')+' · '+((a.risk||0)>.38?(a.limiting||'环境')+'压力':'环境适宜')
  detail='第 '+a.g+' 代'
 }
 const follow=canWatch204(a)
 const response=wildlife205.state(a)
 const verb=follow?(following?'停止跟随':'跟随'):plant?(wildlife205.reachable(a)?(isAquatic(a)?'轻触水草':'轻触枝叶'):'靠近后轻触'):''
 const values=[label+'  /  '+detail,diveName(a)+'　'+status]
 for(let i=0;i<2;i++)if(finder204.children[i].textContent!==values[i])finder204.children[i].textContent=values[i]
 const metric=finder204.children[2],tools=finder204.children[3]
 if(metric.dataset.line!==line+'|'+response){
  metric.dataset.line=line+'|'+response
  metric.textContent=line
  if(response){const tag=document.createElement('em');tag.textContent=response;metric.append(tag)}
 }
 action205.hidden=!!following||!verb
 if(action205.textContent!==verb)action205.textContent=verb
 let right=following?'':wildlife205.verb(a)
 if(right&&!plant&&rayOwner206===a){
  const d=swim.distanceTo(raySpot206)
  const max=right==='轻拨水流'?1.34:right==='轻扇气流'?1.06:right==='试着轻抚'?1.14:2.18
  if(d>max)right='再靠近 '+(d-max+.05).toFixed(1)+' m'
  else if(right==='试着轻抚'&&nature205.pace>=.36&&!precision)right='停步后轻抚'
 }
 signal207.hidden=!right||plant||!!following
 if(signal207.textContent!==right)signal207.textContent=right
 const action=verb+'|'+assistCount+'|'+right
 if(tools.dataset.action!==action){
  tools.dataset.action=action;tools.replaceChildren()
  function key(text,description){const k=document.createElement('kbd');k.textContent=text;tools.append(k,description)}
  key('左键','详情')
  if(right)key(plant?'右键 / F':'右键',right)
  if(follow)key('F',verb)
  if(assistCount>1)key('Tab','切换 '+assistCount+' 个目标')
 }
 finder204.hidden=false
}
window.addEventListener('keydown',e=>{
 if(!waterView||dlg.open||scenic||focus206.stopped||e.altKey||e.ctrlKey||e.metaKey||e.repeat||e.code!=='KeyF')return
 e.preventDefault();wildlife205.action()
})
// Present the existing models in the tray without making opening the tray wait for WebGL.
let trayDraw204=0
function previewTray204(root){
 cancelAnimationFrame(trayDraw204)
 const items=[...root.querySelectorAll('[data-use]')].filter(b=>fieldGuide[b.dataset.use])
 for(const b of items){
  const badge=document.createElement('span')
  badge.className='slotModel204';badge.setAttribute('aria-hidden','true')
  b.prepend(badge)
  b.removeAttribute('title')
 }
 function batch(){
  if(root.hidden||!items.length||!items[0].isConnected)return
  const start=performance.now()
  do{
   const b=items.shift()
   try{b.firstElementChild.innerHTML=plate(b.dataset.use)}catch{b.firstElementChild.remove()}
  }while(items.length&&performance.now()-start<3)
  if(items.length)trayDraw204=requestAnimationFrame(batch)
 }
 trayDraw204=requestAnimationFrame(batch)
}
// Short, non-musical placement sounds. Never use the ecology RNG to generate noise.
let fxContext204,fxAmount204=.42,fxLast204=-Infinity
const buffers204=new Map()
try{const n=localStorage.getItem('edenborn.effects');if(+n>0&&Number.isFinite(+n))fxAmount204=clamp(+n,0,1)}catch{}
function dropAudio204(kind){
 if(!fxAmount204||track.muted||performance.now()-fxLast204<60)return
 try{
  const ctx=fxContext204??=subAudio?.ctx||new AudioContext()
  if(ctx.state==='suspended')ctx.resume().catch(()=>{})
  let buffer=buffers204.get(kind)
  if(!buffer){
   const water=kind==='water',leaf=kind==='leaf'
   const length=water?.39:leaf?.26:.21
   buffer=ctx.createBuffer(1,Math.round(ctx.sampleRate*length),ctx.sampleRate)
   const data=buffer.getChannelData(0)
   let seed=127,noise=0,prev=0
   for(let i=0;i<data.length;i++){
    const t=i/ctx.sampleRate
    seed=Math.imul(1664525,seed)+1013904223>>>0
    prev=noise;noise+=(seed/2147483648-1-noise)*(water?.12:leaf?.33:.16)
    const fade=clamp((length-t)*42,0,1)*Math.min(1,330*t)
    let sample=0
    if(water){
     for(const delay of [0,.067,.136]){
      const u=t-delay
      if(u>0)sample+=.25*Math.sin(6.283*(370+delay*1400+u*800)*u)*Math.min(1,u*270)*Math.exp(-u*32)
     }
     sample+=noise*Math.exp(-t*9)*.75
    }else if(leaf){
     const rustle=Math.sin(t*36)**2*.7+.3
     sample=(noise*.85+(noise-prev)*.33)*rustle*Math.exp(-t*7)+Math.sin(940*t)*.18*Math.exp(-t*36)
    }else{
     for(const delay of [0,.068]){
      const u=t-delay
      if(u>0)sample+=(.28*Math.sin((1050-1500*u)*u)+.56*noise)*Math.min(1,u*450)*Math.exp(-u*41)
     }
    }
    data[i]=sample*fade
   }
   buffers204.set(kind,buffer)
  }
  const source=ctx.createBufferSource(),gain=ctx.createGain()
  source.buffer=buffer;gain.gain.value=fxAmount204*.68
  source.playbackRate.value=.96+.075*(.5+.5*Math.sin(performance.now()*.021))
  source.connect(gain).connect(ctx.destination)
  source.onended=()=>{source.disconnect();gain.disconnect()}
  source.start();fxLast204=performance.now()
 }catch{} // A blocked or unavailable audio context must not block a placement.
}
function dropFeedback204(id,p){
 const k=+id.slice(1)
 const water=id==='algae'||id==='pondAlgae'||id==='p7'||id==='a2'||id==='a3'||id[0]==='t'&&aquaticTaxon(k)
 dropAudio204(water?'water':id[0]==='p'||id[0]==='t'?'leaf':'step')
 if(!p||scenic||waterView||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const pos=new T.Vector3(p.x,water?.085:robotFloor(p.x,p.z)+.03,p.z).project(cam)
 const pulse=document.createElement('i')
 pulse.className='pulse204'+(water?' blue':'')
 pulse.style.left=(pos.x+1)*50+'%';pulse.style.top=(1-pos.y)*50+'%'
 document.body.appendChild(pulse);setTimeout(()=>pulse.remove(),650)
}
