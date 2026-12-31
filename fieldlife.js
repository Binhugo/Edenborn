// Short-range reactions are visual. Walking a transect must not change the
// experimental record, consume ecological RNG or turn the robot into a predator.
const petRange25=1.14
function gestureRange25(a,word){
 if(word==='轻拨水流')return 1.34
 if(word==='轻扇气流')return 1.06
 if(word==='试着轻抚')return petRange25
 return a.dna&&kind(a)===4?2.8:2.18
}
const wildlife205=(()=>{
 const touchPoint=new T.Vector3()
 let touchedSurface=false
 let memory=new WeakMap(),world=null,litPlant=null,touched=-10,refreshUntil=0
 const clampAngle=a=>Math.atan2(Math.sin(a),Math.cos(a))
 const ease=(a,b,rate)=>a+(b-a)*(1-Math.exp(-rate*nature205.delta))
 function reset(){
  care208.reset();memory=new WeakMap();cue=null;litPlant=null;touched=-10;world=w;refreshUntil=0
 }
 function visible(x,y,z){
  // A sheltered animal does not react to a robot on the other side of a hill.
  for(let i=1;i<7;i++){
   const f=i/7,u=x+(swim.x-x)*f,v=z+(swim.z-z)*f,h=y+(swim.y-y)*f
   if(robotFloor(u,v)>h||blocked(u,h,v,0))return false
  }
  return true
 }
 function stepAside(x,y,z,dir,extent,aquatic,high,duck){
  const start=robotFloor(x,z)
  for(const turn of [0,.63,-.63,1.13,-1.13]){
   const dx=Math.sin(dir+turn)*extent,dz=Math.cos(dir+turn)*extent
   let clear=true
   for(let i=1;i<=4;i++){
    const u=x+dx*i/4,v=z+dz*i/4,bed=robotFloor(u,v)
    if(!sameSide({x},{x:u})||u*u+v*v>=19.12||
     (aquatic?bed>(duck?.014:Math.min(-.024,y-.035)):
      high?blocked(u,y,v,.14):
      !high&&(hasLake()&&bed<.13||Math.abs(bed-start)>.18||blocked(u,bed+.09,v,.035)))){
     clear=false;break
    }
   }
   if(clear)return dir+turn
  }
  return null
 }
 const words=['竖耳张望','停步辨声','转向探看','抬头察看','转耳聆听']
 const flight=['跳开避让','侧身让路','加速游离','划水避让','后撤警戒']
 // A deliberate, short gesture. Respect the visible surface. Every
 // response has a delay, a line of sight and a limited reach. Paused field
 // observations use animation time, never ecological time or its RNG.
 let cue=null
 const moods=['转耳辨声','侧头注视','摆尾转向','侧目张望','转耳警戒']
 function verb(a){
  if(!a||huntFocus212(a)||reacting213(a))return ''
  if(w.plants.includes(a))return reachable(a)?(isAquatic(a)?'轻触水草':'轻触枝叶'):'靠近后轻触'
  if(a.dna)return kind(a)===2?'轻拨水流':care208.label(a)
  if(a.winter204||['卵','蛹'].includes(lifeStage(a))||a.k===4||a.k===6||a.k===12||a.k===13)return ''
  if(a.k===24)return '轻扇气流'
  if(aquaticTaxon(a.k))return '轻拨水流'
  if(a.k>=14)return care208.label(a)
  return patchPose(a,clock).fly?'轻扇气流':''
 }
 function gesture(a){
  if(!waterView||dlg.open||scenic||focus206.stopped)return
  a=a||activeSubject206()
  if(!a)return toast('将准星对准附近的动植物，右键互动')
  if(following)return toast('先按 F 停止跟随，再靠近互动')
  if(w.plants.includes(a))return touch(a)
  const word=verb(a)
  if(!word)return toast('适合静静观察 · 左键查看详情')
  const time=nature205.elapsed
  if(cue&&time-cue.at<(cue.soft?1.37:.94)||time-touched<.73)return
  const patch=!a.dna,k=patch?a.k:kind(a)
  const wet=word==='轻拨水流',air=word==='轻扇气流'
  const p=contact206.pose(a)||fishBodies205.get(a)||pose(a)||(patch?patchPose(a,clock):a)
  const v=rayOwner206===a?raySpot206:p
  const x=v.x,z=v.z,y=v.y??robotFloor(x,z)+.17
  const dx=x-swim.x,dy=y-swim.y,dz=z-swim.z,d=Math.hypot(dx,dy,dz)
  const range=gestureRange25(a,word)
  if(d>range)return toast('再靠近约 '+(d-range+.05).toFixed(1)+' m，'+(document.body.classList.contains('tapPhone')?'轻推摇杆慢走':'按住 Shift 轻步接近'))
  if(word==='试着轻抚'&&(jumping||nature205.pace>=.36&&!precision))return toast('停下脚步，再试着轻抚')
  if(!visiblePart({a,x:dx,y:dy,z:dz,t:d},swim))return toast('目标被遮挡，换个角度再试')
  const u=swim.x+dx*.36,h=swim.z+dz*.36
  if(wet&&(!hasLake()||!inWater(u,h)||swim.y>waterline+.39))return toast('再靠近水边，或入水后轻拨水流')
  // Animals already foraging or resting do not all give an equally strong response.
  const resting=a.rest20||a.action==='休息'||a.action==='孵卵'
  const strength=(resting?.56:1)*clamp(1.17-d/range*.68,.35,1)
  const soft=!wet&&!air
  if(soft)care208.begin(a,new T.Vector3(x,y,z))
  else care208.reset()
  cue={a,at:time,wet,air,soft,strength,delay:soft?.24:.15+.13*d,dir:Math.atan2(-dx,-dz),x:u,z:h}
  if(wet&&swim.y>waterline-.26)nature205.ring(u,h,.45)
  if(wet||air)soundscape205.touch(wet)
  refreshUntil=Math.max(refreshUntil,time+2.75)
  finderTime204=-Infinity;redraw=true
 }
 function hand(){
  if(!cue||cue.soft||nature205.reduced)return null
  const t=(nature205.elapsed-cue.at)/.93
  if(t<0||t>=1)return null
  const lift=Math.sin(Math.PI*t)**2
  return {lift,wave:lift*Math.sin(3*Math.PI*t),wet:cue.wet}
 }
 function impulse(a){
  if(cue?.a!==a)return 0
  const t=nature205.elapsed-cue.at-cue.delay
  return t>0&&t<1.59?cue.strength*Math.min(1,t*6)*Math.exp(-1.64*Math.max(0,t-.43))*clamp((1.59-t)*4,0,1):0
 }
 function response(a,k,patch){
  if(!patch)return moods[k]
  return k===22?'潜水回避':k===23?'甩尾潜游':k===24?'振翅避让':k===25?'摆尾游离':k===19?'缩头避让':k===15?'收身警戒':k===14?'抬头摆尾':k===18?'歪头张望':
   k===16?'竖耳轻嗅':k===17?'收耳探看':k===20?'转身摆尾':k===21?'摆动触须':k>=14?'探头嗅闻':k===7?'摆尾躲避':k===11?'划动后足':k===5?'随水流摆动':'振翅上升'
 }
 function observe(a,x,y,z,dir,size,patch=false){
  if(!waterView)return null
  if(world!==w)reset()
  // Abort the gesture before computing any turn or step toward the observer.
  // Ease out only the old lateral offset. The chase owns the animal's heading.
  const focused=patch?reacting213(a):huntFocus212(a)
  if(focused){
   if(cue?.a===a){cue=null;care208.reset()}
   const m=memory.get(a)
   if(!m)return null
   if(Math.abs(m.dx)+Math.abs(m.dz)<.001){memory.delete(a);return null}
   m.start=-10;m.near=false;m.extent=m.turn=m.look=m.signal=m.dodge=m.calm=m.alert=0
  }
  const id=patch?a.k:kind(a),time=nature205.elapsed
  const signal=impulse(a)
  if(patch&&(a.winter204||id<14&&!(id===0||id===10||signal)))return null
  const water=patch?aquaticTaxon(id)&&id!==24:id===2||id===3
  const bird=patch&&(id===18||id===24),flutter=patch&&id<14
  const high=bird||flutter,hide=patch&&(id===15||id===19)
  const reach=(patch?high?1.52:1.02:id===4?2.5:water?1.24:1.76)*clamp(Math.sqrt(size),.67,1.1)
  const dy=(y+(patch||water?.03:id===4?.56*size:.23*size))-swim.y
  const dx=swim.x-x,dz=swim.z-z,gap2=dx*dx+dy*dy+dz*dz
  let m=memory.get(a)
  if(!m&&!signal&&gap2>reach*reach)return null
  if(!m){
   m={dx:0,dz:0,turn:0,look:0,alert:0,hush:0,start:-10,scan:-1,extent:0,fly:0,curled:false,last:time,notice:''}
   memory.set(a,m)
  }
  m.last=time
  const distance=Math.sqrt(gap2),near=distance<reach&&!following&&!dlg.open&&!focused
  if(near&&time>m.scan){
   m.seen=visible(x,y+(!patch&&!water?(id===4?.58:.24)*size:.055),z)
   m.scan=time+.21+(a.id%7)*.009
  }
  const sees=near&&m.seen
  if(sees&&!m.near&&!nature205.reduced)refreshUntil=Math.max(refreshUntil,time+3.55)
  m.near=sees
  const moving=nature205.pace>.31&&!precision
  m.hush=!sees||moving?0:Math.min(5,m.hush+nature205.delta)
  const proximity=clamp(1-distance/reach,0,1)
  const attention=sees?Math.min(1,(.4+proximity)*(moving?1.28:precision?.42:.83)*Math.exp(-.54*m.hush)):0
  m.calm=care208.press(a)
  m.signal=nature205.reduced?0:signal
  m.alert=ease(m.alert,Math.max(attention,m.signal)*(1-.79*m.calm),sees||signal?8:3.6)
  // Alert, then dodge once. Slow, still observers get a closer look. No
  // perpetual evasion when following, no jumps through shorelines or barriers.
  const alarm=sees&&proximity>(moving?.49:.84)&&!precision
  if(alarm&&time>m.start+3.1&&(moving||!m.close)){
   m.start=time;m.close=true
   const extent=(hide||nature205.reduced?0:patch?.22:id===4?.38:water?.32:.245)*size
   const angle=extent&&stepAside(x,y,z,Math.atan2(-dx,-dz),extent,water,high,!patch&&id===3)
   m.angle=angle||0;m.extent=angle==null?0:extent;m.curled=hide
   refreshUntil=Math.max(refreshUntil,time+2.9)
   if(water)nature205.ring(x,z,.38)
   if(m.extent&&(!patch||id>=14))soundscape205.rustle(x,z,water,high)
  }
  if(!alarm)m.close=false
  const age=time-m.start
  const retreat=clamp((age-.1)/.46,0,1)
  const active=age<1.85&&!following
  const unrest=active&&age<.74&&!hide
  const retreatK=retreat*retreat*(3-2*retreat)
  const offset=m.extent*retreatK*(active?1:Math.exp(-2.8*Math.max(0,age-1.85)))*(following?0:1)
  const rate=active?22:focused?15:5
  m.dx=ease(m.dx,Math.sin(m.angle||0)*offset,rate)
  m.dz=ease(m.dz,Math.cos(m.angle||0)*offset,rate)
  let u=x+m.dx,v=z+m.dz
  const floor=robotFloor(u,v)
  if(!sameSide({x},{x:u})||u*u+v*v>19.17||(water?floor>.023:!high&&((hasLake()&&floor<.126)||blocked(u,floor+.09,v,.018)))){
   m.dx=m.dz=m.extent=0;u=x;v=z
  }
  const turn=clampAngle(Math.atan2(dx,dz)-dir)
  const avoid=water&&m.signal&&!hide&&(!patch||id===20||id===22||id===23||id===25)
  const heading=unrest&&m.extent?clampAngle(m.angle-dir):avoid?clamp(clampAngle(cue.dir+Math.PI-dir),-1.21,1.21)*m.signal:
   patch?clamp(turn,-1.18,1.18)*m.alert:water&&id===2?.55*turn*m.alert:0
  // Heading wraps at ±π. Crossing that seam must not spin the animal.
  m.turn=clampAngle(m.turn+ease(0,clampAngle(heading-m.turn),unrest?11:5.5))
  m.look=ease(m.look,unrest?0:clamp(turn,-.84,.84)*m.alert,8)
  m.dodge=unrest&&!!m.extent?Math.sin(Math.PI*retreat):0
  m.fly=ease(m.fly,high&&active&&!nature205.reduced?(bird?.23:.105):flutter?.118*m.signal:0,8)
  m.tuck=ease(m.tuck||0,hide?(active?1:m.signal):0,10)
  m.x=u;m.z=v;m.dir=dir+m.turn
  m.notice=active&&hide?(id===15?'蜷身防御':'缩头避让'):
   unrest&&m.extent?(patch?(high?'振翅避让':water?'游开避让':'快步避让'):flight[id]):
   signal>.06?response(a,id,patch):m.alert>.24?(patch?(high?'侧头张望':water?'感知水流':'停步张望'):words[id]):
   sees&&m.hush>1.65?'恢复平静':''
  if(!near&&age>4&&m.alert<.01&&m.fly<.001&&gap2>reach*reach*1.8){memory.delete(a);return null}
  return m
 }
 function action(){
  if(!waterView||dlg.open||scenic)return
  if(following){endFollow();return}
  const a=activeSubject206()
  if(!a)return toast('先将准星对准附近的动植物')
  if(canWatch204(a)){beginFollow(a);return}
  if(!w.plants.includes(a))return inspectDive()
  return touch(a)
 }
 function touch(a){
  if(!reachable(a))return toast('再靠近约 '+gap(a).toFixed(1)+' m，按住 Shift 可以轻步精瞄')
  const now=nature205.elapsed
  if(now<touched+.72||cue&&now-cue.at<.77)return
  touched=now;litPlant=a;cue=null;refreshUntil=now+1.85
  touchedSurface=rayOwner206===a
  if(touchedSurface)touchPoint.copy(raySpot206)
  else touchPoint.set(a.x,isAquatic(a)?.06:robotFloor(a.x,a.z)+(a.k?.44:.13),a.z)
  care208.begin(a,touchPoint,true)
  nature205.brush(a,touchedSurface?touchPoint:null)
  if(typeof soundscape205!=='undefined')soundscape205.touch(isAquatic(a))
  finderTime204=-Infinity;redraw=true
 }
 function gap(a){
  const y=robotFloor(a.x,a.z)
  const height=Math.max(0,Math.abs(swim.y-(isAquatic(a)?.08:y))-(a.k?1:.29))
  const d=Math.hypot(swim.x-a.x,swim.z-a.z,height)-(a.k?1.09:.88)
  // A branch can be within reach while its trunk is farther away.
  return Math.max(0,rayOwner206===a?Math.min(d,swim.distanceTo(raySpot206)-.84):d)
 }
 function reachable(a){return gap(a)===0}
 // Only visible droplets, bubbles, or a little pollen. These particles
 // cannot become seeds, move nutrients, pollinate or trigger a discovery.
 function glints(d){
  const a=litPlant,t=nature205.elapsed-touched
  if(!a||!waterView||scenic||nature205.reduced||t<.04||t>1.03||!w.plants.includes(a))return
  const aquatic=isAquatic(a),petals=!aquatic&&flower(a)&&nature205.daylight>.2
  const moist=!!w.env.rainfall||humidity()>78
  const leafy=!moist&&!aquatic&&!petals&&isCanopy(a)
  if(!leafy&&!moist&&!aquatic&&!petals)return
  const size=(.76+.36*Math.sin(a.id*7))/scaleWorld()*(a.k?.58+a.b*.16:.18+a.b*.82)
  const base=touchedSurface?touchPoint.y:aquatic?.045:robotFloor(a.x,a.z)+size*(a.k?.77:.23)
  const X=touchedSurface?touchPoint.x:a.x,Z=touchedSurface?touchPoint.z:a.z
  for(let j=0;j<6;j++){
   const f=clamp((t-.16-j*.037)/.69,0,1),angle=j*2.4+a.id
   const r=(.039+.068*f)*size,k=.008*Math.sin(f*Math.PI)*Math.min(1,size)
   if(k<.0001)continue
   const x=X+r*Math.sin(angle)+.092*f,z=Z+r*Math.cos(angle)
   const y=base+(aquatic?.34*f:.39*f-(petals?.27:.57)*f*f)*size
   if(y<robotFloor(x,z))continue
   if(leafy){
    if(j<2)d('gem',j?0x96bf42:0xb8d45e,x,y,z,k*1.5,k*.45,k*2.5,.41+f*4,angle+f*3)
   }else if(aquatic||petals||moist){
    d('gem',petals?0xffe394:0xc6f7fa,x,y,z,k,k*(petals?1:1.3),k)
   }
  }
 }
 function state(a){
  if(reacting213(a))return a.reason===a.reaction213?'':a.reaction213
  if(huntFocus212(a))return ''
  if(litPlant===a&&nature205.elapsed-touched<1.55)return isAquatic(a)?'水草摇曳':flower(a)?'花序轻颤':isCanopy(a)?'枝叶沙沙':'草叶回弹'
  const feedback=care208.message(a)
  if(feedback)return feedback
  if(cue?.a===a&&nature205.elapsed-cue.at<cue.delay+.08)return cue.wet?'轻拨水流':cue.air?'轻扇气流':'轻轻伸手'
  return memory.get(a)?.notice||''
 }
 function pose(a){
  const m=memory.get(a)
  return m&&nature205.elapsed-m.last<.16?m:null
 }
 return {observe,reset,action,gesture,hand,verb,impulse,reachable,gap,state,pose,glints,get animate(){return nature205.elapsed<refreshUntil}}
})()

// Use the visible low-poly model, including a swaying insect or a swimming
// animal, to choose a clear landing. This runs only on an explicit player action.
function visit205(a,wantsLock=false){
 const plant=w.plants.includes(a),patch=w.web.patches.includes(a)
 if(!plant&&!patch&&!w.animals.includes(a)&&!w.pond.includes(a))return toast('目标已离开这里')
 const pool=plant?flora:life
 let x=a.x,z=a.z,y=robotFloor(x,z)+.12,weight=0,maxSize=0,centre=null,volume=0,crown=null,flank=null,farthest=0
 for(const [shape,m] of Object.entries(pool.parts)){
  if(shape==='shade')continue
  const array=m.instanceMatrix.array
  for(let i=0;i<m.count;i++){
   if(m.userData.targets[i]!==a)continue
   const n=i*16
   const size=Math.max(Math.hypot(array[n],array[n+1],array[n+2]),Math.hypot(array[n+4],array[n+5],array[n+6]),Math.hypot(array[n+8],array[n+9],array[n+10]))
   maxSize=Math.max(maxSize,size)
   const value=size*size
   if(!plant){
    const bulk=Math.hypot(array[n],array[n+1],array[n+2])*Math.hypot(array[n+4],array[n+5],array[n+6])*Math.hypot(array[n+8],array[n+9],array[n+10])
    if(size>.018&&shape!=='gem'&&(!crown||array[n+13]>crown[1]))crown=[array[n+12],array[n+13],array[n+14]]
    const behind=(a.x-array[n+12])*Math.sin(a.dir??a.dir20??0)+(a.z-array[n+14])*Math.cos(a.dir??a.dir20??0)
    if(size>.023&&behind>farthest){flank=[array[n+12],array[n+13],array[n+14]];farthest=behind}
    if(bulk>volume){volume=bulk;centre=[array[n+12],array[n+13],array[n+14]]}
   }
   weight+=value
   if(weight>0){
    x+=(array[n+12]-x)*value/weight;y+=(array[n+13]-y)*value/weight;z+=(array[n+14]-z)*value/weight
   }
  }
 }
 // A weighted centroid may fall in a gap between the ears or legs.
 // Use the body of the selected animal, especially in a compact herd.
 if(!weight&&!plant&&window206.clipped&&!waterView){
  // An off-screen subject may still be opened from the family tree.
  const previous=zoom
  zoom=1;render(lastDraw206);zoom=previous;redraw=true
  return visit205(a,wantsLock)
 }
 const average=[x,y,z]
 if(centre&&!blocked(...centre,0,a))[x,y,z]=centre
 if(plant&&!a.k&&!isAquatic(a)){
  const bed=robotFloor(x,z)
  for(let i=0;i<5&&blocked(x,y,z,0,a);i++)y=bed+(y-bed)*.65
 }
 const aquatic=plant?isAquatic(a):patch?aquaticTaxon(a.k):kind(a)===2||kind(a)===3
 const sub=aquatic&&hasLake()&&y<.04
 const reach=clamp(.54+maxSize*1.24,patch?.40:.55,a.dna?1.13:plant?.78:1.08)
 const heading=(a.dir??a.dir20??az)+Math.PI+.65
 // A nearby tail, head or wing may be well above the animal's map point.
 // Collect close rendered envelopes just once, outside the candidate loop.
 const nearParts=[]
 for(const shape of ['cube','rock']){
  const inst=life.parts[shape],b=inst.instanceMatrix.array
  for(let j=0,i=0;i<inst.count;i++,j+=16){
   const other=inst.userData.targets[i]
   if(!other||other===a)continue
   const xx=b[j+12],yy=b[j+13],zz=b[j+14]
   if((xx-x)**2+(zz-z)**2>8)continue
   const radius=(shape==='cube'?.5:1)*Math.sqrt(b[j]**2+b[j+1]**2+b[j+2]**2+b[j+4]**2+b[j+5]**2+b[j+6]**2+b[j+8]**2+b[j+9]**2+b[j+10]**2)
   nearParts.push({xx,yy,zz,clearance:(radius+.065)**2})
  }
 }
 let best,quality=-Infinity
 const consider=(yaw,d)=>{
  const u=x-Math.sin(yaw)*d,v=z-Math.cos(yaw)*d,base=robotFloor(u,v)
  const onWater=inWater(u,v)
  if(sub&&!onWater)return
  const eye=sub?Math.max(base+.076,Math.min(.007,y+.066)):
   Math.max(base+eyeHeight,onWater?floatEye:-2)
  if(sub&&eye>.014||!clearEye(u,eye,v)||bodyBlocked206(u,eye,v,base))return
  for(const p of nearParts)if((p.xx-u)**2+(p.yy-eye)**2+(p.zz-v)**2<p.clearance)return
  const rise=y-eye,dist=Math.hypot(d,rise)
  const p={x:x-u,y:rise,z:z-v,t:dist,a}
  if(!visiblePart(p,{x:u,y:eye,z:v}))return
  const pitch=Math.atan2(rise,d)
  if(pitch>1.04||pitch< -1.14)return
  // Score a cone, not just the centre ray. Avoid branches next to the camera
  // and keep nearby organisms out of the foreground whenever possible.
  let shade=0
  const ux=Math.cos(yaw),uz=-Math.sin(yaw)
  for(let i=1;i<=4;i++){
   const f=i/5,sx=u+(x-u)*f,sz=v+(z-v)*f,sy=eye+rise*f
   const edge=.09+.17*f
   for(const side of [-edge,edge]){
    if(blocked(sx+side*ux,sy,sz+side*uz,.027,a))shade+=.34
   }
   if(blocked(sx,sy+.12,sz,.038,a))shade+=.19
   if(robotFloor(sx,sz)>sy-.05)shade+=.23
  }
  for(const group of [w.animals,w.pond])for(const other of group){
   if(other===a)continue
   const shown=contact206.pose(other)||fishBodies205.get(other)||other
   const front=(shown.x-u)*Math.sin(yaw)+(shown.z-v)*Math.cos(yaw)
   if(front<-.16||front>d+.09)continue
   const clearance=Math.abs((shown.x-u)*ux+(shown.z-v)*uz)
   if(clearance<.29/scaleWorld()&&Math.abs((shown.y??(robotFloor(shown.x,shown.z)+.18/scaleWorld()))-(eye+rise*(front/d)))<.42/scaleWorld())shade+=1.46
  }
  const tooFar=plant&&Math.hypot(u-a.x,v-a.z,Math.max(0,Math.abs(eye-(aquatic?.08:robotFloor(a.x,a.z)))-(a.k?1:.29)))>(a.k?1:.83)
  const score=(plant?.12:.67)*Math.cos(yaw-heading)-.49*Math.abs(pitch+.16)-Math.abs(d-reach)-(!aquatic&&onWater?.48:0)-shade-(tooFar?1.8:0)
  if(score>quality){best={u,v,eye,yaw,pitch};quality=score}
 }
 for(let i=0;i<16;i++){
  const yaw=heading+2*Math.PI*i/16
  consider(yaw,reach);consider(yaw,reach*.72);consider(yaw,reach*1.33)
  if(y-robotFloor(x,z)>1.1)consider(yaw,Math.max(1.2,(y-robotFloor(x,z))*.96))
 }
 if(!best||plant&&Math.hypot(best.u-a.x,best.v-a.z)>(a.k?1:.8)){
  for(let i=0;i<24;i++){
   const yaw=heading+Math.PI*i/12
   consider(yaw,reach*.52);consider(yaw,reach*1.91)
   if(plant)consider(yaw,.43)
  }
 }
 // Never enter a wall to inspect a partially obscured subject. Look
 // for an exposed part from a different angle before declining the visit.
 if(!best&&centre)for(const point of [average,crown,flank]){
  if(best)break
  if(!point)continue
  ;[x,y,z]=point
  for(let i=0;i<24;i++){
   const yaw=heading+Math.PI*i/12
   consider(yaw,reach);consider(yaw,reach*.72);consider(yaw,reach*1.44)
  }
 }
 if(!best)return toast('目标附近视线受阻，换个角度或稍后再试')
 $('#toast').hidden=true
 select(0)
 swim.set(best.u,best.eye,best.v)
 deploy205(best.yaw,best.pitch,wantsLock)
 manualTarget=a;lastScan=-Infinity;redraw=true
}
function deploy205(yaw,pitch,wantsLock=false){
 afloat=inWater(swim.x,swim.z);dived=afloat&&swim.y<waterline
 jumping=false;lift=0;entryDelay=afloat?.35:0
 diveYaw=yaw;divePitch=pitch;subCam.fov=72;stopSwim()
 pendingDive=false;waterView=true;arms.visible=true;arms.scale.setScalar(1);gait206=0;manualTarget=null;lastScan=-Infinity
 underwaterSound(true);if(afloat)splash()
 diveLabel();redraw=true;focus206.enter(wantsLock)
}
function observationActions205(a){
 if(!waterView)return {进入近观:()=>visit205(a,true)}
 if(canWatch204(a))return following?.a===a?{停止跟随:endFollow}:{跟随观察:()=>beginFollow(a)}
 if(w.plants.includes(a)&&wildlife205.reachable(a))return {轻触枝叶:()=>{showTarget(a);wildlife205.action()}}
 return {}
}
