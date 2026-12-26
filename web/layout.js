'use strict';
Object.assign(icons,{
 search:'M18 10A8 8 0 1 1 2 10A8 8 0 1 1 18 10M16 16L22 22',
 prefs:'M4 7H14M18 7H21M4 17H7M11 17H21M18 7A2 2 0 1 1 14 7A2 2 0 1 1 18 7M11 17A2 2 0 1 1 7 17A2 2 0 1 1 11 17',
 copies:'M5 8V5Q5 3 7 3H20V17H17M3 8H16V21H3Z',
 swap:'M3 8H20L15 3M21 16H4L9 21',
 pen:'M4 16L17 3L21 7L8 20L3 21ZM14 6L18 10'
})
let allTime=false,statKind=1,avatarChoice=0;
function head(){
 if(page>=4)return '<header>'+btn('page:3',icon('left'),'','返回我的')+'<h2>'+(page===4?'心愿存钱罐':'小猫养成')+'</h2>'+(page===4?btn('create','＋ 新建','soft'):btn('bank','存钱罐','soft'))+'</header>';
 if(page===1)return '<header><h1>查账单</h1>'+btn('hide',icon(hide?'hidden':'eye',19),'','切换金额显示')+'</header>';
 if(page===3)return '<header><h1>我的</h1></header>';
 return '<header><div class="row">'+btn('hello','<img class="brandNut" src="./jindou.svg" alt="">','brandCat','和金豆打招呼')+'<h1>金豆记账</h1>'+(sample?'<small class="demoTag">体验账本</small>':'')+'</div>'+btn('month',icon('calendar',16)+' '+monthName()+' '+icon('down',14),'date')+'</header>'
}
function navigation(){
 return '<nav aria-label="主导航">'+btn('page:0',icon('账单',22)+'账本',page<3?'on':'')+btn('new:5',icon('add',30),'recordNow','记一笔')+btn('page:3',icon('我的',22)+'我的',page>=3?'on':'')+'</nav>'
}
let entryCount=60;
function ledger(a){
 const across=page===1&&allTime;
 const source=across?book.rows.slice().sort((x,y)=>y.d.localeCompare(x.d)||y.id-x.id):a;
 const term=query.trim().toLowerCase(),exact=hide?0:price(term.replace(/^[¥￥]/,'').replace(/,/g,''));
 const data=source.filter(r=>(filter<0||r.m===filter)&&(!term||r.n.toLowerCase().includes(term)||(cats[r.c]||'收入').includes(term)||(r.sub||'').includes(term)||r.v===exact||(!!exact&&net(r)===exact)));
 const expense=sum(data.filter(r=>r.c!==8));
 const tally=page===1?'<div class="results"><b>'+data.length+' 笔</b><span>支出 ¥ '+amount(expense)+'</span><span>收入 ¥ '+amount(sum(data)-expense)+'</span></div>':'';
 const days=new Map();
 data.slice(0,entryCount).forEach(r=>{if(!days.has(r.d))days.set(r.d,[]);days.get(r.d).push(r)});
 const yesterday=new Date();yesterday.setDate(yesterday.getDate()-1);
 const entries=Array.from(days,([d,day])=>{
  const dateName=(across?d.slice(0,4)+'年':'')+ +d.slice(5,7)+'月'+(+d.slice(-2))+'日',label=d===today()?'今天':d===date(yesterday)?'昨天':'周'+'日一二三四五六'[new Date(d+'T12:00:00').getDay()];
  const daily=data.length>entryCount&&data[entryCount].d===d?data.filter(r=>r.d===d):day;
  const spent=sum(daily.filter(r=>r.c!==8)),earned=sum(daily)-spent;
  return '<div class="day between"><span>'+label+'　'+dateName+'</span><span>'+(earned?'收 '+amount(earned)+'　':'')+(spent?'支 '+amount(spent):'')+'</span></div>'+lines(day)
 }).join('');
 return tally+(entries+(data.length>entryCount?btn('moreRows','加载更多 · 还有 '+(data.length-entryCount)+' 笔','soft ledgerMore'):'')||(page===1||filter>=0||query?'<div class="empty">没找到匹配的账单</div>':'<div class="firstNote"><img src="./jindou.svg" alt=""><b>从第一笔开始</b><p>点下方「＋」，记下今天的收支。</p></div>'))
}
function detailsPage(a){
 return (page===1?'<div class="findrow"><input id="search" type="search" placeholder="分类、备注或金额" value="'+esc(query)+'"><button type="button" class="rangePick" data-act="scope" aria-pressed="'+allTime+'">'+(allTime?'全部月份':(+month.slice(5))+' 月')+' '+icon('down',12)+'</button>'+btn('endSearch','取消')+'</div><div class="filterRow">'+btn('filter:-1','全部',filter===-1?'selected':'')+moods.concat('未标记').map((name,i)=>btn('filter:'+i,name,filter===i?'selected':'')).join('')+'</div>':'')+'<div id="entries">'+ledger(a)+'</div>'
}
function accountRow(action,symbol,title,value=''){
 return btn(action,'<span class="row">'+icon(symbol,19)+title+'</span><span class="row"><small>'+value+'</small>'+icon('right',15)+'</span>','accountRow')
}
function userPage(){
 const h=book.home;
 return '<section class="userPanel">'+btn('avatar',portrait(h.avatar||0)+'<span class="avatarEdit">'+icon('pen',12)+'</span>','myPic','选择头像')+
 '<div class="person"><h2>'+esc(h.nickname||'金豆同学')+'</h2><small>'+(sample?'体验账本 · 示例数据':'个人账本 · 本机保存')+'</small></div>'+btn('avatar','编辑资料','soft')+'</section>'+
 '<div class="myThings">'+btn('bank','<b>心愿存钱罐</b><small>'+(jars().length?'已攒 ¥ '+amount(totalSaved()):'新建心愿')+'</small>'+glass(jars()[0]||{g:0,moves:[],target:1}),'myVault')+
 btn('room','<b>'+petName()+'的小屋</b><small>家具 '+earned()+' / 7</small><span class="sprite s0"></span>','myRoom')+'</div>'+
 '<h3 class="groupTitle">账本设置</h3><section class="groupBox">'+
 accountRow('budget','收入','月度预算',monthName())+accountRow('cycles','calendar','周期账单',schedules().length?schedules().length+' 项':'未设置')+accountRow('typePick','健康','MBTI 偏好',h.type||'未选择')+'</section>'+
 '<h3 class="groupTitle">数据管理</h3><section class="groupBox">'+accountRow('backup','copies','备份账本')+accountRow('restore','账单','恢复备份')+runtime.rewardLink()+'</section><p class="privacy">'+runtime.privacy+'</p>'
}
function editIdentity(){
 const h=book.home;avatarChoice=h.avatar||0;
 sheet('编辑资料','<label class="nickname">昵称<input id="nickname" maxlength="12" placeholder="金豆同学" value="'+esc(h.nickname||'')+'"></label><h3>选择头像</h3><div class="avatars">'+types.map((_,i)=>btn('pick:'+i,portrait(i),i===avatarChoice?'selected':'',styles[i])).join('')+'</div>'+btn('identity','保存资料','primary'))
}
function workspace(a){
 if(page===3)return userPage();
 if(page===4)return bank();
 if(page===5)return roomPage();
 if(page===1)return detailsPage(a);
 return (page===2?'':deck(a)+dueBanner())+'<div class="viewTabs">'+btn('page:0','明细',page===2?'':'current')+btn('page:2','统计',page===2?'current':'')+(page===2?(a.some(x=>x.c!==8&&net(x)>0)?btn('poster','月报 '+icon('right',14),'viewTool'):''):page===0?btn('search',icon('search',19),'viewTool','搜索和筛选'):'')+'</div>'+(page===2?analysisPage(a):detailsPage(a))
}
