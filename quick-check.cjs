const {chromium}=require(process.env.HOME+'/.local/lib/node_modules/@skillbuilder/minitool-cli/node_modules/playwright-core');
const assert=require('node:assert');
(async()=>{const browser=await chromium.launch({channel:'chrome'});try{
const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});const errors=[];p.on('pageerror',e=>{errors.push(e);console.log(e.message)});p.setDefaultTimeout(3500);
const click=a=>p.locator('[data-act="'+a+'"]:visible').first().tap(),fill=(a,v)=>p.fill('#'+a,v),shot=name=>p.screenshot({path:name+'.png',animations:'disabled'}),data=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('moodbook-v1-demo')));
await p.goto('file://'+__dirname+'/web/index.html?demo=1');
assert.equal(await p.locator('.recordNow').innerText(),'');
await click('hello');assert.equal(await p.locator('.brandCat img').getAttribute('src'),'./wink.svg');
await click('trend');assert.equal(await p.locator('.trendRow').count(),7);await click('trendDay:6');await click('close');
await click('slide:0');await p.waitForTimeout(400);await shot('budget-slide');await click('cardBudget');await click('close');
await click('slide:2');await p.waitForTimeout(400);await shot('cash-slide');await click('cashFlow');await click('cashRows:1');await click('close');
await click('slide:1');await click('new:5');await click('cat:1');await click('sub:4');for(const k of '128+16')await click('key:'+k);assert((await p.innerText('#answer')).includes('144.00'));await shot('fast-entry');
await click('save');assert.equal((await data()).rows[0].v,14400);assert.equal((await data()).rows[0].sub,'火车');
await click('new:5');await click('type:1');await click('sub:0');await click('key:6');await click('key:退格');assert.equal(await p.inputValue('#money'),'');await click('key:5');await click('key:÷');await click('key:0');await click('save');assert(await p.locator('.keypad').count());await click('key:清空');await click('key:8');await click('save');assert.equal((await data()).rows[0].c,8);
for(const [width,height] of [[320,568],[375,667],[390,844],[430,932]]){
 await p.setViewportSize({width,height});await click('new:5');await p.waitForTimeout(340);const s=await p.locator('.padSave').boundingBox();assert(s.y+s.height<=height+1);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.querySelector('.sheet').scrollWidth<=innerWidth));if(width===320)await shot('tiny-pad');await click('close')
}
assert.deepEqual(errors,[]);console.log('Quick PASS')
}finally{await browser.close()}})()
