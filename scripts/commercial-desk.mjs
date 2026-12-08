import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import jsQR from 'jsqr';
import {mkdirSync,readFileSync} from 'node:fs';
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const root=process.env.SITE_ORIGIN||'http://127.0.0.1:4186/';mkdirSync('artifacts/desk',{recursive:true});
const slugs=['cv','kartu','brosur'];
for(const slug of slugs){const {data,info}=await sharp(readFileSync('assets/brand/qr-'+slug+'.svg')).resize(512,512,{kernel:'nearest'}).ensureAlpha().raw().toBuffer({resolveWithObject:true});const qr=jsQR(new Uint8ClampedArray(data),info.width,info.height);assert.ok(qr?.data.includes('/contoh/'+slug+'.html'),'actual QR payload '+slug+' '+qr?.data);}
try{
for(const [width,height] of [[320,568],[320,720],[390,844],[430,932],[640,900],[768,1024],[844,390],[1024,768],[1440,900]]){
const p=await browser.newPage({viewport:{width,height},reducedMotion:'no-preference'});const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(root+'#dari-cetak');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
const desk=p.locator('#dari-cetak'),pin=desk.locator('.desk-pin'),track=desk.locator('.desk-scroll'),mode=await track.getAttribute('data-desk-motion');assert.equal(await desk.locator('[data-print-case]').count(),3);
assert.deepEqual(await desk.locator('.print-qr').evaluateAll(a=>a.map(x=>new URL(x.href).pathname)),slugs.map(s=>'/contoh/'+s+'.html'));
assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
const art=await pin.evaluate(e=>getComputedStyle(e).backgroundImage);assert.ok(art.includes(width<=950&&!(width>height&&height<=550)?'desk-mobile.webp':'desk-desktop.webp'));
if(width===390||width===430||width===1440||width===1024)assert.equal(mode,'on','standard viewport should pin '+width);
if(mode==='on'){
let last=null;
for(const [i,q] of [[0,.05],[0,.45],[0,.96],[1,.05],[1,.96],[2,.05],[2,.96],[1,.45],[0,.05]]){
 await track.evaluate((e,[i,q])=>{const pin=e.querySelector('.desk-pin'),top=parseFloat(getComputedStyle(pin).top)||0;scrollTo({top:scrollY+e.getBoundingClientRect().top-top+(e.offsetHeight-pin.offsetHeight)*(i+q)/3,behavior:'instant'})},[i,q]);await p.waitForFunction(([i,q])=>{const el=document.querySelector('[data-print-case][data-desk-active]');return el?.dataset.printCase===['cv','kartu','brosur'][i]&&Math.abs(parseFloat(el.style.getPropertyValue('--print-progress'))-q)<.02},[i,q]);
 const g=await pin.evaluate(e=>{const a=e.getBoundingClientRect(),c=e.querySelector('[data-desk-active]'),b=c.querySelector('.print-shot').getBoundingClientRect(),s=c.querySelector('.print-scene').getBoundingClientRect(),copy=c.querySelector('.print-copy').getBoundingClientRect();return{pin:[a.x,a.y,a.width,a.height],scene:[s.x,s.y,s.width,s.height],shotBottom:b.bottom,copyBottom:copy.bottom,headerBottom:e.querySelector('.print-head').getBoundingClientRect().bottom,sceneTop:s.top,visible:e.querySelectorAll('[data-desk-active]').length,childSticky:[...e.querySelectorAll('*')].filter(n=>getComputedStyle(n).position==='sticky').length,phase:c.dataset.printPhase,frameBottom:a.bottom,overflow:document.documentElement.scrollWidth-innerWidth};});
 assert.equal(g.visible,1);assert.equal(g.childSticky,0);assert.ok(g.shotBottom<=height+1,'content within viewport '+JSON.stringify(g));assert.ok(g.headerBottom<=g.sceneTop+2,'heading not on objects '+JSON.stringify(g));assert.ok(g.frameBottom>=height-2,'background covers viewport '+JSON.stringify(g));assert.equal(g.overflow,0);assert.equal(g.phase,q<.12?'0':q<.60?'1':q<.85?'2':'3');if(last)assert.ok(g.pin.every((v,i)=>Math.abs(v-last.pin[i])<2)&&g.scene.every((v,i)=>Math.abs(v-last.scene[i])<2),'stable coordinates');else last=g;
 if(q===.05||q===.96)await p.screenshot({path:'artifacts/desk/'+width+'-'+i+'-'+q+'.png'});
}
await desk.locator('[data-desk-pick="2"]').click();await p.waitForFunction(()=>document.querySelector('[data-print-case][data-desk-active]').dataset.printCase==='brosur');
if(width===390){await p.setViewportSize({width,height:932});await p.waitForTimeout(250);assert.equal(await track.getAttribute('data-desk-motion'),'on');assert.equal(await pin.evaluate(e=>e.getBoundingClientRect().height>=innerHeight-2),true);}
}else{assert.equal(await desk.locator('.print-qr:visible').count(),3);assert.equal(await desk.locator('.print-phone:visible').count(),3);await desk.screenshot({path:'artifacts/desk/'+width+'-static.png'});}
assert.deepEqual(errors,[]);console.log('DESK PASS '+width+'x'+height+' '+(mode||'static'));await p.close();
}
for(const mode of ['reduce','nojs']){const p=await browser.newPage({viewport:{width:390,height:844},reducedMotion:mode==='reduce'?'reduce':'no-preference',javaScriptEnabled:mode!=='nojs'});await p.goto(root+'#dari-cetak');assert.equal(await p.locator('.desk-scroll').getAttribute('data-desk-motion'),null);assert.equal(await p.locator('#dari-cetak .print-qr:visible').count(),3);assert.equal(await p.locator('#dari-cetak .print-phone:visible').count(),3);await p.close();}
}finally{await browser.close()}
