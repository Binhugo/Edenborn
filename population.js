// Field recommendations use the same land regions as mate search and feeding.
// Store only a short snapshot when the existing age summary is sampled.
function foxRange205(sid=null){
 const foxes=w.animals.filter(a=>a.k===1&&a.e>0&&(sid==null||a.sid===sid))
 const adults=foxes.filter(a=>stageOf(a)==='成年')
 const pair=adults.some((a,i)=>adults.some((b,j)=>j>i&&b.sid===a.sid&&connected(a,b)))
 let total=0,available=0,alternatives=false,young=0
 const regions=new Set(foxes.map(a=>zone(a,false)))
 regions.delete(0)
 // Before the first introduction, only count the largest connected group.
 const herds=new Map()
 for(const a of w.animals)if(!a.k&&a.e>0){
  total++
  const region=zone(a,false)
  if(!region||foxes.length&&!regions.has(region))continue
  const n=herds.get(region)||{count:0,young:0}
  n.count++
  if(stageOf(a)==='幼年'||stageOf(a)==='亚成年')n.young++
  herds.set(region,n)
 }
 for(const herd of herds.values()){
  if(foxes.length){available+=herd.count;young+=herd.young}
  else if(herd.count>available){available=herd.count;young=herd.young}
 }
 if(foxes.length)alternatives=w.web.patches.some(a=>smallPrey205(a)&&a.b>.15&&regions.has(zone(a,false)))
 const log=w.resources20||[]
 const past=log.length>=4?log[0][2]:0
 const falling=past>=5&&total<=past*.7&&log.at(-1)[2]<past&&log.at(-2)[2]<past
 const empty=!!w.landCore&&w.landCore<.83&&!w.plants.some(a=>!a.k&&!isAquatic(a)&&a.b>.15&&a.x*a.x+a.z*a.z>(4.38*w.landCore)**2)
 return {total,available,young,hunters:foxes.length,alternatives,empty,decline:falling?[past,log.length-1]:null,split:adults.length>=2&&!pair}
}
function huntingAdvice205(f){
 if(!f)return ''
 if(f.split)return '现有成狐没有可相遇的同分支配偶。打开生态图层，检查隔离带或水道是否切断活动区。'
 if(!f.hunters&&f.hunters!=null&&f.total>f.available&&f.available<Math.max(6,f.total*.66))return '兔群分散在不同陆块，最大一群只有 '+f.available+' 只。先连通草地，再考虑引入狐狸。'
 if(f.total>f.available&&f.available<Math.max(6,f.total*.66))return '全球有 '+f.total+' 只兔，只有 '+f.available+' 只与狐狸在连通陆地上。先疏通草地，暂缓加狐。'
 if(f.decline)return '最近 '+f.decline[1]+' 天兔群从 '+f.decline[0]+' 只降至 '+f.total+' 只。先保留幼兔、恢复草场，等数量回升再加狐。'
 if(f.empty)return '扩建区还缺可食地被。沿原草场向外分片种草，等幼兔出现后再考虑加狐。'
 if(!f.available&&f.alternatives)return '可取食小型猎物，但没有可达的兔群。先恢复草地和兔群，观察能量能否回升。'
 return ''
}
// Counts are per lineage. Capacity is shared by lineages of the same animal type.
function population194(){
 const groups=new Map(),all=creatures(),counts=[0,0,0,0,0],quota=limits(),caps=quota.breeding
 for(const a of all){
  const k=kind(a),id=a.sid
  counts[k]++
  if(!groups.has(id))groups.set(id,{id,k,name:speciesOf(a)?.name||kinds[k],ages:[0,0,0,0],ready:0,brood:0,loss:0,blocks:{},sensitive:0,stressCap:quota.foodStress194[k],cap:caps[k],seasonal:!!enabledLife(4)&&w.ctrl.seasons})
  const g=groups.get(id),stage=stageOf(a)
  g.ages[['幼年','亚成年','成年','老年'].indexOf(stage)]++
  const [,lo,hi]=tolerances[rootType(a)],shift=clamp((a.dna[3]-(k===5?1.38:k===6?.62:1))*16,-6,6)
  const temp=(k===2?w.env.waterTemp:localTemp(a))+shift
  if(temp>=lo&&temp<=hi&&(temp-2<lo||temp+2>hi))g.sensitive++
  if(a.brood)g.brood++
  if(enabledLife(32)&&a.age+(a.ageOffset||0)+3>=lifeSpan205(a))g.loss++
 }
 for(const a of all){
  const g=groups.get(a.sid),k=g.k
  g.total=counts[k]
  if(stageOf(a)!=='成年'||a.brood)continue
  let why=barrier194(a,k,g.cap,g.total)
  if(!why){
   const mate=partnerOf(a,a.wild?w.pond:w.animals)
   if(!mate)why='连通'
   else if(!closeMate194(a,mate))why='距离'
  }
  if(why)g.blocks[why]=(g.blocks[why]||0)+1
  else g.ready++
 }
 for(const g of groups.values())if(g.k===1)g.hunt205=foxRange205(g.id)
 return [...groups.values()]
}
function advice194(g){
 const k=g.k,r=lifeRules[k],young=g.ages[0]+g.ages[1],foods=['草丛','兔群','藻类和小型水生动物','藻类与水生无脊椎动物','草丛和嫩叶']
 const messages=[]
 if(g.loss)messages.push('未来 3 天内有 '+g.loss+' 只将达到寿命上限，优先保留年轻个体。')
 const habitat=k===1?huntingAdvice205(g.hunt205):''
 if(habitat)messages.push(habitat)
 if(k===1&&!habitat&&g.hunt205?.hunters&&g.total>g.stressCap&&!g.brood&&!young){
  const f=g.hunt205
  messages.push('可达兔群 '+f.available+' 只，其中幼兔和亚成兔 '+f.young+' 只。食物余量偏低，先恢复草场，暂停加狐。')
 }else if(g.total>=g.cap&&!habitat){
  if(young||g.brood)messages.push('已有幼体或正在繁殖，先暂停投放，观察'+foods[k]+'能否恢复。')
  else if(g.total===g.cap&&!g.loss&&g.ages[2]>=2)messages.push('当前数量已合适，无需加放。')
  else messages.push('当前 '+g.total+' 只，繁殖参考容量 '+g.cap+' 只。先恢复'+foods[k]+'，避免继续加放。')
 }
 if(g.brood)messages.push((k===2||k===3?'孵化中':'孕育中')+' '+g.brood+' 只，预留食物和幼体空间。')
 if(g.ages[2]<2&&!(k===1&&(habitat||g.total>g.stressCap))){
  const need=(2-g.ages[2])+' 只同分支成体'
  messages.push('缺少'+need+'。'+(young?'保留幼体，等幼体成熟后再观察。':g.total<g.cap?'从仓库补入'+need+'。':'腾出空间后补充同分支配偶。'))
 }else if(g.ages[2]>=2&&!g.ready&&!habitat){
  const reason=Object.keys(g.blocks).sort((a,b)=>g.blocks[b]-g.blocks[a])[0]
  const hint={'季节':'等待'+r.seasons.map(i=>seasons[i].name).join('、')+'季繁殖窗口。','水温':'锦鲤繁殖需水温至少 18 °C，先观察昼夜水温。','水面':'恢复湖面，再布置湿岸。','压力':'','环境压力':'查看个体主要限制，调整局部温湿度或溶氧。','能量':'能量不足，在活动区恢复'+foods[k]+'。','饮水':'疏通通往湖岸的路线。','浅水':'保留连通浅水区供锦鲤产卵。','湿岸':'为绿头鸭保留可达的浅水湿岸。','恢复期':'等待产后恢复，避免立即补投。','距离':'有可达配偶，尚未靠近，先观察求偶移动。','连通':'检查隔离带、地形连通性与同伴的环境压力。'}[reason]
  if(hint)messages.push(hint)
 }
 if(g.legacyPair)return '旧版年龄快照，配对条件已更新。'
 if(!messages.length)messages.push(young?'已有后备幼体，保持食源和隐蔽空间。':'当前具备配对条件，继续观察幼体能否存活。')
 return messages.slice(0,2).join('')
}
function popCards194(current,initial,roster){
 if(!current)return ''
 const list=current.slice()
 for(const a of initial||[])if(!list.some(g=>g.id===a.id))list.push({...a,gone:true})
 if(!list.length)return ''
 const size=g=>g.ages.reduce((x,y)=>x+y,0)
 const cards=list.map(g=>{
  const old=initial?.find(a=>a.id===g.id),r=lifeRules[g.k],n=size(g),name=escapeText(g.name)
  if(g.gone)return '<section><b>'+name+' · '+n+' → 0</b><p>起点成体 '+old.ages[2]+' 只。'+escapeText(advice194(old))+'</p></section>'
  const label=g.legacyPair?'旧档记录':g.ready?'可发起配对 '+g.ready+' 只':g.brood?'孕育或孵化中':'暂未满足配对条件'
  const window=g.seasonal?r.seasons.map(i=>seasons[i].name).join('、')+'季':'不限季节'
  return '<section><b>'+name+' · '+(old?size(old)+' → ':'')+n+'</b><strong>'+label+'</strong><div class="ageBar">'+g.ages.map((a,i)=>'<i style="flex:'+Number(a)+'"></i>').join('')+'</div><div>幼年 '+g.ages[0]+'　亚成年 '+g.ages[1]+'　成年 '+g.ages[2]+'　老年 '+g.ages[3]+'</div><div>同类数量 / 繁殖容量 '+g.total+' / '+g.cap+'</div><p>'+escapeText(advice194(g))+'</p>'+(roster?'<small>'+r.adult+' 天成熟 · '+window+' · '+(g.k===2||g.k===3?'孵化':'孕期')+'约 '+(g.k===4&&g.seasonal?12:r.term)+' 天 · 恢复 '+r.rest+' 天</small>':'')+'</section>'
 }).join('')
 const risk=list.find(g=>g.gone||g.loss||(!g.brood&&g.ages[2]<2))
 return '<details class="age194" '+(roster?'open':'')+'><summary>年龄与繁殖 · '+(risk?escapeText(risk.name)+(risk.gone?'已消失':risk.loss?'临近寿限':'配偶不足'):list.length+' 个种群')+'</summary><div class="ageGrid">'+cards+'</div><p>按分支统计。色条从左至右对应四个年龄段。可配数仅表示采样时可发起配对的成体，不能保证繁殖成功。时间为球内日。</p></details>'
}
function balance194(g){
 const rows=g.rows,first=rows[0],last=rows.at(-1)
 if(last[0]-first[0]<40)return '<p class="muted">全程回看 · 观测满一天后汇总</p>'
 const risks=[],caution=[]
 if(g.minAir<17)risks.push('最低气氧 '+g.minAir.toFixed(1)+'%')
 if(g.minWet!=null&&g.minWet<55)risks.push('最低溶氧 '+g.minWet.toFixed(1)+'%')
 if(first[2]!=null&&last[2]==null)risks.push('水面消失')
 for(const k of [3,4,5,6,7,17,21,22]){
  if(!first[k])continue
  const low=Math.min(...rows.map(r=>r[k]))
  if(low<first[k]*.5)(last[k]<first[k]*.5?risks:caution).push(metrics193[k]+' '+first[k]+' → 最低 '+low+' → '+last[k])
 }
 // Count only the last uninterrupted window. Early assistance may
 // have resumed, particularly in older traces.
 let clean=rows.length
 while(clean>0&&rows[clean-1][19]===0)clean--
 const span=clean<rows.length?day193(last[0]-rows[clean][0]):0
 const animals=g.current194||[],stress=[],seen=new Set()
 for(const a of animals){
  if(!seen.has(a.k)&&a.stressCap<a.cap&&a.stressCap<=a.total){
   stress.push(kinds[a.k]+'食源减少两成时，繁殖容量 '+a.cap+' → '+a.stressCap+'，现有 '+a.total+' 只。优先保留食源。')
  }
  if(a.sensitive)stress.push(a.name+'有 '+a.sensitive+' 只在当地温度升或降 2 °C 时可能越出适温范围。检查昼夜温差。')
  if(a.ages[2]===2)stress.push(a.name+'仅有两只成体，失去任意一只都会暂停新配对。')
  seen.add(a.k)
 }
 const report=animals.length?'<details><summary>抗扰估算 · '+(stress.length?stress.length+' 项敏感条件':'暂无额外提示')+'</summary>'+stress.map(v=>'<p>'+escapeText(v)+'</p>').join('')+'<small>按最近一次动物采样逐项估算。仅改变食源、局部温度或移除单个配偶，不推算连锁反应。</small></details>':''
 const title=risks.length?'存在风险':caution.length?'回升中':animals.some(a=>!a.brood&&(a.ages[2]<2))?'关注代际更新':'未见明显失稳'
 return '<div class="balance194"><b>全程回看 · '+title+'</b>　末段辅助功率为零 '+span+' 天'+(risks.length?'<p>'+escapeText(risks.join('，'))+'</p>':'')+(caution.length?'<p>较低谷回升 · '+escapeText(caution.join('，'))+'</p>':'')+'<small>回看历次氧气低谷和主要种群减半的记录。'+(span<3?'零辅助不足 3 天，暂不能判断长期自维持能力。':'继续核对食源与代际更新。')+'</small>'+report+'</div>'
}

// Photographs live outside the simulation and the JSON save.
function photoDB194(action,value){
 return new Promise((resolve,reject)=>{
  const open=indexedDB.open('habitat.photos194',1)
  open.onupgradeneeded=()=>open.result.createObjectStore('shots',{keyPath:'id',autoIncrement:true})
  open.onerror=()=>reject(open.error)
  open.onsuccess=()=>{
   const db=open.result,tx=db.transaction('shots',action==='list'?'readonly':'readwrite'),store=tx.objectStore('shots')
   const rows=[]
   if(action==='list'){
    const cursor=store.openCursor(value?IDBKeyRange.upperBound(value,true):null,'prev')
    cursor.onsuccess=()=>{const c=cursor.result;if(c){rows.push(c.value);if(rows.length<7)c.continue()}}
   }else if(action==='save')store.add(value)
   else store.delete(value)
   tx.oncomplete=()=>{db.close();resolve(rows)}
   tx.onabort=()=>{db.close();reject(tx.error)}
  }
 })
}
function photo194(){
 const original=scenic
 let image
 try{
  if(!original){scenic=true;arms.visible=false}
  render(clock)
  const canvas=document.createElement('canvas'),scale=Math.min(1,1600/view.width)
  canvas.width=Math.round(view.width*scale);canvas.height=Math.round(view.height*scale)
  const ctx=canvas.getContext('2d'),bg=ctx.createLinearGradient(0,0,0,canvas.height)
  bg.addColorStop(0,waterView?'#368e96':'#9ab7cc');bg.addColorStop(1,waterView?'#0c4054':'#e7efda')
  ctx.fillStyle=bg;ctx.fillRect(0,0,canvas.width,canvas.height)
  ctx.drawImage(view,0,0,canvas.width,canvas.height)
  image=canvas.toDataURL('image/jpeg',.91)
 }catch{toast('拍照失败，请检查浏览器图形支持。');return}
 finally{if(!original){scenic=false;arms.visible=waterView;redraw=true}}
 const target=watchAnimal||following?.a
 const name=target?(target.sid!=null?speciesOf(target)?.name:target.b!=null?webName(target.k):''):''
 const meta=w.name+' · 第 '+(1+Math.floor(w.day))+' 天 · '+(w.study.active?.name||modes[w.mode])+' · '+w.env.temp.toFixed(1)+' °C · 气氧 '+oxygen().toFixed(1)+'%'+(hasLake()?' · 溶氧 '+wetOxygen().toFixed(1)+'%':'')
 const shot={image,meta,title:name||w.name}
 photoDetail194(shot)
}
function photoDetail194(shot){
 const fresh=!shot.id
 wide(fresh?'记录观察':'研究照片','<img class="photo194" alt="生态球观察照片" src="'+shot.image+'"><p>'+escapeText(shot.meta)+'</p>'+(fresh?'<input id="caption194" maxlength="60" aria-label="照片标题" value="'+escapeText(shot.title)+'"><button class="go" id="keep194">保存到研究相册</button>':'<b>'+escapeText(shot.title)+'</b> <button id="remove194">删除照片</button>')+' <a download="生境观察.jpg" href="'+shot.image+'">导出 JPG</a><p id="photoHint194"></p>',{研究相册:album194})
 if(fresh)$('#keep194').onclick=async e=>{
  const b=e.currentTarget;b.disabled=true;shot.title=$('#caption194').value.trim()||shot.title
  try{await photoDB194('save',shot);if(b.isConnected&&dlg.open){dlg.close();toast('已存入科研手册 · 存档 · 研究相册')}}
  catch{b.disabled=false;if(b.isConnected)$('#photoHint194').textContent='本机保存失败，可直接导出 JPG。'}
 }
 else $('#remove194').onclick=()=>modal('确认删除这张照片？',escapeText(shot.title),{确认删除:async()=>{try{await photoDB194('remove',shot.id);album194()}catch{toast('删除失败')}} ,取消:()=>photoDetail194(shot)})
}
async function album194(cursor){
 if(typeof cursor!=='number')cursor=undefined
 wide('研究相册','<p>照片仅保存在当前浏览器，不随游戏 JSON 导出。按 P 拍照，跟随观察时可记录物种。</p><div id="shots194">读取中…</div>',{研究档案:()=>library(3)})
 const box=$('#shots194')
 try{
  const list=await photoDB194('list',cursor)
  if(!box.isConnected||!dlg.open)return
  box.innerHTML=list.slice(0,6).map((s,i)=>'<button data-shot194="'+i+'"><img class="photo194" src="'+s.image+'" alt=""><b>'+escapeText(s.title)+'</b><small>'+escapeText(s.meta)+'</small></button>').join('')||'还没有照片'
  box.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>photoDetail194(list[i]))
  if(cursor){const b=document.createElement('button');b.textContent='回到最新';b.onclick=()=>album194();box.append(b)}
  if(list.length>6){const b=document.createElement('button');b.textContent='更早的照片';b.onclick=()=>album194(list[5].id);box.append(b)}
 }catch{box.textContent='无法访问本机相册，请检查浏览器存储权限。'}
}
