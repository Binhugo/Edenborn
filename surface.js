// Preview meshes share the island triangulation. They do not participate in picking.
const areaTint=new T.Mesh(new T.BufferGeometry(),new T.ShaderMaterial({
 transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{selection:{value:new T.Matrix4()},bounds:{value:new T.Vector4()},catching:{value:false},placing:{value:false}},
 vertexShader:`uniform mat4 selection; attribute float fit; varying float ok; varying vec3 p; varying vec2 clip;
 void main(){ok=fit;p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);clip=(selection*vec4(position,1.)).xy;}`,
 fragmentShader:`varying float ok; varying vec3 p; varying vec2 clip; uniform vec4 bounds; uniform bool catching; uniform bool placing;
 void main(){
 if(dot(p.xz,p.xz)>19.2)discard;
 if(catching&&(clip.x<bounds.x||clip.y<bounds.y||clip.x>bounds.z||clip.y>bounds.w))discard;
 vec2 uv=vec2(p.x+p.z,p.x-p.z)*6.;
 vec2 grid=abs(fract(uv-.5)-.5)/max(fwidth(uv),vec2(.001));
 float line=1.-smoothstep(.2,1.,min(grid.x,grid.y));
 vec3 shade=catching&&!placing?vec3(.99,.08,.11):(ok>.5?vec3(.03,.91,.42):vec3(.97,.09,.08));
 gl_FragColor=vec4(shade,catching?.14+.63*line:.40+.09*line);
 }`}))
areaTint.renderOrder=3;areaTint.visible=false;scene.add(areaTint)
// A single translucent diamond mesh. It stays readable through a canopy, but
// leaves enough of the silhouette clear to tell neighbouring animals apart.
const wraps=new T.InstancedMesh(new T.SphereGeometry(1,14,9),new T.ShaderMaterial({
 transparent:true,depthWrite:false,depthTest:false,
 vertexShader:`varying vec3 shell;
 void main(){
  shell=mat3(modelViewMatrix)*normal;
  gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
 }`,
 fragmentShader:`varying vec3 shell;
 void main(){
  vec3 n=normalize(shell);
  vec2 grid=vec2(n.x+n.y,n.x-n.y)*2.48;
  vec2 width=max(fwidth(grid),vec2(.005));
  vec2 edge=abs(fract(grid+.5)-.5)/width;
  float line=(1.-smoothstep(.12,1.,min(edge.x,edge.y)))*(1.-smoothstep(.26,.65,max(width.x,width.y)));
  float rim=1.-smoothstep(.18,.48,abs(n.z));
  gl_FragColor=vec4(mix(vec3(.98,.13,.16),vec3(1.,.44,.28),rim*.4),.065+.56*line+.81*rim);
 }`}),2048)
wraps.frustumCulled=false;wraps.visible=false;wraps.count=0;wraps.renderOrder=6;scene.add(wraps)
let tintGround,tintKey='',tintCells
function prepareSurface(){
 if(tintGround===ground)return
 tintGround=ground;tintKey=''
 const buf=ground.geometry.attributes.position.array.slice(0,24*88*6*3)
 tintCells=new Map()
 for(let i=0;i<buf.length;i+=3){
 const key=buf[i]+','+buf[i+2]
 if(!tintCells.has(key))tintCells.set(key,{x:buf[i],z:buf[i+2],idx:[]})
 tintCells.get(key).idx.push(i/3)
 buf[i+1]=Math.max(hasLake()?.084:-2,buf[i+1])+.014
 }
 areaTint.geometry.dispose()
 areaTint.geometry=new T.BufferGeometry()
 areaTint.geometry.setAttribute('position',new T.BufferAttribute(buf,3))
 areaTint.geometry.setAttribute('fit',new T.BufferAttribute(new Float32Array(buf.length/3),1))
}
function currentSpecies(){
 if(netMode?.lot)return netMode.lot.base
 if(tool===-1&&brush)return brush.id.startsWith('taxon')?'t'+brush.id.slice(5):brush.id.startsWith('plant')?'p'+brush.id.slice(5):brush.id.startsWith('stock')?'a'+brush.id.slice(5):brush.id==='pondAlgae'?'algae':null
 return ({1:'p0',2:'p1',3:'a0',4:'a1',6:'a2',10:'a3',11:'a4'})[tool]
}
function siteIssue(id,p,lot=netMode?.lot,nearby=w.plants){
 const k=+id.slice(1),plant=id[0]==='p',small=id[0]==='t',a=lot?.items[0]
 const water=id==='algae'||(plant?k===7:small?aquaticTaxon(k):k===2||k===3)
 if(water?(!hasLake()||!wet(p.x,p.z)):!land(p.x,p.z))return water?'请选择水域':'请选择陆地'
 if(plant){
 if(lot&&netMode?.batch&&plantStress(k,a?{...a,x:p.x,z:p.z}:p)>=.8)return '当地环境不适合种植'
 const woody=[1,6,8,9].includes(k)
 if(nearby.some(t=>dist(p,t)<(woody&&t.k?.32:.08)))return '请留出种植空间'
 }else if(small&&k===8&&(!hasLake()||!micro(p).bank))return '请选择湖岸'
 else if(small&&lot&&netMode?.batch){
 const [why,risk]=webSite(k,a?{...a,x:p.x,z:p.z}:p)
 if(risk>=.8)return '不适宜 · '+why
 }else if(lot&&netMode?.batch&&!canStock(id==='algae'?9:k,p))return '温湿度、氧气或水质不适宜'
 return ''
}
function placementIssue(id,p){
 const reason=intakeReason(id,limits(true))||siteIssue(id,p)
 if(!reason)tintKey=''
 return reason
}
function drawSurface(){
 const rect=netMode?.bounds,id=currentSpecies()
 if(document.body.classList.contains('placing')!==(!!id&&!waterView))document.body.classList.toggle('placing',!!id&&!waterView)
 areaTint.visible=!waterView&&!!(rect||id)
 if(!areaTint.visible)return
 prepareSurface()
 const u=areaTint.material.uniforms
 u.catching.value=!!rect;u.placing.value=!!netMode?.batch
 if(rect){
 const c=netMode.drag?.canvas||view.getBoundingClientRect()
 if(netMode.projection)u.selection.value.copy(netMode.projection)
 else u.selection.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
 u.bounds.value.set(2*(rect.left-c.left)/c.width-1,1-2*(rect.bottom-c.top)/c.height,2*(rect.right-c.left)/c.width-1,1-2*(rect.top-c.top)/c.height)
 if(!netMode.batch)return
 }
 const key=id+'-'+Math.floor(w.day*4)+'-'+w.plants.length+'-'+w.web.patches.length+'-'+w.id+'-'+w.funds
 if(key===tintKey)return
 tintKey=key
 const attr=areaTint.geometry.attributes.fit,block=(netMode?.lot?!dropSpace(netMode.lot):intakeReason(id,limits(true)))||(!netMode?.lot&&w.funds<itemInfo(id)[1])
 // Bucket planting distances to keep dense habitats off the per-vertex full scan.
 const grid=new Map(),cell=(x,z)=>Math.floor(x*3)+64*Math.floor(z*3)
 if(id[0]==='p')for(const a of w.plants){
 const n=cell(a.x,a.z)
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
 const key=n+i*64+j
 if(!grid.has(key))grid.set(key,[])
 grid.get(key).push(a)
 }
 }
 for(const p of tintCells.values()){
 const value=block||siteIssue(id,p,netMode?.lot,grid.get(cell(p.x,p.z))||[])?0:1
 for(const i of p.idx)attr.array[i]=value
 }
 attr.needsUpdate=true
}
// Map selected individuals to the actual rendered meshes, including slim juveniles,
// canopy and shoals. The surface samples are the same cells used for algae mass.
const waterNet207=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:0xfe6a56,opacity:.47,transparent:true,side:T.DoubleSide,depthWrite:false}),43*43)
waterNet207.count=0;waterNet207.visible=false;waterNet207.frustumCulled=false;waterNet207.renderOrder=4;scene.add(waterNet207)
function wrapCatch(groups,cells=[]){
 wraps.count=waterNet207.count=0;wraps.visible=waterNet207.visible=false;redraw=true
 if(!groups.length)return
 const boxes=harvest207.boxes
 for(const g of groups){
  if(algaeGroup(g))continue
  for(const a of g.items){
   const q=boxes.get(a)
   if(!q?.parts.length)continue
   dummy.position.set((q.loX+q.hiX)/2,(q.loY+q.hiY)/2,(q.loZ+q.hiZ)/2)
   dummy.rotation.set(0,0,0)
   dummy.scale.set(.58*(q.hiX-q.loX)+.017,.55*(q.hiY-q.loY)+.014,.58*(q.hiZ-q.loZ)+.017)
   dummy.updateMatrix()
   wraps.setMatrixAt(wraps.count++,dummy.matrix)
  }
 }
 wraps.visible=!!wraps.count;wraps.instanceMatrix.needsUpdate=true
 if(cells.length&&groups.some(algaeGroup)){
  dummy.rotation.set(-Math.PI/2,0,0)
  dummy.scale.set(.174,.174,1)
  for(const c of cells){
   dummy.position.set(c.x,.097,c.z);dummy.updateMatrix()
   waterNet207.setMatrixAt(waterNet207.count++,dummy.matrix)
  }
  waterNet207.visible=true;waterNet207.instanceMatrix.needsUpdate=true
 }
}

// One instanced draw call for the entire proposed release.
const dropPins=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({color:0xffeb75}),650)
dropPins.frustumCulled=false;dropPins.count=0;dropPins.renderOrder=5;scene.add(dropPins)
function clearDropMarkers(){dropPins.count=0;redraw=true}
function drawDropMarkers(plan){
 clearDropMarkers()
 for(const {p} of plan){
 dummy.position.set(p.x,p.y+.04,p.z)
 dummy.rotation.set(0,0,0);dummy.scale.set(.035,.05,.035);dummy.updateMatrix()
 dropPins.setMatrixAt(dropPins.count++,dummy.matrix)
 }
 dropPins.instanceMatrix.needsUpdate=true
}
