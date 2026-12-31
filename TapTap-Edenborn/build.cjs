// Run from the game folder with node TapTap-Edenborn/build.cjs
// Keep platform-only code out of the original offline release and user saves.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const root=path.dirname(__dirname),stage=process.env.EDEN_STAGE==='1',dist=path.join(__dirname,stage?'phone-stage':'h5')
const read=file=>fs.readFileSync(path.join(root,file),'utf8')
const platform=file=>fs.readFileSync(path.join(__dirname,'src',file),'utf8')
function change(s,from,to){
 assert.equal(s.split(from).length,2,'Source changed. Check '+from.slice(0,45))
 return s.replace(from,()=>to)
}
const product=new Map()
const phoneFeatures=[['roam-phone','roam-build'],['tracking-phone','track-build'],['status-phone','status-build']]
 .filter(([page,hook])=>!stage||fs.existsSync(path.join(__dirname,hook+'.cjs'))&&['js','css'].every(ext=>fs.existsSync(path.join(__dirname,'src',page+'.'+ext))))
const adaptPhone=phoneFeatures.map(([,file])=>require('./'+file+'.cjs'))
let index=read('index.html')
assert(index.includes('2.5.0'))
for(const [,src] of index.matchAll(/<script src="([\w.-]+\.js)"><\/script>/g)){
 let s=read(src)
 if(src==='research.js'){
  s=change(s,'if(!a.used&&(supportLoad()>0||(w.env.exhaust||0)>a.exhaust))a.used=true',
 `const active=supportLoad()>0,gas=w.env.exhaust||0
 edenProgress.audit(a,active,gas)
 if(!a.used&&(active||gas>a.exhaust))a.used=true`)
 }
 if(src==='eco.js'){
  s=change(s,'w.streak=+(w.streak+dt).toFixed(3)','w.streak=+(w.streak+dt).toFixed(3);edenProgress.passed(w)')
  s=change(s,'verifyBranches(true);w.win=true','verifyBranches(true);w.win=true;w.lab.edenSealed=true')
 }
 if(src==='records.js'){
  s=change(s,'if(tab===0)guide209.bind()','if(!academy.active)edenTap.panel(tab);if(tab===0)guide209.bind()')
  s=change(s,'previewImport(obj.data)','validateStation(obj.data);edenProgress.imported(obj.data);previewImport(obj.data)')
 }
 if(src==='prologue209.js'){
  s=change(s,'active={end};pause.onclick','edenTap.intro(pause,()=>{if(!paused){toggle();paint()}});active={end};pause.onclick')
 }
 if(src==='eden.js')s=change(s,"'观察 · 拖动视角或滚轮缩放'","edenPhone.active?'单指旋转，双指缩放':'观察 · 拖动视角或滚轮缩放'")
 if(src==='garden-ui.js')s=change(s,'brush={...b};tool=-1','brush={...b};tool=-1;edenPhone.hint()')
 if(src==='collection.js')s=change(s,'netMode=mode;tool=-2','netMode=mode;tool=-2;edenPhone.hint()')
 if(src==='workbench.js'){
  s=change(s,'if(!fold&&innerWidth<=760','if(!edenPhone.active&&!fold&&innerWidth<=760')
  s=change(s,'if(remember)try{localStorage','edenPhone.panel(id,fold);if(remember&&!(edenPhone.active&&(id==="task"||id==="monitor")))try{localStorage')
  s=change(s,"let hidden=e.matches","if(edenPhone.active)return;let hidden=e.matches")
  s=change(s,' previewTray204(t)'," if(edenPhone.active)edenPhone.tray(t,i,force);previewTray204(t)")
  s=change(s,'if(i===trayIndex&&!force)', 'if(edenPhone.active)edenPhone.close();if(i===trayIndex&&!force)')
 }
 if(src==='guide209.js'){
  s=change(s,"if((enabled||w.study.active&&!node.hidden)&&innerWidth<=760)","if(edenPhone.active||(enabled||w.study.active&&!node.hidden)&&innerWidth<=760)")
  s=change(s,"mobile=innerWidth<=760","mobile=innerWidth<=760||matchMedia('(pointer:coarse)').matches")
  s=change(s,"return toast('在画面中央按住左键拖动，或滚动滚轮')","return toast(matchMedia('(pointer:coarse)').matches?'在岛上滑动转向，双指缩放':'在画面中央按住左键拖动，或滚动滚轮')")
  s=change(s,"'勾选物种后右拖拉网'","matchMedia('(pointer:coarse)').matches?'单指拉网，轻点增减':'勾选物种后右拖拉网'")
 }
 if(src==='play.js'){
  s=change(s," focus206.modal()", " if(edenPhone.active)phoneDialogs.clear(true);focus206.modal()")
  s=change(s," dlg.showModal();taskCue210.refresh()", " dlg.showModal();taskCue210.refresh();if(edenPhone.active)phoneDialogs.queue()")
  s=change(s,'if(!netMode?.keys&&!paused&&!dlg.open','if(!netMode?.keys&&!paused&&!dlg.open&&!edenPhone.panelOpen')
  s=change(s,' tool=i',' tool=i;edenPhone.hint()')
  s=change(s,'bindRelease()','bindRelease();edenPhone.bind()')
  s=change(s,' releaseHUD()',' releaseHUD();edenPhone.sync()')
  s=change(s,"function save(key){if(academy.active)return false;try{localStorage.setItem(storageBase210+'10.'+key,packStation());return true}catch{return false}}",
  `function save(key){
   if(academy.active)return false
   try{edenProgress.scores(w.lab,globes)}catch{}
   try{localStorage.setItem(storageBase210+'10.'+key,packStation())}catch{return false}
   edenTap.saved();return true
  }`)
 }
 for(const apply of adaptPhone)s=apply(src,s,change)
 product.set(src,s)
}
assert(product.has('records.js')&&product.size>38)
for(const f of ['habitat.mp3','meadow.mp3','moon.mp3','three.LICENSE'])product.set(f,fs.readFileSync(path.join(root,f)))
for(const f of ['tap-layout.css','tap-touch.css','tap-touch.js','lab.css'])product.set(f,read(f))
for(const f of ['ids.js','progress.js','services.js','phone.js','phone.css'])product.set(f,platform(f))
index=change(index,'initial-scale=1','initial-scale=1,viewport-fit=cover')
index=change(index,'</head>','<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 32 32%22%3E%3Ccircle fill=%22%23135f53%22 cx=%2216%22 cy=%2216%22 r=%2216%22/%3E%3Cpath fill=%22%23dcf299%22 d=%22M16 25Q13 7 26 6Q27 16 17 18V25M15 19Q5 18 6 9Q16 9 15 19%22/%3E%3C/svg%3E"><link rel="stylesheet" href="tap-layout.css"><link rel="stylesheet" href="tap-touch.css"><link rel="stylesheet" href="phone.css"><style>.edenServices button{margin:3px 6px 3px 0}.edenServices p{margin:.4em 0}.edenServices p:empty{display:none}.edenPrivacy{min-height:40px}#prologue209 .edenPrivacy{white-space:nowrap;padding:0 11px}@media(max-width:650px){#prologue209 .pf-header:has(.edenPrivacy) .pf-logo{font-size:0;gap:0}#prologue209 .pf-header:has(.edenPrivacy){gap:5px}#prologue209 .edenPrivacy{font-size:12px;padding:0 8px}}@media(max-width:410px){#prologue209 .pf-header:has(.edenPrivacy) .pf-logo{display:none}#prologue209 .pf-header:has(.edenPrivacy) #gentle195{margin-left:0}#prologue209 .pf-header:has(.edenPrivacy) #skip209{padding:0 6px}}</style></head>')
index=change(index,'<script src="play.js"></script>','<script src="ids.js"></script><script src="progress.js"></script><script src="services.js"></script><script src="phone.js"></script><script src="play.js"></script><script src="tap-touch.js"></script>')
const mobileModules=['dialog-phone','habitat-phone','lab-phone','book-phone',...phoneFeatures.map(([name])=>name)].filter(name=>!stage||['js','css'].every(ext=>fs.existsSync(path.join(__dirname,'src',name+'.'+ext))))
for(const name of mobileModules)for(const ext of ['js','css'])product.set(name+'.'+ext,platform(name+'.'+ext))
index=change(index,'</head>',mobileModules.map(name=>'<link rel="stylesheet" href="'+name+'.css">').join('')+'</head>')
index=change(index,'<script src="phone.js"></script>',mobileModules.map(name=>'<script src="'+name+'.js"></script>').join('')+'<script src="phone.js"></script>')
product.set('index.html',index)
fs.mkdirSync(dist,{recursive:true})
for(const pathInBuild of fs.readdirSync(dist))assert(product.has(pathInBuild),'Unexpected file in H5 output '+pathInBuild)
for(const [name,source] of product){
 if(typeof source==='string')assert(!/eden[0-9a-f]{32}|[a-z]:\\Users\\|tests-local-|\.taptap\/tools/.test(source),name)
 fs.writeFileSync(path.join(dist,name),source)
}
console.log('Edenborn H5',dist,product.size,'files')
