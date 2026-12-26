'use strict';
const decor=['雏菊花架','星星猫窝','暖光小灯'],rules=['第一次存入','任一心愿攒到 50%','任一心愿攒到 100%'];
const types=['ISTJ','ISFJ','INFJ','INTJ','ISTP','ISFP','INFP','INTP','ESTP','ESFP','ENFP','ENTP','ESTJ','ESFJ','ENFJ','ENTJ'];
let trying=false,styleType='',showType=false;
function levelOf(list){
 let level=0;
 list.forEach(j=>{
  let v=0;
  j.moves.forEach(m=>{v+=m.v;if(m.v>0)level=Math.max(level,v>=j.target?3:v*2>=j.target?2:1)})
 });return level
}
function initHouse(){
 if(!book.home)book.home={name:'金豆',level:levelOf(jars()),off:[false,false,false],type:'',plan:null};
 syncGarden(book)
}
function validHouse(h,js){
 if(h===undefined)return true;
 const p=h.plan;
 return h&&(h.pinnedCategory==null||Number.isInteger(h.pinnedCategory)&&h.pinnedCategory>=0&&h.pinnedCategory<cats.length)&&(h.avatar===undefined||Number.isInteger(h.avatar)&&h.avatar>=0&&h.avatar<16)&&(h.nickname===undefined||typeof h.nickname==='string'&&h.nickname.length<=12)&&typeof h.name==='string'&&h.name.trim()&&h.name.length<=8&&[0,1,2,3].includes(h.level)&&Array.isArray(h.off)&&[3,7].includes(h.off.length)&&roomValid(h)&&h.off.every(v=>typeof v==='boolean')&&(h.type===''||types.includes(h.type))&&(!p||(js||[]).some(j=>j.id===p.id&&Number.isInteger(p.start)&&p.start>=0&&p.start<=j.moves.length&&['','很轻松','刚刚好','有点难'].includes(p.reflection)))
}
function petName(){return esc(book.home.name)}
function profile(){
 const a=rows().filter(r=>net(r)>0&&r.c!==8&&r.m<5),counts=moods.map((m,i)=>a.filter(x=>x.m===i).length),max=Math.max.apply(null,counts);
 const index=counts.indexOf(max),tie=counts.filter(x=>x===max).length>1;
 const title=!a.length?'生活记录家':tie?'多面体验家':['认真挑选家','快乐收藏家','日常观察家','随心探索家','消费反思家'][index];
 const concerns=a.filter(r=>r.m>=3),focus=concerns.length?concerns:a.filter(r=>r.m<=1);
 const categories=cats.map((name,i)=>({name,n:focus.filter(r=>r.c===i).length})).sort((a,b)=>b.n-a.n);
 const top=categories[0],kind=top.name;
 const reason=!a.length?'还没有标记心情，记几笔再来看看。':a.length+' 笔有心情的支出里，'+(tie?counts.map((v,i)=>v===max?'「'+moods[i]+'」':'').filter(Boolean).join('、')+'并列最多，各 '+max+' 笔。':'「'+moods[index]+'」最多，有 '+max+' 笔。');
 const tip=concerns.length?'「'+kind+'」里有 '+top.n+' 笔标了冲动或后悔。下次遇到类似的非必需消费，先留到明天再决定。':top.n?'有 '+top.n+' 笔「'+kind+'」让你觉得开心或值得。回想具体喜欢哪一点，给它留一点预算。':'下一次记账时，顺手选个心情，看看哪些花费真的让你满意。';
 return {title,reason,tip,tie}
}
function lens(t){
 if(!t)return '可以试试把一次主动省下的钱，记进最想实现的心愿。';
 return (t[0]==='I'?'留两分钟自己想想，':'和朋友聊聊，')+(t[1]==='N'?'想象心愿实现的那一天。':'看看离目标还差多少。')+(t[2]==='F'?'选一个让你舒服的金额，':'对照可用预算，')+(t[3]==='J'?'挑个固定日期攒一次。':'有余力时随手攒一笔。')
}
function insight(){
 const t=book.home.type,x=profile();
 return '<section class="block insights"><p>'+x.reason+'</p><p>'+x.tip+'</p><div class="idea">'+(t?portrait(types.indexOf(t)):'')+'<b>'+(t?t+' · '+styles[types.indexOf(t)]:'下一步')+'</b><p>'+lens(t)+'</p></div><small>称号来自账单。MBTI 为可选自填偏好，不用于预测消费。</small></section>'
}
function planCard(offer=false){
 const p=book.home.plan;
 if(!p)return offer?btn('plan','选择一个心愿，开始攒钱挑战 '+icon('right',14),'planLink'):'';
 const j=jars().find(j=>j.id===p.id),m=j.moves.slice(p.start).find(m=>m.v>0);
 return '<section class="block quest"><h3>'+(m?'已完成':'我的小行动')+' · '+esc(j.name)+'</h3><p>'+(m?'在 '+m.d+' 存入了 ¥ '+amount(m.v)+'。':'下一次有余力时，给这个心愿存一笔，金额自己定。')+'</p>'+(m?p.reflection?'<p>上次感受 · '+p.reflection+'。'+(p.reflection==='有点难'?'下一次可以少存一些，也可以先休息。':'按自己的节奏来就好。')+'</p>'+btn('plan','再选一个心愿','primary'):'<p>这一次感觉如何？</p><div class="tabs">'+['很轻松','刚刚好','有点难'].map((x,i)=>btn('reflect:'+i,x)).join('')+'</div>':btn('mission','去存一笔','primary'))+btn('cancelPlan',m?'结束回顾':'取消小行动','endPlan')+'</section>'
}
async function updateHome(changes){
 if(await persist({home:Object.assign({},book.home,changes)})){closeSheet();render();return true}
}
function cottageAction(a,i,b){
 const h=book.home;
 switch(a){
 case 'room':trying=false;page=5;return refresh();
 case 'rename':return sheet('给小猫起个名字','<input class="space" id="catname" maxlength="8" value="'+petName()+'">'+btn('saveName','保存名字','primary'));
 case 'saveName':{const name=$('#catname').value.trim();if(!name)return toast('名字不能为空');return updateHome({name})}
 default:return gardenAction(a,i);
 case 'typePick':styleType=h.type;return sheet('我的 MBTI 偏好','<p>选择你已经知道的类型。只调整建议方式，不改变账单统计，也不会自动公开。</p><div class="grid space types">'+types.map((t,i)=>btn('chooseType:'+i,portrait(i)+t,t===styleType?'active':'')).join('')+'</div>'+btn('saveType','保存偏好','primary')+btn('clearType','不绑定 / 清除偏好','endPlan'));
 case 'chooseType':styleType=types[i];document.querySelectorAll('.types button').forEach(x=>x.classList.toggle('active',x===b));return;
 case 'clearType':return updateHome({type:''});
 case 'saveType':return updateHome({type:styleType});
 case 'plan':return sheet('想为哪个心愿攒一笔？',jars().map(j=>btn('assign:'+j.id,esc(j.name)+icon('right',17),'line')).join('')+btn('newPlan','＋ 新建心愿','primary'));
 case 'newPlan':page=4;group=-1;refresh();chosen=null;jarForm();$('#wish').dataset.plan='yes';return;
 case 'assign':{const j=jars().find(j=>j.id===i);return updateHome({plan:{id:i,start:j.moves.length,reflection:''}})}
 case 'mission':return savingsAction('jar',h.plan.id,b);
 case 'cancelPlan':return updateHome({plan:null});
 case 'reflect':return updateHome({plan:Object.assign({},h.plan,{reflection:['很轻松','刚刚好','有点难'][i]})});
 case 'shareType':showType=!showType;return poster();
 }
}
