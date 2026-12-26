const {chromium}=require(process.env.HOME+'/.local/lib/node_modules/@skillbuilder/minitool-cli/node_modules/playwright-core');
const assert=require('node:assert');
(async()=>{const browser=await chromium.launch({channel:'chrome'});try{
const p=await browser.newPage({viewport:{width:390,height:844}});const errors=[];p.on('pageerror',e=>{errors.push(e);console.log(e.message)});p.setDefaultTimeout(3000);
const click=a=>p.locator('[data-act="'+a+'"]').first().click(),fill=(a,v)=>p.fill('#'+a,v),shot=name=>p.screenshot({path:name+'.png'}),data=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('moodbook-v1-own')));
const shotRoom=async n=>p.locator('.studio').screenshot({path:n+'.png'});
await p.goto('file://'+__dirname+'/web/index.html?demo=1');
await click('page:3');await click('room');await click('scenes');await click('scene-day:2');await click('scene-weather:3');await click('close');await click('try');
await click('rest');await p.waitForTimeout(540);await shotRoom('nap');await click('rest');await click('fish');
let r=await p.locator('.studio').boundingBox();const point=(x,y)=>p.mouse.move(r.x+r.width*x,r.y+r.height*y);
await point(.75,.55);await p.mouse.down();await point(.32,.58);await p.waitForTimeout(370);await shotRoom('chase');await p.mouse.up();
assert.equal(await p.locator('.scenery').getAttribute('data-mode'),'play');await click('feed');await p.waitForTimeout(850);await shotRoom('meal');
await point(.5,.56);await p.mouse.down();await point(.6,.51);await p.waitForTimeout(380);await shotRoom('pet');await p.mouse.up();
await click('try');await click('preview:3');await shotRoom('furniture');
await click('page:3');await click('typePick');await shot('types');await click('chooseType:10');await click('saveType');await click('page:0');await click('page:2');await click('poster');await click('shareType');await p.waitForSelector('#download[href]');await p.locator('canvas').screenshot({path:'typecard.png'});await click('close');
await click('page:3');await p.goto('file://'+__dirname+'/web/index.html');await click('new:5');await click('mood:0');await fill('money','11');await fill('note','甜筒');if(await p.locator('.typingMemo').count())await click('memoDone');await click('save');await click('new:5');await click('mood:3');await fill('money','15');await fill('note','甜筒');if(await p.locator('.typingMemo').count())await click('memoDone');await click('save');await click('page:2');await p.click('summary');assert((await p.innerText('.habits')).includes('26.00'));
assert(await p.evaluate(()=>{const b={home:{off:[false,false,false]},rows:[],jars:[{moves:[]}]};for(let i=0;i<7;i++){b.rows.push({d:i,m:1});b.jars[0].moves.push({d:i,v:1})}syncGarden(b);b.rows=[];return syncGarden(b).home.unlocks===15}));
await click('page:0');await click('page:3');await click('room');await click('scenes');await click('scene-season:1');await click('scene-weather:2');await click('close');await p.reload();await click('page:3');await click('room');assert(await p.locator('.season1 .rain').count());
assert.deepEqual(errors,[]);console.log('Living PASS')
}finally{await browser.close()}})()
