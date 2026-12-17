import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdirSync,readFileSync} from 'node:fs';
import {spawn} from 'node:child_process';
import sharp from 'sharp';

const record=!JSON.parse(readFileSync('execution-plan.json','utf8')).qa.commit;
const out='artifacts/covers';
mkdirSync(out,{recursive:true});
const server=spawn('python3',['-m','http.server','4217','--bind','127.0.0.1','--directory','dist'],{stdio:'ignore'});
const base='http://127.0.0.1:4217/';
let browser;
try {
  browser=await chromium.launch({channel:'chrome',args:['--no-sandbox']});
  for(const [width,height] of [[390,844],[1440,900],[320,720],[640,360],[768,1024],[1024,768],[1366,650]]){
    const mobile=width<500;
    if(mobile){
      const plain=await browser.newPage({viewport:{width,height},javaScriptEnabled:false});
      await plain.goto(base);
      assert.equal(await plain.locator('.design-preview:visible').count(),7);
      assert.equal(await plain.locator('#try-pair:visible').count(),0);
      assert.ok(await plain.locator('.lead a.buy').isVisible());
      await plain.close();
    }
    const page=await browser.newPage({viewport:{width,height},hasTouch:mobile,isMobile:mobile});
    page.setDefaultTimeout(5000);
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    const shot=async name=>{
      const buffer=await page.screenshot({path:out+'/'+width+'-'+name+'.png',animations:'disabled'});
      if(!record)return;
      if((width===640&&name==='reduced')||([320,390,1440].includes(width)&&['compare','opening','transition'].includes(name))||([320,390].includes(width)&&['spacing','resize','menu','reduced','photo','long'].includes(name))){
        const jpg=await sharp(buffer).resize({width:width}).jpeg({quality:66}).toBuffer();
        console.log('PROOF-'+width+'-'+name+' '+jpg.toString('base64'));
      }
    };
    const check=async()=>assert.ok(await page.evaluate(()=>[document.documentElement,document.querySelector('dialog[open]')].filter(Boolean).every(el=>el.scrollWidth<=el.clientWidth+1)),width+' overflow');
    const step=async progress=>{
      await page.evaluate(p=>{const h=document.querySelector('#hero');window.scrollTo({top:h.offsetTop+p*(h.offsetHeight-innerHeight),behavior:'instant'})},progress);
      await page.waitForTimeout(430);
    };
    await page.goto(base);await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(300);
    await shot('opening');await check();
    await page.locator('.lead .buy').focus();
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(()=>document.activeElement.id),'try-pair');
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('#other-proof').isVisible(),true);
    assert.notEqual(await page.inputValue('#other-direction'),await page.inputValue('#lab-direction'));
    await page.keyboard.press('Escape');await page.waitForTimeout(100);
    assert.equal(await page.evaluate(()=>document.activeElement.id),'try-pair');
    if(await page.locator('#hero.moving').count()){
      await step(.18);await shot('transition');
      await step(.33);
      const shop=page.locator('[data-slug=shop]');
      if(mobile)await shop.tap();else await shop.click();
      await step(.53);
      assert.equal(await shop.getAttribute('aria-pressed'),'true','manual choice is stable');
      await step(.87);await step(.52);
      assert.ok((await page.locator('#feature').getAttribute('href')).includes('roti-sore'));
      await page.locator('#resume-tour').click();
      await page.waitForSelector('[data-slug=orbit-timeline][aria-pressed=true]');
      assert.equal(await page.locator('[data-slug=orbit-timeline]').getAttribute('aria-pressed'),'true');
      await step(.74);await page.waitForSelector('#resize-demo iframe');
      await step(.99);assert.equal(await page.locator('#resize-demo iframe').count(),0);
      await page.locator('.proof a').click();
      await page.waitForURL(base+'#desain');
      await page.waitForTimeout(150);
      assert.ok(await page.locator('#desain').evaluate(el=>el.getBoundingClientRect().top<innerHeight));
      await step(0);
    }
    if(mobile){
      await page.evaluate(()=>scrollTo(0,0));
      await page.tap('#menu-toggle');await shot('menu');await page.keyboard.press('Escape');
      assert.equal(await page.getAttribute('#menu-toggle','aria-expanded'),'false');
    }
    await page.locator('[data-fit]').nth(1).click();
    await page.setViewportSize({width:height,height:width});
    await check();await page.setViewportSize({width,height});
    await page.fill('#visitor-name','Nara Prameswari');
    await page.fill('#visitor-role','Fotografer perjalanan');
    await page.locator('#compare-toggle').click();
    await page.selectOption('#other-direction','cullet');
    await page.locator('dialog').evaluate(d=>d.scrollTop=0);await check();await shot('compare');
    assert.equal(await page.locator('#other-cover .cover-text strong').innerText().then(t=>t.toLowerCase()),'nara');
    await page.locator('#use-other').click();
    assert.equal(await page.inputValue('#lab-direction'),'cullet');
    assert.equal(await page.inputValue('#other-direction'),'halfmile');
    await page.setInputFiles('#visitor-photo','roti-sore/susu.webp');
    await page.waitForSelector('#other-cover .cover-art img:not([hidden])');
    assert.equal(await page.getAttribute('#cover-image','src'),await page.getAttribute('#other-cover .cover-art img','src'));
    await page.locator('dialog').evaluate(d=>d.scrollTop=0);await shot('photo');
    for(const value of ['foreshore','ninth-meridian','mode','orbit-timeline','pencil-sketch','halfmile','cullet']){
      await page.selectOption('#lab-direction',value);
      assert.notEqual(await page.inputValue('#other-direction'),value);
      assert.equal(await page.getAttribute('#cover','data-look'),value);
      await check();
    }
    await page.fill('#visitor-name','W'.repeat(48));await page.fill('#visitor-role','P'.repeat(72));
    await page.locator('dialog').evaluate(d=>d.scrollTop=0);await check();await shot('long');
    await page.click('#clear-cover');assert.equal(await page.locator('#personal-view img[src^="blob:"]').count(),0);
    await page.keyboard.press('Escape');await page.waitForTimeout(100);
    assert.equal(await page.inputValue('#visitor-name'),'');
    assert.equal(await page.locator('#other-cover .cover-text').textContent(),'');
    await page.evaluate(()=>scrollTo(0,0));
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.waitForSelector('#hero:not(.moving)');await page.evaluate(()=>scrollTo(0,0));await shot('reduced');
    for(const [id,css] of [['resize','html{font-size:200%}'],['spacing','*{letter-spacing:.12em!important;word-spacing:.16em!important;line-height:1.5!important}']]){
      const style=await page.addStyleTag({content:css});await page.waitForTimeout(150);await shot(id);await check();
      if(mobile)assert.ok(await page.locator('.stage h1 span').evaluate(el=>el.offsetHeight<=parseFloat(getComputedStyle(el).lineHeight)+2),'single-line title');
      await style.evaluate(el=>el.remove());
    }
    for(const id of ['desain','harga','cara','closing']){
      await page.locator('#'+id).evaluate(el=>el.scrollIntoView({behavior:'instant'}));await shot(id);
    }
    await page.locator('[data-fit]').first().click();
    await page.click('#compare-toggle');await page.selectOption('#other-direction','mode');await page.click('#use-other');
    const destination=page.waitForRequest(r=>r.isNavigationRequest()&&r.url().split('#')[0]===base+'layanan.html?design=mode');
    await Promise.all([destination,page.click('#lab-choose')]);
    await page.waitForURL(base+'layanan.html#pesan');
    assert.equal(await page.inputValue('#order-design'),'mode');
    assert.deepEqual(errors,[]);
    console.log('COVERS PASS',width,height);await page.close();
  }
}finally{await browser?.close();server.kill()}
