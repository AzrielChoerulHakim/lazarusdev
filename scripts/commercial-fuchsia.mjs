import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {mkdirSync,writeFileSync} from 'node:fs';
const root=process.env.SITE_ORIGIN||'http://127.0.0.1:4186/lazarusdev/';
const out='artifacts/fuchsia';mkdirSync(out,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox']});
const slugs=['foreshore','halfmile','ninth-meridian','cullet','mode','pencil-sketch','orbit-timeline'];
const results=[], failures=[];
try{
 for(const [width,height] of [[320,720],[390,844],[844,390],[1440,900]]){
  const page=await browser.newPage({viewport:{width,height},hasTouch:width<500,isMobile:width<500,reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(root+'layanan.html#pesan');await page.evaluate(()=>document.fonts.ready);
  const evidence=await page.evaluate(()=>{
   const stage=document.querySelector('#configuration-stage'),p=stage.querySelector('.config-placeholder p'),box=stage.getBoundingClientRect(),r=p.getBoundingClientRect();
   return {brand:[...document.querySelectorAll('.brand-symbol')].map(el=>getComputedStyle(el).backgroundColor),label:getComputedStyle(document.querySelector('.continuity-label'),'::before').backgroundColor,
   labelImage:getComputedStyle(document.querySelector('.continuity-label'),'::before').backgroundImage,
   textFits:r.top>=box.top-1&&r.bottom<=box.bottom+1,overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,box:[box.top,box.bottom],text:[r.top,r.bottom]};
  });
  results.push({width,height,...evidence});console.log('FUCHSIA '+JSON.stringify(results.at(-1)));
  await page.locator('#configuration-visual').scrollIntoViewIfNeeded();await page.screenshot({path:out+'/'+width+'-placeholder.png'});
  if(!evidence.brand.every(x=>x==='rgb(216, 73, 145)'))failures.push(width+': stale symbol color');
  if(evidence.label!=='rgb(216, 73, 145)'||evidence.labelImage!=='none')failures.push(width+': stale configuration label');
  if(!evidence.textFits)failures.push(width+': clipped placeholder text');
  if(evidence.overflow>1)failures.push(width+': page overflow');
  for(const slug of slugs){
   await page.selectOption('#order-design',slug);
   const preview=page.locator('#configuration-stage img');await preview.waitFor();
   assert.ok(await preview.evaluate(async img=>{await img.decode();return img.naturalWidth>0}),slug+' image');
   assert.ok(await page.locator('#configuration-stage a').getAttribute('href'));
   assert.ok((await page.inputValue('#order-output')).includes(await page.locator('#order-design option:checked').innerText()));
  }
  await page.selectOption('#order-design','');assert.equal(await page.locator('.config-placeholder p').count(),1);
  assert.match(await page.inputValue('#order-output'),/179\.000/);
  assert.match(await page.locator('#whatsapp-order').getAttribute('href'),/^https:\/\/wa\.me\//);
  await page.goto(root+'#harga');await page.locator('#dari-cetak').scrollIntoViewIfNeeded();
  assert.match(await page.locator('#dari-cetak').innerText(),/kode QR/i);
  assert.ok(await page.locator('#dari-cetak a[href*="roti-sore"]').isVisible());
  await page.screenshot({path:out+'/'+width+'-print-offer.png'});
  assert.deepEqual(errors,[]);await page.close();
 }
 const page=await browser.newPage({viewport:{width:390,height:844}});
 for(const slug of slugs){
  const url=root+'bagikan/'+slug+'/';const res=await page.request.get(url);assert.equal(res.status(),200);
  assert.match(await res.text(),/og:description/);
  assert.equal((await page.request.get(url+'sampul.jpg')).status(),200);
 }
 await page.goto(root+'roti-sore/');assert.ok(await page.locator('#breads').isVisible());
 assert.equal(await page.locator('#breads [data-price]').count(),3);
 await page.close();
}finally{
 writeFileSync(out+'/results.json',JSON.stringify({results,failures},null,2));await browser.close();
}
assert.deepEqual(failures,[],'Fuchsia color or clipping regression');
console.log('FUCHSIA_RESPONSIVE_PASS');
