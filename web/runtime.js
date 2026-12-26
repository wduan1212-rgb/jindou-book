'use strict';
const sample=new URLSearchParams(location.search).get('demo')==='1';
const cacheKey='moodbook-v1-'+(sample?'demo':'own');
const runtime={
 init:async()=>{},
 read:async()=>localStorage.getItem(cacheKey),
 write:async data=>localStorage.setItem(cacheKey,data),
 rewardLink:()=>'',
 privacy:'账单仅保存在当前浏览器，未加密。清理数据前请备份。',
 posterButton:()=>'<a id="download" class="primary" download="金豆记账-'+month+'.png">保存月报图片</a>',
 readyPoster:(el,canvas)=>{el.href=canvas.toDataURL('image/png')}
};
