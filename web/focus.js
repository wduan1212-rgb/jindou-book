'use strict';
// The carousel keeps a single category slot. Only an explicit pin is persisted.
let lifetime=false,peekCategory=null,peekMonth='';
function billGroups(list){
 const groups=cats.map((name,i)=>({name,i,n:0,value:0}));
 let cost=0,income=0;
 for(const row of list){
  if(row.c===8){income+=row.v;continue}
  const value=net(row);
  if(value<=0)continue;
  groups[row.c].value+=value;groups[row.c].n++;cost+=value
 }
 const ranked=groups.slice().sort((a,b)=>b.value-a.value||a.i-b.i);
 return {groups,ranked,cost,income}
}
function selectedFocus(data){
 const pin=book.home.pinnedCategory;
 if(peekMonth===month&&peekCategory!==null)return peekCategory;
 if(Number.isInteger(pin))return pin;
 return hide?0:data.ranked[0].i
}
function scopeSelector(label=false){
 const name=month===ym()?'本月':(+month.slice(5))+'月';
 return '<div class="scopeSelector">'+btn('spanMode:0',name+(label?'支出':''),lifetime?'':'scopeActive')+btn('spanMode:1',label?'累计支出':'累计',lifetime?'scopeActive':'')+'</div>'
}
function focusSheet(){
 const data=billGroups(lifetime?book.rows:rows()),index=selectedFocus(data),pin=book.home.pinnedCategory;
 sheet('关注哪个分类？','<div class="focusOptions">'+data.groups.map(g=>btn('focusPick:'+g.i,stamp(g.i,27)+'<b>'+g.name+'</b><small>¥ '+amount(g.value)+'</small>',index===g.i?'chosenFocus':'')).join('')+'</div><p class="hint">'+(Number.isInteger(pin)?'默认显示「'+cats[pin]+'」，临时查看其他分类不影响设置。':'默认显示花费最多的一类。点卡片上的星标可固定分类。')+'</p>'+btn('focusReset','自动显示支出最高的分类','primary'))
}
function shareRing(value,total){
 const share=total?value/total:0;
 const label=!total?'—':share>0&&share<.01?'＜1%':share<1&&share>.99?'＞99%':Number((share*100).toFixed(1))+'%';
 return '<svg class="budgetRing" viewBox="0 0 76 76" aria-hidden="true"><circle cx="38" cy="38" r="31" fill="none" stroke="#fff9" stroke-width="8"/><circle class="arc" cx="38" cy="38" r="31" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="8" pathLength="100" stroke-dasharray="'+(share*100)+' 100" transform="rotate(-90 38 38)"/><text x="38" y="43" text-anchor="middle" fill="#393028" font-size="14" font-weight="bold">'+label+'</text></svg><small>支出占比</small>'
}
function categoryPanel(data){
 const i=selectedFocus(data),g=data.groups[i],pinned=book.home.pinnedCategory===i;
 const tone=['#ffe3ac','#cbe8fc','#ffd9dc','#eed6b9','#e4dbff','#c9e7d8','#ffd6c4','#ede3cc'][i];
 const accent=['#bf6d19','#347cb5','#b75267','#976349','#8161ac','#45856a','#be6440','#926f41'][i];
 const b=lifetime?0:limits(month)[i],left=b-g.value;
 const footer=b?(left<0?'预算超出 ':'预算剩余 ')+'<b>¥ '+amount(Math.abs(left))+'</b>':'笔均 <b>'+(g.n?'¥ '+amount(Math.round(g.value/g.n)):'—')+'</b>';
 return '<section class="summaryBox focusSlide" style="--tone:'+tone+';--accentTone:'+accent+'"><div class="focusHead">'+btn('focusChoose',stamp(i,23)+g.name+icon('down',13),'pickCategory','切换分类')+
 btn('focusPin:'+i,'<svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" fill="'+(pinned?'currentColor':'none')+'"><path d="M12 2 15 8.6 22 9.5 16.8 14.4 18.2 21.5 12 18 5.8 21.5 7.2 14.4 2 9.5 9 8.6Z"/></svg>','starPin',pinned?'取消固定':'固定此分类')+scopeSelector()+'</div>'+
 '<div class="amount" style="font-size:'+(g.value>=10000000?'21':'31')+'px">'+amount(g.value)+'</div>'+
 (hide?'':btn('focusList:'+i,shareRing(g.value,data.cost),'cardChart','查看'+g.name+'明细'))+
 '<div class="cardFoot">'+btn('focusList:'+i,'<span>'+g.n+' 笔支出</span><span>'+footer+'</span>'+icon('right',15),'focusFoot')+'</div></section>'
}
function totalPanel(data){
 const max=Math.max(1,data.ranked[0].value);
 const art=data.ranked.filter(g=>g.value).slice(0,3).map(g=>'<span class="flowTrack">'+g.name+'<i><em style="width:'+100*g.value/max+'%"></em></i></span>').join('');
 const value=amount(data.cost);
 return '<section class="summaryBox spendSlide totalSlide"><span class="cardView"></span><div class="between">'+scopeSelector(true)+btn('hide',icon(hide?'hidden':'eye',17),'','切换金额显示')+'</div><div class="amount" style="font-size:'+(value.length>9?'22':'31')+'px">'+value+'</div>'+
 (hide||!art?'':btn('totalList',art,'cardChart','累计支出排名'))+'<div class="cardFoot"><div class="sumPair"><span>累计收入 <b>'+amount(data.income)+'</b></span><span>结余 <b>'+amount(data.income-data.cost)+'</b></span></div></div></section>'
}
function showCategoryBills(i){
 const list=(lifetime?book.rows:rows()).filter(r=>r.c===i&&net(r)>0).sort((a,b)=>b.d.localeCompare(a.d)||b.id-a.id);
 const sections=new Map();
 for(const r of list){const k=r.d.slice(0,7);if(!sections.has(k))sections.set(k,[]);sections.get(k).push(r)}
 sheet(cats[i]+' · '+(lifetime?'累计':monthName()),'<p class="hint">'+list.length+' 笔净支出　¥ '+amount(sum(list))+'</p>'+subReport(list)+
 (list.length?Array.from(sections,([k,part])=>'<details class="monthPart" '+(k===list[0].d.slice(0,7)?'open':'')+'><summary>'+k+'　'+part.length+' 笔　¥ '+amount(sum(part))+'</summary>'+lines(part)+'</details>').join(''):'<p class="empty">这段时间还没有这类支出</p>'))
}
async function focusAction(a,i){
 if(a==='focusChoose')return focusSheet();
 if(a==='focusList')return showCategoryBills(i);
 if(a==='totalList'){
  const data=billGroups(book.rows);
  const buckets=new Map();
  for(const r of book.rows)if(r.c<8&&net(r)>0){const key=r.d.slice(0,7);buckets.set(key,(buckets.get(key)||0)+net(r))}
  const history=Array.from(buckets.keys()).sort().reverse().map(k=>btn('ledgerMonth:'+k,'<span>'+k+'</span><span>¥ '+amount(buckets.get(k))+icon('right',15)+'</span>','line')).join('');
  return sheet('累计支出','<div class="big">¥ '+amount(data.cost)+'</div><details class="fold"><summary>按月份查看 · '+buckets.size+' 个月</summary>'+history+'</details>'+data.ranked.filter(g=>g.value>0).map(g=>btn('focusList:'+g.i,'<span class="row">'+stamp(g.i,23)+g.name+'</span><span>¥ '+amount(g.value)+icon('right',15)+'</span>','line')).join(''))
 }
 if(a==='spanMode'){lifetime=!!i}
 if(a==='focusPick'){peekCategory=i;peekMonth=month;closeSheet()}
 if(a==='focusPin'||a==='focusReset'){
  const pin=a==='focusPin'&&book.home.pinnedCategory!==i?i:null;
  if(!await persist({home:Object.assign({},book.home,{pinnedCategory:pin})}))return;
  peekCategory=null;closeSheet();toast(pin===null?'已恢复自动选择':'已固定「'+cats[i]+'」')
 }
 const y=window.scrollY;render();window.scrollTo(0,y);
 const panel=$('.panels').children[cardIndex];animateChart(panel);spring(panel.querySelector('.pickCategory svg'))
}
