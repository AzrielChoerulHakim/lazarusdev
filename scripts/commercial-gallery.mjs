import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import sharp from 'sharp';
const root=process.env.SITE_ORIGIN||'http://127.0.0.1:4186/lazarusdev/';
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
mkdirSync('artifacts/commercial/gallery',{recursive:true});
const records=[];
try{
for(const [width,height] of [[320,568],[320,720],[390,844],[430,932],[640,900],[768,1024],[844,390],[1024,600],[1366,768],[1440,900],[2560,1080],[3440,1440]]){
 const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(root+'#desain');await p.evaluate(()=>document.fonts.ready);
 const g=p.locator('#desain'),t=p.locator('#exhibition-track');await t.waitFor();await p.waitForFunction(()=>document.getElementById('exhibition-track').dataset.theatre==='ready');
 assert.equal(await p.locator('.design-entry').count(),7);
 const urls=['foreshore','halfmile','ninthmeridian','cullet','mode','pencilsketchloader','orbittimeline'].map(x=>'https://lazarus-'+x+'.vercel.app/');
 assert.deepEqual(await p.locator('.design-entry a').evaluateAll(es=>es.map(e=>e.href)),urls);
 const fit=()=>g.evaluate(el=>{const hall=el.querySelector('.theatre-hall'),cs=getComputedStyle(el),hs=getComputedStyle(hall),r=el.getBoundingClientRect(),hr=hall.getBoundingClientRect(),head=hall.querySelector('.section-head').getBoundingClientRect(),track=hall.querySelector('#exhibition-track').getBoundingClientRect(),plaque=hall.querySelector('.theatre-plaque').getBoundingClientRect(),help=hall.querySelector('.gallery-help').getBoundingClientRect();return{width:r.width,height:r.height,hallHeight:hr.height,viewport:innerHeight,header:parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header'))||0,art:cs.backgroundImage,repeat:cs.backgroundRepeat,size:cs.backgroundSize,nested:hs.backgroundImage,deskFloor:getComputedStyle(document.querySelector('.desk-run'),'::before').content,within:head.top>=r.top-1&&track.top>=head.bottom-1&&plaque.top>=track.bottom-1&&help.bottom<=r.bottom+1};});
 const initial=await fit(),portrait=width<=950&&height>width,expected=portrait?'gallery-mobile.webp':'gallery-desktop.webp';assert.ok(initial.art.includes(expected)&&initial.art.match(/url\(/g)?.length===1&&initial.repeat==='no-repeat'&&initial.size==='cover'&&initial.nested==='none'&&(initial.deskFloor==='none'||initial.deskFloor==='normal')&&initial.within&&Math.abs(initial.width-width)<=1&&initial.height>=height-initial.header-1,'single environment '+JSON.stringify(initial));
 const limits={320:[.90,.94],390:[.90,.94],640:[.82,.90],768:[.82,.90],1024:[.65,.78],1440:[.55,.70],2560:[.55,.70]};
 let maxHeightDelta=0;for(const i of [0,1,2,3,4,5,6,0]){
 await p.locator('[data-exhibit-index="'+i+'"]').click();assert.equal(await p.locator('#exhibit-number').innerText(),String(i+1).padStart(2,'0')+' / 07');assert.equal(await p.locator('#exhibit-open').getAttribute('href'),urls[i]);
 assert.equal(await t.locator('[data-slot="0"]').count(),1);
 const poster=t.locator('[data-slot="0"] .catalogue-poster');
 await poster.evaluate(img=>img.decode(),undefined,{timeout:4000});
 const size=await poster.evaluate(img=>{const b=img.getBoundingClientRect();return {width:b.width/innerWidth,fit:getComputedStyle(img).objectFit,aspect:b.width/b.height,native:img.naturalWidth/img.naturalHeight}});
 if(limits[width])assert.ok(size.width>=limits[width][0]&&size.width<=limits[width][1],width+' poster width '+size.width);
 assert.ok(size.fit==='contain'&&Math.abs(size.aspect-size.native)<.02,'complete uncropped poster '+JSON.stringify(size));
 const geom=await t.evaluate(el=>{const a=el.getBoundingClientRect(),b=el.querySelector('[data-slot="0"]').getBoundingClientRect(),c=document.querySelector('.theatre-plaque').getBoundingClientRect();return{center:Math.abs((a.left+a.right-b.left-b.right)/2),scrollLeft:el.scrollLeft,trackWidth:a.width,slot:el.querySelector('[data-slot="0"]').getAttribute('data-direction'),bottom:b.bottom,plaqueTop:c.top,overflow:document.documentElement.scrollWidth>innerWidth+1,slots:[...el.children].map(e=>e.dataset.slot).sort()}});
 assert.equal(geom.scrollLeft,0);assert.ok(geom.center<3,'active centered '+JSON.stringify(geom));assert.ok(geom.bottom<=geom.plaqueTop+2,'portal and plaque do not collide');assert.equal(geom.overflow,false);assert.equal(new Set(geom.slots).size,7);const current=await fit();maxHeightDelta=Math.max(maxHeightDelta,Math.abs(current.height-initial.height));assert.ok(current.within,'content stays in room');
 }
 assert.ok(maxHeightDelta<=2,'gallery height moves between designs '+width+' '+height+' '+maxHeightDelta);records.push({width,height,...initial,maxHeightDelta});console.log('GALLERY_FIT '+JSON.stringify({width,height,...initial,maxHeightDelta}));
 await p.locator('#exhibit-prev').click();assert.equal(await p.locator('#exhibit-number').innerText(),'07 / 07');await p.locator('#exhibit-next').click();assert.equal(await p.locator('#exhibit-number').innerText(),'01 / 07');await t.focus();await p.keyboard.press('ArrowRight');assert.equal(await p.locator('#exhibit-number').innerText(),'02 / 07');await p.keyboard.press('ArrowLeft');
 await p.locator('#open-design-lab').click();const f=p.frameLocator('#lab-frame-host iframe');await f.locator('h1').waitFor();assert.match(await f.locator('h1').innerText(),/Hal-hal kecil/);await p.locator('#lab-close').click();
 assert.ok(await p.locator('#open-design-lab').evaluate(e=>e===document.activeElement),'lab restores focus');
 await t.evaluate(e=>e.focus({preventScroll:true}));const scrollY=await p.evaluate(()=>window.scrollY);await t.press('ArrowLeft');assert.equal(await p.locator('#exhibit-number').innerText(),'07 / 07');
 await t.press('ArrowRight');assert.equal(await p.locator('#exhibit-number').innerText(),'01 / 07');assert.equal(await p.evaluate(()=>window.scrollY),scrollY);

 const path='artifacts/commercial/gallery/'+width+'x'+height+'.png';await g.screenshot({path,scale:'css'});if([320,390,844,1440,2560].includes(width)){const jpg=await sharp(path).resize({width:width<600?390:900,height:1000,fit:'inside',withoutEnlargement:true}).jpeg({quality:75}).toBuffer();const encoded=jpg.toString('base64');for(let i=0;i<encoded.length;i+=2800)console.log('GALLERY_RENDER '+width+'x'+height+' '+encoded.slice(i,i+2800));}assert.deepEqual(errors,[]);console.log('THEATRE PASS '+width);await p.close();
}
}finally{writeFileSync('artifacts/commercial/gallery/fitting.json',JSON.stringify(records,null,2));await browser.close()}
