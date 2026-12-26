'use strict';
// Joint coordinates are in the 240 × 220 drawing space.
function kitten(){
 const pair=part=>[-1,1].map(part).join('');
 const pads='<ellipse cy="4" rx="8" ry="6"/><circle cx="-9" cy="-4" r="3"/><circle cy="-8" r="3"/><circle cx="9" cy="-4" r="3"/>';
 return `<svg class="alive" viewBox="0 0 240 220" aria-hidden="true">
 <defs>
 <radialGradient id="milk" cx=".45" cy=".37" r=".66"><stop stop-color="#fffdf1"/><stop offset=".73" stop-color="#fff0d6"/><stop offset="1" stop-color="#edb479"/></radialGradient>
 <linearGradient id="ginger" x2="0" y2="1"><stop stop-color="#e79343"/><stop offset=".75" stop-color="#ffc77e"/><stop offset="1" stop-color="#ffe5b6"/></linearGradient>
 <radialGradient id="peach"><stop stop-color="#ff9577" stop-opacity=".92"/><stop offset="1" stop-color="#ffaf81" stop-opacity="0"/></radialGradient>
 </defs>
 <ellipse cx="120" cy="199" rx="73" ry="10" fill="#974610" opacity=".22"/>
 <g stroke-linecap="round" stroke-linejoin="round" stroke="#b5713d" stroke-width="2">
 <g fill="none" class="tail"><path stroke="#b9753d" stroke-width="24"/><path stroke="#ffc884" stroke-width="21"/><path stroke="#eb9247" stroke-width="21" stroke-dasharray="2 24"/><path stroke="#fff2d0" stroke-width="21" stroke-dasharray="0 300"/></g>
 <g class="body">
 <path fill="url(#ginger)" d="M75 120C57 147 44 200 100 199H144C192 195 185 151 160 114Z"/>
 <ellipse cx="120" cy="162" rx="43" ry="37" fill="url(#milk)" stroke="none"/>
 ${pair(d=>`<g transform="translate(${120+d*39} 180) rotate(${d*28})"><ellipse rx="21" ry="24" fill="url(#milk)"/><g fill="#fca47f" stroke="none">${pads}</g></g>`)}
 <g class="head">
 ${pair(d=>`<g transform="translate(${120+d*51} 60) scale(${d} 1)"><g class="ear"><path fill="url(#ginger)" d="M-29 -23Q13 -59 17 -48Q29 -27 17 15Z"/><path fill="#ffae90" stroke="#ffcb9e" stroke-width="4" d="M-11 -25L11 -41Q19 -22 11 -5Z"/><path stroke="#ffead2" d="M3 -25L13 -16M8 -29L14 -21"/></g></g>`)}
 <path fill="url(#milk)" d="M48 73C50 43 78 26 120 26S190 43 192 73L196 69L194 81L199 79C206 113 170 134 120 134S35 114 41 79L46 81L44 69Z"/>
 <path fill="url(#ginger)" stroke="none" d="M49 72Q56 27 120 27T191 72Q165 47 147 64Q132 70 120 47Q106 72 91 64Q70 48 49 72Z"/>
 <path fill="#d87c38" stroke="none" d="M114 28Q120 64 126 28M95 30Q112 65 104 29M136 29Q129 66 146 30M46 78Q88 85 44 90M194 78Q151 85 196 90"/>
 <g class="faceParts">
 ${pair(d=>`<g transform="translate(${120+d*36} 83)"><ellipse cx="${d*10}" cy="14" rx="20" ry="12" fill="url(#peach)" stroke="none"/>
 <g class="openEye"><ellipse rx="10" ry="11" fill="#522e1e" stroke="none"/><g class="pupil"><ellipse rx="7" ry="8" fill="#32190f" stroke="none"/><circle cx="-3" cy="-4" r="3.4" fill="white" stroke="none"/><circle cx="3" cy="3" r="1.5" fill="white" stroke="none"/></g></g>
 <path class="lid" d="M-9 0Q0 9 9 0" stroke="#663722" stroke-width="3.5" fill="none"/>
 <path d="M-6 -17Q0 -21 6 -18" stroke="#cf874c" fill="none"/>
 <path transform="scale(${d} 1)" d="M26 12l23 -4M26 18l21 5" stroke-width="1.6" stroke="#945833"/></g>`)}
 <path class="tongue" fill="#ef8e80" d="M113 98Q120 120 127 98Z"/>
 <path fill="none" stroke="#713922" stroke-width="3" d="M106 98Q113 105 120 95Q127 105 134 98"/>
 <path fill="#e48c6b" stroke="#a86042" d="M115 91Q120 89 125 91Q120 99 115 91"/>
 </g></g>
 <path d="M120 132Q75 103 83 146Q86 154 120 136Q154 155 157 146Q164 105 120 132" fill="#94aa70" stroke="#707440"/>
 <circle cx="120" cy="135" r="8" fill="#ffce58" stroke="#c28231"/><path d="M117 138h6" stroke="#ad762d"/>
 ${pair(d=>`<g transform="translate(${120+d*35} 144)"><g class="arm"><path d="M-13 1Q-14 41 1 39Q17 37 13 0" fill="url(#milk)"/><g class="paw" transform="translate(0 26) scale(.76)" fill="#f9a07e" stroke="none">${pads}</g></g></g>`)}
 </g></g></svg>`
}
let stopKitten=()=>{},playWith=()=>{};
function startKitten(){
 stopKitten();
 const cat=$('.scenery .alive');if(!cat)return;
 const stage=cat.closest('.scenery'),panel=stage.closest('.studio'),bubble=$('.bubble'),toy=$('.toy'),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const parts=s=>Array.from(cat.querySelectorAll(s)),head=parts('.head')[0],body=parts('.body')[0],tail=parts('.tail path'),eyes=parts('.openEye'),lids=parts('.lid'),pupils=parts('.pupil'),arms=parts('.arm'),paws=parts('.paw'),ears=parts('.ear'),face=parts('.faceParts')[0];
 const tongue=parts('.tongue')[0],clock=()=>performance.now();
 let mode=panel?'hello':'idle',begin=clock(),until=begin+(panel?1950:0),last=0,blink=begin+2400,frame=0,aimX=0,aimY=0,x=0,y=0,drag=false,repeat=0,side=1,asleep=false,wakeTimer,manual=false,lastTouch=0;
 const clamp=v=>Math.min(1,Math.max(-1,v)),tr=(el,t)=>el.setAttribute('transform',t),say=t=>{if(bubble)bubble.textContent=t};
 function perform(action){
  if(!panel)return;
  if(asleep&&action!=='rest'){asleep=false;if(action==='stroke')action='wake'}
  if(action==='rest'){asleep=!asleep;action=asleep?'sleep':'wake'}
  mode=action;begin=clock();until=begin+({play:8500,sleep:Infinity,treat:3000,wake:1800}[mode]||2200);
  stage.dataset.mode=mode;manual=false;
  panel.classList.toggle('playing',mode==='play');
  if(toy)toy.hidden=mode!=='play';
  const sleepButton=$('[data-act="rest"]');if(sleepButton)sleepButton.textContent=asleep?'叫醒它':'哄睡';
  say(({play:'拖动小鱼，看看我能不能抓住',sleep:'呼……呼……',treat:'啊呜，吃到小鱼干啦',wake:'伸个懒腰，再陪你一会儿',stroke:['呼噜噜……再摸一下','喜欢你摸我的耳朵','蹭蹭你的手心'][repeat++%3]})[mode]);
  if(asleep)aimX=aimY=0;
  if(reduce){tick(begin+1);clearTimeout(wakeTimer);if(!asleep)wakeTimer=setTimeout(()=>tick(clock()+20),until-begin)}
 }
 playWith=perform;
 function point(e){
  const r=stage.getBoundingClientRect(),u=Math.max(.06,Math.min(.94,(e.clientX-r.left)/r.width)),v=Math.max(.1,Math.min(.87,(e.clientY-r.top)/r.height));
  if(asleep)return;
  aimX=clamp((u-.5)*3);aimY=clamp((v-.53)*3);side=aimX<0?0:1;
  if(mode==='stroke'&&drag)until=clock()+2000;
  if(mode==='play'){toy.style.left=u*100+'%';toy.style.top=v*100+'%';until=clock()+4800;if(Math.abs(u-.5)<.13&&Math.abs(v-.58)<.14)say('抓到啦！再来一次？')}
 }
 function down(e){
  if(!e.isPrimary||e.button!==0)return;
  if(mode!=='play'){if(!e.target.closest('.pat'))return;perform('stroke')}
  drag=true;manual=true;panel.setPointerCapture(e.pointerId);point(e)
 }
 function move(e){if(drag||e.pointerType==='mouse')point(e)}
 function up(){
  if(drag){lastTouch=clock();if(mode==='stroke')until=lastTouch+1400}
  drag=false
 }
 if(panel){panel.addEventListener('click',e=>{if(e.detail&&clock()-lastTouch<400)e.stopPropagation()},true);panel.addEventListener('pointerdown',down);panel.addEventListener('pointermove',move);panel.addEventListener('pointerup',up);panel.addEventListener('pointercancel',up);panel.addEventListener('pointerleave',()=>{if(!drag)aimX=aimY=0})}
 function tick(now){
  if(!cat.isConnected)return;
  if(!reduce)frame=requestAnimationFrame(tick);
  if(!reduce&&(now-last<32||document.hidden||modal.children.length))return;
  const bounds=cat.getBoundingClientRect();if(bounds.bottom<0||bounds.top>innerHeight)return;
  last=now;
  if(now>until&&!drag&&mode!=='idle'){mode='idle';stage.dataset.mode='idle';if(panel)panel.classList.remove('playing');if(toy)toy.hidden=true;say('摸摸我的头吧');aimX=aimY=0}
  const t=reduce?0:now/1000,dt=(now-begin)/1000,nap=mode==='sleep',pet=mode==='stroke',eat=mode==='treat',play=mode==='play',hi=mode==='hello',wake=mode==='wake';
  const breath=Math.sin(t*(nap?1.8:3)),ease=reduce?0:Math.min(1,dt*5,(until-now)/390),strength=Math.max(0,ease);
  if(play&&!manual&&!drag&&dt<2&&!reduce){aimX=Math.sin(dt*3);aimY=-.6+.2*Math.cos(dt*6);toy.style.left=50+aimX*26+'%';toy.style.top=29+aimY*12+'%';side=aimX<0?0:1}
  x+=(aimX-x)*.18;y+=(aimY-y)*.18;
  const bob=nap?19:pet?4+3*Math.cos(dt*9):eat?6+5*Math.sin(dt*15):wake?-9:play?y*5:0;
  tr(body,'translate(0 '+(2+breath*1.4)+') translate(120 194) scale(1 '+(1+breath*.013-(nap ? .18 : 0))+') translate(-120 -194)');
  tr(head,'translate('+x*6+' '+bob*strength+') rotate('+(x*9+strength*(pet?(drag?x*13:13*Math.sin(dt*4)):nap?9:hi?-9:0))+' 120 122)');
  tr(face,'translate('+x*6+' '+y*4+')');
  if(now>blink+170)blink=now+2200+Math.random()*3700;
  const closed=pet||nap||eat||(!reduce&&now>=blink);
  eyes.forEach((el,k)=>{
   el.style.opacity=closed?0:1;lids[k].style.opacity=closed?1:0;tr(pupils[k],'translate('+x*2+' '+y*2+')');
   tr(ears[k],'rotate('+(nap?15:15*Math.pow(Math.max(0,Math.sin(t*2+k*3)),32))+')');
   let raised=hi&&k===1?1:play&&side===k?.8:pet&&k===0?.4:0;
   const lift=raised*strength;
   tr(arms[k],'rotate('+((k? -1:1)*(12+(nap?38*strength:0)+lift*(120+20*Math.sin(dt*12))+(wake?50*strength:0)))+')');
   paws[k].style.opacity=lift>.4?1:0
  });
  tongue.style.opacity=eat||hi||pet?1:0;
  const sway=Math.sin(t*(play?5:2.1)),tipX=nap?72:29+12*sway,tipY=nap?182:115+21*Math.cos(t*2.1);
  const curve='M85 184 Q25 208 23 161 Q'+(17+sway*9)+' '+(tipY+7)+' '+tipX+' '+tipY;
  tail.forEach(el=>el.setAttribute('d',curve));
  tail[3].setAttribute('d','M'+tipX+' '+tipY+'l.1 .1')
 }
 tick(clock());
 stopKitten=()=>{clearTimeout(wakeTimer);cancelAnimationFrame(frame);playWith=()=>{}}
}
