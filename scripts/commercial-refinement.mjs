import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
const origin=process.env.SITE_ORIGIN||'http://127.0.0.1:4186/lazarusdev/';
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const ids=['hero','transformasi','desain','dari-cetak','closing'];
const directions=['foreshore','halfmile','ninth-meridian','cullet','mode','pencil-sketch','orbit-timeline'];
const errors=[],measurements=[];
const dir='artifacts/commercial/refinement';mkdirSync(dir,{recursive:true});
try{
 for(const [width,height] of [[320,568],[390,844],[640,900],[768,1024],[844,390],[1024,600],[1440,900]]){
  for(const reducedMotion of ['no-preference','reduce']){
   const page=await browser.newPage({viewport:{width,height},reducedMotion,hasTouch:width<=640});
   const tag=width+'x'+height+'-'+reducedMotion;
   page.on('pageerror',e=>errors.push(tag+' runtime '+e.message));
   page.on('request',r=>{if(/closing-.*\.mp4/.test(r.url()))errors.push(tag+' retired closing video request')});
   await page.goto(origin,{waitUntil:'load'});await page.evaluate(()=>document.fonts.ready);
   await page.waitForTimeout(100);
   const state=await page.evaluate(ids=>({
    height:document.documentElement.scrollHeight,
    overflow:document.documentElement.scrollWidth-innerWidth,
    ids:ids.every(id=>!!document.getElementById(id)),
    pins:[...document.querySelectorAll('#transformasi *,#dari-cetak *')].filter(e=>getComputedStyle(e).position==='sticky').length,
    duplicate:document.querySelector('.workshop-reading')?.children.length||0,
    theatre:document.querySelector('#exhibition-track')?.dataset.theatre==='ready',
    entries:[...document.querySelectorAll('.design-entry')].map(e=>({id:e.dataset.direction,h:e.querySelector('h3').getBoundingClientRect().height,p:e.querySelector('p').getBoundingClientRect().height,link:e.querySelector('a').href,visible:getComputedStyle(e).visibility==='visible'})),
    print:[...document.querySelectorAll('[data-print-case]')].map(e=>({id:e.dataset.printCase,visible:getComputedStyle(e.querySelector('.print-copy')).visibility==='visible'&&Number(getComputedStyle(e.querySelector('.print-copy')).opacity)>0,qr:!!e.querySelector('.print-qr img')})),
    video:!!document.querySelector('#closing-video')
   }),ids);measurements.push({tag,...state});
   function check(condition,msg){if(!condition)errors.push(tag+' '+msg)}
   check(state.ids,'missing section');check(state.overflow<=1,'document horizontal overflow');
   check(state.pins===0,'decorative pinning remains');check(state.duplicate===0,'duplicated workshop content');
   check(!state.theatre,'3D theatre remains');check(!state.video,'retired video node');
   check(JSON.stringify(state.entries.map(x=>x.id))===JSON.stringify(directions),'catalogue order');
   check(state.entries.every(x=>x.h>10&&x.p>10&&x.visible&&x.link.startsWith('https://lazarus-')),'catalogue titles/descriptions not exposed');
   check(state.print.length===3&&state.print.every(x=>x.visible&&x.qr),'three visible print examples required');
   if([320,390,1440].includes(width)){
    for(const id of ids){await page.locator('#'+id).scrollIntoViewIfNeeded();await page.screenshot({path:dir+'/'+tag+'-'+id+'.png'});}
   }
   await page.close();
  }
 }
 const noJs=await browser.newPage({viewport:{width:390,height:844},javaScriptEnabled:false});
 await noJs.goto(origin+'#desain');assert.equal(await noJs.locator('.design-entry a').count(),7);
 assert.equal(await noJs.locator('[data-print-case]').count(),3);await noJs.close();
 writeFileSync(dir+'/results.json',JSON.stringify({measurements,errors},null,2));console.log('REFINEMENT_RESULT',JSON.stringify({measurements,errors}));
 assert.deepEqual(errors,[],'refinement contract');
}finally{await browser.close()}
