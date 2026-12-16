import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import sharp from 'sharp';
const root=process.env.SITE_ORIGIN||'http://127.0.0.1:4186/lazarusdev/';
const out='artifacts/choreography';mkdirSync(out,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox']});
const sizes=[[320,720],[390,844],[640,360],[768,1024],[1024,768],[1440,900],[844,390]];
const records=[];
const rgb=s=>s.match(/[\d.]+/g).slice(0,3).map(Number);
const lum=a=>a.map(x=>x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((s,x,i)=>s+x*[.2126,.7152,.0722][i],0);
const contrast=(a,b)=>(Math.max(lum(rgb(a)),lum(rgb(b)))+.05)/(Math.min(lum(rgb(a)),lum(rgb(b)))+.05);
try {
 for(const [width,height] of sizes){
  const page=await browser.newPage({viewport:{width,height},hasTouch:width<500,isMobile:width<500,reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(root);await page.evaluate(()=>document.fonts.ready);
  const snap=async label=>{
   const filename=out+'/'+width+'-'+label+'.png';await page.screenshot({path:filename,animations:'disabled'});
   if([320,390,1440].includes(width)&&['hero','desain','polish-mid'].includes(label)){
    const buf=await sharp(filename).resize({width:width===1440?900:width}).jpeg({quality:65}).toBuffer();
    const data=buf.toString('base64');for(let i=0;i<data.length;i+=10000)console.log('CHOREO_SHOT '+width+'-'+label+' '+i+' '+data.slice(i,i+10000));
   }
  };
  const overflow=()=>page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
  assert.ok(await overflow()<=1);
  const colors=await page.evaluate(()=>{
   const s=q=>getComputedStyle(document.querySelector(q));
   return {cta:s('.lead .buy').color,ctaBg:s('.lead .buy').backgroundColor,price:s('.starting b').color,body:s('body').backgroundColor,headline:s('.stage h1 em').color};
  });
  assert.ok(contrast(colors.cta,colors.ctaBg)>=4.5,'primary CTA contrast');assert.ok(contrast(colors.price,colors.body)>=4.5,'opening price contrast');assert.ok(contrast(colors.headline,colors.body)>=4.5,'brand headline contrast');
  assert.equal(colors.price,'rgb(242, 239, 241)','opening price remains neutral, reserving fuchsia for action');
  await snap('hero');
  for(const id of ['desain','harga','cara','closing']){
   await page.locator('#'+id).evaluate(el=>el.scrollIntoView({behavior:'instant'}));assert.ok(await overflow()<=1);await snap(id);
  }
  const tiles=page.locator('.design-entry');assert.equal(await tiles.count(),7);
  // Decode is explicit: hidden/lazy images otherwise wait for an intersection that never occurs.
  await tiles.locator('img').evaluateAll(images=>images.forEach(e=>e.loading='eager'));
  for(let i=0;i<7;i++){
   const tile=tiles.nth(i),link=tile.locator('.design-preview'),poster=tile.locator('img');
   assert.ok(await poster.evaluate(async e=>{await Promise.race([e.decode(),new Promise((_,reject)=>setTimeout(()=>reject(new Error('poster decode timed out')),10000))]);return e.naturalWidth/e.naturalHeight>1.5}));
   await link.focus();
   if(await page.locator('#enlargement').isVisible()){
    await page.waitForFunction(src=>document.querySelector('#enlargement img').src===src,await poster.evaluate(e=>e.src));
    assert.equal(await page.locator('#enlargement').getAttribute('href'),await link.evaluate(e=>e.href));
    assert.equal(await page.locator('.design-entry.chosen').count(),1);
   }
  }
  if(width<=390){
   const mounted=tiles.filter({has:page.locator('img[src*="foreshore"]')}).locator('.design-frame');
   const full=tiles.filter({has:page.locator('img[src*="halfmile"]')}).locator('.design-frame');
   const m=await mounted.boundingBox(),f=await full.boundingBox();
   assert.ok(m.width<f.width&&m.width>=f.width*.9,'curated inset remains legible');
   assert.ok(Math.abs(m.width/m.height-1.6)<.03&&Math.abs(f.width/f.height-1.6)<.03,'poster aspect preserved');
   assert.ok(await tiles.locator('.actions > *').evaluateAll(es=>es.every(e=>e.getBoundingClientRect().height>=44)),'44px gallery actions');
   assert.equal(await full.evaluate(e=>getComputedStyle(e).animationName),'none','reduced motion static');
   await page.emulateMedia({reducedMotion:'no-preference'});
   await page.evaluate(()=>document.activeElement.blur());
   await tiles.nth(3).scrollIntoViewIfNeeded();
   const plate=tiles.nth(3).locator('.design-frame');
   await plate.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
   await page.waitForTimeout(80);
   const style=await plate.evaluate(e=>({supported:CSS.supports('animation-timeline:view()'),name:getComputedStyle(e).animationName,scale:getComputedStyle(e).scale}));
   if(style.supported){assert.equal(style.name,'mobile-plate-emphasis');assert.ok(Number(style.scale)>=.984&&Number(style.scale)<=1.001)}
   await snap('polish-mid');
   await tiles.nth(3).locator('.design-preview').tap();
   await page.locator('#design-lab[open]').waitFor();
   await page.locator('#lab-close').tap();
   await page.locator('#design-lab:not([open])').waitFor({state:'attached'});
   await page.emulateMedia({reducedMotion:'reduce'});
   await page.evaluate(()=>scrollTo(0,0));
   for(const [id,css] of [['text200','html{font-size:200%}'],['spacing','*{letter-spacing:.12em!important;word-spacing:.16em!important;line-height:1.5!important}'],['fontfallback','*{font-family:Arial,sans-serif!important}']]){
    const style=await page.addStyleTag({content:css});assert.ok(await overflow()<=1,id);assert.ok(await page.locator('.lead .buy').isVisible());await snap(id);await style.evaluate(el=>el.remove());
   }
  }
  assert.deepEqual(errors,[]);records.push({width,height,colors,contrast:{cta:contrast(colors.cta,colors.ctaBg),price:contrast(colors.price,colors.body),headline:contrast(colors.headline,colors.body)},overflow:await overflow()});console.log('CHOREO_PASS '+JSON.stringify(records.at(-1)));await page.close();
 }
 const staticPage=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,javaScriptEnabled:false,reducedMotion:'reduce'});
 await staticPage.goto(root);
 assert.equal(await staticPage.locator('.design-entry .design-preview').count(),7);
 assert.ok(await staticPage.locator('.design-entry .design-preview').first().isVisible());
 await staticPage.close();
 const css=readFileSync('studio.css'),js=readFileSync('assets/studio/scroll-director.js'),show=readFileSync('assets/studio/showroom.js');
 console.log('CHOREO_GZIP '+JSON.stringify({css:gzipSync(css).length,scroll:gzipSync(js).length,showroom:gzipSync(show).length}));
}finally{writeFileSync(out+'/results.json',JSON.stringify(records,null,2));await browser.close();}
