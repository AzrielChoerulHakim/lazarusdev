import {chromium} from 'playwright';
import {mkdirSync,writeFileSync} from 'node:fs';
import sharp from 'sharp';
const root=process.env.SITE_ORIGIN||'http://127.0.0.1:4186/lazarusdev/';
mkdirSync('artifacts/commercial',{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 for(const slug of ['foreshore','halfmile','ninth-meridian','cullet','mode','pencil-sketch','orbit-timeline']){
  const p=await browser.newPage({viewport:{width:1000,height:760},reducedMotion:'reduce'});const response=await p.goto(new URL('desain/'+slug+'.html',root).href);if(response.status()!==200)throw Error(slug+' unavailable');await p.evaluate(()=>document.fonts.ready);await p.locator('.specimen').waitFor();await p.evaluate(async()=>{await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame)});
  const raw=await p.screenshot();const poster=await sharp(raw).resize(560,426,{fit:'cover'}).webp({quality:70}).toBuffer();writeFileSync('artifacts/commercial/poster-'+slug+'.webp',poster);console.log('POSTER '+slug+' '+poster.toString('base64'));await p.close();
 }
 for(const width of [320,390,1440]){const p=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});await p.goto(root);await p.evaluate(()=>document.fonts.ready);for(const id of ['hero','transformasi','desain','dari-cetak','closing']){const el=p.locator('#'+id);await el.screenshot({path:'artifacts/commercial/refine-'+width+'-'+id+'.png',timeout:15000});}await p.close();}
}finally{await browser.close()}
