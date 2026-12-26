'use strict';
const cap=999999999;
const centsOK=v=>Number.isInteger(v)&&v>0&&v<=cap;
function billAmount(source){
 const s=source.trim().replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-');
 if(s.length>72||!/^\d{1,7}(?:\.\d{1,2})?(?:[+*/-]\d{1,7}(?:\.\d{1,2})?)*$/.test(s))return 0;
 const parts=s.split(/([+*/-])/);
 let total=0,term=price(parts[0]);
 for(let i=1;i<parts.length;i+=2){
  const n=price(parts[i+1]),op=parts[i];
  if(op==='*')term=term*n/100;
  else if(op==='/'){if(!n)return 0;term=term*100/n}
  else {total+=term;term=op==='-'?-n:n}
  if(Math.abs(term)>cap||Math.abs(total)>cap)return 0
 }
 const v=Math.round(total+term+1e-7);
 return centsOK(v)?v:0
}
function limits(key){return (book.limits||{})[key]||{}}
function remaining(key,i){
 const spent=sum(book.rows.filter(r=>r.c===i&&r.d.startsWith(key)));
 return {spent,left:(limits(key)[i]||0)-spent}
}
function budgetPage(){
 const assigned=limits(month);
 sheet(monthName()+'预算','<label>月度总预算（元）<input id="limit" class="money" inputmode="decimal" placeholder="不设上限" value="'+((book.budgets[month]||0)/100||'')+'"></label><div class="between"><h3>分类预算</h3><small>按需填写，留空取消</small></div><div class="limitList">'+cats.map((c,i)=>{
 const {spent,left}=remaining(month,i);
 return '<label>'+stamp(i,23)+'<span>'+c+'<small class="'+(left<0&&assigned[i]?'hot':'')+'">'+(assigned[i]?(left<0?'超出 ':'剩余 ')+amount(Math.abs(left)):'已用 '+amount(spent))+'</small></span><input aria-label="'+c+'预算" inputmode="decimal" id="cap'+i+'" placeholder="未设置" value="'+(assigned[i]?assigned[i]/100:'')+'"></label>'
 }).join('')+'</div><p class="hint">各分类单独提醒，不会加到总预算里。</p>'+btn('limit','保存预算','primary'))
}
async function saveLimits(){
 const input=$('#limit').value.trim(),b=price(input);
 if(input&&!b)return toast('总预算请填正数或留空');
 const budgets=Object.assign({},book.budgets),next={},map=Object.assign({},book.limits);
 if(b)budgets[month]=b;else delete budgets[month];
 for(let i=0;i<cats.length;i++){
  const raw=$('#cap'+i).value.trim();
  if(!raw)continue;
  if(!price(raw))return toast(cats[i]+'预算请填正数或留空');
  next[i]=price(raw)
 }
 if(Object.keys(next).length)map[month]=next;else delete map[month];
 if(await persist({budgets,limits:map})){refresh();toast('已保存本月预算')}
}
function budgetStatus(){
 const mapped=limits(month),keys=Object.keys(mapped);if(!keys.length)return '';
 const items=keys.map(Number).map(i=>Object.assign({i,ratio:remaining(month,i).spent/mapped[i]},remaining(month,i))).sort((a,b)=>b.ratio-a.ratio);
 return '<details class="fold"><summary>分类预算 · '+items.filter(x=>x.left<0).length+' 项超额</summary>'+items.map(x=>'<div class="budgetRow"><div class="between"><b>'+cats[x.i]+'</b><span class="'+(x.left<0?'hot':'')+'">'+(x.left<0?'超出 ':'剩余 ')+'¥ '+amount(Math.abs(x.left))+'</span></div><div class="progress"><i style="width:'+Math.min(100,x.ratio*100)+'%;background:'+(x.left<0?'#dc8156':'#79ab8e')+'"></i></div><small>已用 '+amount(x.spent)+' / '+amount(mapped[x.i])+'</small></div>').join('')+btn('budget','调整预算','soft')+'</details>'
}
function draftBudget(){
 const k=draft.d.slice(0,7),i=draft.c,limit=limits(k)[i],v=billAmount($('#money').value),el=$('#remaining');
 if(!el)return;
 if(!limit||!v||hide){el.textContent='';return}
 const left=limit-v+returned(draft)-sum(book.rows.filter(r=>r.c===i&&r.d.startsWith(k)&&r.id!==draft.id));
 el.textContent='记入后，'+cats[i]+'预算'+(left<0?'超出 ':'剩余 ')+'¥ '+amount(Math.abs(left));
 el.className=left<0?'hot':''
}
const frequencies={week:'每周',month:'每月',year:'每年'};
function nextCycle(r){
 const d=new Date(r.next+'T12:00:00');
 if(r.freq==='week'){d.setDate(d.getDate()+7);return date(d)}
 d.setDate(1);d.setMonth(d.getMonth()+(r.freq==='month'?1:12));
 return localDayUnrestricted(date(d).slice(0,7),r.anchor)
}
function localDayUnrestricted(k,n){return k+'-'+pad(Math.min(n,monthLast(k)))}
function schedules(){return book.schedules||[]}
function dueList(){return schedules().filter(r=>r.next<=today())}
function dueBanner(){
 const due=dueList();
 return due.length?btn('cycles',icon('calendar',16)+'　'+due.length+' 项周期账单待确认 '+icon('right',13),'dueBanner'):''
}
function cyclePage(){
 const all=schedules().slice().sort((a,b)=>a.next.localeCompare(b.next));
 sheet('周期账单','<p class="hint">打开账本时提醒，确认后才会记账。没有自动扣款或后台通知。</p>'+all.map(r=>{
 const due=r.next<=today();
 return '<div class="cycleItem"><div class="between"><b>'+esc(r.n)+'</b><b>¥ '+amount(r.v)+'</b></div><p class="hint">'+frequencies[r.freq]+' · '+cats[r.c]+' · '+(due?'待确认 ':'下次 ')+r.next+'</p><div class="row">'+(due?btn('approve:'+r.id,'去确认','confirmCycle')+btn('skip:'+r.id,'跳过本期','soft'):'')+btn('revise:'+r.id,'编辑','soft')+btn('stopCycle:'+r.id,'停止','soft')+'</div></div>'
 }).join('')+btn('setCycle','＋ 新建周期账单','primary'))
}
function setupCycle(r){
 const item=r||{id:0,n:'',v:0,c:5,freq:'month',next:today()};
 sheet(r?'编辑周期账单':'新建周期账单','<div class="recurring"><label>名称<input id="recName" maxlength="40" placeholder="房租、视频会员…" value="'+esc(item.n)+'"></label><label>每期支出（元）<input id="recMoney" inputmode="decimal" value="'+(item.v?item.v/100:'')+'"></label><label>分类<select id="recCat">'+cats.map((n,i)=>'<option value="'+i+'" '+(item.c===i?'selected':'')+'>'+n+'</option>').join('')+'</select></label><label>周期<select id="freq">'+Object.keys(frequencies).map(f=>'<option value="'+f+'" '+(item.freq===f?'selected':'')+'>'+frequencies[f]+'</option>').join('')+'</select></label><label>下次提醒日期<input type="date" id="recNext" min="1900-01-01" max="9998-12-31" value="'+item.next+'"></label></div><p class="hint">遇到没有对应日期的月份，在当月最后一天提醒。</p>'+btn('saveCycle:'+item.id,'保存提醒','primary'))
}
function validCycle(r){
 return r&&Number.isSafeInteger(r.id)&&r.id>0&&typeof r.n==='string'&&r.n.trim().length>0&&r.n.length<=40&&centsOK(r.v)&&Number.isInteger(r.c)&&r.c>=0&&r.c<8&&Object.keys(frequencies).includes(r.freq)&&Number.isInteger(r.anchor)&&r.anchor>0&&r.anchor<=31&&typeof r.next==='string'&&/^\d{4}-\d\d-\d\d$/.test(r.next)&&r.next>='1900-01-01'&&date(new Date(r.next+'T12:00:00'))===r.next
}
function validExtras(b){
 if(b.schedules!==undefined&&(!Array.isArray(b.schedules)||!b.schedules.every(validCycle)||new Set(b.schedules.map(r=>r.id)).size!==b.schedules.length))return false;
 const dict=o=>o&&Object.getPrototypeOf(o)===Object.prototype;
 return b.limits===undefined||dict(b.limits)&&Object.keys(b.limits).every(k=>/^\d{4}-(0[1-9]|1[012])$/.test(k)&&dict(b.limits[k])&&Object.keys(b.limits[k]).every(i=>/^[0-7]$/.test(i)&&centsOK(b.limits[k][i])))
}
function advanceCycle(r){
 return schedules().map(x=>x.id===r.id?Object.assign({},x,{next:nextCycle(x)}):x)
}
async function cycleAction(a,i){
 const r=schedules().find(x=>x.id===i);
 const apply=async list=>{if(await persist({schedules:list})){render();cyclePage()}};
 if(a==='cycles')return cyclePage();
 if(a==='setCycle')return setupCycle();
 if(a==='saveCycle'){
  const next=$('#recNext').value,freq=$('#freq').value;
  const anchor=r&&next===r.next&&freq===r.freq?r.anchor:+next.slice(-2);
  const nextRule={id:i||Date.now(),n:$('#recName').value.trim(),v:price($('#recMoney').value),c:+$('#recCat').value,freq,next,anchor};
  if(!validCycle(nextRule)||next>'9998-12-31')return toast('请填写名称、有效金额和提醒日期');
  if(!r)while(schedules().some(x=>x.id===nextRule.id))nextRule.id++;
  return apply([nextRule].concat(schedules().filter(x=>x.id!==i)))
 }
 if(!r)return;
 if(a==='revise')return setupCycle(r);
 if(a==='stopCycle')return sheet('停止「'+esc(r.n)+'」？','<p>已记账的记录会保留。</p>'+btn('retire:'+i,'停止提醒','primary')+btn('cycles','取消','endPlan'));
 if(a==='retire')return apply(schedules().filter(x=>x.id!==i));
 if(r.next>today())return;
 if(a==='skip')return sheet('跳过 '+r.next+' 这期？','<p>下次提醒为 '+nextCycle(r)+'，本期不记账。</p>'+btn('pass:'+i,'跳过本期','primary')+btn('cycles','取消','endPlan'));
 if(a==='pass')return apply(advanceCycle(r));
 if(a==='approve'){
 draft={cycle:i,d:r.next,period:r.next,c:r.c,m:5,n:r.n,money:String(r.v/100)};
 editor()
 }
}
function cyclePatch(){
 if(!draft.cycle)return {};
 const r=schedules().find(x=>x.id===draft.cycle);
 const fresh=snapshot&&JSON.parse(snapshot);
 if(!r||r.next!==draft.period||!fresh||JSON.stringify(fresh)!==JSON.stringify(book))return null;
 return {schedules:advanceCycle(r)}
}
function moodReview(marked){
 if(!marked.length)return '';
 const weekend=r=>[6,0].includes(new Date(r.d+'T12:00:00').getDay());
 const groups=[['冲动或后悔',marked.filter(r=>r.m===3||r.m===4)],['开心或值得',marked.filter(r=>r.m===0||r.m===1)]];
 let content='';
 groups.forEach(([name,list])=>{
  if(!list.length)return;
  const ranked=cats.map((c,i)=>({name:c,n:list.filter(r=>r.c===i).length})).sort((a,b)=>b.n-a.n);
  const count=ranked[0].n,top=ranked.filter(x=>x.n===count);
  content+='<p><b>'+name+'</b>　'+list.length+' 笔，共 ¥ '+amount(sum(list))+'。'+(top.length===1?'其中'+top[0].name+'有 '+count+' 笔。':'')+'</p>'
 });
 const both=cats.map((name,i)=>({name,bad:groups[0][1].filter(r=>r.c===i).length,good:groups[1][1].filter(r=>r.c===i).length})).filter(c=>c.bad&&c.good).sort((a,b)=>(b.good+b.bad)-(a.good+a.bad))[0];
 if(both)content+='<p>同样是'+both.name+'，有 '+both.good+' 笔觉得值得或开心，另有 '+both.bad+' 笔冲动或后悔。回想一下，这些消费有什么不同？</p>';
 const flagged=groups[0][1];
 if(flagged.length>=3)content+='<p>这 '+flagged.length+' 笔冲动或后悔的支出中，周末有 '+flagged.filter(weekend).length+' 笔，周一至周五有 '+flagged.filter(x=>!weekend(x)).length+' 笔。</p>';
 return content
}
