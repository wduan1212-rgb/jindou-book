'use strict';
const sample=false;
const runtime=(()=>{
 let api,version=0,busy=false;
 const storage={key:'lizibook-v1',encrypt:true};
 function client(options){
  const env=options&&options.miniToolEnv,v=env&&env.buildVersion;
  return /^[1-9]\d{6,}$/.test(String(v))&&Number.isSafeInteger(+v)?Math.floor(+v/1000):0
 }
 async function insets(){
  if(version<9490||typeof api.getWindowInfo!=='function')return;
  try{
   const info=await api.getWindowInfo();
   if(info.errMsg!=='getWindowInfo:ok')return;
   const menu=info.menuButtons||{},rects=[menu.back,menu.me,menu.share];
   if(version>=9550)rects.push(menu.capsule);
   let top=Number(info.safeArea&&info.safeArea.top)||0;
   for(const r of rects)if(r&&r.width>0&&r.height>0&&Number.isFinite(r.bottom))top=Math.max(top,r.bottom);
   if(top>0)document.documentElement.style.setProperty('--host-top',Math.ceil(top+9)+'px')
  }catch(e){/* keep the conservative host inset */}
 }
 return {
 async init(){
  const host=window.xhs;api=host&&host.miniTool;
  if(!api)throw Error('请在小红书小工具中打开');
  version=client(host.launchOptions);
  if(!version&&typeof api.getLaunchOptions==='function')version=client(await api.getLaunchOptions());
  if(version<9460||typeof api.getStorage!=='function'||typeof api.setStorage!=='function')throw Error('请更新小红书后重试');
  insets();window.addEventListener('resize',insets)
 },
 async read(){
  const r=await api.getStorage(Object.assign({},storage));
  if(!r||r.errMsg!=='getStorage:ok'||(r.data!==null&&typeof r.data!=='string'))throw Error('读取失败');
  return r.data||null
 },
 async write(data){
  if(new Blob([data]).size>980000)throw Error('capacity');
  const result=await api.setStorage({key:storage.key,encrypt:true,data});
  if(!result||result.errMsg!=='setStorage:ok')throw Error('未确认保存')
 },
 privacy:'账单保存在本机的小工具缓存中，不跨设备同步。清理缓存前请备份。',
 rewardLink:()=>version>=9533&&typeof api.rewardAuthor==='function'?accountRow('reward','健康','赞赏作者','自愿支持'):'',
 async reward(){
  if(busy||version<9533||typeof api.rewardAuthor!=='function')return;
  busy=true;
  try{const r=await api.rewardAuthor();if(!r||r.errMsg!=='rewardAuthor:ok')throw Error()}
  catch(e){toast('赞赏暂不可用或已取消')}finally{busy=false}
 },
 posterButton:()=>'<button type="button" class="primary" data-act="savePhoto" disabled id="download">保存月报图片</button>',
 readyPoster(button,canvas){
  button.disabled=false;
  button.addEventListener('click',async function saveMonthlyPoster(event){
  event.stopPropagation();
  if(!event.isTrusted||!canvas.isConnected||button.disabled)return;
  if(busy)return;
  if(version<9420||typeof api.saveImageToPhotosAlbum!=='function')return toast('当前版本暂不支持保存图片');
  busy=true;
  try{
   const filePath=canvas.toDataURL('image/png');
   const r=await window.xhs.miniTool.saveImageToPhotosAlbum({filePath});
   if(!r||r.errMsg!=='saveImageToPhotosAlbum:ok')throw Error();
   toast('月报已保存到相册')
  }catch(e){toast('未保存，请检查相册权限或稍后重试')}finally{busy=false}
  })
 }
 }
})();
