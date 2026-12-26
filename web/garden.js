'use strict';
const seasonNames=['跟随月份','春天','夏天','秋天','冬天'],weatherNames=['随季节','晴天','细雨','飘雪'],timeNames=['跟随时间','白天','夜晚'];
const bonusNames=['猫爬架','星空仪','毛线篮','阅读椅'],bonusGoal=[3,7,3,7];
const styles=['清单管家','暖心收藏家','追星旅人','棋局规划师','动手达人','灵感画家','花束诗人','书页侦探','滑板玩家','舞台之星','气球旅行家','点子发明家','行动队长','甜点分享家','花园园丁','登峰伙伴'];
decor.push(...bonusNames);
const pairs=[3,5,6,0,-1,1,2];
function countsFor(b){
 const saving=new Set(),noted=new Set();
 (b.jars||[]).forEach(j=>j.moves.forEach(m=>{if(m.v>0)saving.add(m.d)}));
 b.rows.forEach(r=>{if(r.m>=0&&r.m<5)noted.add(r.d)});
 return [saving.size,saving.size,noted.size,noted.size]
}
function syncGarden(b){
 if(!b.home)return b;
 const h=Object.assign({season:0,weather:0,day:0,unlocks:0},b.home);
 const count=countsFor(b);
 h.off=h.off.concat([true,true,true,true]).slice(0,7);
 count.forEach((n,i)=>{if(n>=bonusGoal[i])h.unlocks|=1<<i});
 b.home=h;return b
}
function roomValid(h){
 return [[h.season,4],[h.weather,3],[h.day,2],[h.unlocks,15]].every(([k,max])=>k===undefined||Number.isInteger(k)&&k>=0&&k<=max)
}
function hasItem(i){return i<3?i<book.home.level:!!(book.home.unlocks&(1<<(i-3)))}
function earned(){return decor.filter((_,i)=>hasItem(i)).length}
function ambience(){
 const h=book.home,d=new Date(),hour=d.getHours(),night=h.day?h.day===2:hour>=18||hour<6;
 const season=h.season||[4,4,1,1,1,2,2,2,3,3,3,4][d.getMonth()];
 const weather=h.weather||[0,0,0,0,3][season];
 return {night,season,weather}
}
function fishShape(){
 return '<svg width="46" height="34" viewBox="0 0 46 34" stroke="#643e2c" stroke-width="1.8" stroke-linejoin="round"><path fill="#feaa69" d="M27 11L18 3L16 13M10 15L2 7V27L11 20"/><path fill="#ff9058" d="M8 17Q26 -4 44 17Q28 39 8 17Z"/><path d="M24 8Q17 16 24 26M29 9Q23 17 29 25" stroke="#fff1bd" stroke-width="3" fill="none"/><circle cx="35" cy="15" r="1.5"/></svg>'
}
function scenery(preview){
 const h=book.home,{night,season,weather}=ambience();
 const particle=weather===3?'snow':weather===2?'rain':season===1?'sakura':season===3?'maple':'glint';
 const show=i=>preview?[0,1,2,4].includes(i):displayItem(i);
 let pieces='';
 [0,3,4,2,6,1,5].forEach(i=>{if(show(i))pieces+='<div aria-hidden="true" class="sprite s'+(i+1)+'"></div>'});
 return '<div class="scenery season'+season+(night?' moon':'')+'"><img class="roomArt" src="./'+(night?'night':'room')+'.webp" alt="'+seasonNames[season]+(night?'夜晚':'白天')+'的小屋"><div class="windowFX '+particle+'">'+Array.from({length:18},(_,i)=>'<i style="left:'+i*5.6+'%;animation-delay:-'+(i*1.71%4)+'s;animation-duration:'+((particle==='rain'?.65:3.6)*(1+i%6/9))+'s"></i>').join('')+'</div>'+pieces+kitten()+'<span class="toy" hidden>'+fishShape()+'</span><span class="snack">'+fishShape()+'</span></div>'
}
function roomOptions(){
 const h=book.home;
 sheet('窗外的风景',[['day','时间',timeNames],['season','季节',seasonNames],['weather','天气',weatherNames]].map(([k,title,names])=>'<p>'+title+'</p><div class="tabs sceneryOpts">'+names.map((s,i)=>btn('scene-'+k+':'+i,s,i===h[k]?'active':'')).join('')+'</div>').join('')+'<p class="hint">跟随本机时间，早 6 点天亮，晚 6 点入夜。季节与天气是房间装饰。</p>'+btn('close','完成','primary'))
}
function petControls(){
 const {night,season}=ambience();
 return '<div class="petButtons">'+btn('stroke','摸摸头')+btn('fish','逗猫')+btn('feed','喂小鱼')+btn('rest','哄睡')+'</div>'+btn('scenes',seasonNames[season]+' · '+(night?'夜晚':'白天')+'　换风景 '+icon('right',12),'landscape')
}
function furniture(){
 const count=countsFor(book);
 const list=decor.map((name,i)=>{
 const have=hasItem(i),desc=i<3?rules[i]:(i<5?'存钱':'记录消费心情')+' · '+Math.min(count[i-3],bonusGoal[i-3])+'/'+bonusGoal[i-3]+' 天';
 return '<div class="line"><span class="miniItem"><span class="sprite s'+(i+1)+'"></span></span><div class="detail"><b>'+name+'</b><small>'+desc+'</small></div>'+(have?btn('toggle:'+i,book.home.off[i]?'摆上':'收起','soft'):btn('preview:'+i,'试摆','soft'))+'</div>'
 }).join('');
 return '<h2 class="title">我的家具</h2><p class="hint">相同位置的家具可以替换，试摆不影响解锁进度。</p><section class="block lines">'+list+'</section>'
}
let trial=-1;
function displayItem(i){
 return trial===i||(trial<0||pairs[i]!==trial)&&hasItem(i)&&!book.home.off[i]
}
function roomPage(){
 const h=book.home;
 return '<section class="studio">'+scenery(trying)+btn('stroke','','pat','摸摸'+petName())+'<span class="bubble" role="status">'+(trial>=0?'试摆 · '+decor[trial]:trying?'试摆中 · 不会改变进度':'回来啦，摸摸我吧')+'</span></section>'+petControls()+'<div class="between title"><h2>'+petName()+'的小屋</h2>'+btn('rename','改名字','soft')+'</div><section class="block"><div class="between"><b>已解锁 '+earned()+' / 7 件家具</b>'+btn('try',trying||trial>=0?'结束试摆':'试摆一套','soft')+'</div><p class="hint">'+(h.level===3?'分天存钱、记录心情还可以收集更多家具。':rules[h.level]+'，解锁'+decor[h.level]+'。已获得的家具会一直保留。')+'</p>'+btn('bank','去心愿存钱罐','primary')+'</section>'+planCard()+furniture()
}
async function gardenAction(a,i){
 if(a.startsWith('scene-')){
 const key=a.slice(6);if(await persist({home:Object.assign({},book.home,{[key]:i})})){render();roomOptions()}return
 }
 switch(a){
 case 'scenes':return roomOptions();
 case 'stroke':return playWith('stroke');
 case 'feed':return playWith('treat');
 case 'rest':return playWith('rest');
 case 'fish':return playWith('play');
 case 'preview':trying=false;trial=i;return refresh();
 case 'try':trying=trial===-1&&!trying;trial=-1;return render();
 case 'toggle':{
 const off=book.home.off.slice();off[i]=!off[i];if(!off[i]&&pairs[i]>=0)off[pairs[i]]=true;
 trying=false;trial=-1;return updateHome({off})}
 }
}
function portrait(i){
 return '<span class="portrait" style="background-position:'+(i%4*100/3)+'% '+(Math.floor(i/4)*100/3)+'%"></span>'
}
function habitReport(){
 const a=rows().filter(r=>net(r)>0&&r.c!==8),marked=a.filter(r=>r.m<5);
 if(!a.length)return '';
 const byName=new Map();
 for(const r of a){
 const name=r.n.trim().toLowerCase().replace(/\s/g,'');
 if(!name)continue;
 const k=r.c+'|'+name;
 if(!byName.has(k))byName.set(k,[]);
 byName.get(k).push(r)
 }
 const repeats=Array.from(byName.values()).filter(g=>g.length>=2).sort((x,y)=>y.length-x.length)[0];
 let message='<h3>本月的消费线索</h3><p>共 '+a.length+' 笔支出，标记了 '+marked.length+' 笔心情。</p>';
 message+=moodReview(marked);
 message+=repeats?'<p><b>重复消费</b>　「'+esc(repeats[0].n)+'」出现 '+repeats.length+' 次，共 ¥ '+amount(sum(repeats))+'。这是你想保留的日常吗？</p>':'<p>暂未发现同分类、同备注的重复消费。</p>';
 return '<section class="block habits">'+message+'<small>按本月记录统计，空备注不参与重复识别。</small></section>'
}
