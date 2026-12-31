
// 伊甸百科 · read the same catalogue, limits and recent observations as the game.
const library209=(()=>{
 const groups=['全部','物种图鉴','生态原理','问题排查','操作指南','实验与论文']
 const synonyms={p0:'草地 草坪 小草 牧草',p1:'橡树 大树 乔木 树林',p3:'苔藓',p7:'水生植物 沉水植物',p10:'野花 蜜源',p11:'白车轴草',algae:'藻类 绿藻 浮游植物',a0:'小兔 白兔 野兔 兔群',a1:'小狐狸 狐群',a2:'鲤鱼 鱼群',a3:'鸭子 野鸭',a4:'小鹿 鹿群',t0:'蜜蜂 传粉 蜜源',t1:'害虫',t2:'七星瓢虫 天敌',t4:'蘑菇 菌菇',t5:'水蚤 浮游动物',t7:'幼蛙 两栖类',t8:'青蛙 蛙类 两栖类',t14:'小松鼠',t15:'小刺猬',t18:'小鸟 鸟类',t19:'乌龟',t21:'小虾',t22:'河獭 水獭 水鸟 吃鱼 吃鸭 鸭子 捕食者',t23:'狗鱼 水老虎 伏击 捕食者 吃鱼 吃鸭 雏鸭 幼鸭',t24:'小鸟 鸟类 钓鱼郎 水鸟 吃鱼 潜水',t25:'青鳉 青将鱼 稻田鱼 小鱼 鱼群 medaka'}
 const neighbors211={a2:['t22','t23'],a3:['t22','t23'],t20:['t22','t23','t24'],t22:['a2','t25','a3'],t23:['t25','p7','a3'],t24:['t25','t20','t21'],t25:['t5','p7','t24']}
 // Each record links to short, editable game terms and one existing UI if relevant.
 const articles=[
 ['eden',4,'初识伊甸计划','伊甸初生 世界观 故事 生物圈二号 2091 入门 第一课 教程 新手',
 '2091 年，你接过了伊甸计划的第一颗生态球。如果有一天撤去外界的帮助，这片草地还能迎来下一个春天吗？',
 ['从一片草地开始。给植物光和水，等新叶长出来，再让第一批食草动物入住。','先看哪里发生了变化，再决定要不要干预。试着少放几只兔子，看看草地能否熬过冬天。','留下实验记录。一次失败也能告诉你，下一颗球应该改变哪一个条件。'],
 'story start web closure','新手指引'],
 ['story',2,'玻璃穹顶下的氧气','故事 地球 1991 生物圈二号 亚利桑那 真实原型 biosphere 2',
 '1991 年，研究人员走进美国亚利桑那州的「生物圈二号」。最初约 16 个月里，内部氧气浓度从约 21% 降至约 14%。',
 ['为什么有植物还会缺氧？土壤微生物分解有机物也需要氧气，部分二氧化碳还会和建筑材料发生反应。','伊甸计划的故事把时间拨到一百年后。在球里同时观察植被与枯落物，尝试解释每天的收支。','游戏以简化模型演示内部循环，数值与时间尺度仅用于游戏。'],
 'air waste closure eden'],
 ['web',2,'读懂食物网','营养级 生产者 消费者 分解者 搭配建议 食物链 捕食者 传粉',
 '从食物沿箭头读到摄食者。图中汇总了最近三个完整日和今天的实际记录，刚投放的物种可能还没有连线。',
 ['实线看取食。在草地找「草丛 → 兔子 → 狐狸」，到水里找「水藻 → 水蚤 → 青鳉 → 翠鸟」。','橙色虚线表示传粉，紫色表示变态或繁殖，棕色表示死亡、捕食残余或矿化。','点物种只看相关的线。到「搭配建议」核对食物和空间，给下一个季节留余量。'],
 'capacity waste predator p0 a0 a1 t25 t24','食物网'],
 ['capacity',2,'承载量和繁殖','上限 种群 动态平衡 空间 食物 年龄 断代 配对 幼体 幼崽 怀孕',
 '能再放几只取决于空间，能长期养活多少还要看食物、栖息地和环境。承载量会变，达到上限并非目标。',
 ['观察草地恢复速度和可吃的食物，再看名册动物的年龄与状态。','同一分支需要两只适龄成体才能配对。只有幼体、老龄个体或难以相遇，数量看着多也可能断代。','对照食物网的建议范围和近期曲线。如果猎物先减少，别急着再补捕食者。'],
 'predator web season place','搭配建议'],
 ['climate',2,'温度、光照与水分','气温 湿度 土水 水温 日照 干燥 四季 蒸发 环境台 调温 温控器 遮光布 造景',
 '球内平均气候是起点。坡面、树冠和土层会让相邻的植物拥有不同的小环境。',
 ['在环境台选择研究目标，填入参考值，核对后再应用。关闭四季仍保留昼夜变化。','日照时数和光强要分开看。遮光布会减弱光照，树冠也会遮蔽林下植株。','空气湿度和根系周围的土水分别检查。用造景台测量受压位置，再决定要调哪一项。'],
 'stress pump season start','环境台'],
 ['waste',2,'枯落物与分解','循环 养分 矿化 落叶 土壤 分解者 真菌 蚯蚓 腐殖质 残饵',
 '枯叶和遗体仍然参与循环。分解能归还养分，也会消耗氧气。',
 ['陆地有枯落物时，先检查湿度和土水，再决定是否引入蚯蚓或腐生真菌。','水下先检查溶氧和底部有机物。水生真菌和水虱也需要合适的生活条件。','如果分解负荷和缺氧一起上升，先找死亡或残留突然增加的原因。'],
 'air lake t3 t4 t12 t13','物质循环'],
 ['season',2,'四季与植被演替','冬季 昆虫 越冬 生长 种子库 森林 竞争 树荫 演替站 气候',
 '草地和林地的变化来自植物之间的竞争、传播和环境差异。留意树冠下哪些幼苗能扎根。',
 ['比较林缘和树冠下的光照与水分。保留开阔地，让喜光草本有恢复的机会。','入冬前查看草量和猎物趋势。昆虫还要查看生活阶段，成虫减少时可能仍有越冬阶段。','四季开启时，比较相同季节的曲线，区分季节起伏和持续衰退。'],
 'climate capacity p1 p5 insects','演替站'],
 ['risk',3,'本球现在怎么了','故障 预警 告警 危机 建议 诊断 健康 警告 死亡 怎么办 异常',
 '下面是这颗球当前最值得留意的情况。先处理排在前面的问题，一次只改一个条件，观察变化后再决定下一步。',
 [],'air lake stress predator chart','详细建议'],
 ['air',3,'种满植物还缺氧','空气 氧气低 低氧 O2 O₂ 二氧化碳 CO2 光合作用 呼吸 夜间 外部换气',
 '白天要看光合作用，夜间要看呼吸和分解。植物多时，枯落物和夜间耗氧也可能增加。',
 ['打开物质循环，比较产氧、呼吸和分解。用数据观测对比连续几天相同时刻的氧气。','白天回升慢，检查遮阴、水分和生产者压力。夜间下降快，再查枯落物与动物数量。','开放期如需应急，可检查外部换气。随后降低辅助功率，再确认氧气是否能自行恢复。'],
 'story waste pump lake','物质循环'],
 ['lake',3,'鱼少了，水里缺氧吗','溶氧 水域 低氧 藻类 水质 水体换气 富营养化 死鱼 池塘 幼鸭 鸭子不见了 捕食 水獭 狗鱼 翠鸟',
 '空气氧气与水中溶氧是两项指标。水温、光照、水生动物呼吸和水底分解都会影响溶氧。',
 ['先确认有足够水域，在环境台看水温和溶氧。比一比清晨与午后的差异。','查看藻类、水草和食物网。若水底残留多而溶氧低，暂停加鱼，观察分解是否跟得上。','水质正常时，点食物网里的鱼名看去向。水獭、狗鱼和翠鸟会争食小鱼，注意鱼群是否来得及繁殖。','幼鸭减少时也查绿头鸭的去向。水獭和大型狗鱼偶尔能捕到它们，岸边保留浅水和水草。'],
 'web t25 t22 t23 t24 a3','环境台'],
 ['stress',3,'植物不长，个体受压','环境不适 死亡 缺水 温度过高 湿度过低 土水 压力 生长 不适宜',
 '先查有压力的那个地点。球里平均温度合适，树下仍可能太暗，坡面也可能太干。',
 ['展开详细建议，找到偏离范围的指标，和图鉴里的游戏适生条件比较。','陆地检查气温、湿度、根系土水和遮阴。水域检查水温、溶氧与水质。','开放期再调整环境或换位置。若有追踪课题，别忘了核对实验变量。'],
 'climate season place lake','详细建议'],
 ['predator',3,'猎物不足，捕食者断代','狐狸 饥饿 兔子 吃不饱 灭绝 繁殖 种群失衡 白斑狗鱼 斑马鱼 青鳉 水蚤 幼鱼 食谱',
 '沿着食物网向前查。狐狸减少之前，兔群和草量有没有先减少？',
 ['比较几个种群在同一时期的曲线，找出第一个持续下降的种群。','先恢复食物基础和隐蔽处，让猎物有机会繁殖。兔群刚刚回升时，别急着补狐狸。','水域先恢复藻类、水蚤和小鱼。鱼群稳定后，每次只试一种水域捕食者，观察它和小鱼的变化。','白斑狗鱼仔鱼先吃水蚤，长大后才逐渐改吃小鱼。到「食物网 → 种群监测」展开分阶段食谱，核对当地幼鱼能否吃饱。原群更新也能延续种群，不必一直增加子群。','若食物足够，检查名册里适龄成体的数量及活动区域，再决定是否补充个体。'],
 'capacity a0 a1 p0 insects','数据观测'],
 ['insects',3,'瓢虫为什么会挨饿','昆虫 食物链 蚜虫 害虫 蜜源 传粉 生活史',
 '瓢虫捕食蚜虫。只看两者当下的数量容易误判，还要看寄主植物和最近的取食记录。',
 ['先建立适生的草本和花源，让蚜虫形成能恢复的种群。','等食物网出现持续取食后，再少量加入捕食者。留意温度和季节对昆虫生活阶段的影响。'],
 't1 t2 p11 p10 season','食物网'],
 ['start',4,'造景与第一片草地','起步 生境 新手 荒地 空白球 环境台 注水 造景台',
 '第一次可以从温带草甸开始。已有植被的球先观察现状，空白球先安排水源和气候。',
 ['在环境台按需注水。有课题时点「填入课题参数」，自由实验可填入参考值。应用后等待环境稳定。','从底栏选择植物，在合适的陆地少量种草。等待新叶生长，再决定是否增加动物。','用食物网查缺口。预演后再封闭，教学球不占课题名额，正式游戏可自由选题或尝试 8 天的造景验证。'],
 'place terrain climate web closure','新手指引'],
 ['place',4,'投放与常用栏','放置 购买 加入 推荐 变红 不能投放 经费 上限 快捷键',
 '底栏先选类别，再悬停物种或用 Tab 聚焦，查看当前环境和课题建议。',
 ['绿色区域可投，红色区域不可投，边界以落点为准。检查经费、解锁条件、空间和实验状态。','建议容量是参考值。接近上限时先看食物是否还能恢复，避免过度投放。','用星标固定常用项，数字键 1–6 快速调用。一般工具按右键或 Esc 取消。'],
 'start net capacity topics','搭配建议'],
 ['net',4,'拉网、转移与出售','收集 仓库 放入 右键 撤销 跨球 储备金 批量',
 '开放期点「收集」勾选物种，右键拖动追加区域，左拖旋转。选中时球内时间暂停。',
 ['左键单击个体可排除或加回，重叠的网只算一次。确认入库后可以接着收，按 Esc 退出。','切换到目标球，打开共享仓库，滑条选择数量。批量放入时右拖圈地，放不下的留在仓库。','出售前核对数量和金额，所得进入储备金。'],
 'station place capacity','定位仓库'],
 ['robot',4,'机器人与近距离观察','进入生态球 潜水 游泳 抚摸 爱心 交互 跟随 鼠标 锁定 右键 WASD',
 '点「进入生态球」，再选地面或水面。移动鼠标环视，WASD 移动，空格跳跃。入水先漂浮，低头前进下潜，空格上浮。',
 ['按 Shift 慢行放大，Tab 切换附近目标，左键看详情。按 F 跟随或停止。','停在放松的动物身旁，等准星提示，再按右键轻抚或拂过枝叶。动物有时会回避，爱心只表示互动效果。','滚轮调焦。按 Esc 释放鼠标，再按一次离开。'],
 'view web mode','定位入口'],
 ['view',4,'视角、拍照与声音','旋转 缩放 暂停 音效 音乐 进食 取食 死亡 速度 倍速 隐藏 照片 相册 观赏 快捷键',
 '外部观察时拖动旋转，滚轮缩放，空格暂停。近距离观察时用 0 暂停，1、3、8 调速。',
 ['按 H 切换纯净视图，按 P 拍摄无界面照片。在科研手册的存档页打开研究相册。','顶部音符可切换曲目、循环方式和音量。水下听感会随深度改变。只有进入生态球后，才能听到动物进食和死亡时的声音。'],
 'robot save mode'],
 ['station',4,'多球管理与扩建','球站 改名 新球 空地 面积 等比扩大 扩容',
 '球站可管理多个环境。用左右箭头切换，给球起一个能说明环境或实验目的的名字。',
 ['想留一片裸地观察传播，选择新增空地。希望原有地形一起放大，选等比扩建。','扩建后重新检查食物、水域和种群密度。面积增加，食物不会立刻跟上。'],
 'net topics climate','球站'],
 ['mode',4,'选择生存模式','难度 真实硬核 轻松 自定义 观赏 保护 认证 怕虫 昆虫 芽果 替换',
 '轻松模式主要关注食物和栖息地。观赏模式保护动植物及小型生物，繁殖仍受环境和食物影响。',
 ['想逐一尝试机制可选择自定义。真实硬核启用全部机制，先检查食物与环境再开始。','以白斑狗鱼为例，进阶与真实硬核需要在繁殖期找到有水草的浅岸。轻松、入门和观赏放宽产卵条件，幼鱼仍需靠水蚤长大。','左上角的「怕虫模式」只把虫形换成芽果，不影响生态和评分。','生存模式按球单独设置。封闭期间锁定模式，对照组沿用相同规则，模式也会影响科研评价。'],
 'closure paper robot'],
 ['save',4,'存档和迁移','备份 导入 导出 文件 读档 相册',
 '换浏览器或设备之前，先在科研手册的「存档」页导出进度，保留一份带日期的备份。',
 ['准备导入时，先另存当前进度，再选择要恢复的文件。','导入后检查球站名称、实验进度和共享仓库。'],
 'view station','存档'],
 ['topics',5,'课题、追踪与对照','选题 接取 停止 任务 研究方向 自变量 对照组 抽取 职阶',
 '课题全站共享，当前只追踪一个。初始可接一项，副研究员可接两项，首席科学家可接三项。',
 ['在右侧选题，按准备清单配置物种与环境。停止追踪可以切回自由实验。','对照实验尽量只改研究变量。确认两组的设置和目标，再开始封闭。'],
 'closure review paper','定位选题'],
 ['closure',5,'封闭预演与实验复盘','实验失败 原因 诊断 造景验证 自维持 预演 封闭策略 实验类型',
 '先看几天曲线，再选择封闭实验。预演能提示风险，真实结果仍取决于封闭后的变化。',
 ['选实验类型或追踪课题，核对目标种群、食物、适龄个体和水域条件。','确认辅助撤除方式，检查撤除后能否维持平衡，再开始封闭。','失败时找最先偏离的曲线。下一次只改变一个条件，才能判断调整有没有用。'],
 'pump topics predator risk','定位预演'],
 ['pump',5,'外力辅助与自维持','科研设备 辅助功率 无外力 立即停用 逐步撤除 温控器 补光灯 换气 增氧泵',
 '温控、补光和遮光模拟气候，封闭后仍按设定运行。主动换气、灌排等干预需要单独考虑。',
 ['外部换气在空气氧气低于 19% 时补氧排碳。水体换气调节球内气水交换。','开放期逐步调低辅助功率，观察氧气和水分。若还依赖辅助，优先查食物网和物质循环。','逐步撤除会在实验前四分之一时段内减弱辅助。检验成熟系统时可选择立即停用。'],
 'air lake climate closure','环境台'],
 ['review',5,'新物种与科研复核','演化树 分化 变异 命名 发现论文 遗传 新分支',
 '发现分支后，到演化树检查亲缘和性状。需要更多证据时，在选题中查找对应的专属复核课题。',
 ['保留指定分支，开展 20 天同步对照，至少 12 天观测到该分支才计分。普通实验不能替代专属复核。','完成验证再撰写发现论文。定稿前检查证据，注意分支来源和实验模式会影响科研评价。'],
 'topics closure paper','演化树'],
 ['terrain',4,'造景台与水域','地形 河道 池塘 山谷 坡面 瀑布 基底 基质 土层 测量地点',
 '先规划水要流向哪里，再考虑植物。表土影响保水，坡度和排水层会改变径流。只有挖坑，低洼处还不一定有水。',
 ['先核对整球铺层，改动会消耗经费。切到「地形」，点两次确定河道或山谷的起点与终点。','需要水面时到环境台注水。整地会使生物迁移、水体暂时变浑，等水质稳定后再投放。','用「测量地点」比较树荫和空地。在「评价」中检查地被、灌木、树冠和水生层的分布。'],
 'start lake climate station','造景台'],
 ['chart',5,'数据观测与曲线','数据分析 统计 导出 CSV 图表 变量 对照 历史 复盘',
 '日常曲线适合查看这颗球一段时间内的变化。有实验记录时，切换到「实验」查看实验数据，有对照组时可比较两组走势。',
 ['先选一个指标，记下变化最明显的日期，再切换其他指标查前后几天。','例如氧气先下降还是植物先减少？同时对照环境和辅助负荷，两个指标同时变化，也可能另有共同原因。','需要自己绘图时可导出 CSV。刚开始记录的球要等待样本积累。'],
 'risk closure air topics','数据观测'],
 ['tech',5,'科研点与科技树','技术 解锁 科研点 晋升 蓝图 前置 职称 职阶 经费 资助',
 '科技树分为植被与气候、土壤与空间、湖泊与物种、实验与资助。先找需要的能力，再查看缺少的条件。',
 ['先核对职称、前置技术和科研点。论文蓝图可以跳过前置与职称要求。','开放期点击可用技术会消耗科研点。准备扩建时，再核对新增空地和等比扩大两种方案。'],
 'paper station topics','科技树'],
 ['paper',5,'论文、期刊与审稿','投稿 录用 声望 威望 奖励 退稿 返修 修改 重投 时效 评分 S级 科研点 科技树',
 '检查证据、完成度、课题难度和真实性。投期刊时同时权衡录用机会、声望和等待时间。',
 ['同一篇稿件一次投一家。在审期间可以继续进行其他实验。','审稿意见到达后核对修改成本和时效，再决定修改重投或改投。录用后领取奖励。','在论文集中查看认证与研究记录。科研点可在科技树解锁能力。'],
 'topics closure review mode tech','投稿中心']
 ]

 const css=`
 dialog.wide:has(#lib209){width:min(960px,96vw);padding:20px;max-height:95dvh;overflow:auto}
 dialog.wide:has(#lib209) h2{margin:0 0 12px;display:flex;align-items:center;gap:10px}
 dialog.wide:has(#lib209) h2 small{font-size:13px;color:#53756b;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1}
 dialog.wide:has(#lib209) #content{padding:0;max-height:none;overflow:visible}
 dialog.wide:has(#lib209) #actions{margin-top:12px}
 #lib209{font-size:14px;line-height:1.58;color:#194f45;overflow-wrap:anywhere;text-align:left}
 #lib209 *{box-sizing:border-box}
 #lib209 button{height:auto;padding:7px 12px;line-height:1.45;font-size:14px;min-height:34px;color:#1b5b4e;background:#ebf2e8;border:none;box-shadow:none;border-radius:12px;white-space:normal;font-weight:650}
 #lib209 button:hover{background:#dbe9d9;transform:none}
 #lib209 button[aria-pressed=true],#lib209 button[data-go]{background:#196255;color:white}
 #lib209 :focus-visible{outline:2px solid #cb8c30;outline-offset:-2px}
 #lib209 .ls{display:flex;gap:7px;align-items:center;flex-wrap:wrap}
 #lib209 .ls button{padding:6px 10px}
 #lib209 .ls input[type=search]{width:100%;height:41px;min-width:0;font-size:15px;padding:0 14px;background:#fff;border-radius:14px}
 #lib209 .ls input[type=search]:focus{outline:2px solid #438572;outline-offset:-2px}
 #lib209 .ls small{margin-left:auto}
 #lib209 small{color:#54746d;font-size:12px}
 #lib209 .lb{display:grid;grid-template-columns:minmax(220px,30%) 1fr;gap:12px;height:clamp(260px,calc(94dvh - 247px),535px);margin-top:12px}
 #lib209 .lb>div{min-width:0;overflow:auto;scrollbar-width:thin;scrollbar-color:#bed6c9 transparent;overscroll-behavior:contain}
 #lib209 .ll{padding:0 4px 0 0}
 #lib209 .ll button{background:transparent;border-radius:12px;width:100%;padding:9px 10px;text-align:left;display:flex;align-items:center;justify-content:space-between;gap:10px}
 #lib209 .ll button:hover{background:#ecf2e7}
 #lib209 .ll button[aria-pressed=true]{background:#196255;color:#fff}
 #lib209 .ll button[aria-pressed=true] small{color:#cce5d8}
 #lib209 .ll small{display:block;font-weight:400;line-height:1.5;margin-top:2px}
 #lib209 .ll em{font-style:normal;flex:none;font-size:17px;opacity:.8}
 #lib209 .lr{background:#f2f6eb;border:1px solid #dce8d7;border-radius:18px;padding:18px 20px}
 #lib209 .lr h3{font-size:21px;line-height:1.4;color:#124b41;margin:2px 0 8px}
 #lib209 .lr p{font-size:14px;line-height:1.72;color:#345e55;margin:7px 0}
 #lib209 .lr ol{list-style:none;padding:0;margin:12px 0 16px;counter-reset:entry}
 #lib209 .lr li{display:flex;align-items:flex-start;gap:10px;margin-bottom:10px;line-height:1.72}
 #lib209 .lr li:before{counter-increment:entry;content:counter(entry);display:grid;place-items:center;flex:none;width:22px;height:22px;font-weight:700;font-size:12px;color:#1a6951;background:#d5e9d6;border-radius:50%}
 #lib209 .lr b{color:#155448}
 #lib209 .lr a{color:#17685c;text-decoration:underline}
 #lib209 .lr button{background:#fffef6}
 #lib209 .lr button[data-go]{background:#196255}
 #lib209 .lr button:hover{box-shadow:0 0 0 2px #87b3a4 inset}
 #lib209 .lr .lt{background:#fff0c9;color:#634b20;padding:10px 12px;margin:12px 0;border-radius:12px;line-height:1.65}
 #lib209 .lr .lt b{color:#744c12}
 #lib209 .la{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:10px 0}
 #lib209 .la:last-child{padding-top:12px;border-top:1px solid #d1e1d4;margin:14px 0 0}
 #lib209 .la:last-child button{padding:5px 9px;font-size:13px}
 #lib209 .hero{border-radius:13px;width:100%;max-height:132px;display:block;margin-bottom:12px}
 #lib209 .lm{display:grid;grid-template-columns:minmax(148px,38%) 1fr;gap:15px;align-items:center}
 #lib209 #turnModel{width:100%;max-height:175px;display:block}
 #lib209 .lm i{font-family:Georgia,serif;color:#55766b}
 #lib209 .ll button{min-height:58px}
 #lib209 .ls input[type=search]{font-family:inherit}
 #lib209 .ls input[type=search]::-webkit-search-cancel-button{cursor:pointer}
 #lib209 .ll button small,#lib209 .lm small{letter-spacing:0}
 #lib209 .ll button,#lib209 .lr button{text-transform:none}
 #lib209 [hidden]{display:none!important}
 @media(max-width:740px){
 dialog.wide:has(#lib209){padding:12px}
 #lib209 .ls{gap:4px}
 #lib209 .ls button{font-size:12px;padding:5px 7px;min-height:32px}
 #lib209 .lb{display:flex;flex-direction:column;gap:8px;height:clamp(254px,calc(94dvh - 273px),820px)}
 #lib209 .ll{display:flex;flex:0 0 60px;gap:4px;padding:0;scroll-snap-type:x proximity}
 #lib209 .ll button{flex:0 0 auto;width:auto;max-width:195px;font-size:13px;scroll-snap-align:start;padding:6px 9px}
 #lib209 .ll small{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
 #lib209 .ll button span{min-width:0}
 #lib209 .ll em{display:none}
 #lib209 .lr{padding:12px 14px;flex:1}
 #lib209 .lm{grid-template-columns:36% 1fr;gap:9px}
 #lib209 .lm h3{font-size:18px}
 }
 `
 const art=`<svg class="hero" viewBox="0 0 600 132" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
 <defs><linearGradient id="edenSky209"><stop stop-color="#b9ded3"/><stop offset="1" stop-color="#f6eac1"/></linearGradient>
 <g id="edenFir209"><path fill="#754d33" d="M-2 0h4v-14h-4Z"/><path fill="#206956" d="M0-54l14 45h-28Z"/><path fill="#3f916b" d="M0-63l12 42h-24Z"/><path fill="#7aab53" d="M0-63v42h-12Z"/></g></defs>
 <path fill="url(#edenSky209)" d="M0 0h600v132H0z"/><circle cx="375" cy="43" r="27" fill="#fff9d7"/>
 <path fill="#87b7a0" d="M0 56l106-29 71 31 42-12 126 32 103-37 44 10 108-34v115H0Z"/>
 <path fill="#70a687" d="M0 59l88-13 38 19 128 9 63 9 126-26 60 4 97-20v91H0Z"/>
 <path fill="#a8c774" d="M0 85l99-17 113 15 139 2 103-18 146 17v48H0Z"/>
 <path fill="#70bdae" d="M206 86h190l-111 16 225 30H159l103-31Z"/>
 <path fill="#568c56" d="M0 82l116-7 131 26-56 31H0Z"/><path fill="#82b46a" d="M600 83l-84-5-202 25 123 29h163Z"/>
 <g fill="#faf4d0"><path d="M249 91h56l-24 2ZM314 98h32l-30 2ZM246 117h58l23 2Z"/></g>
 <use href="#edenFir209" transform="translate(136 87) scale(.8)"/><use href="#edenFir209" transform="translate(169 100) scale(1.36)"/><use href="#edenFir209" transform="translate(192 99) scale(.72)"/>
 <use href="#edenFir209" transform="translate(459 84) scale(.73)"/><use href="#edenFir209" transform="translate(437 109) scale(1.15)"/><use href="#edenFir209" transform="translate(403 101) scale(.56)"/>
 <path fill="none" stroke="white" stroke-width="2.2" opacity=".7" d="M138 139C157-38 442-38 462 139M184 60q17-21 47-32"/>
 </svg>`

 const normalize=x=>String(x).normalize('NFKC').toLowerCase().trim()
 function open(query='',onBack){
  if(!$('#lib209style')){
   const style=document.createElement('style')
   style.id='lib209style';style.textContent=css;document.head.append(style)
  }
  const e=escapeText,rows=[],L=limits(),flows=Object.keys(networkFlows()).map(s=>s.split('|'))
  const byId=new Map()
  function add(id,g,name,tags,body,steps,links,action,species){
   const row={id,g,name,body,steps,links,action,species,
    title:normalize(name),tags:normalize([groups[g],tags].join(' ')),search:normalize([body,...steps].join(' '))}
   rows.push(row);byId.set(id,row)
  }
  articles.forEach(a=>add(...a))
  const ids=allIds(),names=new Map(ids.map(id=>[subjectName(id),id]))
  const stock=ids.map(id=>{
   const [real,latin,habitat,story,watch,url]=fieldGuide[id]
   const [kind,range,tip]=description(id),h=suggest20(id,L)
   const group=id==='algae'||id.startsWith('p')?'植物与水藻':id.startsWith('t')&&+id.slice(1)<14?'小型生物':'动物'
   return {id,name:subjectName(id),real,latin,habitat,story,watch,url,kind,range,tip,h,group,here:h.count>0||id==='algae'&&w.algae>.01}
  }).sort((a,b)=>Number(b.here)-Number(a.here))
  stock.forEach(s=>{
   const {id,name,real,latin,kind,habitat,story,group,range,tip,h}=s
   const rel=flows.filter(([a,b])=>a===name||b===name)
   const other=[...new Set(rel.map(([a,b])=>names.get(a===name?b:a)).filter(k=>k&&k!==id))]
   s.edges=rel.slice(0,4).map(([a,b,t])=>a+' → '+b+'（'+t+'）')
   add(id,1,name,[real,latin,kind,group,synonyms[id],h.water?'水生 水域':'陆地'].join(' '),
    [habitat,story,range,tip,...s.edges].join(' '),[],[...new Set(other.slice(0,3).concat(neighbors211[id]||[]))].slice(0,5).concat(['web',h.water?'lake':'climate','place']).join(' '),'食物网',s)
  })
  const direct=byId.get(query)
  let term=direct?'':String(query||''),group=0,here=false,chosen=direct?.id,history=[]
  let list,page,search,controls
  function actions(label){
   const jump={'定位预演':'forecast','定位入口':'waterView','定位选题':'proposal','定位仓库':'storeRoom'}
   if(jump[label]){
    const el=$('#'+jump[label]),p=el?.closest('[data-foldable]')
    if(p)setFold(p.id,false)
    guideButton(el,'点击高亮按钮继续')
    return
   }
   const visit={'食物网':()=>foodPanel(0,byId.get(chosen)?.species?.edges.length?byId.get(chosen).name:''),
    '环境台':()=>climateConsole(),'演化树':()=>evolutionPanel(),'详细建议':()=>health(),'演替站':()=>successionPanel(),'造景台':()=>studio(),'科技树':()=>tree(),
    '物质循环':()=>cycles(),'数据观测':()=>analytics(),'球站':()=>station(),'搭配建议':()=>foodPanel(4),
    '新手指引':()=>typeof guide209==='undefined'?library(0):guide209.open(),'存档':()=>library(3),'投稿中心':()=>mail198()}
   visit[label]?.()
   if(!dlg.open)return
   const b=$('#actions button:last-child')
   if(!b||b.textContent!=='返回')return
   b.textContent='返回百科'
   b.onclick=()=>{dlg.close();show()}
  }
  function chips(row){
   return '<div class="la"><small>相关词条</small>'+row.links.split(' ').map(id=>'<button data-related="'+id+'">'+e(byId.get(id).name)+'</button>').join('')+'</div>'
  }
  const jump=label=>'<button data-go="'+label+'">'+label+' ›</button>'
  function showPage(){
   const row=byId.get(chosen)
   page.scrollTop=0
   if(!row){
    page.innerHTML='<h3>试试另一个关键词</h3><p>可以输入常用名、学名、食物、环境指标或操作名称。多个词用空格分开。</p><div class="la">'+['蚜虫','缺氧','投放','兔子','论文'].map(t=>'<button data-search="'+t+'">'+t+'</button>').join('')+'</div>'
    return
   }
   const {id,name,body,steps,action,species:s}=row
   let html=''
   if(s){
    const {real,latin,habitat,story,watch,url,kind,range,tip,h,group}=s
    const amount=id==='algae'?w.algae.toFixed(1):h.count
    html='<div class="lm"><div><canvas id="turnModel" width="560" height="430" tabindex="0" aria-label="拖动或按左右键旋转'+e(name)+'模型"></canvas><small>拖动旋转 · 滚轮缩放</small></div>'+
     '<div><small>'+e(group)+' · '+(s.here?'本球 '+e(amount+h.unit):w.lab.seen.includes(id)?'已记录':'未记录')+'</small>'+
     '<h3>'+e(name)+(name===real?'':' · '+e(real))+'</h3><i>'+e(latin)+'</i><p>'+e(habitat)+'</p></div></div>'+
     '<p>'+e(story)+' <a target="_blank" rel="noopener noreferrer" href="'+e(url)+'">代表种资料 ↗</a></p>'+
     '<p><b>观察一下　</b>'+e(watch)+'</p>'+
     '<div class="lt"><b>游戏适生条件 · '+e(kind)+'</b><br>'+e(range)+'<br>'+e(tip)+'</div>'+
     '<p><b>'+e(h.label)+'　</b>'+e(h.why)+'</p>'+
     '<p>参考容量 '+e(h.cap+h.unit)+'　投放费用 ◆ '+e(itemInfo(id)[1])+(h.stock?'　仓库 '+e(h.stock):'')+'</p>'+
     (s.edges.length?'<p><b>近期记录　</b>'+s.edges.map(e).join('　')+'</p>':'<p>本球近期未记录相关连线。</p>')+
     '<small>模型取材于现实代表种。适生范围和容量采用游戏设定。</small>'
   }else{
    html=(id==='eden'||id==='story'?art:'')+'<small>'+groups[row.g]+'</small><h3>'+e(name)+'</h3><p>'+e(body)+'</p>'
    if(id==='tech'){
     html+='<div class="lt"><b>'+e(ranks[rank()])+'</b>　已研究 '+w.lab.known.length+' / '+Object.keys(tech).length+' 项　科研点 '+e(w.lab.points)+'</div>'
    }else if(id==='risk'){
     html+=noticesForBall().slice(0,5).map(r=>'<div class="lt"><b>'+e(noticeText205(r))+'</b><br>'+e(r.tip)+'</div>').join('')
    }else if(['lake','air','pump','climate','stress','closure','waste','start'].includes(id)){
     const water=hasLake()?'水温 '+w.env.waterTemp.toFixed(1)+' °C　溶氧 '+Math.round(wetOxygen())+'%':'本球暂无水域'
     html+='<div class="lt"><b>本球实测</b>　气温 '+w.env.temp.toFixed(1)+' °C　湿度 '+Math.round(humidity())+'%　空气氧气 '+oxygen().toFixed(1)+'%<br>'+water+'　辅助负荷 '+Math.round(100*supportLoad())+'%</div>'
    }
    if(steps.length)html+='<ol>'+steps.map(t=>'<li>'+e(t)+'</li>').join('')+'</ol>'
    if(id==='story')html+='<p><a href="https://biosphere2.org/about/about-biosphere-2" target="_blank" rel="noopener noreferrer">生物圈二号项目史 ↗</a>　<a href="https://agupubs.onlinelibrary.wiley.com/doi/10.1029/94EO00285" target="_blank" rel="noopener noreferrer">氧气流失研究 ↗</a></p>'
   }
   html+='<div class="la">'+(action?jump(action):'')+(s||id==='eden'?jump('详细建议'):'')+'</div>'+chips(row)
   page.innerHTML=html
   if(s)mountModel(id)
  }
  function redraw(reveal=false){
   if(search.value!==term)search.value=term
   const words=normalize(term).split(/\s+/).filter(Boolean)
   const matches=[]
   for(const r of rows){
    if(group&&r.g!==group||here&&!r.species?.here)continue
    let score=0
    for(const t of words){
     if(r.title===t)score+=10
     else if(r.title.includes(t))score+=6
     else if(r.tags.includes(t))score+=4
     else if(r.search.includes(t))score++
     else {score=-1;break}
    }
    if(score>=0)matches.push({r,score})
   }
   matches.sort((a,b)=>b.score-a.score)
   if(!matches.some(m=>m.r.id===chosen))chosen=matches[0]?.r.id
   controls.innerHTML=groups.map((label,i)=>'<button data-libgroup="'+i+'" aria-pressed="'+(group===i&&!here)+'">'+label+'</button>').join('')+
    '<button data-local aria-pressed="'+here+'">本球物种</button><small aria-live="polite">'+matches.length+' 条</small>'
   list.innerHTML=matches.map(({r})=>'<button data-entry="'+r.id+'" aria-pressed="'+(r.id===chosen)+'"><span>'+e(r.name)+'<small>'+
    (r.species?e((r.species.here?'● ':'')+r.species.real):groups[r.g])+'</small></span><em>›</em></button>').join('')
   if(!matches.length)list.innerHTML='<p>没有找到匹配的词条</p><button data-search="">清除筛选</button>'
   if(reveal)list.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'})
   else {list.scrollTop=0;list.scrollLeft=0}
   showPage()
   $('#lib209back').hidden=!history.length
  }
  function show(){
   wide('伊甸百科','<section id="lib209"><div class="ls"><input id="lib209q" type="search" aria-label="搜索百科" placeholder="搜索物种、学名、操作或问题，如「缺氧」"></div><div class="ls" id="lib209tabs" style="margin-top:8px"></div><div class="lb"><div class="ll" aria-label="词条目录"></div><div class="lr" tabindex="0" aria-label="词条详情"></div></div></section>',{'上一词条':()=>{}})
   const badge=document.createElement('small')
   badge.textContent=(w.name||'当前生态球')+'　·　'+sceneName()+'　·　'+stock.filter(s=>s.here).length+' 种现存'
   dlg.querySelector('h2').append(badge)
   const back=$('#actions button')
   back.id='lib209back'
   back.onclick=()=>{
    const prev=history.pop()
    if(!prev)return
    ;[term,group,here,chosen]=prev
    redraw(true)
   }
   $('#actions button:last-child').onclick=()=>{dlg.close();if(typeof onBack==='function')onBack();focus206.closed(true)}
   const root=$('#lib209')
   list=root.querySelector('.ll');page=root.querySelector('.lr');controls=$('#lib209tabs');search=$('#lib209q')
   search.oninput=()=>{
    term=search.value;chosen=null;history=[]
    redraw()
   }
   root.onclick=event=>{
    const b=event.target.closest('button')
    if(!b)return
    const d=b.dataset
    if(d.go){dlg.close();actions(d.go);return}
    if(d.entry){
     chosen=d.entry
     list.querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed','false')
     b.setAttribute('aria-pressed','true')
     showPage()
     return
    }
    if(d.related){
     history.push([term,group,here,chosen])
     term='';group=0;here=false;chosen=d.related
     redraw(true)
     return
    }
    history=[]
    if(d.search!=null){term=d.search;here=false;group=0}
    if(d.libgroup!=null){group=+d.libgroup;here=false}
    if(d.local!=null){here=!here;group=here?1:0}
    chosen=null
    redraw()
   }
   redraw(true)
  }
  show()
 }
 return {open}
})()
