import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
const root=process.env.SITE_ORIGIN||'http://127.0.0.1:4186/';
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
mkdirSync('artifacts/gallery',{recursive:true});
try{
for(const [width,height] of [[320,720],[390,844],[768,1024],[1440,900]]){
 const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(root+'#desain');await p.evaluate(()=>document.fonts.ready);
 const g=p.locator('#desain'),t=p.locator('#exhibition-track');await t.waitFor();await p.waitForFunction(()=>document.getElementById('exhibition-track').dataset.theatre==='ready');
 assert.equal(await p.locator('.design-entry').count(),7);
 const urls=['foreshore','halfmile','ninthmeridian','cullet','mode','pencilsketchloader','orbittimeline'].map(x=>'https://lazarus-'+x+'.vercel.app/');
 assert.deepEqual(await p.locator('.design-entry a').evaluateAll(es=>es.map(e=>e.href)),urls);
 for(const i of [0,1,6,3,0]){
 await p.locator('[data-exhibit-index="'+i+'"]').click();assert.equal(await p.locator('#exhibit-number').innerText(),String(i+1).padStart(2,'0')+' / 07');assert.equal(await p.locator('#exhibit-open').getAttribute('href'),urls[i]);
 assert.equal(await t.locator('[data-slot="0"]').count(),1);
 const geom=await t.evaluate(el=>{const a=el.getBoundingClientRect(),b=el.querySelector('[data-slot="0"]').getBoundingClientRect(),c=document.querySelector('.theatre-plaque').getBoundingClientRect();return{center:Math.abs((a.left+a.right-b.left-b.right)/2),scrollLeft:el.scrollLeft,trackWidth:a.width,slot:el.querySelector('[data-slot="0"]').getAttribute('data-direction'),bottom:b.bottom,plaqueTop:c.top,overflow:document.documentElement.scrollWidth>innerWidth+1,slots:[...el.children].map(e=>e.dataset.slot).sort()}});
 assert.equal(geom.scrollLeft,0);assert.ok(geom.center<3,'active centered '+JSON.stringify(geom));assert.ok(geom.bottom<=geom.plaqueTop+2,'portal and plaque do not collide');assert.equal(geom.overflow,false);assert.equal(new Set(geom.slots).size,7);
 }
 await p.locator('#exhibit-prev').click();assert.equal(await p.locator('#exhibit-number').innerText(),'07 / 07');await p.locator('#exhibit-next').click();assert.equal(await p.locator('#exhibit-number').innerText(),'01 / 07');await t.focus();await p.keyboard.press('ArrowRight');assert.equal(await p.locator('#exhibit-number').innerText(),'02 / 07');await p.keyboard.press('ArrowLeft');
 await p.locator('#open-design-lab').click();const f=p.frameLocator('#lab-frame-host iframe');await f.locator('h1').waitFor();assert.match(await f.locator('h1').innerText(),/Hal-hal kecil/);await p.locator('#lab-close').click();
 await g.screenshot({path:'artifacts/gallery/'+width+'.png'});assert.deepEqual(errors,[]);console.log('THEATRE PASS '+width);await p.close();
}
}finally{await browser.close()}
