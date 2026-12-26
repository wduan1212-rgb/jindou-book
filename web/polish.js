'use strict';
// One short timeline per element. A new gesture interrupts the previous one.
const cues=new WeakMap();
function cue(el,frames,duration,delay=0,easing='cubic-bezier(.2,.75,.22,1)'){
 if(!el||!el.animate||gentle())return;
 const previous=cues.get(el);if(previous)previous.cancel();
 const a=el.animate(frames,{duration,delay,easing,fill:'backwards'});
 cues.set(el,a);
 return a
}
function animateChart(panel){
 if(!panel||gentle())return;
 const icons=panel.querySelectorAll('.spark i,.flowTrack em,.progress i');
 icons.forEach((bar,k)=>{
  const axis=bar.closest('.spark')?'Y':'X';
  cue(bar,[{transform:'scale'+axis+'(.08)',opacity:.38},{transform:'scale'+axis+'(1.035)',offset:.74},{transform:'none',opacity:1}],400,55+28*k)
 });
 const arc=panel.querySelector('.arc');
 if(arc){
  const value=parseFloat(arc.getAttribute('stroke-dasharray'));
  cue(arc,[{strokeDasharray:'0 100'},{strokeDasharray:value+' 100'}],530,55);
  cue(panel.querySelector('text'),[{opacity:0},{opacity:1}],290,135)
 }
 cue(panel.querySelector('.amount'),[{transform:'translateY(7px)',opacity:.45},{transform:'none',opacity:1}],310,60);
 cue(panel.querySelector('.cardFoot'),[{transform:'translateY(5px)',opacity:.3},{transform:'none',opacity:1}],285,100);
 cue(panel.querySelector('.cardView'),[{transform:'scale(1.045) translateX(-1%)'},{transform:'none'}],610)
}
function enterPad(box){
 if(gentle())return;
 cue(box.querySelector('.editHead img'),[{transform:'rotate(-15deg) scale(.65)',opacity:0},{transform:'rotate(6deg) scale(1.12)',offset:.67},{transform:'none',opacity:1}],420,55);
 cue(box.querySelector('.keypad'),[{transform:'translateY(12px)',opacity:.48},{transform:'none',opacity:1}],235,30);
 box.querySelectorAll('.categoryPad svg').forEach((el,i)=>cue(el,[{transform:'translateY(5px) scale(.7)',opacity:.35},{transform:'scale(1.06)',offset:.75},{transform:'none',opacity:1}],265,25+i*15))
}
function moveSelection(host,from,to){
 if(!host||!from||!to||from===to||gentle())return;
 const before=from.getBoundingClientRect(),after=to.getBoundingClientRect();
 if(!before.width||!after.width)return;
 const marker=document.createElement('i');
 marker.className='softTrail';to.prepend(marker);
 const track=cue(marker,[{transform:'translate('+(before.left-after.left)+'px,'+(before.top-after.top)+'px) scale(.8)',opacity:.65},{transform:'none',opacity:0}],270);
 if(track)track.onfinish=track.oncancel=()=>marker.remove();else marker.remove()
}
function chartReveal(){
 const root=$('.distribution');if(!root||gentle())return;
 cue(root.querySelector('.donut svg'),[{transform:'rotate(-36deg) scale(.82)',opacity:.25},{transform:'rotate(3deg) scale(1.02)',offset:.78},{transform:'none',opacity:1}],425);
 root.querySelectorAll('.rankRow').forEach((el,i)=>cue(el,[{transform:'translateX(-8px)',opacity:.15},{transform:'none',opacity:1}],230,45+i*25));
 document.querySelectorAll('.daysPlot i').forEach((el,i)=>cue(el,[{transform:'scaleY(.04)'},{transform:'none'}],320,60+i*9))
}
function settleReceipt(el){
 if(!el||!el.isConnected||gentle())return;
 const icon=el.querySelector('.ico')||el;
 cue(icon,[{transform:'scale(.82)'},{transform:'scale(1.12)',offset:.52},{transform:'none'}],300);
 cue(el.querySelector('.num'),[{opacity:.25,transform:'translateY(4px)'},{opacity:1,transform:'none'}],240);
 const rect=icon.getBoundingClientRect();
 for(let i=0;i<6;i++){
  const p=document.createElement('i'),angle=Math.PI*i/3-.44;
  p.className='receiptLight';p.textContent=i%2?'✦':'●';
  p.style.left=rect.left+rect.width/2+'px';p.style.top=rect.top+rect.height/2+'px';
  document.body.appendChild(p);
  const anim=cue(p,[{transform:'translate(0,0) scale(.25)',opacity:0},{opacity:1,offset:.18},{transform:'translate('+Math.cos(angle)*38+'px,'+(Math.sin(angle)*33-7)+'px) scale(.6)',opacity:0}],440,i*12);
  if(anim)anim.onfinish=anim.oncancel=()=>p.remove();else p.remove()
 }
}
