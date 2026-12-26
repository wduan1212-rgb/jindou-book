const {chromium}=require(process.env.HOME+'/.local/lib/node_modules/@skillbuilder/minitool-cli/node_modules/playwright-core');
const assert=require('node:assert');
(async()=>{const browser=await chromium.launch({channel:'chrome'});try{
const p=await browser.newPage({viewport:{width:390,height:844}});const errors=[];p.on('pageerror',e=>{errors.push(e);console.log(e.message)});p.setDefaultTimeout(3000);
const click=a=>p.locator('[data-act="'+a+'"]').first().click(),fill=(a,v)=>p.fill('#'+a,v),shot=name=>p.screenshot({path:name+'.png',animations:'disabled'}),data=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('moodbook-v1-own')));
await p.goto('file://'+__dirname+'/web/index.html?demo=1');
await click('page:3');await click('bank');await shot('jars');await click('group:1');assert.equal(await p.locator('.jarCard').count(),1);await click('group:-1');await click('jar:1');await click('quick:50');await shot('jar');await click('move');
if(process.env.FRAMES){
const stage=await p.locator('.stage').boundingBox();
for(let k=0;k<47;k++){
await p.evaluate(t=>document.getAnimations().forEach(a=>{a.pause();a.currentTime=t}),k*50);
await p.screenshot({clip:stage,path:process.env.FRAMES+'/'+k+'.png'})
}
}
await click('close');await click('page:0');await click('page:2');await click('poster');await p.waitForSelector('#download[href]');const saving=p.waitForEvent('download');await p.click('#download');await (await saving).saveAs('monthly.png');await click('close');
await click('page:3');await p.goto('file://'+__dirname+'/web/index.html');await click('page:3');await click('bank');await click('create');await fill('wish','去海边');await fill('target','10');await click('kind:2');await click('createSave');await click('quick:10');await click('move');assert((await p.innerText('.stage')).includes('达成'));await click('move');assert.equal((await data()).jars[0].moves.length,1);
await click('take');await click('quick:50');await click('move');assert.equal((await data()).jars[0].moves.length,1);await fill('fund','3.33');await click('move');await click('history');assert((await p.innerText('.sheet')).includes('3.33'));await click('close');await p.reload();assert.equal((await data()).rows.length,0);await click('page:3');assert((await p.innerText('.myVault')).includes('6.67'));
await click('new:5');await click('mood:0');await fill('money','20');await click('save');assert.equal((await data()).jars[0].moves.length,2);
await click('page:3');await click('backup');const backup=await p.inputValue('textarea');await click('close');await click('restore');await p.fill('textarea',backup);await click('verify');await click('replace');assert.equal((await data()).jars[0].g,2);
await click('page:3');await click('bank');await p.emulateMedia({reducedMotion:'reduce'});await p.locator('.deposit').click();await click('quick:20');await click('move');assert.deepEqual(await p.evaluate(()=>document.getAnimations().map(a=>[a.animationName,a.transitionProperty,a.effect.target.outerHTML.slice(0,80)])),[]);
for(const width of [320,375,430,1280]){await p.setViewportSize({width,height:650});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.querySelector('.sheet').scrollWidth<=innerWidth))}
assert.deepEqual(errors,[]);console.log('Savings PASS')
}finally{await browser.close()}})()
