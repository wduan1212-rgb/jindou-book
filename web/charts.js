'use strict';
function expenseChart(out,cost){
 const labels=statKind?cats:moods.concat('未标记');
 const palette=statKind?['#f1ac38','#75adda','#e98972','#ae7758','#ae99dd','#679c82','#e28aaa','#aaa9aa']:['#ecae39','#fa9987','#76ac8c','#ac94dc','#79a6df','#c8c4bc'];
 const groups=labels.map((name,i)=>{
  const part=out.filter(r=>(statKind?r.c:r.m)===i);
  return {name,i,v:sum(part),n:part.length,color:palette[i]}
 }).filter(g=>g.n).sort((x,y)=>y.v-x.v);
 const pct=v=>v===cost?'100%':v*1000<cost?'＜0.1%':v/cost>.999?'＞99.9%':Number((v*100/cost).toFixed(1))+'%';
 let offset=0;
 const arcs=groups.map(g=>{
  const len=g.v*100/cost,gap=groups.length>1?Math.min(.75,len*.1):0;
  const arc='<circle cx="60" cy="60" r="49" pathLength="100" fill="none" stroke="'+g.color+'" stroke-width="15" stroke-dasharray="'+(len-gap)+' '+(100-len+gap)+'" stroke-dashoffset="'+(-offset)+'"/>';
  offset+=len;return arc
 }).join('');
 const top=groups[0];
 const rowsBySize=groups.map(g=>btn((statKind?'category:':'filter:')+g.i,
 '<span class="swatch" style="background:'+g.color+'"></span><span class="rankName">'+g.name+'</span><small>'+pct(g.v)+'</small><b>'+amount(g.v)+'</b>'+icon('right',13),'rankRow'));
 const ranking=rowsBySize.slice(0,3).join('')+(groups.length>3?'<details class="moreRanks"><summary>其余 '+(groups.length-3)+' 项</summary>'+rowsBySize.slice(3).join('')+'</details>':'');
 return '<section class="distribution"><div class="between"><h2>支出去向</h2><div class="segments">'+btn('kindView:1','分类',statKind?'selected':'')+btn('kindView:0','心情',statKind?'':'selected')+'</div></div><div class="chartTop"><div class="donut"><svg viewBox="0 0 120 120" aria-hidden="true"><g transform="rotate(-90 60 60)">'+arcs+'</g></svg><div><b>'+pct(top.v)+'</b><small>'+top.name+'</small></div></div><div class="chartNote"><small>'+(groups[1]&&groups[1].v===top.v?'并列最高':'占比最高')+' · '+top.name+'</small><strong>¥ '+amount(top.v)+'</strong><small>'+top.n+' 笔 · '+(groups.length>1?'其余 ¥ '+amount(cost-top.v):'全部支出')+'</small></div></div>'+ranking+'</section>'
}
function timeline(out){
 const days=new Date(+month.slice(0,4),+month.slice(5),0).getDate(),values=Array(days).fill(0);
 out.forEach(r=>values[+r.d.slice(-2)-1]+=net(r));
 const max=Math.max(...values),peak=values.indexOf(max);
 const bars=values.map((v,i)=>{
 const d=i+1;
 return v?btn('day:'+d,'<i style="height:'+Math.max(6,100*v/max)+'%"></i>',i===peak?'peak':'',d+'日 支出 '+amount(v)):'<span></span>'
 }).join('');
 return '<section class="timeline"><div class="between"><h2>每日支出</h2><small>'+ (peak+1)+' 日最高　¥ '+amount(max)+'</small></div><div class="daysPlot">'+bars+'</div><div class="between"><small>1 日</small><small>15 日</small><small>'+days+' 日</small></div></section>'
}
function breakdown(a,i){
 const list=rows().filter(r=>r.c!==8&&net(r)>0&&(a==='day'?+r.d.slice(-2)===i:r.c===i));
 const name=a==='day'?monthName()+i+'日':cats[i];
 sheet(name,'<p class="hint">'+list.length+' 笔支出　合计 ¥ '+amount(sum(list))+'</p>'+(a==='category'?subReport(list):'')+lines(list))
}
function analysisPage(a){
 const out=a.filter(r=>r.c!==8&&net(r)>0),cost=sum(out);
 if(!cost)return budgetStatus()+'<div class="firstNote"><img alt="" src="./jindou.svg"><b>这个月还没有支出</b><p>记下第一笔，就能看到钱花在哪儿。</p></div>';
 return '<div class="statSummary"><span><small>月支出（元）</small><b>'+amount(cost)+'</b></span><span><small>支出笔数</small><b>'+out.length+'</b></span><span><small>平均每笔</small><b>'+amount(Math.round(cost/out.length))+'</b></span>'+btn('hide',icon(hide?'hidden':'eye',18),'','切换金额显示')+'</div>'+comparisonLink()+expenseChart(out,cost)+timeline(out)+budgetStatus()+'<details class="fold"><summary>消费人格 · '+profile().title+'</summary>'+insight()+habitReport()+'</details>'
}

// Compare completed months in full. For a month in progress, match elapsed days.
function monthlyChange(){
 const first=new Date(month+'-01T12:00:00');
 first.setMonth(first.getMonth()-1);
 const prior=date(first).slice(0,7),current=month===ym();
 const end=current?Math.min(+today().slice(-2),monthLast(prior)):31;
 const series=[month,prior].map(key=>{
  const values=cats.map(()=>0);
  let count=0;
  for(const r of book.rows){
   if(r.c===8||!net(r)||r.d.slice(0,7)!==key||+r.d.slice(-2)>end)continue;
   values[r.c]+=net(r);count++
  }
  return {key,values,count,total:values.reduce((a,b)=>a+b,0)}
 });
 if(series.some(x=>!x.count))return null;
 const [now,last]=series;
 const changes=cats.map((name,i)=>({name,delta:now.values[i]-last.values[i],now:now.values[i],last:last.values[i]})).filter(x=>x.now||x.last).sort((a,b)=>Math.abs(b.delta)-Math.abs(a.delta));
 return {now,last,changes,current,end,delta:now.total-last.total}
}
function changeLabel(delta){
 return !delta?'持平':(delta>0?'多支出 ':'少支出 ')+'¥'+amount(Math.abs(delta))
}
function comparisonLink(){
 const c=monthlyChange();if(!c||hide)return '';
 const same=c.current?'1–'+c.end+' 日 · 较上月同期':'较上月';
 return btn('compare','<span>'+same+'</span><b>'+changeLabel(c.delta)+' '+icon('right',13)+'</b>','compareLink')
}
function showComparison(){
 const c=monthlyChange();if(!c||hide)return;
 const label=k=>+k.slice(5)+' 月';
 const main=c.changes[0];
 const desc=c.current?'两个月均取 1–'+c.end+' 日':'两个完整月份';
 sheet('月度支出对比','<div class="changeCard"><small>'+desc+' · 仅统计已记支出</small><h2>较上月'+changeLabel(c.delta)+'</h2><p>'+(main.delta?'变化最大的是'+main.name+'，'+changeLabel(main.delta)+'。':'各分类支出均持平。')+'</p></div>'+
 '<div class="compareTable"><small>分类</small><small>'+label(c.now.key)+'</small><small>'+label(c.last.key)+'</small><small>差额</small>'+
 [{name:'合计',now:c.now.total,last:c.last.total,delta:c.delta}].concat(c.changes).map(g=>'<b>'+g.name+'</b><span>'+fmt(g.now)+'</span><span>'+fmt(g.last)+'</span><span class="'+(g.delta>0?'up':'down')+'">'+(g.delta>0?'+':'')+fmt(g.delta)+'</span>').join('')+'</div>')
}
