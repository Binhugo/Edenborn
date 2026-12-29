// Project designs belong to the station. Only a running experiment owns observations.
const projectCount=()=>w.lab.projects?.length||0
const projectLimit=()=>rank()>=4?3:rank()>=2?2:1
const canEditBall=g=>!g.closed&&!g.report&&!g.pending
const experimentHost=q=>globes.find(g=>!canEditBall(g)&&g.study?.active?.uid===q.uid)
function syncProjects(){
 const lab=w.lab,list=lab.projects??=[]
 lab.projectSeq??=0
 for(const g of [w,...globes.filter(x=>x!==w)]){
 const s=g.study,q=s?.active
 if(!q)continue
 if(!q.uid){
 q.uid=++lab.projectSeq;list.push(q)
 lab.tracked??=q.uid
 }
 s.active=list.find(a=>a.uid===q.uid)||null
 }
 const current=list.find(a=>a.uid===lab.tracked)
 const desired=current&&!experimentHost(current)?current:null
 for(const g of globes){
 if(!canEditBall(g)||!g.study)continue
 const q=g===w?desired:null
 if(g.study.active===q)continue
 g.study.active=q;delete g.study.run
 if(q)g.mode=3
 }
}
function trackProject(q){
 w.lab.tracked=q?.uid??null
 syncProjects();select(0);hud();save('auto')
}
function sharedProjects(){
 const lab=w.lab
 const list=lab.projects.map(q=>{
 const g=experimentHost(q),tracked=lab.tracked===q.uid
 return '<div class="box"><b>'+(tracked?'◆ 追踪中　':'')+escapeText(q.name)+'</b><p>'+levels[q.tier]+' · '+q.days+' 天 · '+(g?escapeText(g.name)+(g.report?' 待发表':' 封闭观测中'):'任意开放球可开展')+'</p>'+
 '<button data-track="'+q.uid+'">'+(g&&g!==w?'前往实验球':tracked?'查看任务':'追踪此项')+'</button> '+
 (tracked?'<button data-pauseproject>停止追踪</button> ':'')+
 (g?'':'<button data-abandon="'+q.uid+'">放弃课题</button>')+'</div>'
 }).join('')
 wide('全站课题 · '+projectCount()+' / '+projectLimit(),'<p>同时追踪 1 项，副研究员可接 2 项，首席科学家可接 3 项。切换球后重新检查准备条件。封闭后由实验球记录数据，重新开放可换球重试。</p>'+list,projectCount()<projectLimit()?{新开课题:()=>proposal(false,0,0,0,true)}:{})
 all('[data-track]').forEach(b=>b.onclick=()=>{
 const q=lab.projects.find(a=>a.uid===+b.dataset.track),g=experimentHost(q)
 trackProject(q)
 if(g&&g!==w)return moveBall(globes.indexOf(g)-globes.indexOf(w))
 if(w.study.active===q)return proposal()
 dlg.close();toast('已追踪，切到开放球即可准备')
 })
 all('[data-pauseproject]').forEach(b=>b.onclick=()=>{trackProject(null);sharedProjects()})
 all('[data-abandon]').forEach(b=>b.onclick=()=>{
 const id=+b.dataset.abandon
 modal('放弃课题？','将移除《'+escapeText(lab.projects.find(a=>a.uid===id).name)+'》并释放一个名额。',{确认放弃:()=>{
 lab.projects=lab.projects.filter(q=>q.uid!==id)
 if(lab.tracked===id)lab.tracked=null
 syncProjects();hud();save('auto');sharedProjects()
 }})
 })
}
let netMode=null
const stockpile=()=>w.lab.hold??=[]
const netNode=()=>document.getElementById('net')
function cancelNet(){clearDropMarkers();wrapCatch([]);tintKey="";netMode=null;netNode().hidden=true;netNode().removeAttribute('style');document.body.classList.remove('netting')}
function moveNet(e){
 if(!netMode?.lot||netMode.batch)return
 const n=netNode()
 n.hidden=false;n.style.left=e.clientX+'px';n.style.top=e.clientY+'px'
}
// Retain each individual and strain, coalescing only the outer storage rows.
const lotTitle=g=>g.name+(g.shine?' · 冰蓝变体':'')
function splitVariants(lot){
 if(!/^a[0-9]+$/.test(lot.base))return [lot]
 const blue=[],plain=[]
 for(const a of lot.items)(a.shine?blue:plain).push(a)
 if(!blue.length||!plain.length){lot.shine=!!blue.length;return [lot]}
 return [{...lot,shine:false,items:plain},{...lot,shine:true,items:blue}]
}
function mergeStock(){
 const lab=w.lab,byName=new Map(),merged=new Map()
 for(const g of globes){
 if(g.stockOrigin==null){lab.originSeq=(lab.originSeq||0)+1;g.stockOrigin=lab.originSeq}
 byName.set(g.name,g.stockOrigin)
 }
 for(const batch of stockpile())for(const lot of splitVariants(batch)){
 lot.originId??=byName.get(lot.from)??lot.from
 const lineage=lot.node?lot.node.tag!=null?'tag:'+lot.node.tag:'legacy:'+lot.node.id+':'+lot.name:'base'
 const key=JSON.stringify([lot.originId,lot.base,lineage,!!lot.shine])
 const prior=merged.get(key)
 if(!prior){merged.set(key,lot);continue}
 for(const item of lot.items)prior.items.push(item)
 if(algaeGroup(lot))prior.mass+=lot.mass
 if(lot.node){prior.name=lot.name;prior.node=lot.node}
 }
 lab.hold=[...merged.values()]
}
function updateStore(){
 $('#harvest').disabled=!canEditBall(w)
 $('#storeRoom').textContent='共享仓库 · '+(w.lab.hold?.length||0)
 if(netMode&&!canEditBall(w))select(0)
}
function prepareNet(mode){
 dlg.close();select(0);netMode=mode;tool=-2
 if(mode.keys){
 document.body.classList.add('netting')
 $('#confirmNet').textContent=mode.batch?'确认投放':'确认收集'
 $('#editNet').textContent=mode.batch?'调整数量':'改选物种'
 clearCatch()
 }
 $('#net').classList.toggle('drop',!!mode.lot&&!mode.batch)
 $('#hint').textContent=mode.lot?'点选适生位置放入 '+lotTitle(mode.lot)+' · 右键取消':'左键旋转 · 右键拉网 · Esc 退出'
}
function availableLots(){
 const map=new Map()
 function add(base,a,node){
 const shine=!!a.shine,key=base+'-'+(node?.id??'base')+(shine?'-ice':'')
 if(!map.has(key))map.set(key,{base,key,node,shine,name:node?.name||subjectName(base),items:[]})
 map.get(key).items.push(a)
 }
 const branch=a=>a.novel?w.succ.novel?.find(n=>n.id===a.novel):null
 for(const a of w.plants)add('p'+plantType(a),a,branch(a))
 for(const a of w.web.patches)add('t'+a.k,a,branch(a))
 for(const a of creatures())add('a'+rootType(a),a,speciesOf(a).evidence?speciesOf(a):null)
 if(w.algae>0&&hasLake()){
 for(const a of w.succ.strains?.length?w.succ.strains:initialStrains())add('algae',a,branch(a))
 }
 return [...map.values()]
}
const algaeGroup=g=>g.base==='algae'
const decimal=n=>Number(n.toFixed(3))
function lotSize(g){
 return algaeGroup(g)?decimal(g.mass??g.items.reduce((n,a)=>n+a.share*w.algae,0))+' 藻量':g.items.length+({t:' 群',p:' 株',a:' 只'}[g.base[0]])
}
function harvestAdvice(g){
 const k=+g.base.slice(1),items=g.items,n=items.length
 const reasons=[]
 let stressed=0,crowded=0,hungry=0
 const risks=new Map()
 function problemAt(reason){
 stressed++
 risks.set(reason,(risks.get(reason)||0)+1)
 }
 if(algaeGroup(g)){
 if(plantStress(2)>.42)reasons.push('水温、水质或光照不适')
 if(w.algae>Math.max(12,w.waterArea*8*area())*.9&&wetOxygen()<75)reasons.push('藻量偏高，溶氧偏低')
 }else if(g.base[0]==='p'){
 for(const p of items){
 const m=micro(p)
 if(plantStress(k,p,m)>.42){
 const band=tolerances[7+k],temp=k===7?w.env.waterTemp:m.temp
 problemAt(inRange(temp,band[1],band[2])>0?'温度':k===7?'水质或光照':m.light<lightNeeds[k]?'光照': '水分或湿度')
 }
 if((p.rootLoad||0)>.65||((p.cover||0)>.65&&k!==5))crowded++
 }
 if(crowded>=Math.max(3,n*.25))reasons.push(crowded+' 株根系拥挤或遮阴过强')
 }else if(g.base[0]==='t'){
 for(const a of items){
 const [why,risk]=webSite(k,a)
 if(risk>.42)problemAt(why)
 if(a.hungry>=1)hungry++
 }
 if(hungry)reasons.push(hungry+' 群持续缺食')
 if(webMass(k)>Math.max(1.6,.8*limits().tiny[k]))reasons.push('同类群生物量接近承载上限')
 }else{
 for(const a of items){
 const fit=habitatFit(a)
 if(fit.risk>.42)problemAt(fit.reason)
 }
 const [grass,rabbits,foxes,fish,ducks,deer]=stats()
 const count=[rabbits,foxes,fish,ducks,deer],root=kind(items[0])
 const cap=limits().animal[root]
 if(count[root]>Math.max(1,Math.ceil(cap)))reasons.push(['草量不足以支撑兔群','狐狸相对兔群过多','鱼群超过水域承载量','鸭群密度偏高','鹿群密度偏高'][root])
 if(root===2&&fish>1&&w.algae<fish)reasons.push('每条鱼可用藻量不足 1')
 }
 if(stressed)reasons.unshift(stressed+'/'+n+' 环境不适 · '+[...risks].sort((a,b)=>b[1]-a[1])[0][0])
 return reasons
}
function collectPanel(prev){
 if(!canEditBall(w))return
 limits(true);const groups=availableLots().map(g=>({...g,reasons:harvestAdvice(g)})).sort((a,b)=>b.reasons.length-a.reasons.length)
 const cards=groups.map((g,i)=>'<label class="offer catchCard'+(g.shine?' iceLot':'')+'"><input type="checkbox" data-net="'+i+'" '+(prev?.has?.(g.key)?'checked':'')+'>'+plate(g.base,g.shine)+'<b>'+(g.node?'✦ ':'')+escapeText(lotTitle(g))+' · '+lotSize(g)+'</b>'+(g.reasons.length?'<span class="caution">建议疏减 · '+g.reasons.join('，')+'</span>':'<span>暂无疏减建议</span>')+'</label>').join('')
 wide('收集 · '+w.name,'<p>可多选。优先列出受环境或资源限制的种群。建议仅供参考，尽量保留繁殖个体。</p><div id="netChoices"><button id="suggestOnly">仅选推荐</button> <button id="checkAll">全选</button> <button id="clearChecks">清空</button></div><div class="offerGrid">'+cards+'</div>'+(groups.length?'':'暂无可以收集的种群。'),{开始拉网:()=>prepareNet({keys:chosen()}),共享仓库:storePanel})
 const boxes=[...all('[data-net]')],go=$('#actions button')
 function chosen(){return new Set(boxes.filter(b=>b.checked).map(b=>groups[b.dataset.net].key))}
 function sync(){const n=chosen().size;go.disabled=!n;go.textContent='开始拉网 · '+n+' 种'}
 function mark(fn){boxes.forEach((b,i)=>b.checked=fn(groups[i]));sync()}
 boxes.forEach(b=>b.onchange=sync)
 $('#suggestOnly').disabled=!groups.some(g=>g.reasons.length)
 $('#suggestOnly').onclick=()=>mark(g=>g.reasons.length>0)
 $('#checkAll').onclick=()=>mark(()=>true)
 $('#clearChecks').onclick=()=>mark(()=>false)
 sync()
}
function tagOf(node){
 if(!node.tag){w.lab.nextTag=(w.lab.nextTag||0)+1;node.tag=w.lab.nextTag}
 return node.tag
}
function refreshStock(){
 invalidateGarden();plants();redraw=true;w.env.initial=ledger();hud();save('auto')
}
function castNet(e,x,y){
 if(!canEditBall(w))return select(0)
 if(netMode.lot){
 const ray=new T.Raycaster();ray.setFromCamera({x,y},cam)
 const p=ray.intersectObjects(hasLake()?[ground,lake]:[ground])[0]?.point
 if(!p||p.x*p.x+p.z*p.z>=19.2)return toast('请点选球内合适的位置')
 return releaseLot(netMode.lot,p)
 }
}
function clearCatch(){
 if(!netMode?.keys)return
 wrapCatch([]);netMode.projection=null;netMode.bounds=null;netMode.preview=[];netMode.drag=null
 netNode().hidden=true;$('#confirmNet').disabled=true
 clearDropMarkers()
 if(netMode.batch){
 netMode.plan=[];netMode.count=0
 $('#catchInfo').textContent=lotTitle(netMode.lot)+' · '+amountLabel(netMode.lot,netMode.amount)+'　左键旋转 · 右键拖选投放区域 · 绿可投，红禁投'
 return
 }
 $('#catchInfo').textContent='已选 '+netMode.keys.size+' 种 · 左键旋转 · 右键拖网，松开预览'
}
function beginCatch(e){
 if(netMode.drag)return
 clearCatch()
 netMode.drag={x:e.clientX,y:e.clientY,id:e.pointerId}
 view.setPointerCapture(e.pointerId)
}
function stretchCatch(e){
 const d=netMode.drag
 if(!d||d.id!==e.pointerId)return
 const left=Math.min(d.x,e.clientX),top=Math.min(d.y,e.clientY),width=Math.abs(d.x-e.clientX),height=Math.abs(d.y-e.clientY)
 const n=netNode()
 n.hidden=width<6||height<6
 redraw=true;netMode.bounds=n.hidden?null:{left,top,right:left+width,bottom:top+height}
 Object.assign(n.style,{left:left+'px',top:top+'px',width:width+'px',height:height+'px'})
}
function endCatch(e){
 if(netMode.drag?.id!==e.pointerId)return
 stretchCatch(e);netMode.drag=null
 if(!netMode.bounds)return clearCatch()
 netMode.projection=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
 if(netMode.batch)return previewDrop()
 const preview=netMode.preview=previewCatch(netMode.keys,netMode.bounds)
 wrapCatch(preview);$('#confirmNet').disabled=!preview.length
 $('#catchInfo').textContent=preview.map(g=>lotTitle(g)+' '+lotSize(g)+(g.all?'（全部）':'')).join('　')||'网内没有勾选的物种，请重新拖动'
}
function previewCatch(keys,rect){
 const vec=new T.Vector3(),canvas=view.getBoundingClientRect(),out=[]
 let fraction
 for(const group of availableLots()){
 if(!keys.has(group.key))continue
 const {base}=group
 function inside(a){
 let u=a.x,z=a.z,h=.08
 if(!algaeGroup(group)){
 if(base[0]==='t'){const p=patchPose(a,clock);u=p.x;z=p.z;h=p.y}
 else if(base[0]==='p')h=robotFloor(u,z)+.06
 else{const p=poses.get(a);u=p?.sx??u;z=p?.sz??z;h=a.wild&&a.k!==2?.08:robotFloor(u,z)+.2}
 }
 vec.set(u,Math.max(hasLake()?.084:-2,robotFloor(u,z))+.014,z).project(cam)
 const x=canvas.left+(1+vec.x)*canvas.width/2,y=canvas.top+(1-vec.y)*canvas.height/2
 return x>=rect.left&&x<=rect.right&&y>=rect.top&&y<=rect.bottom
 }
 if(algaeGroup(group)){
 fraction??=w.cells.filter(inside).length/Math.max(1,w.cells.length)
 const mass=group.items.reduce((sum,a)=>sum+a.share*w.algae*fraction,0)
 if(mass>=.001)out.push({...group,mass,fraction,all:fraction===1})
 }else{
 const items=group.items.filter(inside)
 if(items.length)out.push({...group,items,all:items.length===group.items.length})
 }
 }
 return out
}
function confirmCatch(){
 if(!netMode?.preview?.length||!canEditBall(w))return
 const caught=new Set(),lots=[]
 const before=w.algae
 let removed=0
 for(const g of netMode.preview){
 const lot={base:g.base,name:g.name,shine:g.shine,from:w.name,originId:w.stockOrigin,items:g.items}
 if(algaeGroup(g)){
 // Calculate every strain against the same pre-catch mass, then normalize once.
 if(!w.succ.strains?.length)w.succ.strains=g.items
 lot.items=g.items.map(a=>({...a,mass:before*a.share*g.fraction}))
 lot.mass=g.mass;removed+=lot.mass
 for(const a of g.items)a.share*=1-g.fraction
 }else for(const a of g.items)caught.add(a)
 if(g.node){tagOf(g.node);lot.node={...g.node,history:[]}}
 lots.push(lot)
 }
 if(removed){
 w.algae=before-removed<1e-9?0:before-removed
 if(!w.algae)w.succ.fixedAlgae=0
 w.succ.strains=w.algae?w.succ.strains.filter(a=>a.share>0):[]
 for(const a of w.succ.strains){a.share*=before/w.algae;a.b=a.share*w.algae}
 }
 for(const key of ['plants','animals','pond'])w[key]=w[key].filter(a=>!caught.has(a))
 w.web.patches=w.web.patches.filter(a=>!caught.has(a))
 const receipt=lots.map(g=>lotTitle(g)+' '+lotSize(g)).join('、')
 stockpile().push(...lots);mergeStock()
 select(0);note('入库 '+receipt);refreshStock();toast(lots.length+' 种已进入共享仓库')
}
document.getElementById('confirmNet').onclick=()=>netMode?.batch?confirmDrop():confirmCatch()
document.getElementById('cancelNet').onclick=()=>select(0)
document.getElementById('editNet').onclick=()=>{if(netMode.batch)return storePanel(netMode.lot,netMode.amount);const keys=netMode.keys;select(0);collectPanel(keys)}
window.addEventListener('resize',clearCatch)
// Fractional proceeds are accumulated in thousandths. Never round each catch up.
const lotAmount=g=>algaeGroup(g)?g.mass:g.items.length
const amountLabel=(g,n)=>decimal(n)+(algaeGroup(g)?' 藻量':({t:' 群',p:' 株',a:' 只'}[g.base[0]]))
function saleValue(lot,count=lotAmount(lot)){
 const k=+lot.base.slice(1),price=itemInfo(lot.base)[1]
 const pack=algaeGroup(lot)?12:lot.base[0]==='p'?(k===0||k===3||k===4?8:[1,6,8,9].includes(k)?1:5):1
 return Math.floor(price*count*(lot.node?650:350)/pack)
}
// Split each strain in proportion, retaining unrounded mass in the save.
function takeAlgae(g,n){
 const fraction=n/g.mass
 const items=g.items.map(a=>({...a,mass:a.mass*fraction}))
 if(n>=g.mass)g.items=[]
 else for(const a of g.items)a.mass*=1-fraction
 g.mass-=n
 return items
}
function storePanel(focus,selected){
 select(0);mergeStock()
 const list=stockpile()
 wide('共享仓库 · '+list.length+' 批','<div class="career">储备金 ◆ '+w.lab.reserve+'　待结算 ◆ '+(w.lab.carry||0)/1000+'</div><p>选择数量后投放或出售。批量投放时右键拖选区域，确认后仅扣除成功放入的数量。普通种按采购价 35% 折算，新种 65%，不足 1 点累计结算。</p>'+(!list.length?'<p>仓库为空。点击收集，选择球内物种。</p>':'')+list.map((g,i)=>{
 const title=escapeText(lotTitle(g))
 return '<section class="crate'+(g.shine?' iceLot':'')+'">'+plate(g.base,g.shine)+'<div class="crateIntro"><strong>'+(g.node?'✦ ':'')+title+'</strong><br>'+lotSize(g)+' · '+escapeText(g.from)+'</div><div class="stockPicker"><input type="range" aria-label="'+title+'数量滑条"><div><input type="number" aria-label="'+title+'操作数量"><span>'+amountLabel(g,0).slice(1)+'</span><button class="stockAll">全部</button></div></div><div class="stockActions"><button data-drop="'+i+'" '+(!canEditBall(w)?'disabled':'')+'></button><button data-sell="'+i+'"></button></div></section>'
 }).join(''),canEditBall(w)?{收集:collectPanel}:{})
 all('.crate').forEach((row,i)=>{
 const g=list[i],max=lotAmount(g),unit=algaeGroup(g)?.001:1
 const range=row.querySelector('[type=range]'),number=row.querySelector('[type=number]'),drop=row.querySelector('[data-drop]'),sell=row.querySelector('[data-sell]')
 let n
 for(const el of [range,number]){el.min=unit;el.max=decimal(max);el.step=unit}
 function change(value,editing=false){
 const rounded=clamp(Math.round(value/unit)*unit,unit,decimal(max))
 n=rounded>=decimal(max)?max:rounded
 range.value=decimal(n)
 if(!editing)number.value=decimal(n)
 drop.textContent=algaeGroup(g)||n>1?'批量投放':'点选放入'
 sell.textContent='出售 ◆ '+saleValue(g,n)/1000
 drop.disabled=!canEditBall(w)
 sell.disabled=saleValue(g,n)===0
 }
 range.oninput=()=>change(range.valueAsNumber)
 number.oninput=()=>{if(number.value&&number.validity.valid)change(number.valueAsNumber,true);else drop.disabled=sell.disabled=true}
 number.onchange=()=>change(number.valueAsNumber||unit)
 number.onblur=()=>change(n)
 row.querySelector('.stockAll').onclick=()=>change(max)
 change(g===focus?selected:max)
 if(g===focus)row.scrollIntoView({block:'nearest'})
 drop.onclick=()=>{if(canEditBall(w))prepareNet(n===1&&!algaeGroup(g)?{lot:g}:{lot:g,batch:true,amount:n,keys:new Set()})}
 sell.onclick=()=>{
 const qty=n,price=saleValue(g,qty)
 modal('确认出售？',escapeText(lotTitle(g))+' · '+amountLabel(g,qty)+'，将结算 ◆ '+price/1000+'。剩余 '+amountLabel(g,max-qty)+'。出售后无法取回。',{确认出售:()=>{
 if(list!==stockpile()||list[i]!==g||lotAmount(g)<qty||!price)return
 const total=(w.lab.carry||0)+price
 w.lab.reserve+=Math.floor(total/1000);w.lab.carry=total%1000
 if(algaeGroup(g))takeAlgae(g,qty);else g.items.splice(0,qty)
 if(!g.items.length)list.splice(i,1)
 note('出售 '+lotTitle(g)+' '+amountLabel(g,qty)+' · ◆ '+price/1000);hud();save('auto');storePanel()
 },回仓库:()=>storePanel(g,qty)})
 }
 })
}

function dropSpace(g,q=limits(true)){
 const k=+g.base.slice(1)
 if(algaeGroup(g))return Math.max(0,Math.floor((Math.max(12,w.waterArea*8*area())*1.2-w.algae)*1000)/1000)
 if(g.base[0]==='p')return Math.max(0,q.totalPlants-w.plants.length)
 if(g.base[0]==='t')return Math.max(0,Math.min(patchCapacity()-w.web.patches.length,q.limit[k]-q.patches[k]))
 const i=k>=5?k-5:k
 return Math.max(0,q.stock[i]-q.pop[i]-(i<2?q.pop[i+5]:0))
}
// Randomized terrain samples, projected with the same camera as the drag overlay.
function previewDrop(){
 const {lot:g,bounds:r,amount,projection}=netMode,canvas=view.getBoundingClientRect()
 const cap=dropSpace(g),limit=Math.min(amount,cap),alga=algaeGroup(g),plant=g.base[0]==='p'
 const points=[],plan=[],v=new T.Vector3(),lakeOn=hasLake()
 const step=plant?.082:.14
 if(limit>0)for(let i=-4.38;i<4.38;i+=step)for(let j=-4.38;j<4.38;j+=step){
 const x=i+Math.random()*step,z=j+Math.random()*step
 if(x*x+z*z>=19.2)continue
 const y=Math.max(lakeOn?.084:-2,robotFloor(x,z))+.014
 v.set(x,y,z).applyMatrix4(projection)
 const sx=canvas.left+(v.x+1)*canvas.width/2,sy=canvas.top+(1-v.y)*canvas.height/2
 if(sx>=r.left&&sx<=r.right&&sy>=r.top&&sy<=r.bottom)points.push({x,y,z})
 }
 // Spatial buckets keep spacing checks local even for hundreds of placements.
 const grid=new Map(),cell=p=>Math.floor(p.x*2.9)+64*Math.floor(p.z*2.9)
 function occupy(p){
 const key=cell(p)
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
 const n=key+i*64+j
 if(!grid.has(n))grid.set(n,[])
 grid.get(n).push(p)
 }
 }
 if(plant)for(const a of w.plants)occupy(a)
 let tries=0
 const budget=points.length*3
 for(let index=0;index<g.items.length&&points.length&&plan.length<limit&&tries<budget;index++){
 const a=g.items[index],probe={items:[a]}
 const attempts=Math.min(points.length,Math.max(70,Math.ceil(points.length/Math.max(1,limit-index))))
 for(let j=0;j<attempts&&tries++<budget;j++){
 const ix=Math.floor(Math.random()*points.length),p=points[ix],near=grid.get(cell(p))||[]
 if(siteIssue(g.base,p,probe,near)||!plant&&near.some(b=>dist(b,p)<.16))continue
 plan.push({a,p});occupy({...p,k:a.k})
 points[ix]=points.at(-1);points.pop()
 break
 }
 if(alga)break
 }
 const count=alga?(plan.length?limit:0):plan.length
 netMode.plan=plan;netMode.count=count
 drawDropMarkers(plan)
 $('#confirmNet').disabled=!count
 const reason=!cap?'已达生态球容量上限':!count?'未找到适宜位置，请扩大或重选区域':cap<amount&&count===cap?'已达容量上限':'可重新框选'
 $('#catchInfo').textContent=lotTitle(g)+' · 已选 '+amountLabel(g,amount)+' · 可放 '+amountLabel(g,count)+' · 投放后库存 '+amountLabel(g,lotAmount(g)-count)+'　'+reason
}
function confirmDrop(){
 const {lot,plan,count}=netMode
 if(!canEditBall(w)||!stockpile().includes(lot)||!count||!plan?.length||count>lotAmount(lot)||count>dropSpace(lot))return clearCatch()
 deposit(lot,plan,count)
}
function localBranch(g){
 const k=+g.base.slice(1),animal=!algaeGroup(g)&&g.base[0]==='a'
 if(!g.node&&!animal)return
 const list=animal?w.evo.nodes:(w.succ.novel??=[])
 let n=g.node?list.find(a=>a.tag===g.node.tag):list.find(a=>k<5?a.id===k:a.intro===k-5)
 if(n)return n.id
 // Imported discoveries are references, not a second publishable discovery.
 const id=animal?list.length:1+list.length
 if(animal){
 const intro=k>=5?k-5:undefined,root=intro==null?k:introductions[intro].k
 n={...g.node,id,name:g.name,root,parent:g.node?root:null,intro,day:Math.floor(w.day)+1,since:Math.floor(w.day),seen:true,peak:0,maxGen:0,births:0,history:[],original:g.items[0].dna.slice(),published:true,named:true}
 }else n={...g.node,id,day:Math.floor(w.day),published:true,imported:true,root:-id}
 list.push(n);return id
}
function releaseLot(g,p){
 const lots=stockpile()
 if(!canEditBall(w)||!lots.includes(g))return select(0)
 const k=+g.base.slice(1),a=g.items[0],plant=g.base[0]==='p',small=g.base[0]==='t',alga=algaeGroup(g)
 const issue=placementIssue(g.base,p);if(issue)return toast(issue)
 const water=alga|| (plant?k===7:small?aquaticTaxon(k):k===2||k===3)
 if(water?(!hasLake()||!wet(p.x,p.z)):!land(p.x,p.z))return toast(water?'请点击较深水面':'请选择陆地')
 if(plant&&(w.plants.length>=650||w.plants.some(t=>dist(p,t)<(a.k&&t.k?.32:.08))))return toast('此处太拥挤')
 if(small&&patchLimitReason(k))return toast(patchLimitReason(k))
 const qty=alga?Math.min(g.mass,dropSpace(g)):1
 if(qty<=0)return toast('已达投放上限')
 deposit(g,[{a,p}],qty)
}
function deposit(g,plan,qty){
 const lots=stockpile(),id=localBranch(g),plant=g.base[0]==='p',small=g.base[0]==='t'
 if(algaeGroup(g)){
 const portion=takeAlgae(g,qty)
 if(!w.succ.strains?.length&&w.algae>0)w.succ.strains=initialStrains()
 const strains=w.succ.strains??=[]
 const total=w.algae+qty
 for(const b of strains)b.share*=w.algae/total
 for(const b of portion){
 let dest=strains.find(r=>r.novel===id&&r.id===b.id)
 if(!dest&&strains.length>=24)dest=strains.find(r=>r.novel===id)
 if(!dest){
 dest={id:b.id||1,gen:b.gen||1,genes:b.genes||founder(90001,3),share:0,turn:b.turn||0,novel:id}
 strains.push(dest)
 }
 dest.share+=b.mass/total
 }
 w.succ.strains=strains;w.algae=total
 for(const b of strains)b.b=b.share*total
 }else{
 const moved=new Set()
 for(const {a,p} of plan){
 moved.add(a)
 a.x=p.x;a.z=p.z;a.id=small?++w.web.next:++w.id
 delete a.parent;delete a.donor;delete a.range204;delete a.prev20;delete a.eggHost204
 if(a.winter204==='卵'&&a.k===1)a.eggHost204=nearest(a,w.plants,aphidHost,1.55)?.id
 if(plant||small){
 a.novel=id
 if(plant){a.root=a.id;delete a.factor;delete a.rootLoad;w.plants.push(a)}
 else{a.family=a.id;delete a.lineage;w.web.patches.push(a)}
 }else{
 delete a.restHunt;delete a.mother;intentions.delete(a);a.sid=id;setupAnimal(a)
 if(a.brood){a.brood.sire.sid=id;delete a.brood.site}
 const s=w.evo.nodes[id];s.seen=true;s.extinct=null
 const group=a.wild?w.pond:w.animals
 group.push(a)
 }
 }
 g.items=g.items.filter(a=>!moved.has(a))
 }
 w.started=true;quotas.delete(w)
 if(!g.items.length)lots.splice(lots.indexOf(g),1)
 if(!g.items.length||netMode?.lot===g)select(0)
 const message='已放入 '+lotTitle(g)+' '+amountLabel(g,qty)+(g.items.length?' · 仓库剩余 '+lotSize(g):' · 本批已放完')
 dropFeedback204(algaeGroup(g)?'algae':g.base,plan?.[0]?.p)
 note(message);refreshStock();toast(message)
}
document.getElementById('harvest').onclick=collectPanel
document.getElementById('storeRoom').onclick=storePanel
document.getElementById('view').addEventListener('pointerleave',()=>{if(netMode?.lot)netNode().hidden=true})
