const {chromium}=require(process.env.HOME+'/.local/lib/node_modules/@skillbuilder/minitool-cli/node_modules/playwright-core');
const assert=require('node:assert');
(async()=>{const browser=await chromium.launch({channel:'chrome'});try{
const p=await browser.newPage({viewport:{width:390,height:844}});const errors=[];p.on('pageerror',e=>{errors.push(e);console.log(e.message)});p.setDefaultTimeout(3000);
const click=a=>p.locator('[data-act="'+a+'"]').first().click(),fill=(a,v)=>p.fill('#'+a,v),shot=name=>p.screenshot({path:name+'.png'}),data=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('moodbook-v1-own')));
const dir=process.env.FRAMES;
await p.goto('file://'+__dirname+'/web/index.html?demo=1');
await click('page:3');await click('room');await click('scenes');await click('scene-day:1');await click('scene-season:1');await click('close');await click('try');
const rect=await p.locator('.studio').boundingBox();
const point=(x,y)=>p.mouse.move(rect.x+rect.width*x,rect.y+rect.height*y);
await p.clock.install({time:new Date('2026-12-26T14:15:00+08:00')});
await p.clock.pauseAt(new Date('2026-12-26T14:15:02+08:00'));
await p.reload();await p.evaluate(()=>{page=5;trying=true;render()});
const trigger=a=>p.evaluate(a=>document.querySelector('[data-act="'+a+'"]').click(),a);
for(let k=0;k<270;k++){
 if(k===34)await trigger('stroke');
 if(k===75){await trigger('fish');await point(.81,.4);await p.mouse.down()}
 if(k>=75&&k<151)await point(.5+.285*Math.cos((k-75)*.123),.46+.15*Math.sin((k-75)*.19));
 if(k===151){await p.mouse.up();await trigger('feed')}
 if(k===207){await p.evaluate(()=>{book.home.day=2;book.home.weather=3;render()});await p.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())))}
 if(k===225)await trigger('rest');
 await p.clock.runFor(50);
 await p.evaluate(()=>document.getAnimations().forEach(a=>{a.pause();if(a.origin===undefined)a.origin=performance.now();a.currentTime=performance.now()-a.origin}),null).catch(()=>{});
 await p.screenshot({path:dir+'/'+k+'.png',clip:{x:rect.x,y:rect.y,width:354,height:272}})
}
assert.deepEqual(errors,[]);
}finally{await browser.close()}})()
