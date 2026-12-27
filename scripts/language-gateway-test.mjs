import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const context = {window:{}};
runInNewContext(readFileSync('assets/studio/cinema/english.js','utf8'),context);
const dictionary = context.window.studioEnglish;
for(const file of ['index.html','layanan.html','assets/studio/cinema/main.js','assets/studio/showroom.js']){
  const source = readFileSync(file,'utf8');
  for(const [,key] of source.matchAll(/studioText\('([^']+)'\)/g)) assert.ok(dictionary[key],key);
  if(file.endsWith('.html')) assert.match(source,/applyStudioLanguage/);
}
assert.equal(dictionary['Business / UMKM'],'Business');
assert.equal(dictionary['Pilih desain'],'Choose design');
