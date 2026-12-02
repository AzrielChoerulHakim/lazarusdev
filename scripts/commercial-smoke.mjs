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
for(const m of html.matchAll(/href="\.\/(desain\/[^"]+\.html)"/g))assert.ok(existsSync(m[1]),m[1]);
assert.equal((html.match(/class="design-frame live-thumb"/g)||[]).length,7,'seven real layout previews');
assert.ok(!html.includes('class="design-image"'),'no physical mockup gallery');
assert.ok(existsSync('assets/fonts/Manrope.ttf'));assert.ok(existsSync('assets/fonts/OFL-Manrope.txt'));assert.ok(existsSync('assets/brand/threshold.svg'));

for(const m of html.matchAll(/href="\.\/(desain\/[^"]+\.html)"/g)){const preview=readFileSync(m[1],'utf8');assert.ok(!/<iframe\b/i.test(preview));assert.ok(preview.includes('class="specimen"'));assert.ok(preview.includes('src="./atlas.js?v=editorial-4"'));assert.ok(preview.includes('href="../#desain"'));assert.ok(!/<img\b[^>]*src="\.\/assets\//i.test(preview),'no physical mockup image in demo');}
assert.ok(!html.includes('class="mini mini-'));
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).join('\n');
assert.ok(gzipSync(scripts).length<15000,'JS budget');
assert.equal((service.match(/id="order-design"/g)||[]).length,1);
assert.equal((service.match(/id="order-plan"/g)||[]).length,1);
assert.ok(!/animation\s*:[^;}]*infinite/i.test(html+readFileSync('studio.css','utf8')),'no permanent animation');
assert.ok(!/<style\b/.test(html),'no inherited inline stylesheet');
assert.equal((html.match(/rel="stylesheet"/g)||[]).length,1,'one independent stylesheet');
assert.ok(html.includes('href="./studio.css?v=routes-12"'));assert.equal((html.match(/id="transform-core"/g)||[]).length,1);assert.equal((service.match(/class="rate-row"/g)||[]).length,12);assert.equal((html.match(/id="rebirth-core"/g)||[]).length,1);
assert.ok(existsSync('assets/vendor/three.min.js'));assert.ok(existsSync('assets/vendor/THREE-LICENSE.txt'));new vm.Script(readFileSync('assets/ascension.js','utf8'));assert.ok(html.includes('id="exhibition-track"'));assert.ok(service.includes('id="configuration-visual"'));assert.ok(html.includes('class="immersion-world"'));assert.ok(html.includes('class="story-exit"'));assert.equal((html.match(/class="story-visual /g)||[]).length,3);assert.ok(!html.includes('mobile-story'));assert.ok(!readFileSync('studio.css','utf8').includes('.mobile-story'));assert.equal((html.match(/data-exhibit-index="[0-6]"/g)||[]).length,7);assert.ok(html.includes('id="design-lab"'));assert.ok(html.includes('id="lab-frame-host"'));assert.ok(!/<iframe\b/i.test(html),'no initial embedded frame');new vm.Script(readFileSync('desain/atlas.js','utf8'));new vm.Script(readFileSync('desain/atlas-art.js','utf8'));assert.ok(html.includes('id="closing-core"'));assert.ok(!existsSync('playground'),'retired material experiment');assert.ok(!html.includes('matter-chamber'),'one closing scene, no redundant material study');assert.ok(html.includes('function closeLab('));assert.ok(!/id="keeper"|class="closing-orbit"|class="wrap studio-workbench"/.test(html),'retired visual clutter');assert.ok(!html.includes('storybook/assets/characters/paperkeeper.'),'no legacy sprite on commercial root');assert.ok(!html.includes('./playground/'));console.log('Commercial catalogue static content and script syntax checks passed');

const continuityCss=readFileSync('studio.css','utf8');for(const slug of ['foreshore','halfmile','ninth-meridian','cullet','mode','pencil-sketch','orbit-timeline']){assert.ok(continuityCss.includes('[data-material-direction='+slug+']'));assert.ok(continuityCss.includes('[data-exhibit='+slug+']'));}assert.ok(html.includes('id="closing-specimen"'));assert.ok(html.includes("drawGate(closingCanvas,q,'closing')"));assert.ok(!/data-exhibit=(?:monograph|cartography|film-sequence|blueprint|public-index|object-gallery|material-journal)/.test(continuityCss));

assert.equal((html.match(/class="mobile-material" data-mobile-material=/g)||[]).length,3);assert.ok(html.includes('function drawMobileMaterial('));assert.ok(continuityCss.includes('.story-visual.material-painted .mobile-material'));

for(const slug of ["monograph","cartography","film-sequence","blueprint","public-index","object-gallery","material-journal"])assert.ok(!existsSync('desain/'+slug+'.html'),'retired demo '+slug);
for(const path of ['desain/assets','desain/experience.js','desain/studies.js','desain/styles.css','vite.storybook.config.js'])assert.ok(!existsSync(path),'retired asset '+path);

assert.ok(!html.includes("document.readyState==='complete'"),'renderer must not wait for window load');assert.ok(html.includes('heroNear')&&html.includes('if(!redirect&&!initialTarget)loadRenderer()'),'cold start prewarms hero');

assert.ok(!html.includes('threshold-relay')&&!continuityCss.includes('threshold-relay'),'retired story exit mark');assert.ok(!html.includes('Struktur yang sama. Karakter yang berbeda.'));assert.ok(html.includes('innerHeight*.88')&&continuityCss.includes('.rebirth-field>.ascension-render{visibility:visible;opacity:1;z-index:1}'));

for(const id of ['personal','business','addons','alur','ketentuan','kontak','pesan','design-finder'])assert.ok(!html.includes('id="'+id+'"'),'service content leaked '+id);for(const id of ['hero','transformasi','desain','closing'])assert.ok(!service.includes('id="'+id+'"'),'visual content leaked '+id);assert.equal((service.match(/<template id="sample-/g)||[]).length,7);assert.ok(!service.includes('three.min.js'));assert.ok(html.includes('./layanan.html#pesan'));assert.ok(service.includes('href="./#desain"'));

assert.ok(service.includes('note:note.value.slice(0,2000)'),'draft survives cross-route selection');assert.ok(html.includes('ar=heroHost.getBoundingClientRect()'),'measure artwork instead of caption');

// Physical-to-digital bridge: real local destinations, not fake QR decoration.
assert.ok(html.indexOf('id="desain"')<html.indexOf('id="dari-cetak"')&&html.indexOf('id="dari-cetak"')<html.indexOf('id="closing"'));
for(const slug of ['cv','kartu','brosur']){assert.ok(html.includes('data-print-case="'+slug+'"'));assert.ok(html.includes('href="./contoh/'+slug+'.html"'));assert.ok(html.includes('src="./assets/brand/qr-'+slug+'.svg"'));assert.ok(existsSync('assets/brand/qr-'+slug+'.svg'));const demo=readFileSync('contoh/'+slug+'.html','utf8');assert.ok(demo.includes('href="../#dari-cetak"'));assert.ok(demo.includes('Contoh fiktif'));assert.ok(demo.includes('id="isi"'));}

// Spatial transit shares the existing frame scheduler and preserves the semantic direct links.
assert.equal((html.match(/class="print-shot"/g)||[]).length,3);assert.equal((html.match(/class="print-visit print-direct"/g)||[]).length,3);assert.ok(!html.includes('class="print-example print-cv"'),'CV paper styling must not apply to the article');assert.ok(html.includes('function printFrame(p,g)')&&html.includes('frame=0;paintPrint();'));assert.ok(continuityCss.includes('clip-path:circle(var(--portal-radius) at 50% 50%)'));assert.ok(html.includes('shotH+top+12>innerHeight'),'short viewport flow mode');
const printModel=html.match(/function printFrame\(p,g\)\{[\s\S]*?\n\}/)[0];const frameModel=vm.runInNewContext('const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t);'+printModel+';printFrame');const camera={x:31,y:-62,scale:3,radius:240};for(const p of [0,.1,.22,.45,.54,.7,.84,1]){const v=frameModel(p,camera);assert.ok(Object.values(v).every(Number.isFinite));assert.ok(v.s>=1&&v.s<=3&&v.r>=0&&v.r<=240)}assert.equal(frameModel(0,camera).s,1);assert.equal(frameModel(.5,camera).s,3);assert.equal(frameModel(.5,camera).x,93);assert.equal(frameModel(1,camera).r,240);assert.equal(frameModel(0,camera).phase,0);assert.equal(frameModel(1,camera).phase,3);

// WebGL-only hero: no substitute sculpture, input gate or arbitrary initialization deadline.
assert.ok(html.includes('id="rebirth-core" data-engine="idle"'));assert.ok(!html.includes('class="core-fallback"'));assert.ok(!html.includes('paintHeroFallback'));assert.ok(!html.includes('drawGate(canvas,'));assert.ok(!html.includes('setTimeout(fail,8000)'));assert.ok(html.includes('if(renderer&&(!initialTarget||heroNearViewport()))'));assert.ok(html.indexOf('if(!redirect&&!initialTarget)loadRenderer();')<html.indexOf('function configurePrint()'));assert.ok(!html.includes('heroIntent'));assert.ok(!html.includes('if(!heroOwns&&!storyOwns)renderer?.hide()'));assert.ok(!continuityCss.includes('.rebirth-field:not(.webgl-ready)>.ascension-render{visibility:hidden}'));
const heroWebGLSource=html.match(/function paintHeroWebGL\(p\)\{[\s\S]*?\n\}/)[0];const heroTest=vm.runInNewContext('let renderer=null,rendererState="loading",px=.2,py=.3;const heroHost={dataset:{}},motion={matches:true};'+heroWebGLSource+';({paintHeroWebGL,heroHost,setRenderer(r,state="ready"){renderer=r;rendererState=state},motion})');assert.equal(heroTest.paintHeroWebGL(0),false);assert.equal(heroTest.heroHost.dataset.engine,'loading');let calls=[];heroTest.setRenderer({render(...args){calls.push(args);return true},hide(){}});assert.equal(heroTest.paintHeroWebGL(.5),true);assert.equal(heroTest.heroHost.dataset.engine,'webgl');assert.equal(calls[0][1],.5);heroTest.motion.matches=false;heroTest.paintHeroWebGL(.7);assert.deepEqual(calls[1].slice(1,4),[0,0,0]);heroTest.setRenderer({render(){return false},hide(){}});assert.equal(heroTest.paintHeroWebGL(0),false);assert.equal(heroTest.heroHost.dataset.engine,'waiting');heroTest.setRenderer(null,'unavailable');assert.equal(heroTest.paintHeroWebGL(0),false);assert.equal(heroTest.heroHost.dataset.engine,'unavailable');

// Event-driven WebGL must retain the last frame between input events. A cached frame is valid only after actual render.
const ascension=readFileSync('assets/ascension.js','utf8');assert.ok(ascension.includes('preserveDrawingBuffer:true'));assert.ok(ascension.includes('gl.flush();last=key;'));assert.ok(ascension.includes('if(drawWidth!==w||drawHeight!==h)'));assert.ok(!ascension.includes('node.width!==Math.floor(w*ratio)'));assert.ok(html.includes('renderer?.invalidate();restoreMaterial();configure()'));assert.ok(html.includes('hero-framing-6'));assert.ok(html.includes('visibilitychange'));assert.ok(!html.includes("['wheel','touchstart','keydown']"));

assert.ok(!/Ideas come|The next|THRESHOLD \/ IMMERSION|THRESHOLD \/ REASSEMBLY|Eksperimen material|workbench-link/.test(html));assert.ok(html.includes('CV jadi web.')&&html.includes('Dari kertas,'));assert.ok(!/playground\//.test(readFileSync('scripts/build-static.mjs','utf8')));assert.ok(html.includes('function paintHeroWebGL(')&&html.includes('function drawMobileMaterial(')&&html.includes('function printFrame(')&&html.includes('function loadLab('));assert.equal((html.match(/data-print-case=/g)||[]).length,3);

// Refinement: one reversible QR timeline with a native-flow option, and mobile route progress.
assert.ok(html.includes("c.el.dataset.printFlow='on'"));assert.ok(html.includes('function printFlowProgress('));assert.ok(!/Space in between|Space in<br>between|Explore work \+|FORM \/ STUDIO/.test(html+ascension));const flowSource=html.match(/function printFlowProgress\([^\n]+/)[0];const flow=vm.runInNewContext('const clamp=x=>Math.max(0,Math.min(1,x));'+flowSource+';printFlowProgress');for(const height of [300,480,620,800]){assert.equal(flow(height,height,0),0);assert.equal(flow(0,height,0),1);assert.ok(flow(height*.5,height,0)>0&&flow(height*.5,height,0)<1)}assert.ok(!readFileSync('desain/atlas.js','utf8').includes('displayed=compact?1:t'));assert.ok(readFileSync('desain/atlas.js','utf8').includes('routeSticky'));assert.ok(continuityCss.includes('data-print-flow=on'));assert.ok(!continuityCss.includes('.finished-caption{'));

// CSS cleanup regression: removed selectors must not return; runtime classes and keyframes remain.
const atlasCss=readFileSync('desain/atlas.css','utf8');assert.ok(!/\.(hero-rates|config-live|lab-eyebrow)(?![\w-])/.test(continuityCss));assert.ok(!/\.study-kicker(?![\w-])/.test(atlasCss));for(const token of ['@keyframes ascend','@keyframes specimen-in','data-print-motion=on','data-print-flow=on','webgl-ready','material-painted','scroll-enhanced'])assert.ok(continuityCss.includes(token),token);for(const token of ['@keyframes draw','data-route-sticky=true','drawing-active','art-ready'])assert.ok(atlasCss.includes(token),token);

// Visual containment: geometric models, not full-site screenshot certification.
const paperFitSource=html.match(/function fitPrintPaper\([^\n]+/)[0];const paperFit=vm.runInNewContext(paperFitSource+';fitPrintPaper');for(const [w,h,pw,ph] of [[284,267,190,255],[600,248,275,324],[820,440,252,315]]){const f=paperFit(w,h,pw,ph);assert.ok(f>0&&f<=1);assert.ok(pw*f<=w-24+.001&&ph*f<=h-24+.001)}assert.ok(html.includes("c.el.style.setProperty('--paper-fit',fit.toFixed(5))"));assert.ok(continuityCss.includes('transform:scale(var(--paper-fit,1))'));assert.ok(atlasCss.includes('[data-study=halfmile] .specimen{overflow:visible}'));const clearanceSource=ascension.match(/function cameraClearance\([^\n]+/)[0];const clearance=vm.runInNewContext(clearanceSource+';cameraClearance');for(const aspect of [.5,1,1.5,2.5]){const tangent=Math.tan(34*Math.PI/360),d=Math.max(0,clearance(1.7,2.1,-5,aspect,tangent,.88));assert.ok(1.7/((5+d)*tangent*aspect)<=.880001&&2.1/((5+d)*tangent)<=.880001)}assert.ok(ascension.includes("fitVisibleFrame(mode==='story'&&narrative?narrative:group)"));
