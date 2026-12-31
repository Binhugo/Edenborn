// Local visual time and weak keys. Off-screen stations, controls and rehearsal
// copies must not generate sound or leave models in the live globe.
const lifeFX211=(()=>{
 let owner,now=0,meals=new WeakMap(),remaining=0
 const queued=new Map(),endings=[]
 const axis=new T.Vector3(),matrix=new T.Matrix4(),relative=new T.Matrix4(),tint=new T.Color()
 const endColor=new T.Color(0xfff2c9),mouth=new T.Vector3()
 const foliage=[0x79b341,0xdcee80,0xb4d350],flake=[0xf5bd6c,0xffedb5,0xb57c52],bubble=[0xc3f6ee,0x83e2e1,0xedfff3]
 function reset(){
  owner=w;now=0;meals=new WeakMap();queued.clear();endings.length=0
  soundscape205.stopAnimals()
 }
 function visible(a){
  return owner===w&&!document.hidden&&!dlg.open&&(a.dna||a.k!==4&&a.k!==13)
 }
 function wetBody(a){return a.dna?a.wild&&a.k!==2:a.k!==24&&aquaticTaxon(a.k)}
 function eat(a){
  if(!visible(a))return
  const start=meals.get(a)
  if(start!==undefined&&now-start<.96+(a.id%7)*.085)return
  meals.set(a,now)
  if(waterView)soundscape205.animal(a,wetBody(a)?'gulp':a.dna&&kind(a)===1||!a.dna&&[15,18,24].includes(a.k)?'snap':'nibble')
 }
 function strike(a){
  const age=now-meals.get(a)
  return age>0&&age<.68?Math.sin(age*4.62)**2*(nature205.reduced?.3:1):0
 }
 function bite(a){
  const t=now-meals.get(a)
  if(!(t>=0&&t<.68))return 0
  const pulse=Math.sin(t*14.2)
  return (.34+.66*pulse*pulse)*Math.sin(t*4.62)*(nature205.reduced?.3:1)
 }
 // Draw a few flecks at the animated muzzle, never at the food's remote centre.
 function crumbs(d,a,x,y,z,r,s,atMouth=false){
  if(remaining<=0||nature205.reduced)return
  const age=now-meals.get(a)
  if(!(age>=0&&age<.61))return
  if(waterView&&(x-swim.x)**2+(z-swim.z)**2>8)return
  if(!waterView&&s*diam*zoom<340)return
  const wet=wetBody(a)||!a.dna&&a.k===24&&strike(a)>.64,sr=Math.sin(r),cr=Math.cos(r)
  if(atMouth&&inclined202){
   mouth.set(x,y,z).sub(contact202).applyQuaternion(tilt202).add(contact202)
   x=mouth.x;y=mouth.y+(walker206?.rise||0);z=mouth.z
  }else if(!atMouth){
   const k=a.k
   if(k>=22)s*=faunaScale202[k-14]
   let reach=k===22?.262+.014*bite(a):k===23?.308:k===25?.178:k>=14?.135:.055
   let rise=k===22?.046-.051*bite(a):k===23?-.018:k===25?.013:.023
   if(k===24){
    const angle=.26+.90*strike(a)
    reach=.303*Math.cos(angle)+.131*Math.sin(angle)
    rise=.131*Math.cos(angle)-.303*Math.sin(angle)
   }
   x+=s*reach*sr;z+=s*reach*cr;y+=s*rise
   if(k<14)s*=.55
  }
  const colors=wet?bubble:a.dna?kind(a)===1?flake:foliage:[1,9,14,16,17].includes(a.k)?foliage:flake
  remaining--
  const surface=wet&&y>=waterline-.008*s
  for(let i=0;i<5;i++){
   const f=(age-.051*i)/.38
   if(f<=0||f>=1)continue
   const dx=(i%2?1:-1)*(.025+.024*i)*f,forward=.045*f*Math.sin(i*7+a.id)
   const dy=wet?.114*f:(.22+.056*(i%3)-.39*f)*f
   const size=(.016+.003*(i%3))*Math.sin(Math.PI*f)**.5*s
   const u=x+s*(dx*cr+forward*sr),v=z+s*(forward*cr-dx*sr)
   const floor=robotFloor(u,v)+size*.87
   const height=Math.max(floor,y+s*dy)
   if(wet&&!surface&&height+size*.5>waterline)continue
   d(wet?'gem':'cube',colors[i%3],u,height,v,size,wet?size:size*.64,size,i+f*4,r+i,f*6)
  }
 }
 function die(a){
  if(!visible(a)||queued.has(a))return
  meals.delete(a)
  const wet=wetBody(a)
  if(waterView)soundscape205.animal(a,wet?'sink':'settle',true)
  if(queued.size>=8)return
  queued.set(a,{at:now,wet,dir:a.dir??a.dir20??0,id:a.id,parts:[],weight:0,x:0,y:0,z:0,size:0})
 }
 // Snapshot only the individual that disappeared, before the batch is reused.
 // The transition inherits its actual colour, pose, water depth and contact correction.
 function capture(){
  remaining=quality==='fast'?9:18-4*adaptive25.detail
  if(!queued.size)return
  for(const [shape,m] of Object.entries(life.parts)){
   if(!m.count||shape==='shade')continue
   const owners=m.userData.targets
   for(let i=0;i<m.count;i++){
    const tag=owners[i]
    if(!tag)continue
    const end=queued.get(tag)
    if(!end||end.parts.length>=56)continue
    const mat=new T.Matrix4(),pigment=new T.Color()
    m.getMatrixAt(i,mat);m.getColorAt(i,pigment)
    const e=mat.elements,span=mat.getMaxScaleOnAxis(),weight=span**3
    end.x+=weight*e[12];end.y+=weight*e[13];end.z+=weight*e[14]
    end.weight+=weight;end.size=Math.max(end.size,span)
    end.parts.push({m,mat,pigment})
   }
  }
  for(const f of queued.values()){
   if(!f.weight)continue
   f.x/=f.weight;f.y/=f.weight;f.z/=f.weight
   f.floor=robotFloor(f.x,f.z)
   for(const p of f.parts){
    const e=p.mat.elements
    e[12]-=f.x;e[13]-=f.y;e[14]-=f.z
   }
   if(endings.length===8)endings.shift()
   endings.push(f)
   if(f.wet&&Math.abs(f.y)<.125)nature205.ring(f.x,f.z,.36)
  }
  queued.clear()
 }
 function finish(d){
  for(let j=endings.length-1;j>=0;j--){
   const f=endings[j],age=now-f.at
   if(age>=1.16){endings.splice(j,1);continue}
   const u=clamp(age/.57,0,1),turn=u*u*(3-2*u),quiet=nature205.reduced
   const s=1-clamp((age-.39)/.39,0,1)**2
   const base=f.wet?Math.max(f.floor+.028,f.y-f.size*turn*.25):f.y
   if(s>0){
    axis.set(Math.sin(f.dir),0,Math.cos(f.dir))
    matrix.makeRotationAxis(axis,(quiet?0:1.36)*turn*(f.id%2?1:-1)).scale(mouth.setScalar(s))
    let lift=0
    if(!f.wet&&turn>0){
     let bottom=Infinity
     for(const p of f.parts){
      const e=relative.multiplyMatrices(matrix,p.mat).elements
      const r=p.m===life.parts.cube?.5:1
      bottom=Math.min(bottom,e[13]-r*(Math.abs(e[1])+Math.abs(e[5])+Math.abs(e[9])))
     }
     lift=clamp(f.floor-base-bottom,-f.size*.52,f.size*.45)*Math.min(1,5*turn)
    }
    matrix.setPosition(f.x,base+lift,f.z)
    for(const p of f.parts){
     const m=p.m
     if(m.count>=m.instanceMatrix.count)continue
     m.userData.targets[m.count]=null
     m.setMatrixAt(m.count,relative.multiplyMatrices(matrix,p.mat))
     m.setColorAt(m.count++,tint.copy(p.pigment).lerp(endColor,.48*(1-s)))
    }
   }
   if(quiet||age<.38)continue
   const count=quality==='fast'?6:11
   for(let i=0;i<count;i++){
    const h=(age-.38-.019*i)/.57
    if(h<=0||h>=1)continue
    const angle=f.id+i*2.4,rad=f.size*(.24+h*.61),sz=f.size*(i%2?.082:.122)*Math.sin(h*Math.PI)
    const y=base+f.size*h*(f.wet?1.4:.85+.1*(i%3))
    d(f.wet?'gem':'cube',f.wet?bubble[i%3]:i%3===0?0xf6d48b:0xffffe9,
     f.x+rad*Math.sin(angle),y,f.z+rad*Math.cos(angle),sz,sz,sz,h*3,angle,i+h)
   }
  }
 }
 return {reset,advance:dt=>{now+=dt},eat,bite,strike,crumbs,die,capture,finish,get fading(){return endings.length}}
})()
