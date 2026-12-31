// Local contract checks only. No external accounts, writes or network.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const url=require('node:url').pathToFileURL(require('node:path').join(__dirname,'h5','index.html')).href
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await browser.newPage({viewport:{width:844,height:390},hasTouch:true})
  p.setDefaultTimeout(9000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.addInitScript(()=>{
   const log=window.tapLog=[]
   let data,save
   window.tap={
    openPrivacyContract(o){log.push('privacy');o.success()},
    env:{USER_DATA_PATH:'/sandbox'},
    getFileSystemManager:()=>({writeFile(o){data=o.data;o.success()},readFile(o){o.success({data})}}),
    getCloudSaveManager:()=>({
     getArchiveList(o){o.success({saves:save?[save]:[]})},getArchiveData(o){const reply=()=>o.success({filePath:o.targetFilePath});if(window.delay25)window.replies25.push(reply);else reply()},
     createArchive(o){save={uuid:'test',fileId:'a',...o.archiveMetaData};log.push('create');o.success()},updateArchive(o){log.push('update');o.success()}
    }),
    createAchievementManager:()=>({unlockAchievement(o){log.push(o.achievementId)}}),
    getLeaderboardManager:()=>({submitScores(o){log.push(o.scores);o.callback.onSuccess()},openLeaderboard(o){log.push(o.collection)}})
   }
  })
  await p.goto(url)
  await p.locator('.edenPrivacy').tap()
  for(const [width,height]of [[844,390],[667,375],[568,320],[390,844],[844,390]]){
   await p.setViewportSize({width,height})
   assert(await p.evaluate(()=>Array.from(document.querySelectorAll('.pf-header button')).every(e=>{
    const r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.height>=30
   })),'intro '+width)
  }
  await p.locator('#skip209').tap()
  await p.locator('[data-path25="skip"]').tap()
  const click=t=>p.locator('.edenServices button',{hasText:t}).first().tap()
  await p.evaluate(()=>{w.lab.rep=34;w.lab.edenBest=7;w.lab.edenFound=[1,2];w.lab.edenSealed=true;save('auto');library(2)})
  assert.deepEqual(await p.evaluate(()=>tapLog),['privacy'])
  await click('开启成绩同步')
  await click('硬核零辅助')
  const log=await p.evaluate(()=>tapLog)
  assert.deepEqual(log.find(Array.isArray).map(s=>s.score),[2,34,7])
  assert(log.includes('public')&&log.includes('sealed'),JSON.stringify(log))
  await click('同步已开启')
  await p.evaluate(()=>library(3))
  await click('载入云档')
  assert.match(await p.locator('.edenServices').innerText(),/还没有/)
  await click('备份到云端')
  await click('确认上传')
  await click('备份到云端')
  await click('确认覆盖')
  assert.deepEqual(await p.evaluate(()=>tapLog.filter(x=>['create','update'].includes(x))),['create'])
  await p.evaluate(()=>{paused=true;window.replies25=[];window.delay25=true;window.formal25=packStation()})
  await click('载入云档')
  await p.waitForSelector('.edenServices [role=status]:has-text("超时")',{timeout:22000})
  await click('载入云档')
  assert.equal(await p.evaluate(()=>replies25.length),2,'read lock survived timeout')
  await p.evaluate(()=>guide209.open())
  await p.locator('[data-lesson25="2"]').tap()
  await p.evaluate(()=>{for(const done of replies25)done()})
  await p.waitForTimeout(120)
  assert(await p.evaluate(()=>academy.active&&!dlg.open&&localStorage.getItem('habitat.10.auto')===formal25),'late cloud reply replaced the lesson')
  await p.locator('#acMenu').tap()
  await p.locator('#actions button:text-is("退出教学")').tap()
  const changed=await p.evaluate(()=>{
   const diff=(a,b,path)=>{
    if(JSON.stringify(a)===JSON.stringify(b))return []
    if(!a||!b||typeof a!=='object'||typeof b!=='object')return [[path,a,b]]
    return [...new Set([...Object.keys(a),...Object.keys(b)])].flatMap(k=>diff(a[k],b[k],path+'.'+k)).slice(0,10)
   }
   return diff(JSON.parse(formal25),JSON.parse(packStation()),'')
  })
  assert.deepEqual(changed,[],'unexpected changes on returning to station')
  await p.evaluate(()=>{window.delay25=false;library(3)})
  await click('载入云档')
  assert.match(await p.locator('dialog h2').innerText(),/确认载入/)
  assert.deepEqual(errors,[])
  console.log('PASS privacy, opt-in, 3 boards, achievement, empty cloud, upload, cooldown, timeout, retry, stale replies during practice, restore preview')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})