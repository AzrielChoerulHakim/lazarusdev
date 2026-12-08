import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
import sharp from 'sharp';
const origin=process.env.SITE_ORIGIN||'http://127.0.0.1:4186/';
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
mkdirSync('artifacts/desk',{recursive:true});
const failures=[];
const check=(v,m)=>{if(!v)failures.push(m)};
const cases=[[320,568,2,true],[320,720,2,true],[390,844,2.75,true],[430,932,3,true],[768,1024,2,true],[844,390,2,true],[1024,768,1,false],[1440,900,1,false]];
const measure=p=>p.evaluate(()=>{const run=document.querySelector('.desk-run'),pin=run.querySelector('.desk-pin'),head=pin.querySelector('.print-head'),section=document.querySelector('#dari-cetak'),a=[...run.querySelectorAll('[data-print-case]')],active=a.find(e=>e.hasAttribute('data-desk-active')),b=e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height,r.right,r.bottom]};return{mode:run.dataset.desk||'static',pin:b(pin),run:b(run),section:b(section),head:b(head),header:parseFloat(getComputedStyle(pin).top)||0,travel:(run.offsetHeight-pin.offsetHeight)/3,active:active?.dataset.printCase,phase:active?.dataset.printPhase,progress:active?.style.getPropertyValue('--print-progress'),bg:getComputedStyle(pin).backgroundImage,size:getComputedStyle(pin).backgroundSize,frame:active?b(active.querySelector('.print-copy')):null,scene:active?b(active.querySelector('.print-scene')):null,stage:active?b(active.querySelector('.print-stage')):null,copyFits:active?active.querySelector('.print-copy').scrollHeight<=active.querySelector('.print-copy').clientHeight+2:true,sticky:[...run.querySelectorAll('*')].filter(e=>getComputedStyle(e).position==='sticky').length,activeCount:a.filter(e=>e.hasAttribute('data-desk-active')).length,visibleLinks:a.map(e=>({inert:e.inert,href:e.querySelector('.print-direct').getAttribute('href'),qr:e.querySelector('.print-qr').getAttribute('href'),image:e.querySelector('.print-qr img').naturalWidth})),overflow:document.documentElement.scrollWidth-innerWidth}});
try{
for(const [w,h,dpr,mobile] of cases){
 const p=await browser.newPage({viewport:{width:w,height:h},deviceScaleFactor:dpr,isMobile:mobile,hasTouch:mobile,reducedMotion:'no-preference'});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(origin+'#dari-cetak',{waitUntil:'load'});await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(450);
 const run=p.locator('.desk-run');await run.evaluate(e=>scrollTo({top:e.getBoundingClientRect().top+scrollY- (parseFloat(getComputedStyle(e.querySelector('.desk-pin')).top)||0),behavior:'instant'}));await p.waitForTimeout(250);
 let d=await measure(p);console.log('DESK INITIAL '+JSON.stringify({w,h,...d}));
 check(d.overflow<=1,w+' page overflow');check(d.bg.includes(w<=950&&w<h?'desk-mobile.webp':'desk-desktop.webp'),w+' correct composition');
 check(d.visibleLinks.every((a,i)=>a.href===['./contoh/cv.html','./contoh/kartu.html','./contoh/brosur.html'][i]&&a.qr===a.href),w+' QR targets unchanged');
 if((w===390||w===430||w===1440)&&d.mode!=='on')failures.push(w+' expected shared sticky stage');
 if(d.mode==='on'){
  check(d.sticky===1,w+' one sticky');const start=await run.evaluate(e=>e.getBoundingClientRect().top+scrollY),travel=d.travel,top=d.header,initial=d.pin;
  for(const [i,t] of [[0,.05],[0,.45],[0,.95],[1,.05],[1,.45],[1,.95],[2,.05],[2,.45],[2,.95],[1,.5],[0,.05]]){
   await p.evaluate(y=>scrollTo({top:y,behavior:'instant'}),start-top+(i+t)*travel);await p.waitForTimeout(300);d=await measure(p);
   const name=['cv','kartu','brosur'][i],phase=t<.12?'0':t<.60?'1':t<.85?'2':'3';
   check(d.active===name&&d.activeCount===1,w+' active '+name+' '+t+' '+d.active);check(d.phase===phase,w+' phase '+name+' '+t+' '+d.phase);
   check(d.copyFits,w+' text fits');check(d.pin[1]>=top-2&&Math.abs(d.pin[1]-top)<2,w+' stable pin '+d.pin[1]);check(d.pin[5]>=h-2,w+' full pin height');check(d.stage[5]<=d.pin[5]+1,w+' stage within pin');check(d.frame[4]<=w+1&&d.frame[5]<=d.pin[5]+1,w+' frame inside');check(d.frame[4]<=d.scene[0]+1||d.frame[0]>=d.scene[4]-1||d.frame[1]>=d.scene[5]-1||d.frame[5]<=d.scene[1]+1,w+' frame and scene non-overlap');check(d.visibleLinks.filter(x=>!x.inert).length===1,w+' one accessible chapter');
   if(t===.05||t===.95){await p.screenshot({path:'artifacts/desk/'+w+'-'+name+'-'+t+'.png',scale:'css'});}
   console.log('DESK STATE '+JSON.stringify({w,h,i,t,...d}));
  }
  if(w===390){await p.setViewportSize({width:w,height:h+88});await p.waitForTimeout(500);d=await measure(p);check(d.mode==='on'&&d.pin[5]>=h+88-2,'expanded toolbar coverage');}
 }else{check(d.sticky===0&&d.visibleLinks.every(x=>!x.inert),w+' static accessible');await p.locator('#dari-cetak').screenshot({path:'artifacts/desk/'+w+'-static.png',scale:'css'});}
 check(errors.length===0,w+' runtime errors '+errors.join(','));await p.close();
}
const p=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});await p.goto(origin+'#dari-cetak');await p.waitForTimeout(300);const d=await measure(p);check(d.mode==='static'&&d.sticky===0&&d.visibleLinks.every(x=>!x.inert),'reduced-motion fallback');check(await p.locator('.print-qr:visible').count()===3,'all real QRs in fallback');await p.close();
const nojs=await browser.newPage({viewport:{width:390,height:844},javaScriptEnabled:false});await nojs.goto(origin+'#dari-cetak');check(await nojs.locator('.print-direct:visible').count()===3,'all direct links without JS');await nojs.close();
console.log('DESK RESULTS '+JSON.stringify(failures));assert.deepEqual(failures,[]);
}finally{await browser.close()}
