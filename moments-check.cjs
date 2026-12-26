const {chromium}=require(process.env.HOME+'/.local/lib/node_modules/@skillbuilder/minitool-cli/node_modules/playwright-core');
const assert=require('node:assert');
(async()=>{const browser=await chromium.launch({channel:'chrome'});try{
const p=await browser.newPage({viewport:{width:390,height:844}});const errors=[];p.on('pageerror',e=>{errors.push(e);console.log(e.message)});p.setDefaultTimeout(3000);
const click=a=>p.locator('[data-act="'+a+'"]').first().click(),fill=(a,v)=>p.fill('#'+a,v),shot=name=>p.screenshot({path:name+'.png'}),data=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('moodbook-v1-own')));
await p.goto('file://'+__dirname+'/web/index.html?demo=1');
await click('page:3');await p.goto('file://'+__dirname+'/web/index.html');await click('page:3');await click('bank');await click('create');await fill('wish','小旅行');await fill('target','100');await click('createSave');
const moves=async()=>(await data()).jars[0].moves;
async function drag(accept){
 const a=await p.locator('.dragCoin').boundingBox(),b=await p.locator('.vault .pet').boundingBox();
 await p.mouse.move(a.x+a.width/2,a.y+a.height/2);await p.mouse.down();
 await p.mouse.move(b.x+(accept?b.width/2:-45),b.y+39,{steps:10});await p.mouse.up()
}
await click('quick:20');await p.waitForTimeout(320);await drag(false);assert.equal((await moves()).length,0);
await drag(true);assert.equal((await moves()).length,1);assert.equal((await moves())[0].v,2000);
await click('quick:50');await p.locator('[data-act="move"]').dblclick();assert.equal((await moves()).length,2);
await click('close');await click('page:0');await click('new:5');await click('mood:1');await fill('money','28.50');await fill('note','拿铁');if(await p.locator('.typingMemo').count())await click('memoDone');await click('cat:3');await click('mood:2');assert.equal(await p.inputValue('#note'),'拿铁');await click('save');assert.equal((await data()).rows.length,1);assert.equal((await data()).rows[0].v,2850);
await click('page:3');await click('bank');await p.locator('.deposit').click();await click('quick:20');
await p.evaluate(()=>{const el=document.querySelector('.dragCoin'),r=el.getBoundingClientRect();window.testXY=[r.x+24,r.y+24]});
const [x,y]=await p.evaluate(()=>window.testXY);await p.mouse.move(x,y);await p.mouse.down();await p.keyboard.press('Escape');await p.mouse.up();assert.equal((await moves()).length,2);
await p.emulateMedia({reducedMotion:'reduce'});await p.locator('.deposit').click();await click('quick:20');await drag(true);assert.equal((await moves()).length,3);
assert.deepEqual(errors,[]);console.log('Moments PASS')
}finally{await browser.close()}})()
