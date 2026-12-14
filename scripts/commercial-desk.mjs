import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
import sharp from 'sharp';
const origin=process.env.SITE_ORIGIN||'http://127.0.0.1:4186/';
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
mkdirSync('artifacts/commercial/desk',{recursive:true});
const failures=[],check=(v,m)=>{if(!v)failures.push(m)};
const cases=[[320,568,2,true],[320,720,2,true],[390,667,2,true],[390,731,2,true],[390,844,2.75,true],[430,932,3,true],[640,900,2,true],[768,1024,2,true],[844,390,2,true],[1024,600,1,false],[1024,768,1,false],[1366,768,1,false],[1440,900,1,false],[2560,1080,1,false]];
const measure=p=>p.evaluate(()=>{const run=document.querySelector('.desk-run'),pin=run.querySelector('.desk-pin'),section=document.querySelector('#dari-cetak'),a=[...run.querySelectorAll('[data-print-case]')],active=a.find(e=>e.hasAttribute('data-desk-active')),b=e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height,r.right,r.bottom]},visible=e=>getComputedStyle(e).visibility==='visible'&&e.getBoundingClientRect().width>0;return{mode:run.dataset.desk||'static',view:run.dataset.deskView,progress:Number(run.dataset.deskProgress),offset:Number(run.dataset.deskOffset),cloud:b(pin.querySelector('.desk-atmosphere')),cloudMotion:['::before','::after'].map(p=>{const s=getComputedStyle(pin.querySelector('.desk-atmosphere'),p);return {transform:s.transform,play:s.animationPlayState,name:s.animationName}}),scroll:scrollY,planeBounds:b(pin.querySelector('.desk-plane')),closing:b(document.querySelector('#closing')),pin:b(pin),run:b(run),section:b(section),header:parseFloat(getComputedStyle(pin).top)||0,travel:(run.offsetHeight-pin.offsetHeight)/3.8,active:active?.dataset.printCase,phase:active?.dataset.printPhase,demoProgress:active?.style.getPropertyValue('--print-progress'),bg:getComputedStyle(pin).backgroundImage,art:getComputedStyle(pin.querySelector('.desk-plane')).backgroundImage,plane:getComputedStyle(pin.querySelector('.desk-plane')).transform,window:getComputedStyle(pin.querySelector('.desk-window')).transform,frame:active?b(active.querySelector('.print-copy')):null,scene:active?b(active.querySelector('.print-scene')):null,stage:active?b(active.querySelector('.print-stage')):null,copyFits:active?active.querySelector('.print-copy').scrollHeight<=active.querySelector('.print-copy').clientHeight+2:true,sticky:[...run.querySelectorAll('*')].filter(e=>getComputedStyle(e).position==='sticky').length,activeCount:a.filter(e=>e.hasAttribute('data-desk-active')).length,parked:a.filter(e=>e.hasAttribute('data-parked')).length,papers:a.map(e=>({parked:e.hasAttribute('data-parked'),rect:b(e.querySelector('.print-physical')),paper:b(e.querySelector('.print-physical>div')),qrRect:b(e.querySelector('.print-qr')),visible:visible(e.querySelector('.print-qr')),copyInert:e.querySelector('.print-copy').inert,trackInert:e.querySelector('.print-stage-track').inert,qr:e.querySelector('.print-qr').tagName,phone:e.querySelector('.print-phone').tagName,img:e.querySelector('.print-qr img').naturalWidth})),overflow:document.documentElement.scrollWidth-innerWidth}});
const captured=[];
async function shot(p,n){const png=await p.screenshot({path:'artifacts/commercial/desk/'+n+'.png',scale:'css'});if(['320-intro0','320-intro1','320-demo0','390-intro0','390-intro1','390-demo0','1440-intro0','1440-intro1','1440-demo0','1440-mid1'].includes(n)){const jpg=await sharp(png).resize({width:720,height:850,fit:'inside',withoutEnlargement:true}).jpeg({quality:65}).toBuffer();captured.push([n,jpg.toString('base64')]);}return png}
const dist=(a,b)=>Math.hypot(a[0]+a[2]/2-b[0]-b[2]/2,a[1]+a[3]/2-b[1]-b[3]/2);
try{
for(const [w,h,dpr,mobile] of cases){
 const p=await browser.newPage({viewport:{width:w,height:h},deviceScaleFactor:dpr,isMobile:mobile,hasTouch:mobile,reducedMotion:'no-preference'});
 const errors=[],failed=[];p.on('pageerror',e=>errors.push(e.message));p.on('requestfailed',r=>{if(r.url().includes('/assets/world/desk/'))failed.push(r.url())});await p.goto(origin+'#dari-cetak',{waitUntil:'load'});await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
 check(await p.locator('#dari-cetak .print-head,#dari-cetak .print-cue,#dari-cetak .print-type,#dari-cetak .print-tail,#dari-cetak a').count()===0,w+' no redundant captions');
 const run=p.locator('.desk-run');const start=await run.evaluate(e=>e.getBoundingClientRect().top+scrollY);let d=await measure(p),top=d.header,travel=d.travel;
 await p.evaluate(y=>scrollTo({top:y,behavior:'instant'}),start-top);await p.waitForTimeout(180);d=await measure(p);console.log('R19 INITIAL '+JSON.stringify({w,h,...d}));
 check(d.overflow<=1,w+' page overflow');const art=w<=950&&w<h?'desk-mobile.webp':'desk-desktop.webp';check((d.mode==='on'?d.art:d.bg).includes(art),w+' native composition');
 check(d.papers.every(a=>a.qr==='SPAN'&&a.phone==='DIV'),w+' specimens are not interactive');
 if([320,390,430,768,1024,1440].includes(w)&&h>=720)check(d.mode==='on',w+' expected pinned stage');
 if(d.mode==='on'){
  check(d.travel>=474,w+' slower travel');check(d.sticky===1,w+' one sticky');const initial=d.pin;let captionRect=null;const scroll=async u=>{await p.evaluate(y=>scrollTo({top:Math.round(y),behavior:'instant'}),start-top+u*travel);await p.waitForFunction(u=>Math.abs(Number(document.querySelector('.desk-run').dataset.deskOffset)-u)<.004,u,{timeout:5000});return measure(p)};
  const intro=[];
  for(const [k,u] of [[0,0],[1,.79],[2,.4],[3,.08],[4,.79]]){
   d=await scroll(u);intro.push(d);
   check(d.view==='intro'&&d.parked===3&&d.activeCount===0&&d.papers.every(x=>x.copyInert&&x.trackInert),w+' 3 live parked papers '+u);check(d.papers.every(a=>a.visible&&a.qrRect[2]>14&&a.qrRect[3]>10),w+' QR visible '+u);check(d.papers.every(a=>a.paper[0]>=-2&&a.paper[4]<=w+2&&a.paper[1]>=top-2&&a.paper[5]<=h+2),w+' paper bounds '+u);check(Math.abs(d.pin[1]-top)<2&&d.pin[5]>=h-2,w+' full stable pin '+u);
   if(k===0||k===1)await shot(p,w+'-intro'+k);
   console.log('R19 INTRO '+JSON.stringify({w,h,u,progress:d.progress,papers:d.papers.map(x=>x.paper),plane:d.plane,window:d.window}));
  }
  check(intro[0].papers.every((x,i)=>x.qrRect[2]>intro[1].papers[i].qrRect[2]),w+' camera pulls back');
  check(intro[1].papers.every((x,i)=>dist(x.paper,intro[4].papers[i].paper)<2),w+' reverse deterministic');
  for(let i=0;i<3;i++){
   const name=['cv','kartu','brosur'][i];const begin=await scroll(.8+i+.01),before=await scroll(.8+i+.155),after=await scroll(.8+i+.165);
   check(begin.active===name&&begin.parked===3,w+' begins lift '+name);
   check(before.papers[i].parked&&after.papers[i].parked===false,w+' single original figure handoff '+name);
   const jump=dist(before.papers[i].paper,after.papers[i].paper);console.log('R19 HANDOFF '+JSON.stringify({w,name,before:before.offset,after:after.offset,jump,from:before.papers[i].paper,to:after.papers[i].paper}));check(jump<12,w+' no teleport '+name+' '+jump.toFixed(2));
   for(const [label,t,phase] of [['start',.18,'0'],['zoom',.34,'1'],['end',i===2?.95:.65,'3']]){
    d=await scroll(.8+i+t);check(d.view==='demo'&&d.active===name&&d.activeCount===1,w+' active '+name+' '+t);check(d.phase===phase,w+' phase '+name+' '+t+' '+d.phase);check(d.parked===2,w+' other objects stay parked');if(captionRect)check(d.frame.every((v,k)=>Math.abs(v-captionRect[k])<=1),w+' stable description panel');else captionRect=d.frame;check(d.copyFits,w+' copy fits');check(d.frame[1]>=d.planeBounds[5]+10,w+' caption below full artwork '+name+' '+JSON.stringify({frame:d.frame,plane:d.planeBounds}));check(d.stage[5]<=d.pin[5]+1,w+' stage fits');check(d.frame[4]<=w+1&&d.frame[5]<=d.pin[5]+1,w+' frame fits');check(d.frame[4]<=d.scene[0]+1||d.frame[0]>=d.scene[4]-1||d.frame[1]>=d.scene[5]-1||d.frame[5]<=d.scene[1]+1,w+' text/scene not overlap');check(d.papers.filter(x=>!x.copyInert).length===1,w+' active accessible copy only');
    if(i===0&&label==='end')await shot(p,w+'-demo0');if(i===1&&label==='zoom')await shot(p,w+'-mid1');
    console.log('R19 DEMO '+JSON.stringify({w,h,i,t,phase:d.phase,parked:d.parked,scene:d.scene,frame:d.frame,copyFits:d.copyFits}));
   }
  }
  const rest=await scroll(3.8);check(Math.abs(rest.section[5]-rest.closing[1])<=2,w+' contiguous desk and Closing');
  check(Math.abs(rest.cloud[1]-rest.pin[1]-Math.max(0,Math.min(rest.planeBounds[5]-rest.pin[1],rest.pin[3]-Math.min(96,rest.pin[3]*.12))))<=2,w+' cloud anchor at painted apron');
  if(w===390){
   // CSS playState can be running before the compositor resolves startTime.
   // Require both actual timelines and both painted transforms to advance.
   const clouds=async (live,previous=null)=>{
    const result=await p.waitForFunction(({live,previous})=>{
     const bank=document.querySelector('.desk-atmosphere'),run=bank.closest('.desk-run');
     if(run.hasAttribute('data-cloud-live')!==live)return false;
     const layers=bank.getAnimations({subtree:true});
     const sample=['::before','::after'].map((pseudo,i)=>{
      const css=getComputedStyle(bank,pseudo),a=layers.find(x=>x.animationName===css.animationName);
      if(!a||a.pending||a.currentTime==null||a.playState!==(live?'running':'paused')||a.playState!==css.animationPlayState)return null;
      if(previous&&(a.currentTime<=previous[i].time||css.transform===previous[i].transform))return null;
      return {name:a.animationName,time:a.currentTime,transform:css.transform};
     });
     return sample.every(Boolean)&&sample[0].name!==sample[1].name?sample:false;
    },{live,previous},{timeout:5000}).catch(async error=>{
     console.error('CLOUD_TIMEOUT',{w,h,live,previous,state:await measure(p)});throw error;
    });
    const sample=await result.jsonValue();await result.dispose();return sample;
   };
   const moving=await clouds(true),before=await measure(p);await p.waitForTimeout(850);await clouds(true,moving);const after=await measure(p);
   check(before.scroll===after.scroll&&before.offset===after.offset&&before.demoProgress===after.demoProgress&&dist(before.scene,after.scene)<.5&&dist(before.frame,after.frame)<.5,w+' stationary demo geometry');
   check(before.cloudMotion.every((x,i)=>x.play==='running'&&x.transform!==after.cloudMotion[i].transform),w+' both clouds move at rest');await shot(p,w+'-idle-cloud');
   for(let cycle=1;cycle<=10;cycle++){
    await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
    const paused=await clouds(false);await p.waitForTimeout(250);assert.deepEqual(await clouds(false),paused,'offscreen pause');
    await scroll(3.8);const resumed=await clouds(true),later=await clouds(true,resumed);
    assert.ok(later.every((x,i)=>x.time>paused[i].time&&x.transform!==resumed[i].transform),'both clouds resume');
    console.log('CLOUD_RESUME',w,h,cycle,JSON.stringify({paused,resumed,later}));
   }
   await p.evaluate(()=>document.querySelector('#open-design-lab').click());
   await clouds(false);await p.keyboard.press('Escape');await clouds(true,await clouds(true));
   // Simulated visibility transition, independent of headless window management.
   await p.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'))});
   await clouds(false);
   await p.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))});
   await clouds(true,await clouds(true));
  }
  const reverse=await scroll(3.75);check(Math.abs(reverse.cloud[1]-rest.cloud[1])<=2&&reverse.active==='brosur'&&reverse.phase==='3',w+' reverse preserves anchor');
  d=await scroll(.01);check(d.view==='intro'&&d.parked===3,w+' reverse to overhead');
  if(w===390){await p.setViewportSize({width:w,height:h+88});await p.waitForTimeout(250);d=await measure(p);check(d.mode==='on'&&d.pin[5]>=h+88-2,'expanded viewport coverage');}
 }else{check(d.sticky===0&&d.papers.every(x=>!x.copyInert&&!x.trackInert),w+' static accessible');await p.locator('#dari-cetak').screenshot({path:'artifacts/commercial/desk/'+w+'-static.png',scale:'css'});}
 check(!errors.length,w+' runtime '+errors.join(','));check(!failed.length,w+' art requests '+failed.join(','));await p.close();
}
for(const reducedMotion of ['reduce']){const p=await browser.newPage({viewport:{width:390,height:844},reducedMotion});await p.goto(origin+'#dari-cetak');const d=await measure(p);check(d.mode==='static'&&d.sticky===0&&d.papers.every(x=>!x.copyInert&&!x.trackInert),'reduced motion all examples');check(await p.locator('.print-qr:visible').count()===3,'all QR fallback');check(await p.locator('.desk-atmosphere:visible').count()===1&&d.cloudMotion.every(x=>x.name==='none'),'reduced motion static cloud bank');await p.close()}
// Visual-only mode: physical and digital specimens remain noninteractive, including no-JS fallback.
const nojs=await browser.newPage({viewport:{width:390,height:844},javaScriptEnabled:false});await nojs.goto(origin+'#dari-cetak');check(await nojs.locator('#dari-cetak a').count()===0,'no demo navigation without JS');check(await nojs.locator('.print-copy:visible').count()===3&&await nojs.locator('.print-qr:visible').count()===3,'all descriptions and specimens no JS');await nojs.close();
console.log('R19 RESULTS '+JSON.stringify(failures));for(const [n,b64] of captured)for(let i=0;i<b64.length;i+=3000)console.log('R19_PROOF '+n+' '+b64.slice(i,i+3000));assert.deepEqual(failures,[]);
}finally{await browser.close()}
