// Edenborn 2.0.5 • Rendering only. No simulation RNG, save fields or per-frame
// geometry allocation. All globes share one wind field and a small pool of rings.
const nature205=(()=>{
 const quiet=matchMedia('(prefers-reduced-motion: reduce)')
 let reduced=quiet.matches
 const time={value:0},day={value:1},wind={value:0},sunBeam={value:0},water={value:0}
 const robot={value:new T.Vector4(80,80,0,0)},touch={value:new T.Vector4(80,80,0,0)}
 const rings=Array.from({length:8},()=>new T.Vector4(80,80,-10,0))
 const wakeAt=new WeakMap()
 let nextRing=0,lastGlobe,lastGround,rainIndex=0,rainAt=0,rx=0,rz=0,wasWet=false
 let last=0,brushAt=-20,elapsed=0,light=1,wallDelta=0,pace=0
 // Seamless cellular lens texture. Use two drifting projections of a single
 // texture instead of running a Voronoi search at every underwater fragment.
 const N=128,K=7,texels=new Uint8Array(N*N*4)
 const lens=Array.from({length:K*K},(_,i)=>[.5+.38*Math.sin(133.21*i+.7),.5+.37*Math.cos(245.2*i+1)])
 for(let py=0,j=0;py<N;py++)for(let px=0;px<N;px++){
  const u=px*K/N,v=py*K/N
  let a=8,b=8
  for(let i=Math.floor(u)-1;i<=Math.floor(u)+1;i++)for(let k=Math.floor(v)-1;k<=Math.floor(v)+1;k++){
   const c=lens[(i+K)%K+K*((k+K)%K)],d=(u-i-c[0])**2+(v-k-c[1])**2
   if(d<a){b=a;a=d}else if(d<b)b=d
  }
  texels[j++]=255*Math.exp(-13*(Math.sqrt(b)-Math.sqrt(a)))
  texels[j++]=128+58*Math.sin(u*2*Math.PI/K+Math.sin(v*6*Math.PI/K))+64*Math.cos((u+v)*4*Math.PI/K)
  texels[j++]=255*Math.min(1,Math.sqrt(a));texels[j++]=255
 }
 const lensMap=new T.DataTexture(texels,N,N)
 lensMap.wrapS=lensMap.wrapT=T.RepeatWrapping
 lensMap.magFilter=T.LinearFilter;lensMap.generateMipmaps=true;lensMap.minFilter=T.LinearMipmapLinearFilter;lensMap.needsUpdate=true
 const field={clock205:time,day205:day,breeze205:wind,robot205:robot,brush205:touch,
  beam205:sunBeam,water205:water,lens205:{value:lensMap},rings205:{value:rings}}
 const declarations=`
 uniform float clock205, day205, beam205, water205;
 uniform sampler2D lens205;
 varying vec3 locus205;
 `
 const bent=`
 // Bend the whole stem about one ground anchor, keeping blades and petals together.
 vec2 delta=anchor205.xz-robot205.xy;
 vec2 brush=anchor205.xz-brush205.xy;
 float h=max(0.0,mvPosition.y-anchor205.y);
 float amp=abs(anchor205.w)*h;
 float phase=dot(anchor205.xz,vec2(2.25,1.13));
 float gust=sin(phase-1.76*clock205)+0.52*sin(4.03*clock205-phase*1.85);
 vec2 offset=vec2(0.45+gust,0.2+0.46*sin(phase*1.17-clock205*2.13));
 if(anchor205.w<0.0)offset=vec2(0.8*sin(phase+1.8*clock205),0.36*cos(phase+clock205));
 vec2 bend=offset*breeze205;
 if(robot205.z>0.0){
  bend+=delta*robot205.z*(1.0-smoothstep(0.0,0.36,length(delta)))*3.5;
  if(abs(brush205.z)>0.001){
   vec2 direction=vec2(sin(brush205.w),cos(brush205.w));
   bend+=direction*brush205.z*(1.0-smoothstep(0.02,0.22,length(brush)));
  }
 }
 mvPosition.xz+=amp*bend;
 mvPosition.y-=amp*min(0.22,0.28*dot(bend,bend));
 `
 const lightWater=`
 if(beam205>0.001 && locus205.y<0.081 && bed205>0.5){
  float d=0.081-locus205.y;
  vec2 q=(locus205.xz+vec2(0.38,-0.35)*d)*0.78;
  float m=texture2D(lens205,q-vec2(0.031,0.013)*clock205).g;
  float a=texture2D(lens205,q+vec2(0.07*m,0.018*clock205)).r;
  float b=texture2D(lens205,q.yx*1.24-vec2(0.014*clock205,0.06*m)).r;
  float intensity=beam205*exp(-1.36*d)*(a*0.67+b*0.38+a*b);
  outgoingLight+=intensity*(outgoingLight*vec3(0.54,0.78,0.8)+vec3(0.05,0.14,0.11));
 }
 `
 const waterSkin=`
 vec2 q=locus205.xz;
 vec3 sight=normalize(cameraPosition-locus205);
 float glancing=pow(1.0-abs(sight.y),3.0);
 float film=texture2D(lens205,q*vec2(0.32,1.1)+vec2(0.052,0.019)*clock205).g;
 float crest=texture2D(lens205,q*vec2(0.51,1.76)-0.032*clock205+0.09*film).g;
 float ripple=0.0;
 if(water205>0.5){
  for(int i=0;i<8;i++){
   vec4 src=rings205[i];
   float age=clock205-src.z;
   if(age>=0.0&&age<1.52){
    float delta=length(q-src.xy)-age*(0.235+0.16*src.w);
    float radius=max(0.006,fwidth(delta));
    float edge=1.0-smoothstep(0.002,0.012+radius,min(abs(delta),abs(delta+0.059)));
    ripple+=edge*src.w*(1.0-smoothstep(0.13,1.52,age))*smoothstep(0.0,0.09,age);
   }
  }
 }
 float shine=smoothstep(1.34,1.72,film+crest)*0.52+ripple;
 outgoingLight=outgoingLight*(0.83+0.18*crest)+vec3(0.30,0.77,0.82)*glancing*(0.24+0.35*day205);
 outgoingLight+=vec3(0.78,0.99,0.95)*shine*(0.25+0.82*day205);
 diffuseColor.a=clamp(diffuseColor.a+glancing*0.18+0.28*shine,0.0,0.94);
 `
 function material(m,mode){
  const leaves=mode==='leaves',bed=mode==='bed',skin=mode==='surface'||mode==='below'
  m.customProgramCacheKey=()=>mode+'205'
  m.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,field)
   const proj=T.ShaderChunk.project_vertex.replace('mvPosition = modelViewMatrix', (leaves?bent:'')+
    'locus205=(modelMatrix*mvPosition).xyz;\n'+(bed?'bed205=onBed205;\n':'')+
    'mvPosition = modelViewMatrix')
   shader.vertexShader=declarations+
    (leaves?'attribute vec4 anchor205; uniform float breeze205; uniform vec4 robot205,brush205;\n':'')+
    (bed?'attribute float onBed205; varying float bed205;\n':'')+
    shader.vertexShader.replace('#include <project_vertex>',proj)
   shader.fragmentShader=declarations+(skin?'uniform vec4 rings205[8];\n':bed?'varying float bed205;\n':'const float bed205=1.0;\n')+
    shader.fragmentShader.replace('#include <opaque_fragment>',(skin?waterSkin:lightWater)+'\n#include <opaque_fragment>')
  }
  return m
 }
 material(mat,'fauna')
 material(lake.material,'surface')
 material(waves.material,'below')
 const leaf=material(mat.clone(),'leaves'),root=new T.Vector4()
 for(const key of ['log','rock','gem','pine']){
  const m=flora.parts[key]
  m.geometry=m.geometry.clone()
  m.geometry.setAttribute('anchor205',new T.InstancedBufferAttribute(new Float32Array(m.instanceMatrix.count*4),4).setUsage(T.DynamicDrawUsage))
  m.material=leaf
 }
 function anchor(p,y){
  root.set(p.x,y,p.z,isAquatic(p)?-.55:p.flora===8?.07:p.k?.23:p.flora===6?.43:1)
 }
 function bed(mesh,vertices){
  const attr=new Float32Array(mesh.geometry.attributes.position.count)
  attr.fill(1,0,vertices)
  mesh.geometry.setAttribute('onBed205',new T.BufferAttribute(attr,1))
  material(mesh.material,'bed')
 }
 // Each mote gets a fixed offset and drift phase. Only the origin and clock move.
 for(let i=0;i<750;i++){
  const a=i*2.399,r=.14+1.62*Math.sqrt(i/750)
  specks[3*i]=r*Math.cos(a);specks[3*i+1]=(i*.317)%1;specks[3*i+2]=r*Math.sin(a)
 }
 motes.material.onBeforeCompile=shader=>{
  shader.uniforms.clock205=time
  shader.vertexShader='uniform float clock205;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    transformed.y=0.075-fract(position.y-clock205*0.026)*0.94;
    transformed.x+=sin(clock205*.27+position.z*8.0)*.019;`)
 }
 const seaDay=new T.Color(0x4ab5bd),seaNight=new T.Color(0x103d55),silt=new T.Color(0x78855b)
 function dive(depth){
  const murk=clamp(w.garden.haze*.009+.33*(w.env.bloom||0),0,.86)
  const intensity=light*Math.exp(-depth*(.86+murk*1.26))
  seaColor.copy(seaNight).lerp(seaDay,.13+.87*intensity).lerp(silt,murk*.5)
  seaFog.color.copy(seaColor).multiplyScalar(.77)
  seaFog.density=.42+Math.min(.40,depth*.49)+1.1*murk
  hemi.intensity=1.12+1.16*intensity;sun.intensity=.39+1.14*intensity;sun.color.set(0xabf8ff)
  waves.material.color.copy(seaColor).lerp(seaDay,.21+light*.54)
  waves.material.opacity=.39+.1*murk+.14*clamp(depth,0,1)
  motes.position.set(swim.x,0,swim.z)
  motes.material.opacity=.17+.36*intensity
  particles.setDrawRange(0,quality==='fast'?120:[450,275,160][adaptive25.detail])
 }
 function ring(x,z,size=.6){
  if(!water.value)return
  rings[nextRing++%rings.length].set(x,z,elapsed,size)
 }
 function wake(a,x,z,size){
  if(!water.value||elapsed<(wakeAt.get(a)||0))return
  ring(x,z,size)
  wakeAt.set(a,elapsed+.83+(a.id%9)*.061)
 }
 function brush(p,hit){
  brushAt=elapsed
  const x=hit?.x??p.x,z=hit?.z??p.z
  // Bend away from the hand and rebound as it withdraws. Keep the stem
  // anchored to the planted point even when touching an overhanging branch.
  const angle=Math.atan2(x-swim.x,z-swim.z)
  touch.value.set(p.x,p.z,0,angle)
  if(isAquatic(p))ring(x,z)
 }
 function tick(t,sunlight){
  reduced=quiet.matches
  const now=performance.now()/1000,delta=clamp(now-last,0,.075),lakeOn=hasLake()
  wallDelta=delta;last=now;light=day.value=sunlight
  if(lastGlobe!==w||lastGround!==ground){
   lastGlobe=w;lastGround=ground;rainAt=0;wasWet=false
   for(const q of rings)q.z=-100
   brushAt=-20;rx=swim.x;rz=swim.z
  }
  elapsed+=delta;time.value=elapsed
  const fast=quality==='fast'||adaptive25.detail>=1||autoScale<.72,wet=waterView&&lakeOn&&inWater(swim.x,swim.z)
  wind.value=reduced?.011:(w.env.storm?.156:w.env.rainfall?.113:.075)
  sunBeam.value=!lakeOn||fast&&!waterView?0:(reduced?.28:1)*sunlight*(1-.009*w.garden.haze)*(1-.64*(w.env.bloom||0))
  water.value=lakeOn&&!reduced&&(!fast||waterView)?1:0
  if(waterView){
   const distance=Math.hypot(swim.x-rx,swim.z-rz)
   const movement=distance>.30||delta===0?0:clamp(distance/delta,0,1.5)
   pace+=(movement-pace)*(1-Math.exp(-delta*9))
   robot.value.set(swim.x,swim.z,reduced?.08:.55+.48*pace,0)
   const age=elapsed-brushAt
   const contact=Math.max(0,age-.09)
   touch.value.z=contact<1.55?(reduced?.08:.88)*Math.exp(-contact*3.4)*Math.sin(contact*10.6):0
   if(wet&&!wasWet)ring(swim.x,swim.z,1)
   else if(wet&&swim.y>-.1&&pace>.06)wake(robot,swim.x,swim.z,.68)
  }else{
   robot.value.z=pace=0;brushAt=-20;touch.value.z=0
  }
  wasWet=wet;rx=swim.x;rz=swim.z
  if(water.value&&w.env.rainfall&&w.env.temp>0&&w.cells.length&&elapsed>=rainAt){
   const p=w.cells[(rainIndex++*137+47)%w.cells.length]
   ring(p.x,p.z,.38);rainAt=elapsed+.25
  }
 }
 return {tick,anchor,bed,dive,ring,wake,brush,root,rings,
  get elapsed(){return elapsed},get delta(){return wallDelta},get pace(){return pace},
  get daylight(){return light},get reduced(){return reduced},
  get reaching(){return waterView&&!reduced?Math.sin(Math.PI*clamp((elapsed-brushAt)/.68,0,1)):0}}
})()
