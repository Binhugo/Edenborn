let brush=null
const earthTools=[
 ['river','河道',10,'点选起点与终点，开挖水道'],['valley','山谷',8,'连接两点，切出山间低地'],
 ['pool','池塘',8,'点击挖出圆形水池'],['ridge','山丘',7,'点击堆高坡面'],
 ['fall','循环瀑布',15,'在水面安装叠石与回水泵'],['remove','拆除瀑布',0,'点击瀑布附近拆除']]
function studio(tab=0){
 const g=w.garden,locked=!!(w.closed||w.report||w.pending)
 const scores=layoutScore()
 const colorOf=i=>'#'+media[i][1].toString(16).padStart(6,'0')
 let cards=[]
 function chip(id,label,cost,tip,extras='',tint='#348572'){
 cards.push({id,label,cost,tip})
 return '<button class="gcard" style="--tone:'+tint+'" data-brush="'+(cards.length-1)+'" '+(id.startsWith('plant')?'data-plant210="p'+id.slice(5)+'" ':'')+(id!=='probe'&&(locked||w.funds<cost)?'disabled':'')+'><b>'+label+' <em>'+(cost?'◆ '+cost:'免费')+'</em></b><span>'+tip+'</span>'+extras+'</button>'
 }
 let body=''
 const disabled=locked?' disabled':''
 if(tab===0){
 body='<h3>整球铺层　<small>从地表向下 · 每改一层 ◆ 3</small></h3><div class="strata">'+layerNames.map((n,i)=>'<label style="--tone:'+colorOf(g.layers[i])+'">'+n+'<select data-layer="'+i+'"'+disabled+'>'+media.map((m,k)=>'<option value="'+k+'" '+(g.layers[i]===k?'selected':'')+'>'+m[0]+'</option>').join('')+'</select><span>'+['根区保水、酸碱','根系养分与保水','水体澄清与酸碱','向湖泊排水'][i]+'</span></label>').join('')+'</div><button id="lay" class="applyG"'+disabled+'>应用土层</button><p>整球表层保留局部铺材。点击下方材质，再点地面铺一小片。</p><div class="ggrid">'+media.map(([n,,,,,,tip],i)=>chip('paint'+i,n,2,tip,'',colorOf(i))).join('')+chip('erase','恢复表层',0,'擦除局部铺材')+'</div>'
 }
 if(tab===1)body='<p>河道与山谷需要点两次。整地时生物会迁移，水体暂时变浑。到环境台注水后，低洼处才会出现水面。</p><div class="ggrid">'+earthTools.map(t=>chip(...t)).join('')+'</div><p>循环瀑布最多 3 座，增加换气与蒸发。水位不足或基座填平时停转。</p>'
 if(tab===2)body='<p>点击植物，再点适合的位置。乔木提供树荫，水草降低浑浊度。位置不合适时不扣费。</p><div class="ggrid">'+palettePlants.map(([i,n,c,tip])=>{
 const [,l,h,a,b]=tolerances[i+7]
 return chip('plant'+i,n,c,tip,'<span>'+l+' ~ '+h+' °C · '+(i===7?'水域':a+'–'+b+'%')+'</span>')
 }).join('')+'</div>'
 if(tab===3)body='<div class="box">'+(hasLake()?waterLabel():'暂无水面 · 请先到环境台注水')+'</div><fieldset '+(locked||!hasLake()?'disabled':'')+' class="hydro"><label><input type="checkbox" id="heatWater" '+(g.thermostat?'checked':'')+'> 独立水温控制 · 封闭保留</label>'+[['waterSet','目标水温',2,38,'°C'],['filter','过滤流量',0,100,'%']].map(([key,n,l,h,u])=>'<label>'+n+'<input id="'+key+'" type="range" min="'+l+'" max="'+h+'" value="'+g[key]+'"><output>'+g[key]+'</output>'+u+'</label>').join('')+'<button id="pumpSet" class="applyG">应用控制</button><h3>水质处理 · 每次 ◆ 3，立即生效</h3>'+['pH −0.5','pH +0.5','盐度 +1‰','换淡水 30%'].map((v,i)=>'<button data-dose="'+i+'" '+(w.funds<3?'disabled':'')+'>'+v+'</button>').join(' ')+'</fieldset><p>独立水温持续模拟环境，动力过滤按辅助功率减弱，基质过滤持续生效。淡水生物偏好 pH 6.4–8.5、低盐和清澈水体。浑浊度为 0–100 的游戏指标。蒸发浓缩盐分，水草和过滤层帮助沉降。换水会稀释盐分与悬浮物。</p>'
 if(tab===4)body='<h3>造景验证 · 8 天</h3><p>以下为研究证据的原始指标。前 3 项每四分之一天采样，稳定性看最近 8 天的波动，论文另计真实度 20 分。</p>'+['目标场景、植物多样性及水质','适生程度，含动植物与水藻','地被、灌木、树冠、水生层及分布范围','生物量、动物数量、氧气、土水和浑浊度的变化'].map((tip,i)=>'<div class="box"><b>'+designLabels[i]+'　'+scores[i]+' / '+[26,19,15,15][i]+'</b>　'+tip+'</div>').join('')+'<p>已记录 '+g.history.length+' / 8 天。'+(w.closed?escapeText(realismText({real:realismResult(w.review)})):'未封闭时显示当前参考值。')+'</p>'
 wide('造景台 · '+sceneName(),'<div class="gardenHead">'+scores.map((v,i)=>'<div>'+designLabels[i]+'<b>'+v+' <small>/ '+[26,19,15,15][i]+'</small></b></div>').join('')+'<div>本球经费<b>◆ '+w.funds+'</b></div></div>'+
 '<div class="gTabs">'+['基底','地形','植物','水质','评价'].map((n,i)=>'<button data-g="'+i+'" class="'+(tab===i?'chosen':'')+'">'+n+'</button>').join('')+'</div>'+(locked?'<p>封闭或结算期间可以查看和测量。</p>':'')+body,
 {测量地点:()=>setBrush({id:'probe',label:'测量地点',tip:'点击任意地点查看微环境'}),环境台:climateConsole})
 all('[data-g]').forEach(b=>b.onclick=()=>studio(+b.dataset.g))
 all('[data-brush]').forEach(b=>b.onclick=()=>{dlg.close();setBrush(cards[+b.dataset.brush])})
 all('[data-layer]').forEach(el=>el.onchange=()=>el.parentElement.style.setProperty('--tone',colorOf(+el.value)))
 function apply(n,msg){
 w.funds-=n;note(msg);invalidateGarden();landscape();plants();hud();save('auto');studio(tab)
 }
 if(tab===0)$('#lay').onclick=()=>{
 const next=Array.from(all('[data-layer]'),el=>+el.value),fee=next.filter((v,i)=>v!==g.layers[i]).length*3
 if(!fee||w.funds<fee){$('#lay').textContent=fee?'经费不足':'土层未变化';return}
 g.layers=next;apply(fee,'重新铺设土层')
 }
 if(tab===3){
 for(let id of ['waterSet','filter'])$('#'+id).oninput=e=>e.target.nextElementSibling.value=e.target.value
 $('#pumpSet').onclick=()=>{g.filter=+$('#filter').value;g.waterSet=+$('#waterSet').value;g.thermostat=$('#heatWater').checked;apply(0,'设置水质控制')}
 all('[data-dose]').forEach(b=>b.onclick=()=>{
 let i=+b.dataset.dose
 if(i<2){let ph=clamp(g.ph+(i?.5:-.5),4,10);if(g.ph===ph)return;g.ph=ph}
 if(i===2)g.salt+=w.env.lake
 if(i===3){g.salt*=.7;g.haze*=.7;g.ph=g.ph*.7+2.1}
 apply(3,'水质处理 · '+b.textContent)
 })
 }
}
function setBrush(b){
 select(0);brush={...b};tool=-1
 $('#hint').textContent=b.label+' · '+b.tip+' · 右键取消'
}
function probeSite(p){
 let a=micro(p),lake=wet(p.x,p.z)&&hasLake()
 const near=w.plants.filter(t=>dist(p,t)<.65)
 wide('地点测量 · '+(lake?'水域':media[substrate(p.x,p.z)][0]),'<div class="box">'+(lake?waterLabel():'当地气温 '+a.temp.toFixed(1)+' °C　湿度 '+Math.round(a.rh)+'%　土水 '+Math.round(a.soil)+'　有效日照 '+a.light.toFixed(1)+' h')+'</div><p>相对地势 '+a.h.toFixed(2)+'　树荫 '+Math.round(a.shadow*100)+'%　背风 '+Math.round(a.lee*100)+'%　'+(a.face>.2?'向阳坡':a.face<-.2?'背阴坡':'平缓地带')+(a.bank?' · 近水':'')+'</p><h3>附近植物</h3>'+(near.length?[...new Set(near.map(t=>tolerances[plantType(t)+7][0]))].join('、'):'暂无植物')+'<h3>适合种植</h3>'+ (palettePlants.filter(([k])=>(k===7?lake:land(p.x,p.z))&&plantStress(k,p)<.35).map(t=>t[1]).join('、')||'当前条件下暂无推荐'),{造景台:()=>studio(2)})
}
function gardenClick(p){
 const g=w.garden,b=brush,id=b.id
 if(id==='pondAlgae'||id.startsWith('stock')){
 if(!canEditBall(w))return
 if(id==='pondAlgae'){if(w.funds<4)return toast('经费不足');w.algae+=12;w.funds-=4;w.started=true}
 else if(!introduce(+id.slice(5)-5,p))return toast('暂时无法投放')
 dropFeedback204(id==='pondAlgae'?'algae':'a'+id.slice(5),p);select(0);hud();save('auto');return toast('投放完成')
 }
 if(id==='probe')return probeSite(p)
 if(id.startsWith('taxon')){
 const k=Number(id.slice(5)),reason=releaseTaxon(k,p)
 if(reason)return toast(reason)
 dropFeedback204('t'+k,p);redraw=true;hud();save('auto');toast('已引入'+webName(k)+(k===1?' '+w.web.patches.filter(a=>a.k===1).length+'/'+stockLimit(1)+' 群'+(w.plants.some(h=>aphidHost(h)&&sameSide(h,p)&&dist(h,p)<=2.6)?'':' · 附近缺寄主，补种三叶草'):' · 右键结束'));return
 }
 if(w.closed||w.report||w.pending)return toast('请先开放生态球')
 if(w.funds<b.cost)return toast('经费不足')
 let groundChanged=false
 if(id.startsWith('paint')||id==='erase'){
 let changed=false
 for(let i=0;i<1681;i++){
 let x=i%41/4-5,z=Math.floor(i/41)/4-5
 if(Math.hypot(x-p.x,z-p.z)>.86)continue
 const before=g.paint[i]
 if(id==='erase')delete g.paint[i];else g.paint[i]=+id.slice(5)
 if(before!==g.paint[i])changed=true
 }
 if(!changed)return toast('此处材质未变化')
 groundChanged=true
 }else if(id.startsWith('plant')){
 let k=+id.slice(5),water=k===7
 if(water?(!hasLake()||!wet(p.x,p.z)):!land(p.x,p.z))return toast(water?'请选择水面':'请选择陆地')

 const woody=[1,6,8,9].includes(k)
 if(w.plants.length>=limits(true).totalPlants)return toast('种植空间不足，先留出空地')
 if(w.plants.length>=650||w.plants.some(t=>dist(p,t)<(woody&&t.k?.32:.08)))return toast('请留出种植空间')
 for(let i=0;i<(woody?1:5)&&w.plants.length<limits().totalPlants;i++){
 let x=p.x+(i?.45*Math.sin(i*1.57):0),z=p.z+(i?.45*Math.cos(i*1.57):0)
 if(!(water?wet:land)(x,z)||w.plants.some(t=>dist(t,{x,z})<.08))continue
 sow({x,z},woody?1:0);w.plants.at(-1).flora=k
 }
 dropFeedback204('p'+k,p);w.started=true
 }else if(id==='fall'){
 if(!hasLake()||!wet(p.x,p.z))return toast('请点击已注水的水域')
 if(g.falls.length>=3||g.falls.some(f=>dist(f,p)<.78))return toast('请换位置或先拆除一座')
 g.falls.push({x:p.x,z:p.z});groundChanged=true
 }else if(id==='remove'){
 let f=g.falls.find(f=>dist(f,p)<.8)
 if(!f)return toast('请靠近瀑布')
 g.falls.splice(g.falls.indexOf(f),1);groundChanged=true
 }else{
 if(['valley','river'].includes(id)&&!b.start){b.start={x:p.x,z:p.z};redraw=true;$('#hint').textContent=b.label+' · 已选起点，请选终点';return}
 if(!editLand(id,b.start||p,p))return toast('调整位置或延长线路，保留水陆空间')
 delete b.start;$('#hint').textContent=b.label+' · '+b.tip+' · 右键取消';groundChanged=true
 }
 w.funds-=b.cost;invalidateGarden();if(groundChanged)landscape();plants();hud();note(b.label);save('auto')
 toast(b.label+'完成'+(b.cost?' · ◆ −'+b.cost:''))
}
