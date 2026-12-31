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
 return [type,lo+'–'+hi+' °C · '+(k===22||k===24?'有水域 · 呼吸空气':aquaticTaxon(k)?'溶氧 ≥ '+l+'%':k===3||k===4?'土水 '+l+'–'+h:'湿度 '+l+'–'+h+'%'),tip]
 }
 const plant=id[0]==='p'||id==='algae',i=id==='algae'?2:k
 const [,lo,hi,l,h,o]=tolerances[plant?7+i:i]
 const range=lo+'–'+hi+' °C · '+(plant&&[2,7].includes(i)?'水域':!plant&&i===2?'溶氧 ≥ '+o+'%':'湿度 '+l+'–'+h+'%')
 return [plant?'植物与水藻':'动物',range,plant?(itemInfo(id)[2]||'水中生产者')+' · 日照 '+lightNeeds[i]+' h'+(rootWater[i]?' · 土水 '+rootWater[i].join('–'):''):['取食草叶，先建立草地','捕食兔子，先维持兔群','吃藻类和水蚤，需要水域','水域中取食藻类、鱼和螺 · 科技解锁','取食草木 · 科技解锁','冷凉生境 · 助理研究员解锁','干热生境 · 副研究员解锁'][k]]
}
function library(tab=0){
 if(academy.active&&tab===3)return academy.menu()
 updateMedals()
 const lab=w.lab
 let html=''
 if(tab===0)html=guide209.page()
 if(tab===1){
 const ids=allIds().sort((a,b)=>Number(quantity(b)>.01)-Number(quantity(a)>.01))
 html='<div class="clRow">已记录 '+lab.seen.length+' / '+ids.length+' <input id="searchSpecies" placeholder="搜索物种、环境或食物"><select id="filterSpecies"><option>全部</option><option>本球存活</option><option>未记录</option><option>植物与水藻</option><option>动物</option><option>小型生物</option></select></div><div class="offerGrid">'+ids.map(id=>{
 const [kind,range,help]=description(id),n=quantity(id)
 return '<button class="offer" data-species="'+id+'" data-kind="'+(id.startsWith('t')?(+id.slice(1)>=14?'动物':'小型生物'):kind)+'">'+plate(id)+'<small>'+kind+' · '+(n>.01?'本球 '+n.toFixed(1):lab.seen.includes(id)?'已记录':'未记录')+'</small><strong>'+subjectName(id)+' · '+fieldGuide[id][0]+'</strong><i>'+fieldGuide[id][1]+'</i><b>'+range+'</b><span>'+help+'</span><em>查看详情 · 投放 ◆ '+itemInfo(id)[1]+'</em></button>'
 }).join('')+'</div><p>本球数值为相对生物量，发育阶段分条展示。演化分支请在演化树与演替站查看。</p>'
 }
 if(tab===2)html='<h3>科研里程碑 · '+lab.badges.length+' / '+medalList.length+'</h3><div class="offerGrid">'+medalList.map(([n,d],i)=>'<section class="offer '+(lab.badges.includes(i)?'earned':'')+'"><strong>'+(lab.badges.includes(i)?'✦ ':'○ ')+n+'</strong><span>'+d+'</span></section>').join('')+'</div>'
 if(tab===3)html='<section class="box"><h3>本机存档</h3><p>已建设 '+globes.length+' 个球，发表 '+w.papers.length+' 篇。确认载入前可以预览，载入时会备份当前进度，保留手动存档。</p><button id="manualLoad">读取手动存档</button> <button id="restoreImport">恢复载入前备份</button><p id="importStatus" role="status"></p></section>'+
 '<section class="box"><h3>迁移与备份</h3><p>导出的 JSON 包含全部球、实验与对照组进度、论文、成就、共享仓库和快捷栏。音频文件与本机画质偏好单独保留。只导入你信任的 V1.0 至 V2.5.0 档案。</p><button id="downloadSave">导出 JSON</button> <button id="uploadSave">导入存档</button></section><button id="album194">研究相册 · P 拍照</button>'
 wide('科研手册',career()+'<div class="gTabs">'+['入门','图鉴','成就','存档','百科全书'].map((n,i)=>'<button data-book="'+i+'" class="'+(tab===i?'chosen':'')+'">'+n+'</button>').join('')+'</div>'+html)
 all('[data-book]').forEach(b=>b.onclick=()=>+b.dataset.book===4?library209.open('',()=>library(tab)):library(+b.dataset.book))
 if(tab===0)guide209.bind()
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
 $('#downloadSave').onclick=()=>downloadText('Edenborn-V2.5.0-'+Math.floor(w.day+1)+'天.json',JSON.stringify({format:'biosphere-1',data:JSON.parse(packStation())}),'application/json')
 $('#uploadSave').onclick=()=>$('#importFile').click()
 for(const [id,key] of [['restoreImport','backup'],['manualLoad','manual']])$('#'+id).onclick=()=>{
 try{
  const slot=readStationSave(key)
  if(!slot){$('#importStatus').textContent=key==='backup'?'还没有载入前的备份。':'未找到手动存档，请先点击主界面的保存按钮。';return}
  previewImport(slot.data,slot.version)
 }catch{$('#importStatus').textContent='无法读取存档。当前进度未改变。'}
 }
 }
}
// Key versions identify save formats. Do not migrate until the snapshot is confirmed.
const storageBase210='habitat.'
function readStationSave(key){
 for(let version=10;version>=(key==='backup'?10:2);version--){
  const raw=localStorage.getItem(storageBase210+String(version).padStart(2,'0')+'.'+key)
  if(!raw)continue
  const data=JSON.parse(raw)
  if(version>=5?data?.items?.[data.active]?.edits:data?.edits)return {version,data}
 }
 return null
}
function applyStationSave({version,data}){
 if(version>=5)return unpackStation(data)
 if(version===2)migrate(data)
 else w=data
 globes=[w]
 return true
}
function downloadText(name,content,type){
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([content],{type}))
 a.download=name;a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)
}
function validateSaveTree(d){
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
}
function validateStation(d){
 if(!Array.isArray(d?.items)||!d.items.length||d.items.length>6||!Number.isInteger(d.active)||!d.items[d.active]||!d.lab?.focus||!Array.isArray(d.papers)||!Array.isArray(d.lab.known))throw Error()
 validateSaveTree(d)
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
 if(g.wait25){
  const {phase,tick,reason}=g.wait25
  if(!g.closed||!st.active||g.report||g.pending||!['choose','observe'].includes(phase)||!Number.isSafeInteger(tick)||tick<1||tick>Math.round(g.streak*40)||g.streak>=st.active.days||typeof reason!=='string'||reason.length>300)throw Error()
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
 previewImport(obj.data)
 }catch{if($('#importStatus'))$('#importStatus').textContent='无法读取。请选择完整的 V1.0 至 V2.5.0 JSON 存档，当前进度未改变。'}
}
function previewImport(data,version=10){
 if(academy.active)return toast('请先退出教学球，再导入正式存档')
 if(version===10)validateStation(data)
 else validateSaveTree(data)
 const globe=version>=5?data.items[data.active]:data,count=version>=5?data.items.length:1
 const stationName=escapeText(globe.name||'未命名生态球'),day=Number.isFinite(globe.day)?' · 第 '+(Math.floor(globe.day)+1)+' 天':''
 modal('确认载入存档？','<div class="box"><b>'+stationName+day+'</b><p>'+count+' 个生态球 · '+(Array.isArray(data.papers)?data.papers.length:0)+' 篇论文'+(version<10?' · 旧版存档':'')+'</p></div>载入后会替换当前进度。可在存档页恢复本次载入前的备份。',{确认载入:()=>{
  const old=packStation(),backup=storageBase210+'10.backup'
  let previous,changed=false
  try{
   previous=localStorage.getItem(backup)
   localStorage.setItem(backup,old)
   changed=true
   if(!applyStationSave({version,data}))throw Error()
   init()
   if(!save('auto'))throw Error()
   toast('存档载入完成')
  }catch{
   if(changed){
    unpackStation(JSON.parse(old));init()
    try{if(previous===null)localStorage.removeItem(backup);else localStorage.setItem(backup,previous)}catch{}
   }
   modal('载入未完成','文件不完整或浏览器存储空间不足。已保留原进度。')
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

