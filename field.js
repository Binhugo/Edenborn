// V1.8 field instruments. These views never draw from the simulation RNG.
const habitatLayers=[
 ['食物','可食嫩叶与水域饵料','贫乏','丰富',0x168564],
 ['饮水','湖岸与水面可达性','干燥','近水',0x168fcc],
 ['隐蔽','树冠与灌木提供的遮蔽','开阔','隐蔽',0x286345],
 ['捕食','狐狸活动及兔群暴露风险','低风险','高风险',0xd54131],
 ['温度','坡向、树荫与水温 · °C','−5 °C','40 °C',0xd84e31],
 ['湿度','近地相对湿度 · %','0%','100%',0x1471ae],
 ['土水','根区保水与岸边补水','干燥 0','湿润 100',0x126ea5],
 ['养分','土壤养分 × 基质肥力，水域为水中养分','贫瘠','充足',0x387039],
 ['氧气','局部耗氧压力估计 · 深色表示风险更高','低负荷','高负荷',0xca4939],
 ['光照','冠层遮阴与水体浑浊后的等效日照','0 h','16 h',0xe98422]
]
let mapLayer=-1,mapStamp='',mapBase,watchAnimal=null
const habitatMap=new T.Mesh(new T.BufferGeometry(),new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.72,depthWrite:false,side:T.DoubleSide}))
habitatMap.visible=false;habitatMap.renderOrder=2;scene.add(habitatMap)
function setLayer(n){
 mapLayer=n;mapStamp='';redraw=true
 const legend=$('#ecoLegend')
 legend.hidden=n<0
 $('#layers18').textContent=n<0?'生态图层':habitatLayers[n][0]+'图层'
 if(n<0)return
 const [name,desc,low,high,tone]=habitatLayers[n]
 legend.innerHTML='<b>'+name+'</b><span>'+low+'</span><i style="--tone:#'+tone.toString(16).padStart(6,'0')+'"></i><span>'+high+'</span><button aria-label="关闭图层">×</button>'
 if(n===4)legend.querySelector('i').style.background='linear-gradient(90deg,#327cc0,#fff4b6,#d84e31)'
 if(n>=4)legend.insertAdjacentHTML('beforeend','<output id="probe193">移动鼠标测量</output>')
 legend.title=desc
 legend.querySelector('button').onclick=()=>setLayer(-1)
}
function fieldPanel(){
 const q=limits(true)
 wide('生态图层 · '+w.name,'<p>选择图层查看地表分布。每半个游戏日更新一次。移动鼠标读取局部数值。温度色标随球内气温调整，上下各 6 °C。灰色表示不适用。</p><div class="layerList">'+habitatLayers.map(([name,desc,lo,hi,c],i)=>'<button data-eco="'+i+'" style="--tone:#'+c.toString(16)+'"><b>'+name+'</b><span>'+desc+'</span></button>').join('')+'</div><p>氧气图显示耗氧压力估计，气氧与湖水溶氧分别按全球、全湖混合计算。养分颜色表示相对供应。食物以草食动物和水生动物为参考。饮水显示近岸条件，隔离带与陡坡仍可能阻挡动物。狐狸越近、掩护越少，兔群风险越高。观赏模式仅追逐，不捕杀。</p><p>现有 '+q.pop.reduce((n,v)=>n+v,0)+' 只动物 · '+q.canopy+' 株乔木</p>',{关闭图层:()=>setLayer(-1)})
 all('[data-eco]').forEach(b=>b.onclick=()=>{dlg.close();select(0);setLayer(+b.dataset.eco)})
}
function paintHabitat(){
 habitatMap.visible=mapLayer>=0&&!scenic&&!waterView&&!pendingDive&&!tool&&!netMode
 $('#ecoLegend').hidden=!habitatMap.visible
 if(!habitatMap.visible)return
 const stamp=mapLayer+'-'+Math.floor(w.day*2)+'-'+w.id+'-'+w.plants.length+'-'+w.animals.length+'-'+hasLake()
 if(mapBase===ground&&stamp===mapStamp)return
 mapBase=ground;mapStamp=stamp
 prepareSurface()
 const geo=habitatMap.geometry
 if(!geo.attributes.position){
 geo.setAttribute('position',new T.BufferAttribute(new Float32Array(24*88*18),3))
 geo.setAttribute('color',new T.BufferAttribute(new Float32Array(24*88*18),3))
 }
 const pos=geo.attributes.position,col=geo.attributes.color
 if(mapLayer===4){
  tempCenter193=Math.round(w.env.temp)
  const bounds=$('#ecoLegend').querySelectorAll('span')
  bounds[0].textContent=(tempCenter193-6)+' °C'
  bounds[1].textContent=(tempCenter193+6)+' °C'
 }
 const weights=heat193;weights.fill(0)
 function spread(p,r,v){
 const X=Math.round(p.x*4+20),Z=Math.round(p.z*4+20)
 for(let j=Math.max(0,Z-r);j<=Math.min(40,Z+r);j++)for(let i=Math.max(0,X-r);i<=Math.min(40,X+r);i++){
 if(w.evo.divider&&(i<20)!==(p.x<0))continue
 weights[j*41+i]+=v*Math.max(0,1-((i-X)**2+(j-Z)**2)/(r*r))
 }
 }
 if(mapLayer===0){
 for(const p of w.plants)if(!isAquatic(p)&&plantType(p)!==8)spread(p,3,Math.max(0,p.b-(p.k?1.4:.22))*.48)
 for(const p of w.web.patches)if(aquaticTaxon(p.k))spread(p,2,p.b*.43)
 }
 if(mapLayer===8){
  for(const a of creatures())spread(a,4,kind(a)===2?.18:.12)
  for(const a of w.web.patches)spread(a,3,Math.min(.25,a.b*.05))
 }
 if(mapLayer===3)for(const a of w.animals)if(a.k===1)spread(a,10,1)
 const cool=new T.Color(0x327cc0),warm=new T.Color(0xfff4b6)
 const dark=new T.Color(habitatLayers[mapLayer][4]),pale=new T.Color(0xffedb1),tone=new T.Color()
 for(const p of tintCells.values()){
 const m=micro(p),water=hasLake()&&m.h<.08,n=weights[gridIndex(p.x,p.z)]
 const value=mapLayer===0?(water?w.algae/Math.max(12,w.waterArea*area()*8)+n:n):mapLayer===1?(water?1:m.bank?.82:m.soil*.003):mapLayer===2?m.shadow:water?0:n*(1-.75*m.shadow)
 const level=mapLayer<4?value:reading193(p,m,water,n)[0]
 if(level==null)tone.set(0x9ca9a7)
 else if(mapLayer===4)tone.copy(warm).lerp(level<.5?cool:dark,clamp(Math.abs(level-.5)*2,0,1))
 else tone.copy(pale).lerp(dark,clamp(level,0,1))
 for(const j of p.idx){pos.setXYZ(j,p.x,Math.max(ground.geometry.attributes.position.getY(j),hasLake()?.08:-4)+.019,p.z);col.setXYZ(j,tone.r,tone.g,tone.b)}
 }
 pos.needsUpdate=col.needsUpdate=true;geo.computeBoundingSphere()
}
function lifePanel(){
 const locked=!canEditBall(w),dis=locked?'disabled':''
 const preset=['加入自然衰老、植物消亡和小型生物死亡。免管体力、饮水和繁殖时机。','再开启体力与饮水需求，全部机制生效。仅此预设可获硬核认证。','保护动植物、藻类与小型生物，保留生长、觅食和繁殖。默认收起科研面板。',null,'只需应对动物饥饿、环境致死及狐狸捕兔。保护植物与小型生物，动物不会老死。','在轻松基础上开启繁殖季节、求偶距离与产卵条件。免管体力与饮水。']
 const origin=w.customRules??ruleMask()
 wide('生态模式 · '+w.name,'<p>'+(locked?'实验与结算期间锁定。':'按球独立设置。选择预设立即生效，自定义需点击应用。')+'</p><div class="lifeOptions modeGrid">'+[2,4,0,5,1].map(i=>'<button data-life="'+i+'" class="'+(i===styleIndex()?'current':'')+'" '+dis+'><b>'+playStyles[i]+(i===styleIndex()?'　✓':'')+'</b><span>'+preset[i]+'</span><span>'+lifeSummary(lifeCredit(lifePresets[i]))+'</span></button>').join('')+'</div>'+
 '<details class="box"><summary>对照各模式的机制开关</summary><div style="overflow:auto"><table><tr><th>机制</th>'+[2,4,0,5,1].map(i=>'<th>'+playStyles[i]+'</th>').join('')+'</tr>'+lifeFeatures.map((name,j)=>'<tr><td>'+name+'</td>'+[2,4,0,5,1].map(i=>'<td>'+(lifePresets[i]&(1<<j)?'开':'—')+'</td>').join('')+'</tr>').join('')+'</table></div></details><div class="box"><b>自定义'+(styleIndex()===3?'　✓ 当前模式':'')+'</b>　勾选启用，取消可免除对应风险。<div class="ruleGrid">'+lifeFeatures.map((name,i)=>'<label><input type="checkbox" data-rule="'+(1<<i)+'" '+(origin&(1<<i)?'checked':'')+' '+dis+'>'+name+'</label>').join('')+'</div><div class="ruleApply"><strong id="rulePreview"></strong><button class="go" data-life="3" '+dis+'>应用自定义</button></div></div>'+
 '<p>前四项各 1 点，其余各 2 点。满分 16 点，6 点起有资源，10 点起可抽卡和提升专精，13 点起可评 S。新物种按发现、复核与投稿中最宽松的规则结算。</p><details><summary>保护与繁殖说明</summary><p>保护会保留存活所需的生物量，取食和物质循环继续。主动收集、地形修改和蝌蚪变态不受保护。繁殖仍需合适的资源与空间。繁殖季节限制仅在开启四季时生效。狐狸捕杀开关仅控制兔子被捕杀，小型生物保护另设。</p></details>',{动物名册:animalRoster})
 const inputs=all('[data-rule]'),mask=()=>Array.from(inputs).reduce((m,x)=>x.checked?m|Number(x.dataset.rule):m,0)
 function preview(){const c=lifeCredit(mask());$('#rulePreview').textContent=c.level+' / 16　'+lifeSummary(c)}
 inputs.forEach(x=>x.onchange=preview);preview()
 all('[data-life]').forEach(b=>b.onclick=()=>{
  if(!canEditBall(w))return
  const mode=+b.dataset.life
  if(mode===3)w.customRules=mask()
  changeLifeMode(mode);dlg.close();hud();save('auto');toast('本球已切换为'+playStyles[mode]+'模式')
 })
}
function animalRoster(){
 const list=creatures().sort((a,b)=>kind(a)-kind(b)||a.id-b.id)
 wide('动物名册 · '+w.name,popCards194(population194(),null,true)+'<p>点选个体查看行为与配对条件。同分支的两只成体可配对。</p><div class="animalRoster">'+list.map((a,i)=>'<button data-ind="'+i+'"><b>'+(a.shine?'◆ ':'')+escapeText(speciesOf(a).name)+' #'+a.id+'</b><span>'+stageOf(a)+' · '+a.action+'</span></button>').join('')+'</div>'+(list.length?'':'<p>本球暂时没有脊椎动物，请从底部「动物」栏投放。</p>'),{生态模式:lifePanel})
 all('[data-ind]').forEach(b=>b.onclick=()=>individual(list[+b.dataset.ind]))
}
function profile18(a){
 const k=kind(a),r=lifeRules[k],stage=stageOf(a)
 const pair=partnerOf(a,a.wild?w.pond:w.animals)
 const group=a.wild?w.pond:w.animals
 const capacity=limits().breeding[k],pop=group.filter(b=>kind(b)===k).length
 const issue=barrier194(a,k,capacity,pop)
 const status=a.brood?(k===2||k===3?'孵化':'妊娠')+' · 剩约 '+Math.max(0,a.brood.left).toFixed(1)+' 天':issue?'配对限制 · '+issue:!pair?'附近缺少可配对的同分支成体':closeMate194(a,pair)?'可与 #'+pair.id+' 配对':'同伴 #'+pair.id+' 尚未靠近'
 const pct=v=>Math.round(100*clamp(v,0,1))+'%'
 return '<div class="lifeFacts"><b>'+stage+'</b>'+(detailedNeeds()?'<span>体力 '+pct(a.stamina)+'</span>':'')+(!enabledLife(2)||k===2||k===3?'':'<span>口渴 '+pct(a.thirst)+'</span>')+(!enabledLife(16)?'<span>免饥饿死亡</span>':'<span>饱食 '+pct(a.e/(r.food*a.dna[4]))+'</span>')+'</div><div class="box"><b>'+status+'</b><br>同类 '+pop+' 只 · 当前繁殖上限 '+capacity+' 只 · '+playStyles[styleIndex()]+'模式</div><details open><summary>近期行为</summary><p>'+(a.events?.length?a.events.map(escapeText).join('<br>'):'正在记录行为变化')+'</p></details>'
}
function watchFromAbove(a){
 select(0);setLayer(-1);watchAnimal=a;zoom=Math.max(zoom,2.35);el=Math.max(.52,el);redraw=true
 $('#watch18').hidden=false
 $('#watch18').textContent='结束跟随 · '+speciesOf(a).name+' #'+a.id+' ×'
}
function stopWatch(){
 watchAnimal=null;$('#watch18').hidden=true;redraw=true
}
function followAnimalCamera(){
 const a=watchAnimal
 if(!a)return
 if(a.e<=0||!(a.wild?w.pond:w.animals).includes(a)){stopWatch();return}
 const p=poses.get(a),body=contact206.pose(a)||(a.wild&&a.k===0?fishBodies205.get(a):null),x=body?.x??p?.sx??a.x,z=body?.z??p?.sz??a.z
 const y=a.wild&&a.k!==2?.1:robotFloor(x,z)+.2
 const d=y*Math.cos(el)*Math.sin(el)/Math.max(.16,Math.sin(el)**2)
 const X=x-d*Math.sin(az),Z=z-d*Math.cos(az)
 if(panX===X&&panZ===Z)return
 panX=X;panZ=Z;camera()
}
function bindField(){
$('#watch18').onclick=()=>{stopWatch();resetCam()}
$('#layers18').onclick=fieldPanel
$('#lifeMode').onclick=lifePanel
$('#showResearch').onclick=()=>{w.showResearch=!w.showResearch;if(w.showResearch&&$('#task').hidden)setFold('task',false);hud()}
$('#animalIndex').onclick=animalRoster

}

let tempCenter193=18
const heat193=new Float32Array(1681),probeRay193=new T.Raycaster()
let probeTime193=0
function reading193(p,m,water,n){
 const e=w.env
 if(mapLayer===4){
  const temp=water?e.waterTemp:m.temp
  return [(temp-tempCenter193+6)/12,(water?'水温 ':'气温 ')+temp.toFixed(1)+' °C']
 }
 if(mapLayer===5)return [m.rh/100,m.rh.toFixed(1)+'%']
 if(mapLayer===6)return water?[null,'水域无土水读数']:[m.soil/100,m.soil.toFixed(1)]
 if(mapLayer===7){
  const nutrient=water?(e.lakeN||0)/(.16*lakeSize()):w.soil*m.fertility/(110*area())
  return [nutrient,(water?'水中养分 ':'土壤供应指数 ')+(water?e.lakeN||0:nutrient).toFixed(2)]
 }
 if(mapLayer===8){
  const oxygenNow=water?wetOxygen():oxygen()
  const load=water?(waterLitter()/lakeSize()*.36+(e.bloom||0)*.18):0
  const level=clamp(1-oxygenNow/(water?100:21)+load+n,0,1)
  return [level,(water?'全湖溶氧 ':'全球气氧 ')+oxygenNow.toFixed(1)+'% · 估计负荷 '+Math.round(level*100)+'/100']
 }
 const light=water?effectiveLight()*(1-gardenShade()):m.light
 return [light/16,light.toFixed(1)+' h']
}
function probe193(e){
 if(mapLayer<4||!habitatMap.visible||e.buttons||performance.now()-probeTime193<70)return
 probeTime193=performance.now()
 const rect=view.getBoundingClientRect()
 probeRay193.setFromCamera({x:(e.clientX-rect.left)/rect.width*2-1,y:1-(e.clientY-rect.top)/rect.height*2},cam)
 const p=probeRay193.intersectObject(habitatMap,false)[0]?.point
 const out=$('#probe193')
 if(!out)return
 if(!p){out.textContent='移动鼠标测量';return}
 const m=micro(p)
 out.textContent=reading193(p,m,hasLake()&&m.h<.08,heat193[gridIndex(p.x,p.z)]||0)[1]
}
