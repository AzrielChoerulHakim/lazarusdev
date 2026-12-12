import { chromium } from 'playwright';
import sharp from 'sharp';
import fs from 'node:fs/promises';
const [width,height]=(process.env.VIEWPORT||'390x844').split('x').map(Number), mobile=width<600;
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:mobile?2:1,isMobile:mobile,hasTouch:mobile,reducedMotion:'no-preference'});
const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('http://127.0.0.1:4186/lazarusdev/',{waitUntil:'load'});await page.evaluate(()=>document.fonts.ready);await page.waitForFunction(()=>['webgl','unavailable'].includes(document.querySelector('#rebirth-core').dataset.engine),{},{timeout:20000}).catch(()=>{});
const frames=await page.evaluate(async()=>{
 const ids=['hero','transformasi','desain','dari-cetak','closing'],sels=['.hero-stage','.workshop-pin','.theatre-hall','.desk-pin','.closing-field','.story-screen','.workshop-reading','#rebirth-core'];
 const els=sels.map(s=>document.querySelector(s)), out=[], gaps=[], root=document.documentElement;
 const raf=()=>new Promise(requestAnimationFrame), max=()=>root.scrollHeight-innerHeight;
 const rect=e=>{if(!e)return null;let r=e.getBoundingClientRect();return [r.x,r.y+scrollY,r.width,r.height].map(n=>Math.round(n*100)/100)};
 let last=0;
 const frame=async(y,dir)=>{window.scrollTo({top:y,behavior:'instant'});let t=await raf();if(last)gaps.push(t-last);last=t;await raf();
 const current=ids.findLast(id=>document.getElementById(id).getBoundingClientRect().top<=innerHeight*.5)||'hero';
 const d=document.querySelector('.desk-run'),p=document.querySelector('.desk-pin'),can=document.querySelector('.ascension-render'), active=d.querySelector('[data-desk-active]'),w=root.clientWidth;
 const figures=[...d.querySelectorAll('.print-physical')].map(e=>{const b=e.getBoundingClientRect(),pr=p.getBoundingClientRect();return [b.left-pr.left,b.top-pr.top,b.width,b.height].map(n=>Math.round(n*100)/100)});
 out.push({y:scrollY,dir,current,viewport:w,overflow:root.scrollWidth-w,rects:els.map(rect),docH:root.scrollHeight,deskMode:d.dataset.desk||'static',deskOffset:Number(d.dataset.deskOffset||0),deskView:d.dataset.deskView||'',figures,active:active?.dataset.printCase||'',phase:active?.dataset.printPhase||'',camera:can?.dataset.cameraDistance||'',scene:can?.dataset.scene||'',progress:Number(can?.dataset.progress||0),seam:document.querySelector('#act-seam')?.dataset.actCut||''});};
 const end=max(), step=mobileStep();function mobileStep(){return innerWidth<600?24:40}
 let positions=[];for(let y=0;y<end;y+=step)positions.push(y);positions.push(end);
 for(const y of positions)await frame(y,1);
 for(const y of positions.slice().reverse())await frame(y,-1);
 return {out,gaps,end,step};
});
const {out,gaps,end,step}=frames;
// Compare the actual paper (not its fullscreen figure wrapper) immediately around both DOM handoffs.
const boundary=await page.evaluate(async()=>{
 const d=document.querySelector('.desk-run'),pin=d.querySelector('.desk-pin');if(d.dataset.desk!=='on')return {checked:0,max:0,cases:[]};
 const items=[...d.querySelectorAll('[data-print-case]')],travel=(d.offsetHeight-pin.offsetHeight)/3.8,top=parseFloat(getComputedStyle(pin).top)||0,start=scrollY+d.getBoundingClientRect().top-top;
 const raf=()=>new Promise(requestAnimationFrame);
 const pose=async(i,y)=>{scrollTo({top:Math.round(y),behavior:'instant'});await raf();await raf();const f=items[i].querySelector('.print-physical'),p=f.firstElementChild,b=p.getBoundingClientRect(),r=pin.getBoundingClientRect();return{rect:[b.left-r.left,b.top-r.top,b.width,b.height],parked:items[i].hasAttribute('data-parked'),visible:getComputedStyle(f).visibility==='visible'};};
 const cases=[];for(let i=0;i<items.length;i++){for(const t of (i===items.length-1?[.16]:[.16,.88])){const y=start+(.8+i+t)*travel,a=await pose(i,Math.floor(y)-1),b=await pose(i,Math.ceil(y)+1);cases.push({i,t,a,b,delta:Math.max(...a.rect.map((x,k)=>Math.abs(x-b.rect[k])))});}}
 return{checked:cases.length,max:Math.max(0,...cases.map(x=>x.delta)),cases};
});
console.log('DESK_BOUNDARY '+JSON.stringify(boundary));const issues=[],byY=new Map(),ranges={},modes=new Set();
for(const f of out){modes.add(f.deskMode);if(f.overflow>1)issues.push({type:'overflow',y:f.y,p:f.overflow});if(f.dir===1)byY.set(f.y,f);const q=ranges[f.current]??= {count:0,widthMin:Array(8).fill(Infinity),widthMax:Array(8).fill(-Infinity),heightMin:Array(8).fill(Infinity),heightMax:Array(8).fill(-Infinity)};q.count++;f.rects.forEach((b,i)=>{if(b&&b[2]>0){q.widthMin[i]=Math.min(q.widthMin[i],b[2]);q.widthMax[i]=Math.max(q.widthMax[i],b[2]);q.heightMin[i]=Math.min(q.heightMin[i],b[3]);q.heightMax[i]=Math.max(q.heightMax[i],b[3]);}});}
let reverseMax=0,reverseCount=0,deskMaxStep=0,deskStepAt=0,frameWidthStep=0,frameWidthAt=0,progressBacktracks=0,docMin=Infinity,docMax=0;let prev=null;
for(const f of out){docMin=Math.min(docMin,f.docH);docMax=Math.max(docMax,f.docH);if(f.dir===-1){const a=byY.get(f.y);if(a&&a.deskMode==='on'&&f.current==='dari-cetak'&&a.deskView===f.deskView){reverseCount++;for(let j=0;j<f.figures.length;j++)for(let k=0;k<4;k++)reverseMax=Math.max(reverseMax,Math.abs(f.figures[j][k]-a.figures[j][k]));}}
 if(prev&&prev.dir===f.dir&&Math.abs(f.y-prev.y)<=step+2){for(let i=0;i<5;i++){let a=prev.rects[i],b=f.rects[i];if(a&&b){let d=Math.abs(a[2]-b[2]);if(d>frameWidthStep){frameWidthStep=d;frameWidthAt=f.y;}}}
 if(f.current==='dari-cetak'&&prev.current==='dari-cetak'&&f.deskMode==='on'&&prev.deskMode==='on'){for(let j=0;j<f.figures.length;j++){let a=prev.figures[j],b=f.figures[j];let d=Math.max(...a.map((v,k)=>Math.abs(v-b[k])));if(d>deskMaxStep){deskMaxStep=d;deskStepAt=f.y;}}}
 if(f.scene==='story'&&prev.scene==='story'&&(f.progress-prev.progress)*f.dir<-.004)progressBacktracks++;
 }prev=f;}
const sorted=gaps.slice().sort((a,b)=>a-b), pct=p=>Math.round(sorted[Math.floor((sorted.length-1)*p)]||0);
const summary={width,height,boundary,frames:out.length,step,end,frameWidthStep,frameWidthAt,docMin,docMax,reverseCount,reverseMax,deskMaxStep,deskStepAt,progressBacktracks,overflowCount:issues.length,errors,modes:[...modes],sampleInterval:{median:pct(.5),p95:pct(.95),max:pct(1),over50:gaps.filter(x=>x>50).length},ranges};
console.log('SCROLL_SUMMARY '+JSON.stringify(summary));
await fs.mkdir('artifacts/scroll',{recursive:true});await fs.writeFile('artifacts/scroll/trace.json',JSON.stringify(frames));await fs.writeFile('artifacts/scroll/summary.json',JSON.stringify(summary,null,2));
// The edge blend is a bounded, document-anchored decorative layer, not another sticky frame.
const edgeChecks=await page.evaluate(()=>{const d=document.querySelector('.desk-run'),c=document.querySelector('.closing-field'),a=getComputedStyle(d,'::after'),b=getComputedStyle(c,'::before'),h=parseFloat(b.height);return[{section:'single-closing-seam',pass:(a.content==='none'||a.content==='normal')&&b.position==='absolute'&&b.pointerEvents==='none'&&h>0&&h<=92&&!b.backgroundImage.includes('url(')}];});
console.log('EDGE_BLEND '+JSON.stringify(edgeChecks));
await fs.writeFile('artifacts/scroll/edge-blend.json',JSON.stringify(edgeChecks,null,2));
// Browser regression: move through Gallery entry and exit in both directions. The former overlay must never paint.
const gallerySeams=await page.evaluate(async()=>{const results=[],root=document.documentElement,el=document.getElementById('act-seam'),header=root.classList.contains('scroll-enhanced')?document.querySelector('.mast').getBoundingClientRect().height:0,line=header+(innerHeight-header)*.54;const raf=()=>new Promise(requestAnimationFrame);for(const id of ['desain','dari-cetak','closing']){const top=scrollY+document.getElementById(id).getBoundingClientRect().top;for(const delta of [-100,-60,-20,0,20,60,100,60,20,0,-20,-60,-100]){scrollTo({top:Math.round(top-line+delta),behavior:'instant'});await raf();await raf();results.push({id,delta,cut:el.dataset.actCut||'',hidden:el.hidden,pass:el.hidden&&getComputedStyle(el).display==='none'});}}return results;});
console.log('GALLERY_NO_VEIL '+JSON.stringify({samples:gallerySeams.length,failures:gallerySeams.filter(x=>!x.pass)}));
await fs.writeFile('artifacts/scroll/gallery-no-veil.json',JSON.stringify(gallerySeams,null,2));
// Verify the real Hero–Workshop flag in both directions using the same native boundary.
const flagSeams=await page.evaluate(async()=>{
 const el=document.getElementById('act-seam'),root=document.documentElement,head=root.classList.contains('scroll-enhanced')?document.querySelector('.mast').getBoundingClientRect().height:0;
 const available=innerHeight-head,line=head+available*.54,radius=Math.min(190,Math.max(48,available*.20)),top=scrollY+document.getElementById('transformasi').getBoundingClientRect().top;
 const raf=()=>new Promise(requestAnimationFrame),samples=[];
 for(const d of [-1.12,-.35,0,.35,1.12,.35,0,-.35,-1.12]){
  scrollTo({top:Math.round(top-line+d*radius),behavior:'instant'});await raf();await raf();
  const active=Math.abs(d)<1,c=getComputedStyle(el),p=getComputedStyle(el,'::before'),r=el.getBoundingClientRect();
  samples.push({d,shift:el.style.getPropertyValue('--cut-x'),pass:active?!el.hidden&&el.dataset.actCut==='flag'&&c.pointerEvents==='none'&&p.backgroundImage.includes('workshop-mobile.webp')&&Math.abs(r.width-innerWidth)<=1&&Math.abs(r.height-innerHeight)<=2:el.hidden&&c.display==='none'});
 }
 return samples;
});
console.log('FLAG_SWEEP '+JSON.stringify(flagSeams));
await fs.writeFile('artifacts/scroll/flag-sweep.json',JSON.stringify(flagSeams,null,2));
const points=await page.evaluate(()=>{let r=document.documentElement;const pos=e=>e.getBoundingClientRect().top+scrollY;const m=r.scrollHeight-innerHeight;const result=[];for(const id of ['hero','transformasi','desain','dari-cetak','closing']){const e=document.getElementById(id),top=pos(e),end=Math.min(m,top+e.offsetHeight-innerHeight);result.push([id+'-entry',Math.min(m,top)]);if(end>top+20)result.push([id+'-mid',Math.min(m,(top+end)/2)]);if(id==='dari-cetak'&&end>top+20){result.push([id+'-early',top+(end-top)*.2],[id+'-late',top+(end-top)*.8]);}if(id!=='closing')result.push([id+'-handoff',Math.min(m,Math.max(0,top+e.offsetHeight-innerHeight*.5))]);}return result});
const edges=await page.evaluate(()=>['desain','dari-cetak','closing'].flatMap(id=>{const y=document.getElementById(id).getBoundingClientRect().top+scrollY,mid=innerHeight*.5,max=document.documentElement.scrollHeight-innerHeight;return [-80,0,80].map(delta=>[id+'-seam-'+(delta<0?'before':delta>0?'after':'center'),Math.max(0,Math.min(max,y-mid+delta))]);}));points.push(...edges);const flagPoints=await page.evaluate(()=>{const head=document.documentElement.classList.contains('scroll-enhanced')?document.querySelector('.mast').getBoundingClientRect().height:0,available=innerHeight-head,line=head+available*.54,radius=Math.min(190,Math.max(48,available*.20)),top=scrollY+document.getElementById('transformasi').getBoundingClientRect().top;return [-.35,0,.35].map((d,i)=>['flag-'+['entry','cover','exit'][i],Math.round(top-line+d*radius)]);});points.push(...flagPoints);
if(deskStepAt)points.push(['largest-desk-step-before',Math.max(0,deskStepAt-step)],['largest-desk-step-after',deskStepAt]);
const tiles=[];let tw=mobile?250:400,th=Math.round(tw*height/width),cols=mobile?3:2;
for(const [name,y] of points){await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),y);await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));await page.waitForTimeout(80);const buf=await page.screenshot({scale:'css',path:'artifacts/scroll/'+name+'.png'});tiles.push({input:await sharp(buf).resize(tw,th).jpeg({quality:80}).toBuffer(),name});}
const labelH=20;const composites=[];for(let i=0;i<tiles.length;i++){let x=(i%cols)*tw,y=Math.floor(i/cols)*(th+labelH);composites.push({input:tiles[i].input,left:x,top:y+labelH});let safe=tiles[i].name.replace(/[^a-zA-Z0-9-]/g,'');composites.push({input:Buffer.from('<svg width="'+tw+'" height="'+labelH+'"><rect width="100%" height="100%" fill="#151329"/><text x="5" y="14" fill="white" font-size="12">'+safe+'</text></svg>'),left:x,top:y});}
const jpg=await sharp({create:{width:cols*tw,height:Math.ceil(tiles.length/cols)*(th+labelH),channels:3,background:'#151329'}}).composite(composites).jpeg({quality:70}).toBuffer();await fs.writeFile('artifacts/scroll/contact.jpg',jpg);const b64=jpg.toString('base64');for(let i=0;i<b64.length;i+=2800)console.log('SCROLL_VISUAL '+b64.slice(i,i+2800));
if(mobile){const target=await page.evaluate(()=>{const d=document.querySelector('.desk-run');return d.getBoundingClientRect().top+scrollY+(d.offsetHeight-innerHeight)*.45});await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),target);await page.waitForTimeout(100);const state=()=>page.evaluate(()=>({y:scrollY,w:document.documentElement.clientWidth,overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,offset:document.querySelector('.desk-run').dataset.deskOffset,mode:document.querySelector('.desk-run').dataset.desk,pin:document.querySelector('.desk-pin').getBoundingClientRect().toJSON()}));const before=await state();await page.setViewportSize({width,height:height-88});await page.waitForTimeout(200);const short=await state();await page.setViewportSize({width,height});await page.waitForTimeout(200);const restored=await state();console.log('RESIZE_SUMMARY '+JSON.stringify({before,short,restored}));if(before.mode==='on'&&(short.mode!=='on'||restored.mode!=='on'||Math.abs(Number(short.offset)-Number(before.offset))>.025||Math.abs(Number(restored.offset)-Number(before.offset))>.025))process.exitCode=1;}
await browser.close();if(issues.length||errors.length||frameWidthStep>1||progressBacktracks>0||reverseMax>2||boundary.max>2.5||edgeChecks.some(x=>!x.pass)||gallerySeams.some(x=>!x.pass)||flagSeams.some(x=>!x.pass)||flagSeams[1].shift!==flagSeams[7].shift||flagSeams[2].shift!==flagSeams[6].shift||flagSeams[3].shift!==flagSeams[5].shift||boundary.cases.some(x=>!x.a.visible||!x.b.visible||x.a.parked===x.b.parked))process.exitCode=1;
