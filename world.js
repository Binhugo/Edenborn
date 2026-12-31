const T=THREE,scene=new T.Scene(),cam=new T.OrthographicCamera(-6,6,6,-6,.1,80)
const renderer=new T.WebGLRenderer({alpha:true,antialias:true,canvas:document.querySelector('#view')})
let redraw=true,quality='auto',autoScale=1
// Only visual detail and the amount of new time admitted per frame change.
// The ecology, its fixed steps and the recording interval are independent.
const adaptive25={phone:matchMedia('(pointer:coarse)').matches,detail:0,cap:8,late:0,cost:0,over:0,good:0,fps:0}
try{quality=localStorage.getItem('habitat.quality')||'auto'}catch{}
function setQuality(value){
 quality=value
 try{localStorage.setItem('habitat.quality',value)}catch{}
 autoScale=1;adaptive25.detail=0;adaptive25.cap=8;adaptive25.good=adaptive25.over=adaptive25.late=adaptive25.cost=0;fit()
}
function pixelScale(){
 const maxPixels=quality==='fast'?960000:quality==='high'?8000000:adaptive25.phone?1450000:2400000
 const cap=quality==='fast'?1:quality==='high'?2:1.5
 return Math.max(.5,Math.min(cap,devicePixelRatio,Math.sqrt(maxPixels/(innerWidth*innerHeight)))*autoScale)
}
renderer.shadowMap.enabled=true
renderer.shadowMap.autoUpdate=false
renderer.shadowMap.type=T.PCFSoftShadowMap
let scenic=false
let az=0,el=.49,zoom=1,diam,baseDiameter202,panX=0,panZ=0,waterView=false
const hemi=new T.HemisphereLight(0xfff9ed,0xa9c5cc,1.85),sun=new T.DirectionalLight(0xffe1ac,2.05)
sun.position.set(-6,9,4);scene.add(hemi,sun)
sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:1,far:28})
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.mapSize.set(1024,1024)
sun.shadow.normalBias=.027
sun.shadow.bias=-.00035
function fit(){
 const shell=document.querySelector('#glass')
 shell.style.width=''
 // Keep the unexpanded diameter as the reference for maximum close-up size.
 const hidden=shell.clientWidth===0
 if(hidden)shell.style.display='block'
 baseDiameter202=shell.clientWidth||Math.min(innerWidth,innerHeight)
 shell.style.width=baseDiameter202*(1+Math.min(.24,.065*(w?.growth||0)+(w?.lab?.known?.includes("size")?.08:0)))+'px'
 diam=shell.clientWidth||baseDiameter202
 if(hidden)shell.style.removeProperty('display')
 if(w)zoom=Math.min(zoom,maxZoom202())
 renderer.shadowMap.enabled=quality!=='fast'
 renderer.shadowMap.needsUpdate=true
 renderer.setDrawingBufferSize(innerWidth,innerHeight,pixelScale())
 camera()
}
function maxZoom202(){
 return 6*moduleScale(w)*(has('size')?1.25:1)*baseDiameter202/diam
}
function camera(){
 if(document.body.classList.contains("harvest207"))harvest207.invalidate()
 redraw=true
 cam.right=innerWidth*5.1/diam/zoom;cam.left=-cam.right
 cam.top=innerHeight*5.1/diam/zoom;cam.bottom=-cam.top
 cam.position.set(20*Math.sin(az)*Math.cos(el),20*Math.sin(el),20*Math.cos(az)*Math.cos(el))
 cam.position.x+=panX;cam.position.z+=panZ;cam.lookAt(panX,0,panZ);cam.updateProjectionMatrix();cam.updateMatrixWorld()
 const origin=new T.Vector3().project(cam)
 document.querySelector('#glass').style.transform='translate(-50%,-50%) translate('+origin.x*innerWidth/2+'px,'+(-origin.y*innerHeight/2)+'px) scale('+zoom+')'
}
onresize=fit;fit()
const mat=new T.MeshStandardMaterial({flatShading:true,roughness:1})
const forms={rock:new T.DodecahedronGeometry(1),cube:new T.BoxGeometry(),pine:new T.ConeGeometry(1,1,7),log:new T.CylinderGeometry(1,1,1,7),gem:new T.IcosahedronGeometry(1),shade:new T.CircleGeometry(1,10)}
const dummy=new T.Object3D(),color=new T.Color()
// Rotate each complete land model about its contact point, using the same triangle
// index as the robot. Sampling across the footprint softens triangle boundaries.
const paw202=new T.Vector3(),contact202=new T.Vector3(),normal202=new T.Vector3(),up202=new T.Vector3(0,1,0),tilt202=new T.Quaternion()
// Feet on idle animals use the same triangle until position or terrain changes.
let inclined202=false,walker206=null
const footing206=new WeakMap()
function support202(x,y,z,r,a=null){
 contact202.set(x,y,z)
 inclined202=true;walker206=null
 if(a){
  let p=footing206.get(a)
  if(!p){p={rotation:new T.Quaternion(),floor:[],x:NaN};footing206.set(a,p)}
  walker206=p;p.index=0;p.tailLift=p.rise=0
  if(p.x===x&&p.z===z&&p.r===r&&p.ground===ground){
   tilt202.copy(p.rotation)
   return
  }
  p.x=x;p.z=z;p.r=r;p.ground=ground
 }
 // Contact projection just sampled the same four triangles. Reuse only
 // when the last candidate really is this animal's final stance.
 const sample=a&&contact206.pose(a)
 const hit=sample&&sample.fx===x&&sample.fz===z&&sample.fd===r
 const left=hit?sample.left:robotFloor(x-r,z),right=hit?sample.right:robotFloor(x+r,z)
 const back=hit?sample.back:robotFloor(x,z-r),front=hit?sample.front:robotFloor(x,z+r)
 const dx=left-right,dz=back-front
 if(walker206)walker206.rough=Math.max(Math.abs(dx),Math.abs(dz),Math.abs(left+right-2*y)*3,Math.abs(front+back-2*y)*3)>r*.26
 normal202.set(dx,Math.max(2*r,Math.hypot(dx,dz)*.72),dz).normalize()
 tilt202.setFromUnitVectors(up202,normal202)
 if(walker206)walker206.rotation.copy(tilt202)
}
function sole206(x,z){
 const p=walker206
 if(!p)return robotFloor(x,z)
 const i=p.index
 p.index+=3
 const f=p.floor
 if(f[i]===x&&f[i+1]===z&&p.form===ground)return f[i+2]
 if(p.form!==ground){p.form=ground;f.length=0}
 f[i]=x;f[i+1]=z
 return f[i+2]=robotFloor(x,z)
}
// Model colours repeat on hundreds of ears, paws and leaves. Reuse their
// linear colour values, including the same colour-management conversion.
const swatches206=new Map()
function swatch206(c){
 if(typeof c!=='number')return color.set(c)
 let value=swatches206.get(c)
 if(!value){
  value=new T.Color(c)
  if(swatches206.size<384)swatches206.set(c,value)
 }
 return value
}
function batch(moving=false){
 // Instance transforms do not need Object3D's two-way conversion between
 // Euler angles and quaternions, which is expensive on every paw and leaf.
 const position=new T.Vector3(),rotation=new T.Quaternion(),size=new T.Vector3()
 const matrix=new T.Matrix4(),angles=new T.Euler()
 let priorYaw=0,sine=0,cosine=1
 let parts={},owner=null
 for(let k in forms){
 const capacity=moving&&k==='rock'?6200:3500
 let m=new T.InstancedMesh(forms[k],k==='shade'?new T.MeshBasicMaterial({transparent:true,opacity:.22,depthWrite:false}):mat,capacity)
 m.userData.targets=[];m.count=0;m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.castShadow=!moving&&k!=='shade'&&k!=='rock';scene.add(m);parts[k]=m
 }
 return {parts,target(a){owner=a},clear(){owner=null;for(let m of Object.values(parts)){m.count=0}},
 draw(k,c,x,y,z,u,v=u,h=u,rx=0,ry=0,rz=0,paw=false){
 const m=parts[k]
 if(m.count>=m.instanceMatrix.count)return
 position.set(x,y,z);size.set(u,v,h)
 if(rx===0&&rz===0){
  if(ry!==priorYaw){priorYaw=ry;sine=Math.sin(ry*.5);cosine=Math.cos(ry*.5)}
  rotation.set(0,sine,0,cosine)
 }else rotation.setFromEuler(angles.set(rx,ry,rz,'YXZ'))
 if(moving&&inclined202){
  position.sub(contact202).applyQuaternion(tilt202).add(contact202)
  rotation.premultiply(tilt202)
  // On a convex ridge lift connected parts together with the belly.
  const rise=walker206?.rise||0
  if(!paw&&rise)position.y+=rise
  if(paw){
   // Small feet can straddle different triangles, even when the torso is aligned.
   paw202.set(0,-v*.5,0).applyQuaternion(rotation).add(position)
   const drop=clamp(sole206(paw202.x,paw202.z)-paw202.y,-v*1.3,v*.95)
   if(drop<-v*.25||rise>0){
    // Extend a downhill leg about its ankle rather than detaching the hip.
    const more=Math.min(v*.81,Math.max(0,-drop-v*.25))+rise
    position.addScaledVector(paw202.sub(position),-more/v)
    size.y+=more
   }
   position.y+=drop
  }else if(walker206&&k==='cube'&&owner?.dna&&!owner.wild&&owner.k===1&&Math.abs(u*.11-.15*walker206.r)<1e-6){
   // A long tail can cross a separate ridge even on a level stance.
   // Raise its tip together with the base so the two pieces stay connected.
   let lift=walker206.tailLift
   for(let i=0;i<8;i++){
    paw202.set(i&1?u*.5:-u*.5,i&4?v*.5:-v*.5,i&2?h*.5:-h*.5).applyQuaternion(rotation).add(position)
    lift=Math.max(lift,sole206(paw202.x,paw202.z)-paw202.y)
   }
   walker206.tailLift=Math.min(lift,u*1.32)
   position.y+=walker206.tailLift
  }else if(walker206&&k==='cube'&&owner?.dna&&(!owner.wild&&u>(walker206.rough?.20:.24)*walker206.r/.11||
    owner.wild&&owner.k===2&&walker206.rough&&u>.27*walker206.r/.18)){
   // On a sharp fold, the floor under one corner of the muzzle or belly
   // can sit above the average plane. Leave the feet on their own triangles.
   let lift=0
   for(let i=0;i<4;i++){
    paw202.set(i&1?u*.5:-u*.5,-v*.5,i&2?h*.5:-h*.5).applyQuaternion(rotation).add(position)
    lift=Math.max(lift,sole206(paw202.x,paw202.z)-paw202.y)
   }
   const belly=owner.wild||u>=.24*walker206.r/.11
   const correction=Math.min(lift,u*(belly?.38:.21))
   if(belly)walker206.rise=correction
   position.y+=correction
  }
 }
 const roots=m.geometry.attributes.anchor205
 if(roots){
  const p=nature205.root
  roots.setXYZW(m.count,p.x,p.y,p.z,p.w)
 }
 matrix.compose(position,rotation,size)
 m.userData.targets[m.count]=owner;m.setColorAt(m.count,swatch206(c));m.setMatrixAt(m.count++,matrix)
 },finish(){
 for(const m of Object.values(parts)){
 m.userData.targets.length=m.count
 if(!m.count)continue
 for(const buffer of [m.instanceMatrix,m.instanceColor,m.geometry.attributes.anchor205]){
 if(!buffer)continue
 buffer.clearUpdateRanges()
 buffer.addUpdateRange(0,m.count*buffer.itemSize)
 buffer.needsUpdate=true
 }
 }
 }}
}
const scenery=batch(),flora=batch(),life=batch(true)
let rimUntil20=0
let ground,seed,plantRevision=0
function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
let shownSeason=-1
let shownSurface
function surfaceKey(){return [w.ctrl.scene,hasLake(),w.env.temp<1].join('/')}
function biomeColor(){
 return climates[w.ctrl.scene]?.[6]??(w.ctrl.scene===-1?0xbb956c:0xb2ab74)
}
// Reuse one bathymetry texture across edits and globe changes.
const depthPixels=new Uint8Array(64*64*4)
const depthMap=new T.DataTexture(depthPixels,64,64)
depthMap.magFilter=depthMap.minFilter=T.LinearFilter
function shadeWater(){
 for(let y=0,n=0;y<64;y++)for(let x=0;x<64;x++){
 const d=clamp((.08-height((x-31.5)*8.94/64,(y-31.5)*8.94/64))*1.3,0,1)
 depthPixels[n++]=245-185*d
 depthPixels[n++]=255-110*d
 depthPixels[n++]=246-37*d
 depthPixels[n++]=255
 }
 depthMap.needsUpdate=true
}
// Only recolour unpainted expansion faces. No geometry rebuild on planting.
const rimCover=new Float32Array(1681)
let rimFaces=[]
let coverStamp196=''
const drySoil196=new T.Color(0xc5a169),frost196=new T.Color(0xcddcca)
function refreshRim(){
 if(!rimFaces.length||!ground)return
 const stamp=[w.plants.length,Math.floor(w.day*2),season(),w.ctrl.scene].join('/')
 if(coverStamp196===stamp)return
 coverStamp196=stamp
 rimCover.fill(0)
 const scale=scaleWorld()
 for(const p of w.plants){
  if(isAquatic(p)||p.b<=0)continue
  const radius=.25+(p.k?.64:.48)/Math.sqrt(scale)

  const u=20+p.x*4,v=20+p.z*4,r=4*radius
  const density=Math.min(1,p.b/(p.k?1.5:.68))*(p.k?.85:1.3)
  for(let j=Math.max(0,Math.ceil(v-r));j<=Math.min(40,v+r);j++)
   for(let i=Math.max(0,Math.ceil(u-r));i<=Math.min(40,u+r);i++){
    const weight=1-((i-u)**2+(j-v)**2)/(r*r)
    if(weight>0)rimCover[i+j*41]+=weight*density
   }
 }
 const attr=ground.geometry.attributes.color
 const cold=season()===3?clamp((8-w.env.temp)/18,0,.52):0
 const dry=clamp((35-w.env.ground)/34,0,1)
 const autumn=season()===2&&w.ctrl.scene!==4?.21:0
 let changed=false
 for(const f of rimFaces){
  const fraction=Math.round(32*Math.min(1,rimCover[f.cell]))/32
  const tint=Math.round(20*(dry*(f.bank?.13:.48)+autumn))
  const frost=Math.round(20*cold)
  if(fraction===f.last&&tint===f.tint&&frost===f.frost)continue
  f.tint=tint;f.frost=frost
  f.last=fraction;changed=true
  color.copy(f.soil).lerp(f.grass,fraction).lerp(drySoil196,tint/20).lerp(frost196,frost/20).multiplyScalar(w.env.ground>64?.91:1)
  for(let i=0;i<3;i++)attr.setXYZ(f.start+i,color.r,color.g,color.b)
 }
 if(changed)attr.needsUpdate=true
}
function landscape(){
 rimFaces=[];coverStamp196=''
 shownSurface=surfaceKey();lake.visible=hasLake();if(lake.visible)shadeWater()
 redraw=true;renderer.shadowMap.needsUpdate=true;poses=new WeakMap()
 shownSeason=season()
 seed=Math.floor((1+w.seed)*10000)||134
 if(ground){scene.remove(ground);ground.geometry.dispose();ground.material.dispose()}
 scenery.clear()
 const d=scenery.draw,verts=[],colors=[]
 function tri(a,b,c,col,h){
 const level=.92+rnd()*.15
 verts.push(...a,...b,...c);color.set(col).multiplyScalar(level)
 for(let i=0;i<3;i++)colors.push(color.r,color.g,color.b)
 return level
 }
 let last
 for(let j=0;j<=24;j++){
 let row=[]
 for(let i=0;i<88;i++){
 let t=(i+(j%2)*.5)*Math.PI/44,r=j*.187
 let x=r*Math.sin(t),z=r*Math.cos(t)
 row.push([x,height(x,z),z])
 }
 if(last)for(let i=0;i<88;i++){
 let n=(i+1)%88
 for(let a of [[last[i],row[i],row[n]],[last[i],row[n],last[n]]]){
 let y=a.reduce((s,b)=>s+b[1],0)/3
 const x=(a[0][0]+a[1][0]+a[2][0])/3,z=(a[0][2]+a[1][2]+a[2][2])/3
 const painted=w.garden.paint[gridIndex(x,z)]
 const tone=painted!=null?media[painted][1]:w.landCore&&x*x+z*z>19.2*w.landCore**2?0xc3a46c:w.ctrl.scene<0?media[w.garden.layers[0]][1]:biomeColor()
 const level=tri(...a,y>1.46&&w.env.temp<1?0xe8eee3:y<.08&&painted==null&&hasLake()?(y<-.23?0x438d94:0x86b9a2):y<.15&&painted==null?0xceaa79:tone,y)
 if(painted==null&&y>=.15&&!(y>1.46&&w.env.temp<1)){
  const grass=new T.Color(w.ctrl.scene<0?0x74a852:biomeColor()).lerp(new T.Color(0x69ae50),.22).multiplyScalar(level)
  rimFaces.push({cell:gridIndex(x,z),bank:y<.34&&hasLake(),start:verts.length/3-3,soil:color.clone().lerp(drySoil196,w.ctrl.scene<0?.08:.42),grass})
 }
 }
 }
 last=row
 }
 const bedVertices=verts.length/3
 shoreline(last)
 for(let [y,r,c] of [[-.44,4.46,0x996344],[-.61,4.44,0xe2a364],[-1.18,4.12,0x86513e],[-1.35,4,0xbc7950],[-1.91,3.49,0x724739],[-2.45,2.58,0x543639],[-2.75,1.36,0x44333b],[-2.82,0,0x392d36]]){
 if(y>=-1.35)c=media[w.garden.layers[[ -.44,-.61,-1.18,-1.35].indexOf(y)]][1]
 let row=last.map((p,i)=>[r*Math.sin(i*Math.PI/44),r===0?y:Math.min(last[i][1]-.035,y+.085*Math.sin(i*.65)),r*Math.cos(i*Math.PI/44)])
 for(let i=0;i<88;i++){let n=(i+1)%88;tri(last[i],row[i],row[n],c);tri(last[i],row[n],last[n],c)}
 last=row
 }
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals()
 ground=new T.Mesh(geo,new T.MeshStandardMaterial({flatShading:true,vertexColors:true,side:T.DoubleSide}));scene.add(ground)
 // Place decorative stones around the vegetation already rooted in this
 // landscape. The RNG sequence and all logical plant locations stay intact.
 const roots=new Map(),rockScale=1/Math.sqrt(scaleWorld())
 for(const p of w.plants)addToGrid(roots,p.x-.31,p.z-.31,p.x+.31,p.z+.31,p)
 for(let i=0;i<330;i++){
 let x=rnd()*9-4.5,z=rnd()*9-4.5,y=robotFloor(x,z),s=.05+rnd()*.19
 if(x*x+z*z>19.6)continue
 if(hasLake()&&y<.05)continue
 s*=rockScale
 if(roots.get(cellAt(x,z))?.some(p=>(x-p.x)**2+(z-p.z)**2<(s+.052)**2))continue
 if(i%5===0||y<.17)d('rock',i%2?0x849193:0xbdbaa4,x,y,z,s,s*.85,s*.9,0,i)
 }
 for(const f of w.garden.falls)for(let j=0;j<4;j++)d('rock',j%2?0x686b63:0x939087,f.x+.12*Math.sin(j*4),.21+j*.21,f.z-.13,.38-j*.033,.29,.28,0,j)
 nature205.bed(ground,bedVertices)
 ground.receiveShadow=true
 scenery.finish();refreshRim()
}
const lake=new T.Mesh(new T.CircleGeometry(4.47,88).rotateX(-Math.PI/2).translate(0,.08,0),new T.MeshStandardMaterial({map:depthMap,color:0x35cbda,roughness:.3,transparent:true,opacity:.42,depthWrite:false}));scene.add(lake)
let distantGrass201=false,shadowTime201=-Infinity
function grassLOD201(){
 if(waterView||quality==='high'||w.plants.length<(adaptive25.detail?210:300))return false
 const projected=diam*zoom/(10.2*scaleWorld())
 return projected<(distantGrass201?64:55)+adaptive25.detail*(adaptive25.phone?16:10)
}
function plants(periodic=false){
 distantGrass201=grassLOD201()
 refreshRim()
 redraw=true
 const now=performance.now()
 if(!periodic||!adaptive25.detail&&w.plants.length<300||quality==='high'||now-shadowTime201>1200+adaptive25.detail*340){
  renderer.shadowMap.needsUpdate=true;shadowTime201=now
 }
 flora.clear()
 const d=flora.draw
 for(let p of w.plants){
 flora.target(p)
 let {x,z,b,id}=p,y=robotFloor(x,z),s=(.76+.36*Math.sin(id*7))/scaleWorld()*(p.k?.58+b*.16:.18+b*.82)
 nature205.anchor(p,y)
 const genome=botany(p)
 if(p.gen>1)s*=.53+.47*Math.sqrt(clamp((p.age09||0)/(p.k?5:1.6),0,1))
 s*=Math.sqrt(genome[0])*(p.k?clamp(.4+b*.55,.48,1.15):1)
 if(isAquatic(p)&&hasLake()){
 const deep=.08-y
 if(deep>0)for(let j=-1;j<=1;j++)d('rock',j?0x388755:0x5cbb74,x+j*.06,y+.42*deep,z,.046,deep*.56,.025,0,id,j*.15)
 y=.086
 }
 if(distantGrass201&&!p.k&&!p.flora&&s<1.2){
  d('pine',p.risk>.56?0xb7a44b:season()===2&&w.ctrl.scene!==4?0xbcb54a:id%2?0x519f37:0x81bd28,x,y+.09*s,z,.091*s,.27*s,.072*s,0,id)
 }else plantShape(d,p,x,y,z,s,id,genome)
 }
 flora.finish();plantRevision++
}
// Rendering samples the two most recent simulation states without touching saved positions.
let poses=new WeakMap(),blend=1,lastNight=''
const sky=document.querySelector('#sky')
function snapshotMotion(){
 for(const group of [w.animals,w.pond])for(const a of group){
 let p=poses.get(a)
 if(!p){p={};poses.set(a,p)}
 p.x=a.x;p.z=a.z;p.dir=a.dir
 }
}
let cloth=0,clothWorld=null,clothTime=0
function drawGear(d,t,phase){
 const target=shadePercent()/80,now=performance.now()
 if(clothWorld!==w){clothWorld=w;cloth=0;clothTime=now}
 const speed=Math.min(.06,(now-clothTime)/1000)*1.05
 clothTime=now
 cloth+=clamp(target-cloth,-speed,speed)
 if(Math.abs(target-cloth)>.001)redraw=true
 if(cloth>.001){
 // Pleated fabric slides along two rails over the rear half of the dome.
 const end=-1.85+cloth*3.05,span=end+1.85
 for(const sign of [-1,1]){
 d('cube',0x466761,sign*2.74,3,-.325,.045,.05,3.1)
 d('log',0x345550,sign*2.74,2.27,-1.85,.04,1.5,.04)
 d('gem',0xe5b655,sign*2.74,3,end,.095)
 }
 for(let j=0;j<16;j++){
 const f=(j+.5)/16,z=-1.85+span*f,fold=(1-cloth)*.06+.015
 d('cube',j%2?0x317975:0x23565a,0,3.02-.13*Math.sin(f*Math.PI),z,5.4,.022,Math.hypot(span/16,fold)+.006,(j%2?1:-1)*Math.atan2(fold,span/16))
 }
 for(const z of [-1.85,end])d('log',0xd0ac65,0,3.03,z,.065,5.55,.065,0,0,Math.PI/2)
 }
 if(w.ctrl.lightOn){
 const on=sunlight(phase)>0
 d('cube',0x375c55,0,3.35,-1.1,2.6,.115,.26)
 for(let i=-3;i<=3;i++)d('cube',on?0xffeb9c:0x91a8aa,i*.342,3.275,-1.1,.29,.065,.23)
 if(on)for(let i=-3;i<=3;i++){
 const a=(t*.65+(i+3)*.27)%1
 d('gem',0xffe493,i*.38,3.2-a*.45,-1.1,.014,.04,.014)
 }
 }
 if(w.ctrl.mistOn&&supportPower()>0&&hasLake()){
 for(const sign of [-1,1]){
 const x=sign*3.73
 d('log',0x487678,x,1.25,0,.045,1.65,.045)
 d('cube',0xc5d9c9,x-sign*.09,2.1,0,.26,.12,.13)
 if(humidity()<w.ctrl.rh)for(let j=0;j<12;j++){
 const a=(t*1.4+j*.173)%1
 d('gem',0xadf4ff,x-sign*(.2+a*.8),2.1-a*a*(.65+j%3*.2),Math.sin(j*2)*a*.38,.025,.038,.025)
 }
 }
 }
}
function fishHeight196(a,bed,t,low=clamp((68-wetOxygen())/32,0,1)){
 const depth=a.action==='底栖觅食'?bed+.045:-.18-.065*Math.sin(t*.45+a.id)
 return Math.max(bed+.012,Math.min(-.014,depth*(1-low)-.014*low))
}
// A fish may be centered over valid water and still intersect a sloping
// bed with its nose or tail. Support the whole moving silhouette. Corrections
// are local to the mesh and never affect predation, oxygen or patch membership.
const fishBodies205=new WeakMap()
// Sample the twelve real vertices of the moving tail. A narrow ridge
// can sit inside the broad envelope on a heavily expanded shoreline.
const tailVertices207=(()=>{
 const attr=forms.gem.attributes.position,out=[]
 for(let i=0;i<attr.count;i++){
  const x=attr.getX(i),y=attr.getY(i),z=attr.getZ(i)
  if(!out.some(v=>v.x===x&&v.y===y&&v.z===z))out.push({x,y,z})
 }
 return out
})()
function tailOffset207(a,t,reaction,bank){
 const fleeing=a.action==='紧急避险'&&!nature205.reduced
 const startle=fleeing?1:reaction?.dodge||0,beat=(reaction?.signal||0)*Math.sin(12*nature205.elapsed+a.id)
 return .042*clamp(Math.sin(t*(a.action==='悬停'?3:fleeing?14:9)+a.id+startle*7)*(.75+.25*startle)+.31*bank+.53*beat,-1,1)
}
function positionKoi205(a,x,z,r,s,t,low,reaction){
 let p=fishBodies205.get(a)
 if(!p){p={};fishBodies205.set(a,p)}
 const sine=Math.sin(r),cos=Math.cos(r),tail=a.dna[7],now=nature205.elapsed
 p.tail=tailOffset207(a,t,reaction,posture205.get(a)?.bank||0)
 const lift=.035+.008*Math.sin(t*3+a.id)
 const top=.08-.104*s,desired=fishHeight196(a,robotFloor(x,z),t,low)
 const reuse=p.groundId===ground.id&&now-p.last<.33&&Math.abs(p.rx-x)+Math.abs(p.rz-z)<.12
 let u=x,v=z
 if(reuse){
  const inertia=Math.exp(-12*(now-p.last))
  u+=(p.x-p.rx)*inertia;v+=(p.z-p.rz)*inertia
  if(!sameSide(a,{x:u})||!inWater(u,v)){u=x;v=z}
 }
 let required=-Infinity,highX=u,highZ=v
 function check(side,along,pad){
  const X=u+s*(side*cos+along*sine),Z=v+s*(along*cos-side*sine)
  const h=robotFloor(X,Z)+pad*s+.004
  if(h>required){required=h;highX=X;highZ=Z}
 }
 function measure(){
  required=-Infinity
  // Farthest points include the entire sweep of the tail, not just this frame.
  check(0,0,.033);check(0,.157,.013)
  for(const side of [-1,1]){
   check(.085*side,0,.024);check(.064*side,.108,.018)
   check(.067*side,-.104,.024)
   check((.044+.094*tail)*side,-.144,.011)
   check((.043+.082*tail)*side,-.144-.046*tail,.014)
   check((.043+.054*tail)*side,-.144-.067*tail,.009)
   check(.05*side,-.144-.076*tail,.008)
  }
  if(desired<required+.11*s){
   for(const v of tailVertices207)check(p.tail+v.x*.094*tail,-.144+v.z*.076*tail,-lift-v.y*.034)
  }
 }
 measure()
 for(let tries=0;required>top&&tries<5;tries++){
  // Slide downslope just enough to fit between the bottom and the surface.
  const e=.028*s
  let dx=robotFloor(highX-e,highZ)-robotFloor(highX+e,highZ)
  const dz=robotFloor(highX,highZ-e)-robotFloor(highX,highZ+e)
  if(w.evo.divider&&Math.abs(u)<.15*s&&u*dx<0)dx=0
  const slope=Math.hypot(dx,dz)
  if(slope<1e-6)break
  const step=clamp(2*e*(required-top+.004*s)/slope,.012*s,.15*s)/slope
  const X=u+dx*step,Z=v+dz*step
  if(!sameSide(a,{x:X})||!inWater(X,Z)||Math.hypot(X-x,Z-z)>.43*s)break
  u=X;v=Z;measure()
 }
 let y=Math.max(required,Math.min(top,desired))
 if(reuse&&p.y>y)y=Math.max(y,Math.min(top,p.y+(y-p.y)*(1-Math.exp(-14*(now-p.last)))))
 p.x=u;p.z=v;p.y=y;p.rx=x;p.rz=z;p.groundId=ground.id;p.last=now
 return p
}
let lastDraw206=0
function render(t){
 lastDraw206=t
 redraw=false
 if(shownSurface!==surfaceKey())landscape()
 if(shownSeason!==season()||grassLOD201()!==distantGrass201){shownSeason=season();plants()}
 const phase=Math.max(0,w.day-(1-blend)*.025)
 let light=sunlight(phase)
 const horizon=Math.abs(phase%1-.5)-lightHours()/48
 const warmth=clamp(1-Math.abs(horizon+.022)*12,0,1)
 const glow=warmth*warmth*(3-2*warmth)
 light=Math.min(1,light+.12*glow)
 hemi.intensity=1.18+.87*light;sun.intensity=.56+1.61*light;sun.color.set(0xc6d6ff).lerp(color.set(0xffe1ac),clamp(light*2.5,0,1)).lerp(color.set(0xffaf78),.68*glow)
 const night=(.52*(1-light)**2).toFixed(2)
 if(night!==lastNight){sky.style.setProperty('--night',night);lastNight=night}
 nature205.tick(t,light)
 lifeFX211.capture();life.clear();let d=life.draw
 if(!scenic&&!waterView&&performance.now()<rimUntil20){
  const radius=4.38*(w.lastArea20||.8)
  for(let i=0;i<84;i++){
   const a=i*2*Math.PI/84,x=radius*Math.sin(a),z=radius*Math.cos(a)
   d('cube',0xffdc68,x,Math.max(.1,robotFloor(x,z)+.04),z,radius*.05,.022,.036,0,a)
  }
 }
 if(!waterView&&!scenic&&!w.hideGear)drawGear(d,t,phase)
 lake.material.opacity=waterView?.13:Math.min(.79,.36+.0035*clamp(w.garden.haze,0,100)+.14*(w.env.bloom||0))
 lake.material.color.set(0x56dcdb).lerp(color.set(0x997440),w.garden.haze/100).lerp(color.set(0x739d32),w.env.bloom||0)
 if(brush?.start){const {x,z}=brush.start;d('gem',0xffcf45,x,Math.max(.1,robotFloor(x,z))+.14,z,.1,.21,.1)}
 if(!scenic&&!w.hideGear&&supportPower()>0)for(const {x,z} of livingFalls()){
 for(let j=-1;j<=1;j++)d('cube',j?0x67e4ec:0xbfefef,x+j*.074,.53,z+.17,.078,.88,.055,-.18)
 for(let j=0;j<9;j++)d('gem',0xe7fcff,x+.19*Math.sin(5*j+t*2),.11+.065*Math.sin(j+t*6),z+.25+.09*Math.cos(j+t),.066,.048,.08)
 }
 const lowOxygen196=hasLake()?clamp((68-wetOxygen())/32,0,1):0
 const worldSize=scaleWorld()
 contact206.begin();window206.prepare()
 const overview=!waterView&&!watchAnimal&&quality!=='high'&&w.animals.length+w.pond.length>(adaptive25.detail?35:65)
 const pixels201=diam*zoom/10.2
 for(const group of [w.animals,w.pond])for(const a of group){
 let {x,z,dir:r,k,id}=a
 const p=poses.get(a)
 if(p){
 x=p.sx=p.x+(x-p.x)*blend;z=p.sz=p.z+(z-p.z)*blend
 const diff=r-p.dir
 r=p.dir+Math.atan2(Math.sin(diff),Math.cos(diff))*blend
 }
 let s=(k?1.14:.92)*Math.min(1,.49+.51*(a.age+(a.ageOffset||0))/lifeRules[kind(a)].adult),y=robotFloor(x,z)
 s*=a.dna[0]/worldSize
 const groundWalker=!a.wild||k===2
 const center=groundWalker?y+(a.wild?.47:.25)*s:k===1?.19:y*.5
 const distance=waterView?Math.hypot(x-swim.x,center-swim.y,z-swim.z):0
 if(!groundWalker&&k===0&&distance>1.82&&following?.a!==a&&window206.outside(x,center,z,.52*s+Math.abs(y)*.5))continue
 const reaction=waterView?wildlife205.observe(a,x,a.wild&&k!==2?k===0?fishHeight196(a,y,t,lowOxygen196):.077:y,z,r,s):null
 if(reaction){x=reaction.x;z=reaction.z;r=reaction.dir;y=robotFloor(x,z)}
 if(!a.wild||k!==0){
  const body=contact206.place(a,x,z,r,s)
  x=body.x;z=body.z;y=robotFloor(x,z)
  if(reaction){reaction.x=x;reaction.z=z}
  if(p){p.sx=x;p.sz=z}
 }
 if(a.wild&&k!==2){
  if(k===0){
   const pose=positionKoi205(a,x,z,r,s,t,lowOxygen196,reaction)
   x=pose.x;y=pose.y;z=pose.z
   if(reaction){reaction.x=x;reaction.z=z;reaction.y=y}
   if(y>-.048&&a.speed196>.18)nature205.wake(a,x,z,.31)
  }else{
   y=.077
   if(a.speed196>.2)nature205.wake(a,x-.17*s*Math.sin(r),z-.17*s*Math.cos(r),.62)
  }
 }
 if(window206.clipped&&following?.a!==a&&window206.outside(x,groundWalker?y+(a.wild?.47:.25)*s:y+.055*s,z,(groundWalker?a.wild?.82:.65:k===1?.54:.39)*s))continue
 if(!a.wild||k===2){
  support202(x,y,z,(a.wild?.18:.11)*s,a)
  y+=(a.wild?.018:-.009)*s
 }
 d('shade',0x173c29,x,y+.023*s,z,.2*s,.16*s,1,-Math.PI/2)
 life.target(a);animalShape(d,a,x,y,z,r,s,t,(overview&&pixels201*s<52+adaptive25.detail*8||waterView&&quality!=='high'&&following?.a!==a&&distance>4&&distance>7.6*s*subCam.zoom*72/subCam.fov),reaction);life.target(null);inclined202=false
 }
 if(!scenic&&w.evo.divider){
 for(let i=-22;i<=22;i++){
 let z=i*.2,y=Math.max(.08,robotFloor(0,z))
 for(let q of [-1,1])d('cube',q<0?0x73e4ff:0xffbd6c,.032*q,y+.072,z,.048,.075,.148)
 if(i%4===0)d('log',0xfff8db,0,y+.19,z,.039,.42,.039)
 }
 }
 for(let i=0;!waterView&&i<Math.min(3,Math.floor(w.env.cloud/3));i++){
 let r=t*.044+i*2.095+.9,x=Math.cos(r)*2.62,z=Math.sin(r)*2.62
 for(let j=-2;j<=2;j++){let s=(.47-.1*Math.abs(j))*(.75+w.env.cloud*.035);d('rock',w.env.storm?0xa1b6ca:0xfffdf3,x+j*.32,2.36+i*.27,z,s*1.35,s*.74,s)}
 }
 if(w.env.temp<0&&w.env.rainfall)for(let i=0;i<100;i++)d('gem',0xffffff,Math.cos(i*34)*2.8+.15*Math.sin(t+i),3-(i*.36+t*.45)%2.65,Math.sin(i*7)*2.44,.029)
 if(w.env.rainfall&&w.env.temp>=0)for(let i=0;i<130;i++)d('cube',0x91edff,Math.cos(i*21)*3,3-(i*.83+t*3)%3,Math.sin(i*7)*2.6,.014,.18,.014)
 drawWebLife(t,d)
 lifeFX211.finish(d)
 if(waterView)wildlife205.glints(d)
 life.finish()
 if(!waterView&&watchAnimal)followAnimalCamera();paintHabitat();drawSurface();if(waterView)return renderDive(t);renderer.render(scene,cam)
}

function plantShape(d,p,x,y,z,s,id,genome,forest=w.ctrl.scene===4,quarter=season()){
 if(flower(p)){
 d('log',0x558c30,x,y+.13*s,z,.019*s,.27*s,.019*s)
 for(let j=0;j<4;j++){
 let a=j*Math.PI/2+id
 d('rock',(p.flora===10?[0xffe68c,0xffbc30,0xf6814c]:[0xffe2f7,0xdb90c2,0xaa75bf])[genome[4]<.94?0:genome[4]>1.06?2:1],x+.06*s*Math.sin(a),y+.26*s,z+.06*s*Math.cos(a),.055*s,.034*s,.055*s)
 }
 d('rock',0xf18f28,x,y+.292*s,z,.037*s)
 }else if(p.flora===12){
 for(let j=-2;j<=2;j++)d('pine',j%2?0x477a39:0x82a837,x+j*.05*s,y+.21*s,z,.043*s,.5*s,.042*s,0,id,-j*.19)
 }else if(p.flora===5||p.flora===7){
 
 for(let j=0;j<6;j++){
 const a=j*1.047+id
 d('rock',p.flora===7?0x21a98f:j%2?0x61b23a:0x248a54,x+.115*s*Math.sin(a),y+.1*s,z+.115*s*Math.cos(a),.052*s,.039*s,.19*s,-.5,a)
 }
 }else if(p.flora===6){
 for(let j=-1;j<=1;j++)d('rock',j?0x5a913f:0x70b337,x+j*.15*s,y+(.3-.08*Math.abs(j))*s,z,.235*s,.27*s,.21*s)
 d('gem',0xff8759,x,y+.5*s,z+.13*s,.048*s)
 }else if(p.flora===8){
 d('log',0x448c60,x,y+.35*s,z,.11*s,.69*s,.11*s)
 for(let j of [-1,1]){
 d('log',0x5b9f61,x+j*.13*s,y+.27*s,z,.061*s,.27*s,.061*s,0,0,1.57)
 d('log',0x5b9f61,x+j*.24*s,y+(.4+.04*j)*s,z,.07*s,(.31+.08*j)*s,.07*s)
 }
 d('gem',0xe95e57,x,y+.71*s,z,.072*s)
 }else if(p.k){
 d('shade',0x133823,x,y+.026,z,.51*s,.39*s,1,-Math.PI/2)
 d('log',0x865331,x,y+.25*s,z,.09*s,.62*s,.09*s)
 if(p.flora===9||forest){
 for(let j=-1;j<=1;j++)d('rock',j?0x197453:0x328345,x+.23*j*s,y+(.92-.18*Math.abs(j))*s,z,.49*s,.38*s,.53*s,0,id)
 }else if(id%3)for(let j=0;j<3;j++){
 let r=(.48-j*.085)*s
 d('pine',[[0x166958,0x19805e,0x4eaa60],[0x205d53,0x23775a,0x32965f]][id%2][j],x,y+(.65+j*.32)*s,z,r,.87*s,r,0,id)
 }else{
 d('rock',quarter===2?(id%2?0xf4b83f:0xdb7836):quarter===3&&w.env.temp>12?0x68ae38:seasons[quarter].leaf,x,y+.82*s,z,.49*s,.61*s,.47*s,0,id)
 d('rock',quarter===3&&w.env.temp>12?0x519f37:quarter===2?0xeab83e:quarter===1?0x80b73e:seasons[quarter].leaf,x+.23*s,y+.91*s,z+.14*s,.32*s,.42*s,.34*s)
 }
 }else if(p.flora===3){
 d('rock',0x92aa61,x,y+.045*s,z,.19*s,.09*s,.18*s)
 }else if(p.flora===4){
 for(let j=-2;j<=2;j++)d('pine',j%2?0xd8a945:0xaf8936,x+j*.052*s,y+.13*s,z,.045*s,.32*s,.042*s,0,id,-j*.37)
 }else for(let j=-1;j<=1;j++)d('pine',p.risk>.56?0xb7a44b:quarter===2&&!forest?0xbcb54a:j?0x519f37:0x81bd28,x+j*.053*s,y+.09*s,z,.05*s,(j?.19:.29)*s,.052*s,0,id,-j*.43)
}
// Keep render-only motion state out of saves, experiments and random draws.
const posture205=new WeakMap()
// While hunting or evading a predator the ecological heading takes precedence
// over looking at the robot. Nothing here writes back to the simulation.
function huntFocus212(a){
 return a.action==='警戒逃跑'||a.action==='竖耳警戒'||a.action==='潜伏'||a.action==='追逐猎物'||a.action==='紧急避险'
}
function bodyPose205(a,lie,feed,stride,alert,x,z,dir,size){
 const now=nature205.elapsed
 const focused=huntFocus212(a)
 const running=focused&&a.pace>1.4
 let p=posture205.get(a)
 if(!p||now-p.seen>.65||p.terrain!==ground){
  p={lie,feed,stride,alert,seen:now,terrain:ground,x,z,dir,step:a.id,bank:0,turn:0,rush:+running};posture205.set(a,p)
 }else{
  const dt=Math.max(0,now-p.seen)
  const ease=1-Math.exp(-dt*(focused?23:alert>.3?15:8.4))
  p.lie+=(lie-p.lie)*ease;p.feed+=(feed-p.feed)*ease
  p.rush+=(+running-p.rush)*ease
  // Footfalls follow distance travelled. A paused camera turn never starts
  // a walk cycle. Limit the visual turn impulse after an avoided obstacle.
  const run=Math.hypot(x-p.x,z-p.z)/Math.max(.16,size)
  const delta=dir-p.dir,turn=Math.atan2(Math.sin(delta),Math.cos(delta))
  const travel=run<.43?Math.min(run,dt*2.25):0
  const turning=clamp(turn/Math.max(.04,dt),-3,3)/3
  p.bank+=(turning-p.bank)*ease
  p.turn+=(Math.abs(turning)-p.turn)*ease
  p.step+=(a.wild?a.k===2?7.2:13:a.k===1?9.6+2.6*p.rush:13.2+3.2*p.rush)*travel
  p.x=x;p.z=z;p.dir=dir
  p.stride+=(stride-p.stride)*Math.min(1,1.65*ease);p.alert=alert;p.seen=now
 }
 return p
}
function animalShape(d,a,x,y,z,r,s,t,far=false,reaction=null){
 const {k,id}=a,cr=Math.cos(r),sr=Math.sin(r)
 const focused=huntFocus212(a),watch=a.action==='竖耳警戒'
 const stalk=a.action==='潜伏'
 const rest=a.action==='休息'||a.action==='孵卵'
 // A bite that began just before the alarm must not freeze the sprint.
 const chew=!focused&&!far&&d===life.draw?lifeFX211.bite(a):0
 const feeding=chew>0||a.action==='饮水'||a.action==='吃草'||a.action==='吃树叶'||a.action==='底栖觅食'||a.action==='浅水滤食'||a.action==='取食残余'||a.action==='进食猎物'||a.action==='亲代哺育'
 const signal=reaction?.signal||0,beat=signal?signal*Math.sin(12*nature205.elapsed+id):0
 const calm=reaction?.calm||0,alert=watch?.72:reaction?.alert||0,startle=reaction?.dodge||0
 const blink=!far&&((t+.73*id)%3.76<.114||calm>.54&&!a.wild)
 const duck=a.wild&&k===1,fish=a.wild&&k===0,deer=a.wild&&k===2
 const resting=rest&&alert<.42&&startle<.1&&!fish
 const stride=(a.pace??0)>0&&!resting&&!feeding?Math.min(1,a.speed196??a.pace??.6)*(stalk?.63:1):0
 const moving=!far&&d===life.draw?bodyPose205(a,+resting,+feeding,stride,alert,x,z,r,s):null
 const low=moving?.lie??+resting,eating=moving?.feed??+feeding
 const gait=Math.max(startle,moving?.stride??stride)
 const rush=a.wild||nature205.reduced?0:gait*(moving?.rush??+(focused&&a.pace>1.4))
 const cycle=moving?moving.step:t*(k===0?8:6)+id
 const bank=moving?.bank||0
 const stepAngle=.49*gait*Math.sin(cycle)
 const breathing=far?0:Math.sin(t*(resting?2.65:3.75)+id)
 const sniff=far?0:Math.sin(7*t+id)*Math.max(0,Math.sin(t*1.24+id))
 const pitch=chew*(deer?.088:duck?.156:.107)+eating*((deer?1.34:duck?1.11:.86)+.073*Math.sin(t*4+id))*(1-alert)
  +(1-eating)*(.18*low+(stalk?.23:0)+.043*sniff)-.24*alert+(deer?.17:k?.047:.075)*calm
  +rush*(k?.14:-.055)
 const yaw=(reaction?.look||0)+.12*beat+.13*bank*(1-eating)+(far?0:(1-eating)*(1-rush)*((watch?.32:.14)-.09*low)*Math.sin(t*1.38+id)*Math.cos(.7*t+id))
 const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch)
 const ear=far?0:.18*beat+.12*alert*clamp(yaw*2,-1,1)+.16*Math.sin(13*t+id)*Math.pow(Math.max(0,Math.sin(t*2.7+id)),5)
 // Estimate the lower edge of the grazing muzzle in the actual slope
 // frame. A single correction keeps the jaw, skull, ears and food aligned.
 let chinLift=0
 if(d===life.draw&&inclined202&&walker206&&!fish&&!duck&&pitch>.46&&(!far||walker206.rough)){
  const neck=deer?.131:.09,pivot=deer?.35:.18
  const lowV=(deer?.566:.174)-pivot,forward=(deer?.478:.323)-neck
  const h=neck+(lowV*sp+forward*cp)*cy,u=(lowV*sp+forward*cp)*sy
  const down=pivot+lowV*cp-forward*sp-(deer?.089:.032)*low-(stalk?.025:0)
  const width=walker206.rough?(deer?.063:.057):0
  for(let j=width?-1:0;j<=1;j+=2){
   paw202.set(x+s*((u+j*width)*cr+h*sr),y+s*down,z+s*(h*cr-(u+j*width)*sr))
   paw202.sub(contact202).applyQuaternion(tilt202).add(contact202)
   chinLift=Math.max(chinLift,(sole206(paw202.x,paw202.z)-paw202.y)/s)
  }
  chinLift=Math.min(deer?.106:.069,chinLift)
 }
 let jump=a.wild?0:k===1?(.014*gait+.011*rush)*(1+Math.sin(cycle*2)):Math.max(0,Math.sin(cycle))*(.075*gait+.047*rush)+.048*startle
 function part(c,u,v,h,l,m,n,rx=0,rz=0,type='cube',paw=false){
  let face=r
  const head=!fish&&(deer?v>.44&&h>.1:duck?v>.18&&h>.08:v>.18&&h>.09)
  if(head){
   const pivot=deer?.35:duck?.125:.18,neck=deer?.131:.09
   if(signal&&!deer){
    const tilt=signal*(duck?.1:k?.18:.092)*(id%2?1:-1)
    const c=Math.cos(tilt),q=Math.sin(tilt),up=v-(duck?.245:.267)
    v+=u*q+up*(c-1);u=u*c-up*q;rz+=tilt
   }
   const along=h-neck,up=v-pivot,forward=up*sp+along*cp
   v=pivot+up*cp-along*sp
   h=neck+forward*cy-u*sy;u=u*cy+forward*sy
   face+=yaw;rx+=pitch
  }
  // Lower the shoulders without pushing a resting animal's belly or muzzle
  // through the slope. The pelvis is supported by the same feet as before.
  if(head&&!duck)v+=chinLift-(deer?.089:.032)*low-(stalk?.025:0)
  else if(!paw&&!fish&&!duck)v-=Math.max(0,v-(deer?.175:.141))*(low*.55+(stalk?.21:0))
  else v*=1-low*(.33-.018*breathing)-(stalk?.105:0)
  if(!paw&&!fish)v+=.003*breathing*(1-low)
  d(type,c,x+s*(u*cr+h*sr),y+s*(v+jump),z+s*(h*cr-u*sr),l*s,m*s,n*s,rx,face,rz,paw&&jump<=0)
 }
 function muzzle(u,v,h){
  if(!chew)return
  const pivot=deer?.35:duck?.125:.18,neck=deer?.131:.09
  const along=h-neck,up=v-pivot
  const f=fish?h:neck+(up*sp+along*cp)*cy
  const side=fish?u:u+(up*sp+along*cp)*sy
  const top=(fish?v:pivot+up*cp-along*sp)+jump+(fish||duck?0:chinLift-(deer?.089:.032)*low-(stalk?.025:0))
  life.target(null)
  lifeFX211.crumbs(d,a,x+s*(side*cr+f*sr),y+s*top,z+s*(f*cr-side*sr),r,s,true)
  life.target(a)
 }
 let coat=pigment(a),length=a.dna[7],pattern=a.dna[8]
 if(a.shine)part(0x7ceeff,0,a.wild&&k===0?.26:.86,0,.05,.085,.05,0,0,'gem')
 if(a.wild){
 if(k===0){
 jump=.008*Math.sin(t*3+id)
 part(coat,0,.036,0,.077,.055,.155,0,0,'rock')
 if(chew){part(0xffba70,0,.026-chew*.011,.143,.025,.009+.008*chew,.022,0,0,'rock');muzzle(0,.018,.162)}
 if(!far)part(0xfff6c2,0,.04,.036,.079,.059,.03*pattern,0,0,'rock')
 part(0xef6422,(d===life.draw?fishBodies205.get(a)?.tail:null)??tailOffset207(a,t,reaction,bank),.035,-.144,.094*length,.034,.076*length,0,0,'gem')
 if(!far)for(let j of [-1,1])part(0x394040,j*.039,.068,.066,.018,.018,.018)
 }else if(k===1){
 jump=.012*Math.sin(t*3+id)
 const paddle=focused&&!nature205.reduced?.28*gait*Math.sin(cycle):0
 part(0xe7ddd1,0,.096,0,.174,.119,.248,0,0,'rock')
 part(coat,0,.245,.14,.118,.128,.112,0,0,'rock')
 part(0xffad23,0,.223,.265,.124,.041-.014*chew,.121*length)
 if(chew){part(0xdd8616,0,.208-chew*.015,.264,.112,.015,.114*length,.26*chew);muzzle(0,.202,.315)}
 for(let j of [-1,1]){
 part(0x282724,j*.085,.267,.201,.028,blink?.006:.03,.03)
 part(pattern>1?0x785140:0xf8e2aa,j*.125,.127,-.038,.057,.089,.171,-.24*startle+.09*bank-.11*signal,j*(.4*startle+.08*Math.sin(cycle)*gait+paddle),'rock')
 }
 }else{
 jump=.023*startle
 part(coat,0,.34,0,.29,.24,.57)
 part(coat,0,.509,.221,.19,.35,.17,-.33)
 part(coat,0,.678,.316,.224,.197,.28)
 part(0x44332a,0,.64,.459,.118,.067,.039)
 if(chew){part(0xd69352,.012*chew,.588-chew*.023,.391,.137,.044,.14,.1*chew);muzzle(0,.59,.461)}
 for(let j of [-1,1]){
 part(0x35251e,j*.106,.71,.376,.032,blink?.008:.04,.034)
 if(a.age==null||stageOf(a)!=='幼年'){part(0x75432a,j*.111,.85,.236,.035,.255,.039,0,-j*.38)
 part(0x75432a,j*.153,.895,.238,.105,.029,.032)}
 part(0xedb379,j*.143,.75,.266,.14*length,.07,.055,-.35*alert+.19*beat*j+.31*calm,j*(.4+ear))
 for(let q of [-1,1]){
 part(0x713b26,j*.099,.132,q*.18,.055,.3,.063,stepAngle*j*q,0,'cube',true)
 part(0xffefce,j*.147,.386,q*.1,.02,.049*pattern,.052*pattern)
 }
 }
 }
 return
 }
 let c=coat
 part(c,0,.16,0,.245,.225,k?.45:.3)
 if(pattern>1.04)for(let q of [-1,1])part(pattern>1.19?0x553a2e:0xfff0d4,q*.083,.274,-.056,.068,.016,.082)
 part(c,0,.262,.15,.235,.194,.205)
 part(0xfff9ed,0,.22+.006*chew,.268,.14,.09,.07)
 if(chew){part(0xffeed9,.008*chew,.193-chew*.011,.27,.109,.046,.062,.12*chew);muzzle(0,.191,.314)}
 part(0x35292c,0,.25,.31,.044,.038,.027)
 const fold=k?0:-.96*rush,reach=rush*(k?.024:.027)*Math.sin(cycle)
 const cs=fold?Math.cos(fold):1,sn=fold?Math.sin(fold):0
 for(let j of [-1,1]){
 part(0x252631,j*.074,.29,.257,.036,blink?.009:.05,.022)
 // Fold both layers of the rabbit ear around its root when bounding.
 const roll=-j*(.14+ear),angle=-.2+.24*alert+ear+.22*j*signal-(k?.08:.42)*calm+fold
 part(c,j*.074,.325+(k?.065:.135)*length*cs,.12+.135*length*sn,.072,(k?.13:.23)*length,.067,angle,roll)
 if(!far)part(k?0x513029:0xf7a9a0,j*.074,.325+(k?.105:.142)*length*cs-.03*sn,.12+.142*length*sn+.03*cs,.043,(k?.05:.15)*length,.018,angle,roll)
 for(let h of [-1,1]){
  const swing=h*(k?j:1)
  part(k?0x552d28:c,j*.075,.06,h*.11+swing*reach,.07,.1-.045*low,.092,swing*(stepAngle-3*reach),0,'cube',true)
 }
 }
 if(k){
  const sweep=far?0:(.08+.23*gait)*Math.sin(cycle*.64+.12*t)+.29*bank+.43*low+.17*beat+.19*calm
  const sw=Math.sin(sweep),cw=Math.cos(sweep)
  // A resting tail lifts along an uphill bank without moving the feet.
  const rear=-.39*cw,side=-.23*sw
  const tilt=d===life.draw?clamp((robotFloor(x+s*(side*cr+rear*sr),z+s*(rear*cr-side*sr))-y)/s-.065,0,.13):0
  part(c,-.14*sw,.254+.039*low+.66*tilt,-.2-.14*cw,.15,.15,.35,.44)
  part(0xffedd3,-.32*sw,.333+.039*low+tilt,-.2-.32*cw,.15,.15,.11,.44)
 }
 else part(0xffffff,0,.18+.016*calm,-.17,.081,.081,.08,0,0,far?'cube':'rock')
}
