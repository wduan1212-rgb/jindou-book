'use strict';
const $=s=>document.querySelector(s),app=$('#app'),modal=$('#modal');
const icons={
 首页:'M3 10 12 3 21 10V19Q21 21 19 21H15V14H9V21H5Q3 21 3 19Z',
 账单:'M5 3H19V22L15 19L12 22L9 19L5 22ZM9 8H15M9 12H14',
 统计:'M10 3A9 9 0 1 0 21 14H10ZM14 2V10H22A9 9 0 0 0 14 2Z',
 我的:'M17 8A5 5 0 1 1 7 8A5 5 0 1 1 17 8ZM3 21Q4 15 12 15Q20 15 21 21Z',
 餐饮:'M4 3V9Q8 13 12 9V3M8 3V21M19 21V3Q14 5 15 13H19',
 交通:'M4 14V6Q4 3 8 3H16Q20 3 20 6V17Q20 19 17 19H7Q4 19 4 16ZM4 12H20M8 15H8.5M16 15H16.5M7 19L5 22M17 19L19 22',
 购物:'M5 8H19L21 21H3ZM8 10V6A4 4 0 0 1 16 6V10',
 咖啡:'M3 8H17V13Q17 19 10 19T3 13ZM17 9Q24 9 20 14L17 15M3 22H19M7 3V5M12 2V4',
 娱乐:'M8 6H16Q20 6 21 13T16 17L15 16H9Q2 23 3 14T8 6ZM6 11H10M8 9V13M15 12H15.1M18 10H18.1',
 居家:'',健康:'M12 21L4 13C-3 5 8 0 12 7C16 0 27 5 20 13ZM6 12H10L12 9L14 14L16 12H19',
 其他:'M4 5H20V20H4ZM8 12H8.1M12 12H12.1M16 12H16.1',
 收入:'M3 6H21V20H3ZM3 6L17 2V6M21 11H15V15H21M17 13H17.1',
 add:'M4 12H20M12 4V20',close:'M6 6L18 18M6 18L18 6',right:'M9 5L16 12L9 19',left:'M15 5L8 12L15 19',down:'M5 9L12 16L19 9',
 eye:'M2 12Q12 -2 22 12Q12 26 2 12ZM15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12Z',hidden:'M3 3L21 21M2 12Q6 6 8 7M12 5Q18 5 22 12L19 15M5 9Q2 11 2 12Q8 21 15 18',
 calendar:'M3 5H21V21H3ZM7 3V7M17 3V7M3 10H21M8 15H10M14 15H16'
};
icons.居家=icons.首页;
const cats=['餐饮','交通','购物','咖啡','娱乐','居家','健康','其他'],bg=['#ffe9c5','#dcecf9','#ffdfdf','#efe2d1','#e7e0fa','#daf0db','#ffdede','#eeeae0','#d9f3de'],moods=['很值得','好开心','还不错','有点冲动','后悔了'],colors=['#ffcd55','#ffab9e','#b4dcac','#c7bbef','#a8d3f8'];
function icon(k,n=21){return '<svg width="'+n+'" height="'+n+'" viewBox="0 0 24 24" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.85" fill="none" aria-hidden="true"><path d="'+icons[k]+'"/></svg>'}
function face(i,n=28){
 const expr=['M14 22Q17 16 20 22M30 22Q33 16 36 22M19 27Q25 40 31 27Z','M14 19L20 23L14 24M36 19L30 23L36 24M20 28Q25 37 30 28Z','M17 20V23M33 20V23M21 28Q25 32 29 28','M13 18L20 20M30 20L37 18M17 23V24M33 23V24M22 30Q25 24 28 30Q25 34 22 30','M13 22L20 19M30 19L37 22M15 25H20M30 25H35M21 32Q25 28 29 32'];
 return '<svg class="face" width="'+n+'" height="'+n+'" viewBox="0 0 50 50" aria-hidden="true"><path d="M3 27C2 13 12 5 24 5S47 13 47 27Q47 45 25 45T3 27" fill="'+colors[i]+'"/><path d="M11 17Q13 13 17 12" stroke="#ffffffa0" stroke-width="3.5" stroke-linecap="round"/><path d="M11 28h3m22 0h3" stroke="#f48171" stroke-width="4" stroke-linecap="round" opacity=".7"/><path d="'+expr[i]+'" fill="none" stroke="#4c3326" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>'+(i===4?'<path d="M15 26V33M35 26V33" stroke="white" stroke-width="3"/>':i===0?'<path fill="#ff9451" d="M25 7Q16 2 21 0Q24-1 25 2Q27-1 30 1Q33 4 25 7"/>':'')+'</svg>'
}
const pad=n=>('0'+n).slice(-2),date=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()),today=()=>date(new Date()),ym=()=>today().slice(0,7),fmt=v=>(v/100).toFixed(2).replace(/\B(?=(\d{3})+\.)/g,','),esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'),sum=a=>a.reduce((s,r)=>s+net(r),0);
function empty(){return {rows:[],budgets:{}}}
function demo(){
 const d=empty();d.jars=seedJars();d.budgets[ym()]=300000;
 const items=[[0,3,1800,1,'冰美式'],[0,0,3260,0,'番茄牛腩饭'],[0,1,450,2,'地铁'],[1,2,12900,3,'帆布包'],[1,4,6500,1,'和朋友看电影'],[2,0,3000,4,'深夜外卖'],[3,6,8100,0,'游泳月卡'],[4,5,98000,2,'房租'],[5,8,680000,-1,'工资']];
 items.forEach(([days,c,v,m,n],i)=>{const t=new Date();t.setDate(Math.max(1,t.getDate()-days));d.rows.push({id:99-i,c,v,m,n,d:date(t)})});
 const previous=new Date();previous.setDate(1);previous.setMonth(previous.getMonth()-1);
 [[5,98000,2,'房租'],[3,1800,1,'冰美式'],[2,24500,0,'运动鞋'],[0,8560,1,'周末聚餐'],[1,1200,2,'地铁']].forEach(([c,v,m,n],i)=>{
 previous.setDate(Math.min(1+4*i,new Date().getDate()));
 d.rows.push({id:50-i,c,v,m,n,d:date(previous)})
 });
 return d
}
let snapshot=null,saving=false;
let book,page=0,month=ym(),filter=-1,hide=false,query='',draft,timer;
function toast(s){$('#toast').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',2200)}
async function persist(b,replace=false){
 if(saving)return false;
 saving=true;
 if(!replace)b=Object.assign({},book,b);
 const timerId=setTimeout(()=>document.body.classList.add('writing'),180);
 try{
  syncGarden(b);
  const data=JSON.stringify(b);
  if(await runtime.read()!==snapshot){toast('账本已更新，请重新打开后再操作');return false}
  await runtime.write(data);
  snapshot=data;book=b;return true
 }catch(e){toast(e&&e.message==='capacity'?'空间不足，请备份后整理账单':'未确认保存，请检查存储空间后重试');return false}
 finally{clearTimeout(timerId);document.body.classList.remove('writing');saving=false}
}
function btn(a,t,cl='',label=''){return '<button type="button" class="'+cl+'" data-act="'+a+'" '+(label?'aria-label="'+label+'"':'')+'>'+t+'</button>'}
function faces(key,selected){return '<div class="faces">'+moods.map((m,i)=>btn(key+i,face(i,48)+m,i===selected?'active':'')).join('')+'</div>'}
function monthName(){return +month.slice(0,4)+'年'+(+month.slice(5))+'月'}
function rows(){return book.rows.filter(r=>r.d.slice(0,7)===month).sort((a,b)=>b.d.localeCompare(a.d)||b.id-a.id)}
const amount=v=>hide?'••••':fmt(v);
function lines(a){return '<div class="block lines">'+a.map(billLine).join('')+'</div>'}
function render(){
 document.querySelectorAll(".flying,.receiptLight").forEach(el=>el.remove());
 if(page!==5){trial=-1;trying=false}
 app.dataset.screen=page;
 app.innerHTML=head()+workspace(rows())+navigation();activateCard(cardIndex);startKitten()
}
function sheet(title,html){clearTimeout(timer);$('#toast').textContent='';dragCoin=null;modal.innerHTML='<div class="cover"><section role="dialog" aria-modal="true" class="sheet"><div class="between"><h2>'+title+'</h2>'+btn('close',icon('close'),'','关闭')+'</div>'+html+'</section></div>';document.body.style.overflow='hidden'}
function closeSheet(){dragCoin=null;modal.innerHTML='';document.body.style.overflow=''}
function price(s){return /^\d{1,7}(\.\d{0,2})?$/.test(s)?Math.round(Number(s)*100):0}
function refresh(){entryCount=60;closeSheet();render();window.scrollTo(0,0)}
function valid(b){
 if(!b||!Array.isArray(b.rows)||!b.budgets||Object.getPrototypeOf(b.budgets)!==Object.prototype)return false;
 const money=v=>Number.isSafeInteger(v)&&v>0&&v<=999999999;
 return validExtras(b)&&validJars(b.jars)&&validHouse(b.home,b.jars)&&Object.keys(b.budgets).every(k=>/^\d{4}-(0[1-9]|1[012])$/.test(k)&&money(b.budgets[k]))&&new Set(b.rows.map(r=>r.id)).size===b.rows.length&&b.rows.every(r=>Number.isSafeInteger(r.id)&&r.id>0&&typeof r.n==='string'&&r.n.length<=50&&money(r.v)&&Number.isInteger(r.c)&&r.c>=0&&r.c<=8&&checkBill(r)&&Number.isInteger(r.m)&&(r.c===8?r.m===-1:r.m>=0&&r.m<=5)&&typeof r.d==='string'&&/^\d{4}-\d\d-\d\d$/.test(r.d)&&date(new Date(r.d+'T12:00:00'))===r.d&&r.d<=today())
}
let pending;
function suggestNote(){
 const target=$('#matches'),q=$('#note').value.trim().toLowerCase();
 target.innerHTML='';
 if(!q||hide||draft.c===8)return;
 const seen=new Set(),matches=[];
 for(const r of book.rows){
  const label=r.n.trim().toLowerCase(),key=r.c+'|'+label;
  if(r.id===draft.id||r.c===8||!label.includes(q)||seen.has(key)||(label===q&&r.c===draft.c))continue;
  seen.add(key);matches.push(btn('applyNote:'+r.id,stamp(r.c,18)+'<span>'+esc(r.n)+'</span><small>'+cats[r.c]+'</small>'));
  if(matches.length===3)break;
 }
 target.innerHTML=matches.join('')
}
document.addEventListener('input',e=>{if(e.target.id==='note'&&!e.isComposing)suggestNote()});
document.addEventListener('compositionend',e=>{if(e.target.id==='note'&&e.target.isConnected)suggestNote()});
let searchFrame;
document.addEventListener('input',e=>{if(e.target.id==='search'){
 entryCount=60;query=e.target.value;cancelAnimationFrame(searchFrame);
 if(book.rows.length<120){$('#entries').innerHTML=ledger(rows());return}
 searchFrame=requestAnimationFrame(()=>{if(page===1&&$('#entries'))$('#entries').innerHTML=ledger(rows())})
}});
document.addEventListener('keydown',e=>{if(!saving&&e.key==='Escape')cal?leaveCalendar():closeSheet()});
document.addEventListener('click',async e=>{
 if(saving||dragCoin)return;
 if(e.target.classList.contains('cover')&&$('.typingMemo'))return finishMemo();
 if(e.target.classList.contains('cover'))return cal?leaveCalendar():closeSheet();
 const b=e.target.closest('button');if(!b)return;
 const [a,s]=b.dataset.act.split(':'),i=Number(s);
 if(a.startsWith('cal'))return calendarAction(a,i);
 if(a==='edit')cal=null;
 if($('#money'))Object.assign(draft,{money:$('#money').value,n:$('#note').value});
 switch(a){
 case 'reward':return runtime.reward();
 case 'hello':case 'trend':case 'trendDay':case 'cashFlow':case 'cashRows':return cardTap(a,i);
 case 'spanMode':case 'focusChoose':case 'focusPick':case 'focusList':case 'focusPin':case 'focusReset':case 'totalList':return focusAction(a,i);
 case 'ledgerMonth':month=s;lifetime=false;cardIndex=1;page=0;return refresh();
 case 'slide':return activateCard(i);
 case 'sub':draft.sub=draft.sub===subgroups[draft.c][i]?undefined:subgroups[draft.c][i];resetChoices();return tuneEntry("sub");
 case 'erase':case 'refund':case 'postRefund':case 'revert':case 'undoRefund':return refundAction(a,i,Number(b.dataset.act.split(':')[2]));
 case 'memoDone':return finishMemo();
 case 'close':return closeSheet();

 case 'key':return keyPress(s);

 case 'cycles':case 'setCycle':case 'saveCycle':case 'approve':case 'revise':case 'stopCycle':case 'retire':case 'skip':case 'pass':return cycleAction(a,i);
 default:return savingsAction(a,i,b);
 case 'day':case 'category':return breakdown(a,i);
 case 'endSearch':case 'page':page=a==='endSearch'?0:i;query='';filter=-1;refresh();if(page===2)chartReveal();return;
 case 'filter':if(page!==1){query='';allTime=false;}page=1;filter=i;return refresh();
 case 'moreRows':entryCount+=60;$('#entries').innerHTML=ledger(rows());return;
 case 'scope':entryCount=60;allTime=!allTime;$('#entries').innerHTML=ledger(rows());b.textContent=allTime?'全部月份':'当月';b.setAttribute('aria-pressed',String(allTime));return;
 case 'compare':return showComparison();
 case 'search':allTime=false;page=1;refresh();return $('#search').focus();
 case 'kindView':statKind=i;render();return chartReveal();
 case 'avatar':return editIdentity();
 case 'pick':avatarChoice=i;document.querySelectorAll('.avatars button').forEach(x=>x.classList.toggle('selected',x===b));return;
 case 'identity':return updateHome({avatar:avatarChoice,nickname:$('#nickname').value.trim()});
 case 'deckHide':case 'hide':hide=!hide;return render();
 case 'new':draft={money:'',c:0,m:i,n:'',d:month===ym()?today():month+'-01'};return editor();
 case 'again':{
 const {c,n,money,sub}=draft;
 draft={again:true,c,n,money,sub,d:today(),m:c===8?-1:5};
 return editor()}
 case 'edit':draft=Object.assign({},book.rows.find(r=>r.id===i));draft.money=String(draft.v/100);return editor();
 case 'type':if(i&&returned(draft))return toast('请先撤销退款记录');if(i!==(draft.c===8?1:0))delete draft.sub;draft.c=i?8:(draft.c===8?0:draft.c);if(draft.m<0)draft.m=5;return editor();
 case 'applyNote':{
 finishMemo();
 const r=book.rows.find(x=>x.id===i);if(!r)return;
 draft.n=r.n;draft.c=r.c;draft.sub=r.sub;resetChoices();$('#note').value=r.n;$('#matches').innerHTML='';return tuneEntry('cat')}
 case 'cat':if(draft.c!==i)delete draft.sub;draft.c=i;resetChoices();$('#matches').innerHTML='';return tuneEntry('cat');
 case 'mood':draft.m=draft.m===i?5:i;return tuneEntry('mood');
 case 'save':{
 const v=billAmount(draft.money);if(!v)return toast('请检查金额或算式，结果需为正数');
 if(!draft.d||draft.d>today()||draft.d.length!==10)return toast('请选择今天或之前的日期');
 let id=draft.id||Date.now();if(!draft.id)while(book.rows.some(x=>x.id===id))id++;
 const r={id,d:draft.d,n:draft.n.trim(),v,c:draft.c,m:draft.c===8?-1:draft.m};
 if(draft.sub)r.sub=draft.sub;
 if(draft.refunds&&draft.refunds.length)r.refunds=draft.refunds;
 if(!checkBill(r))return toast('原金额或日期与退款记录冲突');
 const oldUnlocks=book.home.unlocks,origin=$('.badge').getBoundingClientRect();
 const patch=cyclePatch();if(!patch)return toast('账本内容有变化，请刷新后重新确认');
 if(await persist(Object.assign(patch,{rows:[r].concat(book.rows.filter(x=>x.id!==r.id)),budgets:book.budgets}))){month=r.d.slice(0,7);filter=-1;query='';page=0;refresh();receipt(r,origin,book.home.unlocks!==oldUnlocks)}return}
 case 'delete':return askDelete();
 case 'cancel':return editor();
 case 'remove':if(await persist({rows:book.rows.filter(r=>r.id!==draft.id),budgets:book.budgets}))refresh();return;
 case 'month':return startCalendar(false);
 case 'chooseDate':return startCalendar(true);
 case 'editBudget':case 'cardBudget':case 'budget':return budgetPage();
 case 'limit':return saveLimits();
 case 'backup':sheet('备份当前账本','<p>全选复制下方内容，存到自己的安全位置。备份含有完整明文账单。</p><textarea class="space" readonly>'+esc(JSON.stringify(book))+'</textarea>'+btn('select','全选备份内容','primary'));return;
 case 'select':$('textarea').select();return;
 case 'restore':return sheet('恢复到'+(sample?'体验':'个人')+'账本','<textarea class="space" placeholder="粘贴本账本的备份内容"></textarea>'+btn('verify','检查备份','primary'));
 case 'verify':try{pending=JSON.parse($('textarea').value);if(valid(pending))return sheet('确认替换当前账本？','<p>将用备份中的 '+pending.rows.length+' 笔账单、'+(pending.jars||[]).length+' 个存钱罐、'+(pending.schedules||[]).length+' 项周期提醒及预算替换当前'+(sample?'体验':'个人')+'账本，操作不可撤销。</p>'+btn('replace','确认替换','primary')+btn('close','取消','red'))}catch(e){}return toast('备份格式或内容有误');
 case 'replace':if(await persist(pending,true)){peekCategory=null;lifetime=false;initHouse();month=ym();page=0;query='';filter=-1;refresh();toast('已恢复')}return;
 }
});
async function loadBook(){
 try{
  await runtime.init();
  snapshot=await runtime.read();
  book=snapshot===null?(sample?demo():empty()):JSON.parse(snapshot);
  if(!valid(book))throw Error('invalid');
  if(sample&&!book.jars)book.jars=seedJars();
  initHouse();
  app.classList.add('opening');render();
  app.addEventListener('animationend',()=>app.classList.remove('opening'),{once:true})
 }catch(e){
  app.innerHTML='<section class="firstNote"><img src="./bean.svg" alt=""><b>暂时无法读取账本</b><p>请检查小红书版本与本机存储后重试。<br>原有记录不会被覆盖。</p><button class="soft space" data-act="reload">重试</button></section>';
  $('[data-act="reload"]').addEventListener('click',()=>location.reload())
 }
}
document.addEventListener('DOMContentLoaded',loadBook);
