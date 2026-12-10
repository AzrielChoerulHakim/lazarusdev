import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const beat=html.match(/function deskBeat\([^\n]+/)[0];
const frame=html.match(/function printFrame\(p,g\)\{[\s\S]*?\n\}/)[0];
const {deskBeat,printFrame}=vm.runInNewContext('const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t);'+beat+frame+';({deskBeat,printFrame})');
const camera={x:31,y:-62,scale:4.6,radius:240};
function scan(sample,last=false){let previous=null,max=0,at=0;for(let i=0;i<=10000;i++){const t=i/10000,b=sample(t,last),v=printFrame(b.p,camera),scale=(v.s-1)/(camera.scale-1);assert.ok(Object.values(v).every(Number.isFinite));assert.ok(b.p>=0&&b.p<=1&&b.lift>=0&&b.lift<=1);if(previous!==null){const slope=Math.abs(scale-previous)*10000;if(slope>max){max=slope;at=t;}}previous=scale;}return{max,at};}
const first=scan(deskBeat),last=scan(deskBeat,true);
console.log('MOTION_MODEL',JSON.stringify({first,last,samples:20002,limit:12}));
assert.ok(first.max<=12,'non-final camera zoom rate '+JSON.stringify(first));
assert.ok(last.max<=12,'final camera zoom rate '+JSON.stringify(last));
for(const t of [.16,.58,.64,.72,.88]){const a=deskBeat(t-1e-6,false),b=deskBeat(t+1e-6,false);assert.ok(Math.abs(a.p-b.p)<.0001&&Math.abs(a.lift-b.lift)<.0001,'handoff parameter discontinuity '+t);}
assert.equal(deskBeat(.63,false).p,1);assert.equal(deskBeat(.88,false).p,0);assert.equal(deskBeat(1,false).lift,0);assert.equal(deskBeat(1,true).p,1);
const injected=scan((t,last)=>t===.5?{...deskBeat(t,last),p:0}:deskBeat(t,last));assert.ok(injected.max>12,'failure injection should detect discontinuity');
console.log('MOTION_MODEL_PASS');
