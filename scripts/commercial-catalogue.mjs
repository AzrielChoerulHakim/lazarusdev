// Edit the seven gallery entries in index.html, then run this script with --write.
// Normal builds compare the shipped HTML, including no-JS choices and social pages.
import assert from 'node:assert/strict';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
const write=process.argv.includes('--write');
const read=f=>readFileSync(f,'utf8');
const check=(file,value)=>{
  if(write)writeFileSync(file,value);
  else assert.ok(read(file)===value,'Stale '+file+' — run node scripts/commercial-catalogue.mjs --write');
};
const home=read('index.html'),base=home.match(/<link rel="canonical" href="(https:[^"]+\/)"/)[1];
const works=Array.from(home.matchAll(/<article class="design-entry" data-direction="([a-z-]+)">([\s\S]+?)<\/article>/g),([,id,entry])=>{
  const field=re=>entry.match(re)[1];
  const name=field(/<h3>([^<]+)<\/h3>/),use=field(/<p>([^<]+)<\/p>/);
  const image=field(/class="catalogue-poster" src="([^"]+)"/);
  const url=field(/class="design-preview" href="([^"]+)"/);
  assert.equal(image,'./assets/brand/catalogue/'+id+'.webp');
  assert.ok(!/["<>]/.test(name+use));
  return {id,name,use,image,url};
});
assert.equal(works.length,7);
assert.equal(new Set(works.map(w=>w.id)).size,7);
const choices=works.map(w=>'<option value="'+w.id+'">'+w.name+'</option>').join('');
const samples=works.map(w=>`<template id="sample-${w.id}"><a class="design-frame live-thumb" href="${w.url}" aria-label="Buka situs ${w.name}"><img src="${w.image}" alt="${w.name}" width="896" height="560"></a></template>`).join('');
const reasons=Object.fromEntries(works.map(w=>[w.id,w.use]));
check('index.html',home.replace(/(<select id="lab-direction">).*?<\/select>/,'$1'+choices+'</select>'));
check('layanan.html',read('layanan.html')
 .replace(/(<select id="order-design"><option value="">.*?<\/option>).*?<\/select>/,'$1'+choices+'</select>')
 .replace(/<template id="sample-.*<\/template>/,samples)
 .replace(/^const reasons=.*$/m,'const reasons='+JSON.stringify(reasons)+';'));
for(const {id,name,use,image} of works) {
 const folder='bagikan/'+id+'/', destination='../../?preview='+id+'#desain';
 const title=name+' · Lazarus Dev',desc=use+'. Lihat desain dan coba dengan namamu.';
 const social=base+folder+'sampul.jpg';
 const page=`<!doctype html>
<html lang="id"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${base+folder}">
<meta property="og:type" content="website"><meta property="og:locale" content="id_ID">
<meta property="og:url" content="${base+folder}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:image" content="${social}">
<meta property="og:image:width" content="896"><meta property="og:image:height" content="560">
<meta property="og:image:alt" content="Tampilan situs ${name}">
<meta name="twitter:card" content="summary_large_image">
<script>location.replace("${destination}")</script>
<style>body{background:#19152c;color:#fff2d9;max-width:56rem;margin:6vh auto;padding:0 5%;font:1rem/1.6 system-ui}h1{font:2.6rem Georgia,serif}img{display:block;width:100%;height:auto}a{color:inherit}</style>
</head><body><h1>${name}</h1><p>${use}</p><a href="${destination}"><img src="../../${image.slice(2)}" width="896" height="560" alt="${name}">Buka galeri Lazarus Dev</a></body></html>
`;
 if(write){
   mkdirSync(folder,{recursive:true});
   const {default:sharp}=await import('sharp');
   await sharp(image).jpeg({quality:84,mozjpeg:true}).toFile(folder+'sampul.jpg');
 }
 check(folder+'index.html',page);
 assert.equal(readFileSync(folder+'sampul.jpg').readUInt16BE(0),0xffd8);
}
console.log('CATALOGUE_SYNC_PASS',works.length);
