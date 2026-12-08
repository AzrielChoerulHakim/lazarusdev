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
 const g=p.locator('#desain');await g.scrollIntoViewIfNeeded();
 const geom=await g.evaluate(el=>{const b=el.getBoundingClientRect(),a=getComputedStyle(el,'::before'),c=el.querySelector('.gallery-plaque').getBoundingClientRect(),t=el.querySelector('.design-collection').getBoundingClientRect();return{width:b.width,artWidth:parseFloat(a.width),artHeight:parseFloat(a.height),mask:a.maskImage,background:a.backgroundImage,copy:[c.left,c.top,c.right,c.bottom],track:[t.left,t.top,t.right,t.bottom],overflow:document.documentElement.scrollWidth>innerWidth+1}});
 assert.equal(geom.overflow,false);assert.ok(Math.abs(geom.artWidth-width)<2);assert.ok(Math.abs(geom.artWidth/geom.artHeight-(width<=640?9/16:16/9))<.02);assert.ok(geom.background.includes(width<=640?'gallery-mobile.webp':'gallery-desktop.webp'));if(width<=640)assert.notEqual(geom.mask,'none');assert.ok(geom.copy[2]<=geom.track[0]+1||geom.copy[3]<=geom.track[1]+1,'copy and exhibit do not overlap');
 assert.equal(await p.locator('.design-entry').count(),7);assert.match(await p.locator('.design-entry').first().innerText(),/Storybook Kartun/);await p.locator('.design-entry').first().locator('img').evaluate(img=>img.decode());assert.equal(await p.locator('.design-entry').first().locator('img').evaluate(img=>img.complete&&img.naturalWidth>0),true);
 for(const i of [0,1,6,3,0]){await p.locator('[data-exhibit-index="'+i+'"]').click();await p.waitForFunction(i=>document.querySelector('[data-exhibit-index="'+i+'"]').getAttribute('aria-pressed')==='true',i);assert.equal(await p.locator('#exhibit-number').innerText(),String(i+1).padStart(2,'0')+' / 07');}
 await p.locator('#open-design-lab').click();const f=p.frameLocator('#lab-frame-host iframe');await f.locator('h1').waitFor();assert.match(await f.locator('h1').innerText(),/Hal-hal kecil/);await p.locator('#lab-close').click();
 await g.screenshot({path:'artifacts/gallery/'+width+'.png'});assert.deepEqual(errors,[]);console.log('GALLERY PASS '+width+' '+JSON.stringify(geom));await p.close();
}
}finally{await browser.close()}
