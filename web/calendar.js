'use strict';
let cal=null;
function dateChoice(d){
 const yesterday=new Date();yesterday.setDate(yesterday.getDate()-1);
 return d===today()?'今天':d===date(yesterday)?'昨天':(d.slice(0,4)===today().slice(0,4)?'':d.slice(0,4)+'年')+Number(d.slice(5,7))+'月'+Number(d.slice(-2))+'日'
}
function monthLast(key){
 const end=new Date(key+'-01T12:00:00');end.setMonth(end.getMonth()+1,0);return end.getDate()
}
function localDay(key,day){
 const d=key+'-'+pad(Math.min(day,monthLast(key)));return d>today()?today():d
}
function startCalendar(editing){
 const selected=editing?draft.d:month===ym()?today():(rows()[0]||{d:month+'-01'}).d;
 cal={editing,selected,view:selected.slice(0,7),months:false,sticky:+selected.slice(-2)};
 calendarView()
}
function leaveCalendar(){
 const edit=cal&&cal.editing;cal=null;
 if(edit)editor();else closeSheet()
}
function changeMonth(view){
 if(view>ym()||view<'1000-01')return;
 cal.view=view;cal.months=false;
 cal.selected=localDay(view,cal.sticky);calendarView()
}
function stepCalendar(step){
 const d=new Date(cal.view+'-01T12:00:00');
 d.setMonth(d.getMonth()+step*(cal.months?12:1));
 if(cal.months){
  if(d.getFullYear()>new Date().getFullYear()||d.getFullYear()<1000)return;
  cal.view=date(d).slice(0,7);calendarView()
 }else changeMonth(date(d).slice(0,7))
}
function calSummary(){
 const list=book.rows.filter(r=>r.d===cal.selected).sort((a,b)=>b.id-a.id);
 const out=sum(list.filter(r=>r.c!==8)),inc=sum(list)-out;
 return '<div class="calSummary"><div class="between"><b>'+dateChoice(cal.selected)+' · '+list.length+' 笔</b>'+btn('calAdd','＋ 记一笔','calAdd')+'</div><div class="calTotals"><span>支出 <strong>¥ '+amount(out)+'</strong></span><span>收入 <strong>¥ '+amount(inc)+'</strong></span></div></div>'+(list.length?lines(list):'<p class="hint center">当天还没有账单</p>')
}
function calendarView(){
 const {editing,view,selected,months}=cal,year=view.slice(0,4),title=year+'年'+(+view.slice(5))+'月';
 const control=(a,t,l,disabled)=>disabled?'<button disabled aria-label="'+l+'">'+t+'</button>':btn(a,t,'',l);
 const nav='<div class="calNav">'+control('calStep:-1',icon('left'),months?'上一年':'上个月',months?year==='1000':view==='1000-01')+btn('calZoom',(months?year+'年':title)+' '+icon('down',14),'calTitle')+control('calStep:1',icon('right'),months?'下一年':'下个月',months?year===ym().slice(0,4):view===ym())+'</div>';
 let html=nav;
 if(months){
  html+='<div class="calMonths">'+Array.from({length:12},(_,n)=>{
   const key=year+'-'+pad(n+1);
   return key>ym()?'<button disabled>'+(n+1)+'月</button>':btn('calMonth:'+(n+1),(n+1)+'月',key===selected.slice(0,7)?'chosen':'')
  }).join('')+'</div>'
 }else{
  const days=new Map(),spending=new Map();
  book.rows.forEach(r=>{if(!r.d.startsWith(view))return;if(r.c!==8)spending.set(r.d,(spending.get(r.d)||0)+net(r));days.set(r.d,(days.get(r.d)||0)|(r.c===8?2:1))});
  const peak=Math.max(1,...spending.values());
  const first=(new Date(view+'-01T12:00:00').getDay()+6)%7;
  let cells='<span></span>'.repeat(first);
  for(let i=1;i<=monthLast(view);i++){
   const key=view+'-'+pad(i),mark=days.get(key)||0;
   const shade=hide||editing?0:Math.ceil(Math.sqrt((spending.get(key)||0)/peak)*4);
   const label=key+['',' 有支出',' 有收入',' 有收入和支出'][mark];
   cells+='<button type="button" data-act="calDay:'+i+'" aria-label="'+label+'" aria-pressed="'+(selected===key)+'" '+(key>today()?'disabled':'')+' class="heat'+shade+' '+(selected===key?'chosen ':'')+(key===today()?'now':'')+'"><span>'+i+'</span><span class="signals">'+(mark&1?'<i></i>':'')+(mark&2?'<i class="in"></i>':'')+'</span></button>'
  }
  html+='<div class="weekNames">'+'一二三四五六日'.split('').map(t=>'<span>'+t+'</span>').join('')+'</div><div class="monthGrid">'+cells+'</div>'
 }
 html+='<div class="calTools"><span class="signals"><i></i>支出<i class="in"></i>收入</span>'+(!editing&&!hide&&!months?'<span class="scaleHeat">支出少 <i></i><i></i><i></i><i></i> 多</span>':'')+btn('calToday','回到今天','todayLink')+'</div>';
 if(!months&&!editing)html+=calSummary()+btn('calAll','查看 '+Number(view.slice(5))+' 月全部账单','primary');
 if(editing&&!months)html+='<p class="hint center">点选日期，返回记账</p>';
 sheet(editing?'选择记账日期':'账单日历',html);
 const box=$('.sheet');box.classList.add('calBox');box.querySelector('[data-act="close"]').dataset.act='calCancel';
 if(!months){
 const grid=box.querySelector('.monthGrid');let start;
 grid.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
 grid.addEventListener('touchend',e=>{if(!start)return;const x=e.changedTouches[0].clientX-start.clientX,y=e.changedTouches[0].clientY-start.clientY;start=null;if(Math.abs(x)>50&&Math.abs(x)>Math.abs(y)*1.7)stepCalendar(x<0?1:-1)},{passive:true})
 }
}
function calendarAction(a,i){
 if(!cal)return;
 switch(a){
 case 'calCancel':return leaveCalendar();
 case 'calStep':return stepCalendar(i);
 case 'calZoom':if(cal.months)return changeMonth(cal.view>ym()?ym():cal.view);cal.months=true;return calendarView();
 case 'calMonth':return changeMonth(cal.view.slice(0,4)+'-'+pad(i));
 case 'calToday':case 'calDay':{
 const value=a==='calToday'?today():cal.view+'-'+pad(i);
 if(value>today())return;
 if(cal.editing){draft.d=value;return leaveCalendar()}
 cal.selected=value;cal.sticky=+value.slice(-2);cal.view=value.slice(0,7);cal.months=false;return calendarView()}
 case 'calAdd':draft={money:'',c:0,m:5,n:'',d:cal.selected};cal=null;return editor();
 case 'calAll':month=cal.view;cal=null;page=page===2?2:0;filter=-1;query='';return refresh()
 }
}
