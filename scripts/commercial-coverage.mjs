import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {mkdirSync} from 'node:fs';
const origin=process.env.SITE_ORIGIN||'http://127.0.0.1:4186/lazarusdev/';
mkdirSync('artifacts/commercial/coverage',{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const cases=[[1024,600],[1366,600],[1366,720],[1366,768],[1440,900],[1920,1080],[2560,1080],[3440,1440],[390,844],[768,1024],[844,390]];
try{
for(const [width,height] of cases){
 const page=await browser.newPage({viewport:{width,height},reducedMotion:'no-preference'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(origin,{waitUntil:'load'});await page.evaluate(()=>document.fonts.ready);
 const settle=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 const shot=async name=>{if([1366,1440,2560,390].includes(width))await page.screenshot({path:'artifacts/commercial/coverage/'+width+'-'+height+'-'+name+'.png',scale:'css'});};
 for(const id of ['hero','transformasi','desain','dari-cetak','closing']){
  await page.evaluate(id=>{const e=document.getElementById(id);scrollTo({top:scrollY+e.getBoundingClientRect().top,behavior:'instant'})},id);await settle();
  const state=await page.evaluate(id=>{const e=document.getElementById(id),b=e.getBoundingClientRect(),w=document.documentElement.clientWidth;return{left:b.left,right:b.right,w,overflow:document.documentElement.scrollWidth-w}},id);
  assert.ok(state.left<=1&&state.right>=state.w-1&&state.overflow<=1,JSON.stringify({width,height,id,state}));await shot(id);
 }
 const work=await page.evaluate(()=>{const p=document.querySelector('.workshop-pin'),a=p.querySelector('.atelier-workshop-world'),s=p.querySelector('.story-screen'),r=p.querySelector('.workshop-reading'),b=e=>e.getBoundingClientRect(),on=document.documentElement.classList.contains('scroll-enhanced')&&!document.documentElement.classList.contains('birth-static');return{on,p:b(p).toJSON(),a:b(a).toJSON(),s:b(s).toJSON(),r:b(r).toJSON()};});
 if(work.on){assert.ok(work.a.left<=work.p.left+1&&work.a.right>=work.p.right-1,'Workshop width '+JSON.stringify(work));assert.ok(work.s.top>=work.p.top-1&&work.s.bottom<=work.p.bottom+1,'Workshop portal '+JSON.stringify(work));assert.ok(work.r.left>=work.p.left-1&&work.r.right<=work.p.right+1&&work.r.top>=work.p.top-1&&work.r.bottom<=work.p.bottom+1,'Workshop reading '+JSON.stringify(work));}
 const desk=await page.evaluate(()=>{const r=document.querySelector('.desk-run'),p=r.querySelector('.desk-pin');return{on:r.dataset.desk==='on',start:r.getBoundingClientRect().top+scrollY-(parseFloat(getComputedStyle(p).top)||0),travel:r.offsetHeight-p.offsetHeight};});
 if(desk.on){for(const u of [0,.08,.2,.4,.6,.79,.8,1.3,1.8,2.3,2.8,3.3,3.8,2.3,.8,.4,0]){
  await page.evaluate(y=>scrollTo({top:Math.round(y),behavior:'instant'}),desk.start+desk.travel*u/3.8);await settle();
  const v=await page.evaluate(()=>{const p=document.querySelector('.desk-pin'),a=p.querySelector('.desk-plane'),win=p.querySelector('.desk-window'),r=p.getBoundingClientRect(),b=a.getBoundingClientRect(),s=win.getBoundingClientRect(),m=new DOMMatrixReadOnly(getComputedStyle(a).transform),proj=(x,y)=>{const z=m.m24*y+m.m44;return r.left+(m.m11*x+m.m21*y+m.m41)/z;};const corners=[proj(0,0),proj(a.offsetWidth,0),proj(0,a.offsetHeight),proj(a.offsetWidth,a.offsetHeight)];return{w:r.width,l:r.left,right:r.right,window:[s.left,s.right],plane:[b.left,b.right],corners,offset:Number(document.querySelector('.desk-run').dataset.deskOffset)};});
  assert.ok(Math.abs(v.offset-u)<.008,'painted progress '+JSON.stringify({width,height,u,v}));assert.ok(v.window[0]<=v.l+1&&v.window[1]>=v.right-1&&v.corners[0]<=v.l+1&&v.corners[1]>=v.right-1&&v.corners[2]<=v.l+1&&v.corners[3]>=v.right-1,'Desk uncovered '+JSON.stringify({width,height,u,v}));if([0,.8,1.3,3.8].includes(u))await shot('desk-'+u);
 }}
 await page.evaluate(()=>scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}));await settle();
 const ending=await page.evaluate(()=>{const f=document.querySelector('#closing .closing-field'),im=f.querySelector('img'),a=f.querySelector('.closing-actions'),r=f.getBoundingClientRect(),b=a.getBoundingClientRect();return{h:r.height,viewport:innerHeight,fit:getComputedStyle(im).objectFit,within:b.top>=r.top-1&&b.bottom<=r.bottom+1&&b.left>=r.left-1&&b.right<=r.right+1};});
 assert.ok(ending.h>=ending.viewport-1&&ending.fit==='cover'&&ending.within,'Closing '+JSON.stringify(ending));
 assert.deepEqual(errors,[]);console.log('R34 COVERAGE PASS',width,height,JSON.stringify({desk:desk.on,workshop:work.on,ending}));await page.close();
}
}finally{await browser.close();}
