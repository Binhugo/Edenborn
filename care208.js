// One short-lived, camera-local arm motion. Only the selected subject's
// rendered parts are sampled. No ecological state, timers or random draws.
const care208=(()=>{
 const V=()=>new T.Vector3(),axis=V().set(0,0,-1),base=V().set(.211,-.176,-.095)
 const invCam=new T.Quaternion(),q=new T.Quaternion(),dir=V(),to=V(),anchor=V(),end=V(),local=V(),temp=V()
 const ray=new T.Ray()
 const sphere=new T.Sphere(V(),1),matrix=new T.Matrix4(),inverse=new T.Matrix4()
 const smooth=x=>(x=clamp(x,0,1),x*x*(3-2*x))
 let cur=null,blend=0,arm=null
 const link=new T.Group()
 // Reuse the same telescoping sleeve, brass ring and joint at every reach.
 const sleeveMesh=new T.BoxGeometry()
 for(const [color,w,h,len,z] of [[0x477b76,.034,.031,.98,0],[0xdde6cb,.048,.044,.41,.305],[0x1c625e,.052,.048,.056,.101],[0xf2ae48,.044,.04,.028,.057],[0x206460,.048,.043,.09,-.426]]){
  const m=new T.Mesh(sleeveMesh,new T.MeshStandardMaterial({color,roughness:.64}))
  m.scale.set(w,h,len);m.position.z=z;link.add(m)
 }
 link.visible=false;arms.add(link)
 // Small faceted hearts, highlights and glints share a single static mesh.
 // All its coordinates are local to the animal, even during a camera turn.
 const xyz=[],rgb=[],tint=new T.Color()
 function tri(a,b,c,color){
  xyz.push(...a,...b,...c);tint.setHex(color)
  for(let j=0;j<3;j++)rgb.push(tint.r,tint.g,tint.b)
 }
 function shape(x,y,r,palette){
  const P=(a,b,z=0)=>[x+r*a,y+r*b,r*z]
  const rim=[[0,.42],[-.29,.74],[-.65,.74],[-.9,.49],[-.9,.12],[-.72,-.19],[0,-.92],[.72,-.19],[.9,.12],[.9,.49],[.65,.74],[.29,.74]]
  for(let i=0;i<rim.length;i++){
   const a=rim[i],b=rim[(i+1)%rim.length]
   tri(P(...a),P(...b),P(0,-.06,.29),palette[i])
   tri(P(...a),P(a[0]*1.075,a[1]*1.09,-.015),P(...b),0xfff1cf)
   tri(P(...b),P(a[0]*1.075,a[1]*1.09,-.015),P(b[0]*1.075,b[1]*1.09,-.015),0xfff1cf)
  }
  tri(P(-.69,.35,.31),P(-.44,.54,.31),P(-.59,.54,.31),0xfffbeb)
  tri(P(-.69,.35,.31),P(-.72,.22,.31),P(-.44,.54,.31),0xfffbeb)
 }
 shape(0,0,1,[0xff8e92,0xffacaa,0xff969b,0xff808a,0xff727e,0xef4b69,0xe94163,0xf95772,0xff7087,0xff8b95,0xff9da0,0xff8289])
 for(const [x,y,s] of [[1.28,.42,.21],[-1.19,-.12,.14],[.64,1.15,.13]]){
  for(const u of [-1,1])for(const v of [-1,1]){tri([x+s*u,y,0],[x,y+.33*s*v,0],[x,y,0],0xffefa2)
    tri([x+s*.34*u,y,0],[x,y+1.5*s*v,0],[x,y,0],0xfff5c8)}
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 const heart=new T.Mesh(geometry,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false}))
 heart.visible=false;scene.add(heart)
 function reset(){cur=null;blend=0;link.visible=heart.visible=false}
 function cautious(a){
  return a.rest20||a.curl20||huntFocus212(a)||reacting213(a)||['休息','孵卵','亲代哺育','吃草','吃树叶','饮水','取食残余','进食猎物','追猎','逃跑','逃离','睡眠'].includes(a.action)
 }
 function canPet(a){
  const motion=wildlife205.pose(a)
  if(cautious(a)||motion?.dodge>.06||motion?.alert>.81)return false
  if(a.dna)return [0,1,4].includes(kind(a))
  return a.k===14||a.k===16||a.k===17
 }
 function label(a){
  if(cautious(a)||!canPet(a)&&(a.dna&&kind(a)!==3||!a.dna&&[14,16,17].includes(a.k)))return '安静陪伴'
  if(!a.dna)return a.k===15?'伸手示意':a.k===18?'伸出手指':'试着轻抚'
  return kind(a)===3?'伸手示意':'试着轻抚'
 }
 // Target a broad surface on the upper head, never the eye, ear or antler.
 // Capture indices only for this gesture. Rebuild if an instance batch moved.
 function parts(c){
  let best=0
  c.main=null;c.parts=[]
  for(const shape of ['cube','rock']){
   const m=life.parts[shape],b=m.instanceMatrix.array
   for(let i=0;i<m.count;i++)if(m.userData.targets[i]===c.a){
    const j=i*16,r=shape==='cube'?.5:1,w=r*Math.hypot(b[j],b[j+1],b[j+2]),h=r*Math.hypot(b[j+4],b[j+5],b[j+6]),l=r*Math.hypot(b[j+8],b[j+9],b[j+10])
    // Minkowski padding for the two small finger pads at grazing angles.
    const limits=shape==='cube'?new T.Box3():null
    const pad=.009
    if(limits){
     limits.max.set(.5+pad/(2*w),.5+pad/(2*h),.5+pad/(2*l))
     limits.min.copy(limits.max).negate()
    }
    const p={m,i,j,r,h,limits}
    c.parts.push(p)
    // Roundish, elevated parts are good candidates. Skip wing tips and tails.
    const score=(w*h*l)**.333*Math.min(w,h,l)/Math.max(w,h,l)*(1+clamp((b[j+13]-robotFloor(c.a.x,c.a.z))*.9,-.1,.85))*(shape==='cube'?1:.7)
    if(score>best){c.main=p;best=score}
   }
  }
 }
 function begin(a,point,plant=false){
  reset()
  if(nature205.reduced)return
  const t=nature205.elapsed
  const pet=!plant&&canPet(a)&&!following&&!jumping&&(precision||nature205.pace<.36)&&
   swim.distanceTo(point)<=petRange25
  cur={a,at:t,plant,pet,point:point.clone(),start:swim.clone(),
    active:false,contact:0,show:0,center:V(),last:V(),now:t}
  if(!plant)parts(cur)
 }
 function press(a){
  if(!cur||cur.stop||cur.a!==a||cur.plant||!cur.pet||(!cur.active&&!cur.show))return 0
  return smooth((nature205.elapsed-cur.at-.31)/.28)*(1-smooth((nature205.elapsed-cur.at-.99)/.38))
 }
 function message(a){
  if(!cur||cur.a!==a||cur.plant||nature205.elapsed-cur.at>1.65)return ''
  if(cur.show&&!cur.stop)return a.dna?['放松耳朵','轻轻侧头','','','低头靠近'][kind(a)]:a.k===14?'轻摆尾巴':a.k===16?'探头轻嗅':'放松眨眼'
  if(cur.stop)return '已收手 · 换个位置再试'
  if(cur.pet)return '慢慢伸手'
  if(cautious(a))return '安静陪伴'
  return ''
 }
 function locate(c,t){
  if(c.plant){
   to.copy(c.point);to.x+=.026*Math.sin((t-.25)*7)
   return true
  }
  if(!c.main||c.parts.some(p=>p.i>=p.m.count||p.m.userData.targets[p.i]!==c.a))parts(c)
  if(!c.main)return false
  const p=c.main
  matrix.fromArray(p.m.instanceMatrix.array,p.j)
  c.center.setFromMatrixPosition(matrix)
  if(c.center.distanceToSquared(swim)>2.85**2)return false
  // Sweep along the fur on the moving model, not along a fixed screen line.
  to.set(.15*p.r,(.92+.07*Math.sin(8*t))*p.r,.48*p.r*Math.cos((t-.32)*7.5)).applyMatrix4(matrix)
  const far=anchor.distanceTo(to)
  ray.origin.copy(anchor);ray.direction.subVectors(to,anchor).normalize()
  let nearest=far
  for(const part of c.parts){
   matrix.fromArray(part.m.instanceMatrix.array,part.j)
   inverse.copy(matrix).invert()
   const hit=localRay.copy(ray).applyMatrix4(inverse)
   if(part.r===1?hit.intersectSphere(sphere,local):hit.intersectBox(part.limits,local)){
    local.applyMatrix4(matrix)
    nearest=Math.min(nearest,anchor.distanceTo(local))
   }
  }
  ray.at(Math.max(.028,nearest-(c.pet?.015:.13)),to)
  return true
 }
 const localRay=new T.Ray()
 function update(hand,fingers){
  heart.visible=link.visible=false;arm=null
  const c=cur
  if(!c)return
  const now=nature205.elapsed,t=now-c.at
  if(t>2.13||!waterView||scenic||dlg.open||nature205.reduced){reset();return}
  const raise=c.pet?smooth(t/.31)*(1-smooth((t-1.13)/.39)):0
  base.set(.211+.054*raise,-.176+.224*raise,-.095)
  invCam.copy(subCam.quaternion).invert()
  anchor.copy(base).add(arms.position).applyQuaternion(subCam.quaternion).add(swim)
  const found=locate(c,t)
  if(!found||c.start.distanceToSquared(swim)>.056||following||c.pet&&(cautious(c.a)||wildlife205.pose(c.a)?.dodge>.1))c.stop??=Math.max(.001,t)
  if(found){
   end.copy(to).sub(swim).applyQuaternion(invCam).sub(arms.position)
   if(end.z>-.17||Math.abs(end.x)>-.65*end.z||Math.abs(end.y)>-.68*end.z)c.stop??=Math.max(.001,t)
   if(!c.stop)c.last.copy(end)
  }
  if(c.stop&&!c.last.lengthSq()){reset();return}
  if(c.show&&found&&!c.stop){
   const age=(now-c.show)/1.04
   if(age<1&&c.center.distanceToSquared(swim)<1.9){
    const dist=c.center.distanceTo(swim),r=dist*Math.tan(subCam.fov*Math.PI/360)/subCam.zoom
    const fade=smooth(age/.18)*(1-smooth((age-.62)/.38))
    heart.visible=true;heart.material.opacity=fade
    heart.scale.setScalar(.62*r*.064*(.7+.3*fade+.17*Math.sin(age*9)))
    heart.quaternion.copy(subCam.quaternion)
    // Keep the bubble in front of tall ears and below the top toolbar.
    heart.position.copy(c.center).sub(swim).applyQuaternion(invCam)
    const top=-heart.position.z*r/dist
    heart.position.x-=top*(.36+.038*Math.sin(age*4))
    heart.position.y=Math.min(top*.66,heart.position.y+Math.min(top*.44,c.main.h*1.3+top*.11)+top*.22*age)
    heart.position.multiplyScalar(.62).applyQuaternion(subCam.quaternion).add(swim)
   }
  }
  const reach=c.plant?.26:.37,leave=c.plant?.51:1.1
  const amount=smooth(t/reach)*(1-smooth((t-leave)/.43))*(c.stop?1-smooth((t-c.stop)/.24):1)
  if(amount<=0){c.active=false;return}
  dir.subVectors(c.last,base)
  const dist=dir.length()
  if(dist<.035)return
  dir.divideScalar(dist)
  const limit=c.plant?.94:c.pet?1.13:.44
  blend=amount
  end.copy(base).addScaledVector(dir,Math.min(limit,Math.max(.18,dist))-.165)
  hand.position.lerp(end,amount)
  hand.position.y+=.037*Math.sin(Math.PI*amount)
  q.setFromUnitVectors(axis,dir)
  hand.quaternion.slerp(q,amount)
  hand.rotateZ((c.plant?-.32:-.68)*amount+.12*Math.sin(t*9)*amount)
  const pinch=.017-(c.pet?.007:.003)*amount
  fingers[0].position.x=-pinch;fingers[1].position.x=pinch
  arm=hand
  c.close=dist<=limit+.006
 }
 // Applied after terrain and finger clearance checks. A shortened arm never
 // awards a heart, and moving away cancels the stroke.
 function finish(scale){
  const c=cur
  if(!c||!arm||!arms.visible)return
  temp.subVectors(arm.position,base)
  const n=temp.length()
  if(n>.049&&blend>.03){
   link.visible=true;link.position.lerpVectors(base,arm.position,.5)
   link.quaternion.setFromUnitVectors(axis,temp.divideScalar(n))
   link.scale.z=n+.016
  }
  c.active=!!(c.pet&&!c.stop&&scale>.974&&blend>.94&&c.close)
  if(c.active){
   c.contact+=nature205.delta
   if(c.contact>.17&&!c.show)c.show=nature205.elapsed
  }else c.contact=0
 }
 // Another animal can walk between the hand and the subject. Test the swept
 // finger rays against the live instance transforms only during an interaction.
 const probes=[V(),V(),V()],rays=probes.map(()=>new T.Ray())
 function limit(scale,hand,fingers){
  if(!cur||nature205.reduced)return scale
  anchor.copy(arms.position).applyQuaternion(subCam.quaternion).add(swim)
  let radius=0
  for(let j=0;j<3;j++){
   const p=probes[j]
   if(j<2){
    p.copy(fingers[j].position);p.z-=.023
    p.applyQuaternion(hand.quaternion).add(hand.position)
   }else p.copy(hand.position)
   p.applyQuaternion(subCam.quaternion)
   const length=p.length()
   rays[j].origin.copy(anchor);rays[j].direction.copy(p).multiplyScalar(1/length)
   rays[j].extent=length;radius=Math.max(radius,length)
  }
  for(const shape of ['cube','rock']){
   const m=life.parts[shape],b=m.instanceMatrix.array
   for(let i=0,idx=0;i<m.count;i++,idx+=16){
    const x=b[idx+12]-anchor.x,y=b[idx+13]-anchor.y,z=b[idx+14]-anchor.z
    const rr=x*x+y*y+z*z
    if(rr>(radius+.54)**2||!m.userData.targets[i])continue
    const a=b[idx]**2+b[idx+1]**2+b[idx+2]**2,
     h=b[idx+4]**2+b[idx+5]**2+b[idx+6]**2,
     l=b[idx+8]**2+b[idx+9]**2+b[idx+10]**2
    if(a*h*l<1e-20)continue
    const same=m.userData.targets[i]===cur.a,margin=same?.004:.012
    const size=(shape==='cube'?.5:1)*Math.sqrt(a+h+l)+margin*2
    if(rr>(radius*scale+size)**2)continue
    let ready=false
    for(const r of rays){
     const vec=r.direction,t=x*vec.x+y*vec.y+z*vec.z
     if(t<0||t>r.extent*scale+size||rr-t*t>size*size)continue
     if(!ready){
      inverse.fromArray(b,idx).invert()
      gate.max.set(.5+margin/Math.sqrt(a),.5+margin/Math.sqrt(h),.5+margin/Math.sqrt(l))
      gate.min.copy(gate.max).negate()
      ready=true
     }
     localRay.copy(r).applyMatrix4(inverse)
     if(shape==='cube'?localRay.intersectBox(gate,local):localRay.intersectSphere(sphere,local)){
      matrix.fromArray(b,idx)
      const dist=anchor.distanceTo(local.applyMatrix4(matrix))
      if(dist<r.extent*scale){
       scale=Math.min(scale,Math.max(.025,(dist-.004)/r.extent))
       if(!same&&scale<.9&&arm&&cur.pet)cur.stop??=Math.max(.001,nature205.elapsed-cur.at)
      }
     }
    }
   }
  }
  return scale
 }
 const gate=new T.Box3()
 return {reset,begin,update,finish,limit,label,press,message,get current(){return cur},get heart(){return heart}}
})()
