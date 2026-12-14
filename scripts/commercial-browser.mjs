import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
const origin=process.env.SITE_ORIGIN||'http://127.0.0.1:4186/lazarusdev/';
const services=new URL('layanan.html',origin).href;
mkdirSync('artifacts/commercial',{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
 // Exercise the live DOM and encoded draft without sending a message.
 const quotes=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
 const quoteErrors=[];quotes.on('pageerror',e=>quoteErrors.push(e.message));
 await quotes.goto(services+'?design=halfmile#pesan');
 const verified=await quotes.evaluate(()=>{
  const by=id=>document.getElementById(id),plan=by('order-plan'),controls=[...document.querySelectorAll('[data-addon]')];
  const rates=[50000,75000,75000,30000,50000,30000,25000,35000,25000,150000];
  const format=new Intl.NumberFormat('id-ID'),rp=n=>'Rp '+format.format(n);
  let cases=0;
  for(let mask=0;mask<256;mask++)for(const count of [0,1,100]){
   let cost=899000;const lines=[];
   controls.forEach((el,i)=>{
    const q=i===0?count:i===1?(mask%101):(mask>>(i-2))&1;
    if(i<2)el.value=String(q);else el.checked=!!q;
    if(q)lines.push(el.dataset.name+' x'+q+' — '+rp(q*rates[i]));
    cost+=rates[i]*q;
   });
   for(const [name,amount] of [['Standard',179000],['Premium',249000],['Business / UMKM',cost]]){
    plan.value=name;plan.dispatchEvent(new Event('change',{bubbles:true}));
    const draft=by('order-output').value,wa=new URL(by('whatsapp-order').href);
    const checks={total:cost,dp:cost/2,balance:cost/2,'addon-total':cost-899000,'order-amount':amount,'config-total':amount};
    for(const [key,value] of Object.entries(checks))if(by(key).textContent!==rp(value))throw Error(key+' '+mask+' '+count+' '+name);
    if(wa.origin!=='https://wa.me'||!wa.searchParams.get('text').endsWith(draft)||!draft.includes('Total: '+rp(amount))||!draft.includes('Arah desain: Halfmile')||!draft.includes('Paket: '+name))throw Error('draft mismatch '+name);
    if(name==='Business / UMKM'){
     if(!draft.includes('DP 50%: '+rp(cost/2))||!draft.includes('Pelunasan 50%: '+rp(cost/2))||lines.some(line=>!draft.includes(line)))throw Error('business breakdown');
    }else if(!draft.includes('Pembayaran: 100% di awal')||draft.includes('DP 50%')||lines.some(line=>draft.includes(line)))throw Error('personal breakdown');
    cases++;
   }
  }
  return cases;
 });
 assert.equal(verified,2304);assert.deepEqual(quoteErrors,[]);console.log('ORDER_DRAFT_PASS',verified);await quotes.close();
 for(const [width,height] of [[320,720],[390,844],[640,900],[768,1024],[844,390],[1024,768],[1440,900]]){
  const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const response=await page.goto(origin);assert.equal(response.status(),200);
  await page.locator('#hero-title').waitFor();
  assert.equal(await page.locator('[data-addon],.steps li,.terms details').count(),0);
  await page.locator("#rebirth-core").waitFor();await page.evaluate(()=>document.fonts.ready);
  assert.equal(await page.locator('link[rel="stylesheet"]').count(),4);
  assert.equal(await page.locator('style').count(),0);
  await page.waitForFunction(()=>document.querySelector('.rebirth-field').dataset.engine==='webgl');assert.ok(await page.locator('#rebirth-core canvas.ascension-render').evaluate(c=>c.width>0&&c.height>0));assert.equal(Number(await page.locator('#rebirth-core canvas').getAttribute('data-progress')),0);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow '+width);
  const nav=page.locator('#site-nav'), toggle=page.locator('#menu-toggle');
  assert.equal(await page.locator('nav').count(),1);
  if(width<=950){
   assert.equal(await nav.isVisible(),false);
   await toggle.click();assert.equal(await nav.isVisible(),true);
   assert.equal(await toggle.getAttribute('aria-expanded'),'true');
   await page.keyboard.press('Escape');assert.equal(await nav.isVisible(),false);
   await toggle.click();await nav.locator('a[href="./layanan.html#kontak"]').click();assert.equal(await nav.isVisible(),false);
   assert.ok(await page.evaluate(()=>location.hash==='#kontak'&&location.pathname.endsWith('layanan.html')));
  }else{assert.equal(await nav.isVisible(),true);assert.equal(await toggle.isVisible(),false);}
  await page.goto(origin);await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:'artifacts/commercial/'+width+'-hero.png'});await page.goto(services);assert.equal(await page.locator('[data-addon]').count(),10);assert.equal(await page.locator('.steps li').count(),7);assert.equal(await page.locator('.terms details').count(),12);
  await page.locator('#addon-0').fill('2');
  await page.locator('#addon-1').fill('1');
  await page.locator('#addon-2').check();
  assert.match(await page.locator('#total').innerText(),/1[.]149[.]000/);
  assert.match(await page.locator('#dp').innerText(),/574[.]500/);
  await page.locator('.estimate [data-plan]').click();
  assert.match(await page.locator('#order-output').inputValue(),/Business \/ UMKM/);
  assert.match(await page.locator('#order-output').inputValue(),/1[.]149[.]000/);assert.match(await page.locator('#config-total').innerText(),/1[.]149[.]000/);
  const contact=new URL(await page.locator('#whatsapp-order').getAttribute('href'));
  assert.equal(contact.origin,'https://wa.me');
  assert.equal(contact.pathname,'/6285111507037');
  assert.match(contact.searchParams.get('text'),/1[.]149[.]000/);
  assert.equal(await page.locator('.contact-directory a').count(),3);
  assert.equal(await page.locator('.contact-directory a').nth(1).getAttribute('href'),'https://www.instagram.com/lazarus_dev/');
  assert.equal(await page.locator('.contact-directory a').nth(2).getAttribute('href'),'https://www.tiktok.com/@lazarus.dev');
  await page.locator('[data-plan="Premium"]').click();
  assert.match(await page.locator('#order-output').inputValue(),/249[.]000/);
  assert.doesNotMatch(await page.locator('#order-output').inputValue(),/Katalog produk tambahan/);
  await page.locator('.estimate [data-plan]').click();
  assert.match(await page.locator('#order-output').inputValue(),/1[.]149[.]000/);
  await page.locator('#design-finder summary').click();
  await page.locator('#finder-purpose').selectOption('business');
  await page.locator('#finder-style').selectOption('object');
  assert.equal(await page.locator('[data-choose-design]').count(),2);
  await page.locator('[data-choose-design="mode"]').click();
  assert.equal(await page.locator('#order-design').inputValue(),'mode');assert.equal(await page.locator('#configuration-stage').getAttribute('data-direction'),'mode');
  assert.match(await page.locator('#order-output').inputValue(),/MØDE/);
  assert.match(await page.locator('#order-output').inputValue(),/1[.]149[.]000/);
  assert.match(new URL(await page.locator('#whatsapp-order').getAttribute('href')).searchParams.get('text'),/MØDE/);
  await page.locator('#order-plan').selectOption('Standard');
  assert.match(await page.locator('#order-output').inputValue(),/MØDE/);
  assert.doesNotMatch(await page.locator('#order-output').inputValue(),/Katalog produk tambahan/);
  await page.locator('#order-plan').selectOption('Business / UMKM');
  assert.match(await page.locator('#order-output').inputValue(),/1[.]149[.]000/);
  assert.equal(await page.locator('#edit-addons').isVisible(),true);
  await page.locator('#order-note').fill('catatan sementara');
  await page.goto(origin+'#desain');const foreshoreLink=page.locator('.design-preview[data-local-preview="./desain/foreshore.html"]');assert.equal(await foreshoreLink.getAttribute('href'),'https://lazarus-foreshore.vercel.app/');await page.goto(new URL(await foreshoreLink.getAttribute('data-local-preview'),origin).href);
  await page.locator('.choose').first().click();
  assert.equal(await page.locator('#order-plan').inputValue(),'Business / UMKM');
  assert.equal(await page.locator('#order-design').inputValue(),'foreshore');
  assert.match(await page.locator('#order-output').inputValue(),/1[.]149[.]000/);
  assert.equal(await page.locator('#order-note').inputValue(),'catatan sementara','draft survives design navigation');assert.match(await page.locator('#order-output').inputValue(),/catatan sementara/);
  assert.ok(await page.evaluate(()=>!new URL(location.href).searchParams.has('design')));
  await page.locator('#kontak').scrollIntoViewIfNeeded();
  await page.screenshot({path:'artifacts/commercial/'+width+'-contact.png'});if(width===390||width===1440){await page.locator('#configuration-visual').screenshot({path:'artifacts/commercial/'+width+'-config.png'});}
  await page.locator('#ketentuan details').last().locator('summary').click();
  assert.equal(await page.locator('#ketentuan details').last().getAttribute('open'),'');
  await page.locator('#personal').scrollIntoViewIfNeeded();
  await page.screenshot({path:'artifacts/commercial/'+width+'-pricing.png'});
  assert.equal(await page.locator('svg').count(),0);
  for(const id of ['personal','business','alur','ketentuan','kontak']){
   const section=page.locator('#'+id);
   await section.scrollIntoViewIfNeeded();
   assert.ok(await section.evaluate(el=>el.getBoundingClientRect().width<=innerWidth+1),'section width '+id);
   if(width===320||width===390)await section.screenshot({path:'artifacts/commercial/'+width+'-'+id+'.png'});
  }
  assert.deepEqual(errors,[]);
  await page.close();
 }
 // Focused mobile regression: short landscape dialog, native scroll, stable repeated selection.
 for(const [width,height] of [[320,568],[390,680],[844,390]]){
  const small=await browser.newPage({viewport:{width,height},hasTouch:true,reducedMotion:'reduce'});const errors=[];small.on('pageerror',e=>errors.push(e.message));await small.goto(origin+'#desain');
  assert.equal(await small.locator('#keeper,.closing-orbit,.studio-workbench').count(),0);
  assert.equal(await small.locator('.footer .workbench-link').count(),0,'retired playground stays absent');
  await small.locator('#open-design-lab').click();const smallWork=small.frameLocator('#lab-frame-host iframe').locator('.project details').first();await smallWork.locator('summary').click();assert.equal(await smallWork.getAttribute('open'),'');
  assert.ok(await small.locator('#lab-frame-host').evaluate(el=>el.getBoundingClientRect().height>=190),'usable embedded viewport '+width+'x'+height);
  await small.locator('#lab-choose').click();assert.equal(await small.locator('#order-design').inputValue(),'foreshore');assert.equal(await small.locator('#lab-frame-host iframe').count(),0);
  await small.locator('#design-finder summary').click();await small.locator('#finder-style').selectOption('film');await small.locator('[data-choose-design="halfmile"]').click();assert.equal(await small.locator('#order-design').inputValue(),'halfmile');assert.ok(await small.locator('#pesan').evaluate(el=>Math.abs(el.getBoundingClientRect().top)<100),'same-hash selection returns to form');
  assert.ok(await small.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.deepEqual(errors,[]);await small.close();
 }
 const nojs=await browser.newPage({javaScriptEnabled:false,viewport:{width:390,height:844}});
 await nojs.goto(services);assert.equal(await nojs.locator('.steps li').count(),7);assert.equal(await nojs.locator('.terms details').count(),12);assert.equal(await nojs.locator('#site-nav').isVisible(),true);assert.equal(await nojs.locator('.contact-directory a').count(),3);assert.equal(await nojs.locator('#copy-order').isVisible(),false);assert.equal(await nojs.locator('#design-finder').isVisible(),false);assert.equal(await nojs.locator('#order-design').isVisible(),false);await nojs.close();
 const scroll=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'no-preference'});
 const scrollErrors=[];scroll.on('pageerror',e=>scrollErrors.push(e.message));
 await scroll.goto(services+'#alur');
 await scroll.waitForFunction(()=>document.querySelector('#site-nav [aria-current="location"]')?.hash==='#alur');
 assert.equal(await scroll.locator('#process-evidence').isVisible(),true);
 await scroll.goto(origin);await scroll.evaluate(()=>window.scrollTo(0,0));await scroll.waitForFunction(()=>document.querySelector('.rebirth-field').dataset.engine==='webgl');
 await scroll.waitForFunction(()=>document.querySelector('.rebirth-field').classList.contains('webgl-ready'),{},{timeout:20000});await scroll.screenshot({path:'artifacts/commercial/hero-motion.png'});assert.equal(await scroll.locator('.immersion-world .hero').count(),1);
 const desktopCamera=new Set();for(const i of [0,1,2,1,0]){await scroll.evaluate(i=>{const h=document.querySelector('.mast').getBoundingClientRect().height,line=h+(innerHeight-h)*.46,r=document.querySelectorAll('[data-transform]')[i].getBoundingClientRect();window.scrollTo(0,scrollY+r.top+r.height/2-line)},i);await scroll.waitForFunction(i=>document.querySelectorAll('[data-transform]')[i].dataset.active==='true',i);await scroll.waitForFunction(i=>{const c=document.querySelector('.story-screen .ascension-render');return c?.dataset.scene==='story'&&Math.abs(Number(c.dataset.progress)-[.2,.5,1][i])<.04},i);assert.equal(await scroll.locator('.ascension-render').count(),1);assert.ok(await scroll.locator('.story-stage').evaluate(el=>{const b=el.getBoundingClientRect();return b.top>=0&&b.bottom<=innerHeight+1}),'desktop stage clipped');desktopCamera.add(await scroll.locator('.story-screen .ascension-render').getAttribute('data-camera-distance'));await scroll.screenshot({path:'artifacts/commercial/transform-'+i+'.png'});}assert.equal(desktopCamera.size,1,'desktop story camera must not breathe');assert.ok(Number([...desktopCamera][0])>0);
 await scroll.locator('#desain').scrollIntoViewIfNeeded();await scroll.waitForFunction(()=>document.querySelectorAll('.ascension-render').length<=1);await scroll.locator('#exhibit-next').click();await scroll.waitForFunction(()=>document.getElementById('exhibit-number').textContent==='02 / 07');await scroll.waitForFunction(()=>document.querySelectorAll('#exhibition-track .design-entry')[1].dataset.slot==='0');await scroll.screenshot({path:'artifacts/commercial/exhibition-motion.png'});assert.equal(await scroll.locator('#exhibition-track').evaluate(e=>e.parentElement.dataset.exhibit),'halfmile');await scroll.locator('#exhibit-prev').click();await scroll.waitForFunction(()=>document.querySelector('#exhibition-track .design-entry').dataset.slot==='0');await scroll.locator('[data-exhibit-index="4"]').click();await scroll.waitForFunction(()=>document.getElementById('exhibit-number').textContent==='05 / 07');assert.equal(await scroll.locator('[data-exhibit-index="4"]').getAttribute('aria-pressed'),'true');assert.equal(await scroll.locator('#exhibit-character').innerText(),'Editorial');await scroll.screenshot({path:'artifacts/commercial/signature-exhibition.png'});await scroll.locator('[data-exhibit-index="0"]').click();await scroll.waitForFunction(()=>document.querySelector('#exhibition-track .design-entry').dataset.slot==='0');
 assert.equal(await scroll.locator('#lab-frame-host iframe').count(),0);await scroll.locator('#open-design-lab').click();await scroll.waitForFunction(()=>document.getElementById('design-lab').open);const labWork=scroll.frameLocator('#lab-frame-host iframe').locator('.project details').first();await labWork.locator('summary').click();assert.equal(await labWork.getAttribute('open'),'');await scroll.locator('[data-lab-device="phone"]').click();assert.ok(await scroll.locator('#lab-frame-host').evaluate(el=>el.clientWidth<=390));await scroll.locator('#lab-direction').selectOption('cullet');await scroll.frameLocator('#lab-frame-host iframe').locator('button[data-state="2"]').click();assert.equal(await scroll.frameLocator('#lab-frame-host iframe').locator('#state-title').innerText(),'Putar balik');await scroll.screenshot({path:'artifacts/commercial/lab-desktop.png'});await scroll.keyboard.press('Escape');await scroll.waitForFunction(()=>!document.getElementById('design-lab').open);assert.equal(await scroll.locator('#lab-frame-host iframe').count(),0);assert.equal(await scroll.locator('html').evaluate(el=>el.classList.contains('lab-open')),false);await scroll.locator('#open-design-lab').click();await scroll.locator('#lab-close').click();assert.equal(await scroll.locator('#lab-frame-host iframe').count(),0);await scroll.goto(services+'#alur');const visitStep=async index=>{
   await scroll.evaluate(i=>{const h=document.querySelector('.mast').getBoundingClientRect().height,line=h+(innerHeight-h)*.42,step=document.querySelectorAll('#alur .steps li')[i];window.scrollTo(0,scrollY+step.getBoundingClientRect().top-line+10)},index);
   await scroll.waitForFunction(i=>document.querySelectorAll('#alur .steps li')[i].dataset.active==='true',index);
   assert.equal(await scroll.locator('#process-count').innerText(),'Tahap '+(index+1)+' dari 7');
 };
 for(const i of [0,3,6,2,0]){await visitStep(i);await scroll.screenshot({path:'artifacts/commercial/scroll-stage-'+i+'.png'});}
 await scroll.locator('#site-nav a[href="#business"]').click();
 await scroll.waitForFunction(()=>document.querySelector('#site-nav [aria-current="location"]')?.hash==='#business');
 await scroll.locator('#site-nav a[href="#ketentuan"]').click();
 await scroll.waitForFunction(()=>document.querySelector('#site-nav [aria-current="location"]')?.hash==='#ketentuan');
 await scroll.goBack();
 await scroll.waitForFunction(()=>document.querySelector('#site-nav [aria-current="location"]')?.hash==='#business');
 await scroll.emulateMedia({reducedMotion:'reduce'});
 assert.equal(await scroll.locator('#process-evidence').isVisible(),false);
 assert.equal(await scroll.locator('.mast').evaluate(el=>getComputedStyle(el).position),'static');
 await scroll.emulateMedia({reducedMotion:'no-preference'});
 await scroll.setViewportSize({width:390,height:844});
 assert.equal(await scroll.locator('#process-evidence').isVisible(),false);
 assert.equal(await scroll.locator('.steps li').count(),7);
 assert.deepEqual(scrollErrors,[]);
 await scroll.close();
 const touch=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2.8,reducedMotion:'no-preference'});

 const mobileRequests=[],mobileErrors=[];touch.on('request',req=>mobileRequests.push(req.url()));touch.on('pageerror',e=>mobileErrors.push(e.message));await touch.goto(origin+'#transformasi');await touch.evaluate(()=>document.fonts.ready);
 assert.equal(await touch.locator('.story-stage').isVisible(),true);assert.equal(await touch.locator('.story-visual:visible').count(),0);await touch.locator('.story-beat').first().evaluate(el=>{const r=el.getBoundingClientRect(),top=Math.min(document.querySelector('.story-stage').offsetHeight,innerHeight);window.scrollTo({top:scrollY+r.top+r.height/2-(top+(innerHeight-top)*.46),behavior:'instant'})});await touch.waitForFunction(()=>document.querySelector('.story-screen .ascension-render')?.dataset.scene==='story');assert.equal(await touch.locator('.ascension-render').count(),1);assert.ok(mobileRequests.some(u=>u.includes('three.min.js')));
 await touch.evaluate(()=>window.scrollTo(0,0));await touch.waitForFunction(()=>document.querySelector('.rebirth-field').classList.contains('webgl-ready'),{},{timeout:20000});
 const heroPose=()=>touch.locator('.rebirth-field .ascension-render').getAttribute('data-progress');
 const initial=Number(await heroPose());await touch.screenshot({path:'artifacts/commercial/390-hero-webgl.png'});
 await touch.evaluate(()=>window.scrollTo({top:120,behavior:'instant'}));await touch.waitForFunction(p=>Number(document.querySelector('.rebirth-field .ascension-render')?.dataset.progress)>p+.05,initial);
 await touch.screenshot({path:'artifacts/commercial/390-hero-scroll.png'});
 await touch.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));await touch.waitForFunction(p=>Math.abs(Number(document.querySelector('.rebirth-field .ascension-render')?.dataset.progress)-p)<.02,initial);
 await touch.emulateMedia({reducedMotion:'reduce'});await touch.waitForFunction(()=>document.querySelector('.rebirth-field .ascension-render')?.dataset.progress==='0.000');assert.equal(await touch.locator('.rebirth-field .ascension-render').isVisible(),true);
 await touch.emulateMedia({reducedMotion:'no-preference'});await touch.waitForFunction(()=>document.querySelector('.rebirth-field').classList.contains('webgl-ready'));
 await touch.locator('.story-beat').first().evaluate(el=>{const r=el.getBoundingClientRect(),top=Math.min(document.querySelector('.story-stage').offsetHeight,innerHeight);window.scrollTo({top:scrollY+r.top+r.height/2-(top+(innerHeight-top)*.46),behavior:'instant'})});await touch.waitForFunction(()=>document.querySelector('.story-screen .ascension-render')?.dataset.scene==='story');assert.equal(await touch.locator('.ascension-render').count(),1);console.log('MOBILE HERO EXIT PASS');
 for(const [w,height] of [[320,720],[390,844],[390,680],[430,932]]){
  await touch.setViewportSize({width:w,height});await touch.locator('#transformasi').scrollIntoViewIfNeeded();
  const sample=await touch.evaluate(async()=>{const el=document.getElementById('transformasi'),start=scrollY+el.getBoundingClientRect().top,end=start+el.offsetHeight-innerHeight*.35,seen=new Set(),gaps=[],samples=[],hosts=new Set(),distances=new Set();let last=performance.now();const sample=async y=>{window.scrollTo(0,y);await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame);const now=performance.now();gaps.push(now-last);last=now;const active=document.querySelector('[data-transform][data-active=true]');if(active)seen.add(active.dataset.transform);const canvas=document.querySelector('.story-screen .ascension-render');if(canvas){hosts.add(canvas.parentElement);distances.add(canvas.dataset.cameraDistance);samples.push({y,p:Number(canvas.dataset.progress)})}};for(let y=start;y<=end;y+=64)await sample(y);for(let y=end;y>=start;y-=96)await sample(y);return {seen:[...seen],hostCount:hosts.size,cameraDistances:[...distances],monotonic:samples.every((v,i)=>!i||(v.y>=samples[i-1].y?v.p>=samples[i-1].p-.003:v.p<=samples[i-1].p+.003)),maxGap:Math.round(Math.max(...gaps)),height:el.offsetHeight,overlap:[...el.querySelectorAll('.story-beat')].some(row=>{const a=row.querySelector('.beat-copy').getBoundingClientRect();return a.width>innerWidth+1}),overflow:document.documentElement.scrollWidth>innerWidth+1};});
  assert.equal(sample.overlap,false,'mobile story copy/visual overlap');assert.equal(sample.overflow,false);assert.equal(sample.seen.length,3,'gradual mobile scroll must visit all chapters');assert.equal(sample.hostCount,1,'one persistent story host');assert.equal(sample.cameraDistances.length,1,'story camera must not breathe during scroll');assert.ok(Number(sample.cameraDistances[0])>0);assert.ok(sample.monotonic,'forward and reverse progress must follow scroll');assert.ok(sample.height<height*2.3,'story too long '+JSON.stringify(sample));console.log('IMMERSION_MOBILE',w,height,JSON.stringify(sample));
 }
 await touch.setViewportSize({width:390,height:844});
 // One mobile WebGL canvas, actual rendered pixels, three native windows and reverse continuity.
 const seek=async(i)=>{await touch.locator('.story-beat').nth(i).evaluate(el=>{const r=el.getBoundingClientRect(),top=Math.min(document.querySelector('.story-stage').offsetHeight,innerHeight);window.scrollTo({top:scrollY+r.top+r.height/2-(top+(innerHeight-top)*.46),behavior:'instant'})});await touch.waitForFunction(i=>{const c=document.querySelector('.story-screen .ascension-render');return c?.dataset.scene==='story'&&Math.abs(Number(c.dataset.progress)-[.2,.5,1][i])<.04&&document.querySelectorAll('.story-beat')[i].dataset.active==='true'},i);assert.equal(await touch.locator('.ascension-render').count(),1);assert.ok(await touch.locator('.workshop-reading').evaluate((el,i)=>{const r=el.getBoundingClientRect(),s=document.querySelector('.story-screen').getBoundingClientRect(),p=document.querySelector('.workshop-pin').getBoundingClientRect();return el.dataset.phase===String(i+1)&&el.querySelectorAll('[data-current]').length===1&&r.top>=s.bottom-1&&r.bottom<=p.bottom+1&&Math.abs(p.top)<2},i),'one persistent reading frame below portal');return touch.locator('.story-screen .ascension-render')};
 const inspectFrame=async art=>{const bounds=await art.evaluate(canvas=>{const c=document.createElement('canvas');c.width=canvas.width;c.height=canvas.height;const ctx=c.getContext('2d');ctx.drawImage(canvas,0,0);const a=ctx.getImageData(0,0,c.width,c.height).data;let l=c.width,r=0,t=c.height,b=0,count=0;for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(a[(y*c.width+x)*4+3]>128){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);count++}return {l,r,t,b,w:c.width,h:c.height,count}});assert.ok(bounds.count>100,'empty WebGL render');assert.ok(bounds.l>0&&bounds.t>0&&bounds.r<bounds.w-1&&bounds.b<bounds.h-1,'WebGL artwork clipped '+JSON.stringify(bounds));assert.ok(Math.max((bounds.r-bounds.l)/bounds.w,(bounds.b-bounds.t)/bounds.h)>.45,'artwork too small '+JSON.stringify(bounds));console.log('ART_FRAME',JSON.stringify(bounds));};
 const poses=[];for(const i of [0,1,2]){const art=await seek(i);const state=await art.evaluate(c=>({p:Number(c.dataset.progress),pixels:c.width*c.height,data:c.toDataURL()}));assert.ok(state.pixels>0);const density=await art.evaluate(c=>({ratio:c.width/c.clientWidth,expected:Math.min(devicePixelRatio,3,Math.sqrt(700000/(c.clientWidth*c.clientHeight))),width:c.clientWidth,pixels:c.width*c.height}));assert.ok(Math.abs(density.ratio-density.expected)<=2/density.width,'high-DPI mobile story canvas '+JSON.stringify(density));assert.ok(density.pixels<=700000,'mobile GPU budget');await inspectFrame(art);poses.push(state);await art.screenshot({path:'artifacts/commercial/390-material-end-'+i+'.png'});}assert.notEqual(poses[0].data,poses[1].data);assert.notEqual(poses[1].data,poses[2].data);const reverse=await seek(1);assert.ok(Math.abs(Number(await reverse.getAttribute('data-progress'))-poses[1].p)<.04);assert.equal(await reverse.evaluate(c=>c.toDataURL()),poses[1].data,'deterministic reverse frame');
 await touch.emulateMedia({reducedMotion:'reduce'});await touch.waitForFunction(()=>!document.querySelector('.story-screen .ascension-render')&&!document.querySelector('.story-visual .ascension-render'));assert.equal(await touch.locator('.story-visual:visible').count(),3);assert.ok(await touch.locator('.story-output .finished-site').isVisible());await touch.emulateMedia({reducedMotion:'no-preference'});
 for(const i of [0,1,2]){await touch.locator('[data-transform]').nth(i).scrollIntoViewIfNeeded();await touch.locator('[data-transform]').nth(i).screenshot({path:'artifacts/commercial/390-story-'+i+'.png'});}
 await touch.locator('#transformasi').screenshot({path:'artifacts/commercial/390-story-full.png'});
 await touch.emulateMedia({reducedMotion:'reduce'});await touch.waitForFunction(()=>!document.documentElement.classList.contains('birth-pinned')&&!document.documentElement.classList.contains('scroll-enhanced'));assert.equal(await touch.locator('.story-visual:visible').count(),3);await touch.emulateMedia({reducedMotion:'no-preference'});await touch.goto(origin+'#desain');await touch.locator('[data-exhibit-index="6"]').tap();await touch.waitForFunction(()=>document.getElementById('exhibit-number').textContent==='07 / 07');assert.equal(await touch.locator('[data-exhibit-index="6"]').getAttribute('aria-pressed'),'true');await touch.screenshot({path:'artifacts/commercial/390-signature.png'});await touch.locator('[data-exhibit-index="0"]').tap();await touch.waitForFunction(()=>document.querySelector('#exhibition-track .design-entry').dataset.slot==='0');await touch.locator('#open-design-lab').tap();await touch.locator('#lab-direction').selectOption('ninth-meridian');await touch.frameLocator('#lab-frame-host iframe').locator('button[data-state="1"]').click();assert.equal(await touch.frameLocator('#lab-frame-host iframe').locator('.night-stage').getAttribute('data-state'),'1');await touch.screenshot({path:'artifacts/commercial/390-lab.png'});await touch.locator('#lab-choose').tap();assert.equal(await touch.locator('#order-design').inputValue(),'ninth-meridian');assert.equal(await touch.locator('#lab-frame-host iframe').count(),0);await touch.goto(services+'#design-finder');await touch.locator('#design-finder summary').tap();await touch.locator('#finder-style').selectOption('film');assert.equal(await touch.locator('#keeper').count(),0);assert.match(await touch.locator('#finder-note').innerText(),/Halfmile/);await touch.locator('[data-choose-design="halfmile"]').tap();assert.equal(await touch.locator('#order-design').inputValue(),'halfmile');assert.equal(await touch.locator('#process-evidence').isVisible(),false);assert.ok(await touch.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await touch.locator('#alur .steps li').nth(3).evaluate(el=>window.scrollTo(0,scrollY+el.getBoundingClientRect().top-innerHeight*.42+5));await touch.waitForFunction(()=>document.querySelectorAll('#alur .steps li')[3].dataset.active==='true');await touch.screenshot({path:'artifacts/commercial/touch-journey.png'});assert.deepEqual(mobileErrors,[],'mobile runtime errors');await touch.close();
 // Real resource failure: never keep sticky stage while the three static illustrations are hidden.
 for(const [width,height] of [[390,844],[1440,900]]){const failed=await browser.newPage({viewport:{width,height},reducedMotion:'no-preference'});const errors=[];failed.on('pageerror',e=>errors.push(e.message));await failed.route('**/assets/vendor/three.min.js',route=>route.abort());await failed.goto(origin+'#transformasi');await failed.locator('#transformasi').scrollIntoViewIfNeeded();await failed.waitForFunction(()=>document.documentElement.classList.contains('birth-static'));assert.equal(await failed.locator('.story-stage').isVisible(),false);assert.equal(await failed.locator('.story-visual:visible').count(),3);assert.equal(await failed.locator('.ascension-render').count(),0);assert.ok(await failed.locator('.story-output .finished-site').isVisible());assert.deepEqual(errors,[]);await failed.locator('#transformasi').screenshot({path:'artifacts/commercial/birth-unavailable-'+width+'.png'});await failed.close();}
 // Simulate context loss/restoration on the existing canvas; no second renderer or static artwork loss.
 const recovery=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'no-preference'});const recoveryErrors=[];recovery.on('pageerror',e=>recoveryErrors.push(e.message));await recovery.goto(origin+'#transformasi');const seekRecovery=async()=>{await recovery.locator('.story-beat').first().evaluate(el=>{const r=el.getBoundingClientRect(),top=Math.min(document.querySelector('.story-stage').offsetHeight,innerHeight);window.scrollTo({top:scrollY+r.top+r.height/2-(top+(innerHeight-top)*.46),behavior:'instant'})});await recovery.waitForFunction(()=>document.querySelector('.story-screen .ascension-render')?.dataset.scene==='story')};await seekRecovery();await recovery.evaluate(()=>{window.__qaLostCanvas=document.querySelector('.story-screen .ascension-render');window.__qaLostCanvas.dispatchEvent(new Event('webglcontextlost',{cancelable:true}))});await recovery.waitForFunction(()=>document.documentElement.classList.contains('birth-static'));assert.equal(await recovery.locator('.story-stage').isVisible(),false);assert.equal(await recovery.locator('.story-visual:visible').count(),3);await recovery.evaluate(()=>window.__qaLostCanvas.dispatchEvent(new Event('webglcontextrestored')));await recovery.waitForFunction(()=>!document.documentElement.classList.contains('birth-static'));await seekRecovery();assert.ok(await recovery.evaluate(()=>document.querySelector('.story-screen .ascension-render')===window.__qaLostCanvas));assert.equal(await recovery.locator('.ascension-render').count(),1);assert.deepEqual(recoveryErrors,[]);await recovery.close();console.log('BIRTH_GPU_FALLBACK_PASS');
 const designs=["foreshore","halfmile","ninth-meridian","cullet","mode","pencil-sketch","orbit-timeline"];
 for(const width of [320,390,1440]){
  const p=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto(origin+'#desain');assert.equal(await p.locator('.design-preview').count(),7);
  for(const slug of designs){
   const tile=p.locator('.design-preview[data-local-preview="./desain/'+slug+'.html"]');
   await tile.scrollIntoViewIfNeeded();assert.equal(await tile.locator('.live-thumb').count(),1);
   const worldRoutes={"foreshore":"https://lazarus-foreshore.vercel.app/","halfmile":"https://lazarus-halfmile.vercel.app/","ninth-meridian":"https://lazarus-ninthmeridian.vercel.app/","cullet":"https://lazarus-cullet.vercel.app/","mode":"https://lazarus-mode.vercel.app/","pencil-sketch":"https://lazarus-pencilsketchloader.vercel.app/","orbit-timeline":"https://lazarus-orbittimeline.vercel.app/"};assert.equal(await tile.getAttribute('href'),worldRoutes[slug]);const link=await tile.getAttribute('data-local-preview');
   const response=await p.goto(new URL(link,origin).href);assert.equal(response.status(),200);
   await p.evaluate(()=>document.fonts.ready);assert.equal(await p.locator('.specimen').count(),1);if(['cullet','mode'].includes(slug)){await p.waitForFunction(()=>[...document.querySelectorAll('canvas[data-art],#field')].filter(c=>c.getBoundingClientRect().width>0).every(c=>c.dataset.artReady==='true'));assert.ok(await p.locator('canvas[data-art-ready="true"]').count()>0);}
   if(slug==='foreshore'){assert.match(await p.locator('h1').innerText(),/Hal-hal kecil/);assert.ok(await p.locator('.landscape img').evaluate(img=>img.complete&&img.naturalWidth>0));await p.locator('.project details').first().locator('summary').click();assert.equal(await p.locator('.project details').first().getAttribute('open'),'');}
   if(slug==='halfmile'){assert.equal(await p.locator('#route-path').count(),1);assert.equal(await p.locator('.route-steps li').count(),3);}
   if(slug==='ninth-meridian'){await p.locator('button[data-state="2"]').click();assert.equal(await p.locator('.night-stage').getAttribute('data-state'),'2');assert.equal(await p.locator('.night-stage').getAttribute('data-progress'),'1.000');}
   if(slug==='cullet'){await p.locator('button[data-state="2"]').click();assert.equal(await p.locator('.poster').getAttribute('data-poster'),'2');assert.equal(await p.locator('#process-range').inputValue(),'100');assert.equal(await p.locator('#state-title').innerText(),'Putar balik');await p.locator('button[data-state="0"]').click();assert.equal(await p.locator('.poster').getAttribute('data-poster'),'0');}
   if(slug==='mode'){await p.locator('[data-collection="1"]').click();assert.equal(await p.locator('#collection-title').innerText(),'Bentuk');await p.waitForFunction(()=>document.querySelector('#collection-art canvas').dataset.artReady==='true');await p.locator('#collection-close').click();}
   if(slug==='pencil-sketch'){await p.locator('#draw-again').click();assert.equal(await p.locator('#drawing rect').count(),6);assert.ok(await p.evaluate(()=>[...document.querySelectorAll('#drawing rect')].every(r=>+r.getAttribute('x')>=0&&+r.getAttribute('y')>=0)));}
   if(slug==='orbit-timeline'){await p.locator('button[data-state="2"]').click();assert.equal(await p.locator('#state-title').innerText(),'Portofolio');assert.equal(await p.locator('.orbit-ring').getAttribute('data-progress'),'2.000');}
   const overflow=await p.evaluate(()=>({width:document.documentElement.scrollWidth,viewport:innerWidth,offenders:[...document.querySelectorAll('body *')].filter(e=>{const b=e.getBoundingClientRect();return b.width>0&&(b.right>innerWidth+1||b.left<-1)}).slice(0,12).map(e=>({tag:e.tagName,cls:String(e.className),right:Math.round(e.getBoundingClientRect().right)}))}));assert.ok(overflow.width<=overflow.viewport+1,'preview overflow '+slug+' '+width+' '+JSON.stringify(overflow));
   await p.screenshot({path:'artifacts/commercial/preview-'+slug+'-'+width+'.png',fullPage:true});
   const backToGallery=p.locator('a[href="../#desain"]:visible').first();assert.ok(await backToGallery.count(),'missing gallery return '+slug);await backToGallery.click();await p.locator('#desain').waitFor();
   await p.goto(new URL(link,origin).href);
   await p.locator('.choose').first().click();await p.locator('#order-design').waitFor();assert.equal(await p.locator('#order-design').inputValue(),slug);
   assert.equal(await p.locator('#pesan').count(),1);
   await p.goto(origin+'#desain');await p.locator('#desain').waitFor();
  }
  assert.deepEqual(errs,[]);await p.close();
 }
 // CONTINUUM: selected material survives gallery browsing, reset and deep-link entry.
 const continuity=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
 await continuity.goto(services+'#pesan');
 const design=continuity.locator('#order-design'),config=continuity.locator('#configuration-visual');
 await design.selectOption('halfmile');assert.equal(await config.getAttribute('data-material-direction'),'halfmile');assert.equal(await continuity.locator('#configuration-stage .live-thumb').count(),1);
 await continuity.goto(origin+'#closing');const closing=continuity.locator('#closing');assert.equal(await closing.locator('canvas,h2,p').count(),0);assert.equal(await continuity.locator('body>.footer').count(),0);assert.equal(await closing.locator('.closing-actions a').count(),4);
 assert.ok(await closing.locator('a[href="./layanan.html#pesan"]').isVisible());assert.ok(await closing.locator('a[href="./layanan.html#kontak"]').isVisible());
 await continuity.goto(services+'#pesan');assert.equal(await design.inputValue(),'halfmile');await design.selectOption('cullet');await continuity.goto(origin+'#closing');await closing.locator('a[href="./layanan.html#pesan"]').click();await continuity.waitForURL('**/layanan.html#pesan');assert.equal(await design.inputValue(),'cullet');
 await design.selectOption('');await continuity.goto(origin+'?design=orbit-timeline#pesan');await continuity.waitForURL('**/layanan.html*');await design.waitFor();assert.equal(await design.inputValue(),'orbit-timeline');assert.ok(await continuity.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 await continuity.close();
 // Closing scene and on-demand material instrument; no extra GPU context on homepage.
 const labProof=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'no-preference'});const labErrors=[];labProof.on('pageerror',e=>labErrors.push(e.message));await labProof.goto(origin+'#closing');await labProof.locator('.closing-actions').scrollIntoViewIfNeeded();await labProof.waitForFunction(()=>document.querySelector('#closing-video').readyState>=2&&!document.querySelector('#closing-video').paused);assert.equal(await labProof.locator('#closing canvas').count(),0);await labProof.screenshot({path:'artifacts/commercial/closing-desktop.png'});assert.equal(await labProof.locator('.workbench-link').count(),0,'retired playground is not part of marketplace');assert.ok(await labProof.locator('#closing a[href="./layanan.html#pesan"]').isVisible());assert.ok(await labProof.locator('.ascension-render').count()<=1);assert.deepEqual(labErrors,[]);await labProof.close();
 // Typography robustness and complete evidence for the atelier release.
 const proof=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
 await proof.goto(origin);
 for(const [width,height] of [[320,720],[390,844],[640,900],[768,1024],[1024,768],[1440,900],[844,390]]){
  await proof.setViewportSize({width,height});
  await proof.evaluate(()=>window.scrollTo(0,0));
  await proof.evaluate(()=>document.fonts.ready);
  await proof.screenshot({path:`artifacts/commercial/full-${width}.png`,fullPage:true});
 }
 for(const width of [320,390]){
  await proof.setViewportSize({width,height:844});
  await proof.goto(origin);for(const section of ['hero','transformasi','desain','dari-cetak','closing'])await proof.locator('#'+section).screenshot({path:`artifacts/commercial/atelier-${width}-${section}.png`});await proof.goto(services);for(const section of ['personal','business','alur','ketentuan','kontak'])await proof.locator('#'+section).screenshot({path:`artifacts/commercial/atelier-${width}-${section}.png`});
 }
 for(const [name,css] of [['text-200','html{font-size:200%}'],['spacing','*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}']]){
  await proof.setViewportSize({width:390,height:844});
  const style=await proof.addStyleTag({content:css});
  await proof.screenshot({path:`artifacts/commercial/${name}-before-assert.png`,fullPage:true});
  const overflow=await proof.evaluate(()=>[...document.querySelectorAll('body *')].filter(e=>{const b=e.getBoundingClientRect();return b.width&&b.right>innerWidth+1&&!e.closest('#exhibition-track')}).map(e=>({tag:e.tagName,cls:e.className,text:e.textContent.slice(0,70),right:e.getBoundingClientRect().right})));
  assert.ok(await proof.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name+' horizontal overflow '+JSON.stringify(overflow));
  await proof.screenshot({path:`artifacts/commercial/${name}.png`,fullPage:true});
  await style.evaluate(el=>el.remove());
 }
 await proof.goto(origin);assert.equal(await proof.locator('#personal,#business,#alur,#ketentuan,#kontak,#pesan').count(),0);assert.equal(await proof.locator('#hero,#transformasi,#desain,#dari-cetak,#closing').count(),5);await proof.close();
 console.log('Commercial browser QA passed');
}finally{await browser.close();}
