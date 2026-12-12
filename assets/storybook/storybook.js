/* R44: live semantic chapter surfaces, one shared native scroll scheduler. */
(function(global){
'use strict';
const ids=['storybook-cover','hero','transformasi','desain','dari-cetak','closing'];
const root=document.documentElement,math=global.LazarusPageTurn;
function create(schedule){
 const requested=new URLSearchParams(location.search).get('storybook')!=='0';
 const direct=location.hash&&!['#top','#main'].includes(location.hash);
 if(!requested||direct||!math)return null;
 const chapters=ids.map(id=>document.getElementById(id));
 if(chapters.some(x=>!x))return null;
 chapters[0].hidden=false;
 const media=matchMedia('(prefers-reduced-motion:no-preference)');
 let dirty=true,active=false,height=0,width=0,travel=0,items=[],turnIndex=-1,pendingAnchor=null;
 const make=(cls)=>{const e=document.createElement('div');e.className=cls;return e;};
 items=chapters.map((section,index)=>{
  const track=make('sb-track'),entry=make('sb-entry'),leaf=make('sb-leaf'),fold=make('sb-fold'),paper=make('sb-fold-paper'),shadow=make('sb-fold-shadow');
  track.dataset.sbChapter=section.id;track.style.setProperty('--sb-z',String(ids.length-index));
  fold.setAttribute('aria-hidden','true');fold.append(shadow,paper);
  section.before(track);track.append(entry);entry.append(leaf);leaf.append(section,fold);
  return {section,track,entry,leaf,fold,paper,shadow,c:0,enter:0,exit:0,state:null};
 });
 const invalidate=()=>{dirty=true;schedule();};
 if('ResizeObserver'in global){const ro=new ResizeObserver(invalidate);chapters.forEach(el=>ro.observe(el));}
 media.addEventListener('change',invalidate);
 // Explicit chapter anchors use live track coordinates, not a sticky element's transient position.
 // Native scrolling, touch and wheel are never intercepted.
 function jump(id){if(!active)return;pendingAnchor=id;dirty=true;schedule();}
 function resolveAnchor(){
  const id=pendingAnchor;pendingAnchor=null;
  if(['top','main','storybook-cover',''].includes(id)){global.scrollTo({top:0,behavior:'instant'});return;}
  const item=items.find(x=>x.section.id===id);if(!item)return;
  const y=global.scrollY+item.track.getBoundingClientRect().top+item.enter;
  global.scrollTo({top:Math.max(0,Math.round(y)),behavior:'instant'});
 }
 document.addEventListener('click',e=>{
  const a=e.target.closest?.('a[href^="#"]');if(!active||!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  const id=a.hash.slice(1);if(!ids.includes(id)&&!['top','main'].includes(id))return;
  e.preventDefault();if(location.hash!==a.hash)history.pushState(null,'',a.hash);
  jump(id);
 });
 const restore=()=>{const id=location.hash.slice(1);if(ids.includes(id)||['top','main',''].includes(id))jump(id);};
 global.addEventListener('hashchange',restore);global.addEventListener('popstate',restore);
 document.addEventListener('focusin',e=>{
  if(!active)return;
  const item=items.find(x=>x.section.contains(e.target));if(!item)return;
  const top=item.track.getBoundingClientRect().top;
  if(item.enter>0&&-top<item.enter&&top<=0)jump(item.section.id);
  else if(item===items[turnIndex]||item.state===1){
   const start=global.scrollY+item.track.getBoundingClientRect().top+math.trackMetrics(item.c,height,item.enter,item.exit).exitStart;
   global.scrollTo({top:Math.max(0,Math.floor(start)-1),behavior:'instant'});schedule();
  }
 });
 function reset(item){
  item.section.style.removeProperty('clip-path');item.track.removeAttribute('data-sb-turning');
  item.track.removeAttribute('data-sb-turned');item.track.removeAttribute('data-sb-progress');item.state=null;
 }
 function measure(){
  dirty=false;const h=global.innerHeight,w=root.clientWidth;
  const enabled=media.matches&&w>=320&&h>=560&&parseFloat(getComputedStyle(root).fontSize)<=22&&CSS.supports('clip-path','polygon(0 0,100% 0,100% 100%)');
  if(!enabled){
   if(active){root.classList.remove('sb-active');items.forEach(reset);}root.classList.remove('sb-preparing');
   active=false;turnIndex=-1;height=h;width=w;return;
  }
  height=h;width=w;travel=Math.max(1,Math.round(h*(w<=950?.43:.52)));
  root.style.setProperty('--sb-h',h+'px');
  root.classList.add('sb-preparing');
  // Read actual live chapter heights before applying track sizes.
  const heights=items.map(item=>Math.max(h,Math.ceil(item.section.getBoundingClientRect().height)));
  items.forEach((item,i)=>{
   item.c=heights[i];item.enter=i?travel:0;item.exit=i===items.length-1?0:travel;
   const s=item.track.style;s.setProperty('--sb-c',item.c+'px');s.setProperty('--sb-enter',item.enter+'px');
   s.setProperty('--sb-exit',item.exit+'px');s.setProperty('--sb-overlap',(i?h+travel:0)+'px');
   item.state=null;
  });
  root.classList.add('sb-active');root.classList.remove('sb-preparing');active=true;
 }
 function paint(){
  if(document.hidden||root.classList.contains('lab-open'))return;
  if(dirty||height!==global.innerHeight||width!==root.clientWidth)measure();
  if(!active){pendingAnchor=null;return;}
  if(pendingAnchor!==null)resolveAnchor();
  const tops=items.map(item=>item.track.getBoundingClientRect().top);
  const states=items.map((item,i)=>i===items.length-1?0:math.progress(-tops[i],math.trackMetrics(item.c,height,item.enter,item.exit).exitStart,item.exit));
  turnIndex=states.findIndex(p=>p>0&&p<1);
  items.forEach((item,i)=>{
   const p=states[i];if(item.state===p)return;item.state=p;
   if(p===0){reset(item);item.state=0;return;}
   const g=math.geometry(p,width,height,item.c);
   item.section.style.clipPath=g.front;
   item.track.toggleAttribute('data-sb-turning',g.active);item.track.toggleAttribute('data-sb-turned',p===1);
   item.track.dataset.sbProgress=p.toFixed(5);
   if(g.active){
    item.paper.style.clipPath=g.back;item.shadow.style.clipPath=g.shadow;
    item.fold.style.setProperty('--sb-fold-x',g.x+'px');item.fold.style.setProperty('--sb-fold-width',Math.max(1,g.width)+'px');
   }
  });
 }
 return {paint,get active(){return active;},get turning(){return turnIndex>=0;}};
}
global.LazarusStorybook=Object.freeze({create});
})(window);
