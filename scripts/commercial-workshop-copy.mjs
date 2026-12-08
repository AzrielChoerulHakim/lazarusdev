import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
for(const [width,height] of [[320,720],[390,844],[1440,900]]){
 const page=await browser.newPage({viewport:{width,height},reducedMotion:'no-preference'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(process.env.SITE_ORIGIN||'http://127.0.0.1:4186/');await page.evaluate(()=>document.fonts.ready);
 const frame=page.locator('.workshop-reading');
 const seek=async i=>{await page.evaluate(i=>{const r=document.querySelectorAll('.story-beat')[i].getBoundingClientRect(),mobile=document.documentElement.classList.contains('birth-pinned'),stage=document.querySelector('.story-stage').getBoundingClientRect(),top=mobile?Math.min(stage.height,innerHeight):document.querySelector('.mast').getBoundingClientRect().height;window.scrollTo({top:scrollY+r.top+r.height/2-(top+(innerHeight-top)*.46),behavior:'instant'})},i);await page.waitForFunction(i=>document.querySelector('.workshop-reading').dataset.phase===String(i+1),i)};
 const settled=async i=>{await page.waitForFunction(i=>{const f=document.querySelector('.workshop-reading'),nodes=[...f.children];return f.dataset.phase===String(i+1)&&nodes.every((n,j)=>n.getAnimations().length===0&&(getComputedStyle(n).visibility==='visible')===(j===i+1))},i);};
 await seek(0);await settled(0);
 const geometry=()=>page.evaluate(()=>['.workshop-pin','.atelier-workshop-world','.story-screen','.workshop-reading'].map(s=>{const r=document.querySelector(s).getBoundingClientRect();return [r.x,r.y,r.width,r.height]}));
 const initial=await geometry();
 for(const [i,d] of [[1,5],[2,5],[1,-5],[0,-5]]){
  // Capture the real browser animation at creation, not a timing-sensitive screenshot.
  await page.evaluate(()=>{window.__copyAnimations=[];const f=document.querySelector('.workshop-reading');for(const n of f.children){n.animate=function(frames,options){window.__copyAnimations.push({frames,options});return Element.prototype.animate.call(this,frames,options)}}});
  await seek(i);const motions=await page.evaluate(()=>window.__copyAnimations);assert.ok(motions.some(m=>m.options.duration===260&&m.frames[0].transform==='translateY('+d+'px)'),'incoming direction '+JSON.stringify(motions));assert.ok(motions.some(m=>m.options.duration===140&&m.frames[1].transform==='translateY('+(-d)+'px)'),'outgoing direction');await settled(i);const actual=await geometry();assert.ok(actual.flat().every((v,k)=>Math.abs(v-initial.flat()[k])<2),'fixed scene geometry');
 }
 await seek(2);await seek(0);await seek(1);await settled(1);
 await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>getComputedStyle(document.querySelector('.workshop-reading')).display==='none');assert.equal(await page.locator('.story-visual:visible').count(),3);
 assert.deepEqual(errors,[]);await page.close();console.log('Workshop dissolve forward/reverse/rapid/reduced-motion PASS '+width);
}
}finally{await browser.close()}
