// TapTap H5. Nothing here is needed to run the local simulation.
const edenTap=(()=>{
 const api=globalThis.tap
 const manager=(key,arg)=>{try{return api?.[key]?.(arg)}catch{return null}}
 const ranks=manager('getLeaderboardManager'),ach=manager('createAchievementManager',{toastEnable:true})
 const cloud=manager('getCloudSaveManager'),fs=manager('getFileSystemManager'),dir=api?.env?.USER_DATA_PATH
 const canCloud=dir&&cloud?.getArchiveList&&cloud?.getArchiveData&&cloud?.createArchive&&cloud?.updateArchive&&fs?.readFile&&fs?.writeFile
 const lb=TAPTAP_CONFIG.LEADERBOARDS
 const boards=[lb.LB_7MDLXORSOET5SKDMUG,lb.YAZ2AIQ3IAKJ0LMPT1,lb.CSTT2L4QWVHAZ0RUMT]
 const medals=['SEEDLING','NOTES','FIRST_PAPER','CONTROL','DIVERSITY','BALANCE','BRANCH','CENTURY','PEER_REVIEW','SEALED'].map(k=>TAPTAP_CONFIG.ACHIEVEMENTS[k].displayId)
 const read=k=>{try{return localStorage.getItem('eb.tap.'+k)}catch{return null}}
 const write=(k,v)=>{try{localStorage.setItem('eb.tap.'+k,String(v))}catch{}}
 let consent=read('sync')==='yes',sending=0,lock=false,lastWrite=Number(read('last'))||0
 const sent=[0,0,0],attempts=new Map()
 const warn=()=>toast('平台服务暂不可用，本机进度保留')
 try{ach?.registerListener?.({onAchievementSuccess(){},onAchievementFailure(id){attempts.set(id,Date.now()+60000)}})}catch{}
 function sync(){
  if(!consent||!api||guide209.cinematic||globalThis.document?.body?.classList.contains('practice25'))return
  const now=Date.now()
  if(ranks?.submitScores&&now>=sending){
   const list=edenProgress.scores(w.lab,globes).map((score,i)=>({leaderboardId:boards[i],score})).filter((e,i)=>e.score>sent[i])
   if(list.length){
    sending=now+60000
    try{ranks.submitScores({scores:list,callback:{
     onSuccess(){for(const r of list){const i=boards.indexOf(r.leaderboardId);sent[i]=Math.max(sent[i],r.score)}sending=Date.now()+4000},
     onFailure(){sending=Date.now()+30000}
    }})}catch{}
   }
  }
  if(ach?.unlockAchievement){
   const earned=w.lab.badges.slice()
   if(w.lab.edenSealed||w.papers.some(p=>p.length>0&&p.discovery==null))earned.push(9)
   for(const i of earned){
    const id=medals[i]
    if(!id||attempts.get(id)>now)continue
    attempts.set(id,Infinity)
    try{ach.unlockAchievement({achievementId:id})}catch{attempts.set(id,now+60000)}
   }
  }
 }
 // getArchiveList, readFile and writeFile use success/fail. No overlapping
 // operations or automatic overwrites when switching devices.
 // The platform can suspend without sending a failure callback. A late reply
 // must not keep the next read locked or navigate out of a different screen.
 const call=(obj,method,opts={})=>new Promise((resolve,reject)=>{
  const deadline=Date.now()+15000
  let settled=false
  const expire=()=>finish(reject,{expired:true,uncertain:method==='createArchive'||method==='updateArchive'})
  const timer=setTimeout(expire,15000)
  function finish(send,value){
   if(settled)return
   settled=true;clearTimeout(timer);send(value)
  }
  const success=value=>Date.now()>=deadline?expire():finish(resolve,value)
  const fail=err=>finish(reject,err)
  try{obj[method]({...opts,success,fail})}catch(e){fail(e)}
 })
 const filename='edenborn_main'
 const current=async()=>{
  const result=await call(cloud,'getArchiveList')
  if(!Array.isArray(result?.saves))throw Error()
  return result.saves.find(s=>s.name===filename)
 }
 const summary=()=>globes.length+' 个生态球 · 第 '+(Math.floor(w.day)+1)+' 天 · '+w.papers.length+' 篇论文 · 威望 '+w.lab.rep
 async function task(status,fn){
  if(lock){status.textContent='正在处理上一次请求，请稍候。';return}
  lock=true;status.textContent='正在连接云端…'
  try{await fn()}catch(e){
   if(e?.expired)status.textContent=e.uncertain?'上传结果未确认。请先检查云档，再决定是否重试。':'连接超时。本机进度保留，可重新点按重试。'
   else status.textContent=e?.code==400001||e?.errCode==400001?'上传间隔至少 60 秒，请稍后再试。':'云端读写失败或档案不完整。本机进度未改变。'
  }
  finally{lock=false}
 }
 function live(el){return dlg.open&&el.isConnected&&!globalThis.document?.body?.classList.contains('practice25')}
 async function backup(el,old,body,label){
  const prior=await current()
  if(!live(el))return
  if(prior?.uuid!==old?.uuid||prior?.fileId!==old?.fileId||prior?.modifiedTime!==old?.modifiedTime){el.textContent='另一台设备更新了云档，请重新确认。';return}
  const seconds=Math.ceil((60000-Date.now()+lastWrite)/1000)
  if(seconds>0){el.textContent=seconds+' 秒后可以再次上传。';return}
  const path=dir+'/edenborn-write.json'
  await call(fs,'writeFile',{filePath:path,data:body,encoding:'utf8'})
  if(!live(el))return
  const opts={archiveMetaData:{name:filename,summary:label},archiveFilePath:path}
  lastWrite=Date.now();write('last',lastWrite)
  if(old)await call(cloud,'updateArchive',{...opts,archiveUUID:old.uuid})
  else await call(cloud,'createArchive',opts)
  el.textContent='已备份到 TapTap · '+label
 }
 async function transfer(upload,el){
  if(globalThis.document?.body?.classList.contains('practice25'))return
  const old=await current()
  if(!live(el))return
  if(old&&(!old.uuid||!old.fileId))throw Error()
  if(upload){
   const body=JSON.stringify({format:'biosphere-1',data:JSON.parse(packStation())}),label=summary()
   if(new Blob([body]).size>10000000){el.textContent='档案超过 10 MB，请使用本机导出。';return}
   el.textContent=(old?'将替换云档「'+old.summary+'」。':'将创建云档。')+'本次备份 · '+label+'　'
   const ok=document.createElement('button');ok.textContent=old?'确认覆盖云档':'确认上传'
   el.append(ok);ok.onclick=()=>task(el,()=>backup(el,old,body,label))
   return
  }
  if(!old){el.textContent='还没有云档，可以先在原设备备份。';return}
  const result=await call(cloud,'getArchiveData',{archiveUUID:old.uuid,archiveFileId:old.fileId,targetFilePath:dir+'/edenborn-read.json'})
  if(!live(el))return
  if(!result?.filePath)throw Error()
  const file=await call(fs,'readFile',{filePath:result.filePath,encoding:'utf8'})
  const obj=JSON.parse(file.data)
  if(obj?.format!=='biosphere-1')throw Error()
  if(live(el))previewImport(obj.data)
 }
 function privacy(){
  if(typeof api?.openPrivacyContract!=='function')return
  const b=document.createElement('button')
  b.type='button';b.className='edenPrivacy';b.textContent='隐私指引'
  b.onclick=()=>{
   const fail=()=>{b.textContent='指引暂不可用';setTimeout(()=>b.textContent='隐私指引',2500)}
   try{api.openPrivacyContract({success(){},fail})}catch{fail()}
  }
  return b
 }
 function intro(pause,onPause){
  const b=privacy()
  if(!b)return
  b.addEventListener('click',onPause,true);pause.before(b)
 }
 function panel(tab){
  const policy=[0,2,3].includes(tab)&&privacy()
  if(policy)$('#content')?.append(policy)
  if(!api||!(tab===2&&(ranks?.openLeaderboard||ach?.showAchievements)||tab===3&&canCloud))return
  const host=document.createElement('section');host.className='box edenServices'
  function button(text,fn){
   const el=document.createElement('button');el.textContent=text
   el.onclick=()=>{try{fn(el)}catch{warn()}};host.append(el)
  }
  if(tab===3&&canCloud){
   host.innerHTML='<h3>TapTap 云存档</h3><p>确认上传后，球站、论文、仓库和自定名称会备份至当前 TapTap 账号。请勿在名称中填写个人信息。每次上传至少间隔一分钟。本机自动存档独立保留。</p>'
   const el=document.createElement('p');el.role='status'
   button('备份到云端',()=>task(el,()=>transfer(true,el)))
   button('载入云档',()=>task(el,()=>transfer(false,el)))
   host.append(el)
  }else if(tab===2&&(ranks?.openLeaderboard||ach?.showAchievements)){
   host.innerHTML='<h3>TapTap · 科研记录</h3><p>开启后向 TapTap 提交已解锁的成就与三项成绩，关联当前账号，榜单公开展示个人最佳。关闭后停止上报，已有记录保留。</p>'
   button(consent?'同步已开启 · 关闭':'开启成绩同步',el=>{consent=!consent;write('sync',consent?'yes':'no');el.textContent=consent?'同步已开启 · 关闭':'开启成绩同步';sync()})
   if(ach?.showAchievements)button('平台成就',()=>ach.showAchievements())
   if(ranks?.openLeaderboard){
    const values=edenProgress.scores(w.lab,globes)
    const line=document.createElement('p')
    line.textContent='本档成绩 · 新种跨球去重。单次封闭中，仅计真实硬核、无辅助的连续整天。外部文件导入后从新增成绩起算。'
    host.append(line)
    ;['发现新物种','科研威望','硬核零辅助'].forEach((label,i)=>button(label+' · '+values[i]+[' 种',' 点',' 天'][i],()=>ranks.openLeaderboard({leaderboardId:boards[i],collection:'public',callback:{onSuccess(){},onFailure:warn}})))
   }
  }else return
  if(policy)host.append(policy)
  $('#content .gTabs')?.after(host)
 }
 // Coalesce autosave and manual saves. Never run network requests inside a tick.
 let queued=false
 function saved(){
  if(!api||!consent||queued)return
  queued=true;setTimeout(()=>{queued=false;try{sync()}catch{}},0)
 }
 return {panel,saved,intro}
})()
