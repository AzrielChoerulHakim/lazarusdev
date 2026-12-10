import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import sharp from 'sharp';
import fs from 'node:fs/promises';

// A/B uses the same real render, scroll position, artwork, fonts and camera.
// The control restores precisely the preceding R41 CSS at the four edges.
// It is not a substitute for the existing live scroll and media regressions.
const baseCSS = '#hero::after,#transformasi::before,#transformasi::after,#desain::before,#desain::after,#dari-cetak::before,#dari-cetak .desk-pin::before{display:none!important}#closing .closing-field::before{background:linear-gradient(to bottom,#544665,transparent)!important}';
const freezeCSS = '*,*::before,*::after{animation-play-state:paused!important;transition-duration:0s!important}#closing-video{visibility:hidden!important}';
const groups = {
  '320x720':['320x720','320x568','390x667'],
  '390x844':['390x844','430x932','640x960'],
  '1440x900':['1440x900','768x1024','1024x768'],
  '2560x1080':['2560x1080','1920x1080','844x390']
};
const dimensions = groups[process.env.VIEWPORT] || [process.env.VIEWPORT || '390x844'];
const dir = 'artifacts/scroll/bridging';
const origin = process.env.SITE_ORIGIN || 'http://127.0.0.1:4186/lazarusdev/';
await fs.mkdir(dir,{recursive:true});
const browser = await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const results = [], failures=[];
const check = (condition, detail) => { if (!condition) failures.push(detail); };
// JS-disabled Chromium permits synchronous DevTools evaluation but page-owned
// RAF/timer callbacks never fire. Use the driver clock for that static case.
const settle = async (p,mode) => {
 if(mode==='nojs'){await p.waitForTimeout(80);return;}
 await p.evaluate(()=>Promise.race([new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))),new Promise(r=>setTimeout(r,250))]));
};
const setStyle = (p,id,css) => p.evaluate(({id,css})=>{const node=document.createElement('style');node.id=id;node.textContent=css;document.head.append(node);},{id,css});
const removeStyle = (p,id) => p.evaluate(id=>document.getElementById(id)?.remove(),id);
const geometry = p => p.evaluate(()=>{
 const ids=['hero','transformasi','desain','dari-cetak','closing'];
 const rect=e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.width,r.height].map(n=>Math.round(n*100)/100);};
 const candidates=['.hero-copy','#rebirth-core','.workshop-pin','.workshop-reading','.story-screen','.theatre-hall','#exhibition-track','.desk-pin','.desk-window','.desk-plane','.print-example[data-desk-active] .print-physical','.closing-field','.closing-actions'];
 return {scroll:scrollY,height:document.documentElement.scrollHeight,width:document.documentElement.scrollWidth,sections:ids.map(id=>rect(document.getElementById(id))),protected:candidates.map(s=>{const el=document.querySelector(s);return el?rect(el):null;})};
});
const layer = (p,sel,pseudo) => p.evaluate(({sel,pseudo})=>{
 const e=document.querySelector(sel);if(!e)return null;
 const s=getComputedStyle(e,pseudo);
 return {display:s.display,content:s.content,position:s.position,pointer:s.pointerEvents,height:parseFloat(s.height),z:s.zIndex,background:s.backgroundImage};
},{sel,pseudo});
const visibleLayer = s => s && s.display!=='none' && s.content!=='none' && s.content!=='normal' && s.position==='absolute' && s.pointer==='none' && s.height>0 && s.height<=112 && s.background!=='none';
async function layers(p,mode,label){
 const desk=await p.evaluate(()=>document.querySelector('.desk-run').getAttribute('data-desk'));
 const specs=[['#hero','::after'],['#transformasi','::before'],['#desain','::before'],['#desain','::after'],[desk==='on'?'#dari-cetak':'.desk-pin','::before'],['.closing-field','::before']];
 for(const [sel,pseudo] of specs){const state=await layer(p,sel,pseudo);check(visibleLayer(state),label+' invisible or nonlocal '+sel+pseudo+' '+JSON.stringify(state));}
 const g=await layer(p,'#desain','::before'),g2=await layer(p,'#desain','::after');
 check(g?.z==='-1'&&g2?.z==='-1',label+' Gallery treatment above content');
 const closing=await layer(p,'.closing-field','::before');
 check(closing?.height<=92&&!closing?.background.includes('url('),label+' duplicate/unbounded Closing layer');
 const exit=await layer(p,'#transformasi','::after');
 const desktop=await p.evaluate(()=>document.documentElement.classList.contains('scroll-enhanced')&&!document.documentElement.classList.contains('birth-static'));
 check(desktop?visibleLayer(exit):!visibleLayer(exit),label+' Workshop exit must not paint portrait reading panel');
 if(mode!=='normal')check(desk!=='on',label+' static fallback unexpectedly pinned');
}
async function pixelStats(a,b,y){
 const aa=await sharp(a).removeAlpha().raw().toBuffer({resolveWithObject:true});
 const bb=await sharp(b).removeAlpha().raw().toBuffer({resolveWithObject:true});
 const {width:w,height:h,channels:c}=aa.info;
 assert.equal(bb.info.width,w);assert.equal(bb.info.height,h);
 const row=Math.max(3,Math.min(h-4,Math.round(y)));
 const seam=raw=>{let total=0,n=0;for(let x=0;x<w;x+=3){for(let k=0;k<3;k++){let above=0,below=0;for(let d=1;d<=3;d++){above+=raw[((row-d)*w+x)*c+k];below+=raw[((row+d)*w+x)*c+k];}total+=Math.abs(above-below)/3;n++;}}return total/n;};
 let changed=0,outside=0,n=0;
 for(let yy=0;yy<h;yy+=2)for(let x=0;x<w;x+=3){const i=(yy*w+x)*c;const d=Math.abs(aa.data[i]-bb.data[i])+Math.abs(aa.data[i+1]-bb.data[i+1])+Math.abs(aa.data[i+2]-bb.data[i+2]);if(Math.abs(yy-row)<=112){if(d>12)changed++;n++;}else if(d>24)outside++;}
 return {controlJump:seam(aa.data),candidateJump:seam(bb.data),edgeChanged:changed,edgeSamples:n,outsideChanged:outside};
}
async function proof(a,b,y,label){
 const info=await sharp(a).metadata(),half=Math.min(135,Math.floor(info.height/3));
 const top=Math.max(0,Math.min(info.height-2*half,Math.round(y)-half));
 const crop={left:0,top,width:info.width,height:2*half};
 const w=Math.min(520,info.width),h=Math.round(crop.height*w/info.width);
 const chunks=await Promise.all([a,b].map(x=>sharp(x).extract(crop).resize(w,h).png().toBuffer()));
 const sheet=await sharp({create:{width:w*2,height:h+24,channels:3,background:'#151329'}}).composite([{input:chunks[0],left:0,top:24},{input:chunks[1],left:w,top:24},{input:Buffer.from('<svg width="'+(w*2)+'" height="24"><text x="8" y="16" fill="white" font-size="12">R41 control</text><text x="'+(w+8)+'" y="16" fill="white" font-size="12">Bridge candidate</text></svg>'),left:0,top:0}]).jpeg({quality:78}).toBuffer();
 await fs.writeFile(dir+'/'+label+'.jpg',sheet);
 // Compact inline visual proof for review through the Actions logs.
 if (/^(390x844|1440x900)-normal-/.test(label)){
  const enc=sheet.toString('base64');for(let i=0;i<enc.length;i+=2800)console.log('BRIDGE_PROOF '+label+' '+enc.slice(i,i+2800));
 }
}
async function run(size,mode='normal'){
 const [width,height]=size.split('x').map(Number),label=size+'-'+mode;
 const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,isMobile:width<600,hasTouch:width<600,reducedMotion:mode==='reduced'?'reduce':'no-preference',javaScriptEnabled:mode!=='nojs'});
 const errors=[],missing=[];p.on('pageerror',e=>errors.push(e.message));p.on('requestfailed',r=>{if(r.url().includes('/assets/world/'))missing.push(r.url());});
 try{
  await p.goto(origin,{waitUntil:'load'});await p.evaluate(()=>document.fonts.ready);
  if(mode==='normal')await p.waitForFunction(()=>['webgl','unavailable'].includes(document.querySelector('#rebirth-core').dataset.engine),{},{timeout:15000}).catch(()=>{});
  await settle(p,mode);await layers(p,mode,label);
  await setStyle(p,'bridge-qa-freeze',freezeCSS);
  for(const id of ['transformasi','desain','dari-cetak','closing']){
   const pos=await p.evaluate(id=>Math.max(0,Math.min(document.documentElement.scrollHeight-innerHeight,scrollY+document.getElementById(id).getBoundingClientRect().top-innerHeight*.5)),id);
   await p.evaluate(pos=>scrollTo({top:pos,behavior:'instant'}),pos);await settle(p,mode);await p.waitForTimeout(120);
   const y=await p.evaluate(id=>document.getElementById(id).getBoundingClientRect().top,id);
   check(y>3&&y<height-3,label+' seam outside measurable viewport '+id+' '+y);
   const before=await geometry(p),candidate=await p.screenshot({scale:'css',timeout:15000});
   await setStyle(p,'bridge-qa-control',baseCSS);await settle(p,mode);
   const baseline=await geometry(p),original=await p.screenshot({scale:'css',timeout:15000});
   await removeStyle(p,'bridge-qa-control');await settle(p,mode);
   const restored=await geometry(p);
   check(JSON.stringify(before)===JSON.stringify(baseline)&&JSON.stringify(before)===JSON.stringify(restored),label+' geometry changed '+id);
   check(before.width-width<=1,label+' horizontal overflow '+id+' '+before.width);
   if(y>3&&y<height-3){const stats=await pixelStats(original,candidate,y);check(stats.edgeChanged>0,label+' edge treatment did not affect actual pixels '+id);check(stats.candidateJump<=stats.controlJump+1.5,label+' boundary contrast regressed '+id+' '+JSON.stringify(stats));check(stats.outsideChanged<=Math.max(10,Math.ceil(width*height/100000)),label+' unexpected changes outside bounded edge '+id+' '+JSON.stringify(stats));results.push({label,id,y,...stats});await proof(original,candidate,y,label+'-'+id);}
   // No fixed veil may be introduced across Gallery, Desk or Closing.
   if(id!=='transformasi'){const veil=await p.evaluate(()=>{const e=document.getElementById('act-seam');return e.hidden&&getComputedStyle(e).display==='none';});check(veil,label+' fixed veil '+id);}
  }
  check(!errors.length,label+' runtime '+errors.join(','));check(!missing.length,label+' artwork '+missing.join(','));console.log('BRIDGE_VIEWPORT '+JSON.stringify({label,results:results.filter(x=>x.label===label),failures:failures.filter(x=>x.startsWith(label))}));
 }finally{await p.close();}
}
try{
 for(const size of dimensions)await run(size);
 if(dimensions.includes('390x844')){await run('390x844','reduced');await run('390x844','nojs');}
 await fs.writeFile(dir+'/comparison-'+dimensions[0]+'.json',JSON.stringify({results,failures},null,2));
 console.log('BRIDGE_COMPARISON '+JSON.stringify({results,failures}));
 assert.deepEqual(failures,[]);
}finally{await browser.close();}
