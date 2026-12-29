function traitBars(names,values){
 return '<div class="genes09">'+values.map((v,i)=>'<label>'+names[i]+'<meter min=".5" max="1.5" value="'+v+'"></meter>'+Math.round(v*100)+'%</label>').join('')+'</div>'
}
function plantCard(p){
 const a=micro(p),genes=botany(p)
 wide(plantName(p)+' · #'+p.id,'<div class="career"><strong>第 '+p.gen+' 代 · '+p.origin+'</strong><span>生物量 '+p.b.toFixed(2)+' · 已观测 '+Math.floor(p.age09)+' 天</span></div>'+
 '<p>亲本 '+(p.parent?'#'+p.parent+(p.donor?' × #'+p.donor:''):'初始种源')+'　根系竞争 '+Math.round(100*(p.rootLoad||0))+'%　遮阴 '+Math.round(100*a.shadow)+'%　环境压力 '+Math.round(100*(p.risk||0))+'%</p>'+
 traitBars(traitLabels,genes)+'<p>100% 为性状基准。叶面积影响光能获取与遮阴，根系影响邻株竞争，耐寒和耐旱改变适生范围。花色在野花和三叶草上可见。</p>'+
 '<div class="box">'+(isAquatic(p)?waterLabel():'当地 '+a.temp.toFixed(1)+' °C · 土水 '+Math.round(a.soil)+' · 有效日照 '+a.light.toFixed(1)+' h')+'</div>',{...observationActions205(p),种子库:()=>successionPanel(1),演替记录:()=>successionPanel()})
}
function curve09(records){
 if(records.length<2)return '<div class="box">运行满两天后显示群落曲线。</div>'
 const max=Math.max(1,...records.map(d=>d.plant))
 let svg='<svg class="chart09" viewBox="0 0 690 160">' 
 for(let i=0;i<4;i++)svg+='<path d="M18 '+(12+i*40)+'h650" stroke="#cfddce" stroke-dasharray="3 5"/>'
 for(const [key,color,scale] of [['plant','#146755',max],['cover','#b27320',100],['soil','#3b83b9',100]]){
 svg+='<polyline fill="none" stroke="'+color+'" stroke-width="3" stroke-linejoin="round" points="'+records.map((r,i)=>(18+i*650/(records.length-1)).toFixed(1)+','+Math.max(5,132-r[key]*120/scale).toFixed(1)).join(' ')+'"/>'
 }
 return svg+'<g fill="#466358" font-size="12"><text x="16" y="153">第 '+records[0].day+' 天</text><text x="665" y="153" text-anchor="end">第 '+records.at(-1).day+' 天</text></g></svg><div class="keys09">● 植被与藻量 0–'+Math.ceil(max)+'　<span style="color:#b27320">● 树冠覆盖 %</span>　<span style="color:#3b83b9">● 土水 0–100</span></div>'
}
function successionPanel(tab=0){
 const g=w.succ,c=community(),locked=w.closed||w.report||w.pending,disable=locked?'disabled':''
 const study=w.closed&&w.mode>=5?w.review.long:null
 const top='<div class="gardenHead">'+[['植被阶段',habitats09[g.phase]],['树冠覆盖',c.cover+'%'],['种子库',g.bank.length],['累计萌发',g.sprouts],['本球经费','◆ '+w.funds]].map(([n,v])=>'<div>'+n+'<b>'+v+'</b></div>').join('')+'</div>'
 let html=''
 if(tab===0){
 html=curve09(g.diary)+'<p>阶段由地被、灌木生物量及树冠覆盖连续两天判定。灌丛或森林需要对应种源。干旱、啃食和竞争可导致群落退回早期阶段。</p>'+
 '<h3>最近记录</h3><div class="box">'+(g.log.slice(0,8).map(escapeText).join('<br>')||'尚无演替记录。先去环境台注水调温，再从种子库混播。')+'</div>'
 }
 if(tab===1){
 const list=palettePlants.map(([k,n])=>{
 const group=w.plants.filter(p=>plantType(p)===k),seeds=g.bank.filter(a=>a.k===k)
 if(!group.length&&!seeds.length)return ''
 const p=group.sort((a,b)=>(b.gen||1)-(a.gen||1))[0]
 return '<tr><td>'+n+'</td><td>'+seeds.length+'</td><td>'+group.length+'</td><td>'+(p?'<button data-plant="'+p.id+'">第 '+(p.gen||1)+' 代 ›</button>':'—')+'</td></tr>'
 }).join('')
 html='<p>每份 ◆ 12，每种 9 粒。种子可休眠 24 天，未萌发的种子归入枯落物。封闭时只使用球内种源。</p><div class="ggrid mixes09">'+seedMix.map(([name,kinds],i)=>'<button class="gcard" data-mix="'+i+'" '+(locked||w.funds<12||g.bank.length>200?'disabled':'')+'><b>'+name+'　◆ 12</b><span>'+kinds.map(k=>tolerances[7+k][0]).join('、')+'</span></button>').join('')+'</div>'+
 '<div class="box">累计传播　风播 '+g.route[0]+'　水播 '+g.route[1]+'　动物携带 '+g.route[2]+'<br>累计死亡 '+g.deaths+' 株 · 点击代数查看遗传性状</div>'+
 (list?'<table><tr><th>植物</th><th>库存</th><th>存活</th><th>最深世代</th></tr>'+list+'</table>':'')
 }
 if(tab===2){
 html='<p>野蜂、瓢虫和食蚜蝇经历卵、幼虫、蛹、成虫。蚱蜢经历卵、若虫、成虫，蚜虫按若蚜和成蚜模拟。温度与食物影响发育，卵和蛹不取食。点击种群查看性状。</p>'+
 '<div class="box">累计繁殖 '+g.offspring+' 次 · 阶段转换 '+(g.transitions||0)+' 次 · 已发现 '+g.branches.length+' 个生态型</div>'+
 (w.web.patches.length?'<table><tr><th>种群</th><th>阶段</th><th>世代</th><th>状态</th></tr>'+w.web.patches.map(a=>{
 smallGenes(a)
 const b=g.branches.find(b=>b.id===a.lineage)
 return '<tr><td><button data-patch="'+a.id+'">'+escapeText(b?.name||webName(a.k))+' #'+a.id+'</button></td><td>'+lifeStage(a)+'</td><td>F'+a.generation+'</td><td>'+a.reason+'</td></tr>'
 }).join('')+'</table>':'<p>可在食物网中引入小型生物。</p>')+
 '<h3>生态型档案</h3><p>追踪多代环境压力、遗传偏移及与同种种群的持续差异。生态型表示可观测的种内分化。</p>'+
 g.branches.map(b=>'<div class="box">第 '+b.day+' 天 · '+webName(b.k)+' F'+b.gen+' · '+b.why+' · '+b.trait+'偏移 '+b.gap+' 个百分点<div class="nameRow"><input maxlength="20" id="ecoName'+b.id+'" value="'+escapeText(b.name)+'"><button data-rename="'+b.id+'">命名</button></div></div>').join('')
 }
 if(tab===3){
 const t=g.trial
 html='<p>基线取最近 5 个完整游戏日的平均值。比较植被和藻量、丰富度、氧气、土壤水分、动物生物量。扰动结束后，相似度连续 3 天达到 90% 记为恢复。</p>'+
 (t?'<div class="box">'+t.style+' · '+(shock()?'扰动中':'恢复观察')+'　当前相似度 '+Math.round(t.value*100)+'%　最低 '+Math.round(t.min*100)+'%　连续达标 '+t.steady+' / 3 天</div>':'<p>基线记录 '+Math.min(5,g.diary.length)+' / 5 天。单次扰动持续 3 天，随后最多追踪 35 天。</p>')+
 '<div class="gTabs">'+['热浪','寒潮'].map(n=>'<button data-shock="'+n+'" '+(locked||t||g.diary.length<5?'disabled':'')+'>开始'+n+'测试</button>').join('')+'</div>'+
 '<h3>恢复记录</h3>'+g.results.map(r=>'<div class="box">'+r.style+' · 最低相似度 '+Math.round(r.min*100)+'% · '+(r.success?r.days+' 天后恢复':'期内未恢复')+'</div>').join('')
 }
 if(tab===4){
 html='<div class="clRow">预定扰动 <select id="shockPlan" '+disable+'><option>热浪</option><option>寒潮</option></select>　封闭后锁定，四季关闭时仍执行。</div>'+
 (study?'<div class="box">'+modes[w.mode]+' · 已观测 '+w.streak.toFixed(1)+' 天 · 新增 '+study.advance+' 代 · 萌发 '+(g.sprouts-study.sprouts)+' 株</div>':'')+
 ['30 天 · 第 8 天启动一次扰动，跟踪幼苗定殖和群落恢复。','100 天 · 第 8、55 天启动扰动，记录两次恢复结果。','同一谱系在项目期内新增 4 代即完成，最长 100 天。建议使用食物充足的水蚤或蚜虫。'].map((text,i)=>'<div class="box"><b>'+modes[i+5]+'</b><p>'+text+'</p><button data-project="'+(i+5)+'" '+(locked||g.trial||w.study.active?'disabled':'')+'>选择此项目</button></div>').join('')+
 '<p>选择后在主界面点击封闭。研究证据看群落延续、更新繁殖、恢复力或世代进展及长期稳定性。若种子库与生产者耗尽，项目会中断。发表额外获得 6 声望、2 科研点、20 经费，百日项目加倍。</p>'
 }
 wide('演替站 · '+sceneName(),top+'<div class="gTabs">'+['演替','种子库','小型生物','恢复力','长期项目'].map((n,i)=>'<button data-succ="'+i+'" class="'+(tab===i?'chosen':'')+'">'+n+'</button>').join('')+'</div>'+html,{环境台:climateConsole,食物网:()=>foodPanel()})
 const refresh=()=>{hud();save('auto');successionPanel(tab)}
 all('[data-succ]').forEach(b=>b.onclick=()=>successionPanel(+b.dataset.succ))
 all('[data-mix]').forEach(b=>b.onclick=()=>{if(sowMix(+b.dataset.mix))refresh()})
 all('[data-shock]').forEach(b=>b.onclick=()=>{if(startShock(b.dataset.shock))refresh()})
 all('[data-plant]').forEach(b=>b.onclick=()=>plantCard(w.plants.find(p=>p.id===+b.dataset.plant)))
 all('[data-patch]').forEach(b=>b.onclick=()=>inspectPatch(w.web.patches.find(a=>a.id===+b.dataset.patch)))
 all('[data-rename]').forEach(b=>b.onclick=()=>{
 const node=g.branches.find(n=>n.id===+b.dataset.rename)
 node.name=$('#ecoName'+node.id).value.trim().slice(0,20)||node.name;refresh()
 })
 if(tab===4){
 $('#shockPlan').value=g.stress
 $('#shockPlan').onchange=e=>{g.stress=e.target.value;save('auto')}
 all('[data-project]').forEach(b=>b.onclick=()=>{w.mode=+b.dataset.project;dlg.close();hud();save('auto');toast('已选择'+modes[w.mode]+' · 点击封闭开始')})
 }
}
