const {chromium}=require(process.env.HOME+'/.local/lib/node_modules/@skillbuilder/minitool-cli/node_modules/playwright-core');
const assert=require('node:assert');
(async()=>{const browser=await chromium.launch({channel:'chrome'});try{
const p=await browser.newPage({viewport:{width:390,height:844}});const errors=[];p.on('pageerror',e=>{errors.push(e);console.log(e.message)});p.setDefaultTimeout(3000);
const click=a=>p.locator('[data-act="'+a+'"]').first().click(),fill=(a,v)=>p.fill('#'+a,v),shot=name=>p.screenshot({path:name+'.png'}),data=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('moodbook-v1-own')));
const dir=process.env.FRAMES;
await p.clock.install({time:new Date('2026-12-26T14:15:00+08:00')});await p.clock.pauseAt(new Date('2026-12-26T14:15:02+08:00'));
await p.goto('file://'+__dirname+'/web/index.html?demo=1');
const tap=a=>p.evaluate(k=>document.querySelector('[data-act="'+k+'"]').click(),a);
const enter=(k,v)=>p.evaluate(([k,v])=>{const el=document.getElementById(k);el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))},[k,v]);
const frame=async(k)=>{await p.clock.runFor(50);await p.evaluate(()=>document.getAnimations().forEach(a=>{if(a.origin===undefined){a.pause();a.origin=performance.now()}a.currentTime=performance.now()-a.origin}));await p.screenshot({path:dir+'/'+k+'.png'})};
await tap('page:3');await tap('bank');await tap('jar:1');await p.evaluate(()=>document.images.length);
for(let k=0;k<200;k++){
 if(k===10)await tap('quick:50');
 if(k===26){const b=await p.locator('.dragCoin').boundingBox();await p.mouse.move(b.x+27,b.y+27);await p.mouse.down()}
 if(k>26&&k<=54){const t=(k-26)/28,r=await p.locator('.vault').boundingBox();await p.mouse.move(r.x+313-136*t,r.y+142-108*t-27*Math.sin(t*Math.PI))}
 if(k===58)await p.mouse.up();
 if(k===100){await tap('close');await tap('page:0')}
 if(k===113)await tap('new:5');
 if(k===125)await tap('cat:3');
 if(k===132)await enter('money','1');
 if(k===135)await enter('money','18');
 if(k===138)await enter('money','18.5');
 if(k===144)await tap('mood:1');
 if(k===155)await enter('note','桂花拿铁');
 if(k===171)await tap('save');
 await frame(k)
}
assert.deepEqual(errors,[]);
}finally{await browser.close()}})()
