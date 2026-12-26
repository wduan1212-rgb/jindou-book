const {chromium}=require(process.env.HOME+'/.local/lib/node_modules/@skillbuilder/minitool-cli/node_modules/playwright-core');
const assert=require('node:assert');
(async()=>{const browser=await chromium.launch({channel:'chrome'});try{
const p=await browser.newPage({viewport:{width:390,height:844}});const errors=[];p.on('pageerror',e=>{errors.push(e);console.log(e.message)});p.setDefaultTimeout(3000);
const click=a=>p.locator('[data-act="'+a+'"]').first().click(),fill=(a,v)=>p.fill('#'+a,v),shot=name=>p.screenshot({path:name+'.png',animations:'disabled'}),data=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('moodbook-v1-own')));
await p.clock.setFixedTime(new Date(2026,11,26,12));
await p.goto('file://'+__dirname+'/web/index.html?demo=1');
await click('new:5');await fill('money','16');await click('mood:0');await fill('note','冰美');assert.equal(await p.evaluate(()=>draft.c),0);await p.waitForTimeout(420);await shot('suggestion');await click('applyNote:99');assert.equal(await p.inputValue('#note'),'冰美式');assert.equal(await p.evaluate(()=>draft.c),3);assert.equal(await p.evaluate(()=>draft.m),0);assert.equal(await p.inputValue('#money'),'16');await click('close');
await click('page:2');await click('compare');await shot('compare');assert((await p.innerText('.compareTable')).includes('-116.00'));await click('close');
await click('page:0');await click('search');await fill('search','18.00');assert.equal(await p.locator('#entries .line').count(),1);await click('scope');assert.equal(await p.locator('#entries .line').count(),2);await fill('search','冰美式');await click('filter:1');assert((await p.innerText('.results')).includes('36.00'));await shot('across');
await click('edit:49');await p.waitForTimeout(380);await shot('copy-entry');await click('again');assert.equal(await p.inputValue('#money'),'18');assert.equal(await p.inputValue('#note'),'冰美式');assert.equal(await p.evaluate(()=>draft.m),5);assert.equal(await p.evaluate(()=>draft.d),'2026-12-26');await click('close');assert.equal(await p.evaluate(()=>book.rows.length),14);
await click('edit:49');await click('again');await fill('money','20.50');await click('save');assert.equal(await p.evaluate(()=>book.rows.length),15);assert.equal(await p.evaluate(()=>book.rows.find(x=>x.id===49).v),1800);assert.equal(await p.evaluate(()=>book.rows[0].v),2050);
await p.goto('file://'+__dirname+'/web/index.html');assert.equal(await p.evaluate(()=>book.rows.length),0);
await p.clock.setFixedTime(new Date(2024,2,31,10));
assert(await p.evaluate(()=>{
 month='2024-03';book.rows=[{d:'2024-03-29',c:0,v:550},{d:'2024-03-31',c:0,v:900}];
 if(monthlyChange()!==null)return false;
 book.rows.push({d:'2024-02-29',c:0,v:250},{d:'2024-02-01',c:8,v:500});
 const c=monthlyChange();if(c.delta!==300||c.end!==29)return false;
 month='2025-01';book.rows=[{d:'2024-12-31',c:2,v:100},{d:'2025-01-01',c:2,v:800}];return monthlyChange().delta===700
}));
assert.deepEqual(errors,[]);console.log('Research PASS')
}finally{await browser.close()}})()
