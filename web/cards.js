'use strict';
let winkTimer;
function recentDays(){
 const end=month===ym()?today():month+'-'+pad(monthLast(month));
 const days=Array.from({length:7},(_,i)=>{const d=new Date(end+'T12:00:00');d.setDate(d.getDate()+i-6);return {d:date(d),v:0}});
 const keyed=new Map(days.map(x=>[x.d,x]));
 for(const r of book.rows)if(r.c<8&&keyed.has(r.d))keyed.get(r.d).v+=net(r);
 return days
}
function deck(a){
 const cost=sum(a.filter(r=>r.c<8)),inc=sum(a)-cost,limit=book.budgets[month]||0,left=limit-cost;
 const days=recentDays(),peak=Math.max(1,...days.map(x=>x.v)),basis=Math.max(1,inc,cost);
 const remainingDays=monthLast(month)-Number(today().slice(-2))+1;
 const ratio=limit?Math.min(cost/limit,1):0;
 const bars=days.map(x=>'<i style="height:'+Math.max(7,x.v/peak*100)+'%"></i>').join('');
 const spark='<div class="spark">'+bars+'</div><small>近 7 日支出</small>';
 const donut='<svg class="budgetRing" viewBox="0 0 76 76"><circle cx="38" cy="38" r="31" fill="none" stroke="#fff9" stroke-width="8"/><circle class="arc" cx="38" cy="38" r="31" fill="none" stroke="#508873" stroke-linecap="round" stroke-width="8" pathLength="100" stroke-dasharray="'+ratio*100+' 100" transform="rotate(-90 38 38)"/><text x="38" y="43" text-anchor="middle" fill="#234b39" font-size="14" font-weight="bold">'+(limit?Math.round(ratio*100)+'%':'＋')+'</text></svg><small>'+(limit?'预算已用':'设置预算')+'</small>';
 const flow=['收入','支出'].map((label,i)=>'<span class="flowTrack">'+label+'<i><em style="width:'+100*(i?cost:inc)/basis+'%"></em></i></span>').join('');
 function card(cls,label,val,art,action,summary){
  return '<section class="summaryBox '+cls+'"><span class="cardView"></span><div class="between">'+(cls==='spendSlide'?scopeSelector(true):'<span>'+label+'</span>')+btn(cls==='spendSlide'?'hide':'deckHide',icon(hide?'hidden':'eye',17),'',hide?'显示金额':'隐藏金额')+'</div><div class="amount" style="font-size:'+(val.length>11?'18':val.length>9?'23':val.length>7?'28':'34')+'px">'+val+'</div>'+(hide?'':btn(action,art,'cardChart',label+'详情'))+'<div class="cardFoot">'+summary+'</div></section>'
 }
 const budget=card('budgetSlide',limit?(left>=0?'剩余预算（元）':'超出预算（元）'):'本月预算',limit?amount(Math.abs(left)):'尚未设置',donut,'cardBudget',
 btn('editBudget',limit?'总预算 <b>'+amount(limit)+'</b>　'+(month===ym()&&left>=0?'日均可用 <b>'+amount(Math.floor(left/remainingDays))+'</b>':'已用 <b>'+amount(cost)+'</b>'):'设置预算，查看每天还能花多少','footLink'));
 const data=billGroups(lifetime?book.rows:a);
 const spend=lifetime?totalPanel(data):card('spendSlide','月支出（元）',amount(cost),spark,'trend','<div class="sumPair"><span>收入 <b>'+amount(inc)+'</b></span><span>结余 <b>'+amount(inc-cost)+'</b></span></div>'+(limit?btn('budget','<span class="progress"><i style="width:'+(hide?0:ratio*100)+'%"></i></span><span>'+(left>=0?'预算剩余 ':'超出预算 ')+'¥'+amount(Math.abs(left))+'</span>','budget'):''));
 const netFlow=card('flowSlide','收支结余（元）',amount(inc-cost),flow,'cashFlow','<div class="sumPair"><span>'+(month===ym()?'今天':'月末当天')+' <b>'+amount(days[6].v)+'</b></span><span>近 7 天 <b>'+amount(sum(days))+'</b></span></div>');
 return '<div class="deck"><div class="panels">'+budget+spend+netFlow+categoryPanel(data)+'</div><div class="pager">'+['预算','支出','结余','分类'].map((n,i)=>btn('slide:'+i,'<span></span>'+n,i===cardIndex?'lit':'','显示'+n)).join('')+'</div></div>'
}
function cardTap(a,i){
 if(a==='hello'){
  const host=$('.brandCat'),img=host.querySelector('img');spring(img);sparkle(host);
  img.src='./wink.svg';clearTimeout(winkTimer);winkTimer=setTimeout(()=>{img.src='./jindou.svg'},900);return
 }
 if(a==='trend'){
  const days=recentDays(),peak=Math.max(1,...days.map(x=>x.v));
  return sheet('近 7 日支出','<p class="hint">'+days[0].d+' 至 '+days[6].d+'</p><div class="big">¥ '+amount(sum(days))+'</div>'+days.map((x,k)=>btn('trendDay:'+k,'<span>'+x.d.slice(5).replace('-','/')+'</span><i><em style="width:'+100*x.v/peak+'%"></em></i><b>'+amount(x.v)+'</b>'+icon('right',14),'trendRow')).join(''))
 }
 if(a==='trendDay'){
  const day=recentDays()[i],list=book.rows.filter(r=>r.c!==8&&r.d===day.d);
  return sheet(dateChoice(day.d)+' · 支出','<div class="big">¥ '+amount(day.v)+'</div>'+(list.length?lines(list):'<p class="hint">当天没有支出</p>')+btn('trend','返回近 7 日','endPlan'))
 }
 const list=rows(),income=list.filter(r=>r.c===8),spent=list.filter(r=>r.c!==8);
 if(a==='cashFlow')return sheet(monthName()+'收支','<p class="hint">收支结余（元）</p><div class="big">'+amount(sum(income)-sum(spent))+'</div>'+[income,spent].map((x,k)=>btn('cashRows:'+k,(k?'净支出':'收入')+' · '+x.length+' 笔<span>¥ '+amount(sum(x))+' '+icon('right',15)+'</span>','line')).join('')+'<p class="hint">退款抵扣原消费月支出。存钱罐的存取不计入收支。</p>');
 const selected=i?spent:income;
 return sheet(i?'净支出':'收入',(selected.length?lines(selected):'<p>当月没有记录</p>')+btn('cashFlow','返回收支','endPlan'))
}
