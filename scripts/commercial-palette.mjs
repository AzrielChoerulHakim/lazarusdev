// Sample the rendered storefront, leaving self-contained catalogue artwork alone.
import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import sharp from 'sharp';
import {mkdirSync,readFileSync} from 'node:fs';
import assert from 'node:assert/strict';

const out='artifacts/covers';
mkdirSync(out,{recursive:true});
const record=!JSON.parse(readFileSync('execution-plan.json','utf8')).qa.commit;
const base='http://127.0.0.1:4218/';
const server=spawn('python3',['-m','http.server','4218','--bind','127.0.0.1','--directory','dist'],{stdio:'ignore'});
let browser;
const failures=[];
async function sample(page,group,selector){
  const rows=await page.locator(selector).evaluateAll(nodes=>{
    const rgb=s=>s.match(/[\d.]+/g).map(Number);
    function lum(c){
      const [r,g,b]=c.slice(0,3).map(n=>n/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4);
      return .2126*r+.7152*g+.0722*b;
    }
    return nodes.filter(el=>el.getClientRects().length && getComputedStyle(el).visibility==='visible').map(el=>{
      const style=getComputedStyle(el);
      let node=el,bg;
      while(node){
        const fill=rgb(getComputedStyle(node).backgroundColor);
        if(fill.length===3||fill[3]===1){bg=fill;break}
        node=node.parentElement;
      }
      if(!bg)throw Error('Missing surface '+el.tagName);
      const fg=rgb(style.color),a=lum(fg)+.05,b=lum(bg)+.05;
      return [Math.max(a,b)/Math.min(a,b),el.id||el.className||el.tagName,fg,bg];
    });
  });
  assert.ok(rows.length,group);
  console.log('PALETTE',group,rows.length,'min',Math.min(...rows.map(r=>r[0])).toFixed(2));
  failures.push(...rows.filter(([ratio])=>ratio<4.5).map(r=>[group,...r]));
}

try{
  browser=await chromium.launch({channel:'chrome'});
  for(const [width,height] of [[1440,900],[390,844]]){
    const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
    page.setDefaultTimeout(6500);
    const shot=async(name,selector)=>{
      if(selector)await page.locator(selector).evaluate(n=>n.scrollIntoView({block:'start',behavior:'instant'}));
      const png=await page.screenshot({path:out+'/'+width+'-'+name+'.png',animations:'disabled'});
      if(record){
        const jpg=await sharp(png).jpeg({quality:62}).toBuffer();
        console.log('PROOF-'+width+'-'+name+' '+jpg.toString('base64'));
      }
    };
    await page.goto(base);await page.evaluate(()=>document.fonts.ready);
    await sample(page,'opening','.mast a,.menu-toggle,.stage h1 span,.stage h1 em,.lead a,.lead p,#try-pair,.switch button,.caption');
    await page.locator('#try-pair').click();
    await sample(page,'comparison','.lab-close,.lab-header h2,#compare-toggle,#primary-caption,#use-other,#lab-choose,#clear-cover,#personal-view input:not([type=file]),#personal-view label,.lab-controls select,#other-direction');
    await page.keyboard.press('Escape');
    await page.locator('#try-pair').focus();
    await page.keyboard.press('Tab');
    await sample(page,'focus',':focus-visible');
    await page.emulateMedia({reducedMotion:'no-preference'});
    // Both sampled viewports fit the tour. Wait for the media-query change handler.
    await page.waitForSelector('#hero.moving');
    await page.evaluate(()=>{const h=document.querySelector('#hero');scrollTo({top:h.offsetTop+.20*(h.offsetHeight-innerHeight),behavior:'instant'})});
    await page.waitForSelector('.stage.taken');
    await sample(page,'dark-switch','.switch button,.caption,.caption b');
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.waitForSelector('#hero:not(.moving)');
    await sample(page,'catalogue','.design-entry h3,.design-entry p,.actions button,.actions a,.title a,.title h2');
    await sample(page,'rates','.tariff summary,.tariff b,#dari-cetak p,#dari-cetak a,#cara a,#cara h2,#closing a,#closing h2');
    if(width>500)await shot('catalogue','#desain');
    await shot('rates','#harga');
    await page.locator('#closing .buy').hover();
    await sample(page,'closing-hover','#closing .buy');
    if(width>500)await shot('closing-hover','#closing');
    await page.goto(base+'layanan.html');await page.evaluate(()=>document.fonts.ready);
    await sample(page,'services','.service-intro h1,.service-intro p,.service-jump a,.section-head h2,.section-head p,.rate-head .btn,.price,.rate-row dt,.rate-row dd,.addon p,.business-spec dt,.bakery-link strong,.terms summary span,.estimate .btn,.steps li p');
    await sample(page,'order','#pesan label,#pesan select,#pesan textarea,#pesan .btn,#pesan .note,.order-amount,.configuration-readout span,.configuration-readout strong,.contact-directory small,.finder-controls select,.finder-note,.footer p');
    if(width>500)await shot('services','.service-intro');
    await shot('order','#pesan');
    await page.route('**/*.ttf*',route=>route.abort());
    await page.goto(base);await page.evaluate(()=>document.fonts.ready);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    await page.close();
  }
  assert.deepEqual(failures,[]);
}finally{await browser?.close();server.kill()}
