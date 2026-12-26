const {chromium}=require(process.env.HOME+'/.local/lib/node_modules/@skillbuilder/minitool-cli/node_modules/playwright-core');
const assert=require('node:assert');
(async()=>{const browser=await chromium.launch({channel:'chrome'});try{
const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});const errors=[];p.on('pageerror',e=>{errors.push(e);console.log(e.message)});p.setDefaultTimeout(3500);
const cdp=await p.context().newCDPSession(p);
const click=a=>p.locator('[data-act="'+a+'"]:visible').first().tap(),fill=(a,v)=>p.fill('#'+a,v),shot=name=>p.screenshot({path:name+'.png',animations:'disabled'}),data=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('moodbook-v1-demo')));
await p.goto('file://'+__dirname+'/web/index.html?demo=1');
await click('new:5');await click('cat:1');await click('sub:4');await click('key:9');
await p.tap('#note');await p.fill('#note','回家');
for(const height of [844,450,300]){
 await p.setViewportSize({width:390,height});await p.waitForTimeout(100);
 const b=await p.locator('#note').boundingBox();assert(b.y>=0&&b.y+b.height<height);
 assert(await p.locator('.memoDone').isVisible());assert(!await p.locator('.keyArea').isVisible())
}
await click('memoDone');await p.setViewportSize({width:390,height:844});
await p.tap('#note');await p.touchscreen.tap(155,420);await p.waitForTimeout(180);
assert(await p.locator('.keyArea').isVisible());assert.equal(await p.inputValue('#note'),'回家');
assert.equal(await p.inputValue('#money'),'9');assert.equal(await p.evaluate(()=>draft.c),1);
await p.tap('#note');await p.keyboard.press('Enter');await p.waitForSelector('.keyArea');
assert.deepEqual(errors,[]);console.log('Memo PASS')
}finally{await browser.close()}})()
