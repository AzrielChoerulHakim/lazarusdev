import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {mkdirSync} from 'node:fs';
const out='qa/storybook-preview';mkdirSync(out,{recursive:true});
const base=process.env.R44_URL||'http://127.0.0.1:4173/';
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
try{
 for(const [width,height] of [[1440,900],[1024,768],[768,900],[640,900],[390,844],[320,620]]){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base,{waitUntil:'load'});
  await page.waitForFunction(()=>document.documentElement.classList.contains('sb-active'));
  await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(500);
  assert.equal(await page.locator('.sb-track').count(),6);
  await page.locator('.sb-cover-image').evaluate(img=>img.decode());
  assert.equal(await page.locator('.sb-cover-image').evaluate(img=>img.naturalWidth),480,'dedicated approved cover loads');
  await page.screenshot({path:out+'/'+width+'-cover.png'});
  for(let i=0;i<5;i++){
   const data=await page.locator('.sb-track').nth(i).evaluate(t=>{
    const c=parseFloat(t.style.getPropertyValue('--sb-c')),enter=parseFloat(t.style.getPropertyValue('--sb-enter')),exit=parseFloat(t.style.getPropertyValue('--sb-exit')),h=innerHeight;
    return {start:scrollY+t.getBoundingClientRect().top+c+enter-h,exit,h};
   });
   for(const p of [0,.5,1,.5,0]){
    await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),Math.round(data.start+data.exit*p));
    await page.waitForTimeout(100);
    const m=await page.evaluate(i=>{
     const a=[...document.querySelectorAll('.sb-track')],t=a[i],n=a[i+1],r=t.querySelector('section').getBoundingClientRect(),s=n.querySelector('section').getBoundingClientRect();
     return {bottom:r.bottom,next:s.top,progress:Number(t.dataset.sbProgress||0),turning:document.querySelectorAll('[data-sb-turning]').length,overflow:document.documentElement.scrollWidth-innerWidth};
    },i);
    assert.ok(Math.abs(m.progress-p)<.04,JSON.stringify({width,i,p,m}));
    assert.ok(Math.abs(m.bottom-data.h)<5,JSON.stringify({width,i,p,m}));
    assert.ok(Math.abs(m.next)<5,JSON.stringify({width,i,p,m}));
    assert.ok(m.turning<=1&&m.overflow<=1,JSON.stringify(m));
    if(p===.5)await page.screenshot({path:out+'/'+width+'-turn-'+i+'.png'});
   }
  }
  if(await page.locator('#menu-toggle').isVisible())await page.locator('#menu-toggle').click();
  await page.locator('#site-nav a[href="#desain"]').click();
  await page.waitForFunction(()=>{const t=document.querySelector('[data-sb-chapter="desain"]'),p=t?.previousElementSibling;if(!t)return false;return location.hash==='#desain'&&Math.abs(t.getBoundingClientRect().top+parseFloat(t.style.getPropertyValue('--sb-enter')))<10;},{},{timeout:5000});
  const nav=await page.evaluate(()=>({hash:location.hash,top:document.querySelector('#desain').getBoundingClientRect().top,scroll:scrollY}));
  assert.ok(Math.abs(nav.top)<10,'explicit anchor handoff '+JSON.stringify(nav));
  assert.deepEqual(errors,[]);await page.close();
 }
 const ordinary=await browser.newPage({viewport:{width:390,height:844}});
 await ordinary.goto(base+'?storybook=0');assert.equal(await ordinary.locator('.sb-track').count(),0);assert.equal(await ordinary.locator('#storybook-cover').isVisible(),false);await ordinary.close();
 const landscape=await browser.newPage({viewport:{width:844,height:390}});await landscape.goto(base);await landscape.waitForTimeout(200);assert.equal(await landscape.locator('.sb-active').count(),0);assert.equal(await landscape.locator('#storybook-cover').isVisible(),true);await landscape.close();
 const reduced=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
 await reduced.goto(base+'?storybook=1');await reduced.waitForTimeout(200);
 assert.equal(await reduced.locator('.sb-active').count(),0);assert.equal(await reduced.locator('#storybook-cover').isVisible(),true);await reduced.close();
 const direct=await browser.newPage();await direct.goto(base+'?storybook=1#desain');assert.equal(await direct.locator('.sb-active').count(),0);assert.equal(await direct.locator('#storybook-cover').isVisible(),false);await direct.close();
 const nojs=await browser.newPage({javaScriptEnabled:false});await nojs.goto(base+'?storybook=1');assert.equal(await nojs.locator('#hero').isVisible(),true);assert.equal(await nojs.locator('.sb-track').count(),0);await nojs.close();
 console.log('R44 browser geometry, reverse, navigation and fallback: PASS');
}finally{await browser.close();}
