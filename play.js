const $=q=>document.querySelector(q),all=q=>document.querySelectorAll(q)
function svg(content,size=22){return '<svg viewBox="0 0 32 32" width="'+size+'" height="'+size+'" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">'+content+'</svg>'}
$('#save').innerHTML=svg('<path d="M5 5H23L27 9V27H5ZM10 5V13H21V5M10 27V18H22V27"/>')
$('#wave').innerHTML=svg('<path d="M2 17H9L13 6L19 26L23 16H30"/>')
for(let i=0;i<75;i++)$('#motes').innerHTML+='<circle cx="'+R()*1440+'" cy="'+R()*900+'" r="'+(R()*2+.5)+'"/>'
const icons=['<circle cx="13" cy="13" r="10" fill="#c1e2df"/><path d="M21 21L29 29" stroke-width="5"/>']
const names=['观察','草丛','树木','兔子','狐狸','降雨','锦鲤','更多','隆起','挖湖','绿头鸭','梅花鹿'],cost=[0,4,6,8,16,10,6,0,7,7,13,18]
const wildNames=['锦鲤','绿头鸭','梅花鹿']
function locked(i){return i===10&&!has('duck')||i===11&&!has('deer')}
let tool=0,rate=1,paused=false,clock=0,timer,started=false
const track=$('#track'),dlg=$('dialog')
const builtIn=track.src
const scores191=[['湖畔晨光',builtIn],['草间微风','meadow.mp3'],['月下浅湾','moon.mp3']]
let song191=0,repeat191='list',pendingMusic208=false,wantMusic208=true
function preference208(on){
 started=true;pendingMusic208=false;wantMusic208=on
}
// Autoplay may require user activation. Never toggle an already playing song
// or mistake an internal track change for the player's pause preference.
function welcomeMusic208(){
 if(started||!wantMusic208||pendingMusic208||document.hidden||!track.src||!track.paused)return
 track.play().then(()=>{started=true}).catch(()=>{})
}
function rememberMusic(){
 try{localStorage.setItem('habitat.playlist',JSON.stringify([song191,repeat191,track.volume]))}catch{}
}
track.volume=.65
try{
 const [i,m,v]=JSON.parse(localStorage.getItem('habitat.playlist')||'[]')
 if(scores191[i]){song191=i;track.src=scores191[i][1]}else pendingMusic208=i>=3
 if(['list','one','random'].includes(m))repeat191=m
 if(Number.isFinite(v)&&v>0&&v<=1)track.volume=v
}catch{}
function syncPlayer(){
 const name=scores191[song191]?.[0]||'本地配乐'
 $('#music').title=name+' · 打开播放器'
 if(!$('#toggle191'))return
 $('#toggle191').textContent=track.paused?'▶ 播放':'Ⅱ 暂停'
 all('[data-song]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.song===song191)))
}
function playSong(i){
 if(!scores191[i])return
 song191=i;track.pause();track.src=scores191[i][1];rememberMusic();syncPlayer();music()
}
function nextSong(){
 const count=scores191.length
 return repeat191==='random'?(song191+1+Math.floor((.5+.5*soundscape205.noise())*(count-1)))%count:(song191+1)%count
}
track.onended=()=>playSong(repeat191==='one'?song191:nextSong())
track.onplay=track.onpause=()=>{musicIcon();syncPlayer()}
function player191(){
 modal('生境配乐','<div class="songs191">'+scores191.map(([n],i)=>'<button data-song="'+i+'"><small>0'+(i+1)+'</small> '+escapeText(n)+'</button>').join('')+'</div><div class="controls191"><button id="prev191">上一首</button><button id="toggle191" class="go"></button><button id="next191">下一首</button></div><label class="controls191">播放顺序<select id="order191"><option value="list">列表循环</option><option value="one">单曲循环</option><option value="random">随机播放</option></select></label><label class="controls191">配乐音量<input id="vol191" type="range" min="0" max="1" step=".01" value="'+track.volume+'"></label><label class="controls191">投放音效<input id="effects204" aria-label="投放音效音量" type="range" min="0" max="1" step=".01" value="'+fxAmount204+'"></label><label class="controls191">环境音效<input id="ambient205" aria-label="环境音量" type="range" min="0" max="1" step=".01" value="'+soundscape205.volume+'"></label><p class="muted">环境音控制风雨、脚步、鸣叫和水声。只有进入生态球，才能听到附近动物进食和死亡的声音。</p><div class="controls191"><button class="go" id="addMusic">＋ 加入本地音乐</button><button id="clearMusic" '+(scores191.length===3?'disabled':'')+'>移除本地曲目</button></div><p class="muted">支持多选，仅保存在本机。移除不会删除原文件。</p>')
 all('[data-song]').forEach(b=>b.onclick=()=>playSong(+b.dataset.song))
 $('#addMusic').onclick=()=>chooseAudio.click()
 $('#clearMusic').onclick=()=>{
  if(song191>=3)playSong(0)
  for(const [,url] of scores191.splice(3))URL.revokeObjectURL(url)
  localSongs=[];soundStore('readwrite',store=>store.delete(1));player191()
 }
 $('#toggle191').onclick=music
 $('#prev191').onclick=()=>playSong((song191+scores191.length-1)%scores191.length)
 $('#next191').onclick=()=>playSong(nextSong())
 $('#order191').value=repeat191
 $('#order191').onchange=e=>{repeat191=e.target.value;rememberMusic()}
 $('#effects204').oninput=e=>{fxAmount204=+e.target.value;try{localStorage.setItem('edenborn.effects',String(fxAmount204))}catch{}}
 $('#effects204').onchange=()=>dropAudio204('leaf')
 $('#ambient205').oninput=e=>soundscape205.setLevel(e.target.valueAsNumber)
 $('#ambient205').onchange=()=>soundscape205.touch(afloat)
 for(const slider of all('.controls191 input[type=range]')){
  const out=document.createElement('output')
  const change=()=>{out.textContent=Math.round(slider.valueAsNumber*100)+'%';slider.setAttribute('aria-valuetext',out.textContent)}
  slider.after(out);change();slider.addEventListener('input',change)
 }
 $('#vol191').oninput=e=>{track.volume=+e.target.value;rememberMusic()}
 syncPlayer()
}
function musicIcon(){if(waterView)underwaterSound(true); $('#music').innerHTML=svg('<path d="M12 24V8L26 5V21M12 12L26 9"/><ellipse cx="8" cy="24" rx="4" ry="3" fill="currentColor"/><ellipse cx="22" cy="21" rx="4" ry="3" fill="currentColor"/>'+(track.paused?'<path d="M4 4L29 29"/>':''))}
musicIcon()
const chooseAudio=$('#chooseAudio')
function soundStore(mode,fn){
 try{
 let request=indexedDB.open('habitatMusic',1)
 request.onupgradeneeded=()=>request.result.createObjectStore('bgm')
 request.onsuccess=()=>{
 let db=request.result
 fn(db.transaction('bgm',mode).objectStore('bgm'));db.close()
 }
 }catch{}
}
let localSongs=[]
function addLocalSongs(files){
 for(const file of files){
  if(!(file instanceof Blob)||localSongs.some(x=>x.name===file.name&&x.size===file.size))continue
  localSongs.push(file)
  scores191.push([file.name||'本地音乐',URL.createObjectURL(file)])
 }
}
syncPlayer()
soundStore('readonly',store=>{store.get(1).onsuccess=e=>{
 const files=e.target.result
 if(!files){pendingMusic208=false;welcomeMusic208();return}
 addLocalSongs(Array.isArray(files)?files:[files])
 let selected=0
 try{selected=JSON.parse(localStorage.getItem('habitat.playlist')||'[0]')[0]}catch{}
 if(!started&&selected>=3&&scores191[selected]){
  song191=selected;track.src=scores191[selected][1];syncPlayer()
 }
 pendingMusic208=false;welcomeMusic208()
 if(dlg.open&&$('#addMusic'))player191()
}})
async function music(){
 if(!track.src){chooseAudio.click();return}
 preference208(track.paused)
 if(!track.paused)track.pause()
 else try{await track.play()}catch(e){if(e.name!=='AbortError')toast('无法播放，请在配乐列表中换一首')}
 musicIcon()
}
chooseAudio.onchange=()=>{
 const first=scores191.length
 addLocalSongs(chooseAudio.files);chooseAudio.value=''
 if(scores191.length===first)return toast('这些曲目已在列表中')
 playSong(first);player191()
 soundStore('readwrite',store=>{
  const request=store.put(localSongs,1)
  request.onerror=()=>toast('本机空间不足，本次加入的曲目仅在当前页面可用')
 })
}
$('#music').onclick=player191
for(const event of ['pointerdown','pointerup','keydown','click']){
 document.addEventListener(event,e=>{
  if(!e.isTrusted||started||!wantMusic208||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return
  if(e.target.closest?.('#toggle191,#prev191,#next191,[data-song],#chooseAudio'))return
  welcomeMusic208()
 },true)
}
document.addEventListener('visibilitychange',welcomeMusic208)
soundscape205.start()
if(pendingMusic208)setTimeout(()=>{pendingMusic208=false;welcomeMusic208()},1800)
else welcomeMusic208()
function toast(s){clearTimeout(timer);$('#toast').textContent=s;$('#toast').hidden=false;timer=setTimeout(()=>$('#toast').hidden=true,2800)}
function modal(title,html,actions={}){
 focus206.modal()
 dlg.classList.remove('wide','evolution')
 $('#content').scrollTop=0
 $('h2').textContent=title;$('#content').innerHTML=html;$('#actions').replaceChildren()
 for(let [label,fn] of Object.entries({...actions,返回:()=>{}})){
 let b=document.createElement('button');b.textContent=label;b.onclick=()=>{dlg.close();fn();focus206.closed(true)};$('#actions').append(b)
 }
 dlg.showModal();taskCue210.refresh();academy.schedule()
}
function notifyDiscovery(node,key){
 const home=w,tip=$('#toast')
 toast('发现新物种 · '+node.name+'　')
 const button=document.createElement('button')
 button.textContent='科研复核 ›';button.className='verifyToast'
 button.onclick=()=>{tip.hidden=true;if(w===home)verificationPanel(key)}
 tip.append(button);clearTimeout(timer);timer=setTimeout(()=>tip.hidden=true,6500)
}
function select(i){
 if(watchAnimal)stopWatch()
 if(pendingDive||waterView)exitDive()
 cancelNet()
 hideTray()
 brush=null;redraw=true
 tool=i
 $('#hint').textContent=i?(i===8||i===9?'点击岛内调整地形 · 生物自动迁移':'点击'+([6,10].includes(i)?'水面':'陆地')+'投放'+names[i])+' · 右键取消':!w.started?'环境台注水 → 填入参考值并应用 → 等待后播种':'拖动旋转 · 指向目标滚轮缩放 · 点击生物查看'
}
function rain(){
 if(!hasLake())return toast('先在环境台注水')
 if(w.funds<10||w.closed||w.pending)return
 w.funds-=10;w.rain=Math.max(w.rain,w.day)+2;note('人工降雨 2 天');toast('降雨促进植被生长，持续 2 天');select(0);hud()
}
const palette=['#67a440','#4399bd','#e37b36','#13adae','#348455','#a36a33']
function updateMarkup(target,value){
 const node=$(target)
 if(node.lastMarkup!==value){node.innerHTML=value;node.lastMarkup=value}
}
function hud(){
 hudPending206=false
 const simplify=styleIndex()===2&&canEditBall(w)
 document.body.classList.toggle('viewOnlyPanels',simplify&&!w.showResearch)
 const reveal=$('#showResearch')
 reveal.hidden=!simplify
 reveal.textContent=w.showResearch?'收起科研面板  −':'展开科研面板  ＋'
 reveal.setAttribute('aria-expanded',String(!!w.showResearch))
 $('#lifeMode').textContent='模式 · '+playStyles[styleIndex()]
 updateStore()
 updateMedals()
 stationHUD()
 $('#succession').textContent='演替站 · '+habitats09[w.succ.phase]+(shock()?' · '+shock():'')
 const richness=bioMetrics().rich
 $('#foodWeb').textContent='食物网 · '+richness+' 种'
 const discoveries=(w.succ.novel||[]).filter(x=>!x.published).length+w.evo.nodes.filter(s=>s.evidence&&!s.published).length
 $('#evo').textContent='演化树 · '+(discoveries?discoveries+' 项新发现':richness+' 个物种')
 $('#evo').classList.toggle('found',!!discoveries);$('#verifyOpen').hidden=!discoveries
 $('#rank').textContent=ranks[rank()]+' · 声望 '+w.lab.rep
 $('#tree').textContent='科技树　✦ '+w.lab.points+' 点'
 updateMarkup('#cycles','<b>物质循环　›</b><span>'+w.env.temp.toFixed(1)+' °C · O₂ '+oxygen().toFixed(1)+'%'+(hasLake()?' · '+lakeState():'')+'</span>')
 $('#funds').textContent=w.funds+' / '+cap()
 if(!tool&&!w.started)$('#hint').textContent=hasLake()?'环境稳定后，打开植物栏，悬停查看适合种植的物种':'环境台注水 → 填入参考值并应用 → 等待后播种'
 else if(!tool)$('#hint').textContent='拖动旋转 · 指向目标滚轮缩放 · 点击生物查看'
 let seasonInfo=seasons[season()]
 $('#season').textContent='环境台 › '+sceneName()+' · '+'湿度 '+Math.round(humidity())+'%'
 const seasonKey=$('#seasonQuick')
 seasonKey.disabled=!!(w.closed||w.report||w.pending)
 seasonKey.setAttribute('aria-pressed',String(w.ctrl.seasons))
 seasonKey.textContent=w.ctrl.seasons?'四季开 · '+seasonInfo.name:'四季关'
 $('#season').title='环境台 · 遮光 '+shadePercent()+'%'
 $('#ecoDate').textContent='生态历 '+(Math.floor(w.day/24)+1)+' 年 · '+(w.ctrl.seasons?seasons[season()].name+'季':'四季关')+' ›'
 $('#day').textContent=(sunlight(w.day)>0?'☀':'☾')+' 第 '+(1+Math.floor(w.day))+' 天'
 $('#pause').textContent=paused?'▶':'Ⅱ'
 $('#pause').setAttribute('aria-label',paused?'继续模拟':'暂停模拟')
 $('#pause').title=paused?'继续模拟':'暂停模拟'
 showPace25()
 let a=stats()
 updateMarkup('#stats',a.map((n,i)=>!n?'':'<div class="stat"><i class="dot" style="background:'+palette[i]+'"></i>'+['草量','兔子','狐狸',...wildNames][i]+'<b>'+n+'</b></div>').join(''))
 updateMarkup('#soil','水藻 '+Math.floor(w.algae)+'　土壤养分　<b>'+Math.ceil(w.soil)+'</b><p class="muted">待分解 '+Math.ceil(w.waste)+'　乔木 '+w.plants.filter(isCanopy).length+'</p><p class="muted">栖息面积 '+Math.round(100*area())+'% · 水域 '+(hasLake()?Math.round(w.waterArea/60*100):0)+'%</p>')
 $('#goal').textContent=w.pending?'✓ 已发表 · 待选奖励':w.report?'✓ 研究成果待发表':w.closed?'封闭中 · '+modes[w.mode]:'封闭实验'
 let desc=['草量 ≥ 10，兔子和狐狸存活。','草量 ≥ 10，兔狐存活，锦鲤 ≥ 3，水藻 ≥ 3。','跨越四季，草量 ≥ 20，兔、狐、鱼都存活。','维持植物或水藻存活，按目标气候评估真实度。','维持生产者与至少 3 种小型生物，含初级消费者及蚯蚓、水虱或真菌。','维持植被或种子库，第 8 天进行扰动。','第 8、55 天进行扰动，记录群落变化。','在 100 天内观测到同一谱系新增 4 代。'][w.mode]
 $('#detail').textContent=w.pending?'请从已抽取的三项奖励中保留一项。':w.report?(w.report.credit?.reward===0?'为研究记录命名，完成内部归档。':'为论文命名，选刊投稿。录用后结算奖励。'):desc+(w.closed?' 重新开放会清零进度。':problem()?' 还需满足条件。':'')
 $('#elapsed').textContent=w.streak.toFixed(1)+' 天'
 $('#target').textContent=w.mode===7?'新增 '+(w.closed?w.review.long.advance:0)+' / 4 代':'目标 '+duration()+' 天'
 $('progress').max=duration();$('progress').value=w.streak
 const traceBtn=$('#review193')
 traceBtn.hidden=!w.trial193&&!w.failed193
 traceBtn.textContent=w.closed?'实验追踪':w.trial193?.reason?'失败复盘':'实验复盘'
 $('#forecast').hidden=!canEditBall(w)
 const obstacle=!w.pending&&!w.closed&&!w.report?problem():''
 $('#seal').textContent=w.pending?'选择奖励':w.report?'论文定稿':w.closed?'重新开放':obstacle||'封闭生物圈'
 $('#seal').disabled=!!obstacle
 $('#funds').parentNode.title='开放时每天恢复 '+income()+' 点经费'
 const mail=w.lab.inbox198||[],todo=mail.filter(j=>!busy198(j)).length
 $('#mail198').hidden=!mail.length
 $('#mail198').textContent='投稿中心 · '+(todo?todo+' 项待办':mail.length+' 篇在审')
 $('#mail198').classList.toggle('go',!!todo)
 $('#papers').textContent=(w.report||w.pending?'论文集 · ':'研究室 · ')+w.papers.length+' 篇论文'

 for(let i of [1,2])$('#mode').options[i].disabled=!has('challenge')||i===2&&!w.ctrl.seasons
 $('#mode').parentElement.classList.toggle('lockedMode195',!!w.study.active)
 $('#mode').value=w.mode
 $('#mode').disabled=!canEditBall(w)||!!w.study.active
 releaseHUD();decisionHUD25()
}
$('.experimentHeading').insertAdjacentHTML('afterend','<select id="mode" class="choice" aria-label="实验类型">'+modes.map((n,i)=>'<option value="'+i+'">'+n+' · '+[12,16,24,8,12,30,100,100][i]+' 天 · +'+modePoints[i]+' 分</option>').join('')+'</select>')
$('#mode').onchange=e=>{if(canEditBall(w)&&!w.study.active){w.mode=+e.target.value;hud();save('auto')}}
$('#mail198').onclick=mail198
$('#papers').onclick=()=>w.pending||w.report?archive():research()
$('#station').onclick=()=>station()
$('#foodWeb').onclick=()=>{select(0);foodPanel()}
$('#succession').onclick=()=>{select(0);successionPanel()}
$('#studio').onclick=()=>{select(0);studio()}
$('#season').onclick=()=>climateConsole()

$('#seasonQuick').onclick=()=>{
 if(w.closed||w.report||w.pending)return
 w.ctrl.seasons=!w.ctrl.seasons
 if(!w.ctrl.seasons&&w.mode===2)w.mode=3
 const msg=w.ctrl.seasons?'四季已开启':'四季已关闭，保留昼夜变化'
 note(msg);toast(msg);hud();save('auto');redraw=true
}
$('#health').onclick=()=>health(currentNotice)
$('#hideGear').onclick=()=>{w.hideGear=!w.hideGear;redraw=true;hud();save('auto')}
$('#assistRatio').oninput=e=>{
 if(w.closed||w.report||w.pending)return
 w.openPower=e.target.valueAsNumber;redraw=true;stationHUD()
}
$('#assistRatio').onchange=()=>save('auto')
$('#assist').onchange=e=>{if(!w.closed&&!w.report&&!w.pending){w.assistMode=e.target.value;hud();save('auto')}}
$('#powerRead').onclick=()=>modal('自维持实验','<div class="box"><b>当前辅助负荷 '+Math.round(supportLoad()*100)+'%</b><p>'+ (Object.entries(assistance()).filter(([,v])=>v>0).map(([k,v])=>k+' '+(v*supportPower()*100).toFixed(1)+'%').join('　')||'当前没有产生辅助负荷')+'</p>各项为模拟干预权重，合计上限 100%。</div><p>开放时可使用全部设备。封闭后，逐步撤除会在实验前四分之一把辅助功率降到零。立即停用适合已有稳定循环的球。持续辅助适合湿度、强制增氧或灌排对照，辅助负荷会计入评分。</p><p><b>保留环境设定</b>　补光、遮光、昼夜温差、四季、气温、独立水温与观测仪器持续工作。水体换气 0–100% 模拟环境风力，静风也保留基础扩散。</p><p><b>随策略撤除</b>　灌排、喷雾除湿、主动曝气、瀑布循环、动力过滤与水体换气超过 100% 的泵送部分。保留蒸腾、自然降雨和基质过滤。</p><p><b>跨球壁交换</b>　外部换气在氧气低于 19% 时补氧排碳，满功率权重 32%，待机不计。发生交换的时段不属于严格物质封闭。</p><p>先建立植被和分解者，逐项关闭灌排、喷雾与换气，观察至少一个昼夜的氧气、土水和种群趋势。封闭时停止人工天气。两组按相同进度撤除辅助，实测值可能离开课题设定。</p><p>自维持得分取决于生态健康、相对基线的波动和辅助负荷，占完成情况的 55%。总分另扣平均辅助负荷 × 22 分，四舍五入。</p>')
$('#prevBall').onclick=()=>moveBall(-1);$('#nextBall').onclick=()=>moveBall(1)
$('#prevAlert').onclick=()=>moveAlert(-1);$('#nextAlert').onclick=()=>moveAlert(1)
$('#evo').onclick=()=>evolutionPanel()
$('#verifyOpen').onclick=()=>verificationPanel()
$('#tree').onclick=tree
$('#cycles').onclick=cycles
function results(p){
 if(p.project)return comparisonReport(p.project)
 const n=p.network
 const summary=n?'<div class="box"><b>食物网 · '+n.rich+' 种 · 香农指数 '+n.H+' · 均匀度 '+n.even+'%</b><br>摄食联系 '+n.links+' 条 · 访花 '+n.visits+' 次 · 碎屑摄入 '+n.decay+'<br>'+n.paths.map(escapeText).join('　')+'</div>':''
 if(p.long)return '<div class="box">'+escapeText(longText(p.long))+'</div>'+summary
 if(p.foodWeb)return summary
 if(p.vegetation){
 const [before,after]=p.vegetation
 const rows=before.map((v,k)=>v||after[k]?'<tr><td>'+tolerances[k+7][0]+(k===2?'（藻量）':'（株）')+'</td><td>'+v+'</td><td>'+after[k]+'</td></tr>':'').join('')
 return summary+'<table><tr><th>植被记录</th><th>封闭时</th><th>结束时</th></tr>'+rows+'</table>'
 }
 let rows=['草量','兔子','狐狸',...wildNames].map((n,j)=>{
 if(j>=4&&!p.start[j]&&!p.end[j])return ''
 return '<tr><td>'+n+'</td><td>'+p.start[j]+'</td><td>'+(p.min?.[j]??'—')+'</td><td>'+p.end[j]+'</td></tr>'
 }).join('')
 return summary+'<table style="width:100%;text-align:center;font-size:13px"><tr><th>指标</th><th>初始</th><th>最低</th><th>结束</th></tr>'+rows+'</table>'
}
function certificateMarks(p){
 if(p.discovery!=null||!p.length)return ''
 const hard=p.proof?p.proof.hard:p.lifeMode===1
 const independent=p.proof?.independent
 return (hard?'<span class="seal19 gold19">✦ 真实硬核</span>':'')+(independent?'<span class="seal19 jade19">❧ 无外力辅助</span>':'')
}
function archive(){
 const entries=w.papers.slice().reverse().map((p,i)=>{
 let reward=p.credit?.cards===false?'已归档 · 无抽卡':p.reward?rarities[p.reward.tier]+' · '+cardText(p.reward).join(' / '):p.id?'旧版研究成果':'待领取'
 return '<div class="archive">'+certificateMarks(p)+'<b>第 '+(w.papers.length-i)+' 篇　《'+escapeText(p.name)+'》</b><br>'+(p.journal?'<strong>'+escapeText(p.journal)+'</strong> · 投稿参考率 '+escapeText(p.range198||Number(p.chance197)+'%')+' · 改投 '+(p.rejected197?.length||0)+' 次<br>':'往期论文 · 未记录期刊<br>')+(playStyles[p.lifeMode]?playStyles[p.lifeMode]+'模式 · ':'')+(p.discovery!=null?'新物种发现':p.project?levels[p.project.tier]:modes[p.mode])+' · '+(fields[p.field]||'综合研究')+' · '+p.length+' 天 · '+(p.grade==null?'历史记录':grades[p.grade]+' 级　'+(p.score??'—')+' 分　声望 +'+p.rep)+'<details><summary>评分与实验记录</summary>'+(p.history198?'<p>'+p.history198.map(escapeText).join(' → ')+'</p>':'')+(p.autonomy||p.credit?'<p>'+escapeText(p.reviewNote)+'</p>':'')+escapeText(realismText(p)+designText(p))+'<br>'+reward+(p.home?'<p>研究地点 · '+escapeText(p.home)+'</p>':'')+(p.evidence?'<p>'+escapeText(evidenceLine(p.evidence))+'</p>':'')+(p.discovery!=null?'<p>发现时记录 · '+escapeText(p.species)+'</p>':results(p))+'</details></div>'
 })
 const internal=w.lab.internal197||[]
 const extra=internal.length?'<details class="box" '+(!entries.length?'open':'')+'><summary>内部记录 · '+internal.length+' 份（不计发表）</summary>'+internal.slice().reverse().map(p=>'<p>《'+escapeText(p.name)+'》 · '+grades[p.grade]+' · '+(Number(p.score)||0)+' 分</p>').join('')+'</details>':''
 wide('论文集 · '+entries.length+' 篇',extra+'<details class="box"><summary>认证说明 · 真实硬核与无外力辅助</summary><p>金色标志要求真实硬核预设。绿色标志要求全程零辅助负荷且没有外部补氧，包括所有对照组。逐步撤除前的辅助也计入，温控、光周期与遮光可保留。</p><p>认证仅用于完成封闭实验的论文，可同时获得两枚。旧论文按已记录的模式识别硬核认证，缺少逐步记录时不补发无辅助认证。认证不改变评分和奖励。</p></details>'+(entries.length?'<div class="filter19"></div>'+entries.join('')+'<p id="empty19" hidden>暂时没有符合条件的论文。</p>':'尚未发表论文，先完成一次封闭实验。'),{研究室:research})
 if(!entries.length)return
 const rows=Array.from(all('#content .archive'))
 const filters=['全部','真实硬核','无外力辅助','双认证']
 const marks=rows.map(el=>(el.querySelector('.gold19')?1:0)+(el.querySelector('.jade19')?2:0))
 const bar=$('.filter19')
 filters.forEach((name,i)=>{
  const btn=document.createElement('button')
  const count=marks.filter(value=>(value&i)===i).length
  btn.textContent=name+' '+count
  btn.setAttribute('aria-pressed',String(i===0))
  btn.onclick=()=>{
   for(const other of bar.children)other.setAttribute('aria-pressed',String(other===btn))
   rows.forEach((row,j)=>row.hidden=(marks[j]&i)!==i)
   $('#empty19').hidden=count>0
  }
  bar.append(btn)
 })

}
$('#review193').onclick=()=>review193()
$('#forecast').onclick=forecastPanel
$('#seal').onclick=()=>{
 if(w.wait25?.phase==='choose')return offerDecision25()
 if(w.wait25){
  endStudy25('提前结束观察');syncProjects();hud();save('auto')
  return review193()
 }
 if(w.report||w.pending)return research()
 if(!w.closed&&problem())return
 if(w.closed){finish193('主动开放');closeProject();delete w.study.run}
 if(w.closed&&w.succ.trial?.auto)w.succ.trial.auto=false
 changeSeal();select(0);note(w.closed?'开始封闭实验':'重新开放');hud()
}
$('#calendar').onclick=()=>{
 const year=Math.floor(w.day/24),days=Math.floor(w.day%24*365/24)
 modal('生态历 · '+w.name,'<div class="career"><b>第 '+(1+Math.floor(w.day))+' 天</b><span>约合自然界 '+year+' 年 '+days+' 天</span></div><p>按四季周期折算，球内 6 天为一季，24 天约为自然界一年，1 天约合 15.2 个自然日。当前 '+rate+'× 速度下，一个球内日约需 '+(8/rate).toFixed(1)+' 秒。</p><p>关闭四季会暂停季节变化，生态历仍按累计时间换算。物种寿命和演化经过游戏化压缩，不能据此推算现实分化年限。</p><div class="box"><b>新物种观测</b><p>动物至少 36 天，植物、藻类和小型生物至少 24 天。均需繁衍至少 4 代，分化条件连续满足 6 天。</p>同球两次发现至少间隔 6 天。'+(discoveryWait()?'距下次可确认还有 '+discoveryWait()+' 天。':'当前可确认新分支。')+'</div>',{演化树:()=>$('#evo').click()})
}
$('#pause').onclick=()=>{paused=!paused;hud()}
all('[data-rate]').forEach(b=>b.onclick=()=>{paused=false;rate=+b.dataset.rate;hud()})
function setScenic(on){
 if(on&&(dlg.open||netMode?.keys))return
 if(on&&!waterView&&!watchAnimal)select(0)
 start=null;scenic=on;redraw=true
 document.body.classList.toggle('scenic',on)
 $('#scenic').setAttribute('aria-pressed',String(on))
 if(waterView){showTarget(null);lastScan=-Infinity}
 arms.visible=waterView&&!on
}
$('#scenic').onclick=()=>setScenic(true)
onkeydown=e=>{
 if(guide209.cinematic)return
 if(waterView&&focus206.stopped&&e.key!=='Escape')return
 if(waterView&&!dlg.open&&!e.repeat&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&/^[0138]$/.test(e.key)){
  e.preventDefault();$(e.key==='0'?'#pause':'[data-rate="'+e.key+'"]').click()
  return
 }
 if(!dlg.open&&e.code==='KeyP'&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!netMode?.keys){
  e.preventDefault();if(!e.repeat)photo194();return
 }
 if(!dlg.open&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&(e.code==='KeyH'||scenic&&e.key==='Escape')){
 e.preventDefault();if(!e.repeat)setScenic(!scenic);return
 }
 if(!dlg.open&&following&&e.key==='Escape'){e.preventDefault();endFollow();return}
 if(harvest207.active&&!dlg.open&&e.code==='KeyZ'&&(e.ctrlKey||e.metaKey)){
  e.preventDefault();if(!e.repeat)harvest207.back();return
 }
 if(dlg.open||netMode?.keys&&e.key!=="Escape")return;if(waterView&&['KeyW','KeyS','KeyA','KeyD','Space'].includes(e.code))return swimKey(e);if(e.code==='Space'){e.preventDefault();if(!e.repeat)$('#pause').click()}if(e.key==='Escape')select(0)}
function resetCam(){stopWatch();exitDive();panX=panZ=0;az=0;el=.49;zoom=1+Math.min(.38,(moduleScale(w)-1)*.58);fit()}
function zoomBy(f,e){learned20('view');
 if(waterView){subCam.fov=clamp(subCam.fov/f,34,98);redraw=true;return}
 const old=zoom
 zoom=clamp(zoom*f,.65,maxZoom202())
 if(e){
 const rect=view.getBoundingClientRect(),dx=e.clientX-rect.left-innerWidth/2,dy=(e.clientY-rect.top-innerHeight/2)*Math.sin(el)/Math.max(.015,Math.sin(el)**2)
 const scale=10.2/diam*(1/old-1/zoom)
 panX=clamp(panX+scale*(dx*Math.cos(az)+dy*Math.sin(az)),-4.4,4.4)
 panZ=clamp(panZ+scale*(dy*Math.cos(az)-dx*Math.sin(az)),-4.4,4.4)
 }
 const span=Math.hypot(panX,panZ),limit=4.38*Math.max(0,1-1/zoom,clamp((zoom-1)/3,0,1))
 if(span>limit){panX*=limit/span;panZ*=limit/span}
 camera()
}
$('#home').onclick=()=>{
 if(!waterView)return resetCam()
 // Re-centre the lens without ejecting the observer or cancelling a tracked animal.
 setPrecision(false);subCam.fov=72;turnX=turnY=0
 if(!following)divePitch=0
 lastScan=-Infinity;redraw=true
}
$('#plus').onclick=()=>zoomBy(1.15);$('#minus').onclick=()=>zoomBy(1/1.15)
let view=$('#view'),start,finger205
view.onwheel=e=>{if(netMode?.drag)return;zoomBy(e.deltaY>0?.91:1.1,e)}
view.oncontextmenu=e=>{e.preventDefault();if(waterView)return focus206.free&&!finger205&&e.pointerType!=='touch'&&wildlife205.gesture();if(!netMode?.keys&&!scenic)select(0)}
view.onpointerdown=e=>{
 if(waterView&&focus206.click(e))return
 if(waterView&&e.button===0){
  if(e.pointerType==='touch'){
   if(!finger205){finger205={x:e.clientX,y:e.clientY,id:e.pointerId,moved:false};view.setPointerCapture(e.pointerId)}
   return
  }
  return scenic?setScenic(false):inspectDive()
 }
 if(netMode?.keys&&(e.button===2||e.pointerType==='touch'&&harvest207.active)){
  start=null;return beginCatch(e)
 }
 if(harvest207.active)harvest207.leave()
 if(e.button||netMode?.drag)return;start=[e.clientX,e.clientY,az,el];view.setPointerCapture(e.pointerId)}
view.onpointermove=e=>{
 if(waterView){
  if(e.pointerType!=='touch')return focus206.free&&lookDive(e)
  const p=finger205
  if(!p||p.id!==e.pointerId)return
  const dx=e.clientX-p.x,dy=e.clientY-p.y
  if(!p.moved&&Math.hypot(dx,dy)<6)return
  p.moved=true;p.x=e.clientX;p.y=e.clientY
  lookDive({movementX:dx,movementY:dy,clientX:innerWidth/2,clientY:innerHeight/2})
  return
 }
 if(netMode?.drag)return stretchCatch(e)
 moveNet(e)
 if(!start){if(harvest207.active)return harvest207.hover(e);probe193(e);return}
 let dx=e.clientX-start[0],dy=e.clientY-start[1]
 if(Math.hypot(dx,dy)>4||start[4]){start[4]=1;learned20('view');az=start[2]-dx*.008;el=clamp(start[3]+dy*.006,-1.56,1.56);camera()}
}
view.onpointercancel=()=>{finger205=start=null;abortCast207()}
view.addEventListener('pointerleave',()=>harvest207.leave())
view.addEventListener('lostpointercapture',e=>{if(netMode?.drag?.id===e.pointerId)abortCast207()})
view.onpointerup=e=>{
 if(finger205&&finger205.id===e.pointerId){
  const tap=!finger205.moved;finger205=null
  if(tap&&waterView)return scenic?setScenic(false):inspectDive()
  return
 }
 if(netMode?.drag)return endCatch(e)
 if(!start||start[4]){start=null;return}start=null
 if(scenic)return setScenic(false)
 let rect=view.getBoundingClientRect(),x=(e.clientX-rect.left)/innerWidth*2-1,y=1-(e.clientY-rect.top)/innerHeight*2
 if(pendingDive)return startDive(x,y)
 if(waterView)return
 if(netMode?.keys){if(harvest207.active)harvest207.toggle(e);return}
 if(netMode)return castNet(e,x,y)
 if(!tool){
 let best,range=25
 for(let a of [...w.animals,...w.pond]){
 let pos=poses.get(a),px=pos?.sx??a.x,pz=pos?.sz??a.z
 let v=new T.Vector3(px,a.wild&&a.k!==2?.17:height(px,pz)+.24,pz).project(cam),r=Math.hypot((v.x-x)*innerWidth,(v.y-y)*innerHeight)/2
 if(r<range){range=r;best=a}
 }
 for(const a of w.web.patches){
 const pos=patchPose(a,clock),v=new T.Vector3(pos.x,pos.y,pos.z).project(cam)
 const r=Math.hypot((v.x-x)*innerWidth,(v.y-y)*innerHeight)/2
 if(r<range){range=r;best=a}
 }
 if(best?.b!=null)return inspectPatch(best)
 if(!best){
 const ray=new T.Raycaster();ray.setFromCamera({x,y},cam)
 const p=ray.intersectObjects(hasLake()?[ground,lake]:[ground])[0]?.point
 if(p){
 const plant=nearest(p,w.plants,()=>true,.55)
 if(plant)return plantCard(plant)
 }
 return toast('点击植物、动物或小型种群查看信息')
 }
 individual(best);return
 }
 let ray=new T.Raycaster();ray.setFromCamera({x,y},cam)
 let hit=ray.intersectObjects(hasLake()?[ground,lake]:[ground])[0]
 let p=hit?.point
 if(!p||p.x*p.x+p.z*p.z>=19.2)return toast('请点击岛屿内部')
 const id=currentSpecies()
 if(id){const issue=placementIssue(id,p);if(issue)return toast(issue)}
 if(tool===-1&&brush)return gardenClick(p)
 if(w.pending||w.closed||w.funds<cost[tool]||locked(tool))return
 if(tool===8||tool===9){
 if(!sculpt(p,tool===8?1:-1))return toast('地形达到限度，请保留足够的水陆空间')
 landscape()
 }else if(tool===6||tool===10){
 if(!wet(p.x,p.z))return toast('请选择较深的水面')
 stock(tool===6?0:1,p)
 }else{
 if(!land(p.x,p.z))return toast('请选岛上的陆地')
 if(tool===11)stock(2,p)
 else if(tool===1){
 invalidateGarden();sow(p,0);for(let i=0;i<7&&w.plants.length<limits().totalPlants;i++){let x=p.x+R()-.5,z=p.z+R()-.5;if(land(x,z)&&plantStress(0,{x,z})<.8)sow({x,z},0)}
 }else if(tool===2)sow(p,1)
 else add(tool-3,p)
 }
 if(id){dropFeedback204(id,p);invalidateGarden();w.started=true;$('#hint').textContent='右键取消 · 点击动物查看适应状况'}
 w.funds-=cost[tool]
 note(names[tool]);toast(names[tool]+'  −'+cost[tool]+' ◆')
 if(w.funds<cost[tool])select(0);plants();hud()
}
let hudPending206=false,last=performance.now(),acc=0,dirty=0,slowFrames=0,measured=0,windowTime=0
function init({restoreView=false}={}){
 resetPace25();lifeFX211.reset();setLayer(-1);stopWatch();$('#toast').hidden=true;acc=dirty=0;blend=1
 // A suspended station is already initialised. Upgrading it again on return
 // would reconcile projects, grant outstanding promotions and merge stock.
 if(!restoreView){
  initEvolution();prepareGlobe();if(!globes.includes(w))globes=[w]
  normalizePins();syncProjects();mergeStock()
 }
 if(restoreView&&habitatCache.has(w))habitats=habitatCache.get(w)
 else buildHabitats()
 select(0);landscape();plants();resetCam();rate=1;paused=false;hud();render(clock)
}
function save(key){if(academy.active)return false;try{localStorage.setItem(storageBase210+'10.'+key,packStation());return true}catch{return false}}
function loadSave(key){if(academy.active)return false;try{const slot=readStationSave(key);return !!slot&&applyStationSave(slot)}catch{return false}}
$('#save').onclick=()=>toast(save('manual')?'已保存到本浏览器':'存档失败，请检查浏览器权限')
$('#log').onclick=()=>modal('实验日志',w.log.map(escapeText).join('<br>')||'暂无事件。开始投放生物或封闭实验吧。')
$('#menu').onclick=()=>{
 modal('游戏设置 · 2.5.0','<div class="settings210"><label for="quality">画面质量</label><select id="quality"><option value="auto">自动 · 按帧率调节</option><option value="fast">流畅 · 降低分辨率和阴影</option><option value="high">高清 · 保留细节</option></select></div><p>读档、备份与导入导出在「手册与百科 → 存档」中。</p><div class="reset210"><div><b>重建当前球</b><p>清除本球的生物、地形、扩建和设备。</p></div><button id="reset210">重建…</button></div>')
 $('#reset210').onclick=()=>w.pending?showCards():modal('重建当前球？','将重建当前球，清空本球的谱系、扩建和设备。其他球、已发表论文和手动存档保留。',{确认重建:()=>{let i=globes.indexOf(w),name=w.name;fresh(w.papers,w.lab,w.type);w.name=name;globes[i]=w;init();save('auto')}})
 $('#quality').value=quality
 $('#quality').onchange=e=>{setQuality(e.target.value);resetPace25();showPace25()}

}
function showGentle210(){
 const b=$('#gentle195')
 b.setAttribute('aria-pressed',String(gentle195))
 b.querySelector('b').textContent=gentle195?'开':'关'
 b.title='怕虫模式'+(gentle195?'已开启 · 用芽果替代虫形':'已关闭 · 点击用芽果替代虫形')+'，不影响生态模拟'
 const sprout='<circle cx="16" cy="21" r="9" fill="#f4aa63"/><path d="M16 13Q5 13 5 4Q16 4 16 13M16 13Q16 3 27 3Q27 13 16 13" fill="#97d682"/>'
 $('[data-group="2"] svg').outerHTML=svg(gentle195?sprout:glyphs[2],28)
}
$('#gentle195').onclick=()=>{
 gentle195=!gentle195;showGentle210();redraw=true
 if(trayIndex>=0){const y=$('.trayGrid').scrollTop;toggleTray(trayIndex,true);$('.trayGrid').scrollTop=y}
 try{localStorage.setItem('habitat.gentle195',gentle195?'1':'0')}catch{toast('偏好仅在本次有效')}
}
bindRelease()
showGentle210()
bindField()
const entering209=!loadSave('auto')
if(entering209){fresh();w.lab.learn20={done:true};w.lab.hideGuide=true}
init();if(w.lab.honor&&!w.pending&&!w.report)showHonor()
academy.bind();guide209.boot(entering209)
// Keep periodic saves out of camera motion and simulation bursts. Manual
// saves, completions and pagehide are synchronous even on a busy device.
let pendingSave206=false
setInterval(()=>{
 if(pendingSave206||guide209.cinematic)return
 pendingSave206=true
 const run=()=>{pendingSave206=false;save('auto')}
 if(window.requestIdleCallback)requestIdleCallback(run,{timeout:1700})
 else setTimeout(run,30)
},10000)
onpagehide=()=>{if(!guide209.cinematic||!entering209)save('auto')}
function resetPace25(){
 measured=windowTime=slowFrames=0
 const a=adaptive25
 a.late=a.cost=a.over=a.good=0;a.cap=8
}
function showPace25(){
 for(const b of all('[data-rate]')){
  const selected=!paused&&+b.dataset.rate===rate
  b.classList.toggle('active',selected)
  const capped=selected&&adaptive25.cap<rate
  if(capped){
   const value='实'+adaptive25.cap+'×'
   if(b.dataset.paced!==value){
    b.dataset.paced=value
    b.title='为保持操作流畅，当前以 '+adaptive25.cap+' 倍运行。负载下降后自动恢复。'
    b.setAttribute('aria-label',rate+' 倍，当前限速至 '+adaptive25.cap+' 倍')
   }
  }else if(b.hasAttribute('data-paced')){
   delete b.dataset.paced;b.removeAttribute('title');b.removeAttribute('aria-label')
  }
 }
}
function tune(delta){
 if(delta<=0)return
 const a=adaptive25
 measured++;windowTime+=delta
 if(delta>(a.phone?.052:.043))a.late++
 // At six or ten frames per second the long averaging window used to
 // leave the phone several stages behind for most of a minute. React
 // sooner only when a majority of the recent frames are actually late.
 const urgent=windowTime>=.85&&measured>=6&&a.late*2>=measured&&measured<windowTime*17
 if(windowTime<2&&!urgent)return
 const fps=measured/windowTime,late=a.late/measured,work=a.cost/(windowTime*1000)
 a.fps=fps
 // First trim far detail and scene effects. Protect near geometry, text
 // and touch targets. A stable 30 Hz phone needs no time throttling.
 const thin=fps<(a.phone?27:42)||late>.16
 const clear=fps>(a.phone?29:53)&&late<.035&&work<.26
 slowFrames=thin?Math.max(0,slowFrames)+1:clear?Math.min(0,slowFrames)-1:0
 const auto=quality==='auto',loaded=fps<(a.phone?22:26)||late>.24||work>.48
 const heavy=!paused&&rate>1&&loaded&&(!auto||a.detail===2&&autoScale<(a.phone?.8:.86))
 a.over=heavy?a.over+1:0
 a.good=!paused&&!loaded&&late<.075&&work<.32?a.good+1:0
 const prior=a.cap
 if(a.over>=2||urgent&&heavy){
  const current=Math.min(a.cap,rate)
  a.cap=urgent?(current>4?4:current>2?2:1):current>6?6:current>4?4:current>3?3:current>2?2:1
  a.over=a.good=0
 }else if(a.cap<8&&a.good>=4){
  a.cap=a.cap<4?a.cap+1:a.cap===4?6:8
  a.good=0
 }else if(auto&&(slowFrames>=2||urgent)){
  if(a.detail<2)a.detail++
  else if(autoScale>(a.phone?.72:.82)){
   autoScale=Math.max(a.phone?.72:.82,autoScale-.14);fit()
  }
  slowFrames=0
 }else if(auto&&slowFrames<=-6&&a.cap>=rate){
  if(autoScale<1){autoScale=Math.min(1,autoScale+.14);fit()}
  else if(a.detail)a.detail--
  slowFrames=0
 }
 if(prior!==a.cap)showPace25()
 a.cost=a.late=measured=windowTime=0
}
document.addEventListener('visibilitychange',()=>{last=performance.now();redraw=true})
dlg.addEventListener('close',()=>{focus206.closed();last=performance.now();redraw=true})
function frame(now){
 if(guide209.cinematic){last=now;requestAnimationFrame(frame);return}
 let delta=clamp((now-last)/1000,0,.16);last=now
 if(!netMode?.keys&&!paused&&!dlg.open&&w.wait25?.phase!=='choose'&&!document.hidden&&!w.report&&!w.pending){
 lifeFX211.advance(delta);tune(delta);redraw=true
 const speed=Math.min(rate,adaptive25.cap)
 // Pause admission under sustained backpressure. Already-admitted ticks
 // always run in order, including all background and control worlds.
 const admitted=Math.min(delta*speed,Math.max(0,2-acc))
 clock+=admitted/Math.sqrt(speed);acc+=admitted
 const sliceStart=performance.now()
 while(acc>=.2){
 acc-=.2
 if(acc<.2)snapshotMotion()
 const beforeDiscoveries=w.succ.novel?.length||0
 let result=step();if(globes.length>1)runOthers();advance198()
 if(w.succ.novel?.length>beforeDiscoveries){
 const node=w.succ.novel.at(-1)
 notifyDiscovery(node,'f'+node.id)
 }
 if(w.evo.notice!=null){
 let s=w.evo.nodes[w.evo.notice]
 delete w.evo.notice
 notifyDiscovery(s,'a'+s.id)
 save('auto')
 }
 if(result){
 if(scenic)setScenic(false)
 syncProjects();acc=0;poses=new WeakMap();plants();hud();save('auto')
 if(academy.active)academy.result(result)
 else if(result==='decide')offerDecision25()
 else if(result==='win')research()
 else review193()
 break
 }
 if(acc>=.2&&performance.now()-sliceStart>(adaptive25.phone?6:8)){poses=new WeakMap();break}
 }
 adaptive25.cost+=performance.now()-sliceStart
 blend=clamp(acc/.2,0,1)
 // Split recurring foliage work and panel layout across frames. Keep the
 // panels current on actions, with a bound on delayed passive updates.
 if(hudPending206)hud()
 dirty+=delta
 if(dirty>(w.plants.length>360?.48:.33)){
  plants(true);dirty=0
  if(!w.report&&!w.pending)hudPending206=true
 }
 }
 if(waterView&&!dlg.open&&!document.hidden){
  if(paused&&delta<.14&&(swimKeys.size||Math.abs(turnX)+Math.abs(turnY)>.003))tune(delta)
  swimFrame(delta)
  if(wildlife205.animate||following&&performance.now()-lastFollow<1100&&following.settling>performance.now())redraw=true
 }
 if(redraw&&!document.hidden)render(clock)
 soundscape205.mix(now)
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
