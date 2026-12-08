import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
const origin=process.env.SITE_ORIGIN||'http://127.0.0.1:4186/';
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
mkdirSync('artifacts/desk',{recursive:true});
try{
 const p=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2.75,isMobile:true,hasTouch:true});
 await p.goto(origin+'#dari-cetak',{waitUntil:'load'});await p.evaluate(()=>document.fonts.ready);
 await p.locator('.desk-run').evaluate(e=>scrollTo({top:e.getBoundingClientRect().top+scrollY,behavior:'instant'}));await p.waitForTimeout(400);
 const d=await p.locator('.desk-run').evaluate(e=>({view:e.dataset.deskView,mode:e.dataset.desk,parked:e.querySelectorAll('[data-parked]').length,qr:[...e.querySelectorAll('.print-qr')].map(q=>q.getBoundingClientRect().width)}));
 console.log('R19 RED/GREEN '+JSON.stringify(d));assert.equal(d.mode,'on');assert.equal(d.view,'intro','entry must be overhead, not an active QR demo');assert.equal(d.parked,3,'all original objects at rest on the desk');assert.ok(d.qr.every(x=>x>30));await p.close();
}finally{await browser.close()}
