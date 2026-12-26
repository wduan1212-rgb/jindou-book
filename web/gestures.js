'use strict';
const subgroups=[
 ['早餐','午餐','晚餐','夜宵','外卖','零食','水果','聚餐'],
 ['地铁','公交','打车','骑行','火车','飞机','加油','停车'],
 ['日用','服饰','美妆','数码','宠物','家电'],
 ['美式','拿铁','奶茶','果茶','甜品','其他饮品'],
 ['电影','游戏','旅行','演出','会员','运动'],
 ['房租','水电','燃气','物业','宽带','家居'],
 ['门诊','药品','体检','健身','保险'],
 ['学习','人情','通讯','办公','公益'],
 ['工资','奖金','兼职','红包','其他收入']
];
const returned=r=>(r.refunds||[]).reduce((n,x)=>n+x.v,0);
const net=r=>r.v-returned(r);
const titleOf=r=>r.n||r.sub||cats[r.c]||'收入';
function checkBill(r){
 if(r.sub!==undefined&&!subgroups[r.c].includes(r.sub))return false;
 if(r.refunds===undefined)return true;
 return r.c<8&&Array.isArray(r.refunds)&&r.refunds.every(x=>x&&centsOK(x.v)&&typeof x.d==='string'&&/^\d{4}-\d\d-\d\d$/.test(x.d)&&x.d>=r.d&&x.d<=today()&&date(new Date(x.d+'T12:00:00'))===x.d)&&returned(r)<=r.v
}
function subchoices(){
 return subgroups[draft.c].map((s,i)=>btn('sub:'+i,s,s===draft.sub?'pickedSub':'')).join('')
}
function resetChoices(){
 const box=$('#subchoices');if(!box)return;
 box.innerHTML=subchoices();const chip=box.querySelector('.pickedSub');box.scrollLeft=chip?Math.max(0,chip.offsetLeft-box.offsetLeft-30):0
}
function billLine(r){
 const v=net(r),paid=returned(r),cat=cats[r.c]||'收入';
 const title=titleOf(r);
 const hint=cat+(r.sub&&r.n&&r.sub!==r.n?' · '+r.sub:'')+(paid?(v===0?' · 全额已退':' · 已退 '+amount(paid)):'');
 const content='<span class="ico" style="background:'+bg[r.c]+'">'+stamp(r.c)+'</span><span class="detail"><b>'+esc(title)+'</b><small>'+esc(hint===title?(r.m>=0&&r.m<5?moods[r.m]:'未填写备注'):hint)+'</small></span><b class="num '+(r.c===8?'income':'')+'">'+(r.c===8?'+':v?'−':'')+amount(v)+'</b>'+(r.m>=0&&r.m<5?face(r.m):'');
 const action=r.c===8?'':btn('refund:'+r.id,v?'退款':'已退','refundAction');
 return '<div class="billRow">'+btn('edit:'+r.id,content,'line')+'<div class="rowTools">'+action+btn('erase:'+r.id,'删除','eraseAction')+'</div></div>'
}
function refundSheet(id){
 const r=book.rows.find(x=>x.id===id);if(!r||r.c===8)return;
 cal=null;
 const remain=net(r),log=r.refunds||[];
 sheet('记录退款','<div class="refundInfo"><h3>'+esc(titleOf(r))+'</h3><p>'+r.d+'　原支出 ¥ '+amount(r.v)+'</p><p>已退 ¥ '+amount(returned(r))+'　可退 ¥ '+amount(remain)+'</p></div>'+
 (remain?'<label>本次退款（元）<input id="refundValue" class="money" inputmode="decimal" value="'+(remain/100)+'"></label><label>退款日期<input id="refundDate" type="date" min="'+r.d+'" max="'+today()+'" value="'+today()+'"></label><p class="hint">仅登记已收到的退款，抵扣原消费月的支出，不操作银行卡。</p>'+btn('postRefund:'+id,'确认记录退款','primary'):'<p>已全额退款，原账单仍保留。</p>')+
 (log.length?'<h3 class="space">退款记录</h3>'+log.slice().reverse().map((x,k)=>'<div class="between refundHistory"><span>'+x.d+'</span><b>¥ '+amount(x.v)+'</b>'+btn('revert:'+id+':'+(log.length-k-1),'撤销','soft')+'</div>').join(''):''))
}
async function refundAction(a,id,part){
 const r=book.rows.find(x=>x.id===id);if(!r)return;
 if(a==='erase'){
  cal=null;draft=Object.assign({},r,{money:String(r.v/100)});
  return askDelete(true)
 }
 if(r.c===8)return;
 if(a==='refund')return refundSheet(id);
 const history=(r.refunds||[]).slice();
 if(a==='postRefund'){
  const v=price($('#refundValue').value),d=$('#refundDate').value;
  if(!v||v>net(r))return toast('请填写不超过可退余额的正数');
  if(!d||d<r.d||d>today())return toast('退款日期应在消费日至今天之间');
  history.push({v,d})
 }else{
  if(!history[part])return;
  if(a==='revert')return sheet('撤销这条退款记录？','<p>将恢复原账单支出 ¥ '+amount(history[part].v)+'</p>'+btn('undoRefund:'+id+':'+part,'确认撤销','primary')+btn('refund:'+id,'取消','endPlan'));
  if(a!=='undoRefund')return;
  history.splice(part,1)
 }
 const after=Object.assign({},r,{refunds:history});
 if(await persist({rows:book.rows.map(x=>x.id===id?after:x)})){closeSheet();render();toast(a==='postRefund'?'已登记退款':'已撤销退款')}
}
function askDelete(swiped=false){
 sheet('确认删除这笔账单？','<p>'+esc(titleOf(draft))+'　¥ '+amount(draft.v)+'</p>'+(returned(draft)?'<p>关联的退款记录也将一并删除。</p>':'')+btn('remove','确认删除','primary')+btn(swiped?'close':'cancel','取消','endPlan'))
}
function subReport(list){
 const parts=new Map();
 for(const r of list){const key=r.sub||'未细分';parts.set(key,(parts.get(key)||0)+net(r))}
 if(parts.size===1&&parts.has('未细分'))return '';
 return '<div class="subTotals">'+Array.from(parts).sort((a,b)=>b[1]-a[1]).map(([s,v])=>'<span>'+esc(s)+' ¥ '+amount(v)+'</span>').join('')+'</div>'
}
let cardIndex=1;
function activateCard(index,fromScroll=false){
 const panels=$('.panels');if(!panels)return;
 cardIndex=Math.max(0,Math.min(panels.children.length-1,index));
 const moved=panels.dataset.slide!==undefined&&panels.dataset.slide!==String(cardIndex);
 if(moved){
  animateChart(panels.children[cardIndex]);
  const dots=document.querySelectorAll('.pager button');
  moveSelection($('.pager'),dots[+panels.dataset.slide],dots[cardIndex]);
 }
 const detail=$('.viewTabs [data-act="page:0"]');
 if(detail)detail.textContent=lifetime&&(cardIndex===1||cardIndex===3)?(+month.slice(5))+'月明细':'明细';
 const first=panels.dataset.slide===undefined;
 panels.dataset.slide=cardIndex;
 if(!fromScroll){
  panels.aim=first?null:cardIndex;
  goToX(panels,cardIndex*panels.clientWidth,!first)
 }
 Array.from(panels.children).forEach((p,k)=>{
  p.setAttribute('aria-hidden',String(k!==cardIndex));p.querySelectorAll('button').forEach(b=>b.tabIndex=k===cardIndex?0:-1)
 });
 document.querySelectorAll('.pager button').forEach((b,k)=>b.classList.toggle('lit',k===cardIndex))
}
// Native horizontal scroll owns touch momentum. Pointer capture is for desktop mice only.
let revealed=null,mouseDrag=null,suppressClick=null;
function goToX(el,x,smooth=true){
 if(!smooth||gentle()||!el.scrollTo)el.scrollLeft=x;
 else el.scrollTo({left:x,behavior:'smooth'})
}
function closeRow(row){
 if(!row)return;
 row.closing=true;row.classList.remove('toolsOpen');goToX(row,0);
 if(revealed===row)revealed=null
}
function resolveSlide(panels){
 if(!panels.isConnected||!panels.clientWidth)return;
 const i=Math.round(panels.scrollLeft/panels.clientWidth);
 if(cardIndex!==i)activateCard(i,true);
 panels.aim=null
}
document.addEventListener('scroll',e=>{
 const el=e.target;
 if(!el.classList)return;
 if(el.classList.contains('panels')){
  if(!el.clientWidth)return;
  const pos=el.scrollLeft/el.clientWidth;
  if((el.aim==null||Math.round(pos)===el.aim)&&Math.abs(pos-Math.round(pos))<.003)resolveSlide(el);
  clearTimeout(el.restTimer);
  el.restTimer=setTimeout(()=>resolveSlide(el),110);
 }else if(el.classList.contains('billRow')){
  if(el.closing&&el.scrollLeft>1)return;
  el.closing=false;
  const open=el.scrollLeft>12;
  if(open&&revealed!==el){closeRow(revealed);revealed=el}
  if(!open&&revealed===el)revealed=null;
  el.classList.toggle('toolsOpen',open)
 }
},true);
window.addEventListener('resize',()=>{
 const el=$('.panels');if(el)goToX(el,cardIndex*el.clientWidth,false)
});
document.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0)return;
 suppressClick=null;
 const row=e.target.closest('.billRow'),el=row||e.target.closest('.panels');
 if(row)row.closing=false;
 if(revealed&&revealed!==row)closeRow(revealed);
 if(el)el.aim=null;
 if(!el||e.pointerType!=='mouse')return;
 mouseDrag={el,row,id:e.pointerId,start:el.scrollLeft,x:e.clientX,y:e.clientY,active:false}
});
document.addEventListener('pointermove',e=>{
 const d=mouseDrag;if(!d||e.pointerId!==d.id)return;
 const dx=e.clientX-d.x,dy=e.clientY-d.y;
 if(!d.active){
  if(Math.max(Math.abs(dx),Math.abs(dy))<4)return;
  if(Math.abs(dx)<Math.abs(dy)){mouseDrag=null;return}
  d.el.setPointerCapture(e.pointerId);d.el.classList.add('mouseScroll');d.active=true
 }
 d.el.scrollLeft=d.start-dx
});
function endMouse(e){
 const d=mouseDrag;if(!d||d.id!==e.pointerId)return;
 mouseDrag=null;if(!d.active)return;
 suppressClick=d.el;
 const dx=e.type==='pointerup'?d.x-e.clientX:0;
 const width=d.row?d.el.scrollWidth-d.el.clientWidth:d.el.clientWidth;
 const n=Math.round(d.start/width)+(Math.abs(dx)>26?Math.sign(dx):0);
 d.el.classList.remove('mouseScroll');goToX(d.el,Math.max(0,n*width))
}
for(const event of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(event,endMouse);
document.addEventListener('click',e=>{
 if(suppressClick&&suppressClick.contains(e.target)&&e.detail){e.preventDefault();e.stopPropagation();suppressClick=null;return}
 const row=e.target.closest('.billRow');
 if(row&&row.scrollLeft>8){
  closeRow(row);
  if(e.target.closest('.line')){e.preventDefault();e.stopPropagation()}
 }
},true)
