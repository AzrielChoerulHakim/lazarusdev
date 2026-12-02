import {cpSync,copyFileSync,existsSync,mkdirSync,readdirSync,readFileSync,rmSync,statSync} from 'node:fs';
import {join,dirname,resolve,relative,sep} from 'node:path';
import assert from 'node:assert/strict';
const out=resolve('dist');rmSync(out,{recursive:true,force:true});mkdirSync(out,{recursive:true});
const slugs=["foreshore","halfmile","ninth-meridian","cullet","mode","pencil-sketch","orbit-timeline"];
const list=['contoh','index.html','layanan.html','studio.css','sitemap.xml','.nojekyll','assets/ascension.js','assets/brand','assets/fonts','assets/vendor','playground/index.html','playground/material.css','playground/material.js','desain/atlas.css','desain/atlas.js','desain/atlas-art.js',...slugs.map(x=>'desain/'+x+'.html')];
for(const name of list){const dest=join(out,name);mkdirSync(dirname(dest),{recursive:true});if(statSync(name).isDirectory())cpSync(name,dest,{recursive:true});else copyFileSync(name,dest);}
function walk(dir){return readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(join(dir,e.name)):[join(dir,e.name)]);}
const files=walk(out);for(const path of files.filter(p=>p.endsWith('.html'))){const html=readFileSync(path,'utf8').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,m=>m.match(/^<script\b[^>]*>/i)[0]);for(const match of html.matchAll(/\b(?:href|src)="([^"]+)"/g)){const href=match[1];if(/^(?:[a-z]+:|#|\/\/)/i.test(href))continue;const clean=href.split(/[?#]/)[0];if(!clean)continue;const dest=resolve(dirname(path),clean);assert.ok(dest===out||dest.startsWith(out+sep),'outside build '+href);assert.ok(existsSync(dest),'missing local file '+relative(out,path)+' -> '+href);if(statSync(dest).isDirectory())assert.ok(existsSync(join(dest,'index.html')),'missing directory entry '+href);}}
const bytes=files.reduce((sum,p)=>sum+statSync(p).size,0);assert.ok(bytes<1200000,'production payload budget exceeded: '+bytes);console.log('Static production: '+files.length+' files / '+bytes+' bytes');

// Cross-document fragment integrity, including design-to-order links.
for(const path of files.filter(p=>p.endsWith('.html'))){const html=readFileSync(path,'utf8').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'');for(const m of html.matchAll(/\bhref="([^"#]*)#([^"#]+)"/g)){if(/^(?:[a-z]+:|\/\/)/i.test(m[1]))continue;let target=resolve(dirname(path),m[1].split('?')[0]||relative(dirname(path),path));if(statSync(target).isDirectory())target=join(target,'index.html');assert.ok(readFileSync(target,'utf8').includes('id="'+decodeURIComponent(m[2])+'"'),'broken cross-page fragment '+relative(out,path)+' -> '+m[0]);}}
