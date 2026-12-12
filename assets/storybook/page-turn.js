/* Original scroll-sampled page geometry. No timeline, renderer or timers. */
(function(global){
'use strict';
const clamp=(n,min=0,max=1)=>Math.min(max,Math.max(min,n));
const fmt=n=>Number(n.toFixed(2))+'px';
const pt=(x,y)=>fmt(x)+' '+fmt(y);
const polygon=points=>'polygon('+points.join(',')+')';
function progress(y,start,d){return clamp((y-start)/Math.max(1,d));}
function trackMetrics(c,h,enter,exit){return {height:c+enter+exit,exitStart:enter+c-h};}
function geometry(value,w,h,c){
 const p=clamp(value),offset=Math.max(0,c-h);
 if(p===0)return {front:'none',back:'none',shadow:'none',x:0,width:0,active:false};
 if(p===1)return {front:'inset(0 100% 0 0)',back:'none',shadow:'none',x:0,width:0,active:false};
 const e=p*p*(3-2*p),wave=Math.sin(Math.PI*p);
 const bend=Math.min(w*.19,h*.23)*wave,tilt=w*.12*wave;
 const front=[],outer=[],inner=[],shadowRight=[],shadowLeft=[],xs=[];
 for(let i=0;i<=16;i++){
  const t=i/16,y=t*h,curve=Math.sin(Math.PI*t);
  const edge=clamp(w*(1-e)+tilt*(.5-t)+bend*.17*curve,0,w);
  const l=clamp(edge-bend*(.43+.42*curve),0,w);
  const r=clamp(edge+bend*(.25+.25*curve),0,w);
  front.push(pt(edge,offset+y));outer.push(pt(r,y));inner.push(pt(l,y));
  shadowLeft.push(pt(r,y));shadowRight.push(pt(clamp(r+bend*.26,0,w),y));
  xs.push(l,r);
 }
 return {front:polygon([pt(0,0),pt(w,0),pt(w,offset),...front,pt(0,c)]),
  back:polygon([...outer,...inner.reverse()]),
  shadow:polygon([...shadowRight,...shadowLeft.reverse()]),
  x:Math.min(...xs),width:Math.max(...xs)-Math.min(...xs),active:true};
}
global.LazarusPageTurn=Object.freeze({geometry,progress,trackMetrics});
})(window);
