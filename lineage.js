function focusPanel(){
 const f=w.lab.focus
 return '<div class="focusList">'+fields.map((name,i)=>{
 let n=f.count[i],label=['入门','研习','进阶','资深','专家'][Math.min(4,n)]
 return '<section><strong>'+name+' · '+label+'</strong><br>'+n+' 篇 · 权重 ×'+specialty(linked[i][0],i).toFixed(2)+'<br><span>'+['草甸、耐寒与林地科技','草床、湖泊科技与补贴','变异、声望与科研点'][i]+'</span></section>'
 }).join('')+'</div><div class="muted">每篇同方向论文增加 0.25 倍权重，最多 4 篇。连续投稿额外每篇增加 0.25 倍，最多 3 篇。发表当次生效，只影响该方向在同类卡池内的相对权重。当前稀有变异率 '+(mutationRate()*100).toFixed(2)+'%。</div>'
}
function speciesTag(s){
 let icons=['兔','狐','鱼','鸭','鹿']
 return '<i class="taxon root'+s.root+'">'+icons[s.root]+'</i>'
}
function animalTraitBars(dna,base){
 return '<div class="traitBars">'+traits.map((n,i)=>{
 let pct=Math.round(dna[i]*100),delta=Math.round((dna[i]-base[i])*100)
 return '<div title="相对初次记录 '+(delta>0?'+':'')+delta+' 个百分点"><span>'+n+'</span><i><em style="width:'+clamp((pct-60)*1.25,1,100)+'%"></em><u style="left:'+clamp((base[i]-.6)*125,0,100)+'%"></u></i><b>'+pct+'%</b></div>'
 }).join('')+'</div>'
}
function individual(a){
 let s=speciesOf(a)
 let appearance=['深色','棕褐','原色','浅色','亮色'][clamp(Math.round(2+(a.dna[6]-1)*6),0,4)]
 wide('个体观察 · #'+a.id,
 '<div class="career"><div>'+speciesTag(s)+' <strong>'+escapeText(s.name)+'</strong>　'+(a.shine?'冰蓝变体':appearance)+'　'+a.action+'</div><b>第 '+a.g+' 代</b></div>'+
 '<div class="box">年龄 '+(a.age+(a.ageOffset||0)).toFixed(1)+' 天　'+(protectedAnimals()?'': '能量 '+a.e.toFixed(1))+'　'+(kind(a)===2?'水温':'当地气温')+' '+localTemp(a).toFixed(1)+' °C　'+(kind(a)===2?'水质压力 '+Math.round(waterStress()*100):'当地湿度 '+Math.round(micro(a).rh))+'%　'+habitatFit(a).reason+(protectedAnimals()?'':' · 累积压力 '+Math.round((a.strain||0)*100)+'%')+'　后代 '+a.offspring+'<br>亲代 '+(a.parents.map(i=>'#'+i).join(' × ')||'无记录')+(a.variant?'　稀有变异 · '+traits[a.variant-1]:'')+'</div>'+
 profile18(a)+animalTraitBars(a.dna,s.original??a.dna)+
 '<p class="muted">100% 为基础值，金线为这一物种首次记录的均值。体型、视野、速度、食量和繁殖力提高都会带来能耗。耐寒使适温下降，浅色兔在雪季较难被发现。</p>',
 {...observationActions205(a),...(waterView?{}:{俯视跟随:()=>watchFromAbove(a)}),动物名册:animalRoster,查看谱系:()=>evolutionPanel(s.id)})
}
function evolutionPanel(selected){
 const unfiled=w.succ.novel?.find(b=>!b.published)
 if(selected==null&&!w.lab.liveTree&&unfiled&&!w.evo.nodes.some(n=>n.evidence&&!n.published))return familyPanel(unfiled.source[0]==='t'?'t':'p',unfiled.source)
 if(selected==null&&!creatures().length&&!w.evo.nodes.some(n=>n.evidence)&& (w.plants.length||w.web.patches.length||w.algae))return familyPanel(w.plants.length||w.algae?'p':'t')
 $('#more').hidden=true
 const e=w.evo,list=creatures()
 const counts=new Map()
 for(const a of list)counts.set(a.sid,(counts.get(a.sid)||0)+1)
 const alive=n=>counts.has(n.id)
 const visible=e.nodes.filter(n=>!w.lab.liveTree||alive(n)).sort((a,b)=>Number(alive(b))-Number(alive(a)))
 if(!visible.length)return emptyTree('a')
 const parent=n=>{
 let id=n.parent
 while(id!=null&&w.lab.liveTree&&!counts.has(id))id=e.nodes[id].parent
 return id??null
 }
 const discover=visible.find(n=>n.evidence&&!n.published&&!n.named)
 const s=visible.find(n=>n.id===selected)||visible.find(n=>alive(n)&&n.evidence&&!n.published)||visible.find(alive)||discover||visible[0]
 const group=list.filter(a=>a.sid===s.id)
 const avg=group.length?meanTraits(group):s.history.at(-1)?.dna||s.original
 function node(n){
 let count=counts.get(n.id)||0
 let status=count?count+' 只':n.seen?'已灭绝':'未引入'
 let children=visible.filter(x=>parent(x)===n.id)
 return '<li><button data-node="'+n.id+'" class="'+(n===s?'chosen':'')+'">'+speciesTag(n)+'<strong>'+escapeText(n.name)+'</strong><span>'+(n.evidence&&!n.published?'✦ ':'')+status+'</span></button>'+
 (children.length?'<ul>'+children.map(node).join('')+'</ul>':'')+'</li>'
 }
 let tr=e.tracking[s.id],details=''
 if(tr?.counts?.length){
 details+='<div class="progressEvo"><b>'+tr.route+' · '+tr.reason+' · '+tr.counts.join(' / ')+' 只</b>'+[['观察天数',tr.days,evolutionPace.animal],['后代深度',tr.depth,4],['祖群差异',tr.gap,7],['群间差异',tr.distance,8],[tr.trait+'偏移',tr.shift,tr.needed],['压力指数',tr.stress,4],['变异后代',tr.descendants,2],['持续天数',tr.stable,evolutionPace.stable]].map(([n,v,m])=>'<div>'+n+'<progress max="'+m+'" value="'+v+'"></progress><b>'+v+' / '+m+'</b></div>').join('')+'</div>'
 }
 if(s.evidence){
 const t=s.evidence
 details+='<div class="discovery"><b>第 '+s.day+' 天 · 源自 '+escapeText(e.nodes[s.parent].name)+'</b><br>'+escapeText(evidenceLine(t))+"<p>"+discoveryProgress(t)+"</p>"+(s.published?"":reviewButton("a"+s.id))+'<div class="nameRow"><input id="speciesName" aria-label="新物种名称" maxlength="20"><button id="nameIt">保存名称</button></div><div id="feedback"></div>'+
 (s.submission198?'见投稿中心':s.internal197?'已内部归档':s.published?'✓ 已发表发现论文':w.closed||w.pending||w.report?'先完成当前实验或领奖，再发表发现论文。':'<button class="go" id="discoverPaper">撰写发现论文</button>')+'</div>'
 }
 let first=s.original||avg
 if(avg){
 details+='<div class="caption">性状均值 · 金线标记初始值</div>'+animalTraitBars(avg,first)
 if(s.history.length>1)details+='<div class="historyRow"><label>历史趋势 <select id="metric">'+traits.map((n,i)=>'<option value="'+i+'">'+n+'</option>').join('')+'</select></label><div id="curve"></div></div>'
 if(group.length)details+='<div class="caption">查看个体 · '+group.length+' 只</div><div class="roster">'+group.map(a=>'<button data-animal="'+a.id+'"><i style="background:#'+pigment(a).toString(16).padStart(6,'0')+'"></i>'+(a.shine?'✦':'')+'#'+a.id+'</button>').join('')+'</div>'
 }else details+='<p>在底部「更多」中投放该动物后，即可开始记录。</p>'
 const disabled=w.closed||w.pending||!e.divider&&w.funds<12
 wide('演化树 · '+bioMetrics().rich+' 个现存物种',treeMenu('a')+
 '<div class="career"><div>发现 '+e.nodes.filter(n=>n.evidence).length+' 个分支　·　稀有变异 '+e.rare+' 次</div><b>'+(e.divider?'西侧 −7°C　东侧 +5°C':'自由迁徙')+'</b></div>'+
 '<div class="evoLayout"><div><ul class="lineages">'+visible.filter(n=>parent(n)===null).map(node).join('')+'</ul>'+
 '<button id="barrier" class="go" '+(disabled?'disabled':'')+'>'+(e.divider?'撤去隔离带':w.funds<12?'经费不足 · 需要 12':'启用隔离带 · ◆ 12')+'</button><p class="muted">开放时可分隔东西两侧。改变地形或切换隔离带会重新计时。<br>可同域分化，无需隔离。观察至少 36 天，繁衍 4 代，环境压力、变异和性状差异连续达标 6 天。同球两次发现至少间隔 6 天。点击 ✦ 分支命名。</p></div>'+
 '<div class="evoDetail"><div class="branchTitle">'+speciesTag(s)+'<strong>'+escapeText(s.name)+'</strong></div><div class="muted">最高第 '+s.maxGen+' 代 · 出生 '+s.births+' 只'+(s.extinct?' · 第 '+s.extinct+' 天灭绝':'')+'</div>'+details+'</div></div>',
 {演化说明:guideEvolution,研究室:research})
 dlg.classList.add('evolution');bindTreeMenu()
 all('[data-node]').forEach(b=>b.onclick=()=>{dlg.close();evolutionPanel(+b.dataset.node)})
 all('[data-animal]').forEach(b=>b.onclick=()=>{dlg.close();individual(group.find(a=>a.id===+b.dataset.animal))})
 $('#barrier').onclick=()=>{
 if(toggleDivider()){save('auto');hud();render(clock);dlg.close();toast(e.divider?'隔离带已启用 · 观察两侧的后代':'迁徙已恢复')}
 }
 if($('#metric')){
 $('#metric').onchange=()=>{
 let k=+$('#metric').value,h=s.history
 let coords=h.map((v,i)=>[i*300/(h.length-1),clamp(63-(v.dna[k]-.6)*75,2,63)].join(',')).join(' ')
 $('#curve').innerHTML='<svg viewBox="0 0 300 66"><path d="M0 33H300" stroke="#ccd8ca" stroke-dasharray="4 4"/><polyline points="'+coords+'" fill="none" stroke="#168369" stroke-width="2.5"/></svg><div>第 '+(h[0].day+1)+' 天　'+Math.round(h[0].dna[k]*100)+'%　→　第 '+(h.at(-1).day+1)+' 天　'+Math.round(h.at(-1).dna[k]*100)+'%</div>'
 }
 $('#metric').onchange()
 }
 if($('#nameIt')){
 $('#speciesName').value=s.name
 $('#nameIt').onclick=()=>{
 if(!nameSpecies(s,$('#speciesName').value)){$('#feedback').textContent='名称不能为空或与已有物种相同';return}
 $('#feedback').textContent=save('auto')?'已保存名称':'已更名，自动保存失败'
 $('.branchTitle strong').textContent=s.name;$('.lineages .chosen strong').textContent=s.name
 }
 }
 if($('#discoverPaper'))$('#discoverPaper').onclick=()=>{
 if($('#speciesName').value!==s.name&&!nameSpecies(s,$('#speciesName').value)){$('#feedback').textContent='请使用非空且不重复的名字';return}
 if(discovery(s)){save('auto');hud();dlg.close();manuscript()}
 }
}
function guideEvolution(){
 wide('从种群到新物种',
 '<p>先在岛屿两边各保留几只兔子或锦鲤，启用隔离带并加速。动物不能跨越隔离带迁徙或捕食。也可以用挖湖、造陆分隔栖息地。</p>'+
 '<div class="box"><b>遗传与自然选择</b><br>后代从同一分支的两只成年亲代逐项继承性状。每代有随机偏差，少数出现冰蓝标记和明显变异。繁殖力影响成熟速度和繁殖机会，体型影响捕食，视野影响发现猎物与逃跑，耐寒影响适温。耳长、鳍长、斑纹按不同动物的外形表现。</div>'+
 '<p>分化比较独立栖息地或同一栖息地中偏向不同性状的群体。低温、高温、捕食、食物不足或缺氧须积累至少 4 点压力，相关性状相对祖群定向偏移 10 至 12 个百分点。两群各至少 2 只，需要 2 只携带相关变异的多代后代。差异取九项性状均值之差的均方根，群体间至少 8%，与祖群至少 7%。祖群差异达 7%、10%、14%、18% 时依次评为初阶、中度、显著、卓越。分化后两个物种分别遗传，即使撤去隔离带也不会合并。历史曲线最多保留 48 次每日采样。</p>'+
 '<p>新分支可在开放时发表一次生命演化论文，按差异、代数、分支数量与观察时长评分。专精和论文随实验室保留，演化树属于当前世界。</p>',
 {演化树:()=>evolutionPanel()})
}

function emptyTree(group){
 wide('演化树 · '+bioMetrics().rich+' 个现存物种',treeMenu(group)+'<p class="box">本球暂无这一类现存物种。取消勾选可查看全部记录。</p>')
 dlg.classList.add('evolution');bindTreeMenu()
}
function reviewButton(key){
 return '<button class="reviewLink" data-verify="'+key+'">科研复核 ›</button>'
}
function verificationPanel(selected){
 const rows=reviewBranches().sort((a,b)=>Number(b.key===selected)-Number(a.key===selected))
 const q=w.study.active
 const cards=rows.map(({node,key,source,present})=>{
 const t=node.evidence,days=t.verified||0,project=node.tag&&w.lab.projects.find(p=>p.branchTag===node.tag)
 const current=w.closed&&project&&project===q?w.review?.verification?.['tag'+node.tag]||0:0
 const instruction=project===q&&project?(w.closed?'本轮已记录 '+current+' / 20 天':'已追踪，请完成右侧实验准备。'):project?'已接取，前往全站课题追踪。':!present?'本球未检测到该分支，可从仓库调入。':'在选题页直接选择此分支，不用等待抽取。'
 return '<section class="verifyCard"><div><b>✦ '+escapeText(node.name)+'</b><strong>'+days+' / 20 天</strong></div><progress value="'+Math.min(20,days)+'" max="20"></progress><p>'+instruction+'</p><p>'+(t.researchTier!=null?levels[t.researchTier]:'待复核')+' · '+(t.compared?'已做对照':'未做对照')+'</p><button data-lineage="'+key+'">查看发现与论文 ›</button></section>'
 }).join('')
 wide('科研复核 · '+w.name,'<div class="box"><b>初次发现 B–A 级 · 专属复核后 A–S 级</b><p>开展 20 天同步对照，至少 12 天记录到指定分支。成功后按有效天数累计，20 天满额。普通实验不计入。</p>完成后回演化树撰写发现论文，定稿后不能追加复核。</div>'+(cards||'<p>暂无待复核的新物种。</p>'),{[projectCount()>=projectLimit()?'全站课题':'选择复核课题']:()=>proposal(false,0,0,0,true),演化树:()=>evolutionPanel()})
 all('[data-lineage]').forEach(b=>b.onclick=()=>{
 const {node,source,present}=rows.find(r=>r.key===b.dataset.lineage)
 const liveFilter=w.lab.liveTree
 try{
 if(!present)w.lab.liveTree=false
 if(b.dataset.lineage[0]==='a')evolutionPanel(node.id)
 else familyPanel(source[0]==='t'?'t':'p',source)
 }finally{w.lab.liveTree=liveFilter}
 const target=$('[data-verify="'+b.dataset.lineage+'"]')
 target?.scrollIntoView({block:'nearest'})
 })
}
function treeMenu(group){
 return '<div class="gTabs">'+[['a','动物'],['p','植物与藻类'],['t','小型生物']].map(([k,label])=>'<button data-tree="'+k+'" class="'+(group===k?'chosen':'')+'">'+label+'</button>').join('')+'</div><div class="reviewTools">'+reviewButton("")+'<label class="treeScope"><input id="liveTree" type="checkbox" '+(w.lab.liveTree?'checked':'')+'> 只看本球现存物种</label></div>'
}
function bindTreeMenu(){
 all('[data-verify]').forEach(b=>b.onclick=()=>verificationPanel(b.dataset.verify))
 $('#liveTree').onchange=e=>{
 const group=$('[data-tree].chosen').dataset.tree
 w.lab.liveTree=e.target.checked;save('auto')
 if(group==='a')evolutionPanel(+$('[data-node].chosen')?.dataset.node)
 else familyPanel(group,$('[data-family].chosen')?.dataset.family)
 }
 all('[data-tree]').forEach(b=>b.onclick=()=>{dlg.close();b.dataset.tree==='a'?evolutionPanel(-1):familyPanel(b.dataset.tree)})
}
function familyPanel(group,selected){
 recordFamilies()
 const plant=group==='p'
 const rows=allIds().filter(id=>id[0]===group||plant&&id==='algae').map(id=>{
 const k=+id.slice(1),tree=w.succ.trees[id]
 const live=id==='algae'?w.succ.strains||[]:plant?w.plants.filter(a=>plantType(a)===k):w.web.patches.filter(a=>a.k===k)
 const seeds=plant?w.succ.bank.filter(a=>a.k===k).length:0
 const status=id==='algae'?'生物量 '+w.algae.toFixed(1):live.length?live.length+(plant?' 株':' 群'):seeds?'休眠 '+seeds+' 粒':tree?'暂无存活':'未记录'
 return {id,k,tree,live,seeds,status,present:id==='algae'?w.algae>.01:live.length>0}
 }).filter(x=>!w.lab.liveTree||x.present).sort((a,b)=>Number(b.present)-Number(a.present))
 if(!rows.length)return emptyTree(group)
 const current=rows.find(x=>x.id===selected)||rows.find(x=>x.present)||rows.find(x=>x.tree||x.seeds||x.id==='algae'&&w.algae)||rows[0]
 const {id,k,tree,live,seeds,status}=current
 const labels=id==='algae'?algaTraits:plant?traitLabels:smallLabels
 let details='<h3>'+subjectName(id)+' · '+status+'</h3>'
 const newly=(w.succ.novel||[]).filter(b=>b.source===id)
 const candidates=Object.values(w.succ.candidates||{}).filter(x=>x.id===id)
 details+='<div class="box">模拟分化 · 观测 ≥ 24 天，繁衍 ≥ 4 代，选择压力与遗传偏移同向 ≥ 10 个百分点，连续 ≥ 6 天。'+candidates.map(x=>'<p>家系 '+x.root+' · '+escapeText(x.trait)+' '+x.gap+'% · '+x.depth+' 代 · 持续 '+x.stable+' 天</p>').join('')+'</div>'
 const living=id==='algae'?w.succ.strains||[]:id[0]==='p'?w.plants:w.web.patches
 function statusOf(b){
 const live=living.filter(a=>a.novel===b.id)
 if(!live.length)return w.succ.bank.some(a=>a.novel===b.id)?'仅余种子':'未检出现存种群'
 return id==='algae'?'藻量占比 '+(live[0].share*100).toFixed(1)+'%':'现存 '+live.length+(id[0]==='p'?' 株':' 个种群斑块')
 }
 details+=newly.map(b=>'<section class="box"><b>✦ '+escapeText(b.name)+'</b> · '+statusOf(b)+'<p>'+escapeText(evidenceLine(b.evidence))+"<br>"+discoveryProgress(b.evidence)+'</p>'+(b.published||b.imported?'':reviewButton('f'+b.id))+(b.imported?'来自其他球 · 发现论文归原球':b.submission198?'见投稿中心':b.internal197?'已内部归档':b.published?'发现论文已发表':'<input maxlength="20" id="novel'+b.id+'" value="'+escapeText(b.name)+'"><button data-namebranch="'+b.id+'">命名</button><button data-paperbranch="'+b.id+'" '+(w.closed||w.report||w.pending?'disabled':'')+'>撰写发现论文</button>')+'</section>').join('')
 if(id==='algae')details+='<p>每条藻系按实际新增藻量累积世代。占比随水温、光照和养分变化。</p>'+live.map(a=>'<div class="familyTrait">藻系 '+a.id+' · F'+a.gen+'<b>'+(100*a.share).toFixed(1)+'%</b></div>').join('')
 if(plant&&id!=='algae')details+='<p>种子库 '+seeds+' 粒 · 同种交叉授粉会记录双亲。</p>'
 if(tree){
 const last=tree.history.at(-1)
 details+='<p>最近记录于第 '+(last.day+1)+' 天 · 当时最高 F'+last.gen+' 代</p><div class="box">性状均值　首次 → 最近'+labels.map((label,i)=>'<div class="familyTrait">'+label+'<b>'+tree.first.mean[i].toFixed(2)+' → '+last.mean[i].toFixed(2)+'</b></div>').join('')+'</div>'
 details+='<label>近 60 次记录 <select id="trendGene">'+labels.map((x,i)=>'<option value="'+i+'">'+x+'</option>').join('')+'</select></label><div id="genePlot"></div>'
 const parents=new Map(tree.links.map(x=>[x.id,x]))
 const nodes=new Map(),drawn=new Set()
 for(const child of tree.links){
 if(!nodes.has(child.parent))nodes.set(child.parent,[])
 nodes.get(child.parent).push(child)
 }
 const alive=new Set(live.map(x=>x.id))
 function twig(key,depth=0){
 if(drawn.has(key))return ""
 drawn.add(key)
 const entry=parents.get(key),children=nodes.get(key)
 const label='<b>#'+Number(key)+'</b> '+(entry?'F'+Number(entry.gen)+' · '+escapeText(entry.origin||'')+(entry.donor!=null?' × #'+Number(entry.donor):''):'亲代')+(alive.has(key)?' ●':'')
 if(!children||depth>=10)return '<li>'+label+'</li>'
 return '<li><details '+(depth<3?'open':'')+'><summary>'+label+'</summary><ul>'+children.map(x=>twig(x.id,depth+1)).join('')+'</ul></details></li>'
 }
 const roots=[...nodes.keys()].filter(key=>!parents.has(key))
 if(id!=='algae')details+='<b>亲缘树</b><p class="muted">● 现存 · 最近 60 条亲子记录 · 点击亲代展开</p>'+(roots.length?'<ul class="twigs">'+roots.map(key=>twig(key)).join('')+'</ul>':'<p>等待首批后代。</p>')
 }else details+='<p>'+(id==='algae'?'引入水藻后，次日开始记录藻系。':'尚无性状记录。')+'</p>'
 if(!plant){
 const branches=w.succ.branches.filter(a=>a.k===k)
 details+='<h3>生态型分支 · '+branches.length+'</h3>'+branches.map(a=>'<div class="box">└ '+escapeText(a.name)+' · 祖系 #'+a.family+' · F'+a.gen+'<br>'+escapeText(a.why)+' · '+escapeText(a.trait)+'偏移 '+a.gap+'% · 现存 '+live.filter(p=>p.lineage===a.id).length+' 群</div>').join('')
 }
 wide('演化树 · '+bioMetrics().rich+' 个现存物种',treeMenu(group)+'<div class="evoLayout"><ul class="lineages">'+rows.map(x=>'<li><button data-family="'+x.id+'" class="'+(x===current?'chosen':'')+'"><strong>'+((w.succ.novel||[]).some(b=>b.source===x.id&&!b.published)?'✦ ':'')+subjectName(x.id)+'</strong><span>'+x.status+'</span></button></li>').join('')+'</ul><div class="evoDetail">'+details+'</div></div>')
 dlg.classList.add('evolution');bindTreeMenu()
 all('[data-namebranch],[data-paperbranch]').forEach(btn=>btn.onclick=()=>{
 const b=newly.find(x=>x.id===Number(btn.dataset.namebranch||btn.dataset.paperbranch))
 const name=$('#novel'+b.id).value.trim()
 if(!name||w.succ.novel.some(x=>x!==b&&x.name===name)||w.evo.nodes.some(x=>x.name===name)||allIds().some(key=>subjectName(key)===name))return $('#novel'+b.id).setCustomValidity('请填写不重复的名称')||$('#novel'+b.id).reportValidity()
 if(w.report||w.pending)return toast('请先完成当前论文结算')
 b.name=name;b.named=true
 if(btn.dataset.paperbranch&&discovery(b)){save('auto');dlg.close();hud();return research()}
 save('auto');dlg.close();familyPanel(group,id)
 })
 all('[data-family]').forEach(b=>b.onclick=()=>{dlg.close();familyPanel(group,b.dataset.family)})
 if(tree){
 const pick=$('#trendGene')
 pick.onchange=()=>$('#genePlot').innerHTML=plotChart(tree.history.map(p=>({day:p.day+1,v:p.mean[+pick.value]})),[],'v')
 pick.onchange()
 }
}
