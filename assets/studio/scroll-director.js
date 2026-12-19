(() => {
  const hero=document.querySelector('#hero'), stage=hero.querySelector('.stage');
  const dialog=document.querySelector('#design-lab'), viewport=document.querySelector('#resize-demo');
  const feature=document.querySelector('#feature'), proof=document.querySelector('#benefit');
  const buttons=[...hero.querySelectorAll('[data-slug]')];
  const motion=matchMedia('(prefers-reduced-motion:no-preference) and (min-height:650px)');

  const clamp=x=>Math.max(0,Math.min(x,1));
  const ease=x=>clamp(x)**2*(3-2*clamp(x));
  let raf=0,active=-1,manual=false,frame,enabled=false;
  const gallery=document.querySelector('#exhibition-track');
  const tiles=[...gallery.querySelectorAll('.design-entry')];
  const galleryMotion=matchMedia('(min-width:901px) and (hover:hover) and (prefers-reduced-motion:no-preference) and (min-height:650px)');
  function galleryBeat(){
    if(!galleryMotion.matches||navigator.connection?.saveData||gallery.contains(document.activeElement))return;
    const bounds=gallery.getBoundingClientRect();
    // Choose the closest visible specimen at the optical center of the viewport.
    if(bounds.bottom<0||bounds.top>innerHeight)return;
    const center=innerHeight*.5;
    let nearest=tiles[0],distance=Infinity;
    for(const tile of tiles){
      const r=tile.getBoundingClientRect();
      const d=Math.abs(r.top+r.height*.5-center);
      if(d<distance){nearest=tile;distance=d}
    }
    gallery.dispatchEvent(new CustomEvent('scroll-specimen',{detail:nearest}));
  }
  function removeFrame(){frame?.remove();frame=null;viewport.hidden=true}
  document.addEventListener('stop-proof',removeFrame);
  const steps=[
    ['halfmile','Dari satu foto ke cerita perjalananmu.'],
    ['orbit-timeline','Dari CV ke riwayat kerja yang bisa dijelajahi.'],
    ['shop','Dari katalog ke pesanan. Formulir pesanan termasuk fitur tambahan.']
  ];
  // Layer all three scenes only during the guided tour. A direct choice
  // immediately restores a single poster, including in reduced motion.
  function setTour(auto){
    if(feature.classList.contains('tour-auto')===auto)return;
    feature.classList.toggle('tour-auto',auto);
    const slug=buttons.find(b=>b.getAttribute('aria-pressed')==='true').dataset.slug;
    for(const layer of feature.querySelectorAll('[data-poster],.bread')){
      const selected=(layer.dataset.poster||'shop')===slug;
      layer.hidden=!auto&&!selected;
      layer.setAttribute('aria-hidden',String(!selected));
    }
  }
  function choose(i){
    const [slug,label]=steps[i];
    proof.textContent=label;
    const button=buttons.find(b=>b.dataset.slug===slug);
    if(button.getAttribute('aria-pressed')!=='true')button.click();
  }
  const resume=document.querySelector('#resume-tour');
  resume.onclick=()=>{
    manual=false;
    resume.hidden=true;
    active=-1;
    if(raf)cancelAnimationFrame(raf);
    draw();
    buttons.find(b=>b.getAttribute('aria-pressed')==='true')?.focus({preventScroll:true});
  };
  for(const b of buttons)b.addEventListener('click',e=>{
    if(!e.isTrusted)return;
    setTour(false);
    manual=true;
    resume.hidden=!enabled;
    removeFrame();
    proof.textContent=steps.find(([slug,label])=>slug===b.dataset.slug&&label&&slug!=='shop')?.[1]||steps[2][1];
    schedule();
  });
  function draw(){
    raf=0;
    if(document.hidden||dialog.open)return;
    galleryBeat();
    if(!enabled)return;
    const rect=hero.getBoundingClientRect();
    if(rect.bottom<0||rect.top>innerHeight){removeFrame();return}
    const p=clamp(-rect.top/Math.max(1,rect.height-stage.offsetHeight));
    const i=p<.4?0:p<.65?1:2;
    setTour(!manual);
    if(!manual&&active!==i){
      active=i; choose(i);
    }

    // Scene selection and the responsive store follow native scroll in either direction.
    const take=ease((p-.035)/.155);
    const phase=manual || i===0 ? 1 : ease((p-(i===1?.4:.65))/.075);
    stage.style.setProperty('--plate-phase',phase);
    stage.style.setProperty('--chapter-progress',manual?0:clamp((p-[0,.4,.65][i])/([.4,.65,1][i]-[0,.4,.65][i])));
    stage.style.setProperty('--t',take);
    stage.style.setProperty('--type-out',take);
    stage.style.setProperty('--lead-out',p>=.125?1:0);
    stage.style.setProperty('--proof-in',p>=.125?1:0);
    stage.style.setProperty('--storefront',ease((p-.68)/.035)*(1-ease((p-.89)/.05)));
    stage.classList.toggle('taken',p>=.125);
    hero.querySelector('.lead').inert=p>=.125;
    stage.querySelector('.proof').inert=p<.125;
    if(i===2&&!manual&&p<.94){
      if(!frame){
        frame=document.createElement('iframe');
        frame.inert=true;frame.tabIndex=-1;frame.title='Contoh tata letak Roti Sore';
        const pending=frame;
        frame.onload=()=>{if(frame===pending&&pending.isConnected){viewport.hidden=false;schedule()}};
        frame.src='./roti-sore/index.html';
        viewport.append(frame);
      }
      const width=Math.round(1140-750*ease((p-.715)/.17));
      const box=feature.querySelector('.print');
      const scale=Math.min(box.clientWidth/width,box.clientHeight/650);
      if(!Number.isFinite(scale)||scale<=0)return;
      frame.style.width=width+'px';
      frame.style.height=Math.ceil(box.clientHeight/scale)+'px';
      frame.style.transform='translateX(-50%) scale('+scale+')';
    }else removeFrame();
  }
  function schedule(){if(!raf)raf=requestAnimationFrame(draw)}
  function setup(){
    enabled=motion.matches&&!navigator.connection?.saveData;
    hero.classList.toggle('moving',enabled);
    const show=stage.querySelector('.show');
    if(enabled){
      stage.classList.remove('taken');
      stage.style.setProperty('--t',0);
      stage.style.setProperty('--shift',(stage.clientHeight*.57-show.offsetTop-show.offsetHeight*.5)+'px');
    }
    const heading=stage.querySelector('h1');
    if(enabled&&(heading.scrollWidth>stage.clientWidth*.94||stage.scrollHeight>stage.clientHeight+4||stage.scrollWidth>stage.clientWidth+4)){
      enabled=false;hero.classList.remove('moving');
    }
    resume.hidden=!manual||!enabled;
    if(!enabled){
      setTour(false);
      removeFrame();stage.removeAttribute('style');stage.classList.remove('taken');
      hero.querySelector('.lead').inert=false;
      stage.querySelector('.proof').inert=false;
      active=-1;
    }
    if(raf)cancelAnimationFrame(raf);
    draw();
  }
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',setup);
  addEventListener('pageshow',setup);
  addEventListener('pagehide',removeFrame);
  document.addEventListener('visibilitychange',()=>{if(document.hidden){removeFrame()}else schedule()});
  motion.addEventListener('change',setup);
  dialog.addEventListener('close',schedule);
  document.fonts.ready.then(setup);
  setup();
})();
