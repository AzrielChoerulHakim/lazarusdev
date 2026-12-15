import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import sharp from 'sharp';
import {mkdirSync} from 'node:fs';
const server=spawn('python3',['-m','http.server','4218','--bind','127.0.0.1','--directory','dist'],{stdio:'ignore'});
let browser;
try{
 browser=await chromium.launch({channel:'chrome'});
 const page=await browser.newPage({viewport:{width:1440,height:900}});
 await page.goto('http://127.0.0.1:4218/');
 await page.evaluate(()=>document.fonts.ready);
 for(const [id,paper,ink,spot,accent] of [
  ['sun','#ffca15','#172220','#fc5027','#752313'],
  ['cyan','#92c9ec','#102538','#ff4b21','#872600'],
  ['red','#f84b27','#201417','#ffcb24','#201417']
 ]){
  const style=await page.addStyleTag({content:'body.edition{--paper:'+paper+';--ink:'+ink+';--mint:'+spot+';--accent:'+accent+'}.stage h1 em{color:'+ink+'}'});
  const jpg=await sharp(await page.screenshot({animations:'disabled'})).resize(800).jpeg({quality:78}).toBuffer();
  console.log('PROOF-'+id+' '+jpg.toString('base64'));
  await style.evaluate(el=>el.remove());
 }
}finally{await browser?.close();server.kill()}