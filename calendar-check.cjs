const {chromium}=require(process.env.HOME+'/.local/lib/node_modules/@skillbuilder/minitool-cli/node_modules/playwright-core');
const assert=require('node:assert');
(async()=>{const browser=await chromium.launch({channel:'chrome'});try{
const p=await browser.newPage({viewport:{width:390,height:844}});const errors=[];p.on('pageerror',e=>{errors.push(e);console.log(e.message)});p.setDefaultTimeout(3000);
const click=a=>p.locator('[data-act="'+a+'"]').first().click(),fill=(a,v)=>p.fill('#'+a,v),shot=name=>p.screenshot({path:name+'.png',animations:'disabled'}),data=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('moodbook-v1-own')));
await p.clock.setFixedTime(new Date(2026,11,26,12));
await p.goto('file://'+__dirname+'/web/index.html?demo=1');
await click('month');await shot('calendar');assert(await p.locator('[data-act="calDay:27"]').isDisabled());assert((await p.innerText('.calTotals')).includes('55.10'));
await click('calDay:21');assert((await p.innerText('.calTotals')).includes('6,800.00'));
await click('calZoom');await click('calStep:-1');await click('calStep:-1');await click('calMonth:2');assert.equal(await p.locator('.monthGrid button').count(),29);
await click('calDay:29');await click('calAdd');await fill('money','12.60');await fill('note','热咖啡');if(await p.locator('.typingMemo').count())await click('memoDone');await click('cat:3');await click('mood:0');await click('chooseDate');await click('calStep:1');await p.keyboard.press('Escape');assert.equal(await p.inputValue('#note'),'热咖啡');assert.equal(await p.inputValue('#money'),'12.60');assert((await p.innerText('.dateChoice')).includes('2月29日'));
await click('save');assert((await p.innerText('#entries')).includes('热咖啡'));await click('month');await click('calToday');await click('calAll');await click('new:5');await click('cat:3');await click('mood:1');await fill('money','18.5');await fill('note','桂花拿铁');if(await p.locator('.typingMemo').count())await click('memoDone');
for(const id of ['money','note']){await p.focus('#'+id);assert.equal(await p.$eval('#'+id,e=>getComputedStyle(e).outlineStyle),'none');await shot('focus-'+id)}
await click('chooseDate');await click('calDay:24');assert.equal(await p.inputValue('#money'),'18.5');await click('save');await click('hide');await click('month');await click('calDay:24');assert(!(await p.innerText('.calBox')).includes('18.50'));
for(const width of [320,375,430]){await p.setViewportSize({width,height:650});assert(await p.evaluate(()=>document.querySelector('.sheet').scrollWidth<=innerWidth))}
assert.deepEqual(errors,[]);console.log('Calendar PASS')
}finally{await browser.close()}})()
