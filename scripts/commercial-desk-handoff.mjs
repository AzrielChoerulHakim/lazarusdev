import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
mkdirSync('artifacts/commercial/r41',{recursive:true});
const records=[];
try{for(const [width,height] of [[320,720],[390,844]]){
 const p=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true});
 await p.addInitScript(()=>{const native=window.scrollTo.bind(window);window.__qaScroll=native;window.__qaCalls=[];window.scrollTo=(...args)=>{window.__qaCalls.push({before:scrollY,args,stack:new Error().stack});return native(...args);};});
 await p.goto((process.env.SITE_ORIGIN||'http://127.0.0.1:4186/lazarusdev/')+'#dari-cetak',{waitUntil:'load'});await p.evaluate(()=>document.fonts.ready);
 const settle=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 const state=()=>p.evaluate(()=>{const d=document.querySelector('.desk-run'),pin=d.querySelector('.desk-pin'),c=document.querySelector('.closing-field');return{y:scrollY,offset:Number(d.dataset.deskOffset),on:d.dataset.desk==='on',start:scrollY+d.getBoundingClientRect().top-(parseFloat(getComputedStyle(pin).top)||0),travel:(d.offsetHeight-pin.offsetHeight)/3.8,closingTop:c.getBoundingClientRect().top,closingStart:scrollY+c.getBoundingClientRect().top,calls:window.__qaCalls};});
 for(const name of ['normal','rapid','rapid-touch','reverse']){
  await p.setViewportSize({width,height});await settle();let a=await state();assert.ok(a.on,'expected pinned Desk '+width);
  await p.evaluate(y=>window.__qaScroll({top:Math.round(y),behavior:'instant'}),a.start+1.7*a.travel);await settle();a=await state();assert.ok(Math.abs(a.offset-1.7)<.01,'active phase');
  await p.evaluate(({y,touch})=>{window.__qaCalls=[];if(touch)window.dispatchEvent(new Event('wheel'));window.__qaScroll({top:Math.round(y),behavior:'instant'});},{y:name==='reverse'?Math.max(0,a.start-250):a.closingStart+25,touch:name==='rapid-touch'});
  if(name==='normal')await settle();
  const before=await state();await p.setViewportSize({width,height:height-88});await settle();await p.waitForTimeout(150);let after=await state();
  const record={width,height,name,before,after};records.push(record);console.log('R41_RACE '+JSON.stringify(record));
  assert.equal(after.calls.length,0,'Desk must not call scrollTo outside active pin');
  if(name!=='reverse')assert.ok(after.closingTop<height-88&&after.closingTop>=-100,'Closing must remain in view '+JSON.stringify(after));
  await p.screenshot({path:'artifacts/commercial/r41/'+width+'-'+name+'.png'});
 }
 await p.close();
}}finally{writeFileSync('artifacts/commercial/r41/race.json',JSON.stringify(records,null,2));await browser.close();}
console.log('R41_RACE_PASS');