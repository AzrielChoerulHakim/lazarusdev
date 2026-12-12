import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const html=readFileSync('camera-preview.html','utf8');
const inline=html.match(/<script>([\s\S]*?)<\/script>/)[1];new vm.Script(inline);
const source=inline.match(/function portalCameraPose\([^\n]+\)\{[\s\S]*?\n\}/)[0];
const pose=vm.runInNewContext(source+';portalCameraPose');
for(const [w,h,iw,ih] of [[320,720,800,926],[390,844,800,926],[640,960,800,926],[844,390,1536,1024],[1440,900,1536,1024],[2560,1080,1536,1024]]){
 const a=pose(w,h,iw,ih,0),b=pose(w,h,iw,ih,.80),c=pose(w,h,iw,ih,1);
 assert.equal(a.inside,0);assert.equal(a.s,Math.max(w/iw,h/ih));assert.equal(c.hero,false);assert.equal(c.arrival,1);
 assert.ok(b.gate.rx*b.s>=w/2&&b.gate.ry*b.s>=h/2,'gate must surround the viewport before exterior disappears');
 assert.ok(Math.abs(b.cx-b.gate.x)<1e-9&&Math.abs(b.cy-b.gate.y)<1e-9);
 let prev=a.s;const poses=[];for(let i=0;i<=100;i++){const t=pose(w,h,iw,ih,i/100);assert.ok(t.s>=prev-1e-8&&Number.isFinite(t.cx)&&Number.isFinite(t.cy)&&t.inside>=0&&t.inside<=1);prev=t.s;poses.push(JSON.stringify(t));}
 for(let i=100;i>=0;i--)assert.equal(JSON.stringify(pose(w,h,iw,ih,i/100)),poses[i]);
}
console.log('Portal camera: six aspect ratios, 1212 pose/reverse samples; aperture coverage verified');
