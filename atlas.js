// Examples from nature. Game tolerances and simulated descendants are separate.
const taxaPages=["Kentucky_bluegrass","Quercus_robur","Chlorella_vulgaris","Racomitrium_lanuginosum","Ammophila_arenaria","Pteridium_aquilinum","Corylus_avellana","Vallisneria_spiralis","Opuntia_ficus-indica","Hevea_brasiliensis","Leucanthemum_vulgare","Trifolium_repens","Carex_riparia","European_rabbit","Red_fox","Koi","Mallard","Sika_deer","Arctic_hare","Fennec_fox","Bombus_terrestris","Acyrthosiphon_pisum","Coccinella_septempunctata","Lumbricus_terrestris","Pleurotus_ostreatus","Daphnia_magna","Lymnaea_stagnalis","Fejervarya_limnocharis","Locusta_migratoria","Episyrphus_balteatus","Notonecta_glauca","Asellus_aquaticus","Tetracladium_marchalianum"]
const fieldGuide={}
const guideRows=[
['草地早熟禾','Poa pratensis','温带草地、草坪与路旁','多年生禾草，地下根茎向四周延伸。地上部分受损后，地下芽还能长出新叶。','观察裸地边缘，草坪怎样连成一片？'],
['夏栎','Quercus robur','欧洲温带林地与开阔林缘','落叶乔木，橡实可被鸟兽搬运和储藏。没有被找回的种子可能在远离母树的地方萌发。','比较树冠下与空地的光照。'],
['普通小球藻','Chlorella vulgaris','淡水等环境中的微型绿藻','单细胞，借光合作用固定碳。细胞内可形成多个子细胞。藻类也会呼吸，夜间没有光合作用补氧。','记录日出前和午后的溶氧差异。'],
['长毛砂藓','Racomitrium lanuginosum','高山和北极苔原的石质地表','常成片铺展，叶尖有浅色毛状结构。苔藓没有开花植物那样的根系，水分可通过体表进入。','观察低温时哪些植物还能延续。'],
['欧洲滨草','Ammophila arenaria','海岸风沙频繁的沙丘','狭长叶片可卷曲，地下根茎有助于在移动的沙中扩展。它代表固沙禾草，真实生境以海岸为主。','比较沙土和保水表土的水分变化。'],
['欧洲蕨','Pteridium aquilinum','温带至亚热带林缘与开阔坡地','地下根茎能形成大片蕨丛。叶片展开前卷曲，成熟后通过孢子繁殖，游戏统一用繁殖体简化表示。','比较林缘与林下的新生植株。'],
['欧洲榛','Corylus avellana','温带林下、树篱和林缘','常形成多干灌丛。雄花序下垂，靠风传粉，坚果是鸟兽的食物。','中层灌木怎样改变近地面遮阴？'],
['苦草','Vallisneria spiralis','有光照的浅水区和河湖底泥','沉水植物，带状长叶伸向水面，可通过匍匐茎扩展。水体浑浊会减少到达叶面的光。','观察浑浊度与水草生物量的关系。'],
['梨果仙人掌','Opuntia ficus-indica','阳光充足、排水快的干旱地区','扁平绿色部分是储水并进行光合作用的茎。夜间吸收二氧化碳的代谢方式有助于减少失水。','比较干地和湿岸的环境压力。'],
['巴西橡胶树','Hevea brasiliensis','原产南美热带地区，喜温暖湿润','高大乔木，树皮中的乳管含乳胶。树冠形成后，地表光照和水分条件也会随之变化。','树冠扩大后哪些林下植物可以存活？'],
['滨菊','Leucanthemum vulgare','日照充足的草地与路边','看起来像一朵花的结构实际是许多小花组成的头状花序。外围白色舌状花围绕中央黄色管状花。','比较引入访花昆虫前后的种子传播。'],
['白车轴草','Trifolium repens','草甸、牧场和草坪','常见三枚小叶，匍匐茎着地生根。根部可与固氮细菌共生，花序吸引蜂类。','观察它与禾草和蚜虫的关系。'],
['大池薹草','Carex riparia','湿地、沟渠、池塘边缘','多年生莎草科植物，借根茎扩展。稠密的岸边植被能为小型动物提供遮蔽。','增加缓坡浅岸，观察岸边植被。'],
['穴兔','Oryctolagus cuniculus','开阔草地和可挖洞的疏松土壤','常在晨昏取食草本，群体可共用地下洞道。反复啃食会影响草地更新。','观察草量下降后兔群的滞后变化。'],
['赤狐','Vulpes vulpes','林缘、草原、农田及城市边缘','机会主义杂食动物，会捕捉小型哺乳动物，也取食昆虫和果实。游戏简化了它的食谱。','增加捕食者后，草量为什么也会变化？'],
['锦鲤','Cyprinus spp.','人工培育的观赏鲤，常见于淡水池塘','锦鲤是观赏品系的统称。会翻动底泥寻找无脊椎动物，也摄食植物性物质。花纹和体色经人工选育。','观察鱼群密度与溶氧、浑浊度。'],
['绿头鸭','Anas platyrhynchos','浅水湖泊、河道与湿地','常将头和颈伸入水中取食水草、种子和小型无脊椎动物。繁殖羽雄鸟头部呈绿色。','浅岸减少时有哪些食物资源会改变？'],
['梅花鹿','Cervus nippon','东亚森林、灌丛与草地交界处','取食青草、嫩枝和树叶。夏毛上的浅色斑点显眼，雄鹿的角会周期性脱落再长出。','观察鹿和兔共同取食时的资源竞争。'],
['北极兔','Lepus arcticus','北极苔原和岩石坡地','厚毛和相对短的耳朵有助于减少散热。冬季会扒开积雪寻找木本植物等食物。','对应游戏雪兔角色，比较不同气温下的压力。'],
['耳廓狐','Vulpes zerda','北非沙漠与沙质荒地','大耳朵有助于散热和定位猎物。常在夜间活动，白天利用洞穴避热，食物包括昆虫和小型动物。','对应游戏沙狐角色，观察昼夜温差。'],
['欧洲地熊蜂','Bombus terrestris','花源丰富的草地、农田和庭园','常利用地下空洞筑巢。工蜂往返花丛采集花蜜与花粉，访花过程中携带花粉。','观察野花的结籽和幼苗数量。'],
['豌豆蚜','Acyrthosiphon pisum','豌豆、三叶草等豆科植物上','用口针吸食植物韧皮部汁液。适宜条件下能通过孤雌生殖迅速增加，蜜露会吸引其他昆虫。','先建立寄主，再观察瓢虫对蚜群的影响。'],
['七星瓢虫','Coccinella septempunctata','有蚜虫的草地、农田和灌丛','成虫和幼虫都能捕食蚜虫。红色鞘翅上的七枚黑点是常见识别特征。','当猎物变少时，捕食者还能持续繁殖吗？'],
['普通蚯蚓','Lumbricus terrestris','湿润、含有机质且通气的土壤','主要栖息在较深的洞道，夜间可将落叶拖回洞口。摄食、排泄和掘穴共同影响土壤结构。','观察碎屑和土壤养分的变化。'],
['糙皮侧耳','Pleurotus ostreatus','落叶树枯木、树桩与倒木','常称平菇，扇形子实体成簇出现。木材内部的菌丝参与分解木质素等成分。','游戏用它代表腐生真菌，比较干湿条件下的分解量。'],
['大型溞','Daphnia magna','池塘和湖泊等静水环境','小型甲壳动物，依靠触角游动，滤食微藻等悬浮颗粒，同时是鱼类的食物。','观察水藻、水蚤和鱼类的相互影响。'],
['椎实螺','Lymnaea stagnalis','水草丰富的池塘与缓流水域','淡水腹足动物，能到水面呼吸空气。会用齿舌刮取附着藻和生物膜。','比较水草增多前后的螺群变化。'],
['泽蛙','Fejervarya limnocharis','东南亚稻田、浅水洼与湿润草地','水生幼体靠尾游动，变态后长出四肢，转向陆地和水边捕食。泽蛙类群分类复杂，此处选取一个代表种。','在水边保留可上岸的湿润缓坡。'],
['飞蝗','Locusta migratoria','草地、河谷及有禾草的开阔生境','以禾草为主要食物。若虫外形类似成虫，发育不经过蛹期。高密度可引起群居相变化。','游戏用它代表植食性蝗虫，观察草量与蛙群。'],
['黑带食蚜蝇','Episyrphus balteatus','花丛、田边和有蚜虫的植被','成虫取食花粉和花蜜，幼虫捕食蚜虫。黄黑相间的腹部像蜂，但它属于双翅目。','同时保留花源和蚜虫，追踪不同发育阶段。'],
['仰泳蝽','Notonecta glauca','池塘与缓流水面','常倒悬在水面下，借桨状后足划水。捕食水蚤等小型动物。','比较有无水草时，水蚤被捕食的变化。'],
['淡水水虱','Asellus aquaticus','淡水底部与腐叶之间','扁平的等足类甲壳动物，啃食正在腐烂的植物碎屑。','观察落叶减少时的种群变化。'],
['水生丝孢真菌','Tetracladium marchalianum','浸水落叶表面','菌丝在落叶上生长，参与分解植物组织，支持碎屑食物链。','观察分解、矿化和溶氧之间的关系。']
]
guideRows.forEach((row,i)=>{
 const id=i===2?'algae':i<13?'p'+i:i<20?'a'+(i-13):'t'+(i-20+(i>=28?1:0))
 fieldGuide[id]=[...row,({t11:'https://ask.ifas.ufl.edu/publication/IN1262',t13:'https://www.limnetica.org/documentos/limnetica/limnetica-39-1-p-275.pdf'})[id]||'https://en.wikipedia.org/wiki/'+taxaPages[i]]
})
fieldGuide.t8=[...fieldGuide.t7]
fieldGuide.t7[0]+='（蝌蚪）';fieldGuide.t8[0]+='（成蛙）'
fieldGuide.t7[2]='稻田、水洼等浅水环境';fieldGuide.t7[4]='对比变态前后的栖息位置，注意幼体和成蛙属于同一物种。'
// Keep natural history separate from the simulated prey list and growth rates.
fieldGuide.t22=['欧亚水獭','Lutra lutra','鱼类丰富、岸边有树根和灌丛的河湖','潜泳追鱼时，长尾帮助转向。回到水面换气时，常常只露出头和背。鱼是主食，也会捕食两栖动物和水鸟。','在傍晚沿岸观察水獭，再到食物网查看它究竟吃到了什么。','https://www.woodlandtrust.org.uk/trees-woods-and-wildlife/animals/mammals/otter']
fieldGuide.t23=['白斑狗鱼','Esox lucius','有水草带和凉爽深水区的河流、湖泊','细长的身体适合突然加速。它常藏在水草旁，等小鱼游近才冲出。大型个体偶尔也能捕到游过的幼鸭。','在水草边缘找找狗鱼，比较小鱼和幼鸭在取食记录里出现的频率。','https://www.nps.gov/miss/learn/nature/northern-pike.htm']
fieldGuide.t24=['普通翠鸟','Alcedo atthis','靠近浅水、岸边有低枝和土坡的河流与池塘','常在临水的枝头侧头寻找小鱼。发现猎物后，翠鸟会俯冲入水，再带着鱼回到栖枝。繁殖时会在土岸挖洞筑巢。','白天在水面附近观察，水变浑后翠鸟还能顺利找到小鱼吗？','https://www.wildlifetrusts.org/wildlife-explorer/birds/woodpeckers-cuckoo-kingfisher-and-waxwing/kingfisher']
fieldGuide.t25=['日本青鳉','Oryzias latipes','稻田、沟渠和缓流小溪的浅水带','小巧的青鳉常成群游在水面附近，吃浮游生物与藻类。岸边的水草既能为小鱼遮蔽，也能让鱼卵附着。','比较水草旁和开阔水面的鱼群。引入一种捕食者后，青鳉能补回损失吗？','https://www.ifarc.metro.tokyo.lg.jp/archive/27%2C942%2C55%2C225.html']
function speciesPage(id){
 const [name,latin,place,story,watch,url]=fieldGuide[id]
 const [type,range,tip]=description(id)
 wide(subjectName(id)+' · 现实代表种', '<div class="fieldPage"><div><canvas id="turnModel" width="560" height="430" tabindex="0" aria-label="拖动旋转物种模型"></canvas><center>拖动旋转 · 滚轮缩放</center></div><div><h3>'+name+'</h3><i>'+latin+'</i><p><b>栖息环境</b>　'+place+'</p><p>'+story+'</p><a href="'+url+'" target="_blank" rel="noopener noreferrer">阅读物种资料 ↗</a></div></div><div class="box"><b>观察任务</b>　'+watch+'</div><p><b>游戏模拟 · '+type+'</b>　'+range+'<br>'+tip+'</p><p class="muted">模型为形态示意。游戏按生态功能归类，耐受数值、演化速度及食物网为简化设定。</p>',{返回图鉴:()=>library(1),['调用 · ◆ '+itemInfo(id)[1]]:()=>useItem(id)})
 mountModel(id)
}

// One shared studio, drawn on demand. The meshes use the scene's geometry and palettes.
const thumbnails=new Map(),specimens=new Map()
let studioRenderer
const displayScene=new T.Scene(),portrait=new T.OrthographicCamera(-1,1,1,-1,.01,20)
const keyLight=new T.DirectionalLight(0xfff2cf,2.3)
keyLight.position.set(4,7,3)
displayScene.add(keyLight,new T.HemisphereLight(0xfffaff,0xb1c7e1,1.92))
const pigments3=new Map()
function specimen(id,shine=false){
 const key=(shine?id+"-ice":id)+(gentle195&&id.startsWith("t")?"-bud":"")
 if(specimens.has(key))return specimens.get(key)
 const g=new T.Group(),k=+id.slice(1)
 function part(type,color,x,y,z,u,v=u,h=u,rx=0,ry=0,rz=0){
 if(type==='shade')return
 if(!pigments3.has(color))pigments3.set(color,new T.MeshStandardMaterial({color,flatShading:true}))
 const m=new T.Mesh(forms[type],pigments3.get(color))
 m.position.set(x,y,z);m.rotation.set(rx,ry,rz,'YXZ');m.scale.set(u,v,h);g.add(m)
 }
 if(id==='algae'){
 for(let i=0;i<13;i++)part('rock',i%2?0x77b83e:0x259163,.17*Math.sin(i*4),.09*Math.sin(i*2),.14*Math.cos(i*5),.078)
 }else if(id[0]==='p'){
 const single=[1,6,8,9].includes(k)
 for(let i=0;i<(single?1:6);i++){
 const theta=i*2.4,rad=single?0:.08*Math.sqrt(i)
 plantShape(part,{flora:k,k:+single},rad*Math.cos(theta),0,rad*Math.sin(theta),i?.75:1,i+6,[1,1,1,1,1],k===9,0)
 }
 }else if(id[0]==='t'){
 patchShape(part,k,0,0,0,1,.9,[0,10].includes(k),'成虫')
 }else{
 const a={id:1,shine,wild:k>=2&&k<=4,k:k>=5?k-5:k>=2?k-2:k,dna:k>=5?introductions[k-5].dna:[1,1,1,1,1,1,k===2?1.18:1,1,1]}
 animalShape(part,a,0,0,0,0,1,.2)
 }
 const box=new T.Box3().setFromObject(g),center=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3()),s=1.46/Math.max(size.x,size.y,size.z)
 g.position.copy(center).multiplyScalar(-s);g.scale.setScalar(s)
 const pivot=new T.Group();pivot.add(g)
 const sand=['p4','p8','a6'].includes(id),wet=needWater(id)
 const y=-size.y*s*.5-.08
 for(let i=0;i<2;i++){
 const m=new T.Mesh(forms.log,new T.MeshStandardMaterial({color:i?wet?0x70c9c4:sand?0xe7b969:0x94bc65:0x916548,flatShading:true}))
 m.scale.set(.9-i*.02,.105,.9-i*.02);m.position.y=y-.1+i*.1;pivot.add(m)
 }
 specimens.set(key,pivot);return pivot
}
function modelFrame(id,yaw,pitch,scale,large,shine=false){
 studioRenderer??=new T.WebGLRenderer({antialias:true,alpha:true})
 const r=studioRenderer,g=specimen(id,shine),width=large?560:320,h=large?430:164
 if(r.domElement.width!==width)r.setSize(width,h,false)
 const d=(large?1.19:1.1)/scale
 portrait.top=d;portrait.bottom=-d;portrait.right=d*width/h;portrait.left=-portrait.right
 portrait.position.set(0,4*Math.sin(pitch),4*Math.cos(pitch));portrait.lookAt(0,-.06,0);portrait.updateProjectionMatrix()
 g.rotation.y=yaw;displayScene.add(g);r.render(displayScene,portrait);displayScene.remove(g)
 return r.domElement
}
function plate(id,shine=false){
 const key=(shine?id+"-ice":id)+(gentle195&&id.startsWith("t")?"-bud":"")
 if(!thumbnails.has(key)){
 const image=modelFrame(id,id.startsWith('a')?-.82:.61,.4,1,false,shine)
 thumbnails.set(key,image.toDataURL())
 }
 return '<img class="plate" alt="'+fieldGuide[id][0]+'" src="'+thumbnails.get(key)+'">'
}
function mountModel(id){
 const c=$('#turnModel'),ctx=c.getContext('2d')
 let yaw=id.startsWith('a')?-.82:.61,pitch=.38,size=1,drag
 function draw(){ctx.clearRect(0,0,c.width,c.height);ctx.drawImage(modelFrame(id,yaw,pitch,size,true),0,0)}
 c.onpointerdown=e=>{drag=[e.clientX,e.clientY,yaw,pitch];c.setPointerCapture(e.pointerId)}
 c.onpointermove=e=>{if(drag){yaw=drag[2]+(e.clientX-drag[0])*.018;pitch=clamp(drag[3]+(e.clientY-drag[1])*.011,-.25,1.5);draw()}}
 c.onpointercancel=c.onpointerup=()=>drag=null
 c.onwheel=e=>{e.preventDefault();size=clamp(size*(e.deltaY>0?.9:1.1),.65,2.1);draw()}
 c.onkeydown=e=>{if(e.key.startsWith('Arrow')){e.preventDefault();yaw+=e.key==='ArrowLeft'?-.25:.25;draw()}}
 draw()
}

;[["Sciurus vulgaris","温带针阔混交林","寻找松鼠移动过的种子。","https://britishwildlifecentre.co.uk/planyourvisit/animals/red-squirrel/"],["Erinaceus europaeus","林缘、草地与花园","黄昏观察觅食，靠近狐狸时会缩成团。","https://www.nhm.ac.uk/discover/hedgehog-erinaceus-europaeus.html"],["Meriones unguiculatus","干燥草原与沙地","留意正午高温时的活动变化。","https://www.animaldiversity.org/accounts/Meriones_unguiculatus/"],["Myodes glareolus","灌木丛与落叶林","比较灌丛内外的食物供给。","https://www.woodlandtrust.org.uk/trees-woods-and-wildlife/animals/mammals/bank-vole"],["Parus major","林地、公园与果园","比较日间飞行和夜间栖息。","https://datazone.birdlife.org/species/factsheet/great-tit-parus-major"],["Emys orbicularis","有植被的静水及浅岸","注意浅岸和水温对繁殖的影响。","https://animaldiversity.org/accounts/Emys_orbicularis/"],["Danio rerio","南亚缓流水域","观察同伴之间的距离。","https://animaldiversity.org/accounts/Danio_rerio/"],["Neocaridina davidi","有水草的淡水溪流","在底泥和水草边寻找虾群。","https://ask.ifas.ufl.edu/publication/IN1301"]].forEach(([latin,place,watch,url],i)=>{const k=i+14;fieldGuide['t'+k]=[webName(k),latin,place,taxa[k][7]+'。模型代表一个局部种群，繁殖周期经过游戏时间压缩。',watch,url]})
