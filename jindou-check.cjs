const {chromium}=require(process.env.HOME+'/.local/lib/node_modules/@skillbuilder/minitool-cli/node_modules/playwright-core');
const assert=require('node:assert');
(async()=>{const browser=await chromium.launch({channel:'chrome'});try{
const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});const errors=[];p.on('pageerror',e=>{errors.push(e);console.log(e.message)});p.setDefaultTimeout(3500);
const cdp=await p.context().newCDPSession(p);
const click=a=>p.locator('[data-act="'+a+'"]:visible').first().tap(),fill=(a,v)=>p.fill('#'+a,v),shot=name=>p.screenshot({path:name+'.png',animations:'disabled'}),data=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('moodbook-v1-demo')));
async function swipe(sel,dx,dy=0){
 const b=await p.locator(sel).first().boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;
 const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
 await touch('touchStart',x,y);for(let i=1;i<=8;i++)await touch('touchMove',x+i*dx/8,y+i*dy/8);
 await touch('touchEnd');await p.waitForTimeout(100);
 await p.waitForFunction(sel=>{
  const el=document.querySelector(sel)?.closest('.billRow,.deck');
  const lane=el?.querySelector('.panels')||el;
  return !lane||lane.scrollLeft===0||lane.scrollLeft===lane.scrollWidth-lane.clientWidth||(!lane.classList.contains('billRow')&&lane.scrollLeft%lane.clientWidth===0)
 },sel);await p.waitForTimeout(60)
}
await p.clock.setFixedTime(new Date(2026,11,26,12));await p.goto('file://'+__dirname+'/web/index.html?demo=1');await p.waitForTimeout(500);
assert.equal(await p.title(),'金豆记账 · 情绪记账本');
await swipe('.deck',120);assert.equal(await p.evaluate(()=>cardIndex),0);await shot('balance');
await swipe('.deck',-120);await swipe('.deck',-120);assert.equal(await p.evaluate(()=>cardIndex),2);await click('slide:1');await p.waitForTimeout(300);
await swipe('#entries .line',-110);assert.equal(await p.locator('.toolsOpen .rowTools button:visible').count(),2);await swipe('#entries .line',110);assert.equal(await p.locator('.toolsOpen').count(),0);await swipe('#entries .line',-105);await shot('swipe');
await p.locator('.toolsOpen .refundAction').tap();await fill('refundValue','19');await click('postRefund:99');assert.equal(await data(),null);
await fill('refundValue','6.05');await click('postRefund:99');assert.equal((await data()).rows[0].refunds[0].v,605);assert.equal(await p.evaluate(()=>sum(rows().filter(r=>r.c!==8))),133405);
await click('edit:99');await p.locator('.sheet [data-act="refund:99"]').tap();await shot('refund');await click('postRefund:99');assert.equal(await p.evaluate(()=>net(rows()[0])),0);await click('page:2');assert(!(await p.innerText('.distribution')).includes('咖啡'));await click('page:0');
await click('edit:99');await p.locator('.sheet [data-act="refund:99"]').tap();await click('revert:99:1');await click('undoRefund:99:1');assert.equal(await p.evaluate(()=>net(rows()[0])),1195);
await click('new:5');await fill('money','220');await click('cat:1');await click('sub:4');await shot('train');await click('save');
assert.equal((await data()).rows[0].sub,'火车');await click('search');await fill('search','火车');assert.equal(await p.locator('#entries .line').count(),1);await click('endSearch');
await click('page:2');await click('category:1');assert((await p.innerText('.sheet')).includes('火车'));await click('close');await click('page:0');
await swipe('#entries .line',-120);assert.equal(await p.locator('.toolsOpen').count(),1);await p.locator('.toolsOpen .eraseAction').tap();await click('close');assert.equal((await data()).rows[0].sub,'火车');
await swipe('#entries .line',-110);await p.locator('.toolsOpen .eraseAction').tap();await click('remove');assert.equal((await data()).rows.length,14);
await click('new:5');await click('sub:1');await click('cat:1');assert.equal(await p.locator('.pickedSub').count(),0);await click('close');
assert(await p.evaluate(()=>valid(book)&&!valid({...book,rows:[{...rows()[0],refunds:[{v:999999,d:today()}]}]})));
await p.reload();await p.waitForSelector('#entries .line');assert((await p.innerText('#entries')).includes('已退 6.05'));
await swipe('#entries .line',3,-90);assert.equal(await p.locator('.toolsOpen,.sheet').count(),0);
for(const width of [320,375,430]){await p.setViewportSize({width,height:680});await click('new:5');await click('cat:1');assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.querySelector('.sheet').scrollWidth<=innerWidth));await click('close')}
assert.deepEqual(errors,[]);console.log('Jindou PASS')
}finally{await browser.close()}})()
