import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
const browser=await chromium.launch({channel:'chrome',args:['--no-sandbox']});
try{
 await mkdir('artifacts/camera',{recursive:true});
 for(const [width,height] of [[320,720],[390,844],[1440,900],[844,390]]){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,reducedMotion:'no-preference'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:4186/camera-preview.html');await page.waitForFunction(()=>document.documentElement.classList.contains('ready')&&document.querySelector('canvas').dataset.progress);
  const results=[];
  for(const p of [0,.22,.4,.6,.8,1,.8,.6,.4,.22,0]){
   await page.evaluate(p=>{const t=document.getElementById('track'),s=document.getElementById('stage');scrollTo({top:Math.round((t.offsetHeight-s.offsetHeight)*p),behavior:'instant'})},p);
   await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   const actual=await page.locator('canvas').getAttribute('data-progress');assert.ok(Math.abs(Number(actual)-p)<.006,'native progress '+actual+' '+p);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   const shot=await page.screenshot({type:'jpeg',quality:68});const name=width+'-'+String(p).replace('.','_');if(!results.some(x=>x.p===p)){await writeFile('artifacts/camera/'+name+'.jpg',shot);const b64=shot.toString('base64');for(let i=0;i<b64.length;i+=2800)console.log('CAMERA_PROOF '+name+' '+b64.slice(i,i+2800));}
   results.push({p,actual});
  }
  await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.documentElement.classList.contains('ready'));assert.equal(await page.locator('canvas').isVisible(),false);assert.ok(await page.locator('#hero').isVisible()&&await page.locator('#workshop').isVisible());assert.deepEqual(errors,[]);await page.close();
 }
}finally{await browser.close()}
