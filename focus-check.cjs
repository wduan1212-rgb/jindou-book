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
 await touch('touchEnd');await p.waitForTimeout(340)
}
await p.clock.setFixedTime(new Date(2026,11,26,12));
await p.goto('file://'+__dirname+'/web/index.html?demo=1');await p.waitForTimeout(450);
const visible=async a=>p.locator('.summaryBox[aria-hidden="false"] [data-act="'+a+'"]').first().tap();
await shot('summary-new');await swipe('.deck',-130);await swipe('.deck',-130);assert.equal(await p.evaluate(()=>cardIndex),3);
assert((await p.innerText('.focusSlide')).includes('居家'));
await click('focusChoose');await p.waitForTimeout(270);await shot('focus-picker');await click('focusPick:0');await click('focusPin:0');assert.equal((await data()).home.pinnedCategory,0);
await p.reload();await click('slide:3');await p.waitForTimeout(440);await shot('focus-food');assert((await p.innerText('.focusSlide')).includes('62.60'));
await visible('spanMode:1');assert((await p.innerText('.focusSlide')).includes('148.20'));await visible('focusList:0');assert.equal(await p.locator('.monthPart').count(),2);await click('close');
await click('focusChoose');await click('focusPick:1');assert.equal((await data()).home.pinnedCategory,0);await shot('focus-travel');
await click('slide:1');await p.waitForTimeout(400);await shot('lifetime');assert((await p.innerText('.totalSlide')).includes('2,680.70'));await click('totalList');await p.locator('.sheet summary').tap();await click('ledgerMonth:2026-11');assert.equal(await p.evaluate(()=>month),'2026-11');await p.reload();
await click('hide');assert.equal(await p.locator('.cardChart').count(),0);await click('hide');
await click('slide:3');await p.waitForTimeout(350);await click('focusChoose');await click('focusReset');assert.equal((await data()).home.pinnedCategory,null);
await p.goto('file://'+__dirname+'/web/index.html');await click('slide:3');await p.waitForTimeout(350);assert((await p.innerText('.focusSlide')).includes('0.00'));await click('focusChoose');await click('focusPick:1');await click('focusPin:1');await click('new:5');await click('cat:1');await click('key:8');await click('save');assert((await p.innerText('.focusSlide')).includes('8.00'));
for(const width of [320,375,430]){await p.setViewportSize({width,height:740});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.querySelector('.focusHead').getBoundingClientRect().right<=document.querySelector('.focusSlide .cardChart').getBoundingClientRect().left+5))}
assert.deepEqual(errors,[]);console.log('Focus PASS')
}finally{await browser.close()}})()
