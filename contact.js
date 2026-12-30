// Render-space contacts. The biology, path, IDs and save coordinates are untouched.
// Use grid buckets to avoid an all-pairs pass through the animals and forest.
const contact206=(()=>{
 const poses=new WeakMap(),wood=new Map(),bodies=new Map(),active=[]
 let revision=-1,terrain,serial=0,stamp=-1,ratio,curtain,freeze=false
 const key=(x,z)=>Math.floor(x*1.7)+32*Math.floor(z*1.7)
 function bucket(grid,a,pad){
  const r=a.radius+pad
  for(let i=Math.floor((a.x-r)*1.7);i<=Math.floor((a.x+r)*1.7);i++)
  for(let j=Math.floor((a.z-r)*1.7);j<=Math.floor((a.z+r)*1.7);j++){
   const k=i+32*j
   let row=grid.get(k)
   if(!row){row=[];grid.set(k,row)}
   if(grid===bodies&&!row.length)active.push(row)
   row.push(a)
  }
 }
 function begin(){
  freeze=!waterView&&revision===plantRevision&&terrain===ground&&w.day===stamp&&ratio===blend&&curtain===w.evo.divider
  ratio=blend;stamp=waterView?-1:w.day;curtain=w.evo.divider
  serial++
  for(const list of active)list.length=0
  active.length=0
  if(revision===plantRevision&&terrain===ground)return
  revision=plantRevision;terrain=ground;wood.clear()
  for(const mesh of [flora.parts.log,scenery.parts.rock,flora.parts.pine,flora.parts.rock]){
   const trunks=mesh===flora.parts.log,pine=mesh===flora.parts.pine,crown=pine||mesh===flora.parts.rock,m=mesh.instanceMatrix.array
   for(let i=0;i<mesh.count;i++){
    const j=i*16,x=m[j+12],z=m[j+14],y=m[j+13]
    const h=Math.abs(m[j+5]),radius=Math.max(Math.hypot(m[j],m[j+2]),Math.hypot(m[j+8],m[j+10]))
    if(crown){
     if(!mesh.userData.targets[i]?.k||radius<.09)continue
     const lift=pine?h*.5:h
     bucket(wood,{x,z,radius,top:y+lift,bottom:y-lift,crown:true,pine},.42)
     continue
    }
    if(trunks?!mesh.userData.targets[i]?.k||h<radius*1.25:y+h-robotFloor(x,z)<.086)continue
    bucket(wood,{x,z,radius:trunks?radius:.9*radius,top:y+(trunks?.5:1)*h,bottom:y-h,trunks},.48)
   }
  }
 }
 function place(a,x,z,dir,s,patch=false){
  const id=patch?a.k:kind(a),deer=!patch&&id===4,duck=!patch&&id===3
  const radius=s*(patch?.106:deer?.219:id===1?.171:duck?.184:.145)
  const now=nature205.elapsed
  let p=poses.get(a)
  if(!p){p={};poses.set(a,p)}
  if(freeze&&!p.sliding&&p.serial===serial-1&&x===p.srcX&&z===p.srcZ&&dir===p.dir&&radius===p.radius){
   p.serial=serial
   bucket(bodies,p,.34)
   return p
  }
  const continuous=p.terrain===terrain&&p.curtain===curtain&&p.serial===serial-1&&now-p.last<.34&&(p.srcX-x)**2+(p.srcZ-z)**2<.0144
  const carry=continuous?Math.exp(-3.25*(now-p.last)):0
  let u=x,v=z
  if(carry){u+=(p.x-p.srcX)*carry;v+=(p.z-p.srcZ)*carry}
  const span=s*(patch?.055:deer?.27:duck?.112:.125)
  const sx=span*Math.sin(dir),sz=span*Math.cos(dir)
  const flank=radius*(deer?1.14:.96),base=robotFloor(x,z)
  // Project the centre of the torso with the same slope and resting pose
  // as the visible model. Heights here are relative to the candidate ground.
  const low=a.action==='休息'
  const body=s*(deer?(low?.267:.358):patch?.088:low?.141:.151)
  const neck=s*(deer?.31:patch?.067:.108)
  let height=duck?.077+.096*s:base+body
  function crownWidth(b,headY=height+neck){
   if(headY+radius*.55<b.bottom||headY-radius*.48>b.top)return 0
   const f=clamp((headY-b.bottom)/(b.top-b.bottom),0,1)
   return b.radius*(b.pine?1-f:Math.sqrt(Math.max(.03,4*f*(1-f)))*.9)
  }
  const side=w.evo.divider?(a.x<0?-1:1):0
  // Keep this motion local. A litter can share a den but it cannot be
  // displaced to a different island or through an experimental divider.
  const travel=Math.max(.21,s*(deer?.64:duck?.54:.47))
  function separate(X,Z,r,head){
   const dx=u-X+(head?sx:0),dz=v-Z+(head?sz:0)
   const q=dx*dx+dz*dz
   if(q>=r*r)return
   if(q<1e-9){
    const h=dir+1.571*(a.id%2?1:-1)
    u+=Math.sin(h)*r;v+=Math.cos(h)*r
   }else{
    const f=r/Math.sqrt(q)-1
    u+=dx*f;v+=dz*f
   }
  }
  let offsetX=0,offsetZ=0
  function slope(){
   if(duck)return
   const d=s*(deer?.18:patch?.085:.11)
   if(p.terrain!==terrain||p.fx!==u||p.fz!==v||p.fd!==d){
    p.fx=u;p.fz=v;p.fd=d
    p.left=robotFloor(u-d,v);p.right=robotFloor(u+d,v)
    p.back=robotFloor(u,v-d);p.front=robotFloor(u,v+d)
   }
   const dx=p.left-p.right,dz=p.back-p.front
   const grad=dx*dx+dz*dz,vertical=Math.max(4*d*d,grad*.5184)
   const q=body/Math.sqrt(grad+vertical)
   height=(u===x&&v===z?base:robotFloor(u,v))+q*Math.sqrt(vertical)
   offsetX=dx*q;offsetZ=dz*q
  }
  let constrained=false
  for(let n=0;n<5;n++){
   const a0=u,b0=v
   const list=bodies.get(key(u,v))
   const trunks=wood.get(key(u,v))
   // Also store the tilt of a lone animal so the next one can avoid it.
   slope()
   if(list)for(const b of list){
    if(Math.abs(height-b.y)>radius+b.radius)continue
    separate(b.bx-offsetX,b.bz-offsetZ,radius+b.radius,false)
   }
   if(waterView&&!following&&Math.abs(swim.y-height)<radius+(deer?.35:.17)*s){
    separate(swim.x,swim.z,radius+.061,false)
    separate(swim.x,swim.z,flank+.058,true)
   }
   if(trunks)for(const b of trunks){
    if(b.crown){
     const r=crownWidth(b)
     if(r)separate(b.x-offsetX,b.z-offsetZ,r+.57*radius,true)
     const bodyR=crownWidth(b,height)
     if(bodyR)separate(b.x-offsetX,b.z-offsetZ,bodyR+.61*radius,false)
     continue
    }
    if(!b.trunks&&(height+radius<b.bottom||height-radius>b.top+.055))continue
    separate(b.x-offsetX,b.z-offsetZ,radius+b.radius+.012,false)
    separate(b.x-offsetX,b.z-offsetZ,flank+b.radius,true)
   }
   if(side)u=side*Math.max(u*side,radius+.015-side*offsetX,radius*.76-sx*side-side*offsetX)
   if(u===a0&&v===b0)break
   constrained=true
   const length=Math.hypot(u-x,v-z)
   if(length>travel){u=x+(u-x)*travel/length;v=z+(v-z)*travel/length}
   const bed=robotFloor(u,v)
   if(u*u+v*v>19.16||Math.abs(bed-base)>.29||(duck?bed>-.032:hasLake()&&bed<.13)){
    // Try to slide along the shoreline instead of stepping into the water.
    let ok=false
    for(const flip of [1,-1]){
     const X=x-(v-z)*flip,Z=z+(u-x)*flip
     const y=robotFloor(X,Z)
     if(X*X+Z*Z>19.16||side&&side*X<radius||Math.abs(y-base)>.29||(duck?y>-.032:hasLake()&&y<.13))continue
     u=X;v=Z;ok=true;break
    }
    if(!ok){u=x;v=z;break}
   }
  }
  // An animal wedged between two trunks or on a narrow bank may not
  // slide along either normal. Only search nearby when still intersecting.
  function penalty(){
   let weight=0
   const bx=u+offsetX,bz=v+offsetZ
   if(side&&(u*side<.02||bx*side<radius*.77))weight+=bx*side<.045?60:6
   const trunk=wood.get(key(u,v))
   if(trunk)for(const b of trunk){
    if(b.crown){
     const r=crownWidth(b)
     if(r&&(bx+sx-b.x)**2+(bz+sz-b.z)**2<(r+.36*radius)**2)weight+=.35
     const bodyR=crownWidth(b,height)
     if(bodyR){
      const gap=(bx-b.x)**2+(bz-b.z)**2
      if(gap<bodyR*bodyR&&height>=b.bottom&&height<=b.top)weight+=3
      else if(gap<(bodyR+.49*radius)**2)weight+=.5
     }
     continue
    }
    if(!b.trunks&&(height+radius<b.bottom||height-radius>b.top+.055))continue
    if((bx-b.x)**2+(bz-b.z)**2<(radius+b.radius)**2)weight+=8
    if((bx+sx-b.x)**2+(bz+sz-b.z)**2<(radius*.8+b.radius)**2)weight++
   }
   const mates=bodies.get(key(u,v))
   if(mates)for(const b of mates){
    if(Math.abs(height-b.y)>radius+b.radius)continue
    const gap=((bx-b.bx)**2+(bz-b.bz)**2)/(radius+b.radius)**2
    if(gap<.83)weight+=(gap<.40?8:1)+4*(.83-gap)
   }
   if(waterView&&!following&&Math.abs(swim.y-height)<radius+.17*s&&(bx-swim.x)**2+(bz-swim.z)**2<(radius+.04)**2)weight+=4
   return weight
  }
  if(constrained){
   slope()
   let score=penalty()
   if(score){
    let U=u,V=v
    const phase=Math.atan2(u-x,v-z),start=Math.min(travel*.6,Math.hypot(u-x,v-z))
    // Only hard conflicts get an outer ring. Avoid a large displacement
    // just to improve clearance from foliage.
    for(let i=1;i<=(score>=1?60:34)&&score;i++){
     const angle=phase+i*2.39996
     const d=i>34?travel*(1+.012*(i-34)):start+(travel-start)*i/34
     u=x+d*Math.sin(angle);v=z+d*Math.cos(angle)
     if(u*u+v*v>19.16||side&&side*u<.02)continue
     const h=robotFloor(u,v)
     if(Math.abs(h-base)>.29+.52*d||(duck?h>-.032:hasLake()&&h<.13))continue
     const mid=robotFloor((u+x)*.5,(v+z)*.5)
     if(duck?mid>-.014:hasLake()&&mid<.115)continue
     slope()
     const c=penalty()
     if(c<score){U=u;V=v;score=c}
    }
    u=U;v=V;slope()
   }
  }
  // A solver may suddenly prefer the opposite side of a trunk. Move
  // along a clear tangent rather than crossing it in a single frame.
  p.sliding=false
  if(continuous){
   const dx=u-p.x,dz=v-p.z
   const stride=1.65*Math.hypot(x-p.srcX,z-p.srcZ)+s*(.009+.62*Math.min(.08,now-p.last))
   if(dx*dx+dz*dz>stride*stride){
    const angle=Math.atan2(dx,dz)
    p.sliding=true
    let score=Infinity,U=u,V=v
    for(const turn of [0,.53,-.53,1.08,-1.08,1.57,-1.57,2.18,-2.18,Math.PI,null]){
     u=turn===null?p.x:p.x+Math.sin(angle+turn)*stride
     v=turn===null?p.z:p.z+Math.cos(angle+turn)*stride
     if(u*u+v*v>19.16||side&&u*side<=0)continue
     const bed=robotFloor(u,v)
     if(duck?bed>-.013:hasLake()&&bed<.115)continue
     slope()
     const loss=penalty()+(turn===null?.22:.12*(1-Math.cos(turn)))+.035*Math.hypot(u-x,v-z)/travel
     if(loss<score){score=loss;U=u;V=v}
     if(turn===0&&loss<.08)break
    }
    u=U;v=V;slope()
   }
  }
  p.x=u;p.z=v;p.y=height;p.srcX=x;p.srcZ=z;p.radius=radius
  p.bx=u+offsetX;p.bz=v+offsetZ
  p.terrain=terrain;p.curtain=curtain;p.last=now;p.serial=serial;p.dir=dir
  bucket(bodies,p,.34)
  return p
 }
 function pose(a){
  const p=poses.get(a)
  return p?.serial===serial&&p.terrain===ground?p:null
 }
 // Treat each school as one visual envelope. At a bank, steer the
 // envelope towards deeper water, then fit it into the local water column.
 // No simulation agent moves. Reuse unchanged fits across animation frames.
 const pools=new WeakMap()
 const rim=Array.from({length:12},(_,i)=>[Math.sin(i*Math.PI/6),Math.cos(i*Math.PI/6)])
 function swimmer(a,x,y,z,s){
  let p=pools.get(a)
  if(!p){p={};pools.set(a,p)}
  const k=a.k
  if(p.terrain!==terrain||p.srcX!==x||p.srcZ!==z||p.size!==s||p.divider!==w.evo.divider||p.kind!==k){
   const radius=k===22?.368:k===23?.358:k===25?.155:k===5?.142:k===7?.248:k===11?.193:.219
   const half=k===22?.124:k===23?.122:k===25?.059:k===5?.028:k===7?.053:k===11?.051:.062
   let u=x,v=z,size=s,lo=0,hi=0
   const side=w.evo.divider?(a.x<0?-1:1):0
   // A school may compress to a smaller radius in an isolated puddle.
   for(let attempt=0;attempt<24;attempt++){
    const r=radius*size
    let highest=robotFloor(u,v),dx=0,dz=0
    for(const [du,dv] of rim){
     const floor=robotFloor(u+du*r,v+dv*r)
     const over=Math.max(0,floor+half*size*2+.015-waterline)
     dx-=du*over;dz-=dv*over
     highest=Math.max(highest,floor)
    }
    lo=highest+half*size+.012;hi=waterline-half*size-.003
    if(lo<=hi)break
    const slope=Math.hypot(dx,dz)
    if(attempt<18&&slope>.001){
     const step=clamp((lo-hi)*.72,.027,.112)/slope
     const X=u+step*dx,Z=v+step*dz
     if((!side||X*side>0)&&Math.hypot(X-x,Z-z)<.36*s&&inWater(X,Z)&&robotFloor(X,Z)<=highest){
      u=X;v=Z;continue
     }
    }
    size*=.78
   }
   Object.assign(p,{terrain,srcX:x,srcZ:z,size:s,divider:w.evo.divider,kind:k,x:u,z:v,s:size,lo,hi})
  }
  p.y=clamp(y,p.lo,p.hi);p.serial=serial
  poses.set(a,p)
  return p
 }
 return {begin,place,pose,swimmer}
})()


// Coarse sphere/FOV test before expanding each animal into a dozen meshes.
// Angles are calculated once. Leave headroom for bank motion and a following
// camera advancing later in the same frame. Never skip a watched animal.
const window206=(()=>{
 let sn,cs,up,flat,h,v,padH,padV,margin,mode=0
 function prepare(){
  mode=0
  if(!waterView){
   if(zoom>1.85&&!watchAnimal)mode=2
   return
  }
  mode=1
  sn=Math.sin(diveYaw);cs=Math.cos(diveYaw)
  up=Math.sin(divePitch);flat=Math.cos(divePitch)
  v=Math.tan(subCam.fov*Math.PI/360)/subCam.zoom;h=v*innerWidth/innerHeight
  padH=Math.sqrt(1+h*h);padV=Math.sqrt(1+v*v)
  margin=following?.48:.11
 }
 function outside(x,y,z,r){
  if(!mode)return false
  if(mode===2){
   const e=cam.matrixWorld.elements
   return Math.abs(x*e[0]+y*e[1]+z*e[2]-e[0]*panX-e[2]*panZ)>cam.right+r||
    Math.abs((x-panX)*e[4]+y*e[5]+(z-panZ)*e[6])>cam.top+r
  }
  x-=swim.x;y-=swim.y;z-=swim.z
  const along=sn*x+cs*z,d=along*flat+y*up
  r+=margin
  if(d < -r)return true
  return Math.abs(cs*x-sn*z)>d*h+r*padH||Math.abs(y*flat-up*along)>d*v+r*padV
 }
 return {prepare,outside,get clipped(){return !!mode}}
})()
