(() => {
  const hero=document.querySelector('#hero'), stage=hero.querySelector('.stage');
  const dialog=document.querySelector('#design-lab'), viewport=document.querySelector('#resize-demo');
  const feature=document.querySelector('#feature'), proof=document.querySelector('#benefit');
  const buttons=[...hero.querySelectorAll('[data-slug]')];
  const motion=matchMedia('(prefers-reduced-motion:no-preference) and (min-height:650px)');

  const clamp=x=>Math.max(0,Math.min(x,1));
  const ease=x=>clamp(x)**2*(3-2*clamp(x));
  let raf=0,active=-1,manual=false,frame,enabled=false;
  function removeFrame(){frame?.remove();frame=null;viewport.hidden=true}
  document.addEventListener('stop-proof',removeFrame);
  const steps=[
    ['halfmile','Dari satu foto ke cerita perjalananmu.'],
    ['orbit-timeline','Dari CV ke riwayat kerja yang bisa dijelajahi.'],
    ['halfmile','Biarkan foto membuka cerita perjalananmu.'],
    ['shop','Satu toko, dari layar lebar ke ponsel.'],
    ['shop','Dari katalog ke pesanan. Formulir pesanan termasuk fitur tambahan.']
  ];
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
    manual=true;
    resume.hidden=!enabled;
    removeFrame();
    proof.textContent=steps.find(([slug,label])=>slug===b.dataset.slug&&label&&slug!=='shop')?.[1]||steps[4][1];
    schedule();
  });
  function draw(){
    raf=0;
    if(!enabled||document.hidden||dialog.open)return;
    const rect=hero.getBoundingClientRect();
    if(rect.bottom<0||rect.top>innerHeight){removeFrame();return}
    const p=clamp(-rect.top/Math.max(1,rect.height-stage.offsetHeight));
    const i=p<.28?0:p<.46?1:p<.62?2:p<.86?3:4;
    if(!manual&&active!==i){
      active=i; manual=false; choose(i);
      if(i)feature.querySelector('.print').animate?.([{clipPath:'inset(0 0 0 85%)'},{clipPath:'inset(0)'}],{duration:360,easing:'ease-out'});
    }
    const take=ease(p/.21);
    stage.style.setProperty('--t',take);
    stage.style.setProperty('--exit',ease((p-.9)/.1));
    stage.classList.toggle('taken',p>=.125);
    hero.querySelector('.lead').inert=p>=.125;
    stage.querySelector('.proof').inert=p<.125;
    if(i===3&&!manual){
      if(!frame){
        frame=document.createElement('iframe');
        frame.inert=true;frame.tabIndex=-1;frame.title='Contoh tata letak Roti Sore';
        frame.onload=()=>{if(frame?.isConnected){viewport.hidden=false;schedule()}};
        frame.src='./roti-sore/index.html';
        viewport.append(frame);
      }
      const width=Math.round(1140-750*ease((p-.655)/.16));
      const box=feature.querySelector('.print');
      const scale=Math.min(box.clientWidth/width,box.clientHeight/650);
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
      stage.style.setProperty('--shift',(stage.clientHeight*.5-show.offsetTop-show.offsetHeight*.34)+'px');
    }
    const heading=stage.querySelector('h1');
    if(enabled&&(heading.scrollWidth>stage.clientWidth*.94||stage.scrollHeight>stage.clientHeight+4||stage.scrollWidth>stage.clientWidth+4)){
      enabled=false;hero.classList.remove('moving');
    }
    resume.hidden=!manual||!enabled;
    if(!enabled){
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
  document.addEventListener('visibilitychange',schedule);
  motion.addEventListener('change',setup);
  dialog.addEventListener('close',schedule);
  document.fonts.ready.then(setup);
  setup();
  const end=document.querySelector('#closing');
  if('IntersectionObserver' in window)new IntersectionObserver(([e])=>end.classList.toggle('joined',e.isIntersecting)).observe(end);
})();
