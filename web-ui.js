function networkDiagram(rows){
 if(!rows.length)return '<div class="emptyWeb"><b>等待第一条生态联系</b><p>在造景台种植野花和三叶草，随后引入野蜂、蚜虫和瓢虫。恢复运行后，图中会出现实际取食和传粉记录。</p></div>'
 const labels=[...new Set(rows.flatMap(r=>r.slice(0,2)))]
 const rank=n=>{
 const k=taxa.findIndex(t=>t[0]===n)
 if(n==='铵态氮')return 2
 if(['枯落物','水藻','底泥有机物'].includes(n)||tolerances.slice(7).some(t=>t[0]===n))return 0
 if(k>=0)return [22,23,24].includes(k)?3:[2,8,11,15,18,19,20,25].includes(k)?2:1
 const animal=w.evo.nodes.find(a=>a.name===n)
 return [0,4].includes(animal?.root)?1:2
 }
 const cols=[[],[],[],[]]
 for(const name of labels)cols[rank(name)].push(name)
 if(!cols[3].length)cols.pop()
 const h=Math.max(176,Math.max(...cols.map(c=>c.length))*43+38)
 const pos=new Map()
 let nodes=''
 const colors=['#385f39','#146965','#845327','#286687']
 cols.forEach((col,j)=>{
 const x=90+j*520/(cols.length-1)
 nodes+='<text x="'+x+'" y="18" fill="#687d70" font-size="12">'+['植物与碎屑','初级消费者与分解者','捕食、杂食与矿化','食鱼动物'][j]+'</text>'
 col.forEach((n,i)=>{
 const y=30+(h-30)*(i+.5)/col.length
 pos.set(n,[x,y])
 nodes+='<g data-spec="'+labels.indexOf(n)+'" style="cursor:pointer"><rect x="'+(x-73)+'" y="'+(y-16)+'" width="146" height="32" rx="11" fill="'+colors[j]+'"/><text x="'+x+'" y="'+(y+5)+'" fill="white" font-size="14">'+escapeText(n.length>9?n.slice(0,8)+'…':n)+'</text></g>'
 })
 })
 const links=rows.map(([a,b,t,n])=>{
 let [x,y]=pos.get(a),[u,v]=pos.get(b),dir=Math.sign(u-x)||(x>350?-1:1)
 const col=t==='传粉'?'#d28a22':t==='取食'?'#4a9280':t==='矿化'||t==='死亡'||t==='捕食残余'?'#9f6842':'#8063bf'
 if(t==='传粉'){y+=8;v+=8}
 const start=x+dir*74,end=u-(u===x?-dir:dir)*79,bend=dir*(u===x?42:Math.min(64,Math.abs(end-start)*.55))
 return '<path d="M'+start+' '+y+' C'+(start+bend)+' '+y+' '+(end+(u===x?bend:-bend))+' '+v+' '+end+' '+v+'" stroke="'+col+'" fill="none" stroke-width="'+Math.min(4,1.5+Math.sqrt(n)*.65)+'" '+(t==='取食'?'':'stroke-dasharray="5 3"')+' marker-end="url(#edge)"><title>'+escapeText(a+' → '+b+' · '+t+' '+n.toFixed(2))+'</title></path>'
 }).join('')
 return '<svg class="foodChart" viewBox="0 0 700 '+h+'" text-anchor="middle"><defs><marker id="edge" refX="6" refY="3" markerWidth="7" markerHeight="6" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0 L7 3 L0 6Z" fill="#57746b"/></marker></defs>'+links+nodes+'</svg>'
}
function foodPanel(tab=0,focus=''){
 const m=bioMetrics(),locked=w.closed||w.pending||w.report
 const allRows=Object.entries(networkFlows()).map(([key,n])=>[...key.split('|'),n]).sort((a,b)=>b[3]-a[3])
 const rows=allRows.filter(r=>!focus||r.slice(0,2).includes(focus))
 const names=[...new Set(rows.flatMap(r=>r.slice(0,2)))]
 let content=''
 if(tab===0){
 content='<p>最近 3 个完整日及今天 · 实线从食物指向摄食者，橙色虚线为传粉，紫色为变态或繁殖，棕色为死亡、捕食残余或矿化。点击物种筛选。</p>'+(focus?'<button id="webClear">显示全部 · '+escapeText(focus)+'</button>':'')+networkDiagram(rows)
 if(rows.length)content+='<table><tr><th>来源</th><th>去向</th><th>关系</th><th>累计量</th></tr>'+rows.map(([a,b,t,n])=>'<tr><td>'+escapeText(a)+'</td><td>'+escapeText(b)+'</td><td>'+t+'</td><td>'+(t==='传粉'?n+' 次':n.toFixed(3))+'</td></tr>').join('')+'</table>'
 }
 if(tab===1)content='<p>'+(locked?'封闭或结算期间仅可查看。':'点击卡片，随后在球内选择投放位置。每次引入 0.8 单位生物量。')+'　◆ '+w.funds+'　温度单位 °C</p><div class="ggrid">'+taxa.map(([n,type,l,h,a,b,c,tip],k)=>'<button class="gcard" data-release="'+k+'" style="--tone:'+ (aquaticTaxon(k)?'#4a99b1':k===3||k===4?'#9d755a':'#478b5d')+'" '+(locked||w.funds<c?'disabled':'')+'><b>'+n+'<em>◆ '+c+'</em></b><span>'+type+' · '+l+'–'+h+'°</span><span>'+(airHunter211(k)?'空气呼吸 · 岸边水域':aquaticTaxon(k)?'溶氧 ≥ '+a+'%':(k===3||k===4?'土水 ':'湿度 ')+a+'–'+b+(k===3||k===4?'':'%'))+'</span><span>'+tip+'</span></button>').join('')+'</div>'
 if(tab===2){
 const data=w.web.days
 content='<p>本表按局部种群统计。折线为最近 14 天的生物量，每行独立缩放。蝌蚪和成蛙合计一种。</p><table><tr><th>种群</th><th>生物量</th><th>变化</th><th>当前限制</th></tr>'+taxa.map(([name],k)=>{
 const group=w.web.patches.filter(a=>a.k===k)
 const v=data.map(x=>x.mass[k]??0).concat(webMass(k))
 const points=v.map((n,i)=>i*110/Math.max(1,v.length-1)+','+(25-23*n/Math.max(.1,...v))).join(' ')
 return '<tr><td>'+name+'</td><td>'+webMass(k).toFixed(2)+'</td><td><svg width="100" height="28" viewBox="0 0 110 28"><polyline points="'+points+'" stroke="#267967" stroke-width="2" fill="none"/></svg></td><td>'+(group.length?[...new Set(group.map(a=>a.reason))].join(' / '):v.some(Boolean)?'已消失':'未引入')+'</td></tr>'
 }).join('')+'</table><p>香农指数和均匀度按各物种生物量占比计算。丰富度相同的生态球，单一物种占比越高，均匀度越低。</p>'
 }
 if(tab===3)content='<h3>食物网观察 · 12 天</h3><p>维持植物或水藻，以及至少三种小型生物。其中需有初级消费者，并保留蚯蚓、腐生真菌、水虱或水生真菌之一。主界面选择「食物网观察」后封闭。</p><div class="box"><b>草甸观察</b><p>先种野花和三叶草，再放野蜂、蚜虫、腐生真菌。等蚜虫建立种群后，引入瓢虫。观察传粉、取食和捕食是否持续。</p></div><div class="box"><b>浅水观察</b><p>先注水并引藻，再栽水草。引入水蚤、水虱与水生真菌，待水蚤充足再少量引入仰泳蝽。岸边留出湿润草地和昆虫。蝌蚪需要足够食物和适宜水质才能变态。</p></div><div class="box"><b>谁会吃鱼和鸭？</b><p>水蚤繁盛后再引入青鳉或斑马鱼，用成片水草给小鱼留出藏身处。等鱼群能稳定繁殖，再少量引入一种食鱼动物。欧亚水獭偶尔捕鸭，大型白斑狗鱼也能捕幼鸭。普通翠鸟主要在清水中捕小鱼。点击联系图中的物种，查看实际吃了什么。</p></div><div class="box"><b>碎屑循环</b><p>植物凋落及生物死亡产生有机碎屑。蚯蚓和真菌利用碎屑，呼吸与矿化将养分送回环境。未引入时仍有基础分解。</p></div><p>研究证据看物种丰富度、摄食联系、均匀度与近 8 天的稳定性。温湿度范围、种群大小与时间均为游戏简化值。</p>'
 if(tab===4)content=carryingTable()
 if(hasLake()&&[1,2,4].includes(tab)){
  const food=webMass(5)+w.web.patches.reduce((n,a)=>n+(a.k===7&&a.age<2?a.b:0),0)
  const nursery=w.web.patches.some(a=>(a.k===20||a.k===23||a.k===25)&&a.grow214<.52)
  const msg=wetOxygen()<55?'溶氧偏低，先减少有机物负荷，暂缓添加分解者。':nursery?'幼鱼也需要水蚤。先观察幼鱼摄食和水蚤变化，暂缓增加仰泳蝽。':food<Math.max(1.6,webMass(11)*3)?'先补充水藻与水蚤，待猎物群稳定再放仰泳蝽。':waterLitter()<1?'沉水碎屑较少，暂缓增加水虱和水生真菌。':'猎物与碎屑充足，可在水蚤附近少量引入仰泳蝽。'
  const hunters=[22,23,24].filter(k=>webMass(k)>.01).map(webName),shoal=webMass(20)+webMass(25)
  if(hunters.length||shoal>.01||w.pond.some(p=>p.k<2)){
   const prey=[...new Set(allRows.filter(([,to,type])=>type==='取食'&&hunters.includes(to)).map(([from])=>from))]
   const note=hunters.length?(prey.length?'近期猎物 · '+escapeText(prey.join('、')):'近期未见捕食记录，先核对生长阶段与当地食源。'):!enabledLife(128)?'当前模式保护锦鲤和鸭。先养稳青鳉或斑马鱼，再引入食鱼动物。':'等小鱼稳定繁殖，再少量引入一种食鱼动物。'
   content='<div class="box"><b>食鱼动物</b>　'+(hunters.join('、')||'尚未引入')+'<p>青鳉与斑马鱼生物量 '+shoal.toFixed(1)+' · '+note+'</p>'+(tab===1?'':lakePanel214())+'</div>'+content
  }
  content='<div class="box"><b>浅水食物链</b>　猎物 '+food.toFixed(1)+' · 仰泳蝽 '+webMass(11).toFixed(1)+' · 底泥有机物 '+waterLitter().toFixed(1)+'<p>'+msg+'</p></div>'+content
 }
 if(tab!==4&&(tab===1||tab===2||webMass(2)||w.study.active?.targets.includes('t1')))content='<div class="box"><b>蚜虫与瓢虫</b><p>'+aphidGuide()+'</p></div>'+content
 wide('食物网 · '+sceneName(),'<div class="gardenHead"><div>物种数<b>'+m.rich+'</b></div><div>香农指数<b>'+m.H+'</b></div><div>均匀度<b>'+m.even+'%</b></div><div>近期联系<b>'+allRows.length+'</b></div></div><div class="gTabs">'+['联系图','引入生物','种群监测','观察指南','搭配建议'].map((n,i)=>'<button data-web="'+i+'" class="'+(i===tab?'chosen':'')+'">'+n+'</button>').join('')+'</div>'+content,{种植:()=>studio(2),环境台:climateConsole})
 all('[data-web]').forEach(el=>el.onclick=()=>foodPanel(+el.dataset.web))
 all('[data-spec]').forEach(el=>el.onclick=()=>foodPanel(0,names[+el.dataset.spec]))
 if($('#webClear'))$('#webClear').onclick=()=>foodPanel()
 all('[data-release]').forEach(el=>el.onclick=()=>{
 const k=+el.dataset.release
 dlg.close();setBrush({id:'taxon'+k,label:webName(k),tip:k===1?'点选三叶草、野花、灌木或莎草旁的陆地':k===2?'点选蚜虫群附近，先少量投放':aquaticTaxon(k)?'点击水面':k===8?'点击湿润岸边':'点击食物附近的陆地'})
 })
}
// Smoothly rise over the canopy. The same collision buckets are used by
// the robot, so observing a bird and following it use the same perch.
function flightHeight205(x,z,s,y,rest){
 let h=y
 const lead=rest?.02:.34*s,body=.11*s
 for(let i=0;i<(rest?1:5);i++){
  const u=x+(i===1?lead:i===2?-lead:0),v=z+(i===3?lead:i===4?-lead:0)
  const cell=solidParts(u,v)
  if(!cell)continue
  for(const p of cell){
   if(!p.owner||p.shape==='log')continue
   const d=Math.hypot(x-p.X,z-p.Z)
   if(rest&&d>p.r||d>p.r+body+lead)continue
   if(rest){
    const q=clamp(d/p.r,0,1)
    const top=p.y+p.h*(p.shape==='pine'?1-2*q:Math.sqrt(1-q*q))
    h=Math.max(h,top+.073*s)
   }else{
    const q=clamp((d-p.r-body)/lead,0,1)
    h=Math.max(h,y+(p.y+p.h+body-y)*(1-q*q*(3-2*q)))
   }
  }
 }
 return h
}
// A hovering insect needs space for its entire loop, not just the thorax
// at the current angle. Prefer short loops beside branches to flying into
// a trunk. Re-use the same clearing until the host or the canopy changes.
const loops207=new WeakMap()
const ring207=Array.from({length:12},(_,i)=>[Math.cos(i*Math.PI/6),Math.sin(i*Math.PI/6)])
function pollinator207(a,s,phase,mix=1){
 let p=loops207.get(a)
 const r=.21*Math.min(1,s),pad=.145*s
 if(!p||p.ground!==ground||p.x0!==a.x||p.z0!==a.z||p.revision!==plantRevision||
    p.divider!==w.evo.divider||Math.abs(s-p.s)>.04){
  const base=robotFloor(a.x,a.z),rise=.45*Math.min(1,Math.sqrt(s))
  function clear(x,z,radius){
   if(Math.hypot(x,z)+radius+pad>4.38||w.evo.divider&&Math.sign(a.x)*x<radius+pad)return
   const h=Math.max(base,robotFloor(x,z))+rise
   for(const [dx,dz] of ring207){
    const u=x+dx*radius,v=z+dz*radius
    if(robotFloor(u,v)>h-.205*s||blocked(u,h,v,pad+.067))return
   }
   return {x,z,h,r:radius}
  }
  let best=clear(a.x,a.z,r)
  // Use the same preference order throughout a growth cycle.
  if(!best)for(const size of [.65,.31]){
   best=clear(a.x,a.z,r*size)
   if(best)break
  }
  if(!best)for(const step of [.2,.4,.63,.86]){
   for(const [dx,dz] of ring207){
    best=clear(a.x+step*dx,a.z+step*dz,r*.64)
    if(best)break
   }
   if(best)break
  }
  if(!best){
   const scale=Math.min(1,(4.37-r-pad)/Math.max(.01,Math.hypot(a.x,a.z)))
   const x=a.x*scale,z=a.z*scale
   best={x,z,h:flightHeight205(x,z,s,base+rise,false)+.21*s,r:r*.36}
  }
  // Interpolate between two safe loops instead of searching again on
  // every frame of a hoverfly's dash. Keep only one preceding centre.
  let from=null
  if(mix<1&&p?.ground===ground&&a.prev20){
   from=p.x0===a.prev20[0]&&p.z0===a.prev20[1]?{x:p.x,z:p.z,h:p.h,r:p.r}:p.from
  }
  p={...best,ground,x0:a.x,z0:a.z,revision:plantRevision,s,divider:w.evo.divider,from}
  loops207.set(a,p)
 }
 let {x,z,h,r:radius}=p
 if(mix<1&&p.from){
  x+=(p.from.x-x)*(1-mix);z+=(p.from.z-z)*(1-mix)
  h+=(p.from.h-h)*(1-mix);radius+=(p.from.r-radius)*(1-mix)
 }
 x+=radius*Math.cos(phase);z+=radius*Math.sin(phase)
 const bed=robotFloor(x,z)
 let y=Math.max(bed+.12*s,h+.075*s*Math.sin(phase*2))
 if(mix<1&&blocked(x,y,z,.126*s))y=flightHeight205(x,z,s,y,false)
 return {x,z,y,bed,s,phase,fly:true,grounded:false}
}
// River birds rest on an actual bank or canopy, never suspended over
// open water. Cache the search while the water cell and shoreline stay put.
const roosts211=new WeakMap()
function riverPerch211(a,s){
 let p=roosts211.get(a)
 if(!p||ground!==p.ground||p.revision!==plantRevision||p.x!==a.x||p.z!==a.z||p.divider!==w.evo.divider){
  p={x:a.x,z:a.z,ground,revision:plantRevision,divider:w.evo.divider,seat:null}
  roosts211.set(a,p)
  for(let r=0;r<=5&&!p.seat;r++)for(const [dx,dz] of ring207){
   const u=a.x+dx*.127*r,v=a.z+dz*.127*r
   if(u*u+v*v>19.05||!sameSide(a,{x:u}))continue
   const bed=robotFloor(u,v),base=Math.max(bed,waterline)+.106*s
   const h=flightHeight205(u,v,s,base,true)
   if(bed>.134&&h===base&&!blocked(u,h,v,.107*s)){
    p.seat={x:u,y:bed+.093*s,z:v,grounded:true};break
   }
   if(h>base+.046*s&&!blocked(u,h,v,.043*s)){
    p.seat={x:u,y:h,z:v,grounded:false};break
   }
   if(!r)break
  }
 }
 return p.seat
}
function bite211(a){
 return a&&typeof lifeFX211!=='undefined'?lifeFX211.bite(a):0
}
function dive211(a){
 return a&&!a.rest20&&typeof lifeFX211!=='undefined'?(lifeFX211.strike?.(a)??lifeFX211.bite(a)):0
}
// Sync movement and evasion with the web's quarter-day steps. Use the
// same pose for follow/inspection as for drawing, even at 8x or paused.
function reacting213(a){
 return !!a?.reaction213&&w.day>=a.reacted213&&w.day-a.reacted213<.25
}
function motion213(a){
 return reacting213(a)&&!nature205.reduced?clamp((w.day-a.reacted213+blend*.025)*4,0,1):0
}
function patchPose(a,t,move=motion213(a)){
 const k=a.k,water=aquaticTaxon(k),fly=!a.winter204&&(k===0||k===10)&&w.env.sun>0&&lifeStage(a)==='成虫'
 const s=clamp(Math.sqrt(a.b),.55,1.35)/scaleWorld()
 const phase=t*1.6+a.id*17
 const burst=4*move*(1-move)
 const prev=a.prev20
 const f=prev?clamp((w.day-prev[2]+blend*.025)*4,0,1):1
 // A short push followed by a glide. Keep the jump arc and landing in sync.
 const mix=move&&k!==8&&k!==9?f*(2-f):f
 const x=prev&&f<1?prev[0]+(a.x-prev[0])*mix:a.x,z=prev&&f<1?prev[1]+(a.z-prev[1])*mix:a.z
 if(k>=14){
  const bed=robotFloor(x,z),bask=k===19&&w.env.sun>.3&&bed>-.3
  if(k===24){
   const seat=a.rest20&&riverPerch211(a,s)
   if(seat)return {...seat,s,phase,fly:false,bed:robotFloor(seat.x,seat.z)}
   const plunge=dive211(a)
   const altitude=(.48+.070*Math.sin(phase*1.8))*(1-plunge)+.057*plunge
   const y=flightHeight205(x,z,s,Math.max(waterline+altitude*s,bed+.16*s),false)
   return {x,y,z,s,phase,fly:true,bed,grounded:false}
  }
  if(k===22){
   const active=!a.rest20,dip=active?clamp((Math.sin(phase*.57)-.52)*2.1,0,1):0
   const y=waterline-s*(.042+.011*Math.sin(phase*2.5)+.285*dip*dip*(3-2*dip))
   return {x,y,z,s,phase,fly:false,bed,grounded:false}
  }
  if(k===23||k===25){
   const y=k===25?waterline-(.098+.018*Math.cos(phase))*s:waterline-(a.stalk211?.25:.18+.024*Math.sin(phase))*s
   return {x,y,z,s,phase,fly:false,bed,grounded:false}
  }
  const up=k===18&&!a.rest20?.62+.16*Math.sin(phase)+.12*burst:0
  const y=k===21?bed+.083*s*faunaScale202[7]:water?bask?.078:Math.max(bed+.04,-.12+.018*Math.sin(phase)):bed+s*(up||((k===15&&a.curl20?.1:.087)*faunaScale202[k-14]))
  const perch=k===18?flightHeight205(x,z,s,y,a.rest20):y
  return {x,y:perch,z,s,phase,fly:false,bed,grounded:!water&&!up&&perch===y||k===21}
 }
 if(fly)return pollinator207(a,s,phase,mix)
 const bed=robotFloor(x,z),stage=lifeStage(a)
 const lift=k===8?.095:stage==='卵'||stage==='蛹'?.06:['幼虫','若虫','若蚜'].includes(stage)?.036:.07
 const bottom=k===6||k===12||k===13
 const hop=k===9?.14:k===8?.073:k===2&&a.reaction213==='振翅避险'?.11:0
 const dip=k===11?.165:k===5?a.reaction213==='下潜避光'?.098:-.053:0
 const y=bottom?bed+(k===6?.055:k===12?.036:.026)*s:water?Math.max(bed+.025,(k===11?.025:-.11)-dip*burst*s):bed+(lift+hop*burst)*s
 return {x,y,z,s,phase,fly,bed,grounded:bottom||!water&&!fly}
}
function lakePanel214(){
 const present=[23,22,24,20,25].map(k=>[webName(k),lakeStatus214(k)]).filter(([,s])=>s)
 if(!present.length)return ''
 const urgent=present.find(([,s])=>s.issue&&(s.hungry||s.food!=null&&s.food<.45))||present.find(([,s])=>s.issue)
 const tip=urgent?'<p><b>'+urgent[0]+' · '+urgent[1].issue+'</b>　'+urgent[1].advice+'</p>':''
 const samples=w.web.days,lo=samples.at(-4)?.mass,hi=samples.at(-1)?.mass
 const prey=m=>(m[20]||0)+(m[25]||0)
 const trend=lo&&hi&&(prey(lo)||prey(hi))?'<p>斑马鱼与青鳉总生物量 · 近 3 天　'+prey(lo).toFixed(2)+' → '+prey(hi).toFixed(2)+'</p>':''
 return tip+'<details><summary>分阶段食谱与繁殖记录 · '+present.length+' 种</summary>'+trend+
  present.map(([name,s])=>'<p><b>'+name+' · '+s.stage+'</b>　'+(s.focusId?'#'+s.focusId+' '+s.focusStage+'食谱 · ':'')+s.diet+'<br>全种群摄食满足度 '+(Number.isFinite(s.food)?Math.round(s.food*100)+'%':'待观察')+' · 持续缺食 '+s.hungry+' 群 · 可达猎物约 '+s.available.toFixed(2)+(s.shared?' · 同区争食':'')+'<br>原群更新 '+s.renewed+' 次 · 新建子群 '+s.born+' 次'+(s.issue&&s!==urgent?.[1]?'<br>'+s.issue+'。'+s.advice:'')+'</p>').join('')+
  '<small>满足度侧重近两天的摄食与消化，按生物量加权。可达猎物按食谱、距离和竞争折算，不含藻类。同区争食表示其他物种使估计可得量下降超过一成。更新与新群统计近 10 天，旧档从升级后开始记录。</small></details>'
}
function inspectPatch(a){
 smallGenes(a)
 const [name,group,lo,hi,l,h,cost,tip]=taxa[a.k],m=micro(a),water=aquaticTaxon(a.k)
 const [reason,pressure]=webSite(a.k,a)
 const site=airHunter211(a.k)?'气温 '+m.temp.toFixed(1)+' °C · 空气氧气 '+oxygen().toFixed(1)+'%':water?waterLabel()+' · 溶氧 '+Math.round(wetOxygen())+'%':'气温 '+m.temp.toFixed(1)+' °C · 湿度 '+Math.round(m.rh)+'% · 土水 '+Math.round(m.soil)
 const diet=dietLabel214(a),stage=stage214(a)||lifeStage(a)
 const progress=a.k===7?'变态进度 '+Math.min(100,Math.floor(a.age*20))+'% · 还需足够生物量和湿润岸边':a.k===8?'繁殖进度 '+Math.min(100,Math.floor(a.age/6*100))+'% · 还需食物和合适的水域':'适宜温度 '+lo+'–'+hi+' °C'+(diet?'<br>当前食谱 · '+diet:'')
 wide(name+' · 种群 #'+a.id,'<div class="career"><b>'+group+' · 生物量 '+a.b.toFixed(2)+'</b><b>'+a.reason+'</b></div><p>'+tip+'</p><div class="box">'+site+'<br>'+progress+'<br>'+stage+' · F'+a.generation+' · 亲代 '+(a.parent?'#'+a.parent:'初始种群')+'</div>'+traitBars(smallLabels,a.traits)+'<p>环境压力 '+Math.round(pressure*100)+'%'+(pressure>.01?' · '+reason:'')+'　缺食压力 '+(a.hungry||0).toFixed(1)+' / 5（摄食后逐步缓解）</p><p>一个模型代表当地一个种群。生物量随摄食、繁殖、代谢和捕食变化。</p>',{...observationActions205(a),查看联系:()=>foodPanel(0,name),种群监测:()=>foodPanel(2)})
}
const turns205=new WeakMap()
function bearing205(a){
 const dir=a.dir20||0,now=nature205.elapsed
 let f=turns205.get(a)
 if(!f||now-f.seen>.5){
  f={dir,seen:now};turns205.set(a,f)
 }else{
  const change=dir-f.dir
  f.dir+=Math.atan2(Math.sin(change),Math.cos(change))*(1-Math.exp(-13*(now-f.seen)))
  f.seen=now
 }
 return f.dir
}
function drawWebLife(t,d){
 for(const a of w.web.patches){
 const k=a.k
 const move=motion213(a)
 let {x,y,z,s,phase,fly,bed,grounded}=patchPose(a,t,move)
 const dir=k>=14||a.prev20?bearing205(a):a.dir20||0
 const reaction=waterView&&(k>=14||fly||reacting213(a)||wildlife205.impulse(a))?wildlife205.observe(a,x,y,z,dir,s,true):null
 if(reaction){
  x=reaction.x;z=reaction.z
  const floor=robotFloor(x,z)
  if(grounded)y+=floor-bed
  y=Math.max(floor+.02,y+reaction.fly)
  if((k===18||k===24)&&reaction.fly>.036)y=flightHeight205(x,z,s,y,false)
  if(fly&&k<14&&blocked(x,y,z,.126*s)){
   const clear=pollinator207(a,s,t*1.6+a.id*17)
   x=clear.x;y=clear.y;z=clear.z
   reaction.x=x;reaction.z=z;reaction.fly=0
  }
  if(reaction.fly>.036)grounded=false
  bed=floor;phase+=reaction.dodge*3.6+(reaction.signal||0)*1.79
  reaction.y=y
 }
 if(hasLake()&&(k===5||k===7||k===11||k===20||k===22||k===23||k===25)){
  const pos=contact206.swimmer(a,x,y,z,s)
  x=pos.x;z=pos.z;s=pos.s
  // Otters are surface breathers. Let their muzzle clear the waterline.
  if(k===22){
   y=pos.y=Math.max(pos.y,y-.14*s*(reaction?.signal||0))
   if(y>waterline-.11*s&&!a.rest20)nature205.wake(a,x,z,.42)
  }else y=pos.y
  if(reaction){reaction.x=x;reaction.z=z;reaction.y=y}
 }
 // The bill extends in front of the feet. Pull up early over a shoal
 // even if there is enough water directly below the body.
 const plunge=k===24&&fly?dive211(a):0
 if(plunge>.10){
  const yaw=reaction?.dir??dir,pitch=.26+.9*plunge,size=faunaScale202[10]*s
  const reach=(.31*Math.cos(pitch)+.131*Math.sin(pitch))*size
  const drop=(.31*Math.sin(pitch)-.081*Math.cos(pitch))*size
  const sn=Math.sin(yaw),cs=Math.cos(yaw)
  const u=x+sn*reach,v=z+cs*reach,pad=.05*s
  y=Math.max(y,Math.max(robotFloor(u,v),robotFloor(u+cs*pad,v-sn*pad),robotFloor(u-cs*pad,v+sn*pad))+drop+.019*s)
  const span=(.315-.16*plunge)*size
  for(const j of [-1,1]){
   const wx=x+cs*span*j-sn*.072*size,wz=z-sn*span*j-cs*.072*size
   y=Math.max(y,robotFloor(wx,wz)+(.225-.114*plunge)*size)
  }
  if(reaction)reaction.y=y
 }
 if(k===24&&y<waterline+.12*s)nature205.wake(a,x,z,.36)
 if(window206.clipped&&following?.a!==a&&window206.outside(x,y,z,(k>=14?.46:.29)*s))continue
 const stage=lifeStage(a)
 // Ground hunters often end their approach beside a trunk or another
 // colony. Share the broad-phase ground contacts; leave attached aphids
 // and soil dwellers in their host patch.
 if(grounded&&(k===2||k===8||k===9||k===10||k>=14&&k<=18||k===24)){
  const pos=contact206.place(a,x,z,reaction?.dir??dir,s,true)
  x=pos.x;z=pos.z
  const floor=robotFloor(x,z)
  y+=floor-bed;bed=floor
  pos.y=y
  if(reaction){reaction.x=x;reaction.z=z;reaction.y=y}
 }
 if(grounded)support202(x,bed,z,.085*s,a)
 life.target(a);patchShape(d,k,x,y,z,s,phase,fly,stage,a,reaction,dir,move);life.target(null);inclined202=false
 if(typeof lifeFX211!=='undefined')lifeFX211.crumbs(d,a,x,y,z,reaction?.dir??dir,s)
 }
}
let gentle195=false
try{gentle195=localStorage.getItem('habitat.gentle195')==='1'}catch{}
const charms195=[0xe9ac35,0x89bd59,0xd35742,0xb98361,null,0x489cce,null,null,null,0x4ba56c,0xe49235,0x5878b5,0x8499ac]
// The original small insect rigs face +X. Yaw the entire rig around its
// centre so its feet, antennae and eyes follow the same travel direction.
function turnRig213(draw,x,z,yaw){
 const cs=Math.cos(yaw),sn=Math.sin(yaw)
 return (type,c,u,v,h,l,m=l,n=l,rx=0,ry=0,rz=0)=>{
  draw(type,c,x+(u-x)*cs+(h-z)*sn,v,z+(h-z)*cs-(u-x)*sn,l,m,n,rx,ry+yaw,rz)
 }
}
function patchShape(d,k,x,y,z,s,phase,fly,stage,a,reaction=null,dir=a?.dir20??0,move=0){
 const bite=bite211(a),burst=4*move*(1-move)
 if(k>=22)return riverShape211(d,k,x,y,z,s,phase,reaction?.dir??dir,a,fly,reaction,bite,move)
 if(k>=14)return faunaShape20(d,k,x,y,z,s,phase,reaction?.dir??dir,a?.rest20,a?.curl20||k===15&&reaction?.tuck>.5,reaction,bite,move)
 if(bite&&k!==4&&k!==13)phase+=.72*bite
 if(gentle195&&charms195[k]){
  const c=charms195[k],tilt=.16*Math.sin(phase)+.31*burst
  d('gem',c,x,y,z,.103*s,.096*s,.099*s,0,phase*.3,tilt)
  d('gem',0xfff6cb,x+.03*s,y+.068*s,z+.032*s,.033*s,.027*s,.031*s)
  for(const j of [-1,1])d('rock',j===1?0xbee47e:0x4f996c,x+j*.044*s,y+.104*s,z,.066*s,.026*s,.034*s,0,0,j*.5+tilt)
  return
 }
 if(a?.prev20&&!fly)d=turnRig213(d,x,z,dir-(k===8||k===6?0:Math.PI*.5))
 if(stage==='卵'||stage==='蛹'){
 for(let i=-1;i<=1;i++)d('rock',stage==='卵'?0xffe8b3:0xa66b33,x+i*.055*s,y,z,.035*s,.06*s,.039*s)
 }else if(stage==='幼虫'||stage==='若虫'||stage==='若蚜'){
 for(let i=-2;i<=2;i++)d('rock',i%2?0xa8c361:0x607c38,x+i*(.035-.012*burst)*s,y,z+.022*s*Math.sin(i+phase+move*Math.PI*2),.036*s)
 }else if(k===11){
 d('rock',0x485645,x,y,z,.11*s,.047*s,.055*s)
 d('rock',0xe6cd89,x+.075*s,y,z,.045*s)
 for(const j of [-1,1]){
 d('cube',0x917443,x-.045*s,y,z+j*.099*s,.021*s,.018*s,.162*s,0,j*(.52+(.25+.16*burst)*Math.sin(phase*4+move*Math.PI*2)))
 d('rock',0x231d24,x+.087*s,y+.022*s,z+j*.034*s,.018*s)}
 }else if(k===12){
 for(let j=-3;j<=3;j++){
 const u=x+j*(.033-.012*burst)*s
 d('rock',j%2?0x846954:0xb79b75,u,y-.009*burst*s,z,.034*s,(.035-.009*burst)*s,(.071-.009*Math.abs(j))*s)
 d('cube',0x674937,u,y-.016*s,z,.012*s,.015*s,(.172-.082*burst)*s)}
 }else if(k===13){
 for(let j=0;j<6;j++){
 const u=x+.078*s*Math.sin(j),v=z+.078*s*Math.cos(j)
 d('rock',0xae6f39,u,y,v,.084*s,.025*s,.045*s)
 d('rock',0xffefc6,u,y+.027*s,v,.044*s,.036*s,.038*s)}
 }else if(k===4){
 for(let i=-1;i<=1;i++){d('log',0xfce5bd,x+i*.105*s,y,z,.03*s,.18*s,.03*s);d('rock',i?0xc88652:0xaf653a,x+i*.105*s,y+(.1-.04*Math.abs(i))*s,z,.104*s,.066*s,.105*s)}
 }else if(k===3){
 for(let i=-3;i<=3;i++)d('rock',0xbb6950,x+i*(.044-.029*burst)*s,y-(.041+.013*burst)*s,z+Math.sin(i+phase)*(.042-.028*burst)*s,.034*s,(.028-.012*burst)*s,.033*s)
 }else if(k===8){
 d('rock',0x538e35,x,y+.026*s,z,.155*s,.115*s,.138*s)
 for(let j of [-1,1]){
 d('rock',0x7db346,x+j*.128*s,y-(.02+.021*burst)*s,z-(.054+.054*burst)*s,.09*s,.07*s,(.13+.024*burst)*s,-.29*burst)
 d('rock',0xf9efa4,x+j*.067*s,y+.103*s,z+.08*s,.052*s)
 d('rock',0x243632,x+j*.067*s,y+.11*s,z+.121*s,.025*s)}
 }else if(k===6){
 d('rock',0xb77543,x,y+.04*s,z,.09*s,.095*s,.07*s)
 d('rock',0xffcf77,x+.02*s,y+.045*s,z+.064*s,.04*s)
 d('rock',0xae875a,x,y-.024*s,z+(.066-.061*burst)*s,.054*s,.029*s,.069*s)
 }else if(k===7||k===5){
 for(let j=0;j<(k===5?5:2);j++){
 const u=x+.105*s*Math.sin(phase+j*4),v=z+.108*s*Math.cos(phase+j*4)
 d('rock',k===5?0xf6c383:0x31473e,u,y,v,(k===5?.025:.05)*s)
 if(k===7){
 const hidden=a?.reaction213==='静伏隐蔽'
 const bend=(.3+(hidden?-.27:.32)*burst)*Math.sin(phase*3+(hidden?0:move*Math.PI*2))
 d('cube',0x455c4b,u-.055*s,y,v+.047*s*Math.sin(bend),.134*s,.018*s,.022*s,0,bend)
 }
 }
 }else{
 const hue=[0xe6a528,0x8cbe39,0xe04635,0,0,0,0,0,0,0x80a13e,0xffbc33][k]
 d('rock',hue,x,y,z,.093*s,.063*s,.067*s)
  d('rock',0x253c34,x+(.079+.014*bite)*s,y-.021*s*bite,z,.046*s)
 for(let j of [-1,1]){
 if(fly||k===2&&burst&&a.reaction213==='振翅避险'){
  const open=fly?1:burst
  d('rock',0xe4f9ff,x,y+.063*s,z+j*.065*s*open,.044*s,.018*s,.098*s*open,.55*Math.sin(phase*13))
 }
 if(k===2||fly)d('rock',0x342e2e,x+j*.037*s,y+.05*s,z,.017*s,.018*s,(fly?.047:.016)*s)
 if(k===9)d('log',0x637622,x-(.064+.027*burst)*s,y,z+j*.063*s,.014*s,.19*s,.014*s,0,0,.96+.49*burst)
 }
 }
 if([0,1,2,9,10].includes(k)&&(stage==='成虫'||stage==='成蚜')){
 for(const j of [-1,1]){
 const step=k===2?.53*burst*j*Math.sin(phase*4+move*Math.PI*2):0
 for(let i=-1;i<=1;i++)d('log',0x253c34,x+i*.054*s,y-.032*s,z+j*.062*s,.006*s,(.11-(k===1?.048*burst:0))*s,.006*s,-j*(.87-(k===1?.62*burst:0)),0,i*.44+(i?step:-step))
 d('log',0x253c34,x+.125*s,y+.042*s,z+j*.026*s,.005*s,.08*s,.005*s,j*.6,0,-.54)
 if(k===2)for(let i=-1;i<=1;i++)d('rock',0x222831,x+i*.048*s,y+(.052-.012*Math.abs(i))*s,z+j*.031*s,.012*s)
 }
 }
}

function carryingTable(){
 const q=limits(true),hints=['草丛 → 兔 → 狐，分散种草，给兔群留出退路','先让兔群稳定繁殖，给越冬和幼狐留足猎物','水藻、水蚤与蝌蚪，保留浅岸','浅水滤食藻类、水蚤与螺，留出湖岸','保留灌木与草地，和兔分摊嫩叶']
 const links=['野花与三叶草提供花蜜','三叶草、野花、莎草与灌木','先建蚜虫群，留足繁殖空间','保湿表土，留枯落物','与蚯蚓共享枯落物','给水藻留光，减少鱼群','保留藻类和适宜水质','留有藻类的浅水及湿岸','岸边搭配蚱蜢、蚜虫与蚯蚓','草地配野花，避免与兔争食','成虫需花源，幼虫需蚜虫','先建立水蚤群，水草可为猎物提供庇护','与水生真菌共享底泥有机物，避免鱼群过密','保留底泥有机物和溶氧，搭配水虱']
 links[20]='水蚤供幼鱼取食，较大的鱼也能捕小蝌蚪'
 links[22]='鱼虾是主要食物，保留有植被遮蔽的岸线'
 links[23]='仔鱼吃水蚤，长大后转向小鱼。'+(enabledLife(4)?'产卵需要'+(w.ctrl.seasons?'春季、':'')+'浅水草带和 4–16 °C 水温':'当前模式放宽产卵条件，仍需食物和生长时间')
 links[24]='清澈浅水搭配青鳉和米虾，岸旁保留树木'
 links[25]='水蚤与藻类供食，浅水草丛供附卵和躲藏'
 if(enabledLife(128)&&(q.patches[22]||q.patches[23]))hints[3]+='。幼鸭有被捕食的风险'
 const plants=['留草地供兔和蚱蜢','间隔种植，避免遮蔽草地','','冷凉湿地，减少遮阴','与仙人掌共用干地','乔木下保湿','给蚜虫和鹿留嫩叶','浅水留光，保留开阔水面','干燥向阳，减少灌水','留出林窗给蕨类','配野蜂和食蚜蝇','供蚜虫取食，配传粉者','种在湿岸，给水生动物提供庇护']
 const ids=allIds(),present=new Set(ids.filter(id=>quantity(id)>.01))
 const rows=ids.sort((a,b)=>Number(present.has(b))-Number(present.has(a))).map(id=>{
 const k=+id.slice(1),i=k>=5?k-5:k
 let n,cap,unit,tip,fit
 if(id==='algae'){
 n=+w.algae.toFixed(1);unit='藻量';cap=Math.floor(w.waterArea*8*area()*.72);tip='保留受光水面，控制鱼、螺与水蚤';fit=canStock(9)
 }else if(id[0]==='p'){
 n=q.plants[k];unit='株';tip=plants[k];fit=canStock(7+k)
 cap=q.seedlings[k]
 }else if(id[0]==='t'){
 n=q.patches[k];unit='群';tip=links[k]||taxa[k][7];cap=q.tiny[k]
 const test=webSpot(k);fit=!!test&&test.r<.8
 }else{
 n=q.pop[k];unit='只';tip=hints[i];fit=canStock(k)
 const other=i<2?q.pop[k>=5?i:i+5]:0
 cap=Math.max(0,q.animal[i]-other)
 if(i<2)tip+=' · 共享同类额度'
 }
 const advice201=stockAdvice201(id,q);if(advice201)tip=advice201
 if(!fit)cap=0
 const ceiling=id==='algae'?Math.floor(Math.max(12,w.waterArea*8*area())*1.2):id[0]==='p'?Math.max(0,q.totalPlants-w.plants.length+n):id[0]==='t'?Math.min(q.limit[k],patchCapacity()-w.web.patches.length+n):Math.max(0,q.stock[i]-(i<2?q.pop[k>=5?i:i+5]:0))
 const target=cap?Math.max(1,Math.round(cap*.35))+'–'+cap:'0'
 return '<tr><th>'+subjectName(id)+'</th><td>'+n+' '+unit+'</td><td>'+target+'</td><td>'+ceiling+'</td><td>'+(!fit?'环境不适':!cap?'资源不足':n>cap?'超出建议量':n||advice201?'先观察':'可考虑引入')+' · '+tip+'</td></tr>'
 })
 return '<p>按当前水陆面积、食物、氧气和适生条件估算。每行假定其他种群保持现状，共享资源不能重复分配。自然繁殖受资源与环境限制。人工投放上限含已有数量，仅按空间计算。过量投放会加剧竞争。观赏模式保护名册动物，资源不足仍会限制繁殖。</p><table><tr><th>物种</th><th>当前</th><th>建议量</th><th>投放上限</th><th>搭配与限制</th></tr>'+rows.join('')+'</table>'
}

const faunaScale202=[1.06,.94,.76,.73,.86,1,.77,.65,1,1,.87,.65]
function faunaShape20(d,k,x,y,z,s,t,dir=0,rest=false,roll=false,reaction=null,bite=0,move=0){
 const coat=[0xc46831,0xa87148,0xdfa565,0xad6549,0xf7c433,0x718143,0x669cab,0xe86447][k-14],ink=0x243532,cream=0xffedc2
 const burst=4*move*(1-move)
 const sn=Math.sin(dir),cs=Math.cos(dir),beat=rest&&!reaction?.dodge&&!move?0:Math.sin(t*4.4+move*Math.PI*2)
 const calm=reaction?.calm||0,alert=reaction?.alert||0,tuck=reaction?.tuck||0
 const signal=reaction?.signal||0,wiggle=signal?signal*Math.sin(nature205.elapsed*13+k):0
 const twitch=Math.max(0,Math.sin(t*1.36))*Math.sin(t*6)+.57*wiggle
 const wag=.032*(Math.sin(t*2.4)+.64*alert)+.046*wiggle+.044*calm
 const glance=(reaction?.look||0)*.52
 const headMove=.008*twitch+.026*alert-.015*calm+(k===18?.014*wiggle:0)-.046*bite-((k===14||k===16||k===17)?.022*burst:0)
 const blink=k<19&&!roll&&((t%5.85)<.13||calm>.63)
 s*=faunaScale202[k-14]
 function part(c,u,v,h,l,m,n,rx=0,type='cube',paw=false){
  let face=dir
  if(!paw&&k<=19&&h>=.10&&!(k===15&&roll)){
   v+=headMove-(k===19?.025*tuck:k===15?.021*tuck:0)
   h+=.021*bite
   if(k===16||k===17)h+=k===16?.014*wiggle:-.021*signal
   if(k===15)h-=.041*tuck
   if(k===18)u+=.023*signal
   h-=(k===19?.13*tuck:0)
   u+=.012*Math.sin(t*1.8)
   if(glance&&k!==19){
    const side=u*Math.cos(glance)+(h-.068)*Math.sin(glance)
    h=.068+(h-.068)*Math.cos(glance)-u*Math.sin(glance)
    u=side;face+=glance
   }
  }
  d(type,c,x+s*(u*cs+h*sn),y+s*v,z+s*(h*cs-u*sn),l*s,m*s,n*s,rx,face,0,paw)
 }
 if(k===15&&roll){part(0x825436,0,.03,0,.13,.13,.13,0,'rock');return}
 if(k===20||k===21){
  const fish=k===20
  part(coat,0,0,0,.062,.071,.19,0,'rock')
  // Shrimp flex their tail under the abdomen to shoot backwards.
  part(coat,(fish?.045+.029*burst:.045)*beat,0,-.17+(fish?0:.061*burst),.075,.075,.086,fish?0:-.89*burst,'gem')
  if(bite)part(ink,0,-.012,.177,.029,.024*bite,.023)
  for(const j of [-1,1]){
   part(ink,j*.037,.02,.117,.024,.026,.023)
   if(fish)for(let r=-1;r<=1;r++)part(0x244460,j*(.054-.01*Math.abs(r)),r*.024,0,.009,.012,.2)
   else{
    part(0xffb095,j*(.025+.015*wiggle),.03,.2,.008,.009,.18,-.31+.21*wiggle)
    for(let r=-1;r<=1;r++)part(coat,j*.045,-.043,r*.06,.014,.08,.014,.3*beat,'cube',true)
   }
  }
  return
 }
 const bird=k===18,turtle=k===19
 part(coat,0,.014,0,.107,bird?.12:.09,.149,0,'rock')
 if(turtle)part(0x445537,0,.047,-.02,.146,.093,.17,0,'rock')
 const head=bird?.137:turtle?.015:k===15?.01:.081
 part(bird?ink:k===15?cream:coat,0,head,.116,.14,.132,.129)
 for(const j of [-1,1]){
  part(ink,j*.048,head+.013,.181,.023,blink?.006:.029,.016)
  if(bird){
   part(cream,j*.072,head-.016,.13,.012,.055,.064)
   part(0x4d7082,j*.101,.04,-.03,.052,.104,.19,.55+beat*(reaction?.fly>.03?.93:.53+.34*burst))
  }else if(!turtle&&k!==15){
   part(coat,j*.049,head+.076+.008*alert,.1,.046,k===14?.085:.054,.038,-alert*.22)
   part(0xffba98,j*.049,head+.075+.008*alert,.12,.025,.037,.009,-alert*.22)
  }
  for(const r of [-1,1])if(!bird||r===1)part(turtle?coat:0x724531,j*(turtle?.107:.063),-.054,r*(.081+.019*burst*beat),.043,.066,.05,beat*j*r*(.55+.24*burst),'cube',k>=14&&k<=18)
 }
 part(bird?0xe28923:ink,0,head-.017,.19,.035,.026,bird?.068:.024)
 if(k===14){
  part(coat,wag*.4,.09,-.155,.07,.146,.07,-.42,'rock')
  part(0xe88943,wag,.226+.009*twitch+.035*signal,-.17,.084,.112,.084,.55,'rock')
 }else if(k===15){
  for(let r=-1;r<=1;r++)for(let j=-1;j<=1;j++)part(j?0x724332:0x925e40,j*.058,.08,r*.067,.052,.13,.05,-.5,'pine')
 }else if(!turtle)part(bird?ink:coat,0,.013,-.168,bird?.075:.024,.024,k===16?.23:.145,.2)
}

// The world, field guide and warehouse use the same primitive rig. Local
// +Z is the snout; all strokes are visual and never advance the simulation.
function riverShape211(d,k,x,y,z,s,t,dir,a,fly,reaction,bite,move=0){
 const sn=Math.sin(dir),cs=Math.cos(dir),ink=0x172931,milk=0xfff3d6
 const startle=(reaction?.signal||0)+(reaction?.dodge||0)
 const rest=a?.rest20&&!startle&&!move
 const blink=a&&(t%6.1<.115||rest)
 s*=faunaScale202[k-14]
 // Tuck the kingfisher's wings and turn the whole body into the dive.
 const plunge=k===24?dive211(a):0
 const pitch=k===24?(fly?.26:.06)+.90*plunge:0
 const cp=Math.cos(pitch),sp=Math.sin(pitch)
 function part(c,u,v,h,l,m,n,rx=0,type='cube',yaw=0,roll=0,foot=false){
  if(pitch){const old=h;h=h*cp+v*sp;v=v*cp-old*sp}
  d(type,c,x+s*(cs*u+sn*h),y+s*v,z+s*(cs*h-sn*u),s*l,s*m,s*n,rx+pitch,dir+yaw,roll,foot)
 }
 if(k===22){
  // Otter: paired paddles, tapered tail, cheek pads, nose and ears.
  const brown=0x9f6039,dark=0x6b3d28,chest=0xf4cb8b
  const paddle=rest?.12:Math.sin(4.2*t+startle)
  const sway=(rest?.009:.037+.014*startle)*Math.sin(t*2.4)
  const lift=.085+.008*paddle-.042*bite+.013*(reaction?.alert||0)
  const face=.16+.014*bite
  part(brown,0,0,-.018,.108,.092,.189,0,'rock')
  part(chest,0,-.011,.083,.081,.079,.116,-.14,'rock')
  part(dark,sway*.48,.001,-.201,.095,.075,.15,-.06,'cube',-sway*3)
  part(dark,sway,.007,-.302,.047,.043,.104,.12,'cube',-sway*5)
  part(brown,0,lift,face,.208,.159,.159)
  part(chest,0,lift-.026,face+.078,.153,.070,.038)
  for(const j of [-1,1]){
   part(dark,j*.086,lift+.073,face-.033,.050,.052,.041)
   part(0xdf9766,j*.086,lift+.075,face-.011,.027,.028,.007)
   part(ink,j*.061,lift+.020,face+.081,.025,blink?.006:.032,.015)
   if(!blink)part(milk,j*.061-.005,lift+.028,face+.090,.008,.008,.004)
   part(milk,j*.028,lift-.016,face+.095,.061,.040,.029)
   part(0x603a28,j*.076,lift-.018,face+.098,.054,.004,.004,0,'cube',0,j*.11)
   part(dark,j*.089,-.032+.015*paddle,.104-.029*paddle,.049,.042,.103,.38*paddle,'cube',j*.21)
   part(dark,j*.075,-.033-.019*paddle,-.144,.056,.038,.121,-.28*paddle,'cube',-j*.28)
  }
  part(ink,0,lift+.002,face+.11,.039,.027,.022)
  part(dark,0,lift-.039-.009*bite,face+.099,.026,.008+.018*bite,.008)
  return
 }
 if(k===24){
  // Kingfisher: blue mantle, copper breast, pale throat and a long bill.
  const teal=0x10758b,blue=0x149ec7,azure=0x5cddeb,orange=0xf09238
  const flying=fly||reaction?.fly>.02
  const flap=flying?Math.sin(t*12)*.9:0
  const open=flying?1-.76*plunge:0
  part(teal,0,.018,-.019,.094,.115,.137,.15,'rock')
  part(orange,0,.005,.044,.077,.100,.092,.24,'rock')
  part(blue,0,.046,-.142,.083,.034,.133,.16)
  part(blue,0,.135,.062,.17,.135,.159)
  part(teal,0,.188,.048,.176,.044,.160)
  part(milk,0,.078,.109,.116,.045,.079)
  for(const j of [-1,1]){
   part(azure,j*.052,.211,.077,.018,.009,.085)
   part(milk,j*.085,.108,.034,.011,.048,.053)
   part(orange,j*.086,.123,.087,.014,.046,.062)
   part(ink,j*.061,.153,.142,.030,blink?.005:.032,.012)
   if(!blink)part(milk,j*.061-.005,.160,.149,.009,.010,.005)
   part(0xda5d2a,j*.044,-.086,.02,.024,.032,.038,open?.24*open:-pitch,'cube',0,0,true)
   const spread=.092*open
   part(teal,j*(.086+spread*Math.cos(flap)),.026+spread*Math.sin(flap),-.042,.047+.163*open,.112-.08*open,.165,.33*(1-open),'cube',0,j*flap)
   part(0x175386,j*(.109+1.87*spread*Math.cos(flap)),.027+1.87*spread*Math.sin(flap),-.073,.018+.071*open,.076-.057*open,.121,.35*(1-open),'cube',0,j*flap)
  }
  part(ink,0,.139,.219,.046,.024,.174,.047)
  part(0x974834,0,.12-bite*.013,.211,.038,.013,.152,.01+.132*bite)
  return
 }
 // Fish tails swing about the caudal peduncle. A pike holds still
 // between short strikes. Medaka have a much quicker, smaller tail beat.
 const pike=k===23,bend=(pike?.22:.37+.48*move*(1-move))*Math.sin(t*(pike?3.5:7.1)+startle+move*Math.PI*2)*(rest?.14:a?.stalk211&&!bite?.16:1+.9*bite)
 const tail=Math.sin(bend)
 if(pike){
  const olive=0x6c8945,green=0x416641,lemon=0xf4d688,fin=0xc98542
  part(olive,0,0,-.025,.077,.078,.227,0,'rock')
  part(green,0,.05,-.024,.090,.042,.306)
  part(0xf7e4ae,0,-.044,.04,.092,.049,.276)
  part(olive,0,.004,.149,.13,.092,.124)
  part(olive,0,.004,.242,.099,.038,.107,.034)
  part(lemon,0,-.026-.015*bite,.237,.101,.022,.134,.03+.26*bite)
  part(green,0,.075,-.137,.021,.061,.081,.47)
  part(fin,0,-.067,-.129,.018,.052,.078,-.38)
  for(const j of [-1,1]){
   part(lemon,j*.066,.024,.181,.012,.044,.044)
   part(ink,j*.071,.024,.189,.014,.029,.024)
   for(let i=0;i<4;i++)part(lemon,j*(.072-.004*Math.abs(i-2)),i%2?.019:-.006,.075-i*.056,.012,.026,.016,.47)
   part(fin,j*.063,-.042,.056,.018,.034,.09,-.28,'cube',j*.44)
  }
 }else{
  const coral=0xff994b,gold=0xffcc61
  part(gold,0,0,0,.065,.079,.169,0,'rock')
  part(coral,0,.046,-.021,.076,.045,.198)
  part(milk,0,-.031,.041,.060,.052,.124,0,'rock')
  part(coral,0,.01,.141,.076,.047,.052)
  part(ink,0,.013,.17,.041,.009+.015*bite,.006)
  for(const j of [-1,1]){
   part(0xa9eee9,j*.050,.023,.089,.024,.061,.056)
   part(ink,j*.058,.023,.095,.025,.042,.039)
   part(milk,j*.069,.032,.103,.008,.013,.012)
   part(0xffae51,j*.06,-.018,-.024,.018,.046,.078,-.34,'cube',j*.35)
  }
 }
 const hinge=pike?-.19:-.135
 part(pike?0x688046:0xffc163,-.034*tail,0,hinge-.029,.054,.058,.093,0,'cube',bend)
 for(const j of [-1,1]){
  part(pike?0xd78936:0xff9141,-.102*tail,j*(pike?.038:.030),hinge-.101*Math.cos(bend),
    .026,pike?.058:.042,pike?.100:.079,j*.55,'cube',bend)
 }
}
