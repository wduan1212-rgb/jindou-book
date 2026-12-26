'use strict';
function keysHTML(){
 const keys=['7','8','9','÷','退格','4','5','6','×','清空','1','2','3','−','.','0','=','+'];
 return '<div class="keypad">'+keys.map((k,i)=>btn('key:'+k,k==='退格'?'<svg width="24" height="22" viewBox="0 0 26 22" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.8"><path d="M9 3H24V19H9L2 11ZM12 8L18 14M18 8L12 14"/></svg>':k,'padKey '+([3,8,13,16,17].includes(i)?'operator':'')+(i===4||i===9?' correction':''),k)).join('')+btn('save',draft.id?'保存':draft.cycle?'入账':'完成','padSave')+'</div>'
}
function keyPress(k){
 const input=$('#money');if(!input)return;
 let value=input.value,op=/[+−×÷*/-]$/;
 if(k==='清空')value='';
 else if(k==='退格')value=value.slice(0,-1);
 else if(k==='='){
  const v=billAmount(value);
  if(!v)return toast('请检查算式，结果需为正数');
  value=(v/100).toFixed(2);
 }else if(value.length<72){
  if(op.test(k)){
   if(value&&!value.endsWith('.'))value=op.test(value)?value.slice(0,-1)+k:value+k
  }else{
   const last=value.split(/[+−×÷*/-]/).pop();
   if(k==='.'&&last.includes('.')||/\.\d\d$/.test(last)||last.length>=7&&!last.includes('.')&&k!=='.')return;
   if(last==='0'&&k!=='.')value=value.slice(0,-1);
   value+=k==='.'&&!last?'0.':k
  }
 }
 input.value=value;input.scrollLeft=input.scrollWidth;draft.money=value;tuneEntry('money');
 if(k==='=')spring($('#answer'))
}
function entryTitle(){
 const label=draft.id?'编辑账单':draft.cycle?'确认周期支出':draft.again?'再记一笔':'';
 return '<div class="editHead">'+(label?'<strong>'+label+'</strong>':'<img src="./jindou.svg" width="29" alt="金豆">')+(draft.cycle?'':'<div class="typeSwitch">'+['支出','收入'].map((x,i)=>btn('type:'+i,x,(draft.c===8)===(i===1)?'active':'')).join('')+'</div>')+btn('close',icon('close',19),'exitPad','关闭')+'</div>'
}
function editor(){
 const wasOpen=!!$('.entrySheet'),expenses=draft.c!==8;
 const category=expenses?'<div class="grid categoryPad">'+cats.map((c,i)=>btn('cat:'+i,stamp(i,28)+c,draft.c===i?'active':'')).join('')+'</div>':'';
 const mood=expenses?'<div class="miniMood">'+faces('mood:',draft.m)+'</div>':'';
 const edit=draft.id?'<div class="repeatTools">'+btn('again',icon('copies',16)+' 再记一笔')+(book.rows.some(r=>r.id===draft.id&&r.c!==8)?btn('refund:'+draft.id,returned(draft)?'退款记录':'记录退款'):'')+btn('delete','删除账单','removeBill')+'</div>':'';
 const memo='<div class="row memo"><input id="note" maxlength="50" placeholder="添加备注" value="'+esc(draft.n)+'" enterkeyhint="done">'+btn('memoDone','完成','memoDone')+''+btn('chooseDate',icon('calendar',16)+dateChoice(draft.d),'dateChoice','选择记账日期')+'</div><div id="matches"></div>';
 sheet('记一笔','<div class="entryTop">'+category+'<div id="subchoices">'+subchoices()+'</div>'+mood+edit+memo+'</div><div class="keyArea">'+noteHero()+keysHTML()+'</div>');
 const box=$(".sheet");box.classList.add('entrySheet');box.setAttribute('aria-label','记一笔');
 box.firstElementChild.outerHTML=entryTitle();
 if(wasOpen)box.style.animation='none';
 tuneEntry('init');if(!wasOpen)enterPad(box)
}
function noteHero(){
 return '<div class="noteHero"><span class="badge"></span><div class="padMeta"><b class="aside"></b><small id="remaining"></small></div><div class="valueArea"><input class="money" id="money" aria-label="金额" inputmode="none" maxlength="72" placeholder="0.00" value="'+esc(draft.money)+'"><output id="answer"></output></div></div>'
}
function tuneEntry(change){
 const c=draft.c,m=c===8?8:draft.m,input=$('#money'),v=billAmount(input.value);
 draftBudget();
 if(change==='cat'||change==='mood'){
  const host=$(change==='cat'?'.categoryPad':'.miniMood');
  if(host)moveSelection(host,host.querySelector('button.active'),host.querySelector('[data-act="'+change+':'+(change==='cat'?c:m)+'"]'))
 }
 if(change!=='money'){
  $('.badge').innerHTML=stamp(c,28);
  document.querySelectorAll('[data-act^="cat:"],[data-act^="mood:"]').forEach(b=>{
   const [k,s]=b.dataset.act.split(':'),yes=+s===(k==='cat'?c:m);
   b.classList.toggle('active',yes);b.setAttribute('aria-pressed',String(yes));
   if(yes&&k===change){spring(b.querySelector('svg'));if(k==='mood'&&m<2)sparkle(b)}
  });
  if(change==='cat'||change==='sub')spring($('.badge'))
 }
 $('.aside').textContent=draft.sub||cats[c]||'收入';
 const expression=/[+*/×÷−-]/.test(input.value);
 $('#answer').textContent=expression&&v?'= ¥ '+fmt(v):'';
 input.style.fontSize=input.value.length>11?'17px':input.value.length>8?'21px':'29px';
 $('.padSave').classList.toggle('entered',!!v);
 if(change==='money'){
  cue(input,[{transform:'translateY(2px)',opacity:.76},{transform:'none',opacity:1}],125);
  if(expression&&v)cue($('#answer'),[{transform:'translateX(5px)',opacity:.3},{transform:'none',opacity:1}],195)
 }
}
document.addEventListener('keydown',e=>{
 if(!$('.entrySheet')||e.isComposing)return;
 if(e.target.id==='note'){if(e.key==='Enter'){e.preventDefault();e.target.blur()}return}
 if(e.key==='Enter'&&e.target.id==='money'){e.preventDefault();$('.padSave').click()}
});
document.addEventListener('pointerdown',e=>{
 const k=e.target.closest('.padKey');if(!k)return;
 springKey(k)
});
function springKey(k){cue(k,[{transform:'scale(.91)',backgroundColor:'#ffe29c'},{transform:'scale(1.035)',offset:.65},{transform:'none'}],190)}
// Focus is the signal; some embedded browsers do not resize for the keyboard.
function adjustMemo(){
 const box=$('.entrySheet'),note=$('#note');
 if(!box||!note)return;
 const v=window.visualViewport;
 const compact=window.matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0||innerWidth<=500||(v&&v.height<innerHeight-60);
 const active=document.activeElement===note&&compact;
 box.classList.toggle('typingMemo',active);
 if(!active){box.style.removeProperty('--memoTop');box.style.removeProperty('--memoH');return}
 const top=v?v.offsetTop:0,h=v?v.height:innerHeight;
 box.style.setProperty('--memoTop',top+'px');box.style.setProperty('--memoH',h+'px')
}
function finishMemo(){
 const note=$('#note');if(!note)return;
 draft.n=note.value;note.blur();adjustMemo()
}
document.addEventListener('focusin',adjustMemo);
document.addEventListener('focusout',()=>requestAnimationFrame(adjustMemo));
document.addEventListener('pointerdown',e=>{
 if((e.target.classList.contains('cover')&&$('.typingMemo'))||e.target.closest('.typingMemo #matches button,.typingMemo .memoDone'))e.preventDefault()
});
window.addEventListener('resize',adjustMemo);
if(window.visualViewport){
 visualViewport.addEventListener('resize',adjustMemo);
 visualViewport.addEventListener('scroll',adjustMemo)
}
