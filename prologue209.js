// Opening film. Its miniature scenes have no reference to the station, the
// simulation clock, or its random stream. The film can be replayed from a save.
const prologue209=(()=>{
 const story=[
  [0,'1991 年　·　美国亚利桑那州','沙漠里的第二个世界','研究者关上了「生物圈二号」的大门。森林、海洋和草原共享同一片空气。'],
  [5.4,'生物圈二号　·　封闭观测','氧气去了哪里？','最初的 16 个月里，氧气浓度从约 21% 降至 14%。一条重要线索藏在土里，微生物也在呼吸。'],
  [11.4,'2091 年　·　一百年后','伊甸计划','如果停止外部补给，生命能延续多久？一百年后，我们把这个问题装进一颗小小的生态球。'],
  [17,'实验档案　·　初级生产','一片草地的诞生','让清水注入低洼处，给泥土温度和光。第一株青草，或许就是一个世界的开始。'],
  [22,'实验档案　·　种群维持','草地能养活几只兔子？','兔群越来越大，草地却来不及恢复。在下一次封闭前，你会改变什么？'],
  [27.4,'伊甸计划　·　研究员报到','亲手创造一个世界，<br>然后学会放手。','欢迎加入伊甸计划。你的第一颗生态球，正等待启用。']
 ]
 const length=33
 const bound=(n,l=0,h=1)=>Math.max(l,Math.min(h,n))
 const easing=n=>(n=bound(n),n*n*(3-2*n))
 const css=`
 #prologue209{--paper:#fffbee;--edge:clamp(20px,5.4vw,116px);position:fixed;z-index:50000;inset:0;overflow:hidden;isolation:isolate;background:#13363d;color:var(--paper);font:500 16px/1.65 "Microsoft YaHei",system-ui,sans-serif;text-align:left;text-shadow:0 1px 10px #07272e40;user-select:none;touch-action:manipulation;outline:none}
 #prologue209 *{box-sizing:border-box}
 #prologue209 .pf-sky,#prologue209 canvas,#prologue209 .pf-screen,#prologue209 .pf-fade{position:absolute;width:100%;height:100%;inset:0;margin:0;pointer-events:none}
 #prologue209 .pf-sky{background:linear-gradient(#f5b794,#ffebbe 37%,#fbdeb4);overflow:hidden}
 #prologue209 .pf-sky:after{content:"";display:block;position:absolute;top:13%;left:20%;width:min(15vh,10vw);aspect-ratio:1;border-radius:100%;background:#fff8cc;box-shadow:0 0 45px 14px #ffe596,0 0 150px 100px #ffda9766}
 #prologue209[data-reel="1"] .pf-sky{background:linear-gradient(#335470,#e4a28e 40%,#f9d4a6)}
 #prologue209[data-reel="1"] .pf-sky:after{top:24%;background:#ffedb5}
 #prologue209[data-reel="2"] .pf-sky,#prologue209[data-reel="5"] .pf-sky{background:linear-gradient(#84c7c8,#e7fae6 43%,#f8e1b7)}
 #prologue209[data-reel="3"] .pf-sky,#prologue209[data-reel="4"] .pf-sky{background:linear-gradient(#7ecad3,#eaf7d1 54%,#faebce)}
 #prologue209 .pf-screen{background:linear-gradient(to bottom,#17324245,transparent 17%,transparent 47%,#0d333641 64%,#09272bf2 100%),radial-gradient(ellipse at 20% 105%,#0d303ad6,transparent 57%)}
 #prologue209 .pf-fade{background:#0e2e36;opacity:0}
 #prologue209 .pf-header,#prologue209 .pf-foot,#prologue209 .pf-small,#prologue209 .pf-progress,#prologue209 .pf-logo{display:flex;align-items:center;gap:10px}
 #prologue209 .pf-header,#prologue209 .pf-foot{position:absolute;left:var(--edge);right:var(--edge);margin:0;height:auto}
 #prologue209 .pf-header{top:max(4.4vh,env(safe-area-inset-top));justify-content:flex-end}
 #prologue209 .pf-logo{font-size:14px;font-weight:750;letter-spacing:4px;margin-right:auto;color:#fffdf2}
 #prologue209 .pf-logo svg{height:36px;width:36px}
 #prologue209 button{appearance:none;display:inline-flex;align-items:center;justify-content:center;gap:8px;cursor:pointer;height:40px;min-height:0;padding:0 17px;border:1px solid #fff5;border-radius:32px;background:#13363db0;color:var(--paper);line-height:1;font-weight:600;font-family:inherit;font-size:14px;box-shadow:none;transition:background .16s;border-color:#fffff63b;transform:none;width:auto;flex:none;margin:0}
 #prologue209 button:focus-visible{outline:3px solid #ffd581;outline-offset:4px}
 #prologue209 button:hover{background:#195651}
 #prologue209 button svg{width:16px;height:16px;fill:currentColor}
 #prologue209 #pause209{padding:0;width:40px}
 #prologue209 .pf-copy{position:absolute;bottom:14.5%;width:min(710px,80%);left:var(--edge);text-wrap:pretty}
 #prologue209 .pf-small{font-weight:700;line-height:1.6;letter-spacing:.14em;color:#ffeeb0;font-size:clamp(13px,1.16vw,18px)}
 #prologue209 .pf-small:before{content:"";display:block;height:2px;width:32px;background:currentColor}
 #prologue209 .pf-title{margin:1.4vh 0 1.2vh;line-height:1.26;color:inherit;font-size:clamp(34px,min(4vw,6.6vh),80px);letter-spacing:.045em;font-family:"Songti SC","STZhongsong","Noto Serif CJK SC",SimSun,serif;font-weight:700;display:block}
 #prologue209 .pf-text{font-size:clamp(15px,min(1.45vw,2.45vh),23px);max-width:32em;color:#fffdf4;line-height:1.75;text-wrap:balance}
 #prologue209 .pf-foot{bottom:max(4.5vh,calc(env(safe-area-inset-bottom) + 8px));gap:20px}
 #prologue209 .pf-progress{flex:1;gap:7px}
 #prologue209 .pf-progress button{flex:1;min-width:8px;height:28px;position:relative;background:transparent;padding:0;border:0}
 #prologue209 .pf-progress button:before,#prologue209 .pf-progress button:after{content:"";position:absolute;height:3px;background:#f8ffeb42;border-radius:3px;top:48%;left:0;width:100%;transition:height .15s}
 #prologue209 .pf-progress button:after{background:#ffe7a0;transform-origin:0 50%;transform:scaleX(var(--played,0))}
 #prologue209 .pf-progress button:hover:before,#prologue209 .pf-progress button:hover:after{height:6px}
 #prologue209 .pf-count{font:600 13px/1.4 "Trebuchet MS",sans-serif;letter-spacing:.12em;color:#ffffecb8;white-space:nowrap}
 #prologue209 .pf-count b{color:#ffe8a5}
 #prologue209 .pf-next{background:transparent;border:0;padding:0;font-size:14px;color:#ffeebc}
 #prologue209 .pf-next:hover{background:transparent;color:white}
 #prologue209 .pf-data{position:absolute;top:20%;left:var(--edge);width:min(27vw,390px);color:#fff9cf;filter:drop-shadow(0 2px 4px #3028214a)}
 #prologue209 .pf-data[hidden]{display:none}
 #prologue209 .pf-data svg{display:block;width:100%;height:auto}
 #prologue209[data-reel="1"] .pf-screen{background:linear-gradient(to right,#102d3dbd,transparent 73%),linear-gradient(to bottom,#17324233,transparent 45%,#09272bed)}
 @media(max-width:700px){
  #prologue209 .pf-logo{font-size:11px;gap:6px;letter-spacing:2.5px}
  #prologue209 .pf-logo svg{height:28px;width:28px}
  #prologue209 .pf-header{gap:7px}
  #prologue209 button{padding:0 12px}
  #prologue209 .pf-foot{gap:10px}
  #prologue209 .pf-progress{gap:4px}
  #prologue209 .pf-count{font-size:11px;letter-spacing:.03em}
  #prologue209 .pf-title{font-size:clamp(23px,7.1vw,39px)}
  #prologue209 .pf-copy{width:calc(100% - 2 * var(--edge));bottom:14%}
  #prologue209 .pf-text{font-size:clamp(14px,3.4vw,17px);line-height:1.6}
  #prologue209 .pf-screen{background:linear-gradient(to bottom,#17324245,transparent 22%,transparent 44%,#0d303a9c 65%,#09272bf2 90%)}
  #prologue209 .pf-data{width:49vw;top:14.5%}
 }
 @media(max-height:580px){
  #prologue209 .pf-header{top:12px}
  #prologue209 .pf-foot{bottom:6px}
  #prologue209 .pf-title{font-size:clamp(20px,min(4vw,6.5vh),28px);margin:4px 0;line-height:1.14}
  #prologue209 .pf-text{font-size:13px;line-height:1.45}
  #prologue209 .pf-copy{max-width:min(475px,73%);bottom:52px}
  #prologue209 .pf-data{width:min(28vw,40vh);top:16%}
  #prologue209 .pf-small{font-size:12px}
  #prologue209 .pf-screen{background:linear-gradient(38deg,#102d3de3,transparent 72%),linear-gradient(to bottom,#12293432,transparent 33%,#11283182 78%,#0c3135dc)}
 }
 @media(max-width:400px) and (max-height:580px){#prologue209 .pf-copy{max-width:none}#prologue209 .pf-title{font-size:21px}}
 @media(max-width:350px){#prologue209 .pf-logo{font-size:10px;letter-spacing:1px}#prologue209 button{font-size:12px;padding:0 10px}#prologue209 .pf-logo svg{height:22px;width:22px}}
 `
 const arrow='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 2l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
 const markup=`
  <div class="pf-sky"></div><canvas aria-hidden="true"></canvas><div class="pf-screen"></div>
  <div class="pf-data" hidden>
   <svg viewBox="0 0 330 144" role="img" aria-label="氧气体积分数，从约百分之二十一降至百分之十四">
    <text x="4" y="20" font-weight="600" letter-spacing="2" font-size="14" fill="#fffdeb">O₂　氧气体积分数</text>
    <path d="M6 50H320M6 79H320M6 108H320" stroke="#fff7d5" stroke-dasharray="2 7" opacity=".38"/>
    <path d="M16 50 228 108" pathLength="1" stroke-dasharray="1" stroke="#ffe7a0" stroke-linecap="round" stroke-width="2.5" class="pf-line"/>
    <circle cx="16" cy="50" r="5" fill="#fff8dc"/>
    <text x="34" y="52" fill="#fff8dc" font-size="21" font-weight="700">21%</text>
    <g class="pf-low"><circle cx="228" cy="108" r="5" fill="#ffce63"/><text x="246" y="114" fill="#ffde86" font-size="26" font-weight="700">14%</text><text x="228" y="137" text-anchor="middle" fill="#fff8dc" font-size="14">16 个月</text></g>
    <text x="5" y="137" fill="#fff8dc" font-size="14">封闭初期</text>
   </svg>
  </div>
  <div class="pf-copy" aria-live="polite" aria-atomic="true"><div class="pf-small"></div><div class="pf-title"></div><div class="pf-text"></div></div>
  <div class="pf-fade"></div>
  <div class="pf-header">
   <div class="pf-logo"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="23" fill="#1f665b"/><path fill="#d9f3ac" d="M23 33Q4 33 9 14Q24 14 23 33M25 28Q21 10 39 9Q42 26 25 28"/><path stroke="#d9f3ac" stroke-width="2" fill="none" d="M24 40Q21 27 32 18"/></svg>EDENBORN</div>
   <button type="button" id="pause209"></button>
   <button type="button" id="skip209">跳过序章${arrow}</button>
  </div>
  <div class="pf-foot">
   <div class="pf-count"><b>01</b> / 06</div>
   <div class="pf-progress" role="group" aria-label="跳到其他章节">${story.map((s,i)=>'<button type="button" title="'+(i+1)+'　'+s[2].replace('<br>','')+'" aria-label="'+s[2].replace('<br>','')+'"></button>').join('')}</div>
   <button class="pf-next" type="button"></button>
  </div>`
 let active=null
 function play(onFinish){
  if(active)return
  const host=document.createElement('div'),sheet=document.createElement('style')
  sheet.textContent=css
  host.id='prologue209';host.tabIndex=-1;host.setAttribute('role','dialog');host.setAttribute('aria-modal','true')
  host.setAttribute('aria-label','伊甸初生 · 序章')
  host.innerHTML=markup;host.append(sheet)
  const previousFocus=document.activeElement
  document.body.append(host);host.focus({preventScroll:true})
  const get=s=>host.querySelector(s),pause=get('#pause209'),skip=get('#skip209'),next=get('.pf-next'),text=get('.pf-copy'),fade=get('.pf-fade')
  const track=[...host.querySelectorAll('.pf-progress button')]
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches
  let done=false,paused=reduced,frame=0,t=0,lastTime=0,lastDraw=0,index=-1,film
  // Keep one control and one stored preference through the transition to the station.
  const gentle=document.getElementById('gentle195'),home=gentle?.parentElement
  if(gentle){get('.pf-logo').after(gentle);gentle.addEventListener('click',paint)}
  function end(){
   if(done)return
   done=true;active=null
   cancelAnimationFrame(frame)
   document.removeEventListener('keydown',key,true)
   window.removeEventListener('resize',resize)
   document.removeEventListener('visibilitychange',watch)
   if(gentle){gentle.removeEventListener('click',paint);home.append(gentle)}
   host.remove()
   if(film)film.dispose()
   film=null
   if(previousFocus?.isConnected)previousFocus.focus({preventScroll:true})
   if(typeof onFinish==='function')onFinish()
  }
  function key(e){
   if(done)return
   if(e.key===' '&&e.target===gentle){e.stopImmediatePropagation();return}
   if(e.key==='Tab'){
    const buttons=[...host.querySelectorAll('button')],current=buttons.indexOf(document.activeElement)
    e.preventDefault();e.stopImmediatePropagation()
    buttons[(current+(e.shiftKey?-1:1)+buttons.length)%buttons.length].focus()
    return
   }
   if(!['Escape','ArrowLeft','ArrowRight',' '].includes(e.key)){e.stopImmediatePropagation();return}
   e.preventDefault();e.stopImmediatePropagation()
   if(e.repeat||e.isComposing)return
   if(e.key==='Escape')end()
   else if(e.key===' '){toggle();paint()}
   else seek(index+(e.key==='ArrowLeft'?-1:1))
  }
  function label(){
   const msg=paused?'播放序章':'暂停序章'
   pause.title=msg+'（空格）';pause.setAttribute('aria-label',msg)
   pause.innerHTML='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="'+(paused?'M4 2L14 8L4 14Z':'M3 2H7V14H3ZM10 2H14V14H10Z')+'"/></svg>'
  }
  function toggle(){paused=!paused;label();watch()}
  function watch(){
   lastTime=lastDraw=0;cancelAnimationFrame(frame)
   if(!paused&&!document.hidden&&!done)frame=requestAnimationFrame(loop)
  }
  function seek(i){
   if(i>=story.length)return end()
   t=story[Math.max(0,i)][0]+(i>0&&!reduced?.44:0);lastTime=0;lastDraw=0;paint()
  }
  function resize(){if(film)film.resize();paint()}
  function paint(){
   if(done)return
   let i=0
   while(i+1<story.length&&t>=story[i+1][0])i++
   const card=story[i],age=t-card[0],span=(story[i+1]?.[0]||length)-card[0]
   const progress=age/span,p=reduced?.64:progress
   if(i!==index){
    host.dataset.reel=String(i)
    get('.pf-small').textContent=card[1]
    get('.pf-title').innerHTML=card[2]
    get('.pf-text').textContent=card[3]
    get('.pf-count b').textContent='0'+(i+1)
    get('.pf-data').hidden=i!==1
    next.innerHTML=(i===story.length-1?'进入实验站':'下一幕')+arrow
    track.forEach((b,j)=>{b.setAttribute('aria-current',j===i?'step':'false');b.style.setProperty('--played',j<i?1:0)})
    index=i
   }
   track[i].style.setProperty('--played',paused&&reduced?1:progress)
   const f=reduced?1:Math.min(i?easing(age/.44):1,easing((span-age)/.38))
   text.style.opacity=paused?1:f
   text.style.transform='translateY('+(paused?0:8*(1-f))+'px)'
   fade.style.opacity=paused||reduced?0:.94*(1-f)
   if(i===1){get('.pf-line').style.strokeDashoffset=String(1-easing(p*2.65));get('.pf-low').style.opacity=String(easing((p-.26)*9))}
   if(film)film.draw(i,p)
  }
  function loop(now){
   if(done||paused||document.hidden)return
   if(lastTime)t+=Math.min((now-lastTime)/1000,.25)
   lastTime=now
   if(t>=length)return end()
   if(now-lastDraw>=30||!lastDraw){paint();lastDraw=now}
   frame=requestAnimationFrame(loop)
  }
  active={end};pause.onclick=()=>{toggle();paint()};skip.onclick=end;next.onclick=()=>seek(index+1)
  track.forEach((b,j)=>{b.onclick=()=>seek(j)})
  document.addEventListener('keydown',key,true)
  window.addEventListener('resize',resize)
  document.addEventListener('visibilitychange',watch)
  try{film=miniature(get('canvas'))}catch(e){console.warn('序章使用文字分镜',e)}
  label();resize();watch()
 }
 // Flat-shaded geometry is built once per sequence. Hundreds of panes,
 // needles and leaves share a handful of vertex buffers and draw calls.
 function miniature(canvas){
  const T=THREE,tau=Math.PI*2,cos=Math.cos,sin=Math.sin
  const gl=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
  gl.setClearColor(0x102e39,0)
  const world=new T.Scene(),lens=new T.PerspectiveCamera(39,1,.035,180)
  let seed=10991
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const between=(a,b)=>a+random()*(b-a)
  const paint=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
  const shadow=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.29,side:T.DoubleSide,depthWrite:false})
  const glaze=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.22,side:T.DoubleSide,depthWrite:false})
  const glow=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.75,side:T.DoubleSide,depthWrite:false})
  const colors=new Map()
  function pigment(c){
   if(!colors.has(c))colors.set(c,new T.Color(c))
   return colors.get(c)
  }
  function group(parent,x=0,y=0,z=0){
   const g=new T.Group()
   g.position.set(x,y,z);parent.add(g)
   return g
  }
  const buffer=()=>{
   const pts=[],ink=[]
   function face(c,f,...v){
    const tone=pigment(c),r=tone.r*f,g=tone.g*f,b=tone.b*f
    for(const e of v){pts.push(...e);ink.push(r,g,b)}
   }
   function quad(c,f,a,b,d,e){face(c,f,a,b,d,a,d,e)}
   function solid(v,c){
    quad(c,.72,v[0],v[1],v[2],v[3]);quad(c,.5,v[1],v[5],v[6],v[2])
    quad(c,.56,v[5],v[4],v[7],v[6]);quad(c,.96,v[4],v[0],v[3],v[7])
    quad(c,1.16,v[3],v[2],v[6],v[7]);quad(c,.32,v[0],v[1],v[5],v[4])
   }
   function box(c,x,y,z,w,h,d,rot=0,tilt=0,roll=0){
    const cy=cos(rot),sy=sin(rot),cx=cos(tilt),sx=sin(tilt),cz=cos(roll),sz=sin(roll)
    const a=w*.5,b=h*.5,k=d*.5
    const q=[[-a,-b,k],[a,-b,k],[a,b,k],[-a,b,k],[-a,-b,-k],[a,-b,-k],[a,b,-k],[-a,b,-k]]
    for(const p of q){
     const u=p[0]*cz-p[1]*sz,j=p[1]*cz+p[0]*sz,v=p[2]*cx+j*sx
     p[0]=x+u*cy+v*sy;p[1]=y+j*cx-p[2]*sx;p[2]=z+v*cy-u*sy
    }
    solid(q,c)
   }
   // A horizontal elliptical ring, including notched strata.
   function loop(x,y,z,r,n,d=r,angle=0,irregular=0){
    const p=[]
    for(let i=0;i<n;i++){
     const a=angle+i*tau/n,q=irregular?between(1-irregular,1+irregular):1
     p.push([x+sin(a)*r*q,y,z+cos(a)*d*q])
    }
    return p
   }
   function join(c,b,t,light=1){
    const n=b.length
    for(let i=0;i<n;i++){
     const j=(i+1)%n,f=light*(.73+.23*cos((i+.5)*tau/n+1.17))
     face(c,f,b[i],t[i],t[j]);face(c,f*.96,b[i],b[j],t[j])
    }
   }
   function fill(c,x,y,z,b,f=1){
    for(let i=0;i<b.length;i++)face(c,f,b[i],b[(i+1)%b.length],[x,y,z])
   }
   function cone(c,x,y,z,base,top,h,n=7,d=1){
    const b=loop(x,y,z,base,n,base*d),t=loop(x,y+h,z,top,n,top*d)
    join(c,b,t)
    if(top)fill(c,x,y+h,z,t,1.16)
   }
   function pebble(c,x,y,z,r,h,d=r,n=6){
    const b=loop(x,y-h*.28,z,r*.73,n,d*.7,0,.12),m=loop(x,y+h*.24,z,r,n,d,.22,.11)
    const t=loop(x+r*.09,y+h*.69,z-.07*d,.61*r,n,.64*d,0,.17)
    join(c,b,m,.81);join(c,m,t,1.17);fill(c,x,y+h*.94,z,t,1.11)
    fill(c,x,y-h*.38,z,b,.49)
   }
   function beam(c,a,b,r){
    const u=new T.Vector3(...a),v=new T.Vector3(...b).sub(u).normalize()
    const right=new T.Vector3(0,1,0)
    if(Math.abs(v.y)>.99)right.set(1,0,0)
    right.cross(v).normalize().multiplyScalar(r)
    const up=new T.Vector3().crossVectors(v,right)
    const q=[]
    for(const p of [a,b])for(const [f,l] of [[-1,-1],[1,-1],[1,1],[-1,1]])q.push([p[0]+right.x*f+up.x*l,p[1]+right.y*f+up.y*l,p[2]+right.z*f+up.z*l])
    solid(q,c)
   }
   function mesh(parent,mat=paint){
    const shape=new T.BufferGeometry()
    shape.setAttribute('position',new T.Float32BufferAttribute(pts,3))
    shape.setAttribute('color',new T.Float32BufferAttribute(ink,3))
    const m=new T.Mesh(shape,mat)
    parent.add(m)
    return m
   }
   return {pts,ink,mesh,box,cone,pebble,beam,loop,fill,join,face,quad}
  }
  function flat(g,x,y,z,r,d=r*.76,c=0x223235){
   g.fill(c,x,y,z,g.loop(x,y,z,r,11,d))
  }
  function tree(g,x,y,z,h,pine){
   const v=pine?0x267655:0x6eaa4b
   g.cone(0x825137,x,y-.06,z,h*.075,h*.045,.54*h,6)
   if(pine){
    g.cone(0x175b4d,x,y+.18*h,z,.252*h,.03*h,h*.52,8)
    g.cone(0x20745a,x,y+.42*h,z,.205*h,.022*h,h*.44,8)
    g.cone(0x429b61,x,y+.58*h,z,.158*h,0,h*.43,8)
   }else{
    g.pebble(v,x,y+.55*h,z,h*.32,h*.39,h*.29,7)
    g.pebble(0x93c94f,x-h*.115,y+.68*h,z+.035*h,h*.25,h*.31,h*.23,7)
   }
  }
  function leaf(g,c,x,y,z,length,width,a,tilt=.6){
   const dr=length*cos(tilt),dy=length*sin(tilt)
   const at=(r,u,d)=>[x+dr*r*sin(a)+u*width*cos(a),y+r*dy+d*length,z+dr*r*cos(a)-u*width*sin(a)]
   const root=[x,y,z],ridge=at(.57,0,.18),tip=at(1,0,.055)
   for(const j of [-1,1]){
    const side=at(.54,j,.083)
    g.face(c,j<0?.77:.97,root,side,ridge);g.face(c,j<0?.96:1.21,ridge,side,tip)
   }
  }
  function sprig(g,c,x,y,z,s){
   for(let j=0;j<4;j++){
    const a=j*1.63+x*.5+z,h=s*between(.58,1.16)
    g.face(c,between(.62,1.3),[x-.23*s,y,z-s*.12],[x+.25*s,y,z+.14*s],[x+.6*s*sin(a),y+h,z+.6*s*cos(a)])
   }
  }
  function cloud(g,x,y,z,s){
   for(let j=0;j<5;j++){
    const h=(1.06-Math.abs(j-2)*.29)*s
    g.pebble(0xfff8e4,x+(j-2)*s*.95,y+.08*j*s,z,s*1.37,h,s*.79,6)
   }
  }
  function hills(g,scale,layers,palette,y0){
   for(let j=0;j<layers;j++){
    const n=55,r=scale*(1.35-.22*j),s=0.13*scale
    let prior
    for(let i=0;i<=n;i++){
     const a=(i/n-.5)*3.4,x=r*sin(a),z=-r*cos(a)
     const y=y0+scale*(.088-.051*j+.055*cos(a*5+j)+.048*sin(a*8+j))+.85*s*random()
     const p=[x,y,z],q=[x*.76,y0-scale*.51,z*.76]
     if(prior){
      g.face(palette[j],between(.88,1.04),prior[0],prior[1],p)
      g.face(palette[j],between(.83,1),prior[1],p,q)
     }
     prior=[p,q]
    }
   }
  }
  // The 1991 archive. Colonnades, stepped roofs and greenhouse glazing
  // surround a miniature forest. The outline is intentionally illustrative.
  function desertSet(){
   const root=group(world),g=buffer(),glass=buffer(),shades=buffer(),ambience=buffer()
   hills(g,37,3,[0xd9a49b,0xcc8879,0xa55e4f],.35)
   for(let j=0;j<13;j++)cloud(ambience,between(-24,24),between(4.8,9.5),between(-36,-16),between(.62,1.34))
   g.cone(0xe7ab76,0,-.4,0,44,44,.4,72)
   for(let i=0;i<76;i++){
    const x=between(-25,25),z=between(-24,-9),h=between(.5,2.7)
    g.pebble(i%2?0xce7152:0xc98661,x,h*.18,z,between(2,5),h,between(1.5,3.6))
   }
   for(let j=0;j<7;j++){
    const x=between(-16,16),z=between(-23,-17),h=between(2,5)
    g.cone(0xbe7159,x,0,z,h*1.2,h*.61,h*.65,8)
    g.cone(0xb7634a,x,h*.52,z,h*.68,h*.48,h*.52,8)
    g.cone(0xe69d6d,x,h,z,h*.51,h*.49,h*.052,8)
   }
   for(let i=0;i<610;i++){
    const x=between(-17,17),z=between(-12,12)
    if(Math.abs(x)<8.7&&z<4.5&&z>-5.8||z>4&&Math.abs(x)<1.35)continue
    const r=between(.09,.56)
    if(i%5===0)g.pebble(i%2?0xb56c4e:0xd78e59,x,.03,z,r,r*.51)
    else if(i%4===0)g.pebble(i%3?0x8d9d56:0xaeb860,x,.02,z,r*.61,r*.51)
    else sprig(g,i%3?0xc38243:0xc99754,x,.001,z,r*.48)
    if(i%3===0)flat(shades,x+r*.27,.012,z,r*.83,r*.44,0x87533b)
   }
   function cactus(x,z,h){
    const c=0x477856,w=h*.082
    g.cone(c,x,0,z,w,w,h,7)
    g.pebble(0x61935f,x,h,z,w,w)
    for(const side of [-1,1]){
     const p=x+side*w*2.79,top=h*(side>0?.44:.59),b=.068*h
     g.box(c,(x+p)/2,top,z,Math.abs(x-p),b*2,b*1.86)
     g.cone(c,p,top-b,z,b,b,h*.28,7)
     g.pebble(0x61935f,p,top+h*.23,z,b,b)
    }
    flat(shades,x+h*.13,.014,z,h*.38,h*.12)
   }
   for(const [x,z,h] of [[-6,8,2.4],[7.9,6,2.2],[-8,3,1.66],[-4.2,5.8,1.23],[4.1,7,1.16],[-6.4,4.7,.91],[10,-6,2.9],[8.8,4,1.2],[-9,-2,2.89]])cactus(x,z,h)
   const cream=0xfff1d0,slate=0x3c665f,cedar=0xc15b3e
   g.box(0xcf906a,0,.038,0,16,.084,8)
   g.box(0xffd3a4,0,.02,9,1.78,.06,11)
   for(let i=0;i<12;i++)g.box(0xd89665,0,.052,4+i*.66,1.78,.003,.03)
   // Four trapezoidal walls per tier, subdivided into framed panes.
   function house(x,z,w,d,h,tiers){
    let y=.26,u=w,v=d
    g.box(0xffebca,x,.17,z,w+.17,.28,d+.17)
    g.box(slate,x,y+.035,z,w+.07,.09,d+.07)
    flat(shades,x+.38,.088,z+.19,w*.81,d*.76)
    for(let i=0;i<14;i++){
     const a=between(-.35,.35)*w,b=between(-.34,.34)*d
     tree(g,x+a,.29,z+b,(.86-1.22*Math.max(Math.abs(a)/w,Math.abs(b)/d))*h*between(.55,.98),i%3===0)
    }
    for(const [frac,p,q] of tiers){
     const next=y+h*frac,A=p*w,B=q*d
     const base=[[-u,-v],[u,-v],[u,v],[-u,v]],top=[[-A,-B],[A,-B],[A,B],[-A,B]]
     for(let j=0;j<4;j++){
      const k=(j+1)%4,cols=Math.max(2,Math.round((j%2?v:u)/.66)),rows=Math.ceil((next-y)/.71)
      const at=(a,b)=>[x+((base[j][0]*(1-a)+base[k][0]*a)*(1-b)+(top[j][0]*(1-a)+top[k][0]*a)*b)*.5,y+b*(next-y),z+((base[j][1]*(1-a)+base[k][1]*a)*(1-b)+(top[j][1]*(1-a)+top[k][1]*a)*b)*.5]
      for(let r=0;r<=rows;r++)g.beam(cream,at(0,r/rows),at(1,r/rows),r===rows?.040:.019)
      for(let i=0;i<=cols;i++){
       g.beam(cream,at(i/cols,0),at(i/cols,1),i===cols||i===0?.034:.019)
       if(i===cols)continue
       for(let r=0;r<rows;r++){
        const l=i/cols,m=(i+1)/cols,t=r/rows,s=(r+1)/rows
        const tint=[0xa2d7e5,0x7be1e8,0xc3f7fb,0x83c6dc,0x6aadbe][(i+j+r*3)%5]
        glass.quad(tint,j===2?1:.78,at(l,t),at(m,t),at(m,s),at(l,s))
        if(i%2===0||frac>.31)g.beam(cream,at(l,r%2?s:t),at(m,r%2?t:s),.011)
       }
      }
     }
     y=next;u=A;v=B
    }
    g.box(cream,x,y+.037,z,u+.07,.075,v+.07)
   }
   house(-1.7,-.56,5.41,5.4,4.86,[[.24,.99,.99],[.5,.42,.42],[.1,.42,.42],[.16,.1,.1]])
   house(3.36,-.88,4.51,4.71,3.46,[[.34,.99,.99],[.51,.35,.35],[.15,.35,.35]])
   house(-5.7,.28,2.45,3.5,2.28,[[.58,.96,.96],[.42,.39,.92]])
   house(1.87,2.26,4.58,1.83,1.78,[[.6,.99,.99],[.4,.99,.36]])
   house(-2.84,2.85,3.3,1.27,1.5,[[.56,.99,.99],[.44,.99,.35]])
   for(const [x,z,h,r] of [[-5.01,-1,2.95,.46],[1.04,.53,2.74,.34],[5.77,-1.18,3.26,.49],[4.66,1.89,2.1,.41]]){
    g.cone(cream,x,.1,z,r,r,h,12)
    g.cone(slate,x,h-.31,z,r+.02,r+.02,.26,12)
    g.cone(cedar,x,h+.12,z,r*1.39,.046,r*1.8,12)
    g.cone(0xffc369,x,h+.12+r*1.75,z,.041,.015,.23,7)
   }
   g.box(0xdd8762,0,.81,2.92,1.9,1.6,2.23)
   g.box(cream,0,1.69,2.92,2.04,.21,2.37)
   g.box(slate,0,.77,4.061,1.02,1.35,.07)
   for(let j=-1;j<=1;j+=2)g.box(0xffc687,j*.235,.97,4.109,.374,.63,.04)
   for(let i=-2;i<=2;i++){
    if(!i)continue
    tree(g,i*1.54,.084,3.83,between(.9,1.33),false)
    flat(shades,i*1.54+.16,.093,3.81,.59,.31)
   }
   g.mesh(root);shades.mesh(root,shadow);glass.mesh(root,glaze);ambience.mesh(root)
   return root
  }
 function labSet(){
  const root=group(world),desk=group(root),scenery=buffer(),g=buffer(),light=buffer(),shadowing=buffer()
  const cream=0xf9f1d7,oak=0xcb8753,ink=0x17564e,brass=0xf4b54a
  hills(scenery,33,3,[0x9dcaca,0x6dad9e,0x40887c],-1.42)
  for(let i=0;i<70;i++)tree(scenery,between(-20,20),-8,between(-18,-9),between(4,7.1),true)
  for(let i=0;i<16;i++)cloud(scenery,between(-27,27),between(3.8,8),between(-37,-18),between(.76,1.84))
  scenery.mesh(root)
  // Workbench, observation window, field notebook, small forest specimen.
  g.box(cream,0,-5.93,0,46,.44,20)
  g.box(0xa4bb9b,0,-5.49,-8.2,48,.56,.73)
  for(let i=-3;i<=3;i++)g.box(0xdde5cf,2.9+8.8*i,3,-8.3,.42,18,.63)
  g.box(cream,0,7,-8.3,50,.31,.55)
  for(let i=0;i<10;i++)g.box(0xb9d2b0,i*4-18,-5.708,0,.027,.006,20)
  const plant=(x,z,s)=>{
   const y=-5.7
   g.cone(0xde7a4c,x,y,z,.67*s,.91*s,1.31*s,12)
   g.cone(0xffbd77,x,y+1.2*s,z,.947*s,.947*s,.21*s,12)
   g.cone(0x7d5138,x,y+1.4*s,z,.84*s,.84*s,.04*s,12)
   for(let i=0;i<14;i++)leaf(g,[0x3c966b,0x88bb45,0x43864e,0x578f35][i%4],x,y+1.43*s,z,s*between(1.5,2.98),.46*s,i*2.3,.51+i*.08)
   flat(shadowing,x+.47,y+.01,z,1.42*s,.87*s)
  }
  plant(-7.23,-.68,1.24);plant(8.8,-5,.88)
  for(let j=-1;j<2;j++){
   g.box([0x2d7773,0xc88644,0x82a99b][j+1],5.62,-5.27+.29*j,2.45,2.32,.286,1.86,.14*j)
   g.box(cream,5.62,-5.27+.29*j,2.45,2.26,.194,1.868,.14*j)
  }
  g.cone(0xf9e9bb,-5.89,-5.7,2.46,.53,.6,1.22,14)
  g.cone(0x804a2b,-5.89,-4.47,2.46,.519,.519,.008,14)
  g.box(0x0e4f4d,6,-5.59,-2.4,2.53,.2,1.71)
  g.box(0x346963,6,-4.72,-2.4,.53,1.53,.33)
  g.box(cream,6,-3.35,-2.4,4.04,2.88,.4)
  g.box(0x144749,6,-3.35,-2.19,3.69,2.55,.09)
  for(let i=0;i<13;i++)g.box(0x89dfb7,4.47+i*.24,-3.81,-2.131,.13,.12+.72*random(),.015)
  g.box(0xc9f5db,5.63,-2.76,-2.134,2.46,.13,.02)
  g.box(0x6abfaa,5.142,-3.045,-2.134,1.48,.082,.02)
  for(const [y,r,t,h,c] of [[-5.7,3.79,3.79,.19,ink],[-5.51,3.81,3.68,.43,cream],[-5.08,3.56,3.49,.13,ink],[-4.95,3.38,3.34,.12,brass],[-4.83,3.08,2.78,.21,ink]])g.cone(c,0,y,0,r,t,h,72)
  flat(shadowing,.25,-5.697,.11,4.36,3.96)
  light.cone(0xb5ffe5,0,-5.07,0,3.605,3.605,.083,80)
  for(let j=-21;j<=21;j++){
   const a=j*Math.PI/24
   g.box(ink,3.78*sin(a),-5.29,3.78*cos(a),.083,.15,.012,a)
  }
  g.mesh(desk);light.mesh(desk,glow);shadowing.mesh(desk,shadow)
  // Seamless transparent shell with a Fresnel rim and two long softbox reflections.
  const glassMaterial=new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.FrontSide,
   vertexShader:`varying vec3 n;varying vec3 eye;
    void main(){vec4 p=modelViewMatrix*vec4(position,1.0);eye=-p.xyz;n=normalMatrix*normal;
    gl_Position=projectionMatrix*p;}`,
   fragmentShader:`varying vec3 n; varying vec3 eye;
    void main(){
     vec3 normal=normalize(n);float rim=pow(1.0-max(dot(normal,normalize(eye)),0.0),3.4);
     vec2 p=normal.xy;float r=length(p);
     float a=(1.0-smoothstep(.018,.023,abs(r-.824)))*smoothstep(.22,.4,p.y)*smoothstep(.05,.13,-p.x);
     float b=(1.0-smoothstep(.007,.011,abs(r-.875)))*smoothstep(.33,.42,p.y)*smoothstep(.18,.22,p.x);
     float c=(1.0-smoothstep(.022,.027,abs(r-.81)))*smoothstep(.42,.54,-p.y)*smoothstep(.3,.45,p.x);
     float f=max(max(a,b),c*.57);
     gl_FragColor=vec4(mix(vec3(.73,.98,1.),vec3(1.,1.,.96),f),.045+rim*.87+f*.79);
    }`
  })
  const shell=new T.Mesh(new T.SphereGeometry(4.52,100,60),glassMaterial)
  desk.add(shell)
  const globe=group(root,0,-.35,0)
  const land=buffer(),water=buffer(),plants=buffer(),shade=buffer(),soil=buffer()
  const radius=3.54,lake=.036
  const bowl=(x,z)=>Math.hypot((x-1.14)/1.27,(z-.61)/.98)
  function height(x,z){
   const rim=bowl(x,z)
   const forest=.64*Math.exp(-((x+.78)**2+(z+2.03)**2)/1.56)+.31*Math.exp(-((x-2.42)**2+(z+1.1)**2)/1.14)
   const ripple=(sin(3*x+2*z)+cos(2*x-2.6*z)+sin(5*z-1.1*x))*.022
   return (.175+forest+ripple)*easing((rim-.67)/.73)-.38*(1-easing((rim-.23)/.74))
  }
  // Exact barycentric surface at the feet of the rabbits.
  const cells=new Map(),grid=(x,z)=>100*Math.floor(x*5)+Math.floor(z*5)
  function index(a,b,c){
   const u=b[0]-a[0],v=b[2]-a[2],p=c[0]-a[0],q=c[2]-a[2],det=u*q-v*p
   if(Math.abs(det)<1e-7)return
   const entry={a,b,c,u,v,p,q,det}
   for(let i=Math.floor(5*Math.min(a[0],b[0],c[0]));i<=Math.floor(5*Math.max(a[0],b[0],c[0]));i++)for(let j=Math.floor(5*Math.min(a[2],b[2],c[2]));j<=Math.floor(5*Math.max(a[2],b[2],c[2]));j++){
    const k=i*100+j
    if(!cells.has(k))cells.set(k,[])
    cells.get(k).push(entry)
   }
  }
  function floor(x,z){
   for(const {a,b,c,u,v,p,q,det} of cells.get(grid(x,z))||[]){
    const i=((x-a[0])*q-(z-a[2])*p)/det,j=((z-a[2])*u-(x-a[0])*v)/det
    if(i>=-1e-6&&j>=-1e-6&&i+j<=1.000001)return a[1]+i*(b[1]-a[1])+j*(c[1]-a[1])
   }
   return height(x,z)
  }
  const growth=[]
  const seedling=[-.88,.88]
  const delay=(x,z)=>Math.hypot(x-seedling[0],z-seedling[1])*.102
  const facet=(a,b,c)=>{
   const y=(a[1]+b[1]+c[1])/3,x=(a[0]+b[0]+c[0])/3,z=(a[2]+b[2]+c[2])/3
   const tint=y<.095?0xf8cc82:y>.38?0x78ae42:0x9bca52
   land.face(tint,between(.84,1.05),a,b,c)
   growth.push(delay(x,z))
   index(a,b,c)
  }
  const n=74
  let prev=land.loop(0,0,0,0,n)
  for(let k=1;k<=23;k++){
   const band=land.loop(0,0,0,radius*k/23,n,undefined,(k%2)*Math.PI/n)
   for(const p of band)p[1]=height(p[0],p[2])
   for(let j=0;j<n;j++){
    const v=(j+1)%n
    if(k>1)facet(prev[j],prev[v],band[j])
    facet(band[j],prev[v],band[v])
   }
   prev=band
  }
  for(const [y,r,c] of [[-.67,3.43,0x996043],[-.97,3.28,0x754637],[-1.31,3.04,0x543f40],[-1.42,2.89,0x98735c],[-1.93,2.42,0x684d42],[-2.44,1.64,0x493739],[-2.77,.05,0x322e36]]){
   const next=soil.loop(0,y,0,r,n)
   for(const pp of next)pp[1]+=.057*sin(pp[0]*2+pp[2]*3)
   soil.join(c,next,prev,.88)
   prev=next
  }
  const top=land.mesh(globe),color=top.geometry.attributes.color
  const colorSource=color.array.slice(),soilRgb=pigment(0xd3995d)
  soil.mesh(globe)
  water.fill(0x4bc9ca,1.14,0,.61,water.loop(1.14,0,.61,1.43,45,1.13))
  const pond=water.mesh(globe),ripples=buffer()
  for(let i=0;i<32;i++){
   const x=between(.18,2.08),z=between(-.09,1.3)
   if(bowl(x,z)<.75)ripples.box(0xc8fff8,x,.004,z,between(.08,.25),.002,.019,.1)
  }
  const glints=ripples.mesh(globe,glow)
  const growthSpans=[]
  function grow(x,y,z,start,fn){
   const j=plants.pts.length
   fn()
   growthSpans.push({j,k:plants.pts.length,x,y,z,start})
  }
  function treeAt(x,z,h,pine=true){
   const y=floor(x,z)
   grow(x,y,z,delay(x,z)+.11,()=>tree(plants,x,y,z,h,pine))
   flat(shade,x+.024*h,y+.008,z,h*.22,h*.13)
  }
  const trunks=[[-2.8,-.61,1.41],[-2.54,-1.89,1.01],[-1.89,-1.84,1.95],[-1.26,-2.52,2.35],[-.74,-2.98,1.5],[-.47,-1.77,1.69],[.15,-2.72,1.72],[.72,-2.21,1.43],[1.37,-2.49,2.11],[1.89,-2.16,1.23],[2.37,-1.35,1.53],[2.95,-.28,.78],[2.41,1.74,1.04],[-2.71,1.67,1.45],[-2.06,2.28,1.16],[-2.24,-.91,1.26],[-1.24,-.82,.61],[.32,-1.56,.92],[1.05,-1.48,.77],[.83,2.65,.92]]
  trunks.forEach(([x,z,h],i)=>treeAt(x,z,h,i%3!==0))
  function flower(x,z,s){
   const y=floor(x,z)-.01
   grow(x,y,z,delay(x,z)+.12,()=>{
    plants.cone(0x3a8336,x,y,z,.011,.008,s,4)
    const c=random()>.34?0xffe8a4:0xff9e9a
    for(let j=0;j<5;j++)plants.pebble(c,x+s*.21*cos(tau*j/5),y+s,z+s*.21*sin(tau*j/5),s*.161,s*.124,s*.165,4)
    plants.pebble(0xf2a829,x,y+s+.012,z,s*.17,s*.2,s*.17,5)
   })
  }
  for(let j=0;j<380;j++){
   const r=between(.05,3.39),a=j*2.41,x=r*sin(a),z=r*cos(a),y=floor(x,z)-.017
   if(y<.083||Math.abs(z-.44)<.31&&x> -2.3&&x<0||delay(x,z)<.025)continue
   if(j%9===0)flower(x,z,between(.116,.25))
   else grow(x,y,z,delay(x,z)+.034,()=>sprig(plants,j%2?0x629d39:0x4c8a32,x,y,z,between(.073,.18)))
  }
  for(let j=0;j<19;j++){
   const a=tau*j/19,x=1.14+1.23*cos(a),z=.61+.93*sin(a),r=between(.06,.19)
   grow(x,floor(x,z),z,.03,()=>plants.pebble(0x9a9d76,x,floor(x,z),z,r,.89*r))
  }
  const px=seedling[0],pz=seedling[1],py=floor(px,pz)
  grow(px,py,pz,.012,()=>{
   plants.cone(0x50972f,px,py-.012,pz,.027,.013,.21,7)
   leaf(plants,0x97dc3f,px,py+.18,pz,.39,.102,-1.45,.49)
   leaf(plants,0x70ba2d,px,py+.196,pz,.33,.094,1.23,.67)
  })
  const flora=plants.mesh(globe),vertices=flora.geometry.attributes.position
  const original=vertices.array.slice()
  flora.frustumCulled=false
  const cast=shade.mesh(globe,shadow)
  let prior=-1
  function hydrate(f){
   if(f===prior)return
   prior=f
   pond.position.y=lake-.42*(1-easing(f/.34));glints.position.y=pond.position.y
   for(let i=0;i<growth.length;i++){
    const q=easing((f-growth[i])/.14),r=soilRgb.r*(1-q),g=soilRgb.g*(1-q),b=soilRgb.b*(1-q)
    for(let j=i*9;j<i*9+9;j+=3){
     const amount=.78+colorSource[j+1]*.33
     color.array[j]=r*amount+q*colorSource[j];color.array[j+1]=g*amount+q*colorSource[j+1];color.array[j+2]=b*amount+q*colorSource[j+2]
    }
   }
   color.needsUpdate=true
   for(const s of growthSpans){
    const q=easing((f-s.start)/.22),k=1-q
    for(let j=s.j;j<s.k;j+=3){
     vertices.array[j]=s.x*k+original[j]*q;vertices.array[j+1]=s.y*k+original[j+1]*q;vertices.array[j+2]=s.z*k+original[j+2]*q
    }
   }
   vertices.needsUpdate=true
   cast.visible=f>.84;flora.visible=f>0;pond.visible=f>0
  }
  const residents=[]
  function hare(x,z,scale,coat){
   const bunny=group(globe),head=group(bunny,0,.205,.097),limbs=[],ears=[],lids=[]
   bunny.scale.setScalar(scale)
   const body=buffer(),face=buffer()
   body.box(coat,0,.172,0,.245,.21,.32)
   body.box(0xfff8d9,0,.187,-.193,.085,.089,.078)
   face.box(coat,0,.064,.071,.237,.199,.211)
   face.box(0xfff2cd,0,.018,.186,.146,.089,.067)
   face.box(0x462f2f,0,.044,.228,.042,.039,.026)
   for(const j of [-1,1]){
    const eye=buffer(),ear=buffer()
    eye.box(0x34332f,0,0,0,.037,.049,.026)
    eye.box(0xfff8ed,-.008,.011,.015,.009,.011,.004)
    const lid=eye.mesh(head)
    lid.position.set(j*.074,.082,.179);lids.push(lid)
    ear.box(coat,0,.117,0,.072,.242,.067)
    ear.box(0xf59f88,0,.126,.036,.046,.174,.012)
    const e=ear.mesh(head)
    e.position.set(j*.061,.151,.053);ears.push(e)
    for(let i of [-1,1]){
     const foot=buffer()
     foot.box(coat,0,.053,0,.076,.106,.097)
     const paw=foot.mesh(bunny)
     paw.position.set(j*.077,0,.117*i);limbs.push(paw)
    }
   }
   body.mesh(bunny);face.mesh(head)
   const ellipse=buffer();flat(ellipse,0,0,0,.223,.194)
   const sm=ellipse.mesh(globe,shadow);residents.push(bunny,sm)
   return (time,advance)=>{
    const f=advance?easing(time/.61):1,step=f*2,jump=Math.sin(Math.PI*(step%1))**2
    const u=x+.77*(f-1),v=z+.15*(f-1),bed=floor(u,v)
    const orientation=1.002+.163*sin(time*4)
    bunny.position.set(u,bed+.194*jump*scale,v);bunny.rotation.y=orientation
    sm.position.set(u,bed+.009,v);sm.scale.setScalar(scale*(1-jump*.4))
    head.rotation.x=(.82+.14*sin(time*33))*easing((time-.6)/.15)-.18*jump
    head.rotation.y=.08*sin(time*6)-.48*easing((time-.33)/.24)
    for(let j=0;j<2;j++){
     ears[j].rotation.z=(j?1:-1)*(-.155-.071*sin(time*17+j))
     ears[j].rotation.x=-.16-jump*.34+.12*sin(time*14+j)
     lids[j].scale.y=time>.51&&time<.54?.14:1
    }
    limbs.forEach((p,i)=>{
     p.rotation.x=(i%2?1:-1)*jump*.64
     const dx=p.position.x,dz=p.position.z
     p.position.y=(floor(u+(dx*cos(orientation)+dz*sin(orientation))*scale,v+(dz*cos(orientation)-dx*sin(orientation))*scale)-bed)/scale
    })
   }
  }
  const lead=hare(-.64,.49,1.06,0xffe4ad),other=hare(-1.67,-.24,.76,0xe4ac77)
  const moving=group(globe)
  const butterfly=(c,x,y,z)=>{
   const wings=[]
   for(const j of [-1,1]){
    const w=buffer()
    w.face(c,1,[0,0,0],[.092*j,.021,-.061],[.088*j,.004,.059])
    w.face(0xfff2b5,.97,[.092*j,.021,-.061],[.112*j,.012,.014],[.088*j,.004,.059])
    wings.push(w.mesh(moving))
   }
   return t=>wings.forEach((w,j)=>{
    w.position.set(x+.31*sin(t*5+y),y+.11*cos(t*9)+.026*sin(t*21),z+.26*cos(t*5))
    w.rotation.z=(j?1:-1)*(.53+.71*sin(t*87))
   })
  }
  const first=butterfly(0xffc014,-1.68,.71,.63),second=butterfly(0xff885e,.5,.61,-.21)
  return {root,desk,globe,animate(f,i,t){
   hydrate(f)
   lead(i===4?t:.6+t*.37,i===4);other(t+.27,false)
   first(t);second(t)
   glints.position.x=sin(7*t)*.046
   moving.visible=f>.68&&!gentle195;glints.visible=f>.3
   // The rabbits and their shadows are the four children between trees and wings.
   for(const object of residents)object.visible=i>=4
  }}
 }
 const desert=desertSet(),lab=labSet()
 const dust=new T.BufferGeometry()
 const grain=[]
 for(let i=0;i<390;i++)grain.push(between(-9,9),between(-4.6,6),between(-4,6))
 dust.setAttribute('position',new T.Float32BufferAttribute(grain,3))
 const dustMat=new T.PointsMaterial({size:.027,color:0xfff6cf,transparent:true,opacity:.76,depthWrite:false})
 const motes=new T.Points(dust,dustMat)
 world.add(motes)
 let screenW=1,screenH=1,ratio=1,small=false
 const resize=()=>{
  screenW=canvas.clientWidth||innerWidth;screenH=canvas.clientHeight||innerHeight
  ratio=screenW/screenH;small=ratio<.95
  const cap=typeof quality!=='undefined'&&quality==='fast'?880000:1960000
  const dpr=Math.min(devicePixelRatio,1.55,Math.sqrt(cap/(screenW*screenH)))
  gl.setSize(Math.max(1,Math.round(screenW*dpr)),Math.max(1,Math.round(screenH*dpr)),false)
 }
 function camera(x,y,z,yaw,pitch,height,sx,sy){
  const dist=height/(2*Math.tan(lens.fov*Math.PI/360))
  lens.setViewOffset(screenW,screenH,(.5-sx)*screenW,(.5-sy)*screenH,screenW,screenH)
  lens.position.set(x+dist*sin(yaw)*cos(pitch),y+dist*sin(pitch),z+dist*cos(yaw)*cos(pitch))
  lens.lookAt(x,y,z)
 }
 function draw(i,f){
  const p=easing(f),step=.72*f+.28*p
  desert.visible=i<2;lab.root.visible=i>=2
  lab.desk.visible=i===2||i===5
  motes.visible=i>=2
  if(i<2){
   if(i===0)camera(0,1.76,.3,.49-.33*step,.233-.115*step,(small?14.6/ratio:13.98)*(1-.16*step),small?.51:.55,small?.411:.424)
   else camera(-.23,1.95,.26,-.28+.22*step,.077+.085*step,(small?12.8/ratio:10.62)*(1-.09*step),small?.52:.758,small?.426:.42)
  }else{
   lab.globe.position.y=i===3||i===4?0:-.35
   lab.globe.rotation.y=i===2?-.27+.27*step:i===5?.06+.31*step:0
   motes.position.set(sin(step),.59*step,0)
   if(i===2){
    camera(0,-.28,0,.18-.14*step,.092+.109*step,(small?11.2/ratio:16.43)*(1-.13*step),small?.5:.625,small?.38:.412)
   }else if(i===3){
    camera(-.88,.343,.88,.02+.22*step,.15+.33*step,(1.49+1.92*p)*(small?1/ratio:1),small?.5:.568,small?.381:.41)
   }else if(i===4){
    const along=easing(f/.61)
    camera(-1.41+.77*along,.423+.092*(1-along),.44,.61-.39*step,.16-.044*step,(1.50-.27*step)*(small?1/ratio:1),small?.5:.59,small?.38:.41)
   }else{
    camera(0,-.15,0,-.097+.147*step,.153+.082*step,(small?10.61/ratio:14.54)*(1+.066*step),small?.5:.668,small?.364:.414)
   }
   lab.animate(i===2?0:i===3?bound(f*1.13):1,i,f)
  }
  gl.render(world,lens)
 }
 function dispose(){
  const geometries=new Set(),materials=new Set()
  world.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material)materials.add(o.material)})
  for(const a of geometries)a.dispose()
  for(const a of materials)a.dispose()
  gl.dispose()
  if(gl.forceContextLoss)gl.forceContextLoss()
 }
 return {draw,resize,dispose}
 }
 return {play,stop(){active?.end()},get active(){return !!active}}
})()
