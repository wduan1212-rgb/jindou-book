const {chromium}=require(process.env.HOME+'/.local/lib/node_modules/@skillbuilder/minitool-cli/node_modules/playwright-core');
const assert=require('node:assert');
(async()=>{const browser=await chromium.launch({channel:'chrome'});try{
const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});const errors=[];p.on('pageerror',e=>{errors.push(e);console.log(e.message)});p.setDefaultTimeout(3500);
const cdp=await p.context().newCDPSession(p);
const click=a=>p.locator('[data-act="'+a+'"]:visible').first().tap(),fill=(a,v)=>p.fill('#'+a,v),shot=name=>p.screenshot({path:name+'.png',animations:'disabled'}),data=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('moodbook-v1-demo')));
async function swipe(sel,dx,dy=0){
 const b=await p.locator(sel).first().boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;
 const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
 await touch('touchStart',x,y);for(let i=1;i<=8;i++)await touch('touchMove',x+i*dx/8,y+i*dy/8);
 await touch('touchEnd');await p.waitForTimeout(100);
 await p.waitForFunction(sel=>{
  const el=document.querySelector(sel)?.closest('.billRow,.deck');
  const lane=el?.querySelector('.panels')||el;
  return !lane||lane.scrollLeft===0||lane.scrollLeft===lane.scrollWidth-lane.clientWidth||(!lane.classList.contains('billRow')&&lane.scrollLeft%lane.clientWidth===0)
 },sel);await p.waitForTimeout(60)
}
await p.goto('file://'+__dirname+'/web/index.html?demo=1');
await p.waitForTimeout(400);
const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:['touchEnd','touchCancel'].includes(type)?[]:[{x,y}]});
const row=await p.locator('#entries .line').first().boundingBox();
const y=row.y+25;
await touch('touchStart',250,y);await touch('touchMove',180,y);await touch('touchCancel');await p.waitForTimeout(240);assert.equal(await p.locator('.toolsOpen').count(),0);
await touch('touchStart',250,y);await touch('touchMove',135,y);await touch('touchMove',230,y);await touch('touchEnd');await p.waitForTimeout(240);assert.equal(await p.locator('.toolsOpen').count(),0);
await swipe('#entries .line',-120);
await swipe('.toolsOpen .rowTools',100);assert.equal(await p.locator('.toolsOpen').count(),0);
const deck=await p.locator('.deck').boundingBox();
await touch('touchStart',240,deck.y+70);await touch('touchMove',146,deck.y+70);await touch('touchEnd');
await p.waitForTimeout(60);await touch('touchStart',145,deck.y+70);await touch('touchMove',248,deck.y+70);await touch('touchEnd');await p.waitForTimeout(320);assert.equal(await p.evaluate(()=>cardIndex),1);
assert.equal(await p.locator('.sheet').count(),0);assert.equal(await data(),null);
assert.deepEqual(errors,[]);console.log('Reversal PASS')
}finally{await browser.close()}})()
