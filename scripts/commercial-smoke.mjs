import './commercial-catalogue.mjs';
import assert from 'node:assert/strict';import {readFileSync,existsSync} from 'node:fs';import vm from 'node:vm';import {gzipSync} from 'node:zlib';
const html=readFileSync('index.html','utf8'),service=readFileSync('layanan.html','utf8');
for(const id of ['personal','desain','business','addons','alur','ketentuan','kontak','pesan','site-nav','total','dp','balance','order-output','order-design','design-finder','finder-results','order-amount','order-payment'])assert.ok((id==='desain'||id==='site-nav'?html:service).includes('id="'+id+'"'),id);
assert.equal((service.match(/data-addon data-price=/g)||[]).length,10);
assert.equal((service.match(/<li data-stage-title=/g)||[]).length,7);
assert.equal((service.match(/<details(?: open)?>/g)||[]).length,12);
for(const p of ['179.000','249.000','899.000','449.500'])assert.ok(service.includes(p));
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
assert.equal((html.match(/class="design-preview"/g)||[]).length,7);
for(const m of [...html.matchAll(/data-direction="([a-z-]+)"/g)].map(m=>[m[0],'desain/'+m[1]+'.html']))assert.ok(existsSync(m[1]),m[1]);
assert.equal((html.match(/class="design-frame live-thumb"/g)||[]).length,7,'seven real layout previews');
assert.ok(!html.includes('class="design-image"'),'no physical mockup gallery');
assert.ok(existsSync('assets/fonts/Manrope.ttf'));assert.ok(existsSync('assets/fonts/OFL-Manrope.txt'));assert.ok(existsSync('assets/brand/threshold.svg'));

for(const m of [...html.matchAll(/data-direction="([a-z-]+)"/g)].map(m=>[m[0],'desain/'+m[1]+'.html'])){const preview=readFileSync(m[1],'utf8');assert.ok(!/<iframe\b/i.test(preview));assert.ok(/class="specimen(?:"| )/.test(preview));if(m[1].endsWith('/foreshore.html')){assert.ok(preview.includes('storybook-crayon-world-r8-20261208'));assert.ok(preview.includes('../assets/demos/storybook/app.js'));assert.ok(preview.includes('../layanan.html?design=foreshore#pesan'));new vm.Script(readFileSync('assets/demos/storybook/app.js','utf8'));}else if(/(?:ninth-meridian|cullet|orbit-timeline)\.html$/.test(m[1])){assert.ok(preview.includes('PORTOFOLIO')||preview.includes('Portofolio')||preview.includes('portofolio'));const inline=preview.match(/<script>([\s\S]*?)<\/script>/);assert.ok(inline,m[1]);new vm.Script(inline[1]);}else assert.ok(preview.includes('src="./atlas.js?v=editorial-5"'));assert.ok(preview.includes('href="../#desain"'));assert.ok(!/<img\b[^>]*src="\.\/assets\//i.test(preview),'no physical mockup image in demo');}
assert.ok(!html.includes('class="mini mini-'));
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).join('\n');
assert.ok(gzipSync(scripts).length<15000,'JS budget');
assert.equal((service.match(/id="order-design"/g)||[]).length,1);
assert.equal((service.match(/id="order-plan"/g)||[]).length,1);
for(const id of ['personal','business','addons','alur','ketentuan','kontak','pesan','design-finder'])assert.ok(!html.includes('id="'+id+'"'),'service content leaked '+id);for(const id of ['hero','transformasi','desain','closing'])assert.ok(!service.includes('id="'+id+'"'),'visual content leaked '+id);assert.equal((service.match(/<template id="sample-/g)||[]).length,7);assert.ok(!service.includes('three.min.js'));assert.ok(html.includes('./layanan.html#pesan'));assert.ok(service.includes('href="./#desain"'));
assert.ok(service.includes('note:note.value.slice(0,2000)'),'draft survives cross-route selection');
const worldRoutes={"foreshore":"https://lazarus-foreshore.vercel.app/","halfmile":"https://lazarus-halfmile.vercel.app/","ninth-meridian":"https://lazarus-ninthmeridian.vercel.app/","cullet":"https://lazarus-cullet.vercel.app/","mode":"https://lazarus-mode.vercel.app/","pencil-sketch":"https://lazarus-pencilsketchloader.vercel.app/","orbit-timeline":"https://lazarus-orbittimeline.vercel.app/"};for(const [slug,url] of Object.entries(worldRoutes)){assert.ok(html.includes('class="design-preview" href="'+url+'" target="_blank" rel="noopener noreferrer"'),slug+' standalone destination');assert.ok(service.includes('<option value="'+slug+'">'),slug+' order choice');}
// Product-first homepage contract
const showroom=readFileSync('assets/studio/showroom.js','utf8');
new vm.Script(showroom);
assert.ok(!/three\.min|ascension\.js|assets\/world|<canvas/.test(html));
for(const id of ['harga','cara','feature','dari-cetak','closing','reel','exhibition-track'])assert.ok(html.includes('id="'+id+'"'),id);
for(const slug of Object.keys(worldRoutes))assert.ok(html.includes('./layanan.html?design='+slug+'#pesan'));
for(const price of ['179.000','249.000','899.000','449.500'])assert.ok(html.includes(price));
assert.ok(!/design-lab|data-fit|Coba sampul|data-local-preview/.test(html));
assert.ok(showroom.includes('navigator.share')&&!showroom.includes('preventDefault'));
assert.equal((html.match(/data-share/g)||[]).length,7);
assert.ok(service.includes('id="wedding-request"')&&html.includes('./layanan.html#wedding'));
const wedding=readFileSync('wedding/index.html','utf8');
new vm.Script(wedding.match(/<script>([\s\S]*?)<\/script>/)[1]);
assert.ok(wedding.includes("by('guest').textContent=guest"));
assert.ok(gzipSync(showroom+scripts).length<15000);
const edition=readFileSync('assets/studio/edition.css','utf8');
assert.ok(gzipSync(readFileSync('studio.css','utf8')+edition).length<35000);
for(const file of ['assets/studio/ribbon.js','wedding/config.js'])new vm.Script(readFileSync(file,'utf8'));
assert.ok(html.includes('assets/studio/cinema/main.js')&&html.includes('assets/studio/cinema/style.css'));
assert.ok(html.includes('id="site-nav"') && !html.includes('id="site-nav" hidden'));
for(const anchor of ['tour','desain','harga','cara'])assert.ok(html.includes('href="#'+anchor+'"'));
assert.ok(gzipSync(readFileSync('assets/studio/cinema/style.css')).length<35000);
assert.ok(wedding.includes('config.js')&&wedding.includes("url.searchParams.set('to',name)"));
for(const p of ['Standard','Premium','Business%20%2F%20UMKM'])assert.ok(html.includes('?plan='+p+'#pesan'));
assert.ok(service.includes("url.searchParams.get('plan')"));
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

const director=readFileSync('assets/studio/cinema/main.js','utf8');
assert.equal((html.match(/<details class="tariff">/g)||[]).length,4);
assert.ok(director.includes('prefers-reduced-motion')&&director.includes('useLightView'));
assert.ok(!/addEventListener\(['"](wheel|touchmove)['"][^;]*preventDefault/.test(director));
assert.ok(gzipSync(director+showroom+scripts).length<15000);
assert.deepEqual([...html.matchAll(/data-scene="([^"]+)"/g)].map(m=>m[1]),['halfmile','orbit-timeline','shop','wedding']);
assert.ok(!director.includes('.click()')&&director.includes('works.map('));
assert.ok(html.includes('id="boot"') && html.includes('Buka versi ringan'));
for(const name of ['ascent.js','debris.js','planets.js','scene.js']){
 assert.ok(director.includes('./'+name)&&existsSync('assets/studio/cinema/'+name));
}
