const medalList=[
 ['第一株幼苗','让一粒种子萌发',()=>w.succ.sprouts>0],
 ['观察手记','记录 8 种生物',()=>w.lab.seen.length>=8],
 ['初次发表','发表第一篇论文',()=>w.papers.length>0],
 ['双组证据','完成并发表对照研究',()=>w.papers.some(p=>p.project?.bRows.length)],
 ['多样生境','单球同时维持 10 种生物',()=>bioMetrics().rich>=10],
 ['重建平衡','扰动后恢复到基线范围',()=>w.succ.results.some(v=>v.success)],
 ['新生分支','记录一种生态型或新物种',()=>w.succ.novel?.length||w.succ.branches.length||w.evo.nodes.some(v=>v.evidence)],
 ['百日坚守','发表百日追踪成果',()=>w.papers.some(p=>p.length>=100)],
 ['同行认可','发表一篇 S 级论文',()=>w.papers.some(p=>p.grade===3)]
]
function updateMedals(){
 for(const id of allIds())if(!w.lab.seen.includes(id)&&quantity(id)>.01)w.lab.seen.push(id)
 medalList.forEach(([name,,ok],i)=>{
 if(!w.lab.badges.includes(i)&&ok()){w.lab.badges.push(i);note('成就 · '+name)}
 })
}
function description(id){
 const k=+id.slice(1)
 if(id.startsWith('t')){
 const [,type,lo,hi,l,h,,tip]=taxa[k]
 return [type,lo+'–'+hi+' °C · '+(aquaticTaxon(k)?'溶氧 ≥ '+l+'%':k===3||k===4?'土水 '+l+'–'+h:'湿度 '+l+'–'+h+'%'),tip]
 }
 const plant=id[0]==='p'||id==='algae',i=id==='algae'?2:k
 const [,lo,hi,l,h,o]=tolerances[plant?7+i:i]
 const range=lo+'–'+hi+' °C · '+(plant&&[2,7].includes(i)?'水域':!plant&&i===2?'溶氧 ≥ '+o+'%':'湿度 '+l+'–'+h+'%')
 return [plant?'植物与水藻':'动物',range,plant?(itemInfo(id)[2]||'水中生产者')+' · 日照 '+lightNeeds[i]+' h'+(rootWater[i]?' · 土水 '+rootWater[i].join('–'):''):['取食草叶，先建立草地','捕食兔子，先维持兔群','吃藻类和水蚤，需要水域','水域中取食藻类、鱼和螺 · 科技解锁','取食草木 · 科技解锁','冷凉生境 · 助理研究员解锁','干热生境 · 副研究员解锁'][k]]
}
function library(tab=0){
 updateMedals()
 const lab=w.lab
 let html=''
 if(tab===0){
 html='<h3>第一项研究</h3><p>自由实验可以随时开始。想要具体研究目标，点击右侧「选择课题」。课题全站共享，职阶与图鉴全站共用。</p>'+
 taskList().map(([done,n,id],i)=>'<button class="stepRow" data-guide="'+id+'" '+(done?'disabled':'')+'><span>'+(done?'✓':i+1)+'</span>'+n+'<em>'+(done?'完成':'定位 ›')+'</em></button>').join('')+
 '<div class="box">点击任务只定位按钮，按提示操作后才生效。温带入门可先注水，再在环境台点「填入参考值」并应用。等待约 2 天，点植物选择草丛，再点陆地。选择造景验证，封闭 8 天后投稿，录用后领奖。</div><p>点底栏分类展开物种或工具，☆ 固定到常用。数字键 1–6 快速调用，右键或 Esc 取消，空格暂停。实验中可在数据观测切换指标。</p><button id="guideToggle">'+(lab.hideGuide?'显示主界面提示':'隐藏主界面提示')+'</button>'
 }
 if(tab===0)html+='<button id="tour20">'+(lab.learn20&&!lab.learn20.done?'跳过新手指引':'重新开始新手指引')+'</button><p>观察 → 造景 → 建群 → 平衡 → 实验。可随时跳过，追踪中的课题优先显示。悬停物种或用 Tab 聚焦查看建议。</p>'
 if(tab===0)html+=`<h3>投放和种群搭配</h3><p>选择物种，绿色为可投区域，红色为禁投区域，边界按实际落点判定。食物网的「搭配建议」会列出各类群的参考数量和搭配。先建立生产者和分解者，再少量引入消费者。推荐量按当前条件估算，生态球扩建、猎物减少、缺氧都会改变承载量，超过建议值的生物仍保留。点开图鉴可拖动旋转模型。</p><h3>收集、转移与观察</h3><p>左侧「收集」可勾选多个物种，建议疏减的种群会优先显示。拉网时球内时间暂停，左拖旋转，右拖追加。重叠范围只算一次。红网罩标记待收集个体，左键单击可取消或加回。手动取消的个体不会被下一网选中。撤销可回退最近的操作，清空可重新选。水藻按选中水面格的并集计算。确认后按物种入库，保持拉网模式。电脑按 Esc 退出，触屏点「退出收集」。切换目的球后在「共享仓库」用滑条或数字框选择投放或出售数量。单个可点选放入，批量用右键框选，黄点预览位置，确认后只扣成功放入的数量。水藻按藻量拆分，进入球内水体统一模拟。新物种可跨球保留，发现论文由原球发表。同来源球、同物种、同演化分支自动合并入库。出售所得计入球站储备金。</p>
 <p>右下角点「进入生态球」，再点地面或水面部署观察机器人。电脑会尝试锁定鼠标，移动即可环视。按 Esc 释放鼠标，点击画面继续观察，也可切换自由鼠标。触屏用手指拖动。WASD 移动，空格跳跃。入水先漂浮，低头前进下潜，抬头前进或按空格上浮。准星显示物种名，按 Shift 放慢脚步并放大，Tab 切换附近目标。左键查看详情，右键试着轻抚、轻拨水流、轻扇气流或拂过枝叶。停下脚步，靠近放松的兔子，轻抚成功时会冒出爱心。警觉、觅食和休息中的动物可能不愿接触，留意准星旁的提示。爱心仅是观察特效。F 跟随或停止跟随。近观动作不改变实验记录。滚轮调焦，0 暂停，1、3、8 切换倍速。鼠标释放后再按 Esc 返回。有水域时远处可听到轻微水声，靠近岸边逐渐增强，入水后达到最大。音乐随潜水深度变得低沉。环境台的外部换气负责补氧排碳，低于 19% 时按功率工作，服从参与度和封闭策略。待机不计负荷。光照、遮光、气温、水温、四季与自然风力不受撤除策略影响。水体换气只在球内转移氧，超过 100% 的增流、主动曝气、动力过滤、瀑布循环、灌排及喷雾按辅助功率工作。成熟植被可将部分光合产物存入土壤有机质，之后缓慢分解。先在光照充分、土水适宜的条件下建立乔木与地被，留出受光水面。关闭外部换气，观察物质循环至少三天，确认最低氧和生物净产氧。</p>
 <p>左侧「模式」可切换当前球的生存难度，「动物名册」可查个体状态、配对与行为，点击跟随观察可追踪它。图层颜色表示相对强度，食物和隐蔽参考当地植被，捕食风险针对兔群。主动投放的脊椎动物以成年开始，双亲和幼体记录可在档案查看。真实硬核启用全部机制，自定义可逐项勾选。轻松模式关注食物与栖息地。观赏模式保护植物、水藻、小型生物与名册动物，成年后不再衰老，食物和环境仍影响繁殖。H 切换纯净视图，P 拍摄无界面照片。在手册的「存档」中打开研究相册。同一分支任意两只适龄成体可配对，孕育与孵化由其中一只承担，所有生长时间为游戏时间。</p><p>全站初始 1 个课题名额，副研究员 2 个，首席科学家 3 个。同一个球可以接满名额。从课题任务进入「全站课题」，选择新开课题或切换追踪。一次追踪一项。开放时点击实验栏「停止追踪」即可切换封闭实验类型，课题保留在全站课题中。切球自动复核准备条件。封闭后观测记录保留在实验球，重新开放后可以在别的球重新开始。发表后释放对应名额。</p><p>球站 → 运营与设备 → 扩建。新增空地会在外围增加裸土，等比扩大保留原有水陆比例。</p>
 <h3>封闭策略与适合场景</h3><table><tr><th>策略</th><th>适合场景</th><th>设备表现</th></tr><tr><th>逐步撤除</th><td>初次尝试自维持生态系统</td><td>前四分之一实验期内从当前比例降至零</td></tr><tr><th>立即停用</th><td>成熟生态系统、自维持能力验证</td><td>辅助功率立即归零，保留环境模拟</td></tr><tr><th>持续辅助</th><td>特殊控制变量实验、设备对照研究</td><td>保持开放期设定</td></tr></table>
 <h3>从造景到自维持</h3><p>先栽本地适生植物，在湿岸布局莎草与水草。低洼湖岸提供水分，树冠降低蒸发，表土影响蓄水，坡度和排水层影响径流。保留部分开阔水面供气体交换。枯落物充足时再放分解者，逐步加入消费者。</p><p>开放时从 100% 开始，每隔数日调低 20%，观察夜间溶氧、土水、碎屑与植被量。若持续恶化，检查种群比例和地形。降至零后先运行一周，再尝试百日研究。滑条只控制主动灌排、调湿、换气、循环瀑布、动力过滤和水温调节。日照、气温、遮光、测量与自然循环独立保留。设备负荷是模拟权重。</p>
 <p>演化树会追踪亲代、性状与选择压力。连续多代出现可遗传差异，且后代在环境压力下持续存活，才会记录模拟分化。点击左侧新发现旁的「科研复核」或演化树的同名按钮，查看分支进度与相关课题。在选题页直接接取新物种复核，保留随机候选。开展 20 天同步对照，至少 12 天观测到指定分支才计分。初次发现评 B–A 级，完成复核评 A–S 级，分支稳定性、差异、研究证据和环境真实度决定具体分数。普通封闭不会自动复核，转移同一分支后可跨球开展。先发表发现论文便无法追加复核。游戏时间和阈值为简化规则，不能作为现实物种鉴定依据。</p>`
 if(tab===1){
 const ids=allIds().sort((a,b)=>Number(quantity(b)>.01)-Number(quantity(a)>.01))
 html='<div class="clRow">已记录 '+lab.seen.length+' / '+ids.length+' <input id="searchSpecies" placeholder="搜索物种、环境或食物"><select id="filterSpecies"><option>全部</option><option>本球存活</option><option>未记录</option><option>植物与水藻</option><option>动物</option><option>小型生物</option></select></div><div class="offerGrid">'+ids.map(id=>{
 const [kind,range,help]=description(id),n=quantity(id)
 return '<button class="offer" data-species="'+id+'" data-kind="'+(id.startsWith('t')?(+id.slice(1)>=14?'动物':'小型生物'):kind)+'">'+plate(id)+'<small>'+kind+' · '+(n>.01?'本球 '+n.toFixed(1):lab.seen.includes(id)?'已记录':'未记录')+'</small><strong>'+subjectName(id)+' · '+fieldGuide[id][0]+'</strong><i>'+fieldGuide[id][1]+'</i><b>'+range+'</b><span>'+help+'</span><em>查看详情 · 投放 ◆ '+itemInfo(id)[1]+'</em></button>'
 }).join('')+'</div><p>本球数值为相对生物量，发育阶段分条展示。演化分支请在演化树与演替站查看。</p>'
 }
 if(tab===2)html='<h3>科研里程碑 · '+lab.badges.length+' / '+medalList.length+'</h3><div class="offerGrid">'+medalList.map(([n,d],i)=>'<section class="offer '+(lab.badges.includes(i)?'earned':'')+'"><strong>'+(lab.badges.includes(i)?'✦ ':'○ ')+n+'</strong><span>'+d+'</span></section>').join('')+'</div>'
 if(tab===3)html='<button id="album194">研究相册 · P 拍照</button><section class="box"><h3>本地研究档案</h3><p>已建设 '+globes.length+' 个球，发表 '+w.papers.length+' 篇。导出包含全部球、实验与对照组进度、论文、成就、共享仓库和快捷栏。音频文件与本机画质偏好单独保留。</p><button id="downloadSave">导出 JSON</button> <button id="uploadSave">导入存档</button></section><p>只导入你信任的 V1.0 至 V2.0.8 档案。确认后会先备份当前进度，不覆盖手动存档。</p><button id="restoreImport">恢复导入前备份</button> <button id="manualLoad">读取手动存档</button><p id="importStatus"></p>'
 wide('科研手册',career()+'<div class="gTabs">'+['入门','图鉴','成就','存档'].map((n,i)=>'<button data-book="'+i+'" class="'+(tab===i?'chosen':'')+'">'+n+'</button>').join('')+'</div>'+html,{观测数据:()=>analytics(),本球课题:()=>proposal()})
 all('[data-book]').forEach(b=>b.onclick=()=>library(+b.dataset.book))
 all('[data-guide]').forEach(b=>b.onclick=()=>runTask(b.dataset.guide))
 if(tab===0)$('#tour20').onclick=()=>{lab.learn20=lab.learn20&&!lab.learn20.done?null:{};lab.hideGuide=false;hud();library()}
 if(tab===0)$('#guideToggle').onclick=()=>{lab.hideGuide=!lab.hideGuide;hud();library()}
 if(tab===1){
 all('[data-species]').forEach(b=>b.onclick=()=>speciesPage(b.dataset.species))
 const filter=()=>{
 const type=$('#filterSpecies').value,key=$('#searchSpecies').value.trim()
 all('[data-species]').forEach(b=>{const id=b.dataset.species
 b.hidden=!b.textContent.toLowerCase().includes(key.toLowerCase())||!(type==='全部'||type===b.dataset.kind||type==='本球存活'&&quantity(id)>.01||type==='未记录'&&!lab.seen.includes(id))})
 }
 $('#searchSpecies').oninput=filter;$('#filterSpecies').onchange=filter
 }
 if(tab===3){
 $('#album194').onclick=album194
 $('#downloadSave').onclick=()=>downloadText('Edenborn-V2.0.8-'+Math.floor(w.day+1)+'天.json',JSON.stringify({format:'biosphere-1',data:JSON.parse(packStation())}),'application/json')
 $('#uploadSave').onclick=()=>$('#importFile').click()
 for(const [id,key] of [['restoreImport','backup'],['manualLoad','manual']])$('#'+id).onclick=()=>{
 const raw=localStorage.getItem('habitat.10.'+key)
 if(raw)previewImport(JSON.parse(raw))
 else $('#importStatus').textContent='未找到该存档。'
 }
 }
}
function downloadText(name,content,type){
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([content],{type}))
 a.download=name;a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)
}
function validateStation(d){
 if(!Array.isArray(d?.items)||!d.items.length||d.items.length>6||!Number.isInteger(d.active)||!d.items[d.active]||!d.lab?.focus||!Array.isArray(d.papers)||!Array.isArray(d.lab.known))throw Error()
 let count=0
 function check(obj,depth){
 if(depth>45||++count>1000000)throw Error()
 if(typeof obj==='string'&&/<[a-z!\/][^>]*>/i.test(obj))throw Error()
 if(typeof obj==='number'&&!Number.isFinite(obj))throw Error()
 if(obj&&typeof obj==='object')for(const key of Object.keys(obj)){
 if(['__proto__','constructor','prototype'].includes(key))throw Error()
 check(obj[key],depth+1)
 }
 }
 check(d,0)
 if(d.lab.inbox198!=null){
  if(!Array.isArray(d.lab.inbox198))throw Error()
  const ids=new Set()
  for(const j of d.lab.inbox198){
   if(!Number.isInteger(j.id)||ids.has(j.id)||!Number.isInteger(j.i)||!journals197[j.i]||!Array.isArray(j.history)||typeof j.r?.draft!=='string'||!Number.isFinite(j.award?.grant)||!Number.isFinite(j.award.points))throw Error()
   if(!['初审','外审','小修','大修','复审','录用','退稿'].includes(j.state)||!Number.isFinite(j.due)||!Number.isFinite(j.roll)||j.state==='录用'&&!d.papers[j.index])throw Error()
   if(j.offer199&&(!Number.isInteger(j.started199)||j.started199<0||j.started199>(d.lab.clock198||0)||!Number.isInteger(j.offer199.rep)||j.offer199.rep<0||j.offer199.rep>100||!Number.isInteger(j.offer199.chance)||j.offer199.chance<1||j.offer199.chance>98||!Number.isInteger(j.offer199.fresh)||j.offer199.fresh<35||j.offer199.fresh>100))throw Error()
   ids.add(j.id)
  }
 }
 if(d.lab.hold!=null){
 if(!Array.isArray(d.lab.hold))throw Error()
 for(const g of d.lab.hold){
 if(!allIds().includes(g.base)||!Array.isArray(g.items)||!g.items.length||typeof g.name!=='string')throw Error()
 if(g.base==='algae'&&(!(g.mass>0)||g.items.some(a=>!(a.mass>0))))throw Error()
 if(g.base!=='algae'&&g.items.some(a=>!Number.isFinite(a.x)||!Number.isFinite(a.z)||(g.base[0]==='a'?a.dna?.length!==9:!Number.isFinite(a.b))))throw Error()
 }
 }
 function globe(g){
 if(g?.customRules!=null&&(!Number.isInteger(g.customRules)||g.customRules<0||g.customRules>1023))throw Error()
 if(g?.lifeMode!=null&&![0,1,2,3,4,5].includes(g.lifeMode))throw Error()
 if(!g?.env||!g.ctrl||!g.succ||!g.garden||!g.study||g.edits?.length!==1681||!Array.isArray(g.animals)||!Array.isArray(g.plants)||!Array.isArray(g.pond)||!Array.isArray(g.web?.patches)||!Number.isFinite(g.day)||!Array.isArray(g.evo?.nodes)||!biomes[g.type]||!climates[g.ctrl.target])throw Error()
 g.evo.nodes.forEach((n,i)=>{if(n.id!==i||n.parent!=null&&(!Number.isInteger(n.parent)||n.parent<0||n.parent>=i))throw Error()})
 if([...g.animals,...g.pond].some(a=>!g.evo.nodes[a.sid]||a.dna?.length!==9))throw Error()
 if(g.rims&&(!Array.isArray(g.rims)||g.rims.length>11||g.rims.some(r=>!(r.ratio>0&&r.ratio<1)||r.edits&&r.edits.length!==1681)))throw Error()
 if(g.moduleScale!=null&&!(g.moduleScale>=1&&g.moduleScale<=3.71))throw Error()
 if(g.remains205!=null&&(!Array.isArray(g.remains205)||g.remains205.length>24||
   g.remains205.some(p=>!p||!Number.isFinite(p.b)||p.b<0||!Number.isFinite(p.x)||!Number.isFinite(p.z)||Math.hypot(p.x,p.z)>5||p.hunter!=null&&!Number.isSafeInteger(p.hunter))))throw Error()
 const st=g.study
 if(!Array.isArray(st.series)||st.series.length>120||!Array.isArray(g.cells))throw Error()
 if(!st.control){
 const pins=shortcuts().slice(0,5).flat()
 if(!Array.isArray(st.deck)||!Array.isArray(st.pins)||st.pins.length>6||st.pins.some(id=>!pins.includes(canonicalShortcut(id))))throw Error()
 for(const q of [...st.deck,st.active,...(d.lab.projects||[])].filter(Boolean)){
 const row=designs[q.i]
 if(!row||(q.branchTag!=null?(!Number.isSafeInteger(q.branchTag)||q.branchTag<1||!allIds().includes(q.focus)||q.tier!==2||!q.pair||![3,6].includes(q.i)):!row[2].includes(q.focus))||q.key!==row[3]||!Number.isInteger(q.tier)||q.days!==subjectDays[q.tier]||!Number.isInteger(q.b)||!q.targets.every(id=>allIds().includes(id)))throw Error()
 }
 if(g.closed&&st.active&&(!st.run?.a?.length||!!st.active.pair!==!!st.twin))throw Error()
 }else if(st.twin||!g.review?.network)throw Error()
 if(st.twin){if(!st.twin.study?.control)throw Error();globe(st.twin)}
 }
 if(d.items.some(g=>g.study?.control))throw Error()
 const pool=d.lab.projects
 if(pool&&(!Array.isArray(pool)||pool.length>6||new Set(pool.map(q=>q.uid)).size!==pool.length||pool.some(q=>!Number.isInteger(q.uid)||q.uid<1||q.uid>d.lab.projectSeq)))throw Error()
 d.items.forEach(globe)
}
async function importFile(e){
 const file=e.target.files[0];e.target.value=''
 if(!file)return
 try{
 if(file.size>12000000)throw Error()
 const obj=JSON.parse(await file.text())
 if(obj.format!=='biosphere-1')throw Error()
 validateStation(obj.data);previewImport(obj.data)
 }catch{if($('#importStatus'))$('#importStatus').textContent='无法读取。请选择完整的 V1.0 至 V2.0.8 JSON 存档，当前进度未改变。'}
}
function previewImport(data){
 modal('确认载入存档？','将替换当前进度。档案内有 '+data.items.length+' 个球和 '+data.papers.length+' 篇论文，当前球为 '+escapeText(data.items[data.active].name)+'。',{确认载入:()=>{
 const old=packStation()
 try{
 validateStation(data)
 localStorage.setItem('habitat.10.backup',old)
 if(!unpackStation(data))throw Error()
 init()
 if(!save('auto'))throw Error()
 toast('存档载入完成')
 }catch{
 unpackStation(JSON.parse(old));init();save('auto');modal('导入未完成','文件不完整或浏览器存储空间不足。已保留原进度。')
 }
 }})
}
function comparisonReport(q){
 const a=q.aRows.at(-1),b=q.bRows.at(-1),v=variables[q.key]
 const key=outcomeKeys[q.i]
 const outcome=q.branchTag?'<br>分支有效观测 '+q.observed+' / '+q.days+' 天 · 已计入发现论文':'<br>'+metricNames[key]+'　实验 '+a[key]+(b?'　对照 '+b[key]:'')
 return '<div class="box"><b>'+escapeText(q.name)+' · '+levels[q.tier]+'</b><br>仅调节 '+v[0]+' · 实验 '+q.a+v[1]+(b?' / 对照 '+q.b+v[1]:'')+'<br>目标生物量 '+q.aRows[0].focus+' → '+a.focus+(b?'　对照 '+b.focus+'　末次差值 '+(a.focus-b.focus).toFixed(2):'')+outcome+'<br>目标生物量曲线 · 绿色为实验组'+(b?'，橙色为对照组':'')+'</div>'+plotChart(q.aRows,q.bRows,'focus')
}
function plotChart(a,b,key){
 if(!a.length)return '<p>等待第一次采样。</p>'
 const vals=[...a,...b].map(r=>r[key]),lo=key==='v'?Math.min(...vals)-.005:Math.min(...vals,0),hi=key==='v'?Math.max(...vals)+.005:Math.max(...vals,1)
 const path=(rows,color)=>'<polyline stroke="'+color+'" stroke-width="3" fill="none" points="'+rows.map((r,i)=>(52+610*i/Math.max(1,a.length-1)).toFixed(1)+','+(172-150*(r[key]-lo)/(hi-lo)).toFixed(1)).join(' ')+'"/>'
 return '<svg class="chart09" viewBox="0 0 690 208">'+[0,1,2,3].map(i=>'<path d="M50 '+(22+i*50)+'H666" stroke="#cadad3"/><text x="45" y="'+(27+i*50)+'" font-size="12" text-anchor="end" fill="#527068">'+(hi-i*(hi-lo)/3).toFixed(key==='v'?3:1)+'</text>').join('')+path(a,'#11796b')+path(b,'#c77a27')+'<g font-size="13" fill="#385b54"><text x="52" y="195">第 '+(a[0].day??0)+' 天</text><text x="660" y="195" text-anchor="end">第 '+(a.at(-1).day??a.length-1)+' 天</text></g></svg>'
}
function analytics(metric,source){
 const s=w.study
 source??=s.run?.a?.length?'实验':'日常'
 let a=source==='实验'?s.run?.a||[]:s.series,b=source==='实验'?s.run?.b||[]:[]
 const metrics=Object.keys(metricNames).filter(k=>(!['power','load'].includes(k)||a.some(r=>Number.isFinite(r[k])))&&(source==='实验'||k!=='focus'&&!(k in experimentMetrics)))
 const key=metric||(source==='实验'?'focus':'plant')
 if(['power','load'].includes(key)){
 const valid=a.findIndex(r=>Number.isFinite(r[key]))
 if(valid<0)return analytics(source==='实验'?'focus':'plant',source)
 a=a.slice(valid);b=b.slice(valid)
 }
 const last=a.at(-1),control=b.at(-1)
 wide('数据观测 · '+w.name,'<div class="clRow"><select id="seriesMode"><option>日常</option>'+(s.run?.a?.length?'<option>实验</option>':'')+'</select><select id="metric">'+metrics.map(k=>'<option value="'+k+'">'+metricNames[k]+'</option>').join('')+'</select><button id="csvOut">导出 CSV</button></div><p>'+(source==='实验'?escapeText(s.active?.name||'本次实验'):'最近 120 个游戏日')+'　每天采样一次，累计值涵盖本球全部物种</p>'+plotChart(a,b,key)+'<div class="box">● '+(source==='实验'?'实验组':'本球')+'　'+(last?.[key]??'—')+(control?'<span style="color:#a86218">　● 对照组　'+control[key]+'</span>　差值 '+(last[key]-control[key]).toFixed(2):'')+'</div><p>图中两组使用同一纵轴。目标生物量为相对量，单次对照差异仅描述本次模拟。</p>',{科研手册:()=>library(),论文集:archive})
 $('#seriesMode').value=source;$('#metric').value=key
 $('#seriesMode').onchange=e=>analytics(null,e.target.value);$('#metric').onchange=e=>analytics(e.target.value,source)
 $('#csvOut').disabled=!a.length
 $('#csvOut').onclick=()=>{
 const keys=metrics
 const rows=['组别,天数,'+keys.map(k=>metricNames[k]).join(',')]
 ;[a,b].forEach((series,j)=>series.forEach((r,i)=>rows.push([j?'对照':source==='实验'?'实验':'本球',r.day??i,...keys.map(k=>r[k])].join(','))))
 downloadText('生态观测.csv','\ufeff'+rows.join('\r\n'),'text/csv')
 }
}

