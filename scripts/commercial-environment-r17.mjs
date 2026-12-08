import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import {mkdirSync} from 'node:fs';
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
mkdirSync('artifacts/r17',{recursive:true});
const origin=process.env.SITE_ORIGIN||'http://127.0.0.1:4186/';
const results=[];
const cases=[[320,568,2,true],[390,844,2.75,true],[430,932,3,true],[768,1024,2,true],[844,390,2,true],[1024,768,1,false],[1440,900,1,false]];
function check(ok,message){if(!ok)results.push(message)}
async function capture(p,name){const png=await p.screenshot({scale:'css',path:'artifacts/r17/'+name+'.png'});const {data,info}=await sharp(png).removeAlpha().raw().toBuffer({resolveWithObject:true});let longest=0,run=0;for(let y=0;y<info.height;y++){let n=0,k=0;for(let x=0;x<info.width;x+=Math.max(1,Math.floor(info.width/40))){const i=(y*info.width+x)*3;k++;if(Math.abs(data[i]-48)<=3&&Math.abs(data[i+1]-36)<=3&&Math.abs(data[i+2]-67)<=3)n++}if(n/k>.95){run++;longest=Math.max(longest,run)}else run=0;}return longest}
async function measure(p){return p.evaluate(()=>{const b=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,bottom:r.bottom,right:r.right}};const hero=document.querySelector('#hero'),work=document.querySelector('#transformasi'),gallery=document.querySelector('#desain'),pin=work.querySelector('.workshop-pin'),art=work.querySelector('.atelier-workshop-world img'),canvas=work.querySelector('.ascension-render'),frame=work.querySelector('.workshop-reading');return{height:innerHeight,width:innerWidth,dpr:devicePixelRatio,hero:b(hero),work:b(work),gallery:b(gallery),pin:b(pin),art:b(art),frame:b(frame),phase:frame.dataset.phase,sticky:getComputedStyle(pin).position,workBG:getComputedStyle(work).backgroundImage,pinBG:getComputedStyle(pin).backgroundImage,galleryBG:getComputedStyle(gallery.querySelector('.theatre-hall')).backgroundImage,trackBG:getComputedStyle(gallery.querySelector('.design-collection')).backgroundImage,overflow:document.documentElement.scrollWidth-innerWidth,canvas:canvas?{w:canvas.width,h:canvas.height,css:b(canvas),ratio:Number(canvas.dataset.pixelRatio),progress:Number(canvas.dataset.progress)}:null}})}
try{
for(const [w,h,dpr,mobile] of cases){
 const p=await browser.newPage({viewport:{width:w,height:h},deviceScaleFactor:dpr,isMobile:mobile,hasTouch:mobile,reducedMotion:'no-preference'});const errors=[],failed=[];p.on('pageerror',e=>errors.push(e.message));p.on('requestfailed',r=>{if(r.url().includes('/assets/world/'))failed.push(r.url())});
 await p.goto(origin,{waitUntil:'load'});await p.evaluate(()=>document.fonts.ready);await p.waitForFunction(()=>document.querySelector('#rebirth-core').dataset.engine==='webgl'||document.querySelector('#rebirth-core').dataset.engine==='unavailable',null,{timeout:20000}).catch(()=>{});
 let a=await measure(p);check(a.hero.h>=h-2,w+' hero covers viewport');check(Math.abs(a.work.y-a.hero.bottom)<2,w+' hero/work seam');check(Math.abs(a.gallery.y-a.work.bottom)<2,w+' work/gallery seam');check(a.overflow<=1,w+' horizontal overflow');await capture(p,w+'-hero');
 const top=a.work.y,bottom=a.gallery.y;
 for(const [label,f] of [['entry',0],['mid',.45],['final',.72],['end',1],['reverse',.35]]){
 await p.evaluate(y=>scrollTo({top:y,behavior:'instant'}),top+Math.max(0,bottom-top-h)*f);await p.waitForTimeout(460);a=await measure(p);const blank=await capture(p,w+'-work-'+label);check(blank<=3,w+' '+label+' blank workshop band '+blank);check(a.workBG.includes('workshop-floor.webp'),w+' missing fallback floor');if(a.sticky==='sticky'){check(a.pin.bottom>=Math.min(a.work.bottom,h)-2,w+' '+label+' pin bottom');check(a.pinBG.includes('workshop-floor.webp'),w+' missing sticky floor');if(a.canvas){check(a.canvas.w*a.canvas.h<=701000||!mobile,w+' buffer budget');if(w===390||w===430)check(a.canvas.ratio>=Math.min(dpr,3)-.02,w+' high DPR '+a.canvas.ratio);}}
 console.log('R17 WORK '+JSON.stringify({w,h,label,blank,sticky:a.sticky,canvas:a.canvas,phase:a.phase,pin:a.pin,art:a.art,frame:a.frame}));
 }
 if(w===390){await p.setViewportSize({width:w,height:h+88});await p.waitForTimeout(400);a=await measure(p);check(a.pin.bottom>=Math.min(a.work.bottom,h+88)-2,'expanded viewport coverage');check(await capture(p,'390-expanded')<=3,'expanded blank band');await p.setViewportSize({width:w,height:h});}
 await p.locator('#desain').evaluate(e=>scrollTo({top:e.getBoundingClientRect().top+scrollY,behavior:'instant'}));await p.waitForTimeout(300);a=await measure(p);check(a.gallery.h>=h-2,w+' gallery viewport minimum');check(a.galleryBG.includes(w<=950&&!(w>h&&h<=550)?'gallery-mobile.webp':'gallery-desktop.webp'),w+' correct native gallery art');check(a.trackBG==='none',w+' duplicate track backdrop');await capture(p,w+'-gallery');
 check(errors.length===0,w+' runtime '+errors.join(','));check(failed.length===0,w+' failed assets '+failed.join(','));console.log('R17 VIEW '+JSON.stringify({w,h,hero:a.hero.h,gallery:a.gallery.h,background:a.galleryBG,errors,failed}));await p.close();
}
const p=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});await p.goto(origin+'#transformasi');await p.waitForTimeout(250);const a=await measure(p);check(a.sticky!=='sticky'&&a.workBG.includes('workshop-floor.webp'),'reduced-motion backdrop fallback');check(await p.locator('.story-visual:visible').count()===3,'reduced-motion all chapters');await capture(p,'390-reduced');await p.close();
console.log('R17 RESULTS '+JSON.stringify(results));assert.deepEqual(results,[]);
}finally{await browser.close()}
