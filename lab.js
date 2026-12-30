function escapeText(value){
 return String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
}
function wide(title,html,actions={}){
 modal(title,html,actions)
 dlg.classList.add('wide')
}
function odds(g){
 return '<div class="odds">'+rarities.map((v,i)=>'<span class="tier'+i+'">'+v+' '+rates[g][i]+'%</span>').join('')+'</div>'
}
function career(){
 let r=rank(),next=thresholds[r+1]
 return '<div class="career"><div><strong>'+ranks[r]+'</strong>　声望 '+w.lab.rep+(next?' / '+next+' · 下一级 '+ranks[r+1]:' · 最高职称')+'</div><b>✦ '+w.lab.points+' 科研点</b></div>'
}
function research(){
 $('#more').hidden=true
 if(w.pending)return showCards()
 if(w.report)return manuscript()
 let rows=grades.map((g,i)=>'<tr><th>'+g+' · '+[0,60,75,88][i]+' 分起</th><td>+'+(awards[i].points+(has('lab')?2:0))+'</td>'+rates[i].map(v=>'<td>'+odds198(v)+'</td>').join('')+'</tr>').join('')
 wide('研究室 · '+w.papers.length+' 篇论文',career()+focusPanel()+
 '<p>本球当前规则 · '+lifeSummary(lifeCredit())+'。下表为基础奖励，按模式折算。仅可抽卡的论文提升方向专精。完成封闭实验，命名后选择一本期刊投稿。录用期刊决定声望，评级影响录用概率和奖励。每张卡独立抽取品质，三张奖励内容各不相同，只能保留一张。职称决定可研究的技术，科研点用于解锁。</p>'+
 '<div class="box"><b>论文评级与每张奖励的概率</b><table><tr><th>等级</th><th>科研点</th><th>普通</th><th>稀有</th><th>史诗</th><th>传说</th></tr>'+rows+'</table></div>'+
 '<p>课题难度 40 分，研究证据、完成情况、真实度各 20 分。四档课题难度分别计 4、16、29、40 分。创新另加最多 30 分，总分可超过 100，S 级仍需 88 分。真实度结合适生状况、场景吻合和生产者、消费者、分解者的持续共存。完成情况的 55% 取决于自维持表现。每四分之一天对比初始氧气、土水、溶氧、植被量、物种数与碎屑，结合健康度和辅助负荷计算。总分再减去平均辅助负荷 × 22 分，四舍五入。基础仪器每日采样一次。到球站的运营与设备安装记录仪、精密反馈控制器或高频监测站，增加观测覆盖并减少调节偏差。</p>'+
 '<div class="box">经费上限 '+cap()+'　·　每天 +'+income()+'　·　论文额外补贴 +'+w.lab.perks.grant+'<br>蒸散损失 −'+Math.round(adaptation('roots')*100)+'%　水气换氧 +'+Math.round(adaptation('reef')*100)+'%　额外寒耗 −'+Math.round(adaptation('fur')*100)+'%<br>生态奖励按指数 ÷（100 + 指数）生效，可叠加。<br>新世界继承论文、职称、科技和永久奖励。</div>',
 {投稿中心:mail198,期刊指南:journalGuide197,论文集:archive,科技树:tree})
}
function manuscript(){
 let r=w.report
 if(!r.draft)r.draft=autoName(r)
 const special=r.discovery!=null
 r.field??=r.mode===1?1:0
 let grade=grades[r.grade],a=studyAward(r)
 let scores=r.reviewNote?r.parts.map((n,i)=>'<div><span>'+(r.scoreLabels||['研究证据','完成情况','课题难度','真实度','创新贡献'])[i]+'</span><strong>'+n+' / '+(r.limits||[25,20,25,25,12])[i]+'</strong></div>').join(''):r.parts?r.parts.map((n,i)=>'<div><span>'+(i===4?'真实度':(r.project?['存活记录','群落丰富度','变量达标','开题难度']:r.long?(r.mode===7?[...longLabels.slice(0,2),'世代进展','长期稳定']:longLabels):r.foodWeb?['物种丰富度','生态联系','均匀度','长期稳定']:r.design?designLabels:special?['祖群差异','繁衍世代','分支个体','观察时长']:['种群稳定','物种多样','环境状态','实验难度'])[i])+'</span><strong>'+n+' / '+(r.real?[26,19,15,15,25]:[35,25,20,20])[i]+'</strong></div>').join(''):'旧版成果按 B 级结算'
 wide('论文定稿 · '+(playStyles[r.lifeMode]?playStyles[r.lifeMode]+'模式 · ':'')+(special?'新物种发现':r.project?levels[r.project.tier]:modes[r.mode]),
 guide209.report(r)+certificateMarks(r)+'<div class="review"><div class="medal">'+grade+'<small>'+(r.score==null?'旧版':r.score+' 分')+'</small></div><div class="parts">'+scores+'</div></div>'+(r.reviewNote?'<p class="box">'+escapeText(r.reviewNote)+(r.scoreLabels?' · 75 分起为 A，88 分起为 S。':r.limits?' · 创新额外计分，S 级需 88 分。':' · 旧版评分。')+(r.project?'证据看采样密度、配套种群和对照记录，完成情况看两组偏差、种群维持和生态健康。':'')+'</p>':'')+'<p>'+escapeText(realismText(r)+designText(r))+'</p>'+
 '<label for="titleField">论文题目 · 最多 48 字</label><div class="nameRow"><input id="titleField" maxlength="48" placeholder="留空自动命名"><button id="rename">自动生成</button></div>'+
 '<div class="fieldPick">专精方向　<select id="field" '+(special?'disabled':'')+'>'+fields.map((n,i)=>'<option value="'+i+'">'+n+'</option>').join('')+'</select><span id="fieldInfo"></span></div>'+
 '<div class="box">'+(special?'发现记录 · '+escapeText(r.species)+'<br>'+escapeText(evidenceLine(r.evidence)):results(r)+(r.climate?'<div class="muted">'+escapeText(r.home)+' · '+r.climate.lo+' 至 '+r.climate.hi+' °C · 最低溶氧 '+r.climate.oxygen+'% · 新分支 '+r.climate.branches+' 个</div>':'' ))+'</div>'+(r.credit?.reward===0?'<p>当前规则仅支持内部归档，不参与期刊投稿。</p>':'<p>录用后获得 '+a.points+' 科研点、'+a.grant+' 经费（存入储备金）。声望由所选期刊决定。</p>'+(r.credit?.cards===false?'<p>本次不抽卡，不累计方向专精。</p>':'<p>录用后 · 每张奖励的品质概率</p>'+odds(r.grade))),
 r.credit?.reward===0?{内部归档:()=>internal197(r)}:{选择期刊:()=>journalPanel197(r)})
 let field=$('#field')
 field.value=r.field
 field.onchange=()=>{
 r.field=Number(field.value)
 $('#fieldInfo').textContent=r.credit?.cards===false?'仅记录投稿方向':'第 '+(w.lab.focus.count[r.field]+1)+' 篇 · 提高相关卡片权重'
 }
 field.onchange()
 let input=$('#titleField')
 input.value=r.draft
 input.oninput=()=>{r.draft=input.value}
 input.onchange=()=>save('auto')
 $('#rename').onclick=()=>{r.variant=((r.variant||0)+1)%titles(r).length;input.value=r.draft=autoName(r,r.variant);save('auto')}
 $('#actions button').classList.add('go')
}
function showCards(job=null){
 let {cards,index}=job||w.pending,p=w.papers[index]
 const marks=['M7 25V8L16 4L25 8V25L16 28Z M16 5V27','M5 17L12 24L27 7 M6 10L13 4L21 6','M16 2L20 12L30 16L20 20L16 30L12 20L2 16L12 12Z','M4 9L11 15L16 5L21 15L28 9L25 25H7Z M9 28H23']
 wide('论文已发表 · 三选一',
 '<div class="citation"><b>'+escapeText(p.journal||'往期成果')+' · '+grades[p.grade]+' 级 · '+(fields[p.field]||'综合研究')+'　《'+escapeText(p.name)+'》</b><br>声望 +'+p.rep+'　科研点 +'+p.points+'　经费 +'+p.grant+(p.overflow?'（转入备用金 '+p.overflow+'）':'')+(w.lab.honor?'<br>'+escapeText(w.lab.honor):'')+'</div>'+
 '<div class="draft">'+cards.map((c,i)=>{
 let [title,desc]=cardText(c)
 return '<button class="reward tier'+c.tier+'" data-choice="'+i+'"><span>'+rarities[c.tier]+' · '+(tech[c.id]?'科技蓝图':c.id==='space'?'本球扩建':c.id==='cash'?'可转经费':'长期收益')+'</span><i>'+svg('<path d="'+marks[c.tier]+'"/>',38)+'</i><strong>'+title+'</strong><div>'+desc+'</div><b>选取此项</b></button>'
 }).join('')+'</div><p class="muted">选取后立即生效，另两张作废。暂时返回可稍后继续选择。</p>')
 all('[data-choice]').forEach(b=>b.onclick=()=>{
 let i=Number(b.dataset.choice),title=cardText(cards[i])[0]
 if(cards[i].id==='size')return expansionMenu(0,'使用论文蓝图',finish)
 if(cards[i].id==='space')return expansionMenu(Math.min(10-w.growth,cards[i].tier+1),'使用本次论文奖励',finish)
 finish()
 function finish(style){
 if(!claim(i,style,job))return
 syncProjects();if(style)refreshExpansion()
 dlg.close();plants();hud();save('auto');toast('已获得「'+title+'」 · '+ranks[rank()]);showHonor()
 }
 })
}
function tree(){
 $('#more').hidden=true
 let branches=[['植被与气候','mulch','photo','insulate'],['土壤与空间','compost','mineral','size'],['湖泊与物种','aerate','duck','deer'],['实验与资助','challenge','fund','lab']]
 let nodes=branches.map(([title,...ids])=>'<section><b>'+title+'</b>'+ids.map(id=>{
 let [name,price,level,pre,effect]=tech[id],reason=techReason(id)
 return '<button data-tech="'+id+'" class="node '+(has(id)?'done':'')+'" '+(reason?'disabled':'')+'><strong>'+name+'</strong><span>'+effect+'</span><small>'+(pre?'前置 · '+tech[pre][0]+'<br>':'')+ranks[level]+' · '+price+' 点</small><b>'+(reason||'研究 →')+'</b></button>'
 }).join('')+'</section>').join('')
 wide('科技树 · '+w.lab.known.length+' / '+Object.keys(tech).length,career()+
 '<p>开放期间点击可用的技术，直接消耗科研点。论文蓝图能跳过前置和职称要求。</p><div class="branches">'+nodes+'</div>',{研究室:research,论文集:archive})
 all('[data-tech]').forEach(b=>b.onclick=()=>{
 let y=$('#content').scrollTop
 if(b.dataset.tech==='size')return expansionMenu(0,'科研点 '+tech.size[1],style=>{
 if(!buy('size',style))return
 refreshExpansion();hud();save('auto');toast('生态球扩建完成')
 })
 if(!buy(b.dataset.tech))return
 dlg.close();plants();hud();save('auto');tree();$('#content').scrollTop=y
 })
}
function cycles(){
 let e=w.env,d=e.days.at(-1)||e.total||{},v=x=>Number(x||0).toFixed(1)
 let delta=ledger().map((n,i)=>Math.abs(n-e.initial[i]))
 const tile=(title,values,desc)=>'<section class="box"><strong>'+title+'</strong><div class="samples">'+values.map(([n,x])=>'<div><span>'+n+'</span><b>'+x+'</b></div>').join('')+'</div><div class="muted">'+desc+'</div></section>'
 let chart=''
 if(e.days.length>1){
 let paths=['oxygen','temp','moist','humidity'].map((key,j)=>{
 let pts=e.days.map((a,i)=>[i*620/(e.days.length-1),100-clamp(a[key],0,100)].join(',')).join(' ')
 return '<polyline points="'+pts+'" stroke="'+['#178576','#d4883d','#6576ca','#5cb6d6'][j]+'" fill="none" stroke-width="2.5"/>'
 }).join('')
 chart='<div class="box"><b>最近 '+e.days.length+' 天 · 每日末快照</b><svg viewBox="0 0 620 100" width="100%" height="66" preserveAspectRatio="none">'+paths+'</svg><div class="muted"><span style="color:#178576">氧气 %</span>　<span style="color:#bc6418">气温 °C</span>　<span style="color:#6576ca">土壤水</span>　<span style="color:#2396be">湿度 %</span>　纵轴 0–100，负温贴底</div></div>'
 }
 const recent=e.days.filter(x=>x.ventTime!=null&&x.time>.99).slice(-3)
 const signed=n=>(n>=0?'+':'')+v(n)
 const report=recent.length?'<div class="box"><b>近 '+recent.length+' 日供氧观察 · '+(recent.some(x=>x.ventTime>0)?'有换气设备参与':'全程未开外部换气')+'</b><p>最低空气氧 '+v(Math.min(...recent.map(x=>x.minO2)))+'%　日均生物净产氧 '+signed(recent.reduce((n,x)=>n+x.photo-x.breath,0)/recent.length)+'　外部补氧合计 '+v(recent.reduce((n,x)=>n+(x.vent||0),0))+'</p>先关外部换气，连续观察 3 天。若最低氧气保持在 17% 以上，生物产氧与消耗接近平衡，再尝试封闭。</div>':''
 wide('物质循环 · 第 '+(Math.floor(w.day)+1)+' 天',
 '<div class="career"><b>'+(w.ctrl.seasons?seasons[season()].name+'季':'四季关')+'　'+v(e.temp)+' °C　湿度 '+v(humidity())+'%</b><span>光照 '+Math.round(e.sun*100)+'%　'+weatherText()+'</span></div>'+
 (hasLake()?tile('湖底与藻华 · '+lakeState(),[['水中养分',v(e.lakeN)],['底泥有机物',v(e.silt)],['径流养分',v(d.runoffN)],['底泥耗氧',v(d.benthic)],['最低溶氧',d.lowWater==null?'暂无':v(d.lowWater)+'%'],['水藻',v(w.algae)]],'径流输入养分，温暖、光照充足时藻类可能暴发。藻体死亡沉入湖底，分解会消耗溶氧。最低溶氧取上一完整日或今日已有记录。'):'')+report+'<p>储量为当前值，流量取'+(e.days.length?'上一完整日':'今天至今')+'。除标注单位外，均为游戏相对量。</p><div class="loops">'+
 tile('碳氧交换',[['氧气',v(oxygen())+'%'],['CO₂ 储量',v(e.co2)],['光合固碳',v(d.photo)],['呼吸释碳',v(d.breath)],['其中分解',v(d.decay)],['外部补氧',v(d.vent||0)],['生物净产氧',signed((d.photo||0)-(d.breath||0))],['水体净释氧',signed(d.lakeToAir||0)]],'生物净产氧为光合减去全部呼吸。水体净释氧为负表示氧气进入水中。')+
 tile('湖泊与空气',[['湖水',v(e.lake)],['溶氧饱和度',v(wetOxygen())+'%'],['水藻',v(w.algae)],['蒸发',v(d.evap)]],'藻类制氧，鱼群耗氧，水面与空气交换氧。')+
 tile('水循环',[['土壤水',v(e.ground)],['水汽 / 云水',v(e.vapor)+' / '+v(e.cloud)],['积雪',v(e.snow)],['降水 / 回流',v(d.rain)+' / '+v(d.runoff)]],'蒸散形成云，降水渗入土壤，径流返回湖泊。')+
 tile('养分循环',[['有机残体',v(w.waste)],['土壤有机质',v(e.humus||0)],['铵态养分',v(e.ammonium)],['可用养分',v(w.soil)],['分解 / 转化',v(d.decay)+' / '+v(d.nitro)]],'有机物分解后形成铵态养分，再转化供植物吸收。')+'</div>'+chart+
 '<div class="box">'+(w.closed?'外部换气可用功率 '+v(ventPower()*100)+'% · 封闭以来累计输入氧、排出等量碳 '+v((e.exhaust||0)-(e.ventStart||0))+'<br>计入外部交换后的守恒检查　'+(Math.max(...delta)<1e-6?'✓ 已平衡':'存在偏差')+'<br>'+['碳','养分','水','氧交换'].map((n,i)=>n+' '+delta[i].toFixed(5)).join('　'):'开放中 · 外部投放可改变总量，封闭时开始守恒检查。')+'</div>')
}
function weatherText(){
 if(eventType())return eventType()
 let e=w.env
 return w.rain>w.day?'人工降雨':e.rainfall?(e.temp<0?'降雪':'自然降雨'):e.cloud>7?'多云':'晴朗'
}

function journalGuide197(){
 wide('期刊指南','<p>期刊真实存在。下表是首投时的游戏基础声望和示例录用率，非真实排名或期刊公布的统计。区间两端分别按逐条答复、补充分析估算，声望按模式折算。</p><div class="box" style="overflow:auto"><table><tr><th>期刊</th><th>首轮</th><th>声望</th><th>C 50</th><th>B 65</th><th>A 80</th><th>S 90</th></tr>'+journals197.map(([name,scope,value,chances,url],i)=>'<tr><td><a href="'+url+'" target="_blank" rel="noopener">'+name+' ↗</a><br>'+scope+'</td><td>'+reviewDays198[i]+' 天</td><td>'+value+'</td>'+chances.map(v=>'<td>'+odds198(v)+'</td>').join('')+'</tr>').join('')+'</table></div><p>同一篇稿件一次只投一本。编辑初审后进入外审，可能录用、退稿或要求修回。修回后原刊复审，正式退稿后只能改投其他期刊。改投每过一个游戏日损失 3 个百分点时效，最低 35%。声望按时效折算，录用系数按时效与 100% 的平均值折算。只在换刊时重算。小修需 3 或 8 储备金，大修需 6 或 14。仅内部归档不发放奖励。</p>',{研究室:research})
}
function internal197(r){
 modal('确认内部归档？','<p>本稿将保留题目和评分，结束本轮研究，不能再投稿或追加复核。不会增加发表篇数、声望或其他奖励。</p>',{确认归档:()=>{
  if(w.report!==r||!publish(r.draft))return
  hud();const ok=save('auto');archive();toast(ok?'已保存至论文集的内部记录':'自动保存失败，请手动保存')
 },继续编辑:manuscript})
}
function journalPanel197(r,job=null){
 if(!job&&r!==w.report)return
 const rejected=r.rejected197||[]
 const offers=journals197.map((_,i)=>offer197(r,i,job))
 wide('选择期刊 · '+grades[r.grade]+' 级 · '+(r.score==null?'旧稿':r.score+' 分'),
 '<b>《'+escapeText(r.draft||autoName(r))+'》</b><p class="box">成果时效 '+freshness199(job)+'% · 首投后每过一天降低 3 个百分点，最低 35%。只影响改投时的声望和录用率，同刊修回保留送审条件。</p><p>投稿后可继续实验。下列数值已含时效，区间上限按补充分析估算。</p>'+
 offers.map((o,i)=>'<div class="journal197"><div><b>'+o.name+'</b><small>'+o.scope+' · 首轮 '+o.days+' 天</small></div><strong>'+(o.eligible?odds198(o.chance)+' · 声望 +'+o.rep:o.reason)+'</strong><button data-send197="'+i+'" '+(!o.eligible||rejected.includes(i)?'disabled':'class="go"')+'>'+(rejected.includes(i)?'已退稿':o.eligible?'投稿':'不符')+'</button></div>').join(''),
 job?{投稿中心:mail198}:{返回定稿:manuscript,内部归档:()=>internal197(r)})
 all('[data-send197]').forEach(b=>b.onclick=()=>{
  const i=Number(b.dataset.send197)
  if(!submit197(r,i,r.draft,job))return
  dlg.close();hud();toast(save('auto')?'已送初审 · 进度见投稿中心':'自动保存失败，请手动保存')
 })
}
function mail198(){
 const jobs=inbox198()
 wide('投稿中心 · 全站 '+jobs.length+' 篇','<p>每经过一个游戏日，所有稿件同步推进一天。暂停和打开面板时计时停止。小修、大修等待你决定如何回应，期间不可另投。录用自动结算，奖励卡可在开放球领取。</p>'+
 (jobs.length?jobs.map((j,n)=>{
 const r=j.r,o=locked199(j),button=(k,t)=>'<button data-job="'+n+'" data-act="'+k+'">'+t+'</button>'
 const award='<b>声望 +'+o.rep+' · 科研点 +'+j.award.points+' · 储备金 +'+j.award.grant+'</b>'
 const reviseButton=extra=>{
  const plan=revision199(j,extra)
  return '<button data-job="'+n+'" data-act="'+(extra?'extra':'quick')+'" '+(plan.cost>w.lab.reserve?'disabled':'')+'>'+(extra?'补充分析':plan.slow?'自行整理':'逐条答复')+' · '+plan.days+' 天 · '+plan.pass+'% · '+(plan.cost?'◆ '+plan.cost:'免费')+'</button>'
 }
 const action=busy198(j)?'距本阶段结束 '+(Math.ceil((j.due-time198())/4)/10)+' 天'+(j.state==='复审'?' · 通过率 '+j.pass+'%':''):j.state==='退稿'?button('send','改投其他期刊')+button('finish','内部归档'):j.state==='录用'?award+'<br>'+(r.credit?.cards===false?button('finish','完成归档'):canEditBall(w)?button('cards','领取三选一'):'请切换到开放球领取'):'<p>可用储备金 ◆ '+w.lab.reserve+' · '+(!j.offer199?'旧稿本轮免收费用':revision199(j,false).slow?'余额不足，可多用 3 天自行整理':'提交修回时扣费，退稿不退费')+'</p>'+reviseButton(false)+reviseButton(true)
 return '<section class="box mail198"><strong>'+escapeText(j.state)+'　《'+escapeText(r.draft)+'》</strong><p>'+o.name+' · '+grades[r.grade]+' 级 · '+escapeText(r.home||'本站')+' · '+(j.state==='退稿'?'改投时效 '+freshness199(j)+'%':j.offer199?'送审时效 '+o.fresh+'% · 声望 +'+o.rep:'旧版送审条件')+'</p><p>'+escapeText(j.history.at(-1))+'</p><details><summary>审稿记录</summary>'+j.history.map(escapeText).join('<br>')+'</details><div>'+action+'</div></section>'
 }).join(''):'<div class="box">暂无在审稿件。完成实验后，在论文定稿页选择期刊。</div>'),{期刊指南:journalGuide197,论文集:archive})
 all('[data-job]').forEach(b=>b.onclick=()=>{
  const j=jobs[+b.dataset.job],a=b.dataset.act
  if(!inbox198().includes(j))return
  if(a==='send')return journalPanel197(j.r,j)
  if(a==='cards'){
   if(!canEditBall(w))return
   j.cards??=drawCards(j.r.grade,R,j.r.field)
   save('auto');return showCards(j)
  }
  function finish(){close198(j);hud();save('auto');mail198()}
  if(a==='finish')return j.state==='退稿'?modal('结束投稿？','内部归档后无法再改投，不发奖励。',{确认归档:finish,投稿中心:mail198}):finish()
  if(revise198(j,a==='extra')){hud();save('auto');mail198()}
 })
}
