'use strict';
function gentle(){return matchMedia('(prefers-reduced-motion: reduce)').matches}
function motion(el,keyframes,ms,delay=0){
 if(!el||gentle()||!el.animate)return;
 return el.animate(keyframes,{duration:ms,delay,easing:'cubic-bezier(.21,.75,.33,1)'})
}
function spring(el){
 motion(el,[{transform:'scale(.83)'},{transform:'translateY(-5px) scale(1.16) rotate(6deg)'},{transform:'none'}],400)
}
function sparkle(host,big=false){
 if(gentle())return;
 const count=big?24:10;
 for(let i=0;i<count;i++){
  const star=document.createElement('i'),a=i/count*2*Math.PI,r=(big?104:58)*(1+i%3*.2);
  star.className='glimmer';star.textContent=['✦','●','✧','♥'][i%4];star.style.color=['#ffc12c','#ec7950','#fff','#ff9e72'][i%4];
  host.appendChild(star);
  const anim=motion(star,[{opacity:0,transform:'scale(.1)'},{opacity:1,offset:.22},{opacity:0,transform:'translate('+Math.cos(a)*r+'px,'+(Math.sin(a)*r-16)+'px) rotate(75deg) scale(1.15)'}],big?1120:720,30*(i%4));
  if(anim)anim.onfinish=()=>star.remove();else star.remove()
 }
}
function companion(){
 return '<div class="littleCat" aria-hidden="true">'+kitten().replace(/milk|ginger|peach/g,k=>'friend-'+k)+'</div>'
}
function pose(mood){
 const cat=$('.littleCat');if(!cat)return;
 cat.dataset.feel=mood;
 cat.querySelectorAll('.tail path').forEach((p,i)=>p.setAttribute('d',i===3?'M25 134l.1 .1':'M88 182Q19 209 25 134'));
 const head=cat.querySelector('.head');
 motion(head,[{transform:'rotate(0)'},{transform:'rotate('+([0,1,8].includes(mood)?-14:11)+'deg) translateY(-6px)'},{transform:'rotate(0)'}],560)
}
function percent(v,j){return Math.max(0,Math.min(100,100*v/j.target))}
function jarScene(j,v){
 const pc=percent(v,j),night=ambience().night;
 return '<div class="stage vault '+(night?'evening':'')+'" style="--tone:'+tones[j.g]+'"><div class="wall"></div><div class="shelf"></div>'+companion()+
 '<div class="dropzone"><i class="coin">¥</i></div>'+btn('pet',glass(j),'pet','轻拍存钱罐')+'<i class="innerCoin coin">¥</i>'+
 '<span class="spot"></span><div class="coinDock">'+(taking?'':btn('coin','<span>¥</span>','dragCoin','拖动金币到存钱罐'))+'</div><div class="jarCue" role="status"></div></div>'+
 '<section class="vaultTotals"><div class="between"><span><small>'+groups[j.g]+' · 已攒</small><b id="saved">¥ '+amount(v)+'</b></span><span class="goal">'+(v>=j.target?'心愿达成！':'还差 ¥ '+amount(j.target-v))+'</span></div>'+
 '<div class="meter"><i class="forecast"></i><i class="actual" style="width:'+pc+'%"></i></div><div class="between"><small>目标 ¥ '+amount(j.target)+'</small><b class="pc">'+Math.floor(pc)+'%</b></div></section>'
}
function readyCoin(){
 const input=$('#fund');if(!input)return;
 const v=price(input.value),old=balance(chosen),next=old+(taking?-v:v),ok=!!v&&next>=0&&next<=999999999;
 const stage=$('.vault');stage.classList.toggle('ready',ok);
 $('.jarCue').textContent=taking?(next<0?'取出金额超过余额':'取出后，家具也会保留'):(ok?'拖动金币到罐口，或点下方按钮':'先选一个金额吧');
 $('.forecast').style.width=percent(ok?next:old,chosen)+'%';
 $('.pc').textContent=Math.floor(percent(old,chosen))+'%'+(ok?' → '+Math.floor(percent(next,chosen))+'%':'');
 $('.goal').textContent=ok?(taking?'取出后 ':'存入后 ')+'¥ '+amount(next):(old>=chosen.target?'心愿达成！':'还差 ¥ '+amount(chosen.target-old));
 document.querySelectorAll('[data-act^="quick:"]').forEach(b=>b.classList.toggle('selected',Number(b.dataset.act.slice(6))*100===v));
 const button=$('[data-act="move"]');button.textContent=(taking?'确认取出':'投入存钱罐')+(ok?'　¥ '+amount(v):'');
 if(ok)spring($('.dragCoin span'))
}
let dragCoin=null;
function coinPoint(e){
 const d=dragCoin;if(!d||e.pointerId!==d.id)return;
 const x=e.clientX-d.startX,y=e.clientY-d.startY;
 const cx=d.originX+x,cy=d.originY+y;
 d.near=Math.abs(cx-d.x)<=54&&cy>=d.y-34&&cy<=d.y+96;
 d.moved=d.moved||Math.hypot(x,y)>9;
 d.el.style.transform='translate('+x+'px,'+y+'px) rotate('+Math.min(30,x*.24)+'deg)';
 d.stage.classList.toggle('over',d.near);
 d.stage.querySelector('.jarCue').textContent=d.near?'松手，存入 ¥ '+amount(d.v):'拖到罐口，移开可取消';
 const tilt=Math.max(-14,Math.min(15,(cx-d.x)/7));
 d.stage.querySelector('.littleCat .head').style.transform='rotate('+tilt+'deg)';
 d.stage.querySelectorAll('.pupil').forEach(p=>p.style.transform='translate('+Math.min(2,1+tilt/12)+'px,'+Math.min(2,(cy-d.y-55)/30)+'px)')
}
function dropCoin(e,cancel){
 const d=dragCoin;if(!d||e.pointerId!==d.id)return;
 if(!cancel)coinPoint(e);
 dragCoin=null;d.stage.classList.remove('over','held');d.el.style.transform='';
 d.stage.querySelector('.littleCat .head').style.transform='';d.stage.querySelectorAll('.pupil').forEach(p=>p.style.transform='');
 if(!d.el.isConnected)return;
 if(!cancel&&d.near&&d.moved&&!taking&&chosen.id===d.jar&&price($('#fund').value)===d.v){
  savingsAction('move')
 }else{readyCoin();$('.jarCue').textContent='未存入 · 再拖一次或点击下方按钮'}
}
document.addEventListener('pointerdown',e=>{
 const el=e.target.closest('.dragCoin');if(!el||!e.isPrimary||e.button!==0||dragCoin)return;
 e.preventDefault();
 const v=price($('#fund').value);
 if(!v){toast('先选一个金额吧');return}
 const r=el.getBoundingClientRect(),t=$('.vault .pet').getBoundingClientRect();
 el.setPointerCapture(e.pointerId);
 dragCoin={el,id:e.pointerId,jar:chosen.id,v,stage:$('.vault'),startX:e.clientX,startY:e.clientY,originX:r.left+r.width/2,originY:r.top+r.height/2,x:t.left+t.width/2,y:t.top+t.height*38/185};
 dragCoin.stage.classList.add('held');coinPoint(e)
});
document.addEventListener('pointermove',coinPoint);
document.addEventListener('pointerup',e=>dropCoin(e,false));
for(const event of ['pointercancel','lostpointercapture'])document.addEventListener(event,e=>dropCoin(e,true));
function jarFinish(old,win,completed){
 const stage=$('.vault'),after=balance(chosen),meter=$('.actual'),saved=$('#saved');
 pose(taking?2:1);
 stage.classList.add(taking?'withdraw':'drop');
 if(completed)stage.classList.add('finished');
 $('.jarCue').textContent=completed?'心愿达成！':win+' · 已记录';
 $('.jarCue').classList.add('done');
 if(!gentle()){
  const from=percent(old,chosen),to=percent(after,chosen);
  if(to>0)motion(meter,[{transform:'scaleX('+from/to+')'},{transform:'scaleX(1)'}],780);
  const start=performance.now();
  function frame(t){
   if(!saved.isConnected||hide)return;
   const p=Math.max(0,Math.min(1,(t-start)/740));
   saved.textContent='¥ '+amount(Math.round(old+(after-old)*(1-Math.pow(1-p,3))));
   if(p<1)requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame);
  setTimeout(()=>{if(stage.isConnected)sparkle(stage,completed)},taking?120:620)
 }
}
document.addEventListener('input',e=>{
 if(e.target.id==='money')tuneEntry('money');
 if(e.target.id==='fund')readyCoin()
});
function receipt(r,origin,unlocked){
 const line=$('[data-act="edit:'+r.id+'"]'),row=line&&line.getBoundingClientRect().bottom<innerHeight-95?line:null;
 const destination=row||$('.panels [aria-hidden="false"] '+(r.c===8&&cardIndex===1?'.sumPair b':'.amount'))||$('header'),box=destination.getBoundingClientRect();
 const x=box.left+Math.min(34,box.width/2),y=Math.min(innerHeight-90,box.top+box.height/2);
 if(!gentle()){
  const token=document.createElement('div');token.className='flying';
  token.innerHTML=stamp(r.c,32);token.style.background=bg[r.c];token.style.left=(x-22)+'px';token.style.top=(y-22)+'px';document.body.appendChild(token);
  const dx=origin.left+origin.width/2-x,dy=origin.top+origin.height/2-y;
  const flight=motion(token,[{transform:'translate('+dx+'px,'+dy+'px) scale(1.3) rotate(-9deg)'},{offset:.48,transform:'translate('+dx*.6+'px,'+(dy*.48-48)+'px) rotate(14deg)'},{transform:'none'}],525);
  if(flight){
   flight.onfinish=()=>{if(token.isConnected)settleReceipt(destination);token.remove()};
   flight.oncancel=()=>token.remove()
  }else token.remove();
  motion(destination,[{backgroundColor:colors[r.m]||bg[r.c]},{backgroundColor:'transparent'}],870,400);
  if(row)cue(row.querySelector('.face'),[{transform:'scale(.72)'},{transform:'scale(1.13)'},{transform:'none'}],360,420);
  else if(destination.matches('.amount'))motion(destination,[{transform:'translateY(0)'},{transform:'translateY(-4px)'},{transform:'translateY(0)'}],360,425)
 }
 const copy=unlocked?'小屋解锁了新家具！':r.c===8?'收入已记好':['这笔花得值！','收到一份快乐！','平常的一天也值得记。','记下这次心动了','记下来就好，别苛责自己。','账单已收好'][r.m];
 toast(copy+(sample?' · 体验账本':''));
}
const motionSetting=matchMedia('(prefers-reduced-motion: reduce)');
function stopMoments(){
 if(!gentle())return;
 document.querySelectorAll('.flying,.glimmer,.softTrail,.receiptLight').forEach(el=>el.remove());
 if(document.getAnimations)document.getAnimations().forEach(a=>a.cancel());
}
if(motionSetting.addEventListener)motionSetting.addEventListener('change',stopMoments);
else motionSetting.addListener(stopMoments);
