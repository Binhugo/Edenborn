function canStock(k,p){
 const local=p?micro(p):null
 if(k===2&&waterStress()>.7)return false
 if(k>=7)return plantStress(k-7)<.8
 let [,l,h,a,b,o]=tolerances[k],fish=k===2
 return (!(fish||k===3)||hasLake())&&(fish?wetOxygen():oxygen())>=o*.84&&
 inRange(fish?w.env.waterTemp:(local?.temp??w.env.temp),l,h)<(fish?5:7)&&inRange(local?.rh??humidity(),a,b)<18&&
 (hasLake()||w.env.ground>=8)
}
function climateConsole(){
 const c=w.ctrl,e=w.env,lock=w.closed||w.pending||w.report
 const q=w.study.active
 let waterDraft=false
 const fields=[
 ['heatOn','温控器','temp',-15,45,'°C'],['','昼夜温差','swing',0,24,'°C'],
 ['mistOn','喷雾调湿器','rh',10,98,'%'],['soilOn','灌排系统','soil',5,96,''],
 ['lightOn','定时补光灯','light',3,20,' h'],['windOn','水体换气','wind',0,w.equipment.pump?250:100,'%'],['shadeOn','遮光布','shade',0,80,'%'],['ventOn','外部换气','vent',0,100,'%']]
 const dial=([on,label,key,min,max,u])=>'<label>'+(on?'<input type="checkbox" id="'+on+'">':'<span></span>')+label+'<input type="range" id="dial'+key+'" min="'+min+'" max="'+max+'" value="'+(c[key]??35)+'"><output></output></label>'
 const need=tolerances.map(([name,l,h,a,b,o],k)=>'<tr><td>'+name+'</td><td>'+l+' ~ '+h+'°'+(k===2||k===9?' 水':'')+'</td><td>'+(b===100?'—':a+'–'+b+'%')+'</td><td>'+(k===2?'溶氧 ≥ 68%':o?'氧 ≥ '+o+'%'+(k===3?' · 有湖':''):k===9||k===14?'水域 · 有光':'土水 '+rootWater[k-7].join('–')+' · '+lightNeeds[k-7]+' h')+'</td><td style="color:'+(canStock(k)?'#137563">可引入':'#ac4818">不宜')+'</td></tr>').join('')
 wide('环境台 · '+sceneName(),
 '<div class="career" id="currentClimate"><b>实测　'+e.temp.toFixed(1)+' °C　湿度 '+Math.round(humidity())+'%　土水 '+Math.round(e.ground)+'　氧 '+oxygen().toFixed(1)+'%</b><span>'+(hasLake()?'水温 '+e.waterTemp.toFixed(1)+' °C　溶氧 '+Math.round(wetOxygen())+'%':'无水面')+'</span></div>'+
 (lock?'<p>封闭和结算期间锁定设置。已启用的环境模拟继续运行。'+escapeText(realismText(w.report||{real:realismResult(w.review)}))+'</p>':'')+
 '<fieldset id="climateBoard" '+(lock?'disabled':'')+'><div class="clRow">研究目标 <select id="goalClimate">'+climates.map(([name],i)=>'<option value="'+i+'">'+name+'</option>').join('')+'</select> <button id="preset">填入参考值</button> <label class="seasonSwitch"><input type="checkbox" id="seasons"> 四季循环 <b id="seasonFlag"></b></label></div><p id="bands"></p>'+
 ''+(q?'<div class="studyDraft"><button id="studyPreset">填入课题参数</button><span id="studyNote">'+escapeText(q.name)+' · '+variables[q.key][0]+' '+q.a+variables[q.key][1]+'，应用后生效</span></div>':'')+'<div class="kitTitle"><b>设备设置</b><span id="energyPreview"></span></div><div class="gearGroup">环境模拟 · 封闭后保留<span>光照、温度与自然风力</span></div><div class="dials">'+[0,1,4,6,5].map(i=>dial(fields[i])).join('')+'<div class="kitHelp" id="windNote"></div></div>'+
 '<div class="gearGroup assisted">主动辅助 · 随策略撤除<span>当前功率 '+Math.round(supportPower()*100)+'%</span></div><div class="dials">'+[2,3,7].map(i=>dial(fields[i])).join('')+'<div class="kitHelp">外部换气低于 19% 氧时补氧排碳，待机不计负荷。<span id="ventPreview"></span></div></div>'+
 '<div class="clRow">湖水 '+Math.floor(e.lake)+'　经费 ◆ '+w.funds+' <button id="fillLake" '+(e.lake>180||w.funds<6?'disabled':'')+'>注水 120 · ◆ 6</button> <button id="seedLake" '+(!hasLake()||w.funds<4?'disabled':'')+'>引入水藻 · ◆ 4</button></div>'+
 '</fieldset><p class="muted">注水和引藻立即生效。设备需应用设置，稳定半天后可切换地表。关闭四季仍保留昼夜。</p>'+
 '<details><summary>查看物种适生范围</summary><table class="needs"><tr><th>物种</th><th>温度</th><th>湿度</th><th>其他条件</th><th>当前</th></tr>'+need+'</table></details>',
 lock?{}:{应用设置:()=>{
 if(waterDraft)setVariable(w,q.key,q.a)
 c.target=+goal.value;c.seasons=seas.checked
 for(let [on,,key] of fields){if(on)c[on]=board.querySelector('#'+on).checked;c[key]=+board.querySelector('#dial'+key).value}
 if(!c.seasons&&w.mode===2)w.mode=3
 learned20('preset');note('调整环境 · '+climates[c.target][0]);hud();save('auto');redraw=true;toast('已应用 · '+(paused?'请恢复运行':'等待实测环境变化'))
 }})
 const board=$('#climateBoard'),goal=$('#goalClimate'),seas=$('#seasons')
 goal.value=c.target;seas.checked=c.seasons
 function preview(){
 const h=$('#lightOn').checked?+$('#diallight').value:seas.checked?Math.round(annual20([12,15,11,8])*10)/10:12
 const pct=$('#shadeOn').checked?+$('#dialshade').value:0
 $('#energyPreview').textContent='日照 '+h+' h · 透光 '+(100-pct)+'% · 等效 '+(h*(1-pct/100)).toFixed(1)+' h'
 const wind=$('#windOn').checked?+$('#dialwind').value:100
 $('#windNote').textContent='水体换气实效 '+Math.round(effectiveWind(wind))+'% · 仅超过 100% 的增氧泵部分随策略撤除。'
 $('#ventPreview').textContent=' 可用功率 '+($('#ventOn').checked?Math.round(+$('#dialvent').value*supportPower()):0)+'%。'
 $('#seasonFlag').textContent=seas.checked?'开':'关'
 }
 board.oninput=preview

 goal.onchange=()=>$('#bands').textContent=['气温','湿度','土水','光照','温差'].map((n,i)=>n+' '+climates[+goal.value][i+1].join('–')+['°C','%','','h','°C'][i]).join('　')
 goal.onchange()
 for(let [on,,key,,,u] of fields){
 const el=$('#dial'+key)
 if(on)$('#'+on).checked=c[on]
 el.oninput=()=>{el.nextElementSibling.value=el.value+u;$('#'+(on||'heatOn')).checked=true}
 el.nextElementSibling.value=el.value+u
 }
 preview()
 if(q)$('#studyPreset').onclick=()=>{
 const draft=studySettings(q)
 goal.value=draft.target;goal.onchange();seas.checked=false
 for(const [on,,key] of fields){
 const el=$('#dial'+key)
 el.value=draft[key]??c[key]??35;el.oninput()
 if(on)$('#'+on).checked=draft[on]??!!c[on]
 }
 waterDraft=q.key==='waterSet'
 $('#studyNote').textContent='待应用 · 关闭四季，启用温湿度、灌排和光照控制'+(waterDraft?'，水温 '+q.a+' °C':'')
 preview();guideButton($('#actions button'),'确认参数后，点击应用设置')
 }
 $('#preset').onclick=()=>{
 waterDraft=false
 if(q)$('#studyNote').textContent='已填入气候参考值，课题另有指定参数'
 seas.checked=false
 const r=climates[+goal.value]
 fields.forEach(([,,key],i)=>{
 if(key==='vent')return
 if(key==='shade'){$('#shadeOn').checked=false;return}
 let el=$('#dial'+key),pair=r[[1,5,2,3,4,0][i]]
 el.value=i===5?100:Math.round((pair[0]+pair[1])/2);el.oninput()
 })
 preview()
 }
 function charge(water){
 if(lock)return
 if(water){e.lake+=120;w.hasPond=true;w.funds-=6}
 else{const issue=intakeReason('algae',limits(true));if(issue)return toast(issue);w.algae+=12;w.started=true;w.funds-=4}
 note(water?'注入湖水':'引入水藻');redraw=true;hud();save('auto')
 if(hasLake())$('#currentClimate span').textContent='水温 '+e.waterTemp.toFixed(1)+' °C　溶氧 '+Math.round(wetOxygen())+'%'
 all('.needs td:last-child').forEach((cell,i)=>{cell.textContent=canStock(i)?'可引入':'不宜';cell.style.color=canStock(i)?'#137563':'#ac4818'})
 $('#fillLake').disabled=e.lake>180||w.funds<6
 $('#seedLake').disabled=!hasLake()||w.funds<4
 $('#fillLake').parentElement.firstChild.textContent='湖水 '+Math.floor(e.lake)+'　经费 ◆ '+w.funds+'　藻 '+Math.floor(w.algae)+' '
 }
 $('#fillLake').onclick=()=>{
  charge(true)
  if(guide209.running()&&!w.closed&&$('#studyPreset'))guideButton($('#studyPreset'))
 }
 $('#seedLake').onclick=()=>charge(false)
}
