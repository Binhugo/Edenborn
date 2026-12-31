const machines=[
 ['logger','多时段记录仪',1,25,'每日 4 次测量，记录昼夜偏差'],
 ['feedback','精密反馈控制器',2,42,'温湿度和灌排设备漂移降至基础值的 12%'],
 ['spectrometer','高频监测站',3,60,'每日 8 次测量，替代多时段记录仪'],
 ['pump','增氧泵',1,22,'换气调节上限升至 250%'],
 ['climate','温控器',2,35,'加快追踪设定温度'],
 ['water','蓄水器',3,42,'灌排流量上限增至 60 / 天']]
let currentNotice='',noticeRows=[],noticeWorld,miniWorld,miniKey='',noticeRisk=-1
function moveBall(dir){
 if(w.pending)return showCards()
 if(globes.length<2)return station()
 const pause=paused,speed=rate
 w.running=false
 if(jumpGlobe((globes.indexOf(w)+dir+globes.length)%globes.length)){
 w.running=false;delete w.alert;init();paused=pause;rate=speed;hud();save('auto')
 }
}
function moveAlert(dir){
 currentNotice=noticeRows[(noticeRows.findIndex(r=>r.label===currentNotice)+dir+noticeRows.length)%noticeRows.length].label
 stationHUD()
}
function noticesForBall(){
 const rows=alerts()
 if(!w.plants.length&&!w.algae)rows.push({label:'建立生产者',risk:0,x:'',tip:'先配置水源与气候，再引入适生植物或水藻。'})
 else if(!w.web.patches.some(a=>decomposerTaxon(a.k)))rows.push({label:'补充分解者',risk:0,x:'',tip:'陆地有枯落物时可引入蚯蚓或腐生真菌。湖底有机物充足、溶氧稳定时再引入水虱或水生真菌。'})
 if(supportLoad()>.01)rows.push({label:'减少外力',risk:0,x:'',tip:'逐项减少喷雾、灌排和主动过滤，观察一个昼夜的水分与氧气。封闭策略可选逐步撤除。'})
 if(!rows.length)rows.push({label:'持续观察',risk:0,x:'',tip:'当前没有越线指标，查看数据观测，比较相邻几天的氧气和植被量。'})
 return rows.sort((a,b)=>b.risk-a.risk)
}
function drawMini(){
 const key=[Math.floor(w.day),w.ctrl.scene,w.plants.length,w.waterArea,hasLake(),w.animals.length,w.pond.length,w.editsVersion,w.web.patches.length].join('/')
 if(miniWorld===w&&miniKey===key)return
 miniWorld=w;miniKey=key
 const ctx=$('#mini').getContext('2d')
 ctx.clearRect(0,0,110,110);ctx.save();ctx.translate(55,55)
 ctx.beginPath();ctx.arc(0,0,50,0,7);ctx.clip()
 ctx.fillStyle='#'+(climates[w.ctrl.scene]?.[6]||0xa78462).toString(16).padStart(6,'0');ctx.fillRect(-51,-51,102,102)
 for(let x=-48;x<=48;x+=5)for(let z=-48;z<=48;z+=5){
 const h=height(x/11,z/11)
 ctx.fillStyle=h<.1?'#f3cf934d':'rgba(34,49,34,'+Math.min(.42,h*.22)+')'
 ctx.fillRect(x,z,5,5)
 }
 function dot(p,c,size){ctx.fillStyle=c;ctx.fillRect(p.x*11-size/2,p.z*11-size/2,size,size)}
 if(hasLake())for(const p of w.cells)dot(p,'#50bed0',3)
 for(const p of w.plants)dot(p,isCanopy(p)?'#135345':'#669638',isCanopy(p)?6:3)
 for(const a of creatures())dot(a,'#ffcc77',4)
 ctx.strokeStyle='#fffffdac';ctx.lineWidth=4;ctx.stroke();ctx.restore()
 $('#miniScene205').textContent=sceneName()
 $('#miniInfo205').textContent='第 '+(1+Math.floor(w.day))+' 天 · '+bioMetrics().rich+' 种'
}
function noticeText205(row,compact=false){
 const percent=row.label.endsWith(' %')
 let name=percent?row.label.slice(0,-2):row.label
 if(compact)name=name.replace('环境压力','压力').replace('溶氧饱和度','溶氧')
 return name+(row.x!==''&&row.x!=null?' '+row.x+(percent?'%':''):'')
}
function stationHUD(){
 if(!globes.includes(w))return
 if(noticeWorld!==w){noticeWorld=w;currentNotice='';noticeRisk=-1}
 const n=globes.filter(g=>g!==w&&g.alert).length
 $('#station').title=(w.lab.stationName||'球站')+' · '+w.name
 $('#station').textContent=(w.lab.stationName||'球站')+' · '+w.name+' '+(globes.indexOf(w)+1)+'/'+globes.length+(n?' ●'+n:'')
 if(!$('#base').hidden)drawMini()
 noticeRows=noticesForBall()
 let ix=noticeRows.findIndex(r=>r.label===currentNotice)
 if(ix<0||noticeRows[0].risk>noticeRisk)ix=0
 noticeRisk=noticeRows[0].risk
 const top=noticeRows[ix];currentNotice=top.label
 $('#health').className='risk'+top.risk
 updateMarkup('#health','<span>'+['建议','警告','危机'][top.risk]+' · '+escapeText(noticeText205(top,true))+'</span><small>详细建议　'+(ix+1)+' / '+noticeRows.length+' ↗</small>')
 $('#prevAlert').disabled=$('#nextAlert').disabled=noticeRows.length<2
 $('#hideGear').textContent=w.hideGear?'显示设备':'隐藏设备'
 $('#hideGear').setAttribute('aria-pressed',String(!!w.hideGear))
 $('#hideGear').title='只改变画面，不改变设备运行'
 const mode=w.assistMode||'fade'
 $('#assistPct').textContent=(w.openPower??100)+'%'
 $('#assistRatio').disabled=!!(w.closed||w.report||w.pending)
 $('#assistRatio').value=w.openPower??100
 $('#assist').value=mode;$('#assist').disabled=!!(w.closed||w.pending||w.report)
 $('#powerRead').textContent=w.closed?'辅助功率 '+Math.round(supportPower()*100)+'% · 负荷 '+Math.round(supportLoad()*100)+'% ›':({fade:'前 '+duration()/4+' 天撤除辅助',off:'封闭即撤除辅助',keep:'保留外力，影响评分'})[mode]+' ›'
 if(w.noticeText){toast(w.noticeText+' · 点击左下角查看建议');delete w.noticeText}
}
function detailedAdvice(r){
 const x=r.label,e=w.env,c=w.ctrl,band=climates[c.target],v=n=>n.toFixed(1)
 let text='',action='climate'
 const issues=[]
 function check(name,value,lo,hi,unit,up,down){
 if(!Number.isFinite(value)||value>=lo&&value<=hi)return
 const low=value<lo,range=!Number.isFinite(hi)?'≥ '+v(lo):lo===-Infinity?'≤ '+v(hi):v(lo)+'–'+v(hi)
 issues.push([name+(low?'偏低':'偏高'),v(value)+unit+'，适宜 '+range+unit+'。'+(low?up:down)])
 }
 const temp=(value,lo,hi,water=false)=>check(water?'水温':'温度',value,lo,hi,' °C',water?'在造景台提高水温。':'提高温控器均温。',water?'在造景台降低水温。':'降低均温或移到阴凉处。')
 const rh=(value,lo,hi)=>check('湿度',value,lo,hi,'%','增加水面或调高喷雾湿度。','降低喷雾目标或减少蒸发。')
 const soil=(value,lo,hi)=>check('土壤水分',value,lo,hi,'','调高灌排目标或换保水土。','调低灌排目标，改善排水。')
 const air=(water,lo)=>check(water?'溶氧':'氧气',water?wetOxygen():oxygen(),lo,Infinity,'%','减少消费者，检查光照和分解负荷。')
 function waterIssues(ph=6.4){
 if(!hasLake()){issues.push(['缺少水域','需先注水。']);return}
 check('pH',w.garden.ph,ph,8.5,'','调高 pH。','调低 pH。')
 check('浑浊度',w.garden.haze,-Infinity,48,'','','增加水草或提高过滤流量。')
 check('盐度',salinity(),-Infinity,.5,'‰','','换入淡水降低盐度。')
 }

 if(x.includes('藻华')||x.includes('底泥')){text=r.tip+' 当前藻量 '+v(w.algae)+'，水中养分 '+v(e.lakeN)+'，底泥有机物 '+v(e.silt)+'。建议在下一次日出前复查溶氧。';action='cycles'}else if(!r.risk&&!x.includes(' · ')){text=r.tip;action=x==='补充分解者'?'web':x==='持续观察'?'data':'climate'}else if(!x.includes(' · ')&&x.includes('溶氧')){
 air(true,68)
 text='当前水温 '+v(e.waterTemp)+' °C，溶氧 '+v(wetOxygen())+'%。在环境台勾选水体换气，先调到 100% 并应用。有增氧泵时可逐步提高到 250%。暂停投鱼，运行一天后复查，目标至少 68%。'
 }else if(!x.includes(' · ')&&x.includes('水质')){
 waterIssues()
 text=waterLabel()+'。进入水质页，pH 低于 6.4 时用 +0.5，高于 8.5 时用 −0.5。盐度偏高可换淡水 30%，浑浊度高于 48 时提高过滤流量，等一天复查。每次处理消耗 3 经费。';action='hydro'
 }else if(x.includes('湖水')||x==='土壤水'){
 if(x==='土壤水')soil(e.ground,band[3][0],band[3][1])
 text='现有湖水 '+v(e.lake)+'，土水 '+v(e.ground)+'。'+(e.lake<43?'先在环境台注水，每次补充 120。':'')+'在环境台开启灌排，按'+band[0]+'目标调到 '+band[3].join('–')+'。调湿和灌排共用湖水，等待 1–2 天复查。'
 }else if(x.includes('气温')){
 temp(e.temp,...band[1])
 text='研究目标为'+band[0]+'，建议范围 '+band[1].join('–')+' °C。勾选温控器，将均温设为 '+Math.round((band[1][0]+band[1][1])/2)+' °C。四季和天气会叠加温差，检查昼夜最低与最高值。'
 }else if(x.includes('空气氧气')||x.includes('二氧化碳')||x.includes('养分')){
 text='氧气 '+v(oxygen())+'%，碳储量 '+v(e.co2)+'，可用养分 '+v(w.soil)+'。'+(x.includes('空气')?(()=>{const d=e.days.at(-1)||e.total||{};return (e.days.length?'上日':'今日累计')+'光合产氧 '+v(d.photo||0)+'，呼吸耗氧 '+v(d.breath||0)+'（含分解 '+v(d.decay||0)+'）。'+(creatures().length?'暂停增加消费者。':'植物昼夜呼吸，枯落物分解也耗氧。')+(w.waste>20?'碎屑较多，先观察分解负荷。':'')+(community().cover>40?'收集部分密集乔木，给林下留光。':'检查光照时长、遮光率和土水。')+('外部换气可用功率 '+Math.round(ventPower()*100)+'%，该时段补氧 '+v(d.vent||0)+'。'+(w.closed?'查看物质循环的生物净产氧，持续恶化时可中止。':'需要应急时在环境台启用外部换气，稳定后逐步撤除。'))})():'暂停新增植被，观察呼吸和枯落物分解。检查腐生真菌的水分与碎屑供应。优先恢复养分循环。');action='cycles'
 }else if(x.includes('环境压力')){
 const idx=tolerances.findIndex(t=>x.startsWith(t[0]+'环境压力'))
 if(idx>=7){
 const k=idx-7,plant=w.plants.filter(p=>plantType(p)===k).sort((a,b)=>b.risk-a.risk)[0],loc=plant?micro(plant):null
 const [,lo,hi,l,h]=tolerances[idx],aquatic=k===2||k===7
 let light=effectiveLight()*(1-gardenShade())
 if(aquatic){temp(e.waterTemp,lo,hi,true);waterIssues()}
 else if(loc){
 const cold=((plant.genes?.[2]??1)-1)*14,dry=((plant.genes?.[3]??1)-1)*24
 temp(loc.temp,lo-cold,hi-cold);rh(loc.rh,l-dry,h-dry*.42)
 soil(loc.soil,rootWater[k][0]-dry,rootWater[k][1]-dry*.35)
 light=isCanopy(plant)&&plant.b>1.2?effectiveLight():loc.light
 }
 check('有效日照',light,lightNeeds[k],Infinity,' h','减少遮阴或延长补光时间。')
 text=(plant?'按压力最高的植株 #'+plant.id+' 的当地条件评估。':'按水体实测值评估。')+(issues.length?'调整后复测。':'当前指标已回到范围内，请观察压力是否消退。')
 action=k===2||k===7?'hydro':'probe'
 }
 }else if(x.includes('不适个体')){
 const a=creatures().filter(t=>t.risk>.65).sort((a,b)=>b.risk-a.risk)[0]
 if(a){const k=rootType(a)
 const [,lo,hi,l,h,o]=tolerances[k],shift=clamp((a.dna[3]-(k===5?1.38:k===6?.62:1))*16,-6,6)
 temp(k===2?e.waterTemp:localTemp(a),lo-shift,hi-shift,k===2)
 if(k===2)waterIssues();else rh(micro(a).rh,l,h)
 air(k===2,o)
 if(k!==2&&!hasLake()&&(k===3||e.ground<8))issues.push(['缺水','增加可用水源。'])
 text='按压力最高的'+speciesOf(a).name+' #'+a.id+' 的实际耐受范围评估。'+(issues.length?'调整后复查累积压力。':'当前无越界指标，观察累积压力是否消退。');action=k===2?'hydro':'climate'}
 }else if(x.includes(' · ')){
 const k=taxa.findIndex(t=>x.startsWith(t[0]+' · '))
 if(k>=0){
 const p=w.web.patches.find(a=>a.k===k&&a.id===r.patchId)||w.web.patches.filter(a=>a.k===k).sort((a,b)=>b.risk-a.risk)[0]
 if(p){
 const m=micro(p),water=aquaticTaxon(k)&&!airHunter211(k),[,,lo,hi,l,h]=taxa[k],cold=((p.traits?.[0]??1)-1)*16,dry=((p.traits?.[1]??1)-1)*30
 temp(water?e.waterTemp:m.temp,lo-cold,hi-cold,water)
 if(water){air(true,l-dry);waterIssues(k===6?7:6.4)}
 else{air(false,16);if(k===3||k===4)soil(m.soil,Math.max(k===4?33:0,l-dry),h-dry*.4);else if(!airHunter211(k))rh(m.rh,l-dry,h-dry*.4)}
 if(k===8&&(!m.bank||!hasLake()))issues.push(['岸边干燥','增加湿润的浅水岸带。'])
 }
 const foods=['补种野花和三叶草','补种三叶草或灌木','先让蚜虫恢复','等枯落物积累','检查枯落物和土壤湿度','先引入水藻','先恢复藻量并检查酸碱度','引入水藻并保留湿润岸边','在岸边建立昆虫种群','补种草丛和三叶草','幼虫需要蚜虫，成虫需要鲜花','在同侧水域补水蚤，留出水草庇护区','检查底泥有机物，避免鱼群过密','检查底泥有机物及夜间溶氧','保留成片树冠和结实的乔木','保留枯落层，等蚯蚓和昆虫恢复','保留开阔草地和结籽的草丛','在灌丛下保留草本植物','在林冠旁保留昆虫栖息地','保留浅水和水螺','让水蚤先恢复，水藻过密时先检查夜间溶氧','保留水草上的藻膜和少量底泥碎屑','先养足鱼虾，给岸边留出遮蔽，避免集中放养捕食者','恢复浅水草带和小鱼群，暂缓投放其他食鱼动物。严格繁殖条件下，春季水温需为 4–16 °C','检查水体清澈度，保留小鱼和米虾','保留浅水植被和水蚤，检查食鱼动物是否过多']
 const lake=lakeStatus214(k)
 text=lake?(lake.focusStage||lake.stage)+' · '+lake.diet+'。'+(Number.isFinite(lake.food)?'摄食满足度 '+Math.round(100*lake.food)+'%，':'')+'持续缺食 '+lake.hungry+' 群。'+(lake.advice||'先核对最近的收集与捕食记录，观察食源变化再决定是否补充。'):
  (k===1||k===2?aphidGuide():description('t'+k)[1]+'。'+(foods[k]||taxa[k][7]))+'。把食物布置在该种群附近，连续观察两天的生物量曲线，再决定是否补充。'
 action='web'
 }
 }else{
 const id=x==='草量'?'p0':x==='兔群'?'a0':x==='狐群'?'a1':x==='锦鲤'?'a2':'algae'
 text=({p0:'先把草量恢复到 28 以上，在有光照和土水的空地分散补种。',a0:'草量超过 28 后逐步恢复到 5 只，观察草量是否仍在下降。',a1:'在兔群恢复后少量引入，目标 2 只，避免兔群快速下降。',a2:'先恢复水藻到 6 以上、溶氧到 68% 以上，再分批补到 3 条。',algae:'先确保水面存在，恢复藻量至 6 以上。若反复下降，检查浑浊度和摄食压力。'})[id];action=id
 }
 if(w.closed&&w.review?.support?.mode!=='keep')text+=' 撤除辅助后应优先核对自然水循环、植物供氧和消费者数量。光照和温控仍按原设定运行。'
 if(w.closed)text+=' 封闭期间先观察数据。若必须干预，重新开放会终止当前实验。'
 if(w.study.active)text+=' 调整后请复核课题的变量设定。'
 const diagnosis=issues.map(([name,tip])=>'<div class="diagnosis"><b>'+escapeText(name)+'</b>　'+escapeText(tip)+'</div>').join('')
 return '<details><summary>详细建议</summary>'+diagnosis+'<p>'+escapeText(text||r.tip)+'</p><button data-fix="'+(w.closed?'data':action)+'">'+(w.closed?'观测数据':'前往处理')+' ›</button></details>'
}
function health(selected){
 let rows=noticesForBall()
 if(selected)rows.sort((a,b)=>Number(b.label===selected)-Number(a.label===selected))
 wide('生态诊断 · '+w.name,'<div class="career"><strong>'+rows.length+' 个异常指标</strong><b>'+weatherText()+' · '+w.env.temp.toFixed(1)+' °C</b></div>'+
 (w.closed?'<p>封闭期间可观察和记录。若要干预，请先重新开放，实验进度会清零。</p>':'')+
 (rows.map(r=>'<section class="box risk'+r.risk+'"><b>'+['建议','警告','危机'][r.risk]+'　'+escapeText(noticeText205(r))+'</b><br>'+r.tip+detailedAdvice(r)+'</section>').join('')||'<p>目前没有越过预警线的指标。</p>')+
 '<h3>最近记录</h3>'+w.events.map(escapeText).join('<br>'),{物质循环:cycles,管理设备:()=>station(1)})
 if(selected&&$('#content details'))$('#content details').open=true
 all('[data-fix]').forEach(b=>b.onclick=()=>{dlg.close();if(b.dataset.fix==='cycles')cycles();else runTask(b.dataset.fix)})
}
function finishStation(){
 dlg.close();init();save('auto')
}
function renameGlobe(i){
 const globe=globes[i]
 modal(i==null?'球站命名':'生态球命名','<label>名称 · 最多 16 个字<input id="globeName" type="text" autocomplete="off"></label><p id="nameError" role="alert"></p>',{取消:()=>station()})
 const input=$('#globeName');input.value=globe?.name??w.lab.stationName??'生态球站'
 const confirm=document.createElement('button')
 confirm.textContent='保存名称';confirm.className='go';confirm.id='renameBall'
 $('#actions').replaceChildren(confirm,$('#actions button'))
 confirm.onclick=()=>{
  const name=input.value.trim()
  if(!name||Array.from(name).length>16||/[<>]/.test(name))return $('#nameError').textContent='请输入 1–16 个字，请勿使用尖括号。'
  if(globe&&globes.some(g=>g!==globe&&g.name===name))return $('#nameError').textContent='已有同名生态球，请换一个名称。'
  if(globe)globe.name=name;else w.lab.stationName=name
  hud();const ok=save('auto');station()
  if(!ok)toast('自动保存失败，请导出存档')
 }
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)confirm.click()}
 input.select()
}
function station(tab=0){
 const free=!w.pending&&!w.closed&&!w.report
 const button=(label,action,ok=true)=>'<button data-do="'+action+'" '+(ok?'':'disabled')+'>'+label+'</button>'
 const label=(level,otherwise)=>rank()<level?ranks[level]+'解锁':otherwise
 let body=''
 if(tab===0){
 body='<div class="globeGrid">'+globes.map((g,i)=>{
 let b=biomes[g.type],active=w===g
 return '<section class="globe type'+g.type+'"><div class="orb"></div><strong>'+escapeText(g.name)+'</strong><br>'+(g.blankOrigin?'空白球起步 · 自由造景':b.desc)+'<p>第 '+(Math.floor(g.day)+1)+' 天 · ◆ '+g.funds+' · 面积 '+Math.round(100*(b.scale*moduleScale(g)*(has("size")?1.25:1))**2)+'%<br>'+(g.wait25?.phase==='choose'?'课题待决定':g.wait25?'继续观察':g.alert|| (g.pending?'等待领奖':g.report?'等待投稿':g.closed?'封闭实验':active?'开放中':g.running?'后台运行':'暂停中'))+'</p>'+
 (active?'<b>当前生态球</b>':button('进入','go'+i,!w.pending)+button(g.running?'暂停':'后台运行','run'+i,!g.report&&!g.pending&&g.wait25?.phase!=='choose'))+button('改名','rename'+i)+'</section>'
 }).join('')+'</div><p class="muted">切换后原球默认暂停。可单独开启后台运行，与当前球同步推进。危机、新物种或实验结束会暂停该球。打开面板时所有球暂停。</p>'+
 '<h3>新建生态球 · '+globes.length+' / '+slots()+'</h3><p>预设球自带水源、气候设备设置和适生种群，四季默认关闭。空白球从裸地开始。</p><div class="globeGrid">'+[5,0,1,2,3,4].map(i=>{
 const b=shells[i],hint=i===5?b.desc:climates[i][0]+' · '+starters[i].map(([k])=>tolerances[k+7][0]).join('、')
 return '<section class="globe type'+i+'"><div class="orb"></div><strong>'+b.name+'</strong><br>'+hint+'<p>基础面积 '+Math.round(b.scale**2*100)+'%</p>'+
 button(label(b.level,globes.length>=slots()?'席位已满':'建造　✦ '+b.cost+'　◆ '+b.money),'new'+i,!w.pending&&rank()>=b.level&&globes.length<slots()&&w.lab.points>=b.cost&&w.funds>=b.money)+'</section>'}).join('')+'</div>'
 }
 if(tab===1){
 body='<h3>'+escapeText(w.name)+' · 当前经费 '+w.funds+' / '+cap()+'</h3>'+button('打开环境台','climateBoard')+
 '<p>本球每天采样 '+loggerRate()+' 次 · '+(w.equipment.feedback?'精密反馈':'基础调节，温湿度和土水存在漂移')+'。提高采样频率可补足研究证据。公开曲线仍按天汇总。</p>'+
 (free?'':'<p>当前不可改造，请先完成领奖、投稿或开放生态球。</p>')+
 '<div class="box">储备金 '+w.lab.reserve+'　'+button('转入本球','cash',free&&w.funds<cap()&&w.lab.reserve>0)+'　扩建券 '+w.lab.tickets+'　'+button('扩建一级','size',free&&w.growth<10&&w.lab.tickets>0)+'<br>模块等级 '+w.growth+' / 10 · 栖息面积 '+Math.round(area()*100)+'%　'+button('科研扩建 · ✦ 2 ◆ 35','grow',free&&w.growth<10&&w.lab.points>=2&&w.funds>=35)+'</div>'
 body+='<div class="hubRows">'+machines.map(([key,name,level,cost,desc])=>'<div><span><b>'+name+'</b> · '+desc+'</span>'+button(label(level,w.equipment[key]?'已安装':'安装 ◆ '+cost),key,free&&!(key==='logger'&&w.equipment.spectrometer)&&!w.equipment[key]&&rank()>=level&&w.funds>=cost)+'</div>').join('')+
 introductions.map((t,i)=>'<div><span><b>'+t.name+'</b> · '+t.desc+'</span>'+button(label(t.level,'引入 ◆ '+t.cost),'animal'+i,free&&rank()>=t.level&&w.funds>=t.cost)+'</div>').join('')+'</div>'+
 '<h3>天气调度 · 持续 3 天</h3>'+['季风','寒潮','热浪'].map((name,i)=>button(label(i?4:3,name+' ◆ 15'),'weather'+i,free&&rank()>=(i?4:3)&&w.funds>=15)).join(' ')
 }
 if(tab===2)body=privileges.map((v,i)=>'<div class="box"><strong>'+(rank()>=i?'✓ ':'')+ranks[i]+' · '+thresholds[i]+' 声望</strong><br>'+v+(i?' · 额外 '+i+' 科研点 · '+(2+i)+' 个席位':'')+'</div>').join('')+'<p>新物种、天气和设备的使用权限永久生效。每个职称只发放一次扩建券与科研点。储备金、科研点和扩建券全站共享，其余经费属于各球。</p>'
 wide(w.lab.stationName||'生态球站',button('球站改名','baseName')+career()+'<div class="tabs">'+['我的生态球','运营与设备','晋升奖励'].map((name,i)=>button(name,'tab'+i,tab!==i)).join('')+'</div>'+body)
 all('[data-do]').forEach(b=>b.onclick=()=>{
 const cmd=b.dataset.do,n=Number(cmd.at(-1))
 if(cmd==='baseName')return renameGlobe()
 if(cmd.startsWith('rename'))return renameGlobe(n)
 if(cmd==='climateBoard'){dlg.close();return climateConsole()}
 if(cmd.startsWith('tab')){dlg.close();return station(n)}
 if(cmd.startsWith('go')){
 w.running=false
 if(jumpGlobe(n)){w.running=false;delete w.alert;finishStation()}
 return
 }
 if(cmd.startsWith('new')){
 w.running=false
 if(buildGlobe(n))finishStation()
 return
 }
 if(cmd.startsWith('run')&&globes[n].wait25?.phase!=='choose'){globes[n].running=!globes[n].running;delete globes[n].alert}
 else if(!free)return
 else if(cmd==='cash'){let amount=Math.min(cap()-w.funds,w.lab.reserve);w.funds+=amount;w.lab.reserve-=amount}
 else if(cmd==='size'||cmd==='grow'){
 return expansionMenu(1,cmd==='grow'?'科研点 2 · 经费 35':'扩建券 1 张',style=>{
 if(cmd==='grow'){w.lab.points-=2;w.funds-=35}else w.lab.tickets--
 enlarge(1,style);refreshExpansion();save('auto');hud()
 })
 }else if(cmd.startsWith('animal')){if(!introduce(n))return toast('请先在环境台检查适生范围');redraw=true}
 else if(cmd.startsWith('weather')){w.manualWeather={kind:['季风','寒潮','热浪'][n],until:w.day+3};w.funds-=15}
 else{let m=machines.find(t=>t[0]===cmd);if(m){w.equipment[cmd]=true;w.funds-=m[3]}}
 let y=$('#content').scrollTop;dlg.close();hud();save('auto');station(tab);$('#content').scrollTop=y
 })
}
function showHonor(){
 if(!w.lab.honor)return
 let msg=w.lab.honor;delete w.lab.honor;save('auto')
 modal('职称晋升',career()+'<div class="box">'+escapeText(msg)+'</div>',{查看奖励:()=>station(2)})
}

function refreshExpansion(){
 poses=new WeakMap();tintKey="";landscape();plants();resetCam();rimUntil20=performance.now()+9000;redraw=true
}
function expansionMenu(n,price,commit){
 const factor=n?(nextModule(n)/moduleScale(w))**2:1.25**2
 wide('扩建 · '+w.name,'<div class="career"><b>栖息面积 '+Math.round(100*area())+'% → '+Math.round(100*area()*factor)+'%</b><span>本次增加 '+Math.round(100*(factor-1))+'%</span></div><p>平面直径增加 '+Math.round((Math.sqrt(factor)-1)*100)+'% · 扩建后金色虚线标出原边界。选择下方方案即确认 · '+price+(n?'':'。科技全站生效，本球可选布局，其余球等比扩大')+'</p><div class="box"><b>新增空地</b><p>保留原有水域和群落的实际占地，在外圈增加裸土。适合引入新群落、开挖河道。</p></div><div class="box"><b>等比扩大</b><p>按现有布局放大水域和陆地，拉开个体间距。两种方式都不复制生物。</p></div>',{新增空地:()=>commit('land'),等比扩大:()=>commit('scale')})
}
