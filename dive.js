// The dive camera uses the live island and organisms, without a second simulation.
const subCam=new T.PerspectiveCamera(72,1,.012,22),swim=new T.Vector3()
const seaFog=new T.FogExp2(0x287989,.62),seaColor=new T.Color(0x348f99)
let pendingDive=false,diveYaw=0,divePitch=-.08,subAudio
const waves=new T.Mesh(new T.CircleGeometry(4.48,88),new T.MeshBasicMaterial({color:0x95f9ea,side:T.DoubleSide,transparent:true,opacity:.44,depthWrite:false}))
waves.rotation.x=-Math.PI/2;waves.position.y=.08;waves.visible=false;scene.add(waves)
const particles=new T.BufferGeometry(),specks=new Float32Array(750*3)
particles.setAttribute('position',new T.BufferAttribute(specks,3))
const motes=new T.Points(particles,new T.PointsMaterial({color:0xb9ffed,size:.007,transparent:true,opacity:.67,depthWrite:false}))
const dotCanvas=document.createElement('canvas')
dotCanvas.width=dotCanvas.height=32
const dc=dotCanvas.getContext('2d')
dc.strokeStyle='#e6fffe';dc.lineWidth=2.6;dc.fillStyle='#84f1ff44'
dc.beginPath();dc.arc(16,16,13,0,Math.PI*2);dc.stroke();dc.fill()
dc.fillStyle='#ffffff';dc.beginPath();dc.arc(11,10,3,0,Math.PI*2);dc.fill()
motes.material.map=new T.CanvasTexture(dotCanvas)
motes.frustumCulled=false;motes.visible=false;scene.add(motes)
const botState=document.getElementById('botState')
let jumping=false,lift=0,strafe=0,afloat=false,dived=false,lastMix=-1,entryDelay=0
const waterline=.08,floatEye=.215,eyeHeight=.30
// Index only the surface triangles. Their heights can differ from the procedural
// height field on steep banks, especially after landscaping.
let indexedGround,indexedPlants=-1
const floorGrid=new Map(),solidGrid=new Map()
// The ray/bank tests still use the coarse cells. Ground contact is much
// more frequent, so give it smaller bins with the same triangle order.
const floorBins25=new Array(80*80)
function indexContact25(t,x0,z0,x1,z1){
 addToGrid(floorGrid,x0,z0,x1,z1,t)
 // Only pad at the new half-cell seams, never beyond the original cell.
 const left=Math.max(2*Math.floor(x0*4),Math.floor(x0*8-.00016))
 const back=Math.max(2*Math.floor(z0*4),Math.floor(z0*8-.00016))
 const right=Math.min(2*Math.floor(x1*4)+1,Math.floor(x1*8+.00016))
 const front=Math.min(2*Math.floor(z1*4)+1,Math.floor(z1*8+.00016))
 for(let z=back;z<=front;z++)for(let x=left;x<=right;x++){
  const i=(z+40)*80+x+40
  ;(floorBins25[i]||(floorBins25[i]=[])).push(t)
 }
}
const cellAt=(x,z)=>Math.floor(x*4)+64*Math.floor(z*4)
function addToGrid(grid,x0,z0,x1,z1,item){
 for(let x=Math.floor(x0*4);x<=Math.floor(x1*4);x++)
 for(let z=Math.floor(z0*4);z<=Math.floor(z1*4);z++){
 const key=x+64*z
 if(!grid.has(key))grid.set(key,[])
 grid.get(key).push(item)
 }
}
function robotFloor(x,z){
 if(ground!==indexedGround){
 indexedGround=ground;indexedPlants=-1;floorGrid.clear();floorBins25.fill(null)
 const a=ground.geometry.attributes.position.array
 for(let j=0;j<24*88*18;j+=9){
 const X=a[j],Z=a[j+2],ux=a[j+3]-X,uz=a[j+5]-Z,vx=a[j+6]-X,vz=a[j+8]-Z
 const det=ux*vz-vx*uz
 if(Math.abs(det)<1e-9)continue
 const t={X,Z,ux,uz,vx,vz,det,check:0,y:a[j+1],du:a[j+4]-a[j+1],dv:a[j+7]-a[j+1]}
 indexContact25(t,X+Math.min(0,ux,vx),Z+Math.min(0,uz,vz),X+Math.max(0,ux,vx),Z+Math.max(0,uz,vz))
 }
 }
 const group=floorBins25[(Math.floor(z*8)+40)*80+Math.floor(x*8)+40]
 if(group)for(let k=0;k<group.length;k++){
  const t=group[k],dx=x-t.X,dz=z-t.Z,u=(dx*t.vz-dz*t.vx)/t.det
  if(u< -1e-6||u>1.000003)continue
  const v=(dz*t.ux-dx*t.uz)/t.det
  if(v>=-1e-6&&u+v<=1.000001)return t.y+t.du*u+t.dv*v
 }
 return height(x,z)
}
const inWater=(x,z)=>hasLake()&&x*x+z*z<19.2&&robotFloor(x,z)<waterline
function solidParts(x,z){
 if(indexedPlants!==plantRevision){
 indexedPlants=plantRevision;solidGrid.clear()
 for(const pool of [scenery,flora])for(const shape of ['rock','log','pine']){
 const m=pool.parts[shape],a=m.instanceMatrix.array
 for(let i=0;i<m.count;i++){
 const owner=m.userData.targets[i]
 if(pool===flora&&!owner?.k)continue
 const j=i*16,X=a[j+12],Z=a[j+14],y=a[j+13]
 const h=Math.hypot(a[j+1],a[j+5]*(shape==='rock'?1:.5),a[j+9])
 const r=Math.max(Math.hypot(a[j],a[j+2]),Math.hypot(a[j+8],a[j+10]),Math.hypot(a[j+4],a[j+6])*.5)
 const margin=r+.065
 addToGrid(solidGrid,X-margin,Z-margin,X+margin,Z+margin,{X,Z,y,h,r,shape,owner})
 }
 }
 }
 return solidGrid.get(cellAt(x,z))
}
function blocked(x,y,z,extra=.054,ignore=null){
 const parts=solidParts(x,z)
 if(!parts)return false
 for(const part of parts){
 const {X,Z,y:cy,h,r,shape,owner}=part
 if(ignore&&owner===ignore)continue
 const dy=y-cy
 if(dy < -h-extra||dy>h+extra+(extra&&shape==='log'?.21:0))continue
 let radius=r
 if(shape==='pine')radius*=clamp((h-dy+extra)/(2*h),0,1)
 if(shape==='rock')radius*=Math.sqrt(Math.max(0,1-(dy/(h+extra))**2))
 if((x-X)**2+(z-Z)**2<(radius+extra)**2)return true
 }
 return false
}
// Test the torso as well as the lens. A small pebble can be stepped over,
// but a trunk or low branch must not pass through the body when jumping.
function bodyBlocked206(x,y,z,floor){
 if(blocked(x,y,z))return true
 const h=y-floor
 if(h>.138&&blocked(x,y-.083,z,.057))return true
 return h>.22&&blocked(x,y-.156,z,.054)
}
function clearEye(x,y,z){
 return x*x+z*z<19.05&&y>=robotFloor(x,z)+.047&&!blocked(x,y,z)
}
// New foliage can occupy a previously valid orbit between two updates.
// Project the lens just outside the nearest obstacle before a full relocation.
function clearOrbit206(){
 if(!following)return false
 const {x,y,z}=swim
 for(const r of [.012,.024,.045,.073,.11,.145]){
  for(let i=-1;i<12;i++){
   const a=diveYaw+i*Math.PI/6
   const u=i<0?x:x+r*Math.sin(a),v=i<0?z:z+r*Math.cos(a)
   const h=i<0?y+r:Math.max(y,robotFloor(u,v)+.048)
   if(dived&&h>=waterline||Math.hypot(u-x,v-z,h-y)>.15||!clearEye(u,h,v))continue
   swim.set(u,h,v);return true
  }
 }
 return false
}
function findLanding(x,z){
 for(let i=0;i<=120;i++){
 const r=.095*Math.sqrt(i),u=x+r*Math.cos(i*2.4),v=z+r*Math.sin(i*2.4)
 const floor=robotFloor(u,v),y=Math.max(floor+eyeHeight,hasLake()&&floor<waterline?floatEye:-2)
 if(clearEye(u,y,v)&&!bodyBlocked206(u,y,v,floor)){swim.set(u,y,v);return true}
 }
 return false
}
// Low-poly inspection arms share the camera transform and never enter picking.
const arms=new T.Group(),hands206=[]
for(const side of [-1,1]){
 const hand=new T.Group()
 hand.position.set(side*.162,-.128,-.105)
 function cuff(x,y,z,w,h,d,c){
  const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:c,roughness:.58}))
  m.position.set(x,y,z)
  hand.add(m)
  return m
 }
 cuff(0,0,-.055,.058,.048,.13,0xe2ebcf)
 cuff(0,.001,-.113,.06,.052,.022,0x195d5b)
 cuff(0,.028,-.089,.027,.006,.014,0xffbc54)
 const fingers=[-1,1].map(j=>cuff(.017*j,.005,-.142,.011,.021,.045,0x387171))
 hands206.push({hand,fingers,side})
 arms.add(hand)
}
arms.visible=false;subCam.add(arms);scene.add(subCam)
// Reuse the water mask and resample only after movement or terrain changes.
let shoreX=Infinity,shoreZ=Infinity,shoreCells,shoreGain=0,lastWaterGain=-1
function waterAmbience(){
 if(!waterView||!hasLake())return 0
 if(inWater(swim.x,swim.z))return 1
 if(shoreCells!==w.cells||(swim.x-shoreX)**2+(swim.z-shoreZ)**2>.0025){
 shoreCells=w.cells;shoreX=swim.x;shoreZ=swim.z
 let d2=6.25
 for(const p of shoreCells)d2=Math.min(d2,(p.x-shoreX)**2+(p.z-shoreZ)**2)
 const near=1-Math.sqrt(d2)/2.5
 shoreGain=.065+.855*near*near*(3-2*near)
 }
 return shoreGain
}
function immersion25(depth){
 // Cross the surface in a short continuous ramp, then soften the remaining
 // highs more slowly with depth. Both buses use the same waterline.
 const f=clamp(depth/.085,0,1)
 return .56*f*f*(3-2*f)+.44*clamp((depth-.085)/.475,0,1)
}
function robotMix(force=false){
 const depth=waterView&&inWater(swim.x,swim.z)?Math.max(0,waterline-swim.y):0
 const amount=immersion25(depth)
 const waterGain=waterAmbience()
 if(!force&&Math.abs(amount-lastMix)<.012&&!!amount===!!lastMix&&Math.abs(waterGain-lastWaterGain)<.005)return
 lastMix=amount;lastWaterGain=waterGain
 if(!subAudio)return
 const {ctx,filter,rolloff,musicLevel,ambience,gain}=subAudio,t=ctx.currentTime
 // Two low-pass stages keep the submerged music distant even in shallow water.
 const cutoff=amount<.56?20000*Math.pow(.026,amount/.56):520*Math.pow(.46,(amount-.56)/.44)
 const fade=amount?.065:.13
 filter.frequency.setTargetAtTime(cutoff,t,fade)
 rolloff.frequency.setTargetAtTime(Math.min(20000,cutoff*1.3),t,fade)
 musicLevel.gain.setTargetAtTime(1-.62*amount,t,fade)
 ambience.frequency.setTargetAtTime(6300*Math.pow(.064,amount),t,.11)
 gain.gain.setTargetAtTime(!document.hidden&&!track.muted?(.098+.035*amount)*waterGain*soundscape205.volume:0,t,.2)
}
function splash(){soundscape205.splash()}
function underwaterSound(enter){
 try{
 if(!subAudio){
 if(!enter)return
 const ctx=fxContext204??=new AudioContext(),filter=ctx.createBiquadFilter(),gain=ctx.createGain()
 filter.type='lowpass';filter.frequency.value=20000;filter.Q.value=.4
 const source=ctx.createMediaElementSource(track)
 const rolloff=ctx.createBiquadFilter(),musicLevel=ctx.createGain(),ambience=ctx.createBiquadFilter()
 rolloff.type=ambience.type='lowpass';rolloff.frequency.value=20000;rolloff.Q.value=.4
 source.connect(filter).connect(rolloff).connect(musicLevel).connect(ctx.destination)
 const buffer=ctx.createBuffer(1,ctx.sampleRate*6,ctx.sampleRate),data=buffer.getChannelData(0)
 let hiss=0
 for(let i=0;i<data.length;i++){
 const s=i/ctx.sampleRate,d=s%.73
 hiss=.965*hiss+.035*soundscape205.noise()
 data[i]=hiss*.62+Math.sin(6.28*(280+115*Math.sin(s*1.4)+d*370)*d)*Math.exp(-d*22)*.034
 }
 const loop=ctx.createBufferSource();loop.buffer=buffer;loop.loop=true;gain.gain.value=0
 loop.connect(ambience).connect(gain).connect(ctx.destination);loop.start()
 subAudio={ctx,filter,rolloff,musicLevel,ambience,gain,buffer}
 }
 const {ctx,filter,gain}=subAudio
 if(enter)ctx.resume()
 robotMix(true)
 }catch{if(enter)toast('当前设备无法启用水下混音')}
}
function diveLabel(){
 $('#pause').title=waterView?'暂停 / 继续模拟':'暂停 / 继续（空格）'
 $('#waterView').textContent=waterView?'离开生态球':pendingDive?'取消':'进入生态球'
 $('#waterView').setAttribute('aria-pressed',String(waterView||pendingDive))
 document.body.classList.toggle('diving',waterView)
 if(typeof academy!=='undefined')academy.schedule()
 document.body.classList.toggle('landing',pendingDive)
}
function exitDive(){
 focus206.exit()
 finger205=null;stopSwim()
 endFollow();showTarget(null)
 wildlife205.reset()
 arms.visible=false;afloat=dived=jumping=false;lift=entryDelay=0
 const was=waterView
 soundscape205.stopAnimals()
 waterView=pendingDive=false;waves.visible=motes.visible=false
 scene.fog=null;scene.background=null;lake.visible=hasLake();redraw=true
 if(was)underwaterSound(false)
 diveLabel()
 if(was)fit()
}
function startDive(x,y){
 const ray=new T.Raycaster();ray.setFromCamera({x,y},cam)
 const hit=ray.intersectObjects(hasLake()?[lake,ground]:[ground])[0]
 if(!hit||hit.point.x**2+hit.point.z**2>=19.2||hit.point.y<robotFloor(hit.point.x,hit.point.z)-.06)return toast('请点选岛内的地面或水面')
 if(!findLanding(hit.point.x,hit.point.z))return toast('这里太拥挤，请选择附近空地')
 const {x:u,z:v}=swim
 deploy205(Math.atan2(-u,-v),-.08,true)
}
const swimKeys=new Set()
let swimSpeed=0,turnX=0,turnY=0
let precision=false
function setPrecision(on){
 precision=on;subCam.zoom=on?1.85:1;redraw=true;lastScan=-Infinity
}
function stopSwim(){
 setPrecision(false)
 swimKeys.clear();strafe=swimSpeed=turnX=turnY=0
}
function swimKey(e){
 e.preventDefault()
 if(e.repeat)return
 if(following)endFollow()
 if(e.code==='Space'&&!afloat&&!jumping){jumping=true;lift=1.95}
 swimKeys.add(e.code)
}
window.addEventListener('keydown',e=>{
 if(!waterView||dlg.open||following||focus206.stopped||e.altKey||e.ctrlKey||e.metaKey)return
 if(e.key==='Shift'&&!e.repeat)setPrecision(true)
 if(e.key==='Tab'&&!scenic){e.preventDefault();if(!e.repeat){showTarget(reticleTarget(true));redraw=true}}
})
window.addEventListener('keyup',e=>{swimKeys.delete(e.code);if(precision&&e.key==='Shift')setPrecision(false)})
window.addEventListener('blur',stopSwim)
document.addEventListener('visibilitychange',stopSwim)
function lookDive(e){
 if(dlg.open)return
 if(following){
  following.yaw-=clamp(e.movementX,-55,55)*.004*subCam.fov/72
  following.elevation=clamp(following.elevation+clamp(e.movementY,-45,45)*.0015,-.17,.58)
  following.settling=performance.now()+720;redraw=true
  return
 }
 const sensitivity=.0055*subCam.fov/72*(precision?.23:1)
 turnX-=e.movementX*sensitivity;turnY-=e.movementY*sensitivity
}
function swimFrame(delta){
 const elapsed=Math.min(.09,delta),steps=Math.max(1,Math.ceil(elapsed/.02))
 for(let i=0;i<steps;i++)robotStep195(elapsed/steps)
}
function robotStep195(dt){
 const direction=Number(swimKeys.has('KeyW')||swimKeys.has('swimAhead'))-Number(swimKeys.has('KeyS')||swimKeys.has('swimBack'))
 const side=Number(swimKeys.has('KeyD'))-Number(swimKeys.has('KeyA'))
 if((direction||side)&&following)endFollow()
 if(following)return
 entryDelay=Math.max(0,entryDelay-dt)
 const rising=swimKeys.has('Space')&&afloat
 if(dived&&swim.y>=waterline&&!direction&&!rising&&Math.abs(swimSpeed)<.05){
  swim.y=Math.min(floatEye,swim.y+dt*.59)
  dived=swim.y<floatEye;redraw=true
 }
 if(!direction&&!side&&!jumping&&!rising&&afloat===inWater(swim.x,swim.z)&&(afloat||Math.abs(swim.y-robotFloor(swim.x,swim.z)-eyeHeight)<.001)&&Math.abs(strafe)+Math.abs(swimSpeed)+Math.abs(turnX)+Math.abs(turnY)<.0001)return
 const k=1-Math.exp(-dt*25)
 diveYaw+=turnX*k
 divePitch=clamp(divePitch+turnY*k,-1.23,1.1)
 turnX*=1-k;turnY*=1-k
 const pace=(afloat?.56:.72)*(precision?.32:1)/Math.max(1,Math.hypot(direction,side))
 swimSpeed+=(direction*pace-swimSpeed)*(1-Math.exp(-dt*(direction?10:15)))
 strafe+=(side*pace-strafe)*(1-Math.exp(-dt*(side?10:15)))
 const step=swimSpeed*dt,run=step*(afloat?Math.cos(divePitch):1)
 const sn=Math.sin(diveYaw),cs=Math.cos(diveYaw)
 let x=swim.x+run*sn-strafe*dt*cs,z=swim.z+run*cs+strafe*dt*sn
 if(x*x+z*z>=19.1){x=swim.x;z=swim.z}
 const previous=swim.y
 const canMove=(u,v)=>{
 if(u*u+v*v>=19.05)return false
 const floor=robotFloor(u,v),wet=hasLake()&&floor<waterline
 const rest=wet?Math.max(floatEye,floor+eyeHeight):floor+eyeHeight
 // Never put a rising camera over a landing spot occupied by a solid.
 // On descent this used to leave the robot suspended halfway up a trunk.
 if(jumping&&bodyBlocked206(u,rest,v,floor))return false
 const y=jumping?previous:wet&&dived?Math.max(previous,floor+.069):rest
 return y-previous<.14&&y>=floor+.047&&!bodyBlocked206(u,y,v,floor)
 }
 if(!canMove(x,z)){
 if(canMove(x,swim.z))z=swim.z
 else if(canMove(swim.x,z))x=swim.x
 else{x=swim.x;z=swim.z}
 }
 const floor=robotFloor(x,z),wetNow=inWater(x,z),standing=floor+eyeHeight
 if(jumping){
 lift-=5.8*dt;swim.y+=lift*dt
 const landing=Math.max(standing,wetNow?floatEye:-2)
 if(swim.y<=landing&&lift<0){jumping=false;lift=0}
 else swim.y=Math.max(swim.y,landing)
 }
 if(!jumping){
 if(wetNow){
 if(!afloat){entryDelay=.35;dived=false;splash()}
 const climb=rising?dt*.68:step*Math.sin(divePitch)
 if(!entryDelay&&!dived&&climb<-.0001&&floor<-.05&&Math.abs(divePitch)>.14)dived=true
 if(dived){
 const next=swim.y+climb
 if(next>=floatEye&&climb>0||floor>-.036)dived=false
 else swim.y=clamp(next,floor+.069,floatEye)
 }
 if(!dived)swim.y=Math.max(floatEye,standing)
 }else{swim.y=standing;dived=false}
 afloat=wetNow
 }
 swim.y=Math.max(swim.y,floor+.06)
 if(bodyBlocked206(x,swim.y,z,floor)||blocked(x,(swim.y+previous)*.5,z,.043)){
 if(jumping)lift=Math.min(lift,0)
 swim.y=previous
 if(!clearEye(x,swim.y,z)||bodyBlocked206(x,swim.y,z,floor)){x=swim.x;z=swim.z}
 }
 swim.x=x;swim.z=z;redraw=true
}
const diveRay=new T.Raycaster(),pickPart=new T.Mesh(),centerPoint=new T.Vector2()
const diveTag=document.getElementById('diveTag'),leaveFish=document.getElementById('leaveFish')
let following=null,aimed=null,lastScan=-Infinity,lastFollow=0
function diveName(a){
 if(a.dna)return speciesOf(a).name+(a.shine?' · 冰蓝变体':'')
 return (a.novel&&w.succ.novel.find(b=>b.id===a.novel)?.name)||(w.plants.includes(a)?plantName(a):webName(a.k))
}
const raySpot206=new T.Vector3(),sampleLook206=new T.Quaternion(),sampleEye206=new T.Vector3()
let sampleZoom206=0
let rayOwner206=null
const aimPoint=document.createElement('div')
aimPoint.id='aimPoint';aimPoint.hidden=true;document.body.append(aimPoint)
let assistCount=0,manualTarget=null
function showTarget(a){
 if(!a||following){rayOwner206=null;aimPoint.hidden=true;manualTarget=null;assistCount=0}
 aimed=a
 if(!a)updateFinder204(null,performance.now())
 const label=a&&!following?diveName(a):''
 if(diveTag.textContent!==label)diveTag.textContent=label
}
// Reject distant parts by a conservative bounding sphere before testing triangles.
const assistPoint=new T.Vector3()
function visiblePart(p,o){
 const steps=Math.ceil(p.t/.045)
 for(let j=1;j<steps;j++){
 const u=j/steps,x=o.x+p.x*u,y=o.y+p.y*u,z=o.z+p.z*u
 if(robotFloor(x,z)>y||blocked(x,y,z,0,p.a))return false
 }
 return true
}
// Walk the indexed cells crossed by the sight line, testing the same
// triangles as the terrain mesh instead of raycasting the entire island.
let eyePass208=0
function bankBetween208(o,v,far){
 if(indexedGround!==ground)robotFloor(o.x,o.z)
 const stamp=++eyePass208
 let x=Math.floor(o.x*4),z=Math.floor(o.z*4)
 const sx=Math.sign(v.x),sz=Math.sign(v.z)
 let tx=sx?((x+(sx>0?1:0))*.25-o.x)/v.x:Infinity
 let tz=sz?((z+(sz>0?1:0))*.25-o.z)/v.z:Infinity
 const stepX=sx?.25/Math.abs(v.x):Infinity,stepZ=sz?.25/Math.abs(v.z):Infinity
 for(let j=0;j<64;j++){
  const shapes=floorGrid.get(x+64*z)
  if(shapes)for(const a of shapes){
   if(a.check===stamp)continue
   a.check=stamp
   const h=o.x-a.X,k=o.z-a.Z
   const u=h*a.vz-k*a.vx,w=k*a.ux-h*a.uz
   const du=v.x*a.vz-v.z*a.vx,dw=v.z*a.ux-v.x*a.uz
   const denom=v.y*a.det-du*a.du-dw*a.dv
   if(Math.abs(denom)<1e-12)continue
   const t=((a.y-o.y)*a.det+u*a.du+w*a.dv)/denom
   if(t<0||t>far)continue
   const p=(u+t*du)/a.det,q=(w+t*dw)/a.det
   if(p>=-1e-8&&q>=-1e-8&&p+q<=1.00000001)return true
  }
  if(Math.min(tx,tz)>far)break
  if(tx<tz){x+=sx;tx+=stepX}else{z+=sz;tz+=stepZ}
 }
 return false
}
function reticleTarget(cycle=false){
 sampleLook206.copy(subCam.quaternion);sampleEye206.copy(subCam.position);sampleZoom206=subCam.zoom/subCam.fov
 diveRay.setFromCamera(centerPoint,subCam)
 diveRay.far=scene.fog?Math.min(3.6,1.85/seaFog.density):6
 const {origin:o,direction:v}=diveRay.ray,hits=[]
 const range=diveRay.far,candidates=new Map()
 const pixels=clamp(innerHeight*.052,innerHeight<520?29:26,56)
 const cone=2*Math.tan(subCam.fov*Math.PI/360)*pixels/(innerHeight*subCam.zoom)
 // Selection sticks briefly at the edge of the cone, but the subject
 // still has to be visible on every pass and a direct hit has priority.
 const cone2=cone*cone
 let target=null
 for(const pool of [life,flora])for(const [shape,m] of Object.entries(pool.parts)){
 if(!m.count||shape==='shade')continue
 const buf=m.instanceMatrix.array
 pickPart.geometry=m.geometry;pickPart.material=m.material
 for(let i=0,j=0;i<m.count;i++,j+=16){
 const a=m.userData.targets[i]
 if(!a)continue
 const x=buf[j+12]-o.x,y=buf[j+13]-o.y,z=buf[j+14]-o.z,t=x*v.x+y*v.y+z*v.z
 const off=Math.max(0,x*x+y*y+z*z-t*t)
 const stick=manualTarget===a?1.4:aimed===a?1.18:1
 if(t>.045&&t<range&&off<cone2*t*t*stick*stick){
 const score=Math.sqrt(off)/t/cone/stick+.036*t
 if(score<(candidates.get(a)?.score??Infinity))candidates.set(a,{a,x,y,z,t,score})
 }
 const r2=buf[j]**2+buf[j+1]**2+buf[j+2]**2+buf[j+4]**2+buf[j+5]**2+buf[j+6]**2+buf[j+8]**2+buf[j+9]**2+buf[j+10]**2
 if(off>r2||t<0&&t*t>r2||t>diveRay.far&&(t-diveRay.far)**2>r2)continue
 pickPart.matrixWorld.fromArray(buf,j)
 hits.length=0;pickPart.raycast(diveRay,hits)
 for(const hit of hits)if(hit.distance<diveRay.far){target=a;diveRay.far=hit.distance}
 }
 }
 if(target&&(bankBetween208(o,v,diveRay.far)||diveRay.intersectObject(scenery.parts.rock,false).length))target=null
 const choices=[]
 if(target)choices.push({a:target})
 const manual=manualTarget&&candidates.get(manualTarget)
 if(manual&&manual.a!==target&&visiblePart(manual,o))choices.push(manual)
 for(const p of [...candidates.values()].sort((a,b)=>a.score-b.score).slice(0,9)){
 if(p===manual)continue
 if(p.a!==target&&visiblePart(p,o))choices.push(p)
 if(choices.length>=6)break
 }
 assistCount=choices.length
 if(cycle&&assistCount)manualTarget=choices[(choices.findIndex(p=>p.a===aimed)+1)%assistCount].a
 let pick=choices.find(p=>p.a===manualTarget)
 if(!pick){
 manualTarget=null
 const prior=choices.find(p=>p.a===aimed)
 pick=!target&&prior&&prior.score<choices[0].score+.16?prior:choices[0]
 }
 // Float the name above the subject instead of across its face. Only the
 // low-frequency picking pass touches the HUD, even on fast displays.
 if(pick){
  const obj=pick.a,who=obj.dna?kind(obj):-1
  const extent=obj.dna?[.3,.28,.084,.26,.61][who]*obj.dna[0]:
    w.plants.includes(obj)?(obj.k?.55:.16):obj.k===14||obj.k===22||obj.k===23?.28:obj.k===18||obj.k===24?.21:.145
  const z=Math.max(.16,pick.t??diveRay.far)
  const height=extent*innerHeight*subCam.zoom/(2*Math.tan(subCam.fov*Math.PI/360)*scaleWorld()*z)
  const top=Math.round(clamp(height+13,32,Math.max(36,Math.min(innerHeight*.292,innerHeight*.5-(innerWidth<761?150:112)))))
  if(Math.abs((parseInt(diveTag.dataset.lift)||0)-top)>5){
   diveTag.style.top='calc(50% - '+top+'px)'
   diveTag.dataset.lift=top
  }
 }
 aimPoint.hidden=!pick||pick.a===target
 if(!aimPoint.hidden){
 const screen=assistPoint.set(o.x+pick.x,o.y+pick.y,o.z+pick.z).project(subCam)
 aimPoint.style.left=(screen.x+1)*50+'%'
 aimPoint.style.top=(1-screen.y)*50+'%'
 }
 rayOwner206=pick?.a
 if(pick){
  if(pick.a===target)diveRay.ray.at(diveRay.far,raySpot206)
  else raySpot206.set(o.x+pick.x,o.y+pick.y,o.z+pick.z)
 }
 return pick?.a||null
}
function activeSubject206(){
 if(following){
  if(liveTarget25(following.a))return following.a
  endFollow();return null
 }
 const current=aimed&&liveTarget25(aimed)
 // Re-pick after a quick turn rather than touching the last highlighted subject.
 if(current&&sampleEye206.distanceToSquared(subCam.position)<.0001&&sampleZoom206===subCam.zoom/subCam.fov&&
    Math.abs(sampleLook206.dot(subCam.quaternion))>.99992&&(paused||performance.now()-lastScan<100))return aimed
 lastScan=performance.now()
 const a=reticleTarget()
 showTarget(a)
 return a
}
function inspectDive(){
 if(!waterView||dlg.open)return
 const a=activeSubject206()
 stopSwim()
 showTarget(a)
 if(!a)return toast('将中央准星对准附近的生物，再按左键观察')
 if(w.pond.includes(a)||w.animals.includes(a))individual(a)
 else if(w.web.patches.includes(a))inspectPatch(a)
 else if(w.plants.includes(a))plantCard(a)
 else return
}
function liveTarget25(a){
 return w.plants.includes(a)||w.animals.includes(a)||w.pond.includes(a)||w.web.patches.includes(a)
}
function beginFollow(a){
 stopSwim()
 following={a,yaw:diveYaw,elevation:0,settling:performance.now()+800,range:clamp(Math.hypot(swim.x-a.x,swim.z-a.z),.32,.72)}
 leaveFish.hidden=false;lastFollow=performance.now();redraw=true;showTarget(a)
}
function endFollow(){
 following=null;leaveFish.hidden=true;lastScan=-Infinity;redraw=true;showTarget(null)
}
leaveFish.onclick=endFollow
function followPose(now){
 const {a,yaw,range}=following
 if(!w.animals.includes(a)&&!w.pond.includes(a)&&!w.web.patches.includes(a)){endFollow();toast('目标已离开观察范围');return}
 const dt=clamp((now-lastFollow)/1000,.001,.08);lastFollow=now
 const p=poses.get(a),visual=contact206.pose(a)||wildlife205.pose(a)
 let x=visual?.x??p?.sx??a.x,z=visual?.z??p?.sz??a.z,y
 if(!a.dna){const pos=visual||patchPose(a,clock);x=pos.x;y=pos.y;z=pos.z}
 else if(a.wild&&a.k===0){
  const body=fishBodies205.get(a)
  if(body){x=body.x;z=body.z}
  y=(body?.y??fishHeight196(a,robotFloor(x,z),clock))+.036*a.dna[0]/scaleWorld()
 }else y=.17
 const scale=scaleWorld(),aquatic=a.dna?a.wild&&a.k!==2:a.k!==24&&aquaticTaxon(a.k)
 // A duck (or a basking turtle) is watched from above the surface. For a
 // diving animal, keep the eye underwater and off the subject's body.
 const surface=aquatic&&(a.dna?a.k===1:a.k===19&&y>.052||a.k===22&&y>-.08)
 // A smoothed drawing can cross a narrow point for a frame. Check the
 // actual position before dropping the animal on an irregular shoreline.
 if(aquatic&&!inWater(x,z)&&inWater(a.x,a.z)){x=a.x;z=a.z}
 if(aquatic&&!inWater(x,z)){endFollow();toast('目标已离开水域');return}
 const depth=aquatic?waterline-robotFloor(x,z):0
 if(aquatic&&!surface){
  if(depth<.139)following.shallow=true
  else if(depth>.215&&now>=(following.keepAbove||0))following.shallow=false
 }
 let submerged=aquatic&&!surface&&!following.shallow
 if(surface&&a.dna)y=.077+.12*a.dna[0]/scale
 if(!aquatic&&a.dna)y=robotFloor(x,z)+(kind(a)===4?.54:.24)/scale
 const centerY=y
 if(!aquatic&&blocked(x,y,z,0))for(const rise of [.095,.15,-.086,-.14]){
  const q=centerY+rise/scale
  if(!blocked(x,q,z,0)){y=q;break}
 }
 const radius=submerged?clamp(range,.46/scale,.75/Math.sqrt(scale)):
   a.dna?Math.max(.52,(kind(a)===4?1.55:1.03)/scale):Math.max(.36,.68/scale)
 const minimum=Math.max(.13,(submerged?(a.dna?.31:.22):a.dna?(kind(a)===4?.78:.47):.29)/scale)
 const blend=1-Math.exp(-dt*8),startD=Math.hypot(x-swim.x,z-swim.z)
 const actual=Math.atan2(x-swim.x,z-swim.z),wrap=d=>Math.atan2(Math.sin(d),Math.cos(d))
 const above=y+following.elevation+(surface?.18:.16)
 const wanted=submerged?y-.032+following.elevation*.53:above
 function eyeAt(u,v){
  const bed=robotFloor(u,v)
  if(!submerged)return Math.max(bed+eyeHeight,aquatic?Math.max(floatEye,above):above)
  return Math.max(bed+.066,Math.min(.024,wanted))
 }
 // Check only the active subject. Try the requested angle before shortening
 // the boom, then seek a clear view on the same side of a bank / trunk.
 function clearShot(u,h,v){
  if(submerged&&h>.028||!clearEye(u,h,v))return false
  return visiblePart({a,x:x-u,y:y-h,z:z-v,t:Math.hypot(x-u,y-h,z-v)},{x:u,y:h,z:v})
 }
 let obscured=!clearShot(swim.x,swim.y,swim.z)
 function tryView(angle,r){
  const u=x-r*Math.sin(angle),v=z-r*Math.cos(angle),h=eyeAt(u,v)
  if(!clearShot(u,h,v))return false
  // Interpolate around, not across, the animal if the ideal angle changes
  // by a large amount. Limit the rise on a steep bank to avoid a camera cut.
  const turn=wrap(angle-actual),orbit=actual+clamp(turn*blend,-.18,.18)
  const d=Math.max(Math.min(startD+.09,minimum),startD+(r-startD)*blend)
  let nx=x-d*Math.sin(orbit),nz=z-d*Math.cos(orbit)
  if(obscured&&startD>minimum+.13){nx=swim.x+(u-swim.x)*blend;nz=swim.z+(v-swim.z)*blend}
  const floor=robotFloor(nx,nz)
  let ny=Math.max(floor+.056,swim.y+(h-swim.y)*blend)
  const step=Math.hypot(nx-swim.x,ny-swim.y,nz-swim.z),cap=Math.min(.16,dt*4.8)
  if(step>cap){
   const f=cap/step
   nx=swim.x+(nx-swim.x)*f;ny=swim.y+(ny-swim.y)*f;nz=swim.z+(nz-swim.z)*f
  }
  if(step>.061&&!clearEye((swim.x+nx)/2,(swim.y+ny)/2,(swim.z+nz)/2))return false
  if(obscured?!clearEye(nx,ny,nz):!clearShot(nx,ny,nz))return false
  swim.set(nx,ny,nz);return true
 }
 // Probe the last clear offset first if a nearby branch keeps blocking
 // the preferred angle. Avoid a complete orbit search every frame.
 let found=tryView(yaw,radius)||tryView(yaw,Math.max(minimum,radius*.71))
 if(found)following.offset=0
 if(!found&&following.offset)found=tryView(yaw+following.offset,radius)||tryView(yaw+following.offset,Math.max(minimum,radius*.71))
 if(!found&&now>=(following.probeAfter||0)){
  for(const delta of [.38,-.38,.79,-.79,1.24,-1.24,1.8,-1.8,2.35,-2.35,Math.PI]){
   if(tryView(yaw+delta,radius)||tryView(yaw+delta,Math.max(minimum,radius*.71))){found=true;following.offset=delta;break}
  }
  if(!found){
   const lift=submerged
   if(lift){submerged=false;obscured=!clearShot(swim.x,swim.y,swim.z)}
   for(let j=0;j<12;j++)if(tryView(yaw+j*Math.PI/6,radius*(lift?1.08:1.6))){
    found=true
    if(lift){following.shallow=true;following.keepAbove=now+360}
    break
   }
  }
  following.probeAfter=found?0:now+90
 }
 if(found)following.blockedSince=0
 else if(!following.blockedSince)following.blockedSince=now
 else if(startD>3&&now-following.blockedSince>750){endFollow();toast('前方有遮挡，跟随结束');return}
 const distance=Math.hypot(x-swim.x,z-swim.z)
 if(distance<.02)return
 const target=Math.atan2(x-swim.x,z-swim.z)
 diveYaw+=wrap(target-diveYaw)*(1-Math.exp(-dt*20))
 divePitch+=(Math.atan2(y-swim.y,distance)-divePitch)*(1-Math.exp(-dt*15))
}
// Shorten the arms along the same view rays near banks and solid objects.
const armProbe=new T.Vector3(),wrist206=new T.Vector3(),tip206=new T.Vector3()
let gait206=0
function fitArms(){
 if(!arms.visible)return
 let scale=1
 const motion=nature205.reduced||precision||following?0:Math.min(1,nature205.pace*1.45)
 gait206+=nature205.delta*motion*(afloat?4.7:9.4)
 const touching=nature205.reaching,gesture=wildlife205.hand()
 for(const {hand,fingers,side} of hands206){
  const reach=side===1?touching:touching*.13
  const swing=Math.sin(gait206)*side*motion
  hand.position.set(side*(.162-reach*.086),-.128+.066*reach+.006*swing,-.105-.069*reach+.012*swing)
  hand.rotation.set(.16*reach-.04*swing,.245*side*reach,-.055*swing)
  // Water sweeps and small puffs of air use separate trajectories.
  if(gesture&&side===1){
   const {wave,lift,wet}=gesture
   hand.position.x+=(wet?.061:.032)*wave-.033*lift
   hand.position.y+=(wet?.039:.079)*lift
   hand.position.z-=.071*lift
   hand.rotation.z+=(wet?.53:.26)*wave
   hand.rotation.x+=(wet?-.14:.23)*lift
   hand.rotation.y+=.055*lift-.12*wave
  }
  const pinch=.017-.009*reach+(gesture&&side===1?.008*gesture.lift:0)
  fingers[0].position.x=-pinch;fingers[1].position.x=pinch
  if(side===1)care208.update(hand,fingers)
  // Check the actual wrist and finger path, including a reach and walking
  // motion. Retract immediately on impact and ease back out after clearance.
  wrist206.copy(hand.position).applyQuaternion(subCam.quaternion)
  tip206.set(0,.005,-.166).applyQuaternion(hand.quaternion).add(hand.position).applyQuaternion(subCam.quaternion)
  for(let i=1;i<=9;i++){
   const u=i/9
   if(i<5)armProbe.copy(wrist206).multiplyScalar(i*.2)
   else armProbe.copy(wrist206).lerp(tip206,(i-5)*.25)
   armProbe.add(swim)
   const {x,y,z}=armProbe,pad=.057*Math.min(1,u*1.7)
   if(y<robotFloor(x,z)+pad||blocked(x,y,z,pad)){
    scale=Math.min(scale,Math.max(.10,u-.22));break
   }
  }
 }
 scale=care208.limit(scale,hands206[1].hand,hands206[1].fingers)
 const previous=arms.scale.x
 if(previous<scale)scale=previous+(scale-previous)*(1-Math.exp(-nature205.delta*15))
 // The fingers move independently at the end of the reach. Verify their
 // actual endpoints after shortening, including partially retracted poses.
 for(const {hand,fingers} of hands206){
  for(const f of fingers){
   tip206.copy(f.position);tip206.z-=.0225
   tip206.applyQuaternion(hand.quaternion).add(hand.position)
   tip206.applyQuaternion(subCam.quaternion)
   for(let j=0;j<10;j++){
    armProbe.copy(tip206).multiplyScalar(scale).add(swim).add(wrist206.copy(arms.position).applyQuaternion(subCam.quaternion))
    const {x,y,z}=armProbe
    if(y>robotFloor(x,z)+.011*scale&&!blocked(x,y,z,.014*scale))break
    scale*=.79
   }
  }
 }
 arms.scale.setScalar(scale)
 care208.finish(scale)
}
function renderDive(t){

 const now=performance.now()
 if(following&&!dlg.open){
 followPose(now);afloat=inWater(swim.x,swim.z);dived=afloat&&swim.y<waterline
 }
 if(!clearEye(swim.x,swim.y,swim.z)){
 if(!clearOrbit206()&&!findLanding(swim.x,swim.z)){exitDive();return}
 afloat=inWater(swim.x,swim.z);dived=afloat&&swim.y<waterline;jumping=false
 }
 const depth=hasLake()?Math.max(0,waterline-swim.y):0
 const under=depth>0&&inWater(swim.x,swim.z)
 const state='观察机器人 · '+(under?'潜水 '+depth.toFixed(2)+' m':jumping?'跳跃':afloat?'水面漂浮':'陆地')
 if(botState.textContent!==state)botState.textContent=state
 robotMix()
 arms.position.y=nature205.reduced?0:.002*Math.sin(t*3)
 arms.rotation.z=0
 waves.visible=motes.visible=under
 scene.fog=under?seaFog:null;scene.background=under?seaColor:null
 lake.visible=hasLake()&&!under
 subCam.aspect=innerWidth/innerHeight;subCam.updateProjectionMatrix()
 subCam.position.copy(swim)
 subCam.lookAt(swim.x+Math.sin(diveYaw),swim.y+Math.tan(divePitch),swim.z+Math.cos(diveYaw))
 fitArms()
 if(under)nature205.dive(depth)
 renderer.render(scene,subCam)
 if(!following&&!scenic&&!dlg.open&&(now-lastScan>=80||paused&&lastScan===-Infinity)){lastScan=now;showTarget(reticleTarget())}
 if(rise205.textContent!==(afloat?'上浮':'跳跃'))rise205.textContent=afloat?'上浮':'跳跃'
 updateFinder204(following?.a||aimed,now)

 lake.visible=hasLake()
}
function shoreline(row){
 let verts=[]
 const append=p=>verts.push(...p)
 for(let i=0;i<row.length;i++){
 const a=row[i],b=row[(i+1)%row.length]
 if(a[1]>=.08&&b[1]>=.08)continue
 const top=p=>[p[0],.08,p[2]]
 let l=a,r=b
 if(a[1]>.08||b[1]>.08){
 const h=(.08-a[1])/(b[1]-a[1]),cut=[a[0]+(b[0]-a[0])*h,.08,a[2]+(b[2]-a[2])*h]
 if(a[1]>.08)l=cut;else r=cut
 }
 ;[l,r,top(r),l,top(r),top(l)].forEach(append)
 }
 bankWall.geometry.dispose();bankWall.geometry=new T.BufferGeometry()
 bankWall.geometry.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 bankWall.visible=hasLake()
}

const bankWall=new T.Mesh(new T.BufferGeometry(),new T.MeshBasicMaterial({color:0x3fc8cf,transparent:true,opacity:.39,depthWrite:false,side:T.DoubleSide}))
scene.add(bankWall)
document.getElementById('waterView').onclick=()=>{
 if(waterView||pendingDive)return exitDive()
 select(0);pendingDive=true;diveLabel()
}
for(const id of ['swimAhead','swimBack']){
 const b=document.getElementById(id)
 b.onpointerdown=e=>{if(e.button)return;b.setPointerCapture(e.pointerId);swimKeys.add(id)}
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>swimKeys.delete(id)
 b.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();swimKeys.add(id)}}
 b.onkeyup=()=>swimKeys.delete(id)
 b.onblur=()=>swimKeys.delete(id)
}
const rise205=document.getElementById('rise205'),action205=document.getElementById('act205')
rise205.onpointerdown=e=>{
 if(e.button)return
 rise205.setPointerCapture(e.pointerId)
 swimKey({preventDefault(){e.preventDefault()},code:'Space'})
}
rise205.onpointerup=rise205.onpointercancel=rise205.onlostpointercapture=()=>swimKeys.delete('Space')
action205.onclick=()=>wildlife205.action()
for(const event of ['volumechange','play','pause'])document.getElementById('track').addEventListener(event,()=>{if(subAudio)robotMix(true)})
