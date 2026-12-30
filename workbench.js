const dockGroups=['植物','动物','小型生物','地形','水文','常用']
const glyphs=[
 '<path d="M6 27Q6 5 27 4Q27 25 6 27M6 27L21 12M14 19V11M14 19H23" fill="#87c46e"/>',
 '<path d="M7 25Q5 20 11 16Q16 9 21 16Q28 24 23 26Q21 28 16 26Q10 29 7 25" fill="#d69b61"/><ellipse cx="5" cy="12" rx="3" ry="4"/><ellipse cx="13" cy="7" rx="3" ry="4"/><ellipse cx="22" cy="8" rx="3" ry="4"/><ellipse cx="28" cy="15" rx="2" ry="3"/>',
 '<ellipse cx="16" cy="18" rx="9" ry="11" fill="#f5ba47"/><path d="M8 13H24M7 19H25M9 25H23M11 7L8 3M21 7L24 3M7 14C-2 10 0 25 7 21M25 14C34 10 32 25 25 21"/>',
 '<path d="M2 26L12 6L17 15L22 9L30 26Z" fill="#c6aa75"/><path d="M7 16L12 6L17 16L12 13Z" fill="white"/>',
 '<circle cx="11" cy="10" r="6" fill="#ffce6b"/><path d="M5 26Q0 17 11 17Q17 4 23 17Q33 17 27 26Z" fill="#8dd5e1"/>',
 '<path d="M16 3L20 11L29 12L22 19L24 28L16 24L8 28L10 19L3 12L12 11Z" fill="#ebbf5c"/>'
]
const canonicalShortcut=id=>id==='kit'?'climate':id==='layers'?'field':id
function normalizePins(){
 for(const g of globes)if(g.study?.pins)g.study.pins=[...new Set(g.study.pins.map(canonicalShortcut))]
}
const quickActions={water:'注水',algae:'引入水藻',rain:'人工降雨',climate:'环境台',hydro:'水质处理',probe:'测量地点',mix:'混播种子',field:'造景台',web:'食物网',study:'演替站'}
const animalTools=[3,4,6,10,11]
const shortcuts=()=>[palettePlants.map(r=>'p'+r[0]).concat('algae','mix'),tolerances.slice(0,7).map((_,i)=>'a'+i).concat(taxa.slice(14).map((_,i)=>'t'+(14+i))),taxa.slice(0,14).map((_,i)=>'t'+i),[...earthTools.map(r=>r[0]),'probe','field'],['climate','water','rain','hydro','study','web'],w.study.pins]
// Preserve the old shortcut catalogue for saves and personal pins.
function trayItems(i){
 if(i===3)return ['ridge','valley','river','pool','probe']
 if(i===4)return ['rain','fall','remove','hydro']
 return shortcuts()[i].slice()
}
function trayGroup(id){
 return [0,1,2,3,4].find(i=>trayItems(i).includes(id))??-1
}
function itemInfo(id){
 const k=Number(id.slice(1))
 if(quickActions[id])return [quickActions[id],{water:6,algae:4,rain:10}[id]||0]
 if(id[0]==='p'){const row=palettePlants.find(t=>t[0]===k);if(row)return row.slice(1)}
 if(id[0]==='a')return [subjectName(id),k<5?cost[animalTools[k]]:introductions[k-5].cost]
 if(id[0]==='t')return [webName(k),taxa[k][6],taxa[k][1]]
 return earthTools.find(row=>row[0]===id)?.slice(1)||['工具',0]
}
function recommend(id){return suggest20(id,limits()).score}
let trayIndex=-1
function hideTray(){
 clearTip20()
 const t=$('#tray')
 if(t)t.hidden=true
 trayIndex=-1
 all('[data-group]').forEach(b=>b.classList.remove('chosen'))
}
function toggleTray(i,force=false){
 if(i===trayIndex&&!force){hideTray();return}
 hideTray();trayIndex=i
 const t=$('#tray'),ids=trayItems(i)
 const L=limits(true),tips=Object.fromEntries(ids.map(id=>[id,suggest20(id,L)]))
 if(i!==5)ids.sort((a,b)=>taskCue210.priority(b)-taskCue210.priority(a)||tips[b].score-tips[a].score)
 $('[data-group="'+i+'"]').classList.add('chosen')
 t.hidden=false
 t.innerHTML='<div class="trayTitle"><b>'+dockGroups[i]+'</b><span>'+(i===5?'按 1–6 键直接使用':'按课题与环境排序 · ★ 固定到常用')+'</span><button id="trayX">×</button></div><div class="trayGrid">'+ids.map((id,j)=>{
 const [name,c,tip]=itemInfo(id),fav=w.study.pins.includes(id),best=tips[id].score>=35
 const code=+id.slice(1)
 const denied=id==='a3'&&!has('duck')||id==='a4'&&!has('deer')||id[0]==='a'&&code>=5&&rank()<introductions[code-5].level
 return '<div class="slot '+(best?'rec':'')+'"><button data-use="'+id+'" title="'+escapeText(tip||name)+'"><b>'+(i===5?(j+1)+' · ':'')+name+'</b><small>'+(tips[id].label?tips[id].label+' · ':'')+(denied?'待解锁':c?'◆ '+c:tip||'打开')+'</small></button><button aria-label="收藏'+name+'" data-pin="'+id+'" class="'+(fav?'star':'')+'">'+(fav?'★':'☆')+'</button></div>'
 }).join('')+'</div>'+(ids.length?'':'<p>点击其他分类里的星标，最多固定 6 项。</p>')
 previewTray204(t)
 $('#trayX').onclick=hideTray
 all('[data-use]').forEach(b=>{
 const h=tips[b.dataset.use]
 b.onclick=()=>useItem(b.dataset.use)
 b.dataset.level=h.score<0?'warn':h.score===1?'care':'ok'
 hover20(b,b.dataset.use,h)
 })
 all('[data-pin]').forEach(b=>b.onclick=()=>{
 const id=b.dataset.pin,p=w.study.pins
 if(p.includes(id))p.splice(p.indexOf(id),1)
 else if(p.length<6)p.push(id)
 else return toast('常用栏已满，请先取消一个星标')
 save('auto');toggleTray(i,true)
 })
 taskCue210.refresh()
}
function useItem(id){
 if(dlg.open)dlg.close()
 select(0)
 const panels={climate:climateConsole,hydro:()=>studio(3),field:()=>studio(),web:()=>foodPanel(),study:()=>successionPanel(),mix:()=>successionPanel(1),health,atlas:()=>library(1)}
 if(panels[id])return panels[id]()
 if(id==='probe')return setBrush({id,label:'测量地点',tip:'点击地点'})
 if(w.closed||w.report||w.pending)return toast('封闭或结算期间不能投放')
 const [label,price,tip]=itemInfo(id),k=+id.slice(1)
 if(price>w.funds)return toast('经费不足，开放时每天恢复 '+income()+' 点')
 if(id==='water'||id==='algae'){
 if(id==='water'){
 if(w.env.lake>180)return toast('湖水已充足')
 w.env.lake+=120;w.hasPond=true
 }else{
 if(!hasLake())return toast('请先建立水域')
 return setBrush({id:'pondAlgae',label:'水藻',tip:'点选水域'})
 }
 w.funds-=price;note(label);redraw=true;hud();save('auto');return toast(label+'完成')
 }
 if(id==='rain')return rain()
 if(id[0]==='a'){
 if(k>=5){
 if(rank()<introductions[k-5].level)return station(2)
 return setBrush({id:'stock'+k,label,tip:'点选陆地'})
 }
 if(locked(animalTools[k]))return tree()
 return select(animalTools[k])
 }
 if(id[0]==='p'&&Number.isInteger(k))return setBrush({id:'plant'+k,label,cost:price,tip:k===7?'点选水面':'点选陆地'})
 if(id[0]==='t')return setBrush({id:'taxon'+k,label,tip:k===1?'点选三叶草、野花、灌木或莎草旁的陆地':k===2?'点选蚜虫群附近，先少量投放':k===8?'点选湿润岸边':aquaticTaxon(k)?'点选水面':'点选食物附近的陆地'})
 setBrush({id,label,cost:price,tip})
}
function taskList(){
 if(w.pending)return [[false,'领取论文奖励','seal']]
 if(w.report){if(w.lab.learn20)w.lab.learn20.report=true;return [[false,'为论文命名并投稿','seal']]}
 if(w.closed)return [[false,'查看实验数据','data']]
 if(w.study.active)return researchTasks(w.study.active)
 const tour=tour20();if(tour)return tour
 if(w.mode!==3){
 const reason=problem()
 const toolId=reason.includes('兔')?'a0':reason.includes('狐')?'a1':reason.includes('草')?'p0':reason.includes('鱼')?'a2':reason.includes('藻')?'algae':reason.includes('四季')?'seasons':'atlas'
 return [[false,reason||'开始'+modes[w.mode],!reason?'seal':w.mode>=5?'study':w.mode===4?'web':toolId]]
 }
 const band=climates[w.ctrl.target],id=['p0','p12','p3','p4','p9'][w.ctrl.target]
 const ready=!problem()
 return [[hasLake()||ready,'在环境台注水','water'],[ready||w.ctrl.heatOn&&w.ctrl.soilOn,'填入'+band[0]+'参考值并应用','climate'],[ready||!inRange(w.env.ground,...band[3]),'等待土水进入 '+band[3].join('–'),'wait'],[ready,'栽植'+subjectName(id),id],[false,'开始造景验证','seal']]
}
function guideButton(el,message){
 document.querySelectorAll('.guided').forEach(n=>n.classList.remove('guided'))
 if(!el)return
 el.classList.add('guided')
 el.scrollIntoView({block:'nearest'})
 if(!el.disabled)el.focus({preventScroll:true})
 if(message&&!dlg.open)toast(message)
}
function runTask(id){
 if(dlg.open)dlg.close()
 if(id==='water'||id==='fill'){climateConsole();return guideButton($('#fillLake'))}
 if(id==='pair'){proposal();return guideButton($('#pairApply'))}
 if(id==='apply'||id==='climate'){
 climateConsole()
 return guideButton($(id==='apply'?'#studyPreset':'#preset'))
 }
 if(id==='atlas'){library(1);return guideButton($('#searchSpecies'))}
 const target={view:'#view',forecast:'#forecast',environment:'#season',papers:'#papers',warehouse:'#storeRoom',seasons:'#seasonQuick',wait:paused?'#pause':'[data-rate="3"]',data:'#analytics',seal:'#seal',health:'#health',study:'#succession',web:'#foodWeb'}
 if(target[id]){
 const el=$(target[id]),panel=el.closest('[data-foldable]')
 if(panel)setFold(panel.id,false)
 return guideButton(el,id==='wait'?'自行选择播放速度，等待环境稳定':'点击高亮按钮继续')
 }
 const group=trayGroup(id)
 if(group<0)return
 setFold('quickBar',false)
 toggleTray(group,true)
 guideButton($('[data-use="'+id+'"]'),'点击高亮项继续 · '+itemInfo(id)[0])
}
function sideKey205(id){
 const narrow=(id==='monitor'||id==='task')&&innerWidth<=760
 return 'habitat.fold.'+(narrow?'narrow.':'')+id
}
function setFold(id,fold,remember=true){
 if(!fold&&innerWidth<=760&&(id==='monitor'||id==='task')){
  const other=id==='monitor'?'task':'monitor'
  if($('#fold-'+other))setFold(other,true,false)
 }
 const panel=$('#'+id),b=$('#fold-'+id)
 panel.hidden=fold
 if(id==='base')$('#log').hidden=fold
 b.setAttribute('aria-expanded',String(!fold))
 b.title=(fold?'展开':'收起')+b.dataset.name
 b.setAttribute('aria-label',b.title)
 b.textContent=fold?b.dataset.name+' ›':b.dataset.arrow
 taskCue210.refresh()
 if(remember)try{localStorage.setItem(sideKey205(id),fold?'1':'0')}catch{}
}
function bindFolds(){
 for(const [id,name,arrow] of [['monitor','监测','‹'],['task','实验','›'],['base','球站','‹'],['corner','视角','›'],['quickBar','工具','⌄']]){
 const btn=document.createElement('button')
 btn.id='fold-'+id;btn.className='fold';btn.dataset.name=name;btn.dataset.arrow=arrow
 btn.setAttribute('aria-controls',id)
 const el=$('#'+id);el.dataset.foldable=''
 document.body.appendChild(btn)
 btn.onclick=()=>setFold(id,!el.hidden)
 let folded=innerWidth<=760&&(id==='monitor'||id==='task')
 try{const stored=localStorage.getItem(sideKey205(id));if(stored!=null)folded=stored==='1'}catch{}
 setFold(id,folded,false)
 }
 matchMedia('(max-width:760px)').addEventListener('change',e=>{
  for(const id of ['monitor','task']){
   let hidden=e.matches
   try{const saved=localStorage.getItem(sideKey205(id));if(saved!=null)hidden=saved==='1'}catch{}
   setFold(id,hidden,false)
  }
 })
 document.addEventListener('click',e=>{
 const last=document.querySelector('.guided')
 if(last&&last.contains(e.target))last.classList.remove('guided')
 },true)
}
function proposal(custom=false,field=0,i=0,tier=0,picking=false){
 const s=w.study,q=picking?null:s.active,r=rank(),lock=w.closed||w.report||w.pending
 if(q){
 const v=variables[q.key]
 const rows=researchTasks(q)
 const html='<div class="career"><b>'+disciplines[q.field]+' / '+levels[q.tier]+' · 难度 +'+topicPoints[q.tier]+' 分</b><span>'+q.days+' 天 · '+(q.pair?'双组':'单组')+'</span></div><h3>'+escapeText(q.name)+'</h3>'+(q.branchTag?'<p>仅记录该分支，祖群不能替代。完成 20 天同步对照并记录至少 12 天即可提高发现论文评分。</p>':'')+'<p>实验组 '+v[0]+' '+q.a+v[1]+'。同步记录'+(q.branchTag?'分支有效观测天数':metricNames[outcomeKeys[q.i]])+'与目标生物量。其余初始条件保持一致，封闭期间禁止手动干预。'+(q.tier===3?'危机连续两天将中断。':'')+'</p>'+
 '<p>本球当前设定　均温 '+w.ctrl.temp+' °C　湿度 '+w.ctrl.rh+'%　土水 '+w.ctrl.soil+'　日照 '+w.ctrl.light+' h。启用对照后仅改变 '+v[0]+'。</p>'+
 '<fieldset class="pairBox" '+(lock?'disabled':'')+'><label><input id="usePair" type="checkbox" '+(q.pair?'checked':'')+' '+(q.tier?'disabled':'')+'> 启用同步对照组</label>　对照'+v[0]+' <input id="controlValue" type="number" value="'+q.b+'" min="'+v[2]+'" max="'+v[3]+'"> '+v[1]+' <button id="pairApply">确认设计</button><span id="pairError"></span></fieldset>'+
 '<p>封闭时复制本球的地形、生物、设备与随机数初态，仅改变所选设定。对照不占球位，不颁发额外论文。两组生态变化可以继续分化。</p>'+rows.map(([ok,n,id],j)=>'<button class="stepRow" data-task="'+id+'" '+(ok||lock?'disabled':'')+'><span>'+(ok?'✓':j+1)+'</span>'+n+'<em>'+(ok?'达成':lock?'观察中':'定位 ›')+'</em></button>').join('')
 wide('课题任务 · '+w.name,'<button id=allProjects>全站课题 '+projectCount()+' / '+projectLimit()+' ›</button>'+html,lock?{观测数据:()=>analytics()}:{})
 $('#allProjects').onclick=sharedProjects
 $('#pairApply').onclick=()=>{
 const b=$('#controlValue').valueAsNumber,pair=$('#usePair').checked
 if(pair&&(!Number.isInteger(b)||b===q.a||b<v[2]||b>v[3])){$('#pairError').textContent='请输入 '+v[2]+' 到 '+v[3]+' 内不同于实验组的整数';return}
 q.b=pair?b:q.b;q.pair=pair;q.confirmed=true;hud();save('auto');proposal()
 }
 all('[data-task]').forEach(b=>b.onclick=()=>runTask(b.dataset.task))
 return
 }
 if(lock&&!picking)return analytics()
 if(projectCount()>=projectLimit())return sharedProjects()
 dealQuestions()
 const pct=oddsByRank[r]
 const options=(arr,cur)=>arr.map(([id,n])=>'<option value="'+id+'" '+(cur===id?'selected':'')+'>'+n+'</option>').join('')
 const customHTML='<div class="customTopic"><label>大方向<select id="discipline">'+options(disciplines.map((n,k)=>[k,n]),field)+'</select></label><label>小方向<select id="question">'+options(designs.flatMap((row,k)=>row[0]===field?[[k,row[1]]]:[]),i)+'</select></label><label>物种<select id="focus">'+options(designs[i][2].map(id=>[id,subjectName(id)]))+'</select></label><label>难度<select id="tier">'+options(levels.map((n,k)=>[k,n+' · 难度 +'+topicPoints[k]]),tier)+'</select></label></div><button id="pickFree">确认自选课题</button>'
 const reviews=reviewOffers()
 const special=reviews.length?'<h3>✦ 新物种复核 · 直接选取</h3><p>占用一个全站名额，保留随机候选。同步对照 20 天，至少 12 天记录到该分支，为发现论文加分。</p><div class="offerGrid">'+reviews.map(({node,source,home,project},j)=>'<button class="offer tierPick2" data-review="'+j+'" '+(project?'disabled':'')+'><small>'+escapeText(home.name)+' · '+subjectName(source)+'</small><strong>'+escapeText(node.name)+'</strong><span>'+originRules(node.evidence)+' · 已复核 '+(node.evidence.verified||0)+' 天 · '+(project?'已接取':'选择复核 ›')+'</span></button>').join('')+'</div><h3>'+(custom?'自主选题':'随机候选')+'</h3>':''
 const cards='<div class="offerGrid">'+s.deck.map((a,j)=>'<button data-offer="'+j+'" class="offer tierPick'+a.tier+'"><small>'+levels[a.tier]+' · '+a.days+' 天 · 难度 +'+topicPoints[a.tier]+' 分</small><b>'+disciplines[a.field]+' / '+designs[a.i][1]+'</b><strong>'+subjectName(a.focus)+'</strong><span>'+a.targets.map(subjectName).join('、')+'</span><span>'+['可选对照','必做对照','对照 + 4 种生物','对照 + 5 种生物 + 危机限制'][a.tier]+'</span></button>').join('')+'</div>'
 wide('选择开题 · '+w.name,career()+'<p>全站共用课题名额 '+projectCount()+' / '+projectLimit()+'。'+ranks[r]+' 每轮 '+s.deck.length+' 选 1，接取普通课题或晋升后刷新。研究员起可自选全部方向。自由实验始终可用。</p>'+special+'<div class="odds">'+levels.map((n,j)=>'<span>'+n+' '+pct[j]+'%</span>').join('')+'</div>'+(custom?customHTML:cards),r>=3?{[custom?'随机候选':'自主选题']:()=>proposal(!custom,0,0,0,picking)}:{晋升说明:()=>station(2)})
 function choose(a){if(projectCount()>=projectLimit())return sharedProjects();const lab=w.lab
 if(lab.projects.some(q=>!q.branchTag&&!a.branchTag&&q.i===a.i&&q.tier===a.tier&&q.focus===a.focus))return modal('已接取该课题','请选择其他物种、方向或难度。',{重新选择:()=>proposal(custom,field,i,tier,picking)})
 a.uid=++lab.projectSeq;lab.projects.push(a);if(!a.branchTag)s.deck=[]
 if(!lab.tracked){trackProject(a);if(!lock)return proposal()}
 hud();save('auto');sharedProjects()}
 all('[data-review]').forEach(b=>b.onclick=()=>choose(reviewQuestion(reviews[+b.dataset.review])))
 all('[data-offer]').forEach(b=>b.onclick=()=>choose(s.deck[+b.dataset.offer]))
 if(custom){
 $('#discipline').onchange=e=>{const f=+e.target.value;proposal(true,f,designs.findIndex(d=>d[0]===f),+$('#tier').value,picking)}
 $('#question').onchange=e=>proposal(true,field,+e.target.value,+$('#tier').value,picking)
 $('#pickFree').onclick=()=>choose(makeQuestion(i,+$('#tier').value,$('#focus').value))
 }
}
function releaseHUD(){
 const q=w.study.active
 $('#mode').hidden=!!q||!canEditBall(w)
 $('#stopTracking').hidden=!q||q.uid!==w.lab.tracked||!canEditBall(w)
 $('#proposal').hidden=!!w.pending||(!q&&!canEditBall(w)&&!projectCount())
 $('#proposal').textContent=q?(q.uid===w.lab.tracked?'课题 · ':'本球实验 · ')+q.name:projectCount()?'全站课题 '+projectCount()+' / '+projectLimit()+'　›':'选择课题　›'
 const guide=!q&&!w.lab.hideGuide
 $('#observeDock').classList.toggle('active',!tool)
 const next=$('#nextTask')
 next.step210='';next.needs210=[]
 next.hidden=q?w.lab.tracked!==q.uid:!guide
 if(!guide209.renderNext(next)&&!next.hidden){
 const rows=taskList(),ix=rows.findIndex(t=>!t[0]),task=rows[ix]
 if(!task)next.hidden=true
 if(task){
 const observing=w.closed&&!w.report&&!w.pending
 if(q&&w.lab.tracked===q.uid){
 next.step210=observing?'data':task[2]
 if(!observing)next.needs210=rows.filter(t=>!t[0]).map(t=>t[2])
 }
 const key=rows.length+'|'+!!q+'|'+ix+'|'+task[1]+w.closed+task[2]
 if(next.key!==key){
 next.key=key;next.innerHTML='<button id="nextGo"><small>'+(q?'研究任务':'手册任务')+'　'+(ix+1)+' / '+rows.length+'</small><b>'+(observing?'查看实时曲线':task[1])+' ›</b></button>'
 $('#nextGo').onclick=()=>runTask(observing?'data':task[2])
 }
 }
 }
 taskCue210.update(q,next)
 if(!tool&&q&&!w.report&&!w.pending){
 const hasNeeds=next.needs210.some(id=>taskCue210.priority(id)===1)
 $('#hint').textContent=w.closed?q.name+' · 封闭观测中':next.step210==='view'?'拖动视角 · 滚轮缩放':next.step210?'金框指引当前步骤'+(hasNeeds?' · 绿虚线标出后续物种':' · 点击任务卡定位'):q.name
 }
 if(q&&!w.report&&!w.pending){
 $('#goal').textContent=(w.closed?'封闭中 · ':'')+levels[q.tier]
 $('#detail').textContent=(q.pair?'双组 · ':'单组 · ')+variables[q.key][0]+' '+q.a+(q.pair?' / '+q.b:'')+variables[q.key][1]+' · '+q.days+' 天'
 if($('#seal').disabled)$('#seal').textContent='完成准备后封闭'
 }
}
function bindRelease(){
 bindFolds()
 const dock=$('#dock')
 dock.innerHTML='<button id="observeDock">'+svg(icons[0],28)+'观察</button>'+dockGroups.map((n,i)=>'<button data-group="'+i+'">'+svg(glyphs[i],28)+n+'<i>⌃</i></button>').join('')
 $('#observeDock').onclick=()=>select(0)
 all('[data-group]').forEach(b=>b.onclick=()=>toggleTray(+b.dataset.group))
 $('#proposal').onclick=()=>projectCount()&&!w.study.active?sharedProjects():proposal()
 $('#stopTracking').onclick=()=>{
 if(!canEditBall(w)||!w.study.active||w.study.active.uid!==w.lab.tracked)return
 trackProject(null)
 $('#mode').focus({preventScroll:true})
 $('#mode').scrollIntoView({block:'nearest'})
 toast('课题保留在全站课题中，可切换实验类型')
 }
 $('#analytics').onclick=()=>analytics()
 $('#library').onclick=()=>guide209.open()
 $('#importFile').onchange=importFile
 document.addEventListener('keydown',e=>{
 if(guide209.cinematic||waterView||pendingDive||scenic||netMode?.keys||dlg.open||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return
 if(/^[1-6]$/.test(e.key)&&w.study.pins[+e.key-1])useItem(w.study.pins[+e.key-1])
 })
 document.addEventListener('pointerdown',e=>{if(!e.target.closest('footer,#gentle195'))hideTray()})
}

