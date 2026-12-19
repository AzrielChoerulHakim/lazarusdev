import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
const [width,height]=(process.env.VIEWPORT||'390x844').split('x').map(Number);
const root=process.env.SITE_ORIGIN||'http://127.0.0.1:4186/lazarusdev/';
const out='artifacts/scroll';mkdirSync(out,{recursive:true});
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||undefined,headless:true,args:['--no-sandbox']});
const page=await browser.newPage({viewport:{width,height},hasTouch:width<500,isMobile:width<500});
const errors=[],trace=[];page.on('pageerror',e=>errors.push(e.message));
const noOverflow=()=>page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth<=1);
try{
 await page.goto(root);await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(250);
 assert.equal(await page.locator('.motion-setting').count(),0);
 const moving=await page.locator('#hero.moving').count()>0;
 assert.ok(await page.locator('.lead .buy').isVisible());
 assert.ok(await noOverflow());
 const samples=[0,.10,.18,.30,.39,.41,.49,.57,.64,.66,.73,.80,.89,.95,.99];
 const read=async (p,direction)=>{
  await page.evaluate(p=>{const h=document.querySelector('#hero'),s=h.querySelector('.stage');scrollTo({top:h.offsetTop+p*Math.max(1,h.offsetHeight-s.offsetHeight),behavior:'instant'})},p);
  await page.waitForTimeout(100);
  const state=await page.evaluate(()=>{
   const h=document.querySelector('#hero'),s=h.querySelector('.stage'),f=document.querySelector('#feature'),b=f.getBoundingClientRect();
   return {moving:h.classList.contains('moving'),slug:h.querySelector('[data-slug][aria-pressed=true]')?.dataset.slug,overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,rect:[b.width,b.height],leadInert:h.querySelector('.lead').inert,proofInert:h.querySelector('.proof').inert,t:Number(s.style.getPropertyValue('--t')),type:Number(s.style.getPropertyValue('--type-out')),lead:Number(s.style.getPropertyValue('--lead-out')),proof:Number(s.style.getPropertyValue('--proof-in')),leadOpacity:Number(getComputedStyle(h.querySelector('.lead')).opacity),proofOpacity:Number(getComputedStyle(h.querySelector('.proof')).opacity),plate:Number(s.style.getPropertyValue('--plate-phase')),iframes:document.querySelectorAll('#resize-demo iframe').length};
  });trace.push({p,direction,...state});assert.ok(state.overflow<=1);assert.ok(state.rect.every(x=>Number.isFinite(x)&&x>0));assert.ok(state.iframes<=1);if(state.moving)assert.ok((state.leadInert?state.proofOpacity:state.leadOpacity)>=.99,'active copy stays visible');
  return state;
 };
 if(moving){
  const travel=await page.locator('#hero').evaluate(h=>h.offsetHeight/h.querySelector('.stage').offsetHeight-1);
  assert.ok(travel>=(width<=800?2.8:4),'cinematic travel provides longer reading holds');
  const expected=p=>p<.4?'halfmile':p<.65?'orbit-timeline':'shop';
  for(const p of samples){const s=await read(p,'forward');assert.equal(s.slug,expected(p),'forward '+p);assert.equal(s.leadInert,p>=.125);assert.equal(s.proofInert,p<.125);if([0,.30,.73,.95].includes(p))await page.screenshot({path:out+'/beat-'+p+'.png'});}
  assert.ok(trace.find(s=>s.p===.41).plate<1,'chapter change has a scroll-bound entrance');
  assert.ok(trace.find(s=>s.p===.49).plate>.99,'chapter has a resting hold');
  assert.equal(trace.at(-1).iframes,0,'resize iframe removed after beat');
  for(const p of [...samples].reverse()){const s=await read(p,'reverse');assert.equal(s.slug,expected(p),'reverse '+p);const f=trace.find(x=>x.p===p&&x.direction==='forward');for(const k of ['t','type','lead','proof','plate'])assert.ok(Math.abs(s[k]-f[k])<.01,'deterministic '+k+' '+p);for(let i=0;i<2;i++)assert.ok(Math.abs(s.rect[i]-f.rect[i])<2,'geometry '+p);}
  // A quick reversal should settle on one complete poster, even at the boundary.
  for(const [at,slug] of [[.41,'orbit-timeline'],[.66,'shop'],[.64,'orbit-timeline'],[.39,'halfmile']]){
    const state=await read(at,'boundary');
    assert.equal(state.slug,slug);
    await page.waitForTimeout(430);
    const visible=await page.locator('#feature .print').evaluate(box=>{
      const r=box.getBoundingClientRect();
      const top=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
      const posters=[...box.querySelectorAll('[data-poster]')];
      const active=posters.filter(el=>getComputedStyle(el).opacity==='1'&&el.getAttribute('aria-hidden')==='false');
      if(active.length===1&&active[0]===top)return top.dataset.poster;
      if(top?.closest('.bread')&&posters.every(el=>getComputedStyle(el).opacity==='0'))return 'shop';
      return 'unsettled';
    });
    assert.equal(visible,slug,'visible preview after scroll stops');
  }
  // Manual selection survives reverse/forward until explicit resume.
  await read(.33,'manual');await page.locator('[data-slug=shop]').click();await read(.53,'manual');await read(.87,'manual');const s=await read(.52,'manual');assert.equal(s.slug,'shop');
  assert.equal(await page.locator('#feature').getAttribute('href'),'./roti-sore/');
  assert.ok(await page.locator('#feature .bread').isVisible());
  assert.equal(await page.locator('#resize-demo iframe').count(),0,'manual shop has no automatic iframe');
  await page.locator('#resume-tour').click();await page.waitForSelector('[data-slug=orbit-timeline][aria-pressed=true]');
  await page.locator('#feature .bread').waitFor({state:'hidden',timeout:1500});
  assert.equal(await page.locator('#feature').getAttribute('href'),
    await page.locator('[data-direction="orbit-timeline"] .design-preview').getAttribute('href'));
  assert.ok(await page.locator('[data-slug=orbit-timeline]').evaluate(el=>document.activeElement===el));
 }else{
  assert.equal(await page.locator('#resize-demo iframe').count(),0);
  assert.equal(await page.locator('.lead').evaluate(e=>e.inert),false);
  assert.ok(await page.locator('[data-slug=shop]').isVisible());
 }
 for(const id of ['live-projects','desain','harga','cara','closing']){
  await page.locator('#'+id).evaluate(el=>el.scrollIntoView({behavior:'instant'}));await page.waitForTimeout(150);
  assert.ok(await noOverflow(),id);assert.ok(await page.locator('#'+id).isVisible());
  await page.screenshot({path:out+'/'+id+'.png'});
 }
 if(width>=901&&height>=650&&moving){
  await page.evaluate(()=>document.activeElement.blur());await page.mouse.move(0,0);
  const tiles=page.locator('.design-entry');
  for(const i of [0,3,6,3,0]){
   await tiles.nth(i).evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
   await page.waitForFunction(i=>document.querySelectorAll('.design-entry')[i].classList.contains('chosen'),i,{timeout:5000});
  }
  await tiles.nth(2).locator('.design-preview').focus();
  await page.waitForFunction(()=>document.querySelectorAll('.design-entry')[2].classList.contains('chosen'));
  await tiles.nth(5).evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
  await page.waitForTimeout(150);
  assert.ok(await tiles.nth(2).evaluate(e=>e.classList.contains('chosen')),'keyboard choice takes precedence');
 }
 if(width<500){
   await page.locator('.design-entry .design-preview').first().tap();
   await page.locator('#design-lab[open]').waitFor();
   await page.locator('#lab-close').tap();
 }
 const staticPage=await browser.newPage({viewport:{width,height},javaScriptEnabled:false});
 await staticPage.goto(root);
 assert.equal(await staticPage.locator('#hero.moving').count(),0);
 assert.equal(await staticPage.locator('.design-entry .design-preview').count(),7);
 assert.ok(await staticPage.locator('.lead .buy').isVisible());
 await staticPage.close();
 await page.emulateMedia({reducedMotion:'reduce'});await page.waitForSelector('#hero:not(.moving)');
 await page.evaluate(()=>scrollTo(0,0));assert.equal(await page.locator('#resize-demo iframe').count(),0);assert.equal(await page.locator('.lead').evaluate(e=>e.inert),false);
 await page.screenshot({path:out+'/reduced.png'});assert.deepEqual(errors,[]);
 console.log('SCROLL_CURRENT_PASS '+JSON.stringify({width,height,moving,samples:trace.length}));
}finally{writeFileSync(out+'/trace.json',JSON.stringify({width,height,trace,errors},null,2));await browser.close();}
