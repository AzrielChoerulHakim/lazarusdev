(()=>{
  const tiles=[...document.querySelectorAll('.design-entry')];
  for(const tile of tiles){
    const share=tile.querySelector('[data-share]');
    share.onclick=async()=>{
      const url=tile.querySelector('.design-preview').href;
      try{
        if(navigator.share)return await navigator.share({url});
        await navigator.clipboard.writeText(url);
        share.textContent='Disalin';
        setTimeout(()=>share.textContent='Bagikan',2500);
      }catch(e){if(e.name!=='AbortError')window.prompt('Salin tautan desain',url)}
    };
  }
  const slug=new URLSearchParams(location.search).get('preview');
  tiles.find(tile=>tile.dataset.direction===slug)?.querySelector('a').focus();
  // The static links are also the no-script project index.
  const section=document.querySelector('#live-projects'),strip=section.querySelector('.project-strip');
  const links=[...strip.children], controls=section.querySelector('#reel');
  if(links.length<2)return;
  const [prev,count,next,toggle]=controls.children;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let current=0,timer,visible=false,paused=reduced.matches,hover=false,start;
  function schedule(){
    clearTimeout(timer);
    toggle.textContent=paused?'Putar':'Jeda';
    const running=visible&&!paused&&!hover&&!document.hidden&&!strip.matches(':focus-within');
    section.dataset.running=String(running);
    if(running)timer=setTimeout(()=>move(1),7000);
  }
  function move(delta){
    current=(current+delta+links.length)%links.length;
    links.forEach((a,i)=>a.hidden=i!==current);
    count.textContent=String(current+1).padStart(2,'0')+' / '+String(links.length).padStart(2,'0');
    schedule();
  }
  prev.onclick=()=>move(-1);
  next.onclick=()=>move(1);
  toggle.onclick=()=>{paused=!paused;schedule()};
  strip.onpointerenter=e=>{hover=e.pointerType==='mouse';schedule()};
  strip.onpointerleave=()=>{hover=false;schedule()};
  strip.onfocusin=schedule;
  strip.onfocusout=()=>queueMicrotask(schedule);
  strip.ontouchstart=e=>{const t=e.touches[0];start=[t.clientX,t.clientY];clearTimeout(timer)};
  strip.ontouchcancel=()=>{start=null;schedule()};
  strip.ontouchend=e=>{
    if(!start)return;
    const t=e.changedTouches[0],x=t.clientX-start[0],y=t.clientY-start[1];
    start=null;
    if(Math.abs(x)>Math.max(48,Math.abs(y)*1.5))move(x<0?1:-1);
    else schedule();
  };
  document.addEventListener('visibilitychange',schedule);
  reduced.onchange=()=>{paused=reduced.matches;schedule()};
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()}).observe(section);
  controls.hidden=false;
  move(0);
})();