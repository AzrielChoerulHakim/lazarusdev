import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const context={window:{}};vm.runInNewContext(readFileSync('assets/storybook/page-turn.js','utf8'),context);
const {geometry,progress,trackMetrics}=context.window.LazarusPageTurn;
for(const [w,h,c] of [[1440,900,900],[390,844,2040],[320,620,620],[1024,768,14000]]){
  assert.equal(geometry(0,w,h,c).front,'none');
  assert.equal(geometry(1,w,h,c).front,'inset(0 100% 0 0)');
  for(let i=0;i<=100;i++){
    const p=i/100,g=geometry(p,w,h,c);
    assert.equal(g.front,geometry(p,w,h,c).front,'deterministic reverse seek');
    assert.ok(!JSON.stringify(g).match(/NaN|Infinity/));
    if(i>0&&i<100){assert.ok(g.back.startsWith('polygon('));assert.ok(g.width>=0);}
  }
  const d=Math.round(h*.52),m=trackMetrics(c,h,d,d);
  assert.equal(m.height,c+2*d);
  assert.equal(m.exitStart,c+d-h);
  assert.equal(progress(m.exitStart,m.exitStart,d),0);
  assert.equal(progress(m.exitStart+d/2,m.exitStart,d),.5);
  assert.equal(progress(m.exitStart+d,m.exitStart,d),1);
}
assert.equal(progress(-100,0,400),0);
assert.equal(progress(1000,0,400),1);
console.log('R44 page geometry and sticky handoff arithmetic: PASS');
