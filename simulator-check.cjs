const {chromium}=require(process.env.HOME+'/.local/lib/node_modules/@skillbuilder/minitool-cli/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({channel:'chrome'});try{
const p=await b.newPage({viewport:{width:1150,height:900}});p.on('pageerror',e=>console.log(e.message.slice(0,120)));
p.setDefaultTimeout(4200);await p.goto(process.argv[2],{timeout:25000});await p.waitForTimeout(3500);
const f=p.frames().find(x=>x.url().includes('/app/'));
if(!f)throw Error('no simulator');
const click=a=>f.locator('[data-act="'+a+'"]').first().evaluate(el=>el.click(),undefined,{timeout:4000}),shot=name=>p.screenshot({path:'release/'+(process.argv[3]||'preview-01')+'/sim-'+name+'.png',clip:{x:404,y:124,width:343,height:699}});
await f.waitForSelector('.recordNow',{timeout:7000});
await p.mouse.click(574,763);await shot('opened');console.log((await f.locator('body').innerText()).slice(0,240),await f.locator('.recordNow').boundingBox());p.setDefaultTimeout(3200);await f.fill('#money','12+8');await f.fill('#note','体验 · 买花');if(await f.locator('.typingMemo').count())await click('memoDone');await click('cat:2');await click('mood:1');await shot('entry');await click('save');await f.waitForSelector('#entries .line',{timeout:4000});await click('page:2');await shot('stats');await click('poster');await f.waitForSelector('#download:enabled',{timeout:5000});console.log('canvas length',await f.locator('canvas').evaluate(c=>c.toDataURL().length));await click('close');await click('page:3');await shot('mine');await click('room');await click('fish');await shot('room');await click('page:0');await click('month');await shot('calendar');await click('calCancel');console.log('Simulator PASS')
}finally{await b.close()}})()
