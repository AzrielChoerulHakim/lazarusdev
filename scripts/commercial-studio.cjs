const {chromium}=require('playwright'), assert=require('node:assert/strict'),fs=require('node:fs');
const dir=process.env.PROOF||'artifacts/studio';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader']}:{channel:'chrome'});
 const results=[];
 try{
 for(const [width,height] of process.env.VIEWPORT?[process.env.VIEWPORT.split("x").map(Number)]:[[320,720],[390,844],[640,870],[768,1024],[1024,768],[1440,900],[844,390]]){
 const p=await browser.newPage({viewport:{width,height},hasTouch:width<900});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 const url=process.env.SITE||'http://127.0.0.1:4186/lazarusdev/';
 await p.goto(url);await p.evaluate(()=>document.fonts.ready);
 const shot=async(name)=>{
   await p.waitForTimeout(130);
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),width+' overflow '+name);
   await p.screenshot({path:dir+'/'+width+'-'+name+'.jpg',quality:72});
 };
 assert.equal(await p.locator('#tour').count(),1,'Separate stage');
 await p.waitForTimeout(850);await shot('hero');
 assert.equal(await p.locator('.fold canvas').count(),0,'poster before interaction');
 assert.equal(await p.locator('.project-strip a[aria-label], .wordmark[aria-label]').count(),0);
 await p.keyboard.press('Tab');
 await p.waitForFunction(()=>document.querySelector('.fold:is(.metal,.passive)'));
 assert.ok(await p.locator('.fold canvas').count()<=1);
 if(width<400){
  await p.locator('#menu-toggle').tap();await shot('navigation-touch');await p.keyboard.press('Escape');
  assert.equal(await p.locator('#menu-toggle').getAttribute('aria-expanded'),'false');
 }
 const jump=async id=>p.locator('#'+id).evaluate(el=>el.scrollIntoView({behavior:'instant',block:'center'}));
 const tour=p.locator('#tour'),sticky=await tour.evaluate(el=>el.classList.contains('guided'));
 const names=['halfmile','orbit-timeline','shop','wedding'];
 for(const i of [0,1,2,3,2,1,0]){
   if(sticky)await tour.evaluate((el,i)=>scrollTo({top:scrollY+el.getBoundingClientRect().top+(el.offsetHeight-el.firstElementChild.offsetHeight)*(i+.5)/4,behavior:'instant'}),i);
   else await p.locator('[data-slug]').nth(i).click();
   await p.waitForTimeout(110);
   assert.deepEqual(await p.locator('[data-scene]:visible').evaluateAll(es=>es.map(e=>e.dataset.scene)),[names[i]]);
   assert.equal(await p.locator('.credit b').textContent(),['Halfmile','Orbit Timeline','Roti Sore','Nara & Bima'][i]);
   assert.equal(await p.locator('.ticket b').textContent(),'Rp16.000');
   if(i===3){await p.waitForTimeout(1250);await shot('tour')}
 }
 await p.locator('[data-slug=wedding]').click();await p.waitForTimeout(1050);
 assert.equal(await p.locator('#feature').getAttribute('href'),'./wedding/');
 assert.equal(await p.locator('.design-preview[href*="vercel.app"]').count(),7);
 assert.equal(await p.locator('[data-share]:visible').count(),7);
 for(const id of ['live-projects','desain','harga','cara','closing']){
   await jump(id);if(id==='desain')await p.locator('#desain').evaluate(el=>el.scrollIntoView({behavior:'instant'}));
   await shot(id);
   if(id==="desain"&&width<=390)assert.ok((await p.locator(".design-preview").first().boundingBox()).width>width*.8);
 }
 await p.locator('#reel button').nth(1).click();assert.equal(await p.locator('.project-strip a:visible').count(),1);
 if(width<400){
  await p.emulateMedia({reducedMotion:'reduce'});await p.waitForFunction(()=>!document.querySelector('.fold.metal'));await jump('tour');await shot('reduced-motion');
  await p.locator('#benefit').evaluate(el=>el.textContent+=' Portofolio fotografi perjalanan dan dokumenter keluarga.');await shot('long-content');
  await p.addStyleTag({content:'#tour *{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}'});await shot('spacing-override');
  await p.addStyleTag({content:'html{font-size:200%}'});await jump('hero');await shot('text-resize');
 }
 await p.goto(new URL('layanan.html?plan=Premium#pesan',url).href);
 assert.equal(await p.locator('#order-plan').inputValue(),'Premium');
 await p.goto(new URL('wedding/index.html?to=Anisa',url).href);
 assert.equal(await p.locator('main:visible').count(),1);
 assert.equal(await p.locator('#guest').innerText(),'Anisa');await p.locator('#open').click();await p.locator('#letter').waitFor();
 assert.equal(await p.locator('h1:visible').count(),1);
 assert.deepEqual(errors,[]);results.push({width,height,sticky});console.log(width,sticky);await p.close();
 }
 const url=process.env.SITE||'http://127.0.0.1:4186/lazarusdev/';
 const plain=await browser.newPage({javaScriptEnabled:false});
 await plain.goto(url);
 assert.equal(await plain.locator('.design-preview:visible').count(),7);
 assert.equal(await plain.locator('.project-strip a:visible').count(),3);
 await plain.close();
 const page=await browser.newPage({viewport:{width:1024,height:768}});
 await page.goto(url);
 await page.locator('#commission').focus();await page.keyboard.press('Tab');
 assert.equal(await page.evaluate(()=>document.activeElement.hash),'#desain');
 await page.keyboard.press('Enter');await page.waitForURL(u=>u.hash==='#desain');
 await page.setViewportSize({width:844,height:390});
 await page.waitForFunction(()=>!document.querySelector('#tour').classList.contains('guided'));
 await page.setViewportSize({width:390,height:844});
 await page.waitForFunction(()=>document.querySelector('#tour').classList.contains('guided'));
 await page.close();
 fs.writeFileSync(dir+'/verification.json',JSON.stringify({browser:browser.version(),results},null,2)+'\n');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
