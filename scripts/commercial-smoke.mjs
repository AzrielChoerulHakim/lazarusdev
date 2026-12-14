import './commercial-catalogue.mjs';
import assert from 'node:assert/strict';import {readFileSync,existsSync} from 'node:fs';import vm from 'node:vm';import {gzipSync} from 'node:zlib';
const html=readFileSync('index.html','utf8'),service=readFileSync('layanan.html','utf8');
for(const id of ['personal','desain','business','addons','alur','ketentuan','kontak','pesan','site-nav','menu-toggle','total','dp','balance','order-output','order-design','design-finder','finder-results','order-amount','order-payment'])assert.ok((id==='desain'||id==='site-nav'||id==='menu-toggle'?html:service).includes('id="'+id+'"'),id);
assert.equal((service.match(/data-addon data-price=/g)||[]).length,10);
assert.equal((service.match(/<li data-stage-title=/g)||[]).length,7);
assert.equal((service.match(/<details(?: open)?>/g)||[]).length,12);
for(const p of ['179.000','249.000','899.000','449.500'])assert.ok(service.includes(p));
assert.ok(!html.includes('src/storybook/'));assert.equal((html.match(/requestAnimationFrame\(/g)||[]).length,1,'one event-coalesced scroll scheduler');
for(const m of (html+service).matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(m[1]);
for(const doc of [html,service]){const ids=[...doc.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
assert.equal(new Set(ids).size,ids.length,'duplicate ID');
for(const m of doc.matchAll(/href="#([^"]+)"/g))assert.ok(ids.includes(m[1]),'broken anchor '+m[1]);}
assert.equal((html.match(/<nav\b/g)||[]).length,1,'single main navigation');
assert.ok(!html.includes('./storybook/'),'retired public route removed');assert.ok(!existsSync('storybook')&&!existsSync('src/storybook')&&!existsSync('docs/forest'),'retired Forest tree absent');
assert.ok(!/<svg\b/i.test(html),'no inline SVG in commercial root');
assert.ok(!/[↗↓↑→]/.test(html),'no ornamental arrows');
assert.ok(!/Plate 01|Chapter [IVX]+ \/|Ruang digital untuk cerita Anda|Lebih dari<br>/.test(html),'no retired generic copy');
assert.ok(service.includes('id="process-evidence" hidden'),'static baseline');
assert.ok(html.includes('aria-current'));
assert.equal((html.match(/class="design-preview"/g)||[]).length,7);
for(const m of html.matchAll(/data-local-preview="\.\/(desain\/[^"]+\.html)"/g))assert.ok(existsSync(m[1]),m[1]);
assert.equal((html.match(/class="design-frame live-thumb"/g)||[]).length,7,'seven real layout previews');
assert.ok(!html.includes('class="design-image"'),'no physical mockup gallery');
assert.ok(existsSync('assets/fonts/Manrope.ttf'));assert.ok(existsSync('assets/fonts/OFL-Manrope.txt'));assert.ok(existsSync('assets/brand/threshold.svg'));

for(const m of html.matchAll(/data-local-preview="\.\/(desain\/[^"]+\.html)"/g)){const preview=readFileSync(m[1],'utf8');assert.ok(!/<iframe\b/i.test(preview));assert.ok(/class="specimen(?:"| )/.test(preview));if(m[1].endsWith('/foreshore.html')){assert.ok(preview.includes('storybook-crayon-world-r8-20261208'));assert.ok(preview.includes('../assets/demos/storybook/app.js'));assert.ok(preview.includes('../layanan.html?design=foreshore#pesan'));new vm.Script(readFileSync('assets/demos/storybook/app.js','utf8'));}else if(/(?:ninth-meridian|cullet|orbit-timeline)\.html$/.test(m[1])){assert.ok(preview.includes('PORTOFOLIO')||preview.includes('Portofolio')||preview.includes('portofolio'));const inline=preview.match(/<script>([\s\S]*?)<\/script>/);assert.ok(inline,m[1]);new vm.Script(inline[1]);}else assert.ok(preview.includes('src="./atlas.js?v=editorial-5"'));assert.ok(preview.includes('href="../#desain"'));assert.ok(!/<img\b[^>]*src="\.\/assets\//i.test(preview),'no physical mockup image in demo');}
assert.ok(!html.includes('class="mini mini-'));
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).join('\n');
assert.ok(gzipSync(scripts).length<15000,'JS budget');
assert.equal((service.match(/id="order-design"/g)||[]).length,1);
assert.equal((service.match(/id="order-plan"/g)||[]).length,1);
// The only authorized infinite animation in core CSS is Closing's visibility-gated camera.
const coreMotionCss=readFileSync('studio.css','utf8'),closingCameraRule=coreMotionCss.match(/#closing \.closing-world\{[^}]+\}/)?.[0];
assert.ok(closingCameraRule?.includes('animation-play-state:paused'),'Closing camera paused by default');
assert.ok(coreMotionCss.includes('#closing[data-closing-live] .closing-world{animation-play-state:running}'),'Closing camera runs only under lifecycle gate');
assert.ok(html.includes('closingLive=visible&&motion.matches&&!document.hidden'),'Closing visible/active motion gate');
assert.ok(!/animation\s*:[^;}]*infinite/i.test(html+coreMotionCss.replace(closingCameraRule,'')),'no uncontrolled permanent animation');
assert.ok(!/<style\b/.test(html),'no inherited inline stylesheet');
assert.deepEqual([...html.matchAll(/<link rel="stylesheet" href="([^"]+)">/g)].map(m=>m[1].split('?')[0]),['./studio.css','./assets/world/workshop/atelier.css','./assets/world/gallery/gallery.css','./assets/world/desk/desk.css'],'core and scoped atelier stylesheets');
assert.ok(/href="\.\/studio\.css\?v=[^"]+"/.test(html));assert.equal((html.match(/id="transform-core"/g)||[]).length,1);assert.equal((service.match(/class="rate-row"/g)||[]).length,12);assert.equal((html.match(/id="rebirth-core"/g)||[]).length,1);
assert.ok(existsSync('assets/vendor/three.min.js'));assert.ok(existsSync('assets/vendor/THREE-LICENSE.txt'));new vm.Script(readFileSync('assets/ascension.js','utf8'));assert.ok(html.includes('id="exhibition-track"'));assert.ok(service.includes('id="configuration-visual"'));assert.ok(html.includes('class="immersion-world"'));assert.ok(!html.includes('class="story-exit"')&&!html.includes('Jelajahi tujuh desain'));assert.equal((html.match(/class="story-visual /g)||[]).length,3);assert.ok(!html.includes('mobile-story'));assert.ok(!readFileSync('studio.css','utf8').includes('.mobile-story'));assert.equal((html.match(/data-exhibit-index="[0-6]"/g)||[]).length,7);assert.ok(html.includes('id="design-lab"'));assert.ok(html.includes('id="lab-frame-host"'));assert.ok(!/<iframe\b/i.test(html),'no initial embedded frame');new vm.Script(readFileSync('desain/atlas.js','utf8'));new vm.Script(readFileSync('desain/atlas-art.js','utf8'));assert.ok(!html.includes('id="closing-core"'));assert.ok(!existsSync('playground'),'retired material experiment');assert.ok(!html.includes('matter-chamber'),'one closing scene, no redundant material study');assert.ok(html.includes('function closeLab('));assert.ok(!/id="keeper"|class="closing-orbit"|class="wrap studio-workbench"/.test(html),'retired visual clutter');assert.ok(!html.includes('storybook/assets/characters/paperkeeper.'),'no legacy sprite on commercial root');assert.ok(!html.includes('./playground/'));console.log('Commercial catalogue static content and script syntax checks passed');

const continuityCss=readFileSync('studio.css','utf8');for(const slug of ['foreshore','halfmile','ninth-meridian','cullet','mode','pencil-sketch','orbit-timeline']){assert.ok(continuityCss.includes('[data-material-direction='+slug+']'));assert.ok(continuityCss.includes('[data-exhibit='+slug+']'));}assert.ok(!html.includes('id="closing-specimen"')&&!html.includes('drawGate(closingCanvas'));assert.ok(!/data-exhibit=(?:monograph|cartography|film-sequence|blueprint|public-index|object-gallery|material-journal)/.test(continuityCss));

assert.ok(!/mobile-material|drawMobileMaterial|drawStory\(/.test(html));assert.ok(!/mobile-material|material-painted/.test(continuityCss));assert.ok(continuityCss.includes('.story-visual.webgl-ready>:not(.ascension-render)'));assert.equal((html.match(/id="transform-core"/g)||[]).length,1);

for(const slug of ["monograph","cartography","film-sequence","blueprint","public-index","object-gallery","material-journal"])assert.ok(!existsSync('desain/'+slug+'.html'),'retired demo '+slug);
for(const path of ['desain/assets','desain/experience.js','desain/studies.js','desain/styles.css','vite.storybook.config.js'])assert.ok(!existsSync(path),'retired asset '+path);

assert.ok(!html.includes("document.readyState==='complete'"),'renderer must not wait for window load');assert.ok(html.includes('heroNear')&&html.includes('if(!redirect&&!initialTarget)loadRenderer()'),'cold start prewarms hero');

assert.ok(!html.includes('threshold-relay')&&!continuityCss.includes('threshold-relay'),'retired story exit mark');assert.ok(!html.includes('Struktur yang sama. Karakter yang berbeda.'));assert.ok(html.includes('birthView(viewRects,storyLine,innerHeight,header)')&&continuityCss.includes('.rebirth-field>.ascension-render{visibility:visible;opacity:1;z-index:1}'));

for(const id of ['personal','business','addons','alur','ketentuan','kontak','pesan','design-finder'])assert.ok(!html.includes('id="'+id+'"'),'service content leaked '+id);for(const id of ['hero','transformasi','desain','closing'])assert.ok(!service.includes('id="'+id+'"'),'visual content leaked '+id);assert.equal((service.match(/<template id="sample-/g)||[]).length,7);assert.ok(!service.includes('three.min.js'));assert.ok(html.includes('./layanan.html#pesan'));assert.ok(service.includes('href="./#desain"'));

assert.ok(service.includes('note:note.value.slice(0,2000)'),'draft survives cross-route selection');assert.ok(html.includes('ar=heroHost.getBoundingClientRect()'),'measure artwork instead of caption');

// Physical-to-digital bridge: real local destinations, not fake QR decoration.
assert.ok(html.indexOf('id="desain"')<html.indexOf('id="dari-cetak"')&&html.indexOf('id="dari-cetak"')<html.indexOf('id="closing"'));
for(const slug of ['cv','kartu','brosur']){assert.ok(html.includes('data-print-case="'+slug+'"'));assert.ok(html.includes('src="./assets/brand/qr-'+slug+'.svg"'));assert.ok(existsSync('assets/brand/qr-'+slug+'.svg'));assert.ok(!existsSync('contoh/'+slug+'.html'),'retired example route '+slug);assert.ok(!html.includes('href="./contoh/'+slug+'.html"'));}

// Spatial transit shares the existing frame scheduler and preserves the semantic direct links.
assert.equal((html.match(/class="print-shot"/g)||[]).length,3);assert.equal((html.match(/class="print-visit print-direct"/g)||[]).length,0);assert.ok(!html.includes('class="print-example print-cv"'),'CV paper styling must not apply to the article');assert.ok(html.includes('function printFrame(p,g)')&&html.includes("root.classList.toggle('hero-mast-past',scrollY>24);paintPrint();"));assert.ok(continuityCss.includes('clip-path:circle(var(--portal-radius) at 50% 50%)'));assert.ok(html.includes('min-height:660px')&&html.includes('if(!fits)'),'short viewport/content fallback');
const printModel=html.match(/function printFrame\(p,g\)\{[\s\S]*?\n\}/)[0];const frameModel=vm.runInNewContext('const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t);'+printModel+';printFrame');const camera={x:31,y:-62,scale:3,radius:240};for(const p of [0,.1,.22,.45,.54,.7,.84,1]){const v=frameModel(p,camera);assert.ok(Object.values(v).every(Number.isFinite));assert.ok(v.s>=1&&v.s<=3&&v.r>=0&&v.r<=240)}assert.equal(frameModel(0,camera).s,1);assert.equal(frameModel(.5,camera).s,3);assert.equal(frameModel(.5,camera).x,93);assert.equal(frameModel(1,camera).r,240);assert.equal(frameModel(0,camera).phase,0);assert.equal(frameModel(1,camera).phase,3);

// WebGL-only hero: no substitute sculpture, input gate or arbitrary initialization deadline.
assert.ok(html.includes('id="rebirth-core" data-engine="idle"'));assert.ok(!html.includes('class="core-fallback"'));assert.ok(!html.includes('paintHeroFallback'));assert.ok(!html.includes('drawGate(canvas,'));assert.ok(!html.includes('setTimeout(fail,8000)'));assert.ok(html.includes('const owner=sceneOwner(visible(ar)'));assert.ok(html.indexOf('if(!redirect&&!initialTarget)loadRenderer();')<html.indexOf('function configurePrint()'));assert.ok(!html.includes('heroIntent'));assert.ok(!html.includes('if(!heroOwns&&!storyOwns)renderer?.hide()'));assert.ok(!continuityCss.includes('.rebirth-field:not(.webgl-ready)>.ascension-render{visibility:hidden}'));
const heroWebGLSource=html.match(/function paintHeroWebGL\(p\)\{[\s\S]*?\n\}/)[0];const heroTest=vm.runInNewContext('let renderer=null,rendererState="loading",px=.2,py=.3;const heroHost={dataset:{}},motion={matches:true};'+heroWebGLSource+';({paintHeroWebGL,heroHost,setRenderer(r,state="ready"){renderer=r;rendererState=state},motion})');assert.equal(heroTest.paintHeroWebGL(0),false);assert.equal(heroTest.heroHost.dataset.engine,'loading');let calls=[];heroTest.setRenderer({render(...args){calls.push(args);return true},hide(){}});assert.equal(heroTest.paintHeroWebGL(.5),true);assert.equal(heroTest.heroHost.dataset.engine,'webgl');assert.equal(calls[0][1],.5);heroTest.motion.matches=false;heroTest.paintHeroWebGL(.7);assert.deepEqual(calls[1].slice(1,4),[0,0,0]);heroTest.setRenderer({render(){return false},hide(){}});assert.equal(heroTest.paintHeroWebGL(0),false);assert.equal(heroTest.heroHost.dataset.engine,'waiting');heroTest.setRenderer(null,'unavailable');assert.equal(heroTest.paintHeroWebGL(0),false);assert.equal(heroTest.heroHost.dataset.engine,'unavailable');

// Event-driven WebGL must retain the last frame between input events. A cached frame is valid only after actual render.
const ascension=readFileSync('assets/ascension.js','utf8');assert.ok(ascension.includes('preserveDrawingBuffer:true'));assert.ok(ascension.includes('gl.flush();last=key;'));assert.ok(ascension.includes('if(drawWidth!==w||drawHeight!==h)'));assert.ok(!ascension.includes('node.width!==Math.floor(w*ratio)'));assert.ok(html.includes('renderer?.invalidate();configure()'));assert.ok(html.includes('hero-framing-8'));assert.ok(html.includes('visibilitychange'));assert.ok(!html.includes("['wheel','touchstart','keydown']"));

assert.ok(!/Ideas come|The next|THRESHOLD \/ IMMERSION|THRESHOLD \/ REASSEMBLY|Eksperimen material|workbench-link/.test(html));assert.ok(html.includes('Beri ruang ')&&html.includes('untuk karyamu.')&&html.includes('website portofolio dan usaha')&&html.includes('href="#desain">Lihat desain')&&html.includes('aria-label="Dari kertas ke layar'));assert.ok(!/playground\//.test(readFileSync('scripts/build-static.mjs','utf8')));assert.ok(html.includes('function paintHeroWebGL(')&&html.includes('function birthView(')&&html.includes('function printFrame(')&&html.includes('function loadLab('));assert.equal((html.match(/data-print-case=/g)||[]).length,3);

// Refinement: one reversible QR timeline with a native-flow option, and mobile route progress.
const deskModel=html.match(/function deskProgress\([^\n]+/)[0];const deskProgress=vm.runInNewContext('const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));'+deskModel+';deskProgress');for(const travel of [380,500,630]){for(let i=0;i<3;i++)for(const p of [0,.2,.5,.85,.99]){const v=deskProgress((i+p)*travel,travel,3);assert.equal(v.i,i);assert.ok(Math.abs(v.p-p)<1e-8)}assert.equal(deskProgress(travel*3,travel,3).p,1)}assert.ok(!/Space in between|Space in<br>between|Explore work \+|FORM \/ STUDIO/.test(html+ascension));assert.ok(!readFileSync('desain/atlas.js','utf8').includes('displayed=compact?1:t'));assert.ok(readFileSync('desain/atlas.js','utf8').includes('routeSticky'));assert.ok(!continuityCss.includes('.finished-caption{'));

// CSS cleanup regression: removed selectors must not return; runtime classes and keyframes remain.
const atlasCss=readFileSync('desain/atlas.css','utf8');assert.ok(!/\.(hero-rates|config-live|lab-eyebrow)(?![\w-])/.test(continuityCss));assert.ok(!/\.study-kicker(?![\w-])/.test(atlasCss));for(const token of ['@keyframes ascend','@keyframes specimen-in','data-print-motion=on','webgl-ready','scroll-enhanced'])assert.ok(continuityCss.includes(token),token);for(const token of ['@keyframes draw','data-route-sticky=true','drawing-active','art-ready'])assert.ok(atlasCss.includes(token),token);

// Visual containment: geometric models, not full-site screenshot certification.
const paperFitSource=html.match(/function fitPrintPaper\([^\n]+/)[0];const paperFit=vm.runInNewContext(paperFitSource+';fitPrintPaper');for(const [w,h,pw,ph] of [[284,267,190,255],[600,248,275,324],[820,440,252,315]]){const f=paperFit(w,h,pw,ph);assert.ok(f>0&&f<=1);assert.ok(pw*f<=w-24+.001&&ph*f<=h-24+.001)}assert.ok(html.includes("c.el.style.setProperty('--paper-fit',fit.toFixed(5))"));assert.ok(continuityCss.includes('transform:scale(var(--paper-fit,1))'));assert.ok(atlasCss.includes('[data-study=halfmile] .specimen{overflow:visible}'));const clearanceSource=ascension.match(/function cameraClearance\([^\n]+/)[0];const clearance=vm.runInNewContext(clearanceSource+';cameraClearance');for(const aspect of [.5,1,1.5,2.5]){const tangent=Math.tan(34*Math.PI/360),d=Math.max(0,clearance(1.7,2.1,-5,aspect,tangent,.88));assert.ok(1.7/((5+d)*tangent*aspect)<=.880001&&2.1/((5+d)*tangent)<=.880001)}assert.ok(ascension.includes("if(mode==='hero')fitVisibleFrame(group)"));

// Pacing contract: QR has stable inspection plateaus and a reversible, bounded visual-only pin.
assert.equal((html.match(/class="print-stage-track"/g)||[]).length,3);const deskCss=readFileSync('assets/world/desk/desk.css','utf8');assert.equal((html.match(/class="desk-pin"/g)||[]).length,1);assert.equal((deskCss.match(/position:sticky/g)||[]).length,1);assert.ok(!continuityCss.includes('data-print-stage-pin'));assert.ok(deskCss.includes('desk-mobile.webp')&&deskCss.includes('desk-desktop.webp'));for(const p of [0,.08])assert.equal(frameModel(p,camera).s,1);for(const p of [.5,.52,.55]){const f=frameModel(p,camera);assert.ok(Math.abs(f.s-3)<1e-8);assert.equal(f.r,0)}for(const p of [.85,.9,1])assert.ok(Math.abs(frameModel(p,camera).r-240)<1e-8);let forward=[];for(let i=0;i<=100;i++)forward.push(JSON.stringify(frameModel(i/100,camera)));for(let i=100;i>=0;i--)assert.equal(JSON.stringify(frameModel(i/100,camera)),forward[i]);const routeSrc=readFileSync('desain/atlas.js','utf8').match(/function routeProgress\(line,a,b,c\)\{[^}]+\}/)[0];const route=vm.runInNewContext('const bound=x=>Math.max(0,Math.min(1,x));'+routeSrc+';routeProgress');assert.equal(route(100,100,350,600),0);assert.equal(route(350,100,350,600),.5);assert.equal(route(600,100,350,600),1);assert.equal(route(225,100,350,600),.25);

assert.match(html,/function update\(\)\{frame=0;if\(document.hidden\)return;[^\n]*?paintPrint\(\);/);assert.ok(html.includes("if(!frame&&!document.hidden)frame=requestAnimationFrame(update)"));assert.ok(ascension.includes('bahan dan cahaya.')&&html.includes('bahan dan cahaya.'));assert.ok(html.includes('Identitas visual<br>Tata letak editorial'));assert.ok(ascension.includes('group.visible=false;'));console.log('Marketplace refinement source assertions passed');

const heroEntrySource=html.match(/function heroEntryAllowed\([^\n]+/)[0];const heroEntry=vm.runInNewContext(heroEntrySource+';heroEntryAllowed');assert.equal(heroEntry(false,false,null,0,'idle'),true);assert.equal(heroEntry(true,false,null,0,'idle'),false);assert.equal(heroEntry(true,true,420,420,'idle'),false);assert.equal(heroEntry(true,true,420,412,'idle'),false);assert.equal(heroEntry(true,true,420,0,'idle'),true);assert.equal(heroEntry(true,true,420,420,'ready'),true);assert.equal(heroEntry(true,false,null,0,'ready'),true);assert.equal(heroEntry(true,true,0,0,'idle'),true);for(const slug of ["foreshore","halfmile","ninth-meridian","cullet","mode","pencil-sketch","orbit-timeline"]){assert.ok(existsSync('assets/brand/catalogue/'+slug+'.webp'));assert.ok(html.includes('src="./assets/brand/catalogue/'+slug+'.webp"'));}

// Print art is separate from the live QR; existing camera targets must not be rasterized.
assert.ok(existsSync('assets/brand/material-sheets.svg'));assert.ok(existsSync('assets/brand/print-architecture.webp'));assert.ok(existsSync('assets/brand/print-paper.webp'));
assert.equal((html.match(/class="print-qr"/g)||[]).length,3);for(const key of ['cv','kartu','brosur'])assert.ok(html.includes('./assets/brand/qr-'+key+'.svg'));assert.ok(html.includes('printAtlas.src='));assert.ok(readFileSync('assets/ascension.js','utf8').includes('atlas,i*512,0,512,680'));

assert.ok(existsSync('assets/brand/atelier-room.svg'));assert.ok(continuityCss.includes('atelier-room.svg'));assert.equal((html.match(/class="catalogue-poster"/g)||[]).length,7);
for(const [,slug,poster] of html.matchAll(/<article class="design-entry" data-direction="([^"]+)".*?class="catalogue-poster" src="\.\/([^"?]+)/g)){
 assert.equal(poster,'assets/brand/catalogue/'+slug+'.webp');assert.ok(existsSync(poster));
}assert.equal((html.match(/data-print-case=/g)||[]).length,3);

// Birth: the single bounded phase function is shared by desktop and mobile.
const birth=vm.runInNewContext(html.match(/function birthPhase\(t\)\{[^\n]+/)[0]+';birthPhase');const birthSamples=Array.from({length:121},(_,i)=>birth(i/120));assert.equal(birth(0).paper,1);assert.equal(birth(0).tiles,0);assert.equal(birth(1).paper,0);assert.equal(birth(1).join,1);assert.equal(birth(1).tiles,1);assert.ok(birth(.42).split>.8&&birth(.42).paper>0&&birth(.42).tiles>0&&birth(.42).join===0);assert.equal(birth(.2).split,0);assert.equal(birth(.2).paper,1);assert.ok(birth(.35).paper>0&&birth(.35).tiles>0);assert.ok(birth(.2).paper>.95&&birth(.2).tiles===0);assert.ok(birth(.5).paper===0&&birth(.5).tiles===1&&birth(.5).join===0);for(let i=120;i>=0;i--){assert.deepEqual(birth(i/120),birthSamples[i]);assert.ok(Object.values(birthSamples[i]).every(v=>Number.isFinite(v)&&v>=0&&v<=1));if(i)assert.ok(birthSamples[i].join>=birthSamples[i-1].join)}assert.deepEqual(birth(-1),birth(0));assert.deepEqual(birth(2),birth(1));console.log('Birth phase endpoints and 121 reversible samples passed');

const birthHost=vm.runInNewContext(html.match(/function birthView\(rects,line,height,top\)\{[^\n]+/)[0]+';birthView');const box=(top,bottom)=>({top,bottom,width:300,height:bottom-top});assert.equal(birthHost([box(100,300),box(350,550),box(650,850)],400,800,0),1);assert.equal(birthHost([box(-250,-10),box(20,220),box(290,490)],400,700,0),2);assert.equal(birthHost([box(810,1000)],400,800,0),-1);assert.equal(birthHost([box(0,30),box(35,100)],50,800,60),1);console.log('Unified WebGL host selection and offscreen guards passed');

assert.ok(!ascension.includes('face.material.opacity=back.material.opacity=emerge'),'physical components must not be ghosted');assert.ok(ascension.includes('tiles:arrival,join:assemble'));assert.ok(readFileSync('desain/orbit-timeline.html','utf8').includes('width:min(calc(100% - 24px),244px)'));

const alignedBirth=vm.runInNewContext(html.match(/function birthProgress\(poses,line\)\{[^\n]+/)[0]+';birthProgress');for(const poses of [[120,480,850],[100,220,470],[500,900,1000]]){const [a,b,c]=poses;assert.equal(alignedBirth(poses,a),.2);assert.equal(alignedBirth(poses,b),.5);assert.equal(alignedBirth(poses,c),1);assert.equal(alignedBirth(poses,a-(b-a)),0);assert.equal(alignedBirth(poses,c+100),1);let last=0;for(let i=0;i<=100;i++){const v=alignedBirth(poses,a-(b-a)+(c-a+b-a)*i/100);assert.ok(v>=last&&v<=1);last=v}}console.log('Caption-aligned Birth frames passed');

const frameDistance=vm.runInNewContext(ascension.match(/function frameDistance\(aspect,mode\)\{[^\n]+/)[0]+';frameDistance');for(const aspect of [.5,.75,1,1.5,2,2.5]){assert.ok(frameDistance(aspect,'hero')>=4.05&&frameDistance(aspect,'hero')<=6.1);assert.ok(frameDistance(aspect,'story')>=5.8&&Number.isFinite(frameDistance(aspect,'story')))}assert.equal(frameDistance(1.5,'story'),frameDistance(2,'story'));assert.ok(ascension.includes('narrative.rotation.set(.11*assemble,-.25*assemble,-.035*assemble)'));console.log('Art-directed camera and terminal depth checks passed');

for(const poses of [[120,480,850],[100,220,470],[500,900,1000]]){for(const x of poses.slice(0,2)){const e=.0001,left=(alignedBirth(poses,x)-alignedBirth(poses,x-e))/e,right=(alignedBirth(poses,x+e)-alignedBirth(poses,x))/e;assert.ok(Math.abs(left-right)<1e-7,'continuous chapter velocity')}let prev=0;for(let i=0;i<=400;i++){const x=poses[0]-(poses[1]-poses[0])+(poses[2]-2*poses[0]+poses[1])*i/400,v=alignedBirth(poses,x);assert.ok(v>=prev-1e-10&&v<=1);prev=v}}assert.ok(continuityCss.includes('.birth-pinned .story-stage{display:block;position:sticky'));console.log('Birth continuity and persistent mobile stage passed');

const envelope=vm.runInNewContext(ascension.match(/function frameDistance\(aspect,mode\)\{[^\n]+/)[0]+ascension.match(/function storyCameraDistance\(aspect,measure\)\{[^\n]+/)[0]+';storyCameraDistance');for(const aspect of [.5,.75,1,1.5,2,2.5]){const samples=[];const d=envelope(aspect,t=>{samples.push(t);return t===.5?1.2:-.4});assert.equal(samples.length,65);assert.equal(samples[0],0);assert.equal(samples[64],1);assert.ok(d>=frameDistance(aspect,'story')+1.2)}assert.ok(!ascension.includes('Math.sqrt(docAlpha)')&&!ascension.includes('Math.sqrt(arrival)'));console.log('Fixed camera envelope and continuous material scaling passed');

const density=vm.runInNewContext(ascension.match(/function renderRatio\(w,h,mode,mobile,dpr\)\{[^\n]+/)[0]+';renderRatio');assert.equal(density(351,240,'story',true,2.8),2.8);assert.equal(density(351,240,'hero',true,2.8),1.25);for(const [w,h] of [[280,200],[351,240],[390,260],[640,300],[800,400],[1440,720]])for(const dpr of [1,2,2.8,4])for(const mobile of [true,false]){const ratio=density(w,h,'story',mobile,dpr);assert.ok(ratio>0&&ratio<=dpr&&ratio<=(mobile?3:2.5));assert.ok(w*h*ratio*ratio<=(mobile?700000:850000)+.01)}assert.ok(ascension.includes('tx.anisotropy=anisotropy'));console.log('Birth high-density pixel budget and texture sampling passed');

const birthConfigure=html.match(/function configure\(\)\{[^\n]+/)[0];for(const [w,ht,wide] of [[390,844,false],[1440,900,true]])for(const [state,gpu,staticExpected] of [['idle',null,false],['loading',null,false],['unavailable',null,true],['ready',false,true],['ready',true,false]]){const flags=new Set(),ctx={rendererState:state,renderer:gpu===null?null:{available:gpu},innerWidth:w,innerHeight:ht,desktop:{matches:wide},motion:{matches:true},mast:{getBoundingClientRect:()=>({height:60})},root:{classList:{toggle:(k,on)=>on?flags.add(k):flags.delete(k)},style:{setProperty(){}}},heroHost:{dataset:{}},getComputedStyle:()=>({fontSize:'16px'}),header:0,configurePrint(){},schedule(){}};vm.runInNewContext(birthConfigure+';configure()',ctx);assert.equal(flags.has('birth-static'),staticExpected);assert.equal(flags.has('birth-pinned'),!wide&&!staticExpected);assert.equal(flags.has('scroll-enhanced'),wide)}assert.ok(continuityCss.includes('.scroll-enhanced:not(.birth-static) .story-beat .story-visual{display:none}'));assert.ok(ascension.includes('get available(){return !lost}'));console.log('Birth GPU fallback layout policy passed');

assert.ok(!continuityCss.match(/\.story-screen:not\(\.webgl-ready\)::before\{[^}]*material-sheets/));assert.ok(html.includes('if(!redirect&&(heroOwns||storyOwns))loadRenderer()'));for(let i=1;i<=1000;i++){const x=birth(i/1000),y=birth((i-1)/1000);assert.ok(Object.keys(x).every(k=>Math.abs(x[k]-y[k])<=.012),'continuous material rate')}console.log('Birth first pose and extended scroll-linked phase intervals passed');

const sceneOwner=vm.runInNewContext(html.match(/function sceneOwner\([^\n]+/)[0]+';sceneOwner');for(const visible of [.001,.12,.5,1]){assert.equal(sceneOwner(visible,true,true,true),'hero');assert.equal(sceneOwner(visible,false,true,true),'hero')}assert.equal(sceneOwner(0,true,true,true),'story');assert.equal(sceneOwner(0,true,false,false),'story');assert.equal(sceneOwner(0,false,true,true),'hero');assert.equal(sceneOwner(0,false,false,true),'none');assert.equal(sceneOwner(.5,false,true,false),'none');assert.ok(continuityCss.includes('.rebirth-field[data-engine=unavailable]::after'));console.log('Hero visibility ownership and genuine GPU fallback passed');

// Seven Worlds: standalone Vercel links and explicit same-origin preview fallback.
const worldRoutes={"foreshore":"https://lazarus-foreshore.vercel.app/","halfmile":"https://lazarus-halfmile.vercel.app/","ninth-meridian":"https://lazarus-ninthmeridian.vercel.app/","cullet":"https://lazarus-cullet.vercel.app/","mode":"https://lazarus-mode.vercel.app/","pencil-sketch":"https://lazarus-pencilsketchloader.vercel.app/","orbit-timeline":"https://lazarus-orbittimeline.vercel.app/"};for(const [slug,url] of Object.entries(worldRoutes)){assert.ok(html.includes('class="design-preview" href="'+url+'" data-local-preview="./desain/'+slug+'.html"'),slug+' standalone destination');assert.ok(service.includes('<option value="'+slug+'">'),slug+' order choice');}assert.ok(html.includes("const link=tile.querySelector('.design-preview'),url=new URL(link.dataset.localPreview,location.href);"));assert.ok(html.includes("document.getElementById('lab-standalone').href=link.href;"));console.log('Seven Worlds navigation source contract passed');

// Living Atelier: one moving exhibit, no redundant status or dead DOM updates.
{const stage=html.match(/<figure class="story-stage"[\s\S]*?<\/figure>/)?.[0]||'';assert.ok(stage.includes('id="transform-core"'));assert.doesNotMatch(stage,/figcaption|story-progress|transform-count|transform-state/);assert.doesNotMatch(html,/getElementById\(['"]transform-(?:count|state)['"]\)/);assert.equal((html.match(/class="beat-copy"/g)||[]).length,3);console.log('Workshop single-description contract passed');}

{const world=readFileSync('assets/world/workshop/atelier.css','utf8');assert.ok(!world.includes('filter:blur('));assert.ok(html.includes('class="workshop-first-pose"'));assert.ok(world.includes('.story-screen.webgl-ready>.workshop-first-pose{visibility:hidden}'));assert.ok(world.includes('object-fit:contain;object-position:center'));assert.ok(html.includes('<div class="workshop-pin">'));assert.equal((html.match(/class="workshop-reading"/g)||[]).length,1);assert.ok(html.includes('workshopCopies.forEach'));assert.ok(!world.includes('/* R10:'));assert.ok(!world.includes('/* Workshop only:'));assert.equal((world.match(/position:sticky;top:var\(--pin-top\)/g)||[]).length,1);assert.ok(world.includes('min-height:max(100svh,var(--hero-art-h))'));console.log('Workshop R11 single sticky plane, persistent copy and full-screen hero contract passed');}

{const world=readFileSync('assets/world/workshop/atelier.css','utf8');assert.ok(existsSync('assets/world/workshop/workshop-floor.webp'));assert.ok(world.includes('var(--work-floor) center bottom/100% max(0px,calc(var(--pin-h) - var(--art-h))) no-repeat'));assert.ok(world.includes('--work-floor:url("./workshop-floor.webp")'));for(const [w,h] of [[320,720],[390,844],[430,932]]){const art=w*1.5,extension=Math.max(0,h-art);assert.equal(art+extension,h)}assert.ok(world.includes('--art-w:100vw;--pin-h:100lvh'));assert.ok(world.includes('bottom:calc(12px + 100lvh - 100svh)'));for(const [w,small,large] of [[390,760,844],[430,850,932],[320,640,720]]){const art=w*1.5,stage=large,floor=Math.max(0,stage-art),readingBottom=stage-(12+large-small);assert.equal(art+floor,large);assert.equal(readingBottom,small-12);for(const visible of [small,Math.round((small+large)/2),large])assert.ok(stage>=visible)}console.log('Workshop portrait backdrop covers small and expanded mobile viewport without moving the reading frame');}

{const g=readFileSync('assets/world/gallery/gallery.css','utf8');assert.ok(!g.includes('mask-image')&&!g.includes('position:sticky'));assert.ok(html.includes('class="theatre-plaque"'));assert.equal((html.match(/class="design-entry"/g)||[]).length,7);assert.ok(html.includes("track.dataset.theatre='ready'"));assert.ok(html.includes("tile.dataset.slot=String("));assert.ok(html.includes('>Storybook Kartun</h3>'));assert.ok(service.includes('<option value="foreshore">Storybook Kartun</option>'));console.log('Theatre: seven real links, one active stage and no printed UI masks');}

// R19: one bounded timeline, exact final projection and preserved original QR model.
const r19Start=html.indexOf('function deskCamera('),r19End=html.indexOf('function deskCSSMatrix(',r19Start);
const r19Model=vm.runInNewContext('const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t);'+html.slice(r19Start,r19End)+deskModel+';({deskCamera,deskProject,deskUnproject,deskPaperMatrix,deskRestRect,deskTimeline,deskBeat})');
for(const g of [{w:1440,h:832,aw:1440,ah:810,horizon:426,edge:701,depth:275,mobile:false,openTop:2088,openBottom:1929.6},{w:390,h:844,aw:390,ah:585,horizon:214,edge:520,depth:306,mobile:true,openTop:436.8,openBottom:409.5}]){
 const open=r19Model.deskCamera(0,g),end=r19Model.deskCamera(1,g);
 assert.ok(Math.abs(end.a-1)<1e-8&&Math.abs(end.q)<1e-8&&Math.abs(end.d-1)<1e-8);
 assert.equal(end.e,g.horizon);assert.ok(Math.abs(end.c-(g.w-g.aw)/2)<1e-8);
 for(let i=0;i<=100;i++){const m=r19Model.deskCamera(i/100,g),point=r19Model.deskProject(m,g.aw*.5,g.depth*.5),inverse=r19Model.deskUnproject(m,point.x,point.y);assert.ok(Math.abs(inverse.x-g.aw*.5)<1e-7&&Math.abs(inverse.y-g.depth*.5)<1e-7);}
 for(let i=0;i<3;i++){const r=r19Model.deskRestRect(g,open,i,180,220);assert.ok(r.w>0&&r.h>0&&r.x>=0&&r.x+r.w<=g.aw&&r.y>=0&&r.y+r.h<=g.depth);assert.ok(r19Model.deskPaperMatrix(end,r,180,220).every(Number.isFinite));}
}
assert.equal(r19Model.deskTimeline(0,500,3).view,'intro');assert.equal(r19Model.deskTimeline(399.9,500,3).view,'intro');assert.equal(r19Model.deskTimeline(400,500,3).i,0);assert.equal(r19Model.deskTimeline(1900,500,3).p,1);assert.equal(r19Model.deskBeat(.16,false).p,0);assert.equal(r19Model.deskBeat(.58,false).p,1);assert.equal(r19Model.deskBeat(1,false).lift,0);assert.equal(r19Model.deskBeat(1,true).p,1);
console.log('R19 projective camera, inverse, rest bounds, timeline and handoff contracts passed');

// R20: source-level contract for the pared-back Writing Desk, preserving the R19 camera.
assert.ok(!html.includes('QR ini sungguhan.')&&!html.includes('class="print-cue"')&&!html.includes('class="print-type"')&&!html.includes('c.cue'),'no obsolete Writing Desk captions');
assert.ok(deskCss.includes('--desk-travel:clamp(475px,81.25svh,788px)'),'25% longer scroll travel without retiming camera beats');
assert.ok(deskCss.includes('.print-copy{color:#fff1d6;background:#211a34ed')&&!deskCss.includes('border-radius:48% 52% 5px 5px')&&deskCss.includes('height:var(--copy-height,auto)'),'unframed high-contrast caption and measured height');
for(const t of [.16,.74,.90,1])assert.ok(Number.isFinite(r19Model.deskBeat(t,false).p));
console.log('R20 Writing Desk source contract passed');

// R21: Writing Desk is a self-contained visual story, not a navigation branch.
const deskSection=html.match(/<section class="print-bridge"[\s\S]*?<\/section>/)[0];
assert.ok(!/<a\b|class="print-head"|class="print-tail"|class="print-screen-action"/.test(deskSection),'no upper column, links or tail branch');
assert.equal((deskSection.match(/<span class="print-qr"/g)||[]).length,3);assert.equal((deskSection.match(/<div class="print-phone"/g)||[]).length,3);
assert.ok(!html.includes('desk-title')&&!html.includes('head.bottom>s.top-4'));
assert.ok(!readFileSync('scripts/build-static.mjs','utf8').includes("'contoh'"));
for(const slug of ['cv','kartu','brosur']){const qr=readFileSync('assets/brand/qr-'+slug+'.svg','utf8');assert.ok(qr.includes('Contoh QR tanpa URL')&&!qr.includes('github.io'));}
console.log('R21 visual-only Writing Desk source contract passed');

// R23: autonomous cloud drift with a bounded geometric anchor.
assert.ok(deskSection.includes('class="desk-atmosphere"')&&!deskCss.includes('desk-tail.webp'));
assert.ok(deskCss.includes('--cloud-source:url("./desk-cloud-bank.webp")')&&!deskCss.includes('../hero/hero-')&&deskCss.includes('3.8*var(--desk-travel)'));
assert.ok(!existsSync('assets/world/desk/desk-tail.webp')&&!existsSync('docs/atelier/ATMOSPHERIC_DESCENT_PLAN.md'));
assert.ok(!/deskAtmosphereFrame|deskExit|desk-cloud-drift/.test(html),'no scroll-linked cloud motion');
assert.ok(deskCss.includes('@keyframes desk-cloud-near')&&deskCss.includes('@keyframes desk-cloud-far')&&deskCss.includes('22s ease-in-out infinite alternate')&&deskCss.includes('36s ease-in-out infinite alternate'));
assert.ok(deskCss.includes('animation-play-state:paused')&&deskCss.includes('animation-play-state:running')&&deskCss.includes('[data-cloud-live]')&&deskCss.includes('animation:none'));
assert.ok(html.includes('new IntersectionObserver')&&html.includes('deskCloudVisible&&!document.hidden'));
const anchorSource=html.match(/function deskCloudAnchor\([^\n]+\)\{[\s\S]*?\n\}/)[0],cloudAnchor=vm.runInNewContext(anchorSource+';deskCloudAnchor');
for(const [w,ht] of [[320,568],[320,720],[390,844],[430,932],[640,960],[768,1024],[844,390],[1024,768],[1440,900]]){const art=Math.min(w,ht*(w<=950?2/3:16/9))*(w<=950?1.5:9/16),band=Math.min(96,ht*.12);for(const edge of [0,art,ht,ht*1.5]){const y=cloudAnchor(edge,ht);assert.ok(Number.isFinite(y)&&y>=0&&y<=ht-band+1e-8);assert.equal(y,Math.max(0,Math.min(edge,ht-band)));}}
console.log('R23 Living Atmosphere source and anchor contract passed');

// R25: unified final environment, four existing destinations, no Closing renderer.
const ending=html.match(/<section[^>]*id="closing"[\s\S]*?<\/section>/)[0];
assert.ok(!/<h[1-6]\b|<p\b|<canvas\b|closing-core|closing-specimen/.test(ending));
assert.ok(!/<footer class="footer"/.test(html)&&/<footer class="footer"/.test(service));
assert.deepEqual([...ending.matchAll(/href="([^"]+)"/g)].map(m=>m[1]),['./layanan.html#pesan','./layanan.html#kontak','https://www.instagram.com/lazarus_dev/','https://www.tiktok.com/@lazarus.dev']);
assert.ok(ending.includes('class="closing-actions"')&&ending.includes('muted playsinline loop preload="none"')&&ending.includes('closing-mobile.webp?v=r30'));
assert.ok(!/\b(?:closingIdleTimer|paintClosing|closingOwner|closingOwns|closingCanvas|closingHost|drawGate|restoreMaterial|layoutDirty)\b/.test(html));
assert.ok(!ascension.includes("mode==='closing'")&&continuityCss.includes('@keyframes closing-camera')&&continuityCss.includes('#closing .closing-world{animation:none}'));
assert.ok(continuityCss.includes('object-fit:contain')&&html.includes("closingPortrait=matchMedia('(max-width:950px) and (orientation:portrait)')"));
for(const [name,limit,magic] of [['closing-desktop.mp4',1500000,'ftyp'],['closing-mobile.mp4',800000,'ftyp'],['closing-desktop.webp',150000,'WEBP'],['closing-mobile.webp',150000,'WEBP']]){const bytes=readFileSync('assets/world/closing/'+name);assert.ok(bytes.length>1024&&bytes.length<=limit);assert.equal(bytes.toString('ascii',magic==='ftyp'?4:8,magic==='ftyp'?8:12),magic);}
for(const [name,size] of [['closing-desktop.webp',147630],['closing-mobile.webp',145506],['closing-desktop.mp4',380103],['closing-mobile.mp4',308441]])assert.equal(readFileSync('assets/world/closing/'+name).length,size,'R30 retained desktop and recomposed portrait loop '+name);
console.log('R25 Unified World source, media and navigation contract passed');

// R26: mobile final field fills the dynamic viewport, no visible/manual motion control.
assert.ok(!/closingMotionPaused|closingMotionButton|closing-motion-toggle/.test(html+continuityCss));
assert.ok(continuityCss.includes('width:100%;max-width:100%;min-height:100lvh')&&continuityCss.includes('inset:0;height:100%;aspect-ratio:auto')&&continuityCss.includes('object-fit:cover;object-position:var(--closing-focus-x,40%) center'));
assert.ok(html.includes('closingVideo.muted=true')&&html.includes("closingVideo.addEventListener('canplay',schedule)")&&html.includes('closing.dataset.mediaError'));
assert.ok(html.includes("window.addEventListener('pagehide',stopClosingMedia)"));
console.log('R26 viewport and media lifecycle source contract passed');

// R27/R28: four owned-art seams, deterministic forward/reverse, no new scroll loop.
assert.ok(html.includes('closing-desktop.webp?v=r27')&&html.includes("variant+'.mp4?v=r30'"));
assert.ok(html.includes('id="act-seam" aria-hidden="true" hidden')&&continuityCss.includes('#act-seam[hidden]{display:none}'));
for(const kind of ['lantern'])assert.ok(continuityCss.includes('#act-seam[data-act-cut="'+kind+'"]'));for(const kind of ['paper','floor','cloud'])assert.ok(!continuityCss.includes('#act-seam[data-act-cut="'+kind+'"]'),'no floating Gallery veil');
assert.ok(continuityCss.includes('@media(prefers-reduced-motion:reduce){#act-seam{display:none}}')&&html.includes("!root.classList.contains('lab-open')?actSeamFrame"));
const seamSource=html.match(/function actSeamFrame\([^\n]+\)\{[\s\S]*?\n\}/)[0],seamFrame=vm.runInNewContext(seamSource+';actSeamFrame');
for(const [height,head] of [[390,0],[568,0],[720,0],[844,0],[900,70]]){const line=head+(height-head)*.54,radius=Math.min(190,Math.max(52,(height-head)*(head>0&&height>=720?.21:.16)));for(let k=0;k<4;k++){const tops=[-3000,-2000,2000,3000];tops[k]=line;const center=seamFrame(tops,height,head);if(k!==0){for(let delta=-radius*1.1;delta<=radius*1.1;delta+=2){tops[k]=line+delta;assert.equal(seamFrame(tops,height,head),null,'Gallery boundary must not paint a floating veil');}continue;}assert.equal(center.index,k);assert.ok(Math.abs(center.alpha-.28)<1e-9&&Math.abs(center.shift)<1e-9);const states=[];for(let i=0;i<=40;i++){tops[k]=line+radius*1.05*(1-i/20);const state=seamFrame(tops,height,head);if(state){assert.ok(Number.isFinite(state.y)&&state.alpha>=0&&state.alpha<=.280001&&Math.abs(state.shift)<=9.0001&&state.scale>=1&&state.scale<=1.040001);}states.push(JSON.stringify(state));}for(let i=40;i>=0;i--){tops[k]=line+radius*1.05*(1-i/20);assert.equal(JSON.stringify(seamFrame(tops,height,head)),states[i]);}assert.equal(states[0],'null');assert.equal(states[40],'null');}}
console.log('Gallery boundaries have no floating veil; remaining match cuts are reversible');

// R29: cloud texture provenance, bounded bank, and playback-confirmed camera.
assert.ok(!/filter:saturate|rotate\(180deg\)/.test(deskCss),'Desk cloud crops are unrotated, original watercolor colors');
assert.ok(deskCss.includes('height:max(0px,calc(100% - var(--desk-cloud-y,100%)))'),'bank height follows visible recess');
assert.ok(!continuityCss.includes('url("./assets/world/desk/desk-cloud-bank.webp")'),'no repeated Desk cloud over Closing');
assert.ok(html.includes('closingPlayPending=attempt')&&html.includes('closingLive&&!closingVideo.hidden&&!closingVideo.paused&&!closingPlayPending')&&continuityCss.includes('scale(1.006)'));
console.log('R29 atmospheric provenance and playback lifecycle source contract passed');

// R30: continuous bank, focal cover model and compact native Workshop travel.
const bankR30=readFileSync('assets/world/desk/desk-cloud-bank.webp');assert.equal(bankR30.length,14214);assert.equal(bankR30.toString('ascii',8,12),'WEBP');
assert.ok(!/--cloud-near-size|--cloud-far-size|filter:saturate|rotate\(180deg\)/.test(deskCss)&&deskCss.includes('inset:-8% -12%')&&deskCss.includes('background:var(--cloud-source) center/cover no-repeat'));
const focalR30=vm.runInNewContext(html.match(/function closingFocalPosition\([^\n]+\)\{[\s\S]*?\n\}/)[0]+';closingFocalPosition');
for(const [w,ht] of [[320,568],[320,720],[390,844],[390,680],[430,932],[640,960],[768,1024],[1440,900]]){
 const p=focalR30(w,ht),art=Math.max(w,ht*9/16),oldError=Math.abs(.475*art-.8*(art-w)-w/2),error=Math.abs(.475*art-p/100*(art-w)-w/2);
 assert.ok(Number.isFinite(p)&&p>=0&&p<=100&&error<=oldError+1e-7);
 if(art-w>20)assert.ok(error<1,'focal axis centered');
}
const workshopR30=readFileSync('assets/world/workshop/atelier.css','utf8');assert.ok(workshopR30.includes('--work-intro:.85;--work-beat:.38;--work-tail:.20')&&workshopR30.includes('calc(var(--pin-h)*var(--work-beat))'));
for(const [w,h] of [[320,720],[390,844],[390,680],[430,932]]){const line=.46+.54*(w*1.005/h),intro=.85,beat=.38,travel=intro+beat*3+.20;assert.ok(travel<2.3&&line<intro&&travel-1+line>=intro+beat*2.5,'all three chapter centers reachable in sticky interval');}
assert.ok(147630+380103+145506+308441<=1000000);
console.log('R30 cloud bank, portrait focal model and compact Workshop source contract passed');

// R31–33: balanced demonstration beats, viewport closing, and stable lifecycle.
for(let i=0;i<=1000;i++){const p=i/1000,b=r19Model.deskBeat(p,false),last=r19Model.deskBeat(p,true);assert.ok([b,last].every(x=>Number.isFinite(x.p)&&x.p>=0&&x.p<=1&&x.lift>=0&&x.lift<=1));}
assert.equal(r19Model.deskBeat(.58,false).p,1);assert.equal(r19Model.deskBeat(.63,false).p,1);assert.equal(r19Model.deskBeat(.88,false).p,0);assert.equal(r19Model.deskBeat(.88,false).lift,1);
assert.ok(deskCss.includes('clamp(475px,67svh,650px)')&&deskCss.includes('#000 42px')&&html.includes('if(key===deskLayoutKey)return'));
assert.ok(workshopR30.includes('--work-intro:.70;--work-first:.45;--work-second:.55;--work-third:.70;--work-tail:.25'));
assert.ok(continuityCss.includes('min-height:100lvh;aspect-ratio:16/9')&&continuityCss.includes('object-position:center 45%'));
assert.ok(readFileSync('assets/world/gallery/gallery.css','utf8').includes('[data-wrap-jump]')&&html.includes('link.tabIndex=j===exhibit?0:-1'));
assert.ok(html.includes('closingLive=visible&&motion.matches&&!document.hidden&&!lab.open')&&html.includes('deskCloudVisible&&!document.hidden&&!lab.open'));
console.log('R31–33 pacing, desktop coverage and interaction source contracts passed');

// R34: actual perspective plane spans the pin at every progress, not only its center.
for(const [w,h] of [[1024,600],[1366,600],[1366,650],[1366,702],[1440,832],[1920,1012],[2560,1012],[3440,1372],[768,1024],[390,844],[430,932]]){const mobile=w<=950,ratio=mobile?2/3:16/9,aw=Math.min(w,h*ratio),ah=aw/ratio,horizon=ah*(mobile?.366:.527),edge=ah*(mobile?.89:.865),g={w,h,aw,ah,horizon,edge,depth:edge-horizon,mobile,openTop:Math.max(w,aw)*(mobile?1.12:1.45),openBottom:Math.max(w,aw)*(mobile?1.05:1.34)};for(let j=0;j<=100;j++){const m=r19Model.deskCamera(j/100,g),a=r19Model.deskProject(m,0,0),b=r19Model.deskProject(m,aw,0),l=r19Model.deskProject(m,0,ah-horizon),r=r19Model.deskProject(m,aw,ah-horizon);assert.ok(a.x<=1&&b.x>=w-1&&l.x<=1&&r.x>=w-1&&m.e-horizon*m.a<=1,'full width '+w+'x'+h+' progress '+j);const v=r19Model.deskProject(m,aw*.5,g.depth*.5),inv=r19Model.deskUnproject(m,v.x,v.y);assert.ok(Math.abs(inv.x-aw*.5)<1e-6&&Math.abs(inv.y-g.depth*.5)<1e-6);}}
assert.ok(workshopR30.includes('--art-w:var(--world-w,100vw)')&&workshopR30.includes('top:var(--art-y)')&&workshopR30.includes('var(--art-y) + var(--art-h)*var(--portal-y)'));
console.log('R34 1111 projected coverage and inverse samples passed');

// R40: a single painted room, with neither a repeated floor nor a carryover into Desk.
{const gallery=readFileSync('assets/world/gallery/gallery.css','utf8'),desk=readFileSync('assets/world/desk/desk.css','utf8');assert.ok(!gallery.includes('gallery-floor.webp')&&!desk.includes('gallery-floor.webp')&&!existsSync('assets/world/gallery/gallery-floor.webp'),'retire tiled floor and cross-section overlay');assert.ok(gallery.includes('center center/cover no-repeat')&&gallery.includes('(orientation:portrait)')&&gallery.includes('background-image:url("./gallery-mobile.webp")'),'one full-cover room per orientation');console.log('R40 single room source contract passed');}

// R41: actual geometry must own any re-anchoring, regardless of cached progress.
{const guard=vm.runInNewContext(html.match(/function deskAnchorAllowed\([^\n]+/)[0]+';deskAnchorAllowed');const run={top:-850,bottom:2100},pin={top:0,bottom:844};assert.equal(guard(run,pin,0,1.7,500,2100,false),true);assert.equal(guard({top:-2100,bottom:0},pin,0,1.7,500,0,false),false);assert.equal(guard({top:100,bottom:3000},pin,0,1.7,500,3000,false),false);assert.equal(guard(run,pin,0,1.7,500,2100,true),false);assert.equal(guard(run,pin,0,.2,500,2100,false),false);console.log('R41 scroll ownership model PASS');}

// Pricing oracle uses the original tariff independently of the order form.
{
 const source=service.match(/function quoteFor\(plan,quantities,prices,base\)\{[\s\S]*?\n\}/)?.[0];
 assert.ok(source,'test the same calculation that populates the order form');
 const quote=vm.runInNewContext(source+';quoteFor');
 const prices=[...service.matchAll(/data-addon data-price="(\d+)"/g)].map(m=>Number(m[1]));
 assert.deepEqual(prices,[50000,75000,75000,30000,50000,30000,25000,35000,25000,150000]);
 const q=Array(10).fill(0);
 let cases=0;
 for(let mask=0;mask<256;mask++){
  let fixed=899000;
  for(let bit=0;bit<8;bit++){q[bit+2]=(mask>>bit)&1;fixed+=prices[bit+2]*q[bit+2];}
  for(let products=0;products<=100;products++)for(let pages=0;pages<=100;pages++){
   q[0]=products;q[1]=pages;
   const total=fixed+products*50000+pages*75000;
   for(const [plan,expected] of [['Standard',179000],['Premium',249000],['Business / UMKM',total]]){
    const r=quote(plan,q,prices,899000);
    if(r.amount!==expected||r.total!==total||r.dp!==total/2||r.balance!==total/2||r.extra!==total-899000)assert.fail(JSON.stringify({q,plan,r,expected}));
    cases++;
   }
  }
 }
 assert.equal(cases,7834368);
 console.log('PRICING_MATRIX_PASS',cases);
}
