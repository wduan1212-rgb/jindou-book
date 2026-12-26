const {chromium}=require(process.env.HOME+'/.local/lib/node_modules/@skillbuilder/minitool-cli/node_modules/playwright-core');
const assert=require('node:assert');
(async()=>{const browser=await chromium.launch({channel:'chrome'});try{
const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});const errors=[];p.on('pageerror',e=>{errors.push(e);console.log(e.message)});p.setDefaultTimeout(3500);
const click=a=>p.locator('[data-act="'+a+'"]:visible').first().tap(),fill=(a,v)=>p.fill('#'+a,v),shot=name=>p.screenshot({path:name+'.png',animations:'disabled'}),data=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('moodbook-v1-demo')));
const dir=process.env.FRAMES;
await p.clock.install({time:new Date('2026-12-26T14:15:00+08:00')});
await p.clock.pauseAt(new Date('2026-12-26T14:15:02+08:00'));
await p.goto('file://'+__dirname+'/web/index.html?demo=1');
const actions={6:'hello',22:'slide:0',44:'slide:2',68:'cashFlow',89:'close',95:'slide:1',113:'new:5',129:'cat:1',139:'sub:4',149:'key:1',153:'key:2',157:'key:8',162:'key:+',166:'key:1',170:'key:6',180:'mood:1',197:'save'};
for(let k=0;k<222;k++){
 if(actions[k])await p.evaluate(a=>{const el=document.querySelector('[data-act="'+a+'"]');el.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));el.click()},actions[k]);
 await p.clock.runFor(50);
 await p.evaluate(()=>document.getAnimations().forEach(a=>{if(a.origin===undefined){a.pause();a.origin=performance.now()}a.currentTime=performance.now()-a.origin;if(a.currentTime>=a.effect.getComputedTiming().endTime){a.finish()}}));
 await p.screenshot({path:dir+'/'+k+'.png'})
}
assert.deepEqual(errors,[])
}finally{await browser.close()}})()
