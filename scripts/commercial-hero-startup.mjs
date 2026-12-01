import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
const origin=process.env.SITE_ORIGIN||'http://127.0.0.1:4186/lazarusdev/';
mkdirSync('artifacts/commercial',{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
 for(const [width,height] of [[320,568],[360,640],[390,844],[430,932],[844,390],[1440,900]]){
  const mobile=width<=950,page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,reducedMotion:'no-preference',deviceScaleFactor:mobile?2:1});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  let gate,threeGate;await page.route('**/three.min.js',route=>{threeGate=route});
  await page.route('**/hero-load-gate.png',route=>{gate=route});
  await page.route(origin,async route=>{const response=await route.fetch();const body=(await response.text()).replace('<body>','<body><img src="./hero-load-gate.png" alt="" width="1" height="1" style="position:absolute;opacity:0;pointer-events:none">');await route.fulfill({response,body})});
  await page.goto(origin,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>document.querySelector('.rebirth-field').dataset.engine==='pending');assert.equal(await page.locator('#rebirth-core').isVisible(),false,'never display 2D while WebGL loads');assert.equal(await page.locator('.core-fallback').isVisible(),false,'never display flat mark during startup');assert.equal(await page.locator('.ascension-render').count(),0);assert.ok(threeGate);await threeGate.continue();
  await page.waitForFunction(()=>document.querySelector('.rebirth-field').classList.contains('webgl-ready'),null,{timeout:20000});
  const state=await page.evaluate(()=>{const host=document.querySelector('.rebirth-field'),canvas=host.querySelector('.ascension-render');return {scroll:scrollY,ready:document.readyState,engine:host.dataset.engine,scene:canvas?.dataset.scene,progress:Number(canvas?.dataset.progress),pixels:canvas?.width*canvas?.height,overflow:document.documentElement.scrollWidth>innerWidth+1}});
  assert.equal(state.scroll,0,'cold start must not need scroll');assert.notEqual(state.ready,'complete','WebGL must precede unrelated window.load');assert.equal(state.engine,'webgl');assert.equal(state.scene,'hero');assert.equal(state.progress,0);assert.ok(state.pixels>0);assert.equal(state.overflow,false);assert.equal(await page.locator('#rebirth-core').isVisible(),false);assert.equal(await page.locator('.rebirth-field .ascension-render').isVisible(),true);assert.equal(await page.locator('.threshold-relay').count(),0);assert.ok(gate,'unrelated resource is pending');
  await gate.fulfill({status:204,body:''});await page.waitForLoadState('load');
  await page.screenshot({path:'artifacts/commercial/cold-hero-'+width+'x'+height+'.png'});
  assert.deepEqual(errors,[]);console.log('COLD HERO PASS',width,height,JSON.stringify(state));await page.close();
 }
 const deep=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'no-preference'});const deepReq=[];deep.on('request',r=>deepReq.push(r.url()));await deep.goto(origin+'#transformasi');await deep.evaluate(()=>document.fonts.ready);await deep.waitForFunction(()=>document.querySelector('.mobile-material').parentElement.classList.contains('material-painted')||document.querySelectorAll('.story-visual.material-painted').length>0);assert.ok(!deepReq.some(u=>u.includes('three.min.js')),'mobile direct story must not load hero GPU');await deep.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));await deep.waitForFunction(()=>document.querySelector('.rebirth-field').dataset.engine==='webgl',null,{timeout:20000});assert.equal(await deep.evaluate(()=>scrollY),0);await deep.close();
 const fallback=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'no-preference'});
 await fallback.route('**/three.min.js',r=>r.abort());await fallback.goto(origin);await fallback.waitForFunction(()=>document.querySelector('.rebirth-field').dataset.engine==='canvas');assert.equal(await fallback.locator('.hero-art').evaluate(e=>e.classList.contains('core-ready')),true);await fallback.close();
 const reduced=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});const req=[];reduced.on('request',r=>req.push(r.url()));await reduced.goto(origin);await reduced.waitForFunction(()=>document.querySelector('.rebirth-field').dataset.engine==='canvas');assert.ok(!req.some(u=>u.includes('three.min.js')));await reduced.close();
}finally{await browser.close()}
