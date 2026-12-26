const {chromium}=require(process.env.HOME+'/.local/lib/node_modules/@skillbuilder/minitool-cli/node_modules/playwright-core');
const assert=require('node:assert');
(async()=>{const browser=await chromium.launch({channel:'chrome'});try{
const p=await browser.newPage({viewport:{width:390,height:844}});const errors=[];p.on('pageerror',e=>{errors.push(e);console.log(e.message)});p.setDefaultTimeout(3000);
const click=a=>p.locator('[data-act="'+a+'"]').first().click(),fill=(a,v)=>p.fill('#'+a,v),shot=name=>p.screenshot({path:name+'.png',animations:'disabled'}),data=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('moodbook-v1-own')));
await p.goto('file://'+__dirname+'/web/index.html?demo=1');
await shot('ledger');assert.equal(await p.locator('nav button').count(),3);
assert.equal(await p.locator('[data-act="bank"],[data-act="room"],.hero,.faces').count(),0);
await click('page:3');await shot('mine');await click('avatar');await click('pick:10');await fill('nickname','小栗子');await shot('avatars');await click('identity');await p.reload();await click('page:3');assert((await p.innerText('.person')).includes('小栗子'));assert.equal(await p.evaluate(()=>book.home.avatar),10);assert.equal(await p.evaluate(()=>book.home.type),'');
await p.goto('file://'+__dirname+'/web/index.html');await click('page:3');assert.equal(await p.evaluate(()=>book.home.avatar),undefined);await p.goto('file://'+__dirname+'/web/index.html?demo=1');
await click('search');await fill('search','冰美式');await click('filter:1');assert.equal(await p.locator('#entries .line').count(),1);await click('endSearch');await click('page:2');await p.waitForFunction(()=>!document.querySelector('#toast').textContent);await shot('stats');await click('category:5');assert((await p.innerText('.sheet')).includes('房租'));await click('close');await click('day:'+new Date().getDate());assert((await p.innerText('.sheet')).includes('冰美式'));await click('close');await click('kindView:0');await shot('mood-chart');await click('kindView:1');assert((await p.innerText('.distribution')).includes('居家'));
for(const width of [320,375,430,1280]){await p.setViewportSize({width,height:700});for(const a of ['page:0','page:2','page:3','avatar']){await click(a);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),a)}await click('close')}
await p.setViewportSize({width:390,height:844});await p.goto('file://'+__dirname+'/web/index.html');assert.equal(await p.locator('#entries .line').count(),0);await shot('welcome');await click('page:3');assert.equal(await p.locator('[data-act="switch"]').count(),0);assert.deepEqual(errors,[]);console.log('Layout PASS')
}finally{await browser.close()}})()
