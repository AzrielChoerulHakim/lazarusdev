import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync('index.html','utf8');
const get=n=>{const start=source.indexOf('function '+n+'(');assert.ok(start>=0,n);let j=source.indexOf('{',start)+1,d=1;for(;d&&j<source.length;j++){if(source[j]==='{')d++;if(source[j]==='}')d--;}return source.slice(start,j);};
const ctx=vm.runInNewContext('const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t);'+['deskBeat','printFrame','deskResizeAnchor'].map(get).join('\n')+';({deskBeat,printFrame,deskResizeAnchor})');
function peakReturnRate(beat){let last=1,peak=0;for(let i=0;i<=10000;i++){const t=i/10000,s=ctx.printFrame(beat(t,false).p,{scale:4.6,x:0,y:0,radius:200}).s;if(t>=.6)peak=Math.max(peak,Math.abs(s-last)*10000);last=s;}return peak;}
const peak=peakReturnRate(ctx.deskBeat);assert.ok(peak<=70,'return zoom rate '+peak);
assert.ok(peakReturnRate(t=>({p:t<.7?1:t<.88?1-((t-.7)/.18)**2*(3-2*(t-.7)/.18):0}))>70,'injected old pacing must fail threshold');
for(const last of [false,true])for(let i=1;i<=10000;i++){const a=ctx.deskBeat((i-1)/10000,last),b=ctx.deskBeat(i/10000,last);assert.ok(Math.abs(a.p-b.p)<.002&&Math.abs(a.lift-b.lift)<.002);assert.ok(a.p>=0&&a.p<=1&&a.lift>=0&&a.lift<=1);}
const pose={width:320,height:720,baseHeight:720,offset:1.71};
assert.ok(ctx.deskResizeAnchor(pose,320,632,true));assert.equal(ctx.deskResizeAnchor(pose,320,568,true),null);assert.equal(ctx.deskResizeAnchor(pose,390,632,true),null);assert.equal(ctx.deskResizeAnchor(pose,320,632,false),null);assert.equal(ctx.deskResizeAnchor({...pose,offset:3.8},320,632,true),null);
console.log('R37 MOTION MODEL PASS',JSON.stringify({peakReturnScaleDerivative:peak,priorLimit:70,samples:20000}));
