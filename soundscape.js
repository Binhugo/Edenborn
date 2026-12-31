// Procedural, non-musical field sounds. All sources reuse the game's one audio
// context. The independent noise stream never advances the ecological RNG.
const soundscape205=(()=>{
 let level=.36,seed=0x56a0c31,ctx,master,filter,wind,rain
 let nextMix=0,nextCall=0,lastX,lastZ,wasJump=false,travel=0,foot=1,wasIn=false
 let currentGlobe,liveCount=0,voices=0,unavailable=false,nextBrush=0,leavesNear=false
 const samples=new Map()
 const animalSources=new Set()
 let nextBite=0,nextLoss=0,heard211=0
 try{
  const volume=localStorage.getItem('edenborn.ambient')
  if(+volume>0&&Number.isFinite(+volume))level=clamp(+volume,0,1)
 }catch{}
 function noise(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1}
 function make(name,seconds){
  if(samples.has(name))return samples.get(name)
  const rate=ctx.sampleRate,len=Math.round(rate*seconds),b=ctx.createBuffer(1,len,rate),out=b.getChannelData(0)
  let low=0,mid=0,phase=0
  for(let i=0;i<len;i++){
   const t=i/rate,raw=noise()
   low+=(raw-low)*.034;mid+=(raw-mid)*.26
   const soften=Math.min(1,i/120,(len-i)/370)
   if(name==='air'){
    out[i]=raw*.38+low*.61
    continue
   }
   let sound=0
   if(name==='nibble'||name==='snap'){
    // Soft, uneven leaf crunches or a single short jaw closure.
    const u=name==='nibble'&&t>.148?t-.148:t
    const dry=(.23*(raw-mid)+.64*(mid-low))*(.5+.5*Math.cos(224*u)**2)
    sound=(dry+low*.38)*Math.min(1,u*450)*Math.exp(-(name==='snap'?39:30)*u)
    sound+=.086*Math.sin(6.283*(201-320*u)*u)*Math.exp(-55*u)
   }else if(name==='gulp'||name==='sink'){
    const down=name==='sink',u=t>.137?t-.137:t
    const f=down?510-375*t:310+680*u
    phase+=6.283*f/rate
    sound=(low*.86+.25*mid)*Math.exp(-10*t)+.105*Math.sin(phase)*Math.sin(Math.min(1,u*7)*Math.PI)**2
    if(down)sound+=.16*(mid-low)*Math.sin(Math.PI*t/seconds)**2
   }else if(name==='settle'){
    phase+=6.283*(123-58*t)/rate
    sound=(low*1.24+.125*Math.sin(phase))*Math.exp(-12*t)+
     (.34*low+.19*(mid-low))*Math.sin(Math.PI*t/seconds)**2
   }else if(name==='foot'){
    sound=low*1.3*Math.exp(-22*t)+.14*(mid-low)*Math.exp(-30*t)+
     .095*Math.sin(2*Math.PI*(121-120*t)*t)*Math.exp(-34*t)
   }else if(name==='leaves'){
    const e=Math.sin(15*t)**2+.6*Math.sin(24*t)**4
    sound=(mid-low)*e*Math.exp(-4.7*t)*.65
   }else if(name==='bird'){
    // Short, frequency-modulated contact chirps; no pitched sequence.
    const u=t>.184?t-.184:t
    phase+=2*Math.PI*(2640+445*Math.sin(31*u)-1460*u+28*raw)/rate
    if(u<.135)sound=.075*Math.sin(phase)*Math.sin(u*Math.PI/.135)**2
   }else if(name==='frog'){
    const pulse=(.5+.5*Math.sin(124*t))**3
    phase+=2*Math.PI*(490+60*Math.sin(15*t)+24*raw)/rate
    sound=.18*(Math.sin(phase)+.35*Math.sin(2.05*phase)+mid*.28)*pulse*Math.sin(Math.PI*t/seconds)**2
   }else if(name==='insects'){
    sound=(raw-mid)*.064*(.5+.5*Math.cos(t*83))**5*Math.sin(Math.PI*t/seconds)**2
   }else{
    sound=mid*.31*Math.exp(-t*9)+low*Math.exp(-t*8)
    for(const start of [.021,.076,.16,.245]){
     const u=t-start
     if(u>0)sound+=.064*Math.sin(2*Math.PI*(390+start*1500+980*u)*u)*Math.min(1,560*u)*Math.exp(-43*u)
    }
   }
   out[i]=sound*soften
  }
  samples.set(name,b);return b
 }
 function environmentBand(b,type,hz,rate){
  const source=ctx.createBufferSource(),eq=ctx.createBiquadFilter(),gain=ctx.createGain()
  source.buffer=b;source.loop=true;source.playbackRate.value=rate
  eq.type=type;eq.Q.value=.58;eq.frequency.value=hz;gain.gain.value=0
  source.connect(eq).connect(gain).connect(filter)
  source.start(0,rate*.21)
  return {gain:gain.gain,hz:eq.frequency}
 }
 function approach(p,value,seconds=.22){
  if(ctx?.state==='running')p.setTargetAtTime(value,ctx.currentTime,seconds)
  else p.value=value
 }
 function start(){
  if(!level||document.hidden||unavailable)return
  try{
   if(!ctx){
    ctx=fxContext204??=subAudio?.ctx||new AudioContext()
    master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination)
    filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=16000
    filter.Q.value=.35;filter.connect(master)
    const b=make('air',4.33)
    wind=environmentBand(b,'bandpass',450,.73)
    rain=environmentBand(b,'bandpass',1780,1.08)
    nextCall=performance.now()+3200
   }
   if(ctx.state==='suspended')ctx.resume().catch(()=>{})
   nextMix=0
  }catch{unavailable=true}
 }
 function strike(name,amount=1,pan=0,animalOnly=false){
  if(!master||!level||document.hidden||ctx.state!=='running'||liveCount>=6)return false
  const src=ctx.createBufferSource(),bus=ctx.createGain(),side=ctx.createStereoPanner?ctx.createStereoPanner():null
  src.buffer=make(name,({nibble:.29,snap:.14,gulp:.28,settle:.44,sink:.41,foot:.21,leaves:.46,bird:.34,insects:.6,frog:.4})[name]||.47)
  src.playbackRate.value=1+.104*noise()
  bus.gain.value=amount;src.connect(bus)
  if(side){side.pan.value=pan;bus.connect(side).connect(filter)}
  else bus.connect(filter)
  liveCount++;voices++
  if(animalOnly){animalSources.add(src);heard211++}
  src.onended=()=>{animalSources.delete(src);src.disconnect();bus.disconnect();side?.disconnect();liveCount--}
  src.start()
  return true
 }
 // One local event at a time per channel. A dense school at 8× must stay quiet.
 function animal(a,name,loss=false){
  if(!waterView||!level||!master||track.muted||document.hidden||dlg.open||paused)return
  const now=performance.now()
  if(now<(loss?nextLoss:nextBite)||animalSources.size>=3)return
  const p=contact206.pose(a)||fishBodies205.get(a)||wildlife205.pose(a)||a
  const dx=p.x-swim.x,dz=p.z-swim.z,dy=(p.y??robotFloor(p.x,p.z)+.1)-swim.y
  const d2=dx*dx+dz*dz+dy*dy
  const tiny=!a.dna&&a.k<14
  if(d2>(tiny?.88:loss?10:5.2))return
  const pan=.79*Math.sin(diveYaw-Math.atan2(dx,dz))
  const gain=(tiny?.28:loss?.92:.78)/(1+2*d2)
  if(strike(name,gain,pan,true)){
   if(loss)nextLoss=now+370
   else nextBite=now+310
  }
 }
 function stopAnimals(){
  for(const src of animalSources){src.disconnect();try{src.stop()}catch{}}
  animalSources.clear();nextBite=nextLoss=0
 }
 // A soft, directional cue for foliage disturbed right next to the robot.
 // One animal or a whole startled group produces at most one cue per second.
 function rustle(x,z,water=false,high=false){
  const now=performance.now()
  if(!waterView||following||dlg.open||now<nextBrush||!level||!master||track.muted)return
  if(water&&swim.y<-.16)return
  const pan=Math.sin(diveYaw-Math.atan2(x-swim.x,z-swim.z))
  if(strike(water?'water':'leaves',water?.27:high?.53:.31,.62*pan))nextBrush=now+1030
 }
 function mix(now){
  if(!master||!level||document.hidden||unavailable||ctx.state!=='running')return
  const watching=waterView,entered=watching!==wasIn||currentGlobe!==w
  if(entered){
   lastX=swim.x;lastZ=swim.z;travel=0;wasJump=jumping
   wasIn=watching;currentGlobe=w;nextMix=0;leavesNear=false
  }
  if(watching&&!dlg.open){
   const distance=Math.hypot(swim.x-lastX,swim.z-lastZ)
   lastX=swim.x;lastZ=swim.z
   if(!following&&distance<.25&&!jumping)travel+=distance
   if(!following&&(!jumping&&wasJump||travel>(afloat?.56:.29))){
    if(!afloat||swim.y>-.08)strike(afloat?'water':'foot',(precision?.21:afloat?.32:wasJump?.86:.53),foot*.17)
    travel=0;foot*=-1
   }
   wasJump=jumping
  }
  if(now<nextMix)return
  nextMix=now+230
  const depthMix=watching&&afloat?immersion25(waterline-swim.y):0
  const under=depthMix>.28
  const air=watching?1:.39
  approach(master.gain,track.muted?0:level,.1)
  approach(filter.frequency,16000*Math.pow(.026,depthMix),.085)
  const damp=w.env.temp>0&&w.env.rainfall?1:0
  const gust=.5+.30*Math.sin(now*.00083)+.2*Math.sin(now*.00191)
  let cover=0,closest
  if(watching&&!under)for(const p of w.plants){
   const d2=(p.x-swim.x)**2+(p.z-swim.z)**2
   if(d2<.045&&!p.k&&!isAquatic(p))closest=p
   if(d2<1.77)cover+=(p.k?.24:.072)/(1+1.75*d2)
  }
  if(closest&&!leavesNear&&!precision&&nature205.pace>.24)rustle(closest.x,closest.z)
  leavesNear=!!closest
  cover=clamp(cover,0,1)
  approach(wind.hz,310+450*cover+gust*320,.55)
  approach(wind.gain,air*((1-depthMix)*(.038+.048*cover+.074*gust)*(w.env.storm?1.3:1)+.016*depthMix))
  approach(rain.gain,air*damp*(.084-.075*depthMix),.49)
  if(now<nextCall||under||dlg.open||paused||damp&&w.env.storm)return
  const day=nature205.daylight>.24
  let best,score=0
  for(const p of w.web.patches){
   if(p.b<.22||p.winter204||!(day?p.k===18&&!p.rest20:p.k===8&&hasLake()||p.k===9&&!gentle195&&lifeStage(p)==='成虫'))continue
   const distance=watching?Math.hypot(swim.x-p.x,swim.z-p.z):1
   const fit=1/(1+.44*distance*distance)
   if(fit>score){best=p;score=fit}
  }
  if(best){
   const bearing=Math.atan2(best.x-swim.x,best.z-swim.z)-diveYaw
   strike(best.k===18?'bird':best.k===8?'frog':'insects',score*.46*air,watching?-.65*Math.sin(bearing):0)
  }
  nextCall=now+(best?7500+2600*noise():1500)
 }
 function setLevel(v){
  level=clamp(v,0,1)
  if(!level)stopAnimals()
  try{localStorage.setItem('edenborn.ambient',String(level))}catch{}
  if(!ctx&&level)start()
  if(master)approach(master.gain,document.hidden||track.muted?0:level,.065)
  robotMix(true);nextMix=0
 }
 function hush(){
  if(document.hidden)stopAnimals()
  if(master&&document.hidden)approach(master.gain,0,.035)
  nextMix=0
  if(subAudio)robotMix(true)
 }
 document.addEventListener('visibilitychange',hush)
 function unlock(){
  start()
  if(ctx?.state==='running'||unavailable){
   document.removeEventListener('pointerup',unlock,true)
   document.removeEventListener('pointerdown',unlock,true)
   document.removeEventListener('keydown',unlock,true)
  }
 }
 document.addEventListener('pointerdown',unlock,true)
 document.addEventListener('pointerup',unlock,true)
 document.addEventListener('keydown',unlock,true)
 return {start,mix,setLevel,noise,rustle,animal,stopAnimals,
  get animalCount(){return heard211},get animalActive(){return animalSources.size},
  touch:water=>strike(water?'water':'leaves',.68),splash:()=>strike('water',.94),
  get volume(){return level},get active(){return liveCount},get count(){return voices},
  get context(){return ctx},get output(){return master}}
})()
