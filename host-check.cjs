const {chromium}=require(process.env.HOME+'/.local/lib/node_modules/@skillbuilder/minitool-cli/node_modules/playwright-core');
const assert=require('node:assert');
const target=__dirname+'/release/'+(process.argv[2]||'preview-01');
(async()=>{
const browser=await chromium.launch({channel:'chrome'});try{
const p=await browser.newPage({viewport:{width:375,height:812}});const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(4500);
const click=a=>p.locator('[data-act="'+a+'"]').first().click();
const url='http://127.0.0.1:8761/index.html';
await p.route('http://127.0.0.1:8761/**',route=>route.fulfill({path:target+'/dist/'+require('path').basename(new URL(route.request().url()).pathname)}));
let raw='',writes=0,fail=false;
await p.exposeFunction('loadCache',()=>raw);
await p.exposeFunction('saveCache',async data=>{await new Promise(r=>setTimeout(r,95)); if(fail)return false;writes++;raw=data;return true});
await p.addInitScript(()=>{
 Object.defineProperty(window,'localStorage',{get(){throw Error('unexpected browser storage')}});
 window.touches=[];
 if(location.search==='?missing')return;
 window.xhs={launchOptions:{miniToolEnv:{buildVersion:location.search==='?old'?9450001:9553001}},miniTool:{
 getWindowInfo:async()=>({errMsg:'getWindowInfo:ok',menuButtons:{capsule:{width:80,height:32,bottom:75}}}),
 getStorage:async args=>{if(!args.encrypt)throw Error();return {errMsg:'getStorage:ok',data:await window.loadCache()}},
 setStorage:async args=>({errMsg:args.encrypt&&await window.saveCache(args.data)?'setStorage:ok':'setStorage:fail'}),
 rewardAuthor:async()=>{touches.push('reward');return {errMsg:'rewardAuthor:ok'}},
 saveImageToPhotosAlbum:async args=>{if(!args.filePath.startsWith('data:image/png'))throw Error();touches.push('photo');return {errMsg:'saveImageToPhotosAlbum:ok'}}
 }};
});
for(const key of ['?old','?missing']){await p.goto(url+key);await p.waitForSelector('[data-act="reload"]');assert.equal(await p.locator('nav').count(),0)}
raw='bad';await p.goto(url);await p.waitForSelector('[data-act="reload"]');assert.equal(writes,0);
raw='';await p.goto(url+'?demo=1');await p.waitForSelector('.recordNow');assert.equal(await p.locator('#entries .line').count(),0);assert((await p.locator('header').boundingBox()).y>=75);
await click('new:5');await p.fill('#money','18+6');await p.fill('#note','午饭');if(await p.locator('.typingMemo').count())await click('memoDone');fail=true;await click('save');await p.waitForFunction(()=>document.querySelector('#toast').textContent.includes('未确认'));assert.equal(await p.inputValue('#money'),'18+6');assert.equal(writes,0);
fail=false;await p.evaluate(()=>{let b=document.querySelector('[data-act="save"]');b.click();b.click()});await p.waitForSelector('#entries .line');assert.equal(writes,1);assert.equal(JSON.parse(raw).rows[0].v,2400);
await p.reload();await p.waitForSelector('#entries .line');await p.screenshot({path:target+'/host.png',animations:'disabled'});
await click('page:3');await click('typePick');await click('chooseType:6');await click('saveType');await p.waitForSelector('#modal:empty',{state:'attached'});await click('page:0');await click('page:2');await click('poster');await click('shareType');await p.waitForSelector('#download:enabled');assert.deepEqual(await p.evaluate(()=>touches),[]);await p.evaluate(()=>document.querySelector('#download').click());assert.deepEqual(await p.evaluate(()=>touches),[]);
await click('close');await click('poster');await p.waitForSelector('#download:enabled');assert.deepEqual(await p.evaluate(()=>touches),[]);await click('savePhoto');await click('close');await click('page:3');await click('reward');assert.deepEqual(await p.evaluate(()=>touches),['photo','reward']);
const old=JSON.parse(raw);old.rows=Array.from({length:2000},(_,i)=>({...old.rows[0],id:i+1}));raw=JSON.stringify(old);await p.reload();await p.waitForSelector('.ledgerMore');assert.equal(await p.locator('#entries .line').count(),60);assert((await p.innerText('.day')).includes('48,000.00'));await click('moreRows');assert.equal(await p.locator('#entries .line').count(),120);
await click('new:5');await p.fill('#money','26');raw='';await click('save');await p.waitForFunction(()=>document.querySelector('#toast').textContent.includes('账本已更新'));assert.equal(writes,2);
assert.deepEqual(errors,[]);console.log('Host mock PASS')
}finally{await browser.close()}})()
